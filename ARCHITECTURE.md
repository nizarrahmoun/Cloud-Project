# Architecture CloudPics

## Diagramme d'Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         UTILISATEUR                              │
└─────────────────────────┬───────────────────────────────────────┘
                          │
                          │ HTTPS
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                  Firebase Hosting (#1a + #6)                     │
│                      + Cloud CDN                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │  index.html  │  │   app.js     │  │  styles.css  │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└─────────────────────────┬───────────────────────────────────────┘
                          │
                ┌─────────┴─────────┐
                │                   │
        Fichiers statiques    Requêtes /api/*
                │                   │
                │                   ▼
                │         ┌──────────────────┐
                │         │  Cloud Run (#1b) │
                │         │   Node.js API    │
                │         └────────┬─────────┘
                │                  │
                │         ┌────────┴────────┐
                │         │                 │
                │         ▼                 ▼
                │  ┌──────────────┐  ┌──────────────┐
                │  │ Secret Mgr   │  │   Firebase   │
                │  │    (#4)      │  │   Auth (#3)  │
                │  └──────────────┘  └──────────────┘
                │         │
                │         │ Credentials
                │         ▼
                │  ┌─────────────────────────────┐
                │  │   Cloud SQL (#2)            │
                │  │   PostgreSQL                │
                │  │  ┌──────────┐  ┌─────────┐ │
                │  │  │  users   │  │ images  │ │
                │  │  └──────────┘  └─────────┘ │
                │  └─────────────────────────────┘
                │
                ▼
      ┌──────────────────────┐
      │ Cloud Storage (#5)   │
      │  Images Bucket       │
      │  ┌────┐ ┌────┐       │
      │  │img1│ │img2│ ...   │
      │  └────┘ └────┘       │
      └──────────────────────┘
                │
                │ Public URLs (via CDN)
                ▼
      ┌──────────────────────┐
      │   Cloud CDN (#6)     │
      └──────────────────────┘
                │
                ▼
         Images affichées
         dans le navigateur
```

## Flux de Données

### 1. Authentification
```
User → Firebase Auth SDK → Firebase Auth Service
                                    ↓
                              Token JWT généré
                                    ↓
User ← Token ← Firebase Auth Service
```

### 2. Upload d'Image
```
User → Frontend (React)
         ↓
      Sélection fichier + metadata
         ↓
      POST /api/upload + JWT Token
         ↓
      Cloud Run (Backend)
         ↓
      Vérification JWT (Firebase Admin)
         ↓
      Upload vers Cloud Storage
         ↓
      Métadonnées → PostgreSQL (Cloud SQL)
         ↓
      Retour URL publique
         ↓
      Frontend affiche confirmation
```

### 3. Affichage Galerie
```
User → GET /api/images + JWT Token
         ↓
      Cloud Run vérifie JWT
         ↓
      Query PostgreSQL (user_uid)
         ↓
      Retour liste URLs
         ↓
      Frontend affiche images
         ↓
      Images chargées depuis Cloud Storage
      via CDN (Cache)
```

## Services et Responsabilités

### Frontend (Firebase Hosting #1a)
- **Rôle**: Interface utilisateur React
- **Technologie**: React + Vite
- **Déploiement**: Firebase Hosting
- **Responsabilités**:
  - Authentification utilisateur (Firebase Auth SDK)
  - Upload de fichiers
  - Affichage galerie
  - Gestion de l'état (React Context)

### Backend API (Cloud Run #1b)
- **Rôle**: API REST
- **Technologie**: Node.js + Express
- **Déploiement**: Cloud Run (Docker)
- **Responsabilités**:
  - Vérification des tokens JWT
  - Gestion des uploads
  - CRUD images dans PostgreSQL
  - Interaction avec Cloud Storage

### Base de Données (Cloud SQL #2)
- **Rôle**: Stockage relationnel
- **Technologie**: PostgreSQL 15
- **Responsabilités**:
  - Stockage métadonnées utilisateurs
  - Stockage métadonnées images
  - Relations entre users et images

### Authentification (Firebase Auth #3)
- **Rôle**: Gestion identité
- **Technologie**: Firebase Authentication
- **Responsabilités**:
  - Inscription/Connexion utilisateurs
  - Génération tokens JWT
  - Vérification tokens (via Admin SDK)

### Secrets (Secret Manager #4)
- **Rôle**: Gestion sécurisée des secrets
- **Technologie**: Google Secret Manager
- **Responsabilités**:
  - Stockage credentials DB
  - Exposition sécurisée à Cloud Run
  - Rotation des secrets

### Stockage Objets (Cloud Storage #5)
- **Rôle**: Stockage fichiers images
- **Technologie**: Google Cloud Storage
- **Responsabilités**:
  - Stockage durable des images
  - URLs publiques
  - Versioning (optionnel)

### CDN (Cloud CDN #6)
- **Rôle**: Distribution contenu
- **Technologie**: Cloud CDN (via Firebase)
- **Responsabilités**:
  - Cache des fichiers statiques
  - Cache des images
  - Réduction latence

### Monitoring (Cloud Monitoring #7)
- **Rôle**: Observabilité
- **Technologie**: Google Cloud Monitoring
- **Responsabilités**:
  - Logs centralisés
  - Métriques performance
  - Alertes
  - Dashboards

## Sécurité

### Couche 1 : Réseau
- ✅ HTTPS obligatoire (Cloud Run + Firebase)
- ✅ CORS configuré
- ✅ Pas d'IP publiques exposées

### Couche 2 : Authentification
- ✅ Firebase Auth (tokens JWT)
- ✅ Vérification token sur chaque requête API
- ✅ Pas de données sensibles côté client

### Couche 3 : Autorisations
- ✅ Service Account avec permissions minimales
- ✅ Isolation par utilisateur (user_uid)
- ✅ Validation des uploads (type, taille)

### Couche 4 : Données
- ✅ Secrets dans Secret Manager
- ✅ Pas de credentials en clair
- ✅ Encryption at rest (Cloud SQL, Cloud Storage)
- ✅ Encryption in transit (HTTPS/TLS)

## Scalabilité

### Cloud Run (Backend)
- Auto-scaling: 0 à 10 instances
- CPU: 1 vCPU par instance
- Mémoire: 512 MB par instance
- Concurrency: 80 requêtes/instance

### Cloud SQL
- Instance: db-f1-micro (scalable)
- Connexions max: 25
- Possibilité de scale vertical

### Cloud Storage
- Illimité
- Multi-régional pour haute disponibilité
- CDN pour performance globale

## Coûts Estimés

| Service | Usage modéré | Notes |
|---------|-------------|-------|
| Cloud Run | €5-10/mois | Niveau gratuit généreux |
| Cloud SQL | €10-20/mois | db-f1-micro |
| Cloud Storage | €0.02/GB | + €0.12/GB sortant |
| Firebase Hosting | Gratuit | < 10 GB/mois |
| Firebase Auth | Gratuit | < 50k utilisateurs |
| Secret Manager | €0.30/mois | 5 secrets |
| Cloud Monitoring | Gratuit | Niveau gratuit |
| **TOTAL** | **€15-35/mois** | 1000 utilisateurs actifs |

## Performance

### Objectifs
- ⚡ Temps de réponse API: < 200ms
- ⚡ Temps de chargement page: < 2s
- ⚡ Upload d'image: < 3s (image 2MB)

### Optimisations
- CDN pour contenu statique
- Images servies directement par Cloud Storage
- Connexion pooling PostgreSQL
- Lazy loading des images
- Compression (gzip) activée
