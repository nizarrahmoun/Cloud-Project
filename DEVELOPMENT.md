# Guide de Développement Local - CloudPics

## 🛠️ Configuration de l'Environnement de Développement

### Prérequis
- Node.js 18+ et npm
- PostgreSQL 15 (ou Cloud SQL Proxy)
- Git
- Un éditeur de code (VS Code recommandé)
- Google Cloud SDK (gcloud)
- Compte Firebase

---

## 📦 Installation

### 1. Cloner le Projet

```bash
git clone https://github.com/your-username/cloudpics.git
cd cloudpics
```

### 2. Installation Backend

```bash
cd backend

# Installer les dépendances
npm install

# Copier le fichier d'environnement
cp .env.example .env
```

**Éditer `backend/.env`:**
```env
PORT=8080
DB_USER=postgres
DB_PASSWORD=your-local-password
DB_HOST=localhost
DB_NAME=cloudpics_dev
DB_PORT=5432
GCS_BUCKET_NAME=cloudpics-dev-bucket
GCP_PROJECT_ID=your-project-id
GOOGLE_APPLICATION_CREDENTIALS=./serviceAccountKey.json
NODE_ENV=development
USE_SECRET_MANAGER=false
```

### 3. Installation Frontend

```bash
cd frontend

# Installer les dépendances
npm install

# Copier le fichier d'environnement
cp .env.example .env
```

**Éditer `frontend/.env`:**
```env
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef
VITE_API_URL=http://localhost:8080
```

---

## 🗄️ Configuration de la Base de Données

### Option 1 : PostgreSQL Local

#### Installation PostgreSQL

**Windows:**
```powershell
# Télécharger depuis https://www.postgresql.org/download/windows/
# Ou via Chocolatey:
choco install postgresql
```

**Mac:**
```bash
brew install postgresql@15
brew services start postgresql@15
```

**Linux:**
```bash
sudo apt update
sudo apt install postgresql-15
sudo systemctl start postgresql
```

#### Créer la Base de Données

```bash
# Se connecter à PostgreSQL
psql -U postgres

# Créer la base de données
CREATE DATABASE cloudpics_dev;

# Créer un utilisateur (optionnel)
CREATE USER cloudpics_user WITH PASSWORD 'your-password';
GRANT ALL PRIVILEGES ON DATABASE cloudpics_dev TO cloudpics_user;

# Quitter
\q
```

#### Initialiser le Schéma

```bash
cd backend
npm run init-db
```

### Option 2 : Cloud SQL Proxy (Recommandé)

#### Télécharger Cloud SQL Proxy

**Windows:**
```powershell
Invoke-WebRequest -Uri https://dl.google.com/cloudsql/cloud_sql_proxy.x64.exe -OutFile cloud_sql_proxy.exe
```

**Mac:**
```bash
curl -o cloud_sql_proxy https://dl.google.com/cloudsql/cloud_sql_proxy.darwin.amd64
chmod +x cloud_sql_proxy
```

**Linux:**
```bash
wget https://dl.google.com/cloudsql/cloud_sql_proxy.linux.amd64 -O cloud_sql_proxy
chmod +x cloud_sql_proxy
```

#### Démarrer le Proxy

```bash
# Format: PROJECT_ID:REGION:INSTANCE_NAME
./cloud_sql_proxy -instances=your-project:europe-west1:cloudpics-db=tcp:5432
```

**Laisser cette fenêtre ouverte pendant le développement.**

---

## 🔑 Configuration Firebase

### 1. Créer un Projet Firebase

1. Aller sur https://console.firebase.google.com
2. Créer un nouveau projet (ou utiliser un projet GCP existant)
3. Activer Firebase Authentication
4. Activer Email/Password dans Sign-in methods

### 2. Récupérer les Credentials

**Pour le Frontend:**
1. Project Settings > General
2. Copier la configuration Firebase
3. Coller dans `frontend/.env`

**Pour le Backend:**
1. Project Settings > Service accounts
2. Generate new private key
3. Télécharger le fichier JSON
4. Renommer en `serviceAccountKey.json`
5. Placer dans `backend/`

⚠️ **IMPORTANT**: Ne JAMAIS committer `serviceAccountKey.json` !

---

## 🚀 Lancement de l'Application

### Terminal 1 : Cloud SQL Proxy (si utilisé)
```bash
./cloud_sql_proxy -instances=your-project:europe-west1:cloudpics-db=tcp:5432
```

### Terminal 2 : Backend
```bash
cd backend
npm run dev
```

L'API sera disponible sur http://localhost:8080

### Terminal 3 : Frontend
```bash
cd frontend
npm run dev
```

L'application sera disponible sur http://localhost:3000

---

## 🧪 Tests

### Tester l'API

#### 1. Health Check
```bash
curl http://localhost:8080/health
```

#### 2. Créer un Utilisateur (via Frontend)
1. Ouvrir http://localhost:3000
2. Cliquer sur "Inscription"
3. Entrer email/password
4. Créer le compte

#### 3. Tester l'Upload

**Via Frontend:**
1. Se connecter
2. Cliquer sur "Nouvelle image"
3. Sélectionner une image
4. Entrer titre et description
5. Uploader

