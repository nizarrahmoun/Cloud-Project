# Structure du Projet CloudPics

## 📁 Arborescence Complète

```
CloudPics/
│
├── 📁 backend/                          # Backend Node.js/Express API
│   ├── 📁 config/
│   │   └── db.js                        # Configuration PostgreSQL + Secret Manager
│   ├── 📁 database/
│   │   └── schema.sql                   # Schéma de base de données SQL
│   ├── 📁 middleware/
│   │   └── auth.js                      # Middleware d'authentification Firebase
│   ├── 📁 routes/
│   │   ├── upload.js                    # Routes d'upload d'images
│   │   └── images.js                    # Routes CRUD images
│   ├── 📁 scripts/
│   │   └── init-db.js                   # Script d'initialisation de la DB
│   ├── 📁 services/
│   │   └── storage.js                   # Service Google Cloud Storage
│   ├── .dockerignore                    # Fichiers à ignorer pour Docker
│   ├── .env.example                     # Exemple de variables d'environnement
│   ├── .gitignore                       # Fichiers à ignorer pour Git
│   ├── Dockerfile                       # Image Docker pour Cloud Run
│   ├── index.js                         # Point d'entrée de l'API
│   └── package.json                     # Dépendances backend
│
├── 📁 frontend/                         # Application React
│   ├── 📁 public/
│   │   └── (assets statiques)
│   ├── 📁 src/
│   │   ├── 📁 components/
│   │   │   ├── Auth.jsx                 # Composant authentification
│   │   │   ├── Auth.css                 # Styles Auth
│   │   │   ├── Gallery.jsx              # Composant galerie
│   │   │   ├── Gallery.css              # Styles Gallery
│   │   │   ├── ImageCard.jsx            # Composant carte image
│   │   │   ├── ImageCard.css            # Styles ImageCard
│   │   │   ├── UploadModal.jsx          # Modal d'upload
│   │   │   ├── UploadModal.css          # Styles UploadModal
│   │   │   └── ProtectedRoute.jsx       # Route protégée
│   │   ├── 📁 contexts/
│   │   │   └── AuthContext.jsx          # Contexte d'authentification global
│   │   ├── 📁 services/
│   │   │   └── api.js                   # Client API HTTP (Axios)
│   │   ├── 📁 config/
│   │   │   └── firebase.js              # Configuration Firebase
│   │   ├── App.jsx                      # Composant principal
│   │   ├── App.css                      # Styles globaux
│   │   └── main.jsx                     # Point d'entrée React
│   ├── .env.example                     # Exemple de variables d'environnement
│   ├── .gitignore                       # Fichiers à ignorer
│   ├── index.html                       # HTML principal
│   ├── package.json                     # Dépendances frontend
│   └── vite.config.js                   # Configuration Vite
│
├── 📁 scripts/                          # Scripts de déploiement et configuration
│   ├── deploy-backend.sh                # Déploiement backend (Linux/Mac)
│   ├── deploy-backend.ps1               # Déploiement backend (Windows)
│   ├── deploy-frontend.sh               # Déploiement frontend (Linux/Mac)
│   ├── deploy-frontend.ps1              # Déploiement frontend (Windows)
│   ├── setup-gcp.sh                     # Configuration GCP (Linux/Mac)
│   └── setup-gcp.ps1                    # Configuration GCP (Windows)
│
├── 📁 config/                           # Fichiers de configuration
│   └── lifecycle.json                   # Règles lifecycle Cloud Storage
│
├── 📁 docs/                             # Documentation supplémentaire
│   └── 📁 images/                       # Images pour la documentation
│       ├── login.png
│       ├── gallery.png
│       └── upload.png
│
├── .firebaserc.example                  # Exemple de configuration Firebase
├── .gitignore                           # Fichiers à ignorer (global)
├── API.md                               # Documentation de l'API
├── ARCHITECTURE.md                      # Architecture du système
├── CONTRIBUTING.md                      # Guide de contribution
├── DEPLOYMENT.md                        # Guide de déploiement
├── DEVELOPMENT.md                       # Guide de développement
├── firebase.json                        # Configuration Firebase Hosting
├── LICENSE                              # Licence MIT
├── package.json                         # Configuration du monorepo
├── PROJECT.md                           # Présentation du projet
├── QUICKSTART.md                        # Guide de démarrage rapide
├── README.md                            # Documentation principale
├── SECURITY.md                          # Guide de sécurité
└── STRUCTURE.md                         # Ce fichier
```

## 📂 Description des Dossiers

### `/backend` - API Backend

**Responsabilité**: API REST pour gérer les images et l'authentification

**Technologies**: Node.js, Express.js, PostgreSQL, Firebase Admin SDK

**Fichiers importants**:
- `index.js`: Point d'entrée, configure Express et les routes
- `config/db.js`: Gestion de la connexion PostgreSQL avec Secret Manager
- `middleware/auth.js`: Vérification des tokens Firebase
- `services/storage.js`: Interaction avec Google Cloud Storage
- `routes/`: Définition des endpoints API

**Déployé sur**: Google Cloud Run (conteneur Docker)

---

### `/frontend` - Application React

**Responsabilité**: Interface utilisateur pour uploader et visualiser les images

**Technologies**: React 18, Vite, React Router, Firebase Auth

