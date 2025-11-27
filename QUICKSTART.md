# CloudPics - Quick Start Guide

## 🚀 Démarrage Rapide (5 minutes)

### 1. Prérequis
- Node.js 18+ installé
- Compte Google Cloud Platform (essai gratuit disponible)
- Compte Firebase

### 2. Installation

```bash
# Cloner le projet
git clone https://github.com/your-username/cloudpics.git
cd cloudpics

# Installer les dépendances Backend
cd backend && npm install && cd ..

# Installer les dépendances Frontend
cd frontend && npm install && cd ..
```

### 3. Configuration GCP (Script Automatique)

**Windows:**
```powershell
.\scripts\setup-gcp.ps1
```

**Linux/Mac:**
```bash
chmod +x scripts/setup-gcp.sh
./scripts/setup-gcp.sh
```

### 4. Configuration Firebase

1. Aller sur https://console.firebase.google.com
2. Sélectionner votre projet GCP
3. Authentication > Sign-in method > Activer Email/Password
4. Project Settings > Copier la configuration

### 5. Variables d'Environnement

**Backend:**
```bash
cd backend
cp .env.example .env
# Éditer .env avec les valeurs de setup-gcp
```

**Frontend:**
```bash
cd frontend
cp .env.example .env
# Éditer .env avec les credentials Firebase
```

### 6. Lancer en Local

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

**Ouvrir:** http://localhost:3000

### 7. Tester

1. Créer un compte
2. Uploader une image
3. Voir la galerie

## 📖 Documentation Complète

- [README.md](README.md) - Documentation principale
- [DEVELOPMENT.md](DEVELOPMENT.md) - Guide de développement
- [DEPLOYMENT.md](DEPLOYMENT.md) - Guide de déploiement
- [ARCHITECTURE.md](ARCHITECTURE.md) - Architecture du système
- [API.md](API.md) - Documentation de l'API
- [SECURITY.md](SECURITY.md) - Guide de sécurité

## 🆘 Besoin d'Aide ?

- Consulter la [FAQ](README.md#dépannage)
- Ouvrir une [Issue](https://github.com/your-repo/cloudpics/issues)
- Lire les [Discussions](https://github.com/your-repo/cloudpics/discussions)

## 📊 Structure du Projet

```
CloudPics/
├── backend/          # API Node.js/Express
├── frontend/         # Application React
├── scripts/          # Scripts de déploiement
├── config/           # Fichiers de configuration
└── docs/             # Documentation
```

## 🎯 Prochaines Étapes

1. ✅ Installation et configuration
2. 🔨 Développement local
3. 🧪 Tests
4. 🚀 Déploiement en production

Bonne chance ! 🎉
