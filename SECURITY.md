# Guide de Sécurité - CloudPics

## 🔒 Bonnes Pratiques de Sécurité

### 1. Gestion des Secrets

#### ❌ À NE JAMAIS FAIRE

```javascript
// MAUVAIS - Credentials en dur dans le code
const dbConfig = {
  user: 'myuser',
  password: 'mypassword123',
  host: 'localhost'
};

// MAUVAIS - API keys exposées
const firebaseConfig = {
  apiKey: 'AIzaSyA...',  // Ne jamais committer
};
```

#### ✅ À FAIRE

```javascript
// BON - Utiliser les variables d'environnement
const dbConfig = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST
};

// BON - API keys dans .env
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
};
```

#### Checklist Secrets

- [ ] Tous les secrets dans `.env` (jamais dans le code)
- [ ] `.env` dans `.gitignore`
- [ ] `serviceAccountKey.json` dans `.gitignore`
- [ ] Secret Manager activé en production
- [ ] Rotation régulière des secrets (tous les 90 jours)
- [ ] Pas de credentials dans les logs

### 2. Authentification

#### Firebase Authentication

**Configuration sécurisée:**

```javascript
// Vérifier que l'email est vérifié avant actions sensibles
if (!user.emailVerified) {
  await sendEmailVerification(user);
  throw new Error('Veuillez vérifier votre email');
}

// Utiliser la ré-authentification pour actions critiques
const credential = EmailAuthProvider.credential(email, password);
await reauthenticateWithCredential(user, credential);
```

#### Backend - Vérification des Tokens

```javascript
// TOUJOURS vérifier le token sur chaque requête
async function authenticateUser(req, res, next) {
  const token = req.headers.authorization?.split('Bearer ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'Non autorisé' });
  }
  
  try {
    const decodedToken = await admin.auth().verifyIdToken(token);
    req.user_uid = decodedToken.uid;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Token invalide' });
  }
}
```

#### Checklist Authentification

- [ ] Firebase Auth activé avec Email/Password
- [ ] Vérification du token sur toutes les routes API
- [ ] Tokens expirés gérés correctement
- [ ] Ré-authentification pour actions sensibles
- [ ] Rate limiting sur les endpoints de login

### 3. Autorisation

#### Isolation par Utilisateur

**TOUJOURS** filtrer par `user_uid`:

```javascript
// BON - Filtre par utilisateur
app.get('/api/images', authenticateUser, async (req, res) => {
  const images = await db.query(
    'SELECT * FROM images WHERE user_uid = $1',
    [req.user_uid]
  );
  res.json(images);
});

// MAUVAIS - Pas de filtre utilisateur
app.get('/api/images', async (req, res) => {
  const images = await db.query('SELECT * FROM images');
  res.json(images);  // Expose toutes les images !
});
```

#### Checklist Autorisation

- [ ] Toutes les requêtes DB filtrent par `user_uid`
- [ ] Vérification que l'utilisateur possède la ressource
- [ ] Pas d'exposition de données d'autres utilisateurs
- [ ] Validation des IDs avant utilisation

### 4. Validation des Entrées

#### Upload de Fichiers

```javascript
// Validation stricte
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB max
    files: 1  // 1 fichier à la fois
  },
  fileFilter: (req, file, cb) => {
    // Whitelist de types MIME
    const allowedMimes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp'
    ];
    
    if (!allowedMimes.includes(file.mimetype)) {
      return cb(new Error('Type de fichier non autorisé'));
    }
    
    // Vérifier aussi l'extension
    const ext = path.extname(file.originalname).toLowerCase();
    const allowedExts = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
    
    if (!allowedExts.includes(ext)) {
      return cb(new Error('Extension de fichier non autorisée'));
    }
    
    cb(null, true);
  }
});
```

#### Validation des Données

```javascript
// Utiliser une bibliothèque de validation (ex: Joi, Yup)
const schema = Joi.object({
  title: Joi.string().min(1).max(255).required(),
  description: Joi.string().max(1000).optional()
});

const { error, value } = schema.validate(req.body);
if (error) {
  return res.status(400).json({ error: error.details[0].message });
}
```

