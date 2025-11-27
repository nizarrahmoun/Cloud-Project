# Guide de Déploiement Rapide - CloudPics

## 🚀 Déploiement en 5 étapes

### Étape 1 : Prérequis
```bash
# Installer gcloud CLI
# Windows: https://cloud.google.com/sdk/docs/install
# Mac: brew install google-cloud-sdk
# Linux: https://cloud.google.com/sdk/docs/install

# Installer Firebase CLI
npm install -g firebase-tools

# Se connecter
gcloud auth login
firebase login
```

### Étape 2 : Configuration GCP (Script automatique)
```bash
# Modifier les variables dans scripts/setup-gcp.sh
# puis exécuter:
chmod +x scripts/setup-gcp.sh
./scripts/setup-gcp.sh
```

### Étape 3 : Configuration Firebase
```bash
# Initialiser Firebase
firebase init

# Sélectionner:
# - Hosting: Yes
# - Utiliser projet GCP existant
# - Public directory: frontend/build
# - Single-page app: Yes
# - GitHub deployments: No

# Activer Authentication dans Firebase Console:
# https://console.firebase.google.com
# Authentication > Sign-in method > Email/Password
```

### Étape 4 : Variables d'environnement

**Backend (.env):**
```bash
cd backend
cp .env.example .env
# Remplir avec les valeurs de setup-gcp.sh
```

**Frontend (.env):**
```bash
cd frontend
cp .env.example .env
# Remplir avec les credentials Firebase
# (Firebase Console > Project Settings)
```

### Étape 5 : Déploiement

**Backend:**
```bash
# Modifier PROJECT_ID dans scripts/deploy-backend.ps1
.\scripts\deploy-backend.ps1
```

**Frontend:**
```bash
# Modifier VITE_API_URL avec l'URL Cloud Run
.\scripts\deploy-frontend.ps1
```

## ✅ Vérification

1. **API Health Check:**
   ```bash
   curl https://cloudpics-api-xxx.run.app/health
   ```

2. **Frontend:**
   - Ouvrir l'URL Firebase Hosting
   - Créer un compte
   - Uploader une image
   - Vérifier l'affichage dans la galerie

## 🐛 Problèmes fréquents

**API 401 Unauthorized:**
- Vérifier que Firebase Auth est activé
- Vérifier les credentials Firebase dans frontend/.env

**Images non visibles:**
- Vérifier que le bucket est public
- Vérifier GCS_BUCKET_NAME dans les variables d'environnement

**Erreur de connexion DB:**
- Vérifier que Cloud SQL instance est démarrée
- Vérifier les permissions du Service Account

## 📞 Support

En cas de problème, consulter:
1. Les logs Cloud Run: `gcloud logging read`
2. Les logs Firebase: Firebase Console > Functions > Logs
3. Le README.md principal
