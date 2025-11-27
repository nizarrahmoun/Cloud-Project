/**
 * Routes pour l'upload d'images
 * POST /api/upload - Upload une nouvelle image
 */

const express = require('express');
const multer = require('multer');
const { authenticateUser, ensureUserExists } = require('../middleware/auth');
const { uploadFile } = require('../services/storage');
const db = require('../config/db');

const router = express.Router();

// Configuration de Multer pour gérer les uploads en mémoire
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // Limite de 10 MB
  },
  fileFilter: (req, file, cb) => {
    // Vérifier le type MIME
    const allowedMimes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Type de fichier non supporté. Utilisez JPEG, PNG, GIF ou WebP.'));
    }
  }
});

/**
 * POST /api/upload
 * Upload une image et stocke ses métadonnées
 */
router.post('/', authenticateUser, upload.single('image'), async (req, res) => {
  try {
    // Vérifier qu'un fichier a été uploadé
    if (!req.file) {
      return res.status(400).json({
        error: 'Aucun fichier fourni',
        message: 'Veuillez sélectionner une image à uploader'
      });
    }
    
    const { title, description } = req.body;
    const userUid = req.user_uid;
    
    // Validation
    if (!title || title.trim() === '') {
      return res.status(400).json({
        error: 'Titre manquant',
        message: 'Veuillez fournir un titre pour l\'image'
      });
    }
    
    console.log(`📤 Upload demandé par ${userUid}: ${title}`);
    
    // S'assurer que l'utilisateur existe dans la DB
    await ensureUserExists(userUid, req.user.email, req.user.name);
    
    // Upload vers Google Cloud Storage
    const uploadResult = await uploadFile(
      req.file.buffer,
      req.file.originalname,
      req.file.mimetype,
      userUid
    );
    
    // Insérer les métadonnées dans PostgreSQL
    const insertQuery = `
      INSERT INTO images (
        user_uid, 
        title, 
        description, 
        image_url, 
        file_name, 
        file_size, 
        mime_type
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;
    
    const values = [
      userUid,
      title.trim(),
      description ? description.trim() : null,
      uploadResult.publicUrl,
      uploadResult.fileName,
      uploadResult.size,
      uploadResult.mimeType
    ];
    
    const result = await db.query(insertQuery, values);
    const image = result.rows[0];
    
    console.log(`✅ Image enregistrée: ${image.id}`);
    
    // Réponse avec les informations de l'image
    res.status(201).json({
      success: true,
      message: 'Image uploadée avec succès',
      image: {
        id: image.id,
        title: image.title,
        description: image.description,
        url: image.image_url,
        fileName: image.file_name,
        size: image.file_size,
        mimeType: image.mime_type,
        createdAt: image.created_at
      }
    });
    
  } catch (error) {
    console.error('❌ Erreur lors de l\'upload:', error);
    
    res.status(500).json({
      error: 'Échec de l\'upload',
      message: error.message || 'Une erreur est survenue lors de l\'upload'
    });
  }
});

/**
 * Gestion des erreurs Multer
 */
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        error: 'Fichier trop volumineux',
        message: 'La taille maximale est de 10 MB'
      });
    }
    return res.status(400).json({
      error: 'Erreur d\'upload',
      message: error.message
    });
  }
  
  if (error) {
    return res.status(400).json({
      error: 'Erreur',
      message: error.message
    });
  }
  
  next();
});

module.exports = router;
