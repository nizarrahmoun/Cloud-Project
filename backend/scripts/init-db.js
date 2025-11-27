/**
 * Script d'initialisation de la base de données
 * Crée les tables et les index nécessaires
 */

const fs = require('fs');
const path = require('path');
const { getPool } = require('../config/db');

async function initDatabase() {
  console.log('🚀 Initialisation de la base de données...');
  
  try {
    // Lire le fichier SQL
    const schemaPath = path.join(__dirname, '..', 'database', 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    // Obtenir le pool de connexions
    const pool = await getPool();
    
    // Exécuter le schéma
    console.log('📝 Exécution du schéma SQL...');
    await pool.query(schema);
    
    console.log('✅ Base de données initialisée avec succès!');
    console.log('📊 Tables créées: users, images');
    console.log('🔍 Index créés pour optimisation des requêtes');
    
    // Vérifier les tables
    const result = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name;
    `);
    
    console.log('\n📋 Tables dans la base de données:');
    result.rows.forEach(row => {
      console.log(`  - ${row.table_name}`);
    });
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur lors de l\'initialisation:', error);
    process.exit(1);
  }
}

// Exécuter l'initialisation
initDatabase();
