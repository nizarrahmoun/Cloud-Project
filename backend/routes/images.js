/**
 * Routes pour la gestion des images
 * GET /api/images - Récupère toutes les images de l'utilisateur
 * GET /api/images/:id - Récupère une image spécifique
 * DELETE /api/images/:id - Supprime une image
 */

const express = require('express');
const { authenticateUser } = require('../middleware/auth');
const { deleteFile } = require('../services/storage');
const db = require('../config/db');

const router = express.Router();

/**
 * GET /api/images
 * Récupère toutes les images de l'utilisateur connecté
 */
router.get('/', authenticateUser, async (req, res) => {
  try {
    const userUid = req.user_uid;
    
    // Options de pagination
    const limit = parseInt(req.query.limit) || 50;
    const offset = parseInt(req.query.offset) || 0;
    const sortBy = req.query.sortBy || 'created_at';
    const order = req.query.order === 'asc' ? 'ASC' : 'DESC';
    
    // Requête pour récupérer les images
    const query = `
      SELECT 
        id,
        title,
        description,
        image_url,
        file_name,
        file_size,
        mime_type,
        created_at,
        updated_at
      FROM images
      WHERE user_uid = $1
      ORDER BY ${sortBy} ${order}
      LIMIT $2 OFFSET $3
    `;
    
    const result = await db.query(query, [userUid, limit, offset]);
    
    // Compter le total d'images
    const countQuery = 'SELECT COUNT(*) FROM images WHERE user_uid = $1';
    const countResult = await db.query(countQuery, [userUid]);
    const totalCount = parseInt(countResult.rows[0].count);
    
    console.log(`📸 ${result.rows.length} images récupérées pour ${userUid}`);
    
    res.json({
      success: true,
      images: result.rows,
      pagination: {
        total: totalCount,
        limit: limit,
        offset: offset,
        hasMore: offset + limit < totalCount
      }
    });
    
  } catch (error) {
    console.error('❌ Erreur lors de la récupération des images:', error);
    res.status(500).json({
      error: 'Échec de récupération',
      message: 'Impossible de récupérer les images'
    });
  }
});

/**
 * GET /api/images/:id
 * Récupère une image spécifique par son ID
 */
router.get('/:id', authenticateUser, async (req, res) => {
  try {
    const { id } = req.params;
    const userUid = req.user_uid;
    
    const query = `
      SELECT 
        id,
        title,
        description,
        image_url,
        file_name,
        file_size,
        mime_type,
        created_at,
        updated_at
      FROM images
      WHERE id = $1 AND user_uid = $2
    `;
    
    const result = await db.query(query, [id, userUid]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'Image non trouvée',
        message: 'Cette image n\'existe pas ou ne vous appartient pas'
      });
    }
    
    res.json({
      success: true,
      image: result.rows[0]
    });
    
  } catch (error) {
    console.error('❌ Erreur lors de la récupération de l\'image:', error);
    res.status(500).json({
      error: 'Échec de récupération',
      message: 'Impossible de récupérer l\'image'
    });
  }
});

/**
 * DELETE /api/images/:id
 * Supprime une image (fichier et métadonnées)
 */
router.delete('/:id', authenticateUser, async (req, res) => {
  try {
    const { id } = req.params;
    const userUid = req.user_uid;
    
    // Récupérer les informations de l'image
    const selectQuery = `
      SELECT file_name 
      FROM images 
      WHERE id = $1 AND user_uid = $2
    `;
    const selectResult = await db.query(selectQuery, [id, userUid]);
    
    if (selectResult.rows.length === 0) {
      return res.status(404).json({
        error: 'Image non trouvée',
        message: 'Cette image n\'existe pas ou ne vous appartient pas'
      });
    }
    
    const fileName = selectResult.rows[0].file_name;
    
    // Supprimer le fichier de Cloud Storage
    try {
      await deleteFile(fileName);
    } catch (storageError) {
      console.error('⚠️ Erreur lors de la suppression du fichier:', storageError);
      // On continue même si la suppression du fichier échoue
    }
    
    // Supprimer les métadonnées de la base de données
    const deleteQuery = 'DELETE FROM images WHERE id = $1 AND user_uid = $2';
    await db.query(deleteQuery, [id, userUid]);
    
    console.log(`🗑️ Image supprimée: ${id}`);
    
    res.json({
      success: true,
      message: 'Image supprimée avec succès',
      deletedId: id
    });
    
  } catch (error) {
    console.error('❌ Erreur lors de la suppression:', error);
    res.status(500).json({
      error: 'Échec de suppression',
      message: 'Impossible de supprimer l\'image'
    });
  }
});

/**
 * PUT /api/images/:id
 * Met à jour les métadonnées d'une image
 */
router.put('/:id', authenticateUser, async (req, res) => {
  try {
    const { id } = req.params;
    const userUid = req.user_uid;
    const { title, description } = req.body;
    
    // Vérifier que l'image appartient à l'utilisateur
    const checkQuery = 'SELECT id FROM images WHERE id = $1 AND user_uid = $2';
    const checkResult = await db.query(checkQuery, [id, userUid]);
    
    if (checkResult.rows.length === 0) {
      return res.status(404).json({
        error: 'Image non trouvée',
        message: 'Cette image n\'existe pas ou ne vous appartient pas'
      });
    }
    
    // Mettre à jour
    const updateQuery = `
      UPDATE images
      SET 
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $3 AND user_uid = $4
      RETURNING *
    `;
    
    const result = await db.query(updateQuery, [title, description, id, userUid]);
    
    console.log(`✏️ Image mise à jour: ${id}`);
    
    res.json({
      success: true,
      message: 'Image mise à jour avec succès',
      image: result.rows[0]
    });
    
  } catch (error) {
    console.error('❌ Erreur lors de la mise à jour:', error);
    res.status(500).json({
      error: 'Échec de mise à jour',
      message: 'Impossible de mettre à jour l\'image'
    });
  }
});

module.exports = router;
