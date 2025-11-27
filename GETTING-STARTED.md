# Guide de Démarrage - CloudPics

## ⚠️ Ordre d'Installation Correct

### Étape 1 : Installation des Dépendances

**Depuis la RACINE du projet** (`E:\IL MASTER\S3\Cloud Computing\Projet\`):

```powershell
# Backend
cd backend
npm install
cd ..

# Frontend
cd frontend
npm install
cd ..

# Ou installer le package racine (optionnel)
npm install
```

### Étape 2 : Configuration des Variables d'Environnement

#### Backend
```powershell
cd backend
cp .env.example .env
# Éditer .env avec vos valeurs
cd ..
```

#### Frontend
```powershell
cd frontend
cp .env.example .env
# Éditer .env avec vos valeurs Firebase
cd ..
```

### Étape 3 : Lancer l'Application

#### Option A : Lancer Backend et Frontend Séparément

**Terminal 1 - Backend:**
```powershell
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```powershell
cd frontend
npm run dev
```

#### Option B : Lancer les Deux en Parallèle (Recommandé)

**Depuis la racine du projet:**
```powershell
# Installer concurrently si pas déjà fait
npm install

# Lancer les deux
npm run dev
```

## 🔧 Résolution des Problèmes

### Problème : "Missing script: install:all"

**Solution :** Cette commande doit être exécutée depuis la RACINE du projet, pas depuis `frontend/` ou `backend/`.

```powershell
# Retourner à la racine
cd "E:\IL MASTER\S3\Cloud Computing\Projet"

# Puis exécuter
npm run install:all
```

### Problème : Erreur de syntaxe dans setup-gcp.ps1

**Solution :** Le fichier a été corrigé. Les accents dans PowerShell peuvent causer des problèmes.

### Problème : npm audit vulnerabilities

Les vulnérabilités détectées sont dans les dépendances de développement (ESLint, etc.) et n'affectent pas la production.

**Pour corriger (optionnel) :**
```powershell
cd frontend
npm audit fix
# Ou pour tout corriger (peut casser des choses)
npm audit fix --force
```

## 📝 Configuration Minimale pour Développement Local

### 1. Backend `.env`

```env
PORT=8080
DB_USER=postgres
DB_PASSWORD=votre-mot-de-passe
DB_HOST=localhost
DB_NAME=cloudpics_dev
DB_PORT=5432
GCS_BUCKET_NAME=cloudpics-dev-bucket
GCP_PROJECT_ID=votre-project-id
GOOGLE_APPLICATION_CREDENTIALS=./serviceAccountKey.json
NODE_ENV=development
USE_SECRET_MANAGER=false
```

### 2. Frontend `.env`

```env
VITE_FIREBASE_API_KEY=votre-api-key
VITE_FIREBASE_AUTH_DOMAIN=votre-projet.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=votre-projet-id
VITE_FIREBASE_STORAGE_BUCKET=votre-projet.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
VITE_API_URL=http://localhost:8080
```

### 3. Base de Données PostgreSQL

**Option 1 : PostgreSQL Local**

```powershell
# Installer PostgreSQL
# Puis créer la base de données
psql -U postgres
CREATE DATABASE cloudpics_dev;
\q

# Initialiser le schéma
cd backend
npm run init-db
```

**Option 2 : Cloud SQL Proxy (Recommandé)**

```powershell
# Télécharger Cloud SQL Proxy
# Puis lancer
.\cloud_sql_proxy.exe -instances=PROJECT_ID:REGION:INSTANCE=tcp:5432
```

## 🚀 Démarrage Rapide (Sans GCP)

Pour tester rapidement sans configurer GCP :

1. **Installer PostgreSQL en local**
2. **Créer la base de données** : `cloudpics_dev`
3. **Configurer Firebase** (gratuit)
4. **Modifier les `.env`** comme ci-dessus
5. **Lancer** :
   ```powershell
   # Terminal 1
   cd backend && npm run dev
   
   # Terminal 2
   cd frontend && npm run dev
   ```

## ✅ Vérification

Une fois lancé, vous devriez voir :

**Backend (Terminal 1):**
```
✅ CloudPics API démarrée sur le port 8080
📍 Environnement: development
🔗 URL: http://localhost:8080
```

**Frontend (Terminal 2):**
```
  VITE v5.0.8  ready in 500 ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
```

**Ouvrir:** http://localhost:3000

## 📞 Besoin d'Aide ?

Consultez :
- [DEVELOPMENT.md](../DEVELOPMENT.md) - Guide complet
- [README.md](../README.md) - Documentation principale
- [QUICKSTART.md](../QUICKSTART.md) - Démarrage rapide
