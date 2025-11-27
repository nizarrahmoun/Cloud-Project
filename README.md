# 📷 CloudPics - Galerie d'Images Cloud-Native

Une application de galerie d'images moderne et cloud-native, construite avec React.js, Node.js/Express, et déployée sur Google Cloud Platform (GCP) et Firebase.

## 🏗️ Architecture

CloudPics utilise une architecture cloud-native complète :

### Services GCP/Firebase Utilisés

1. **Firebase Hosting** (#1a) - Hébergement statique pour le frontend React
2. **Cloud Run** (#1b) - PaaS pour l'API backend Node.js
3. **Cloud SQL (PostgreSQL)** (#2) - Base de données relationnelle
4. **Firebase Authentication** (#3) - Gestion de l'identité et authentification
5. **Secret Manager** (#4) - Gestion sécurisée des secrets
6. **Cloud Storage** (#5) - Stockage d'objets pour les images
7. **Cloud CDN** (#6) - Distribution de contenu via Firebase Hosting
8. **Cloud Monitoring** (#7) - Observabilité et surveillance (APM)

### Technologies

**Backend:**
- Node.js 18+
- Express.js
- PostgreSQL (via node-pg)
- Firebase Admin SDK
- Google Cloud Storage SDK
- Multer (gestion des uploads)

**Frontend:**
- React 18
- Vite (build tool)
- React Router
- Firebase Authentication SDK
- Axios

## 📁 Structure du Projet

```
CloudPics/
├── backend/                    # API Node.js/Express
│   ├── config/
│   │   └── db.js              # Configuration PostgreSQL + Secret Manager
│   ├── database/
│   │   └── schema.sql         # Schéma de base de données
│   ├── middleware/
│   │   └── auth.js            # Middleware d'authentification Firebase
│   ├── routes/
│   │   ├── upload.js          # Routes d'upload d'images
│   │   └── images.js          # Routes de gestion des images
│   ├── scripts/
│   │   └── init-db.js         # Script d'initialisation de la DB
│   ├── services/
│   │   └── storage.js         # Service Cloud Storage
│   ├── .env.example           # Exemple de variables d'environnement
│   ├── .dockerignore
│   ├── Dockerfile             # Image Docker pour Cloud Run
│   ├── index.js               # Point d'entrée de l'API
│   └── package.json
│
├── frontend/                   # Application React
│   ├── src/
│   │   ├── components/
│   │   │   ├── Auth.jsx       # Composant d'authentification
│   │   │   ├── Gallery.jsx    # Galerie d'images
│   │   │   ├── ImageCard.jsx  # Carte d'image
│   │   │   ├── UploadModal.jsx # Modal d'upload
│   │   │   └── ProtectedRoute.jsx # Route protégée
│   │   ├── contexts/
│   │   │   └── AuthContext.jsx # Contexte d'authentification
│   │   ├── services/
│   │   │   └── api.js         # Client API
│   │   ├── config/
│   │   │   └── firebase.js    # Configuration Firebase
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── scripts/                    # Scripts de déploiement
│   ├── setup-gcp.sh           # Configuration initiale GCP
│   ├── deploy-backend.sh      # Déploiement backend (Linux/Mac)
│   ├── deploy-backend.ps1     # Déploiement backend (Windows)
│   ├── deploy-frontend.sh     # Déploiement frontend (Linux/Mac)
│   └── deploy-frontend.ps1    # Déploiement frontend (Windows)
│
├── firebase.json              # Configuration Firebase Hosting
└── README.md
```

## 🚀 Guide de Démarrage

### Prérequis

- Node.js 18+ installé
- Compte Google Cloud Platform
- Compte Firebase (même projet GCP)
- gcloud CLI installé et configuré
- Firebase CLI installé (`npm install -g firebase-tools`)

### Étape 1 : Configuration de Google Cloud Platform

#### 1.1 Créer un projet GCP

```bash
# Créer un nouveau projet
gcloud projects create your-project-id --name="CloudPics"

# Définir le projet actif
gcloud config set project your-project-id

# Activer la facturation (obligatoire)
# Faire via la console: https://console.cloud.google.com/billing
```

#### 1.2 Activer les APIs nécessaires

```bash
gcloud services enable \
  cloudbuild.googleapis.com \
  run.googleapis.com \
  sqladmin.googleapis.com \
  storage.googleapis.com \
  secretmanager.googleapis.com \
  cloudmonitoring.googleapis.com
```

#### 1.3 Créer le bucket Cloud Storage (#5)

```bash
# Créer le bucket pour stocker les images
gsutil mb -p your-project-id -c STANDARD -l europe-west1 gs://cloudpics-images-your-project-id/

# Rendre les objets publiquement lisibles
gsutil iam ch allUsers:objectViewer gs://cloudpics-images-your-project-id
```

#### 1.4 Créer l'instance Cloud SQL (#2)

```bash
# Créer l'instance PostgreSQL
gcloud sql instances create cloudpics-db \
  --database-version=POSTGRES_15 \
  --tier=db-f1-micro \
  --region=europe-west1 \
  --root-password=YOUR_ROOT_PASSWORD

# Créer la base de données
gcloud sql databases create cloudpics --instance=cloudpics-db

# Créer l'utilisateur
gcloud sql users create cloudpics_user \
  --instance=cloudpics-db \
  --password=YOUR_DB_PASSWORD
```

#### 1.5 Configurer Secret Manager (#4)

```bash
# Créer les secrets pour les credentials de la DB
echo -n "cloudpics_user" | gcloud secrets create DB_USER --data-file=-
echo -n "YOUR_DB_PASSWORD" | gcloud secrets create DB_PASSWORD --data-file=-
echo -n "/cloudsql/your-project-id:europe-west1:cloudpics-db" | gcloud secrets create DB_HOST --data-file=-
echo -n "cloudpics" | gcloud secrets create DB_NAME --data-file=-
echo -n "5432" | gcloud secrets create DB_PORT --data-file=-
```

#### 1.6 Créer le Service Account

```bash
# Créer le service account pour Cloud Run
gcloud iam service-accounts create cloudpics-api \
  --display-name="CloudPics API Service Account"

# Accorder les permissions nécessaires
gcloud projects add-iam-policy-binding your-project-id \
  --member="serviceAccount:cloudpics-api@your-project-id.iam.gserviceaccount.com" \
  --role="roles/cloudsql.client"

gcloud projects add-iam-policy-binding your-project-id \
  --member="serviceAccount:cloudpics-api@your-project-id.iam.gserviceaccount.com" \
  --role="roles/storage.objectAdmin"

gcloud projects add-iam-policy-binding your-project-id \
  --member="serviceAccount:cloudpics-api@your-project-id.iam.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"
```

**Ou utilisez le script automatique:**

```bash
# Linux/Mac
chmod +x scripts/setup-gcp.sh
./scripts/setup-gcp.sh
```

### Étape 2 : Configuration de Firebase

#### 2.1 Initialiser Firebase

```bash
# Se connecter à Firebase
firebase login

# Initialiser le projet (choisir le projet GCP créé)
firebase init

# Sélectionner:
# - Hosting
# - Authentication (configurer via console)
```

#### 2.2 Configurer Firebase Authentication (#3)

1. Aller sur la [Console Firebase](https://console.firebase.google.com)
2. Sélectionner votre projet
3. Aller dans **Authentication** > **Sign-in method**
4. Activer **Email/Password**
5. Récupérer les credentials Firebase (Project Settings > General)

#### 2.3 Télécharger le Service Account Key

1. Dans la console Firebase, aller dans **Project Settings** > **Service accounts**
2. Cliquer sur **Generate new private key**
3. Sauvegarder le fichier JSON dans `backend/serviceAccountKey.json`

### Étape 3 : Configuration Locale

#### 3.1 Backend

```bash
cd backend

# Copier le fichier d'environnement
cp .env.example .env

# Éditer .env avec vos valeurs
# DB_USER=cloudpics_user
# DB_PASSWORD=your-password
# DB_HOST=127.0.0.1  (pour local, utiliser Cloud SQL Proxy)
# DB_NAME=cloudpics
# GCS_BUCKET_NAME=cloudpics-images-your-project-id
# GCP_PROJECT_ID=your-project-id
# GOOGLE_APPLICATION_CREDENTIALS=./serviceAccountKey.json

# Installer les dépendances
npm install

# Initialiser la base de données
npm run init-db
```

#### 3.2 Frontend

```bash
cd frontend

# Copier le fichier d'environnement
cp .env.example .env

# Éditer .env avec vos credentials Firebase
# VITE_FIREBASE_API_KEY=your-api-key
# VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
# VITE_FIREBASE_PROJECT_ID=your-project-id
# VITE_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
# VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
# VITE_FIREBASE_APP_ID=your-app-id
# VITE_API_URL=http://localhost:8080

# Installer les dépendances
npm install
```

### Étape 4 : Lancement en Local

#### 4.1 Démarrer le Cloud SQL Proxy (pour développement local)

```bash
# Télécharger Cloud SQL Proxy
# Linux/Mac:
wget https://dl.google.com/cloudsql/cloud_sql_proxy.linux.amd64 -O cloud_sql_proxy
chmod +x cloud_sql_proxy

# Windows:
# Télécharger depuis https://dl.google.com/cloudsql/cloud_sql_proxy.x64.exe

# Démarrer le proxy
./cloud_sql_proxy -instances=your-project-id:europe-west1:cloudpics-db=tcp:5432
```

#### 4.2 Démarrer le Backend

```bash
cd backend
npm run dev
# L'API sera disponible sur http://localhost:8080
```

#### 4.3 Démarrer le Frontend

```bash
cd frontend
npm run dev
# L'application sera disponible sur http://localhost:3000
```

## 🚢 Déploiement en Production

### Déploiement du Backend sur Cloud Run (#1b)

#### Option 1 : Script automatique (recommandé)

**Windows (PowerShell):**
```powershell
.\scripts\deploy-backend.ps1
```

**Linux/Mac:**
```bash
chmod +x scripts/deploy-backend.sh
./scripts/deploy-backend.sh
```

#### Option 2 : Commandes manuelles

```bash
# Build de l'image Docker
gcloud builds submit --tag gcr.io/your-project-id/cloudpics-api ./backend

# Déployer sur Cloud Run
gcloud run deploy cloudpics-api \
  --image gcr.io/your-project-id/cloudpics-api \
  --platform managed \
  --region europe-west1 \
  --allow-unauthenticated \
  --set-env-vars "NODE_ENV=production,USE_SECRET_MANAGER=true,GCP_PROJECT_ID=your-project-id,GCS_BUCKET_NAME=cloudpics-images-your-project-id" \
  --add-cloudsql-instances your-project-id:europe-west1:cloudpics-db \
  --service-account cloudpics-api@your-project-id.iam.gserviceaccount.com \
  --memory 512Mi \
  --timeout 300
```

### Déploiement du Frontend sur Firebase Hosting (#1a)

#### Option 1 : Script automatique (recommandé)

**Windows (PowerShell):**
```powershell
.\scripts\deploy-frontend.ps1
```

**Linux/Mac:**
```bash
chmod +x scripts/deploy-frontend.sh
./scripts/deploy-frontend.sh
```

#### Option 2 : Commandes manuelles

```bash
# Build de l'application
cd frontend
npm run build

# Déployer sur Firebase
cd ..
firebase deploy --only hosting
```

### Configuration du Rewriting (API Proxy)

Le fichier `firebase.json` est déjà configuré pour rediriger les appels `/api/*` vers Cloud Run.

Assurez-vous que le `serviceId` dans `firebase.json` correspond au nom de votre service Cloud Run:

```json
{
  "hosting": {
    "rewrites": [
      {
        "source": "/api/**",
        "run": {
          "serviceId": "cloudpics-api",
          "region": "europe-west1"
        }
      }
    ]
  }
}
```

## 📊 Surveillance et Monitoring (#7)

### Cloud Monitoring (APM)

#### Voir les logs de l'API

```bash
# Via gcloud CLI
gcloud logging read "resource.type=cloud_run_revision AND resource.labels.service_name=cloudpics-api" --limit 50

# Ou via la console
# https://console.cloud.google.com/logs
```

#### Métriques importantes à surveiller

1. **Temps de réponse des endpoints API**
   - Console → Cloud Run → cloudpics-api → Metrics
   - Rechercher: "Request latency"

2. **Taux d'erreurs 4xx/5xx**
   - Console → Cloud Run → cloudpics-api → Logs
   - Filtrer par severity: ERROR

3. **Utilisation de la base de données**
   - Console → SQL → cloudpics-db → Monitoring

4. **Stockage Cloud Storage**
   - Console → Cloud Storage → Metrics

#### Créer des alertes

```bash
# Exemple: Alerte si taux d'erreur > 5%
gcloud alpha monitoring policies create \
  --notification-channels=CHANNEL_ID \
  --display-name="CloudPics API Errors" \
  --condition-display-name="High error rate" \
  --condition-threshold-value=0.05 \
  --condition-threshold-duration=300s
```

### Dashboards recommandés

Dans Cloud Monitoring, créer un dashboard avec:
- Latence moyenne des requêtes API
- Nombre de requêtes par minute
- Taux d'erreurs (4xx, 5xx)
- Connexions actives à Cloud SQL
- Espace utilisé dans Cloud Storage
- Nombre d'utilisateurs authentifiés (via Firebase)

## 🔐 Sécurité

### Best Practices Implémentées

1. **Authentification**: Tous les endpoints API sont protégés par Firebase Auth
2. **Secrets**: Credentials stockés dans Secret Manager (pas dans le code)
3. **HTTPS**: Tout le trafic est chiffré (Cloud Run et Firebase Hosting)
4. **CORS**: Configuré pour accepter uniquement votre domaine
5. **Validation**: Validation des fichiers uploadés (type, taille)
6. **Service Account**: Permissions minimales (principe du moindre privilège)

### Recommandations supplémentaires

- Activer Cloud Armor pour la protection DDoS
- Configurer des quotas sur les API
- Activer l'audit logging
- Mettre en place une politique de backup de Cloud SQL

## 💰 Estimation des Coûts

Pour un usage modéré (< 1000 utilisateurs/mois):

- **Cloud Run**: ~5-10€/mois (niveau gratuit généreux)
- **Cloud SQL**: ~10-20€/mois (db-f1-micro)
- **Cloud Storage**: ~0.02€/GB/mois
- **Firebase Hosting**: Gratuit (sous 10GB)
- **Firebase Auth**: Gratuit (sous 50k utilisateurs)
- **Secret Manager**: ~0.06€/secret/mois

**Total estimé**: 15-35€/mois

## 🐛 Dépannage

### Problème: "Connection refused" à la base de données

**Solution**: Vérifier que Cloud SQL Proxy est démarré en local, ou que Cloud Run a les bonnes permissions en production.

### Problème: Images non visibles

**Solution**: Vérifier que le bucket est public:
```bash
gsutil iam ch allUsers:objectViewer gs://your-bucket-name
```

### Problème: Erreur d'authentification Firebase

**Solution**: Vérifier que les credentials Firebase sont corrects dans `.env` et que l'authentification Email/Password est activée.

### Problème: Build Docker échoue

**Solution**: Vérifier que `serviceAccountKey.json` n'est PAS committé et utiliser les variables d'environnement en production.

## 📚 Ressources

- [Documentation Cloud Run](https://cloud.google.com/run/docs)
- [Documentation Cloud SQL](https://cloud.google.com/sql/docs)
- [Documentation Cloud Storage](https://cloud.google.com/storage/docs)
- [Documentation Firebase](https://firebase.google.com/docs)
- [Documentation React](https://react.dev)
- [Documentation Express.js](https://expressjs.com)

## 📝 License

MIT

## 👥 Contribution

Les contributions sont les bienvenues ! N'hésitez pas à ouvrir une issue ou une pull request.

---

Développé avec ❤️ pour le Cloud Computing
