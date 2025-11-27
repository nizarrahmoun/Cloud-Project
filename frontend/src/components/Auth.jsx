/**
 * Composant d'authentification
 * Gère l'inscription et la connexion des utilisateurs
 */

import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import './Auth.css';

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    displayName: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const { login, signup, resetPassword } = useAuth();
  const navigate = useNavigate();

  /**
   * Gère les changements dans les champs du formulaire
   */
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
    setMessage('');
  };

  /**
   * Validation du formulaire
   */
  const validateForm = () => {
    if (!formData.email || !formData.password) {
      setError('Email et mot de passe sont requis');
      return false;
    }

    if (!isLogin) {
      if (!formData.displayName) {
        setError('Le nom d\'affichage est requis');
        return false;
      }
      if (formData.password !== formData.confirmPassword) {
        setError('Les mots de passe ne correspondent pas');
        return false;
      }
      if (formData.password.length < 6) {
        setError('Le mot de passe doit contenir au moins 6 caractères');
        return false;
      }
    }

    return true;
  };

  /**
   * Gère la soumission du formulaire
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    setError('');

    try {
      if (isLogin) {
        // Connexion
        await login(formData.email, formData.password);
        navigate('/gallery');
      } else {
        // Inscription
        await signup(formData.email, formData.password, formData.displayName);
        navigate('/gallery');
      }
    } catch (error) {
      console.error('Erreur d\'authentification:', error);
      
      // Messages d'erreur personnalisés
      if (error.code === 'auth/email-already-in-use') {
        setError('Cet email est déjà utilisé');
      } else if (error.code === 'auth/weak-password') {
        setError('Le mot de passe est trop faible');
      } else if (error.code === 'auth/invalid-email') {
        setError('Email invalide');
      } else if (error.code === 'auth/user-not-found') {
        setError('Utilisateur non trouvé');
      } else if (error.code === 'auth/wrong-password') {
        setError('Mot de passe incorrect');
      } else {
        setError(error.message || 'Une erreur est survenue');
      }
    } finally {
      setLoading(false);
    }
  };

  /**
   * Gère la réinitialisation du mot de passe
   */
  const handleResetPassword = async () => {
    if (!formData.email) {
      setError('Veuillez entrer votre email');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await resetPassword(formData.email);
      setMessage('Email de réinitialisation envoyé ! Vérifiez votre boîte de réception.');
    } catch (error) {
      setError('Erreur lors de l\'envoi de l\'email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h1>☁️ CloudPics</h1>
          <p>Votre galerie d'images dans le cloud</p>
        </div>

        <div className="auth-toggle">
          <button
            className={isLogin ? 'active' : ''}
            onClick={() => {
              setIsLogin(true);
              setError('');
              setMessage('');
            }}
            disabled={loading}
          >
            Connexion
          </button>
          <button
            className={!isLogin ? 'active' : ''}
            onClick={() => {
              setIsLogin(false);
              setError('');
              setMessage('');
            }}
            disabled={loading}
          >
            Inscription
          </button>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {!isLogin && (
            <div className="form-group">
              <label htmlFor="displayName">Nom d'affichage</label>
              <input
                type="text"
                id="displayName"
                name="displayName"
                value={formData.displayName}
                onChange={handleChange}
                placeholder="Votre nom"
                disabled={loading}
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="votre@email.com"
              disabled={loading}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Mot de passe</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              disabled={loading}
              required
            />
          </div>

          {!isLogin && (
            <div className="form-group">
              <label htmlFor="confirmPassword">Confirmer le mot de passe</label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="••••••••"
                disabled={loading}
              />
            </div>
          )}

          {error && <div className="error-message">{error}</div>}
          {message && <div className="success-message">{message}</div>}

          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? 'Chargement...' : (isLogin ? 'Se connecter' : 'S\'inscrire')}
          </button>

          {isLogin && (
            <button
              type="button"
              className="reset-password-btn"
              onClick={handleResetPassword}
              disabled={loading}
            >
              Mot de passe oublié ?
            </button>
          )}
        </form>
      </div>
    </div>
  );
};

export default Auth;