#### Checklist Validation

- [ ] Validation de tous les inputs utilisateur
- [ ] Whitelist (pas blacklist) pour types de fichiers
- [ ] Limites de taille strictes
- [ ] Sanitization des données avant insertion DB
- [ ] Validation des UUIDs et IDs

### 5. Injection SQL

#### ❌ À NE JAMAIS FAIRE

```javascript
// DANGEREUX - SQL Injection possible
const query = `SELECT * FROM images WHERE user_uid = '${userId}'`;
const result = await db.query(query);
```

#### ✅ À FAIRE

```javascript
// SÛR - Requêtes paramétrées
const query = 'SELECT * FROM images WHERE user_uid = $1';
const result = await db.query(query, [userId]);
```

#### Checklist SQL

- [ ] TOUJOURS utiliser des requêtes paramétrées
- [ ] Jamais de concaténation de strings SQL
- [ ] Validation des inputs avant requêtes
- [ ] Principe du moindre privilège pour DB user

### 6. CORS

#### Configuration Sécurisée

```javascript
const cors = require('cors');

// Développement
if (process.env.NODE_ENV === 'development') {
  app.use(cors({
    origin: 'http://localhost:3000',
    credentials: true
  }));
}

// Production - Whitelist strict
else {
  app.use(cors({
    origin: [
      'https://your-app.web.app',
      'https://your-app.firebaseapp.com',
      'https://your-custom-domain.com'
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
  }));
}
```

#### Checklist CORS

- [ ] Whitelist d'origines stricte en production
- [ ] Pas de `origin: '*'` en production
- [ ] Methods limitées au nécessaire
- [ ] Headers limitées au nécessaire

### 7. Sécurité Cloud Storage

#### Configuration du Bucket

```bash
# Rendre le bucket PUBLIC en lecture (pour les images)
gsutil iam ch allUsers:objectViewer gs://your-bucket

# Mais empêcher l'écriture publique
gsutil iam ch -d allUsers:objectCreator gs://your-bucket

# Activer le versioning (récupération en cas de suppression)
gsutil versioning set on gs://your-bucket

# Configurer lifecycle (suppression auto après X jours)
gsutil lifecycle set lifecycle.json gs://your-bucket
```

#### Nommage des Fichiers

```javascript
// Utiliser des noms aléatoires (pas le nom original)
const fileName = `${userId}/${uuidv4()}${ext}`;

// Jamais:
const fileName = req.file.originalname;  // Risque d'écrasement
```

#### Checklist Cloud Storage

- [ ] Bucket public en lecture seulement
- [ ] Upload uniquement via API authentifiée
- [ ] Noms de fichiers uniques (UUID)
- [ ] Organisation par utilisateur (`userId/filename`)
- [ ] Versioning activé
- [ ] Lifecycle rules configurées

### 8. Logging et Monitoring

#### Ce qu'il FAUT Logger

```javascript
// BON - Logs d'audit
console.log(`User ${userId} uploaded image ${imageId}`);
console.log(`User ${userId} deleted image ${imageId}`);
console.error(`Failed login attempt for ${email}`);
```

#### Ce qu'il NE FAUT PAS Logger

```javascript
// MAUVAIS - Données sensibles
console.log(`Password: ${password}`);  // JAMAIS
console.log(`Token: ${token}`);  // JAMAIS
console.log(`API Key: ${apiKey}`);  // JAMAIS
```

#### Checklist Logging

- [ ] Logs d'authentification (succès et échecs)
- [ ] Logs des actions critiques (upload, delete)
- [ ] Alertes sur erreurs 500
- [ ] Pas de credentials dans les logs
- [ ] Rotation des logs activée

### 9. Sécurité HTTPS/TLS

#### Configuration

