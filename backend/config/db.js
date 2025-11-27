/**
 * Configuration de la connexion PostgreSQL (Cloud SQL)
 * Supporte Secret Manager pour la gestion des credentials en production
 */

const { Pool } = require('pg');
const { SecretManagerServiceClient } = require('@google-cloud/secret-manager');

let pool = null;

/**
 * Récupère un secret depuis Google Secret Manager
 * @param {string} secretName - Nom du secret
 * @returns {Promise<string>} - Valeur du secret
 */
async function getSecret(secretName) {
  const client = new SecretManagerServiceClient();
  const projectId = process.env.GCP_PROJECT_ID;
  
  const name = `projects/${projectId}/secrets/${secretName}/versions/latest`;
  
  try {
    const [version] = await client.accessSecretVersion({ name });
    const payload = version.payload.data.toString('utf8');
    return payload;
  } catch (error) {
    console.error(`Erreur lors de la récupération du secret ${secretName}:`, error.message);
    throw error;
  }
}

/**
 * Charge la configuration de la base de données
 * Utilise Secret Manager en production, variables d'environnement en développement
 */
async function loadDbConfig() {
  const useSecretManager = process.env.USE_SECRET_MANAGER === 'true';
  
  let config = {};
  
  if (useSecretManager) {
    console.log('🔐 Chargement des credentials depuis Secret Manager...');
    try {
      config = {
        user: await getSecret('DB_USER'),
        password: await getSecret('DB_PASSWORD'),
        host: await getSecret('DB_HOST'),
        database: await getSecret('DB_NAME'),
        port: parseInt(await getSecret('DB_PORT') || '5432'),
      };
    } catch (error) {
      console.error('❌ Erreur lors du chargement des secrets:', error.message);
      throw error;
    }
  } else {
    console.log('📝 Chargement des credentials depuis variables d\'environnement...');
    config = {
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      host: process.env.DB_HOST,
      database: process.env.DB_NAME,
      port: parseInt(process.env.DB_PORT || '5432'),
    };
  }
  
  // Configuration additionnelle pour Cloud SQL
  if (process.env.CLOUD_SQL_CONNECTION_NAME) {
    config.host = `/cloudsql/${process.env.CLOUD_SQL_CONNECTION_NAME}`;
  }
  
  // Options du pool
  config.max = 10; // Nombre maximum de clients dans le pool
  config.idleTimeoutMillis = 30000; // Temps avant fermeture d'une connexion inactive
  config.connectionTimeoutMillis = 2000; // Timeout de connexion
  
  return config;
}

/**
 * Initialise le pool de connexions PostgreSQL
 */
async function initPool() {
  if (pool) {
    return pool;
  }
  
  try {
    const config = await loadDbConfig();
    pool = new Pool(config);
    
    // Test de connexion
    const client = await pool.connect();
    console.log('✅ Connexion à PostgreSQL établie avec succès');
    client.release();
    
    // Gestion des erreurs du pool
    pool.on('error', (err) => {
      console.error('❌ Erreur inattendue du pool PostgreSQL:', err);
    });
    
    return pool;
  } catch (error) {
    console.error('❌ Erreur lors de l\'initialisation du pool PostgreSQL:', error);
    throw error;
  }
}

/**
 * Obtient le pool de connexions (l'initialise si nécessaire)
 */
async function getPool() {
  if (!pool) {
    await initPool();
  }
  return pool;
}

/**
 * Exécute une requête SQL
 * @param {string} text - Requête SQL
 * @param {Array} params - Paramètres de la requête
 */
async function query(text, params) {
  const pool = await getPool();
  const start = Date.now();
  
  try {
    const res = await pool.query(text, params);
    const duration = Date.now() - start;
    console.log('📊 Requête exécutée', { text: text.substring(0, 50), duration, rows: res.rowCount });
    return res;
  } catch (error) {
    console.error('❌ Erreur lors de l\'exécution de la requête:', error);
    throw error;
  }
}

/**
 * Ferme le pool de connexions
 */
async function closePool() {
  if (pool) {
    await pool.end();
    pool = null;
    console.log('🔌 Pool PostgreSQL fermé');
  }
}

module.exports = {
  query,
  getPool,
  initPool,
  closePool
};
