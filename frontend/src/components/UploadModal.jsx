/**
 * Modal d'upload d'images
 * Permet à l'utilisateur d'uploader une nouvelle image
 */

import React, { useState } from 'react';
import { uploadImage } from '../services/api';
import './UploadModal.css';

const UploadModal = ({ onClose, onSuccess }) => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);

  /**
   * Gère la sélection du fichier
   */
  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    
    if (!selectedFile) return;

    // Vérifier le type de fichier
    if (!selectedFile.type.startsWith('image/')) {
      setError('Veuillez sélectionner une image');
      return;
    }

    // Vérifier la taille (max 10 MB)
    if (selectedFile.size > 10 * 1024 * 1024) {
      setError('L\'image ne doit pas dépasser 10 MB');
      return;
    }

    setFile(selectedFile);
    setError('');

    // Créer une prévisualisation
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result);
    };
    reader.readAsDataURL(selectedFile);
  };

  /**
   * Gère la soumission du formulaire
   */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!file) {
      setError('Veuillez sélectionner une image');
      return;
    }

    if (!title.trim()) {
      setError('Veuillez entrer un titre');
      return;
    }

    setUploading(true);
    setError('');
    setUploadProgress(0);

    try {
      // Simuler la progression
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + 10, 90));
      }, 200);

      const result = await uploadImage(file, title.trim(), description.trim());
      
      clearInterval(progressInterval);
      setUploadProgress(100);

      // Attendre un peu pour montrer 100%
      setTimeout(() => {
        onSuccess(result);
      }, 500);

    } catch (error) {
      console.error('Erreur lors de l\'upload:', error);
      
      if (error.response?.data?.message) {
        setError(error.response.data.message);
      } else {
        setError('Erreur lors de l\'upload de l\'image');
      }
      
      setUploadProgress(0);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="upload-modal-overlay" onClick={onClose}>
      <div className="upload-modal" onClick={(e) => e.stopPropagation()}>
        <div className="upload-modal-header">
          <h2>📤 Uploader une image</h2>
          <button className="close-modal-btn" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="upload-form">
          {/* Zone de sélection de fichier */}
          <div className="file-input-wrapper">
            <input
              type="file"
              id="file-input"
              accept="image/*"
              onChange={handleFileChange}
              disabled={uploading}
              className="file-input"
            />
            <label htmlFor="file-input" className="file-input-label">
              {preview ? (
                <div className="preview-container">
                  <img src={preview} alt="Preview" className="preview-image" />
                  <div className="change-image-overlay">
                    <span>Changer l'image</span>
                  </div>
                </div>
              ) : (
                <div className="file-input-placeholder">
                  <div className="upload-icon">📷</div>
                  <p>Cliquez pour sélectionner une image</p>
                  <span className="file-input-hint">JPG, PNG, GIF ou WebP (max 10 MB)</span>
                </div>
              )}
            </label>
          </div>

          {/* Champ titre */}
          <div className="form-field">
            <label htmlFor="title">Titre *</label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Donnez un titre à votre image"
              disabled={uploading}
              required
            />
          </div>

          {/* Champ description */}
          <div className="form-field">
            <label htmlFor="description">Description (optionnel)</label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ajoutez une description..."
              rows="3"
              disabled={uploading}
            />
          </div>

          {/* Message d'erreur */}
          {error && (
            <div className="upload-error">
              ❌ {error}
            </div>
          )}

          {/* Barre de progression */}
          {uploading && (
            <div className="progress-container">
              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              <span className="progress-text">{uploadProgress}%</span>
            </div>
          )}

          {/* Boutons */}
          <div className="upload-modal-actions">
            <button
              type="button"
              onClick={onClose}
              className="cancel-btn"
              disabled={uploading}
            >
              Annuler
            </button>
            <button
              type="submit"
              className="submit-upload-btn"
              disabled={uploading || !file}
            >
              {uploading ? 'Upload en cours...' : '📤 Uploader'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UploadModal;
