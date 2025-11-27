/**
 * Point d'entrée de l'application React
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Auth from './components/Auth';
import Gallery from './components/Gallery';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Route de connexion */}
          <Route path="/login" element={<Auth />} />
          
          {/* Route protégée - Galerie */}
          <Route
            path="/gallery"
            element={
              <ProtectedRoute>
                <Gallery />
              </ProtectedRoute>
            }
          />
          
          {/* Redirection par défaut */}
          <Route path="/" element={<Navigate to="/gallery" replace />} />
          
          {/* 404 - Page non trouvée */}
          <Route path="*" element={<Navigate to="/gallery" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