**Via cURL (nécessite un token Firebase):**
```bash
# Récupérer le token depuis le navigateur (Developer Tools > Application > Local Storage)
TOKEN="your-firebase-token"

curl -X POST http://localhost:8080/api/upload \
  -H "Authorization: Bearer $TOKEN" \
  -F "image=@test-image.jpg" \
  -F "title=Test Image" \
  -F "description=Testing upload"
```

---

## 🐛 Debugging

### Logs Backend

Les logs s'affichent directement dans le terminal où vous avez lancé `npm run dev`.

**Activer les logs détaillés:**
```bash
# Linux/Mac
DEBUG=* npm run dev

# Windows PowerShell
$env:DEBUG="*"; npm run dev
```

### Logs Frontend

Ouvrir les Developer Tools du navigateur:
- Chrome/Edge: F12
- Firefox: F12
- Safari: Cmd+Option+I

### Debugging PostgreSQL

```bash
# Se connecter à la DB
psql -U postgres -d cloudpics_dev

# Voir les utilisateurs
SELECT * FROM users;

# Voir les images
SELECT * FROM images;

# Voir les statistiques
SELECT * FROM user_stats;
```

### Problèmes Courants

#### "Connection refused" à PostgreSQL
```bash
# Vérifier que PostgreSQL est démarré
# Windows
Get-Service postgresql*

# Mac
brew services list

# Linux
sudo systemctl status postgresql
```

#### "Cannot find module 'xxx'"
```bash
# Réinstaller les dépendances
rm -rf node_modules package-lock.json
npm install
```

#### "Firebase: Error (auth/invalid-api-key)"
- Vérifier que les credentials Firebase dans `.env` sont corrects
- Vérifier que l'API Key est bien activée dans Firebase Console

#### Images ne s'affichent pas
- Vérifier que le bucket Cloud Storage existe
- Vérifier que le bucket est public
- Vérifier la variable `GCS_BUCKET_NAME`

---

## 📝 Développement

### Structure Recommandée des Branches

```
main (production)
  ├── develop (staging)
  │   ├── feature/user-profile
  │   ├── feature/image-filters
  │   └── fix/upload-bug
```

### Workflow Git

```bash
# Créer une nouvelle feature
git checkout -b feature/ma-feature develop

# Faire des commits
git add .
git commit -m "feat: ajout de ma feature"

# Pousser
git push origin feature/ma-feature

# Créer une Pull Request vers develop
```

### Conventions de Commits

Utiliser [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: nouvelle fonctionnalité
fix: correction de bug
docs: documentation
style: formatage
refactor: refactorisation
test: ajout de tests
chore: maintenance
```

### Linting et Formatting

#### Backend
```bash
cd backend
npm run lint
```

#### Frontend
```bash
cd frontend
npm run lint
```

---

## 🔧 Outils de Développement Recommandés

### VS Code Extensions

- **ESLint**: Linting JavaScript/React
- **Prettier**: Formatage de code
- **Thunder Client**: Tester l'API
- **PostgreSQL**: Gestion de base de données
- **Docker**: Si vous utilisez Docker
- **GitLens**: Meilleure intégration Git

### Autres Outils

- **Postman**: Alternative à Thunder Client pour tester l'API
- **pgAdmin**: Interface graphique pour PostgreSQL
- **Firebase Emulator Suite**: Tester Firebase localement

---

## 📊 Monitoring Local

### Voir les Requêtes API

Utiliser Thunder Client ou Postman pour:
1. Créer une collection "CloudPics"
2. Ajouter toutes les routes
3. Configurer une variable d'environnement pour le token

### Voir l'État de la Base de Données

```bash
# Connexion
psql -U postgres -d cloudpics_dev

# Nombre total d'images
SELECT COUNT(*) FROM images;

# Images par utilisateur
SELECT user_uid, COUNT(*) as count FROM images GROUP BY user_uid;

# Espace utilisé (approx)
SELECT pg_size_pretty(pg_total_relation_size('images')) as size;
```

---

## 🎯 Checklist Avant de Committer

- [ ] Code fonctionne en local
- [ ] Pas d'erreurs ESLint
- [ ] Pas de `console.log()` inutiles
- [ ] Variables sensibles dans `.env` (pas en dur)
- [ ] `.env` et `serviceAccountKey.json` dans `.gitignore`
- [ ] README mis à jour si nécessaire
- [ ] Tests passent (si applicable)

---

## 📚 Ressources Utiles

- [Express.js Docs](https://expressjs.com/)
- [React Docs](https://react.dev/)
- [PostgreSQL Docs](https://www.postgresql.org/docs/)
- [Firebase Docs](https://firebase.google.com/docs)
- [Google Cloud Docs](https://cloud.google.com/docs)
- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices)

---

## 💡 Tips

1. **Utiliser des données de test**: Créer des scripts de seed pour peupler la DB
2. **Hot Reload**: Utiliser `nodemon` pour le backend (déjà configuré)
3. **Environnements multiples**: Créer `.env.development` et `.env.production`
4. **Debugger**: Utiliser le debugger de VS Code plutôt que `console.log`

---

Bon développement ! 🚀
