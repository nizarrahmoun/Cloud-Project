/**
 * Composant Gallery
 * Affiche la galerie d'images de l'utilisateur
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getImages, deleteImage } from '../services/api';
import UploadModal from './UploadModal';
import ImageCard from './ImageCard';
import './Gallery.css';

const Gallery = () => {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const { currentUser, logout } = useAuth();

  /**
   * Charge les images au montage du composant
   */
  useEffect(() => {
    loadImages();
  }, []);

  /**
   * Charge toutes les images de l'utilisateur
   */
  const loadImages = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await getImages();
      setImages(response.images || []);
    } catch (error) {
      console.error('Erreur lors du chargement des images:', error);
      setError('Impossible de charger les images');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Gère la suppression d'une image
   */
  const handleDelete = async (imageId) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette image ?')) {
      return;
    }

    try {
      await deleteImage(imageId);
      setImages(images.filter(img => img.id !== imageId));
      setSelectedImage(null);
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      alert('Erreur lors de la suppression de l\'image');
    }
  };

  /**
   * Callback après un upload réussi
   */
  const handleUploadSuccess = (newImage) => {
    setImages([newImage.image, ...images]);
    setShowUploadModal(false);
  };

  /**
   * Gère la déconnexion
   */
  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
    }
  };

  return (
    <div className="gallery-container">
      {/* Header */}
      <header className="gallery-header">
        <div className="header-content">
          <h1>☁️ CloudPics</h1>
          <div className="header-actions">
            <span className="user-info">
              👤 {currentUser?.displayName || currentUser?.email}
            </span>
            <button onClick={() => setShowUploadModal(true)} className="upload-btn">
              📤 Nouvelle image
            </button>
            <button onClick={handleLogout} className="logout-btn">
              Déconnexion
            </button>
          </div>
        </div>
      </header>

      {/* Contenu principal */}
      <main className="gallery-main">
        {loading ? (
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Chargement de vos images...</p>
          </div>
        ) : error ? (
          <div className="error-container">
            <p className="error-message">❌ {error}</p>
            <button onClick={loadImages} className="retry-btn">
              Réessayer
            </button>
          </div>
        ) : images.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📷</div>
            <h2>Aucune image pour le moment</h2>
            <p>Commencez par uploader votre première image !</p>
            <button onClick={() => setShowUploadModal(true)} className="upload-btn-large">
              📤 Uploader une image
            </button>
          </div>
        ) : (
          <>
            <div className="gallery-stats">
              <p>📊 {images.length} image{images.length > 1 ? 's' : ''} dans votre galerie</p>
            </div>
            
            <div className="gallery-grid">
              {images.map((image) => (
                <ImageCard
                  key={image.id}
                  image={image}
                  onDelete={handleDelete}
                  onClick={() => setSelectedImage(image)}
                />
              ))}
            </div>
          </>
        )}
      </main>

      {/* Modal d'upload */}
      {showUploadModal && (
        <UploadModal
          onClose={() => setShowUploadModal(false)}
          onSuccess={handleUploadSuccess}
        />
      )}

      {/* Modal de détails de l'image */}
      {selectedImage && (
        <div className="image-modal" onClick={() => setSelectedImage(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn" onClick={() => setSelectedImage(null)}>
              ✕
            </button>
            <img src={selectedImage.image_url} alt={selectedImage.title} />
            <div className="image-details">
              <h2>{selectedImage.title}</h2>
              {selectedImage.description && <p>{selectedImage.description}</p>}
              <div className="image-metadata">
                <span>📅 {new Date(selectedImage.created_at).toLocaleDateString('fr-FR')}</span>
                <span>📦 {(selectedImage.file_size / 1024).toFixed(2)} KB</span>
              </div>
              <button
                onClick={() => handleDelete(selectedImage.id)}
                className="delete-btn-modal"
              >
                🗑️ Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Gallery;
