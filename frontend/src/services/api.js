/**
 * Service API pour communiquer avec le backend
 * Gère toutes les requêtes HTTP vers l'API CloudPics
 */

import axios from 'axios';
import { auth } from '../config/firebase';

// URL de base de l'API
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

// Créer une instance Axios avec configuration par défaut
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Intercepteur pour ajouter automatiquement le token d'authentification
 */
api.interceptors.request.use(
  async (config) => {
    const user = auth.currentUser;
    if (user) {
      const token = await user.getIdToken();
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Intercepteur pour gérer les erreurs globales
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.error('Non autorisé - Token invalide ou expiré');
      // Optionnel: rediriger vers la page de connexion
      // window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

/**
 * Récupère toutes les images de l'utilisateur
 */
export const getImages = async (options = {}) => {
  const { limit = 50, offset = 0, sortBy = 'created_at', order = 'desc' } = options;
  
  const response = await api.get('/api/images', {
    params: { limit, offset, sortBy, order }
  });
  
  return response.data;
};

/**
 * Récupère une image spécifique par son ID
 */
export const getImageById = async (imageId) => {
  const response = await api.get(`/api/images/${imageId}`);
  return response.data;
};

/**
 * Upload une nouvelle image
 */
export const uploadImage = async (file, title, description = '') => {
  const formData = new FormData();
  formData.append('image', file);
  formData.append('title', title);
  if (description) {
    formData.append('description', description);
  }
  
  const response = await api.post('/api/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  
  return response.data;
};

/**
 * Supprime une image
 */
export const deleteImage = async (imageId) => {
  const response = await api.delete(`/api/images/${imageId}`);
  return response.data;
};

/**
 * Met à jour les métadonnées d'une image
 */
export const updateImage = async (imageId, updates) => {
  const response = await api.put(`/api/images/${imageId}`, updates);
  return response.data;
};

export default api;
