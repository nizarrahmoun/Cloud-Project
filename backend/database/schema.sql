-- CloudPics Database Schema
-- PostgreSQL pour Cloud SQL

-- Extension pour UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Table des utilisateurs
-- Stocke uniquement l'UID de Firebase Auth et des métadonnées minimales
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    firebase_uid VARCHAR(128) UNIQUE NOT NULL,
    username VARCHAR(100),
    email VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Index sur firebase_uid pour des recherches rapides
CREATE INDEX IF NOT EXISTS idx_users_firebase_uid ON users(firebase_uid);

-- Table des images
-- Stocke les métadonnées des images uploadées
CREATE TABLE IF NOT EXISTS images (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_uid VARCHAR(128) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    image_url TEXT NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_size INTEGER,
    mime_type VARCHAR(100),
    width INTEGER,
    height INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Clé étrangère vers la table users
    CONSTRAINT fk_user
        FOREIGN KEY(user_uid) 
        REFERENCES users(firebase_uid)
        ON DELETE CASCADE
);

-- Index pour améliorer les performances des requêtes
CREATE INDEX IF NOT EXISTS idx_images_user_uid ON images(user_uid);
CREATE INDEX IF NOT EXISTS idx_images_created_at ON images(created_at DESC);

-- Fonction pour mettre à jour automatiquement updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers pour updated_at
CREATE TRIGGER update_users_updated_at 
    BEFORE UPDATE ON users 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_images_updated_at 
    BEFORE UPDATE ON images 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Vue pour les statistiques utilisateur
CREATE OR REPLACE VIEW user_stats AS
SELECT 
    u.firebase_uid,
    u.username,
    COUNT(i.id) as image_count,
    SUM(i.file_size) as total_storage_bytes,
    MAX(i.created_at) as last_upload_date
FROM users u
LEFT JOIN images i ON u.firebase_uid = i.user_uid
GROUP BY u.firebase_uid, u.username;

-- Commentaires sur les tables
COMMENT ON TABLE users IS 'Table des utilisateurs synchronisée avec Firebase Auth';
COMMENT ON TABLE images IS 'Table des images uploadées avec métadonnées';
COMMENT ON COLUMN users.firebase_uid IS 'UID unique provenant de Firebase Authentication';
COMMENT ON COLUMN images.image_url IS 'URL publique de l''image dans Google Cloud Storage';
