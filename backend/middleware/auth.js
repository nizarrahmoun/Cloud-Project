/**
 * Middleware d'authentification Firebase
 * Vérifie les tokens Firebase et protège les routes API
 */

const admin = require('firebase-admin');

// Initialiser Firebase Admin SDK
// En production, les credentials sont chargés automatiquement depuis GOOGLE_APPLICATION_CREDENTIALS
if (!admin.apps.length) {
  try {
    if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
      // Développement: utiliser le fichier de service account
      const serviceAccount = require(process.env.GOOGLE_APPLICATION_CREDENTIALS);
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        projectId: process.env.GCP_PROJECT_ID
      });
    } else {
      // Production (Cloud Run): credentials automatiques
      admin.initializeApp({
        projectId: process.env.GCP_PROJECT_ID
      });
    }
    console.log('✅ Firebase Admin SDK initialisé');
  } catch (error) {
    console.error('❌ Erreur lors de l\'initialisation de Firebase Admin:', error);
  }
}

/**
 * Middleware pour vérifier l'authentification Firebase
 * Extrait et vérifie le token JWT de l'en-tête Authorization
 */
async function authenticateUser(req, res, next) {
  try {
    // Récupérer le token de l'en-tête Authorization
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'Non autorisé',
        message: 'Token d\'authentification manquant'
      });
    }
    
    // Extraire le token (enlever "Bearer ")
    const token = authHeader.substring(7);
    
    if (!token) {
      return res.status(401).json({
        error: 'Non autorisé',
        message: 'Token invalide'
      });
    }
    
    // Vérifier le token avec Firebase Admin
    const decodedToken = await admin.auth().verifyIdToken(token);
    
    // Attacher les informations de l'utilisateur à la requête
    req.user = {
      uid: decodedToken.uid,
      email: decodedToken.email,
      emailVerified: decodedToken.email_verified,
      name: decodedToken.name,
      picture: decodedToken.picture
    };
    
    // Stocker l'UID pour faciliter l'accès
    req.user_uid = decodedToken.uid;
    
    console.log(`🔐 Utilisateur authentifié: ${req.user_uid}`);
    
    // Passer au middleware suivant
    next();
  } catch (error) {
    console.error('❌ Erreur d\'authentification:', error);
    
    // Différencier les types d'erreurs
    if (error.code === 'auth/id-token-expired') {
      return res.status(401).json({
        error: 'Token expiré',
        message: 'Veuillez vous reconnecter'
      });
    }
    
    if (error.code === 'auth/argument-error') {
      return res.status(401).json({
        error: 'Token invalide',
        message: 'Format du token incorrect'
      });
    }
    
    return res.status(401).json({
      error: 'Non autorisé',
      message: 'Échec de la vérification du token'
    });
  }
}

/**
 * Middleware optionnel pour l'authentification
 * Continue même si l'utilisateur n'est pas authentifié
 */
async function optionalAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const decodedToken = await admin.auth().verifyIdToken(token);
      
      req.user = {
        uid: decodedToken.uid,
        email: decodedToken.email,
        emailVerified: decodedToken.email_verified,
        name: decodedToken.name,
        picture: decodedToken.picture
      };
      req.user_uid = decodedToken.uid;
    }
    
    next();
  } catch (error) {
    // En cas d'erreur, on continue sans authentification
    console.log('ℹ️ Authentification optionnelle échouée, continuation sans auth');
    next();
  }
}

/**
 * Crée ou met à jour l'utilisateur dans la base de données
 * À appeler après une authentification réussie
 */
async function ensureUserExists(firebaseUid, email, username = null) {
  const db = require('../config/db');
  
  try {
    // Vérifier si l'utilisateur existe
    const checkQuery = 'SELECT * FROM users WHERE firebase_uid = $1';
    const result = await db.query(checkQuery, [firebaseUid]);
    
    if (result.rows.length === 0) {
      // Créer l'utilisateur
      const insertQuery = `
        INSERT INTO users (firebase_uid, email, username)
        VALUES ($1, $2, $3)
        RETURNING *
      `;
      const newUser = await db.query(insertQuery, [firebaseUid, email, username]);
      console.log(`👤 Nouvel utilisateur créé: ${firebaseUid}`);
      return newUser.rows[0];
    }
    
    return result.rows[0];
  } catch (error) {
    console.error('❌ Erreur lors de la gestion de l\'utilisateur:', error);
    throw error;
  }
}

module.exports = {
  authenticateUser,
  optionalAuth,
  ensureUserExists,
  admin // Exporter admin pour une utilisation directe si nécessaire
};
