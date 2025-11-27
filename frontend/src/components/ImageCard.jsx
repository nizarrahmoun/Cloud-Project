/**
 * Composant ImageCard
 * Carte affichant une image individuelle dans la galerie
 */

import React from 'react';
import './ImageCard.css';

const ImageCard = ({ image, onDelete, onClick }) => {
  const handleDelete = (e) => {
    e.stopPropagation();
    onDelete(image.id);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  return (
    <div className="image-card" onClick={onClick}>
      <div className="image-wrapper">
        <img 
          src={image.image_url} 
          alt={image.title}
          loading="lazy"
        />
        <div className="image-overlay">
          <button 
            className="delete-icon"
            onClick={handleDelete}
            title="Supprimer"
          >
            🗑️
          </button>
        </div>
      </div>
      <div className="image-info">
        <h3 className="image-title">{image.title}</h3>
        {image.description && (
          <p className="image-description">{image.description}</p>
        )}
        <div className="image-meta">
          <span className="image-date">📅 {formatDate(image.created_at)}</span>
          <span className="image-size">📦 {formatSize(image.file_size)}</span>
        </div>
      </div>
    </div>
  );
};

export default ImageCard;
