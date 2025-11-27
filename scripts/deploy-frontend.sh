#!/bin/bash

# Script de déploiement du frontend sur Firebase Hosting
# Usage: ./deploy-frontend.sh

set -e

echo "🚀 Déploiement du frontend CloudPics sur Firebase Hosting"
echo "=========================================================="

# Vérifier que firebase CLI est installé
if ! command -v firebase &> /dev/null; then
    echo "❌ Firebase CLI n'est pas installé"
    echo "Installation: npm install -g firebase-tools"
    exit 1
fi

# Se déplacer dans le dossier frontend
cd frontend

echo "📦 Installation des dépendances..."
npm install

echo "🔨 Build de l'application React..."
npm run build

echo "🚀 Déploiement sur Firebase Hosting..."
cd ..
firebase deploy --only hosting

echo ""
echo "✅ Déploiement terminé avec succès!"
echo "🔗 Votre application est disponible sur Firebase Hosting"