```javascript
// En production, forcer HTTPS
if (process.env.NODE_ENV === 'production') {
  app.use((req, res, next) => {
    if (req.header('x-forwarded-proto') !== 'https') {
      res.redirect(`https://${req.header('host')}${req.url}`);
    } else {
      next();
    }
  });
}
```

#### Headers de Sécurité

```javascript
// Utiliser helmet pour headers de sécurité
const helmet = require('helmet');

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "https://storage.googleapis.com"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));
```

#### Checklist HTTPS

- [ ] HTTPS obligatoire en production
- [ ] Headers de sécurité (Helmet)
- [ ] HSTS activé
- [ ] CSP configuré
- [ ] Cookies en mode Secure

### 10. Rate Limiting

```javascript
const rateLimit = require('express-rate-limit');

// Limiter les tentatives de login
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 tentatives max
  message: 'Trop de tentatives, réessayez plus tard'
});

app.post('/api/login', loginLimiter, ...);

// Limiter les uploads
const uploadLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // 10 uploads max par minute
});

app.post('/api/upload', uploadLimiter, ...);
```

#### Checklist Rate Limiting

- [ ] Rate limiting sur login/signup
- [ ] Rate limiting sur upload
- [ ] Rate limiting sur API en général
- [ ] Messages d'erreur informatifs

### 11. Dépendances

#### Audit Régulier

```bash
# Vérifier les vulnérabilités
npm audit

# Corriger automatiquement
npm audit fix

# Mettre à jour les dépendances
npm update
```

#### Checklist Dépendances

- [ ] `npm audit` régulièrement (hebdomadaire)
- [ ] Dépendances à jour
- [ ] Pas de dépendances inutilisées
- [ ] Lock files committés (`package-lock.json`)
- [ ] Dependabot activé (GitHub)

### 12. Service Account

#### Permissions Minimales

```bash
# Donner UNIQUEMENT les permissions nécessaires
gcloud projects add-iam-policy-binding PROJECT_ID \
  --member="serviceAccount:SA@PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/cloudsql.client"  # Pas "roles/owner" !
```

#### Checklist Service Account

- [ ] Principe du moindre privilège
- [ ] Un SA par service
- [ ] Rotation des clés (tous les 90 jours)
- [ ] Pas de clés dans le code source
- [ ] Audit des permissions régulier

## 🚨 Incidents de Sécurité

### Que Faire en Cas de Compromission

1. **Credentials compromis:**
   - Révoquer immédiatement les credentials
   - Générer de nouveaux secrets
   - Mettre à jour Secret Manager
   - Analyser les logs pour détecter l'utilisation

2. **Token Firebase volé:**
   - Révoquer tous les tokens de l'utilisateur
   - Forcer une ré-authentification
   - Analyser les actions récentes

3. **Service Account Key exposé:**
   - Désactiver la clé immédiatement
   - Créer une nouvelle clé
   - Mettre à jour le déploiement
   - Auditer l'utilisation de la clé

## 📋 Checklist de Sécurité Complète

### Avant de Déployer en Production

- [ ] Tous les secrets dans Secret Manager
- [ ] `.env` et `serviceAccountKey.json` dans `.gitignore`
- [ ] Authentification sur toutes les routes API
- [ ] Validation de tous les inputs
- [ ] Requêtes SQL paramétrées
- [ ] CORS configuré strictement
- [ ] HTTPS forcé
- [ ] Rate limiting activé
- [ ] Headers de sécurité (Helmet)
- [ ] Logs configurés (sans données sensibles)
- [ ] `npm audit` sans vulnérabilités critiques
- [ ] Monitoring et alertes configurés
- [ ] Bucket Storage sécurisé
- [ ] Service Account avec permissions minimales
- [ ] Backup de la base de données configuré

### Maintenance Régulière

- [ ] Hebdomadaire: `npm audit` et mise à jour dépendances
- [ ] Mensuel: Revue des logs et alertes
- [ ] Trimestriel: Rotation des secrets
- [ ] Annuel: Audit de sécurité complet

## 📚 Ressources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Node.js Security Best Practices](https://nodejs.org/en/docs/guides/security/)
- [Google Cloud Security Best Practices](https://cloud.google.com/security/best-practices)
- [Firebase Security Rules](https://firebase.google.com/docs/rules)

---

**La sécurité est un processus continu, pas une destination !** 🔒