**Structure**:
- `components/`: Composants React réutilisables
- `contexts/`: Contextes React (état global)
- `services/`: Services pour communiquer avec l'API
- `config/`: Configuration (Firebase)

**Déployé sur**: Firebase Hosting avec Cloud CDN

---

### `/scripts` - Scripts d'Automatisation

**Responsabilité**: Automatiser le déploiement et la configuration

**Scripts disponibles**:
- `setup-gcp.*`: Configure tous les services GCP nécessaires
- `deploy-backend.*`: Build et déploie l'API sur Cloud Run
- `deploy-frontend.*`: Build et déploie le frontend sur Firebase

**Formats**: `.sh` (Linux/Mac) et `.ps1` (Windows PowerShell)

---

### `/config` - Configuration

**Responsabilité**: Fichiers de configuration pour les services cloud

**Fichiers**:
- `lifecycle.json`: Règles de cycle de vie pour Cloud Storage (archivage, suppression)

---

### `/docs` - Documentation

**Responsabilité**: Documentation complémentaire et assets

**Contenu**:
- Guides détaillés (DEVELOPMENT.md, DEPLOYMENT.md, etc.)
- Images et captures d'écran
- Diagrammes d'architecture

---

## 🔄 Flux de Données entre les Dossiers

```
Utilisateur
    ↓
frontend/src/components/UploadModal.jsx
    ↓
frontend/src/services/api.js
    ↓
[HTTP Request avec Firebase Token]
    ↓
backend/index.js
    ↓
backend/middleware/auth.js (vérifie le token)
    ↓
backend/routes/upload.js
    ↓
backend/services/storage.js (upload vers GCS)
    ↓
backend/config/db.js (enregistre métadonnées)
    ↓
[Response JSON]
    ↓
frontend/src/components/Gallery.jsx (affiche l'image)
```

## 📝 Fichiers de Configuration Importants

### Variables d'Environnement

**Backend (`backend/.env`)**:
```env
PORT=8080
DB_USER=cloudpics_user
DB_PASSWORD=***
DB_HOST=localhost
DB_NAME=cloudpics
GCS_BUCKET_NAME=cloudpics-images
GCP_PROJECT_ID=your-project-id
GOOGLE_APPLICATION_CREDENTIALS=./serviceAccountKey.json
NODE_ENV=development
USE_SECRET_MANAGER=false
```

**Frontend (`frontend/.env`)**:
```env
VITE_FIREBASE_API_KEY=***
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=***
VITE_FIREBASE_APP_ID=***
VITE_API_URL=http://localhost:8080
```

### Configuration Firebase (`firebase.json`)

Configure:
- Le dossier de déploiement (`frontend/build`)
- Les rewrites pour rediriger `/api/*` vers Cloud Run
- Les headers de cache pour les assets

### Configuration Docker (`backend/Dockerfile`)

Multi-stage build optimisé pour:
- Image légère (alpine)
- Sécurité (utilisateur non-root)
- Cache efficace des dépendances

## 🗂️ Conventions de Nommage

### Fichiers JavaScript/React
- Composants: `PascalCase.jsx` (ex: `Gallery.jsx`)
- Utilitaires: `camelCase.js` (ex: `api.js`)
- Styles: `ComponentName.css`

### Fichiers Configuration
- `.env` pour les variables d'environnement
- `.json` pour les configurations
- `.md` pour la documentation

### Scripts
- `deploy-*.sh` pour Linux/Mac
- `deploy-*.ps1` pour Windows

## 📊 Taille Approximative

```
backend/          ~50 KB (code)
frontend/         ~150 KB (code)
node_modules/     ~500 MB (backend + frontend)
build/            ~2 MB (frontend compilé)
```

## 🔍 Fichiers à Ne JAMAIS Committer

Déjà dans `.gitignore`:
- `node_modules/`
- `.env`
- `serviceAccountKey.json`
- `build/` ou `dist/`
- `gcp-credentials.txt`
- Fichiers de logs

## 🛠️ Commandes Utiles

### Depuis la Racine du Projet

```bash
# Installer toutes les dépendances
npm run install:all

# Lancer backend et frontend en parallèle
npm run dev

# Build tout
npm run build

# Déployer tout
npm run deploy

# Linter tout
npm run lint

# Initialiser la base de données
npm run init:db

# Configurer GCP
npm run setup:gcp
```

## 📚 Ordre de Lecture Recommandé

Pour les nouveaux développeurs:

1. **README.md** - Vue d'ensemble
2. **QUICKSTART.md** - Installation rapide
3. **STRUCTURE.md** - Ce fichier (comprendre l'organisation)
4. **DEVELOPMENT.md** - Guide de développement
5. **ARCHITECTURE.md** - Comprendre l'architecture
6. **API.md** - Référence API
7. **SECURITY.md** - Best practices sécurité
8. **DEPLOYMENT.md** - Déployer en production
9. **CONTRIBUTING.md** - Contribuer au projet

---

Cette structure est conçue pour être:
- ✅ **Modulaire**: Backend et frontend séparés
- ✅ **Scalable**: Facile d'ajouter de nouvelles fonctionnalités
- ✅ **Maintenable**: Code organisé logiquement
- ✅ **Documentée**: Chaque partie a sa documentation
- ✅ **Sécurisée**: Secrets et credentials isolés
