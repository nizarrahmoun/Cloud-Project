/**
 * Service de gestion du stockage d'objets avec Google Cloud Storage
 * Gère l'upload, la suppression et la génération d'URLs signées
 */

const { Storage } = require('@google-cloud/storage');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

// Initialiser le client Cloud Storage
const storage = new Storage({
  projectId: process.env.GCP_PROJECT_ID,
  ...(process.env.GOOGLE_APPLICATION_CREDENTIALS && {
    keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS
  })
});

const bucketName = process.env.GCS_BUCKET_NAME;

/**
 * Upload un fichier vers Google Cloud Storage
 * @param {Buffer} fileBuffer - Buffer du fichier
 * @param {string} originalName - Nom original du fichier
 * @param {string} mimeType - Type MIME du fichier
 * @param {string} userId - UID de l'utilisateur
 * @returns {Promise<Object>} - Informations sur le fichier uploadé
 */
async function uploadFile(fileBuffer, originalName, mimeType, userId) {
  try {
    // Générer un nom de fichier unique
    const fileExtension = path.extname(originalName);
    const fileName = `${userId}/${uuidv4()}${fileExtension}`;
    
    // Référence au bucket
    const bucket = storage.bucket(bucketName);
    const file = bucket.file(fileName);
    
    // Options d'upload
    const options = {
      metadata: {
        contentType: mimeType,
        metadata: {
          originalName: originalName,
          uploadedBy: userId,
          uploadedAt: new Date().toISOString()
        }
      },
      resumable: false, // Pour les petits fichiers
      public: true // Rendre le fichier accessible publiquement
    };
    
    // Upload du fichier
    console.log(`📤 Upload du fichier: ${fileName}`);
    await file.save(fileBuffer, options);
    
    // Générer l'URL publique
    const publicUrl = `https://storage.googleapis.com/${bucketName}/${fileName}`;
    
    // Alternative: URL via CDN si configuré
    // const publicUrl = `https://cdn.yourdomain.com/${fileName}`;
    
    console.log(`✅ Fichier uploadé avec succès: ${fileName}`);
    
    return {
      fileName: fileName,
      originalName: originalName,
      publicUrl: publicUrl,
      size: fileBuffer.length,
      mimeType: mimeType
    };
  } catch (error) {
    console.error('❌ Erreur lors de l\'upload:', error);
    throw new Error(`Échec de l'upload: ${error.message}`);
  }
}

/**
 * Génère une URL signée pour un accès temporaire
 * @param {string} fileName - Nom du fichier dans le bucket
 * @param {number} expirationMinutes - Durée de validité en minutes (défaut: 60)
 * @returns {Promise<string>} - URL signée
 */
async function getSignedUrl(fileName, expirationMinutes = 60) {
  try {
    const bucket = storage.bucket(bucketName);
    const file = bucket.file(fileName);
    
    const [url] = await file.getSignedUrl({
      version: 'v4',
      action: 'read',
      expires: Date.now() + expirationMinutes * 60 * 1000
    });
    
    return url;
  } catch (error) {
    console.error('❌ Erreur lors de la génération de l\'URL signée:', error);
    throw new Error(`Échec de la génération de l'URL: ${error.message}`);
  }
}

/**
 * Supprime un fichier du bucket
 * @param {string} fileName - Nom du fichier à supprimer
 * @returns {Promise<boolean>} - true si succès
 */
async function deleteFile(fileName) {
  try {
    const bucket = storage.bucket(bucketName);
    const file = bucket.file(fileName);
    
    await file.delete();
    console.log(`🗑️ Fichier supprimé: ${fileName}`);
    
    return true;
  } catch (error) {
    // Si le fichier n'existe pas, on considère que c'est un succès
    if (error.code === 404) {
      console.log(`ℹ️ Fichier déjà supprimé ou inexistant: ${fileName}`);
      return true;
    }
    
    console.error('❌ Erreur lors de la suppression:', error);
    throw new Error(`Échec de la suppression: ${error.message}`);
  }
}

/**
 * Vérifie si un fichier existe dans le bucket
 * @param {string} fileName - Nom du fichier
 * @returns {Promise<boolean>} - true si le fichier existe
 */
async function fileExists(fileName) {
  try {
    const bucket = storage.bucket(bucketName);
    const file = bucket.file(fileName);
    
    const [exists] = await file.exists();
    return exists;
  } catch (error) {
    console.error('❌ Erreur lors de la vérification:', error);
    return false;
  }
}

/**
 * Obtient les métadonnées d'un fichier
 * @param {string} fileName - Nom du fichier
 * @returns {Promise<Object>} - Métadonnées du fichier
 */
async function getFileMetadata(fileName) {
  try {
    const bucket = storage.bucket(bucketName);
    const file = bucket.file(fileName);
    
    const [metadata] = await file.getMetadata();
    
    return {
      name: metadata.name,
      size: parseInt(metadata.size),
      contentType: metadata.contentType,
      created: metadata.timeCreated,
      updated: metadata.updated,
      md5Hash: metadata.md5Hash
    };
  } catch (error) {
    console.error('❌ Erreur lors de la récupération des métadonnées:', error);
    throw new Error(`Échec de récupération des métadonnées: ${error.message}`);
  }
}

module.exports = {
  uploadFile,
  getSignedUrl,
  deleteFile,
  fileExists,
  getFileMetadata
};
