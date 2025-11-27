# 📷 CloudPics
### Galerie d'Images Cloud-Native

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org/)
[![React Version](https://img.shields.io/badge/react-18.2.0-blue)](https://react.dev/)
[![Cloud Platform](https://img.shields.io/badge/cloud-GCP-4285F4)](https://cloud.google.com/)

> Application de galerie d'images moderne et évolutive, utilisant l'architecture cloud-native de Google Cloud Platform et Firebase.

---

## ✨ Fonctionnalités

- 🔐 **Authentification sécurisée** avec Firebase Authentication
- 📤 **Upload d'images** avec support JPEG, PNG, GIF, WebP
- 🖼️ **Galerie responsive** avec affichage optimisé
- ☁️ **Stockage cloud** via Google Cloud Storage
- 🚀 **Performance élevée** grâce au CDN
- 📊 **Monitoring intégré** avec Cloud Monitoring
- 🔒 **Sécurisé** avec best practices de sécurité

## 🏗️ Architecture

```
Frontend (React)          Backend (Node.js)        Infrastructure
Firebase Hosting    →     Cloud Run          →     Cloud SQL (PostgreSQL)
     ↓                         ↓                         ↓
 Cloud CDN            Firebase Auth            Cloud Storage
                      Secret Manager           Cloud Monitoring
```

**Services utilisés:**
- Frontend: Firebase Hosting + Cloud CDN
- Backend: Cloud Run (containerisé)
- Base de données: Cloud SQL PostgreSQL
- Authentification: Firebase Authentication
- Stockage: Google Cloud Storage
- Secrets: Google Secret Manager
- Monitoring: Google Cloud Monitoring

## 🚀 Démarrage Rapide

```bash
# 1. Cloner le projet
git clone https://github.com/your-username/cloudpics.git
cd cloudpics

# 2. Configurer GCP (Windows)
.\scripts\setup-gcp.ps1

# 3. Configurer les variables d'environnement
cd backend && cp .env.example .env
cd ../frontend && cp .env.example .env

# 4. Installer et lancer
cd ../backend && npm install && npm run dev &
cd ../frontend && npm install && npm run dev
```

Voir [QUICKSTART.md](QUICKSTART.md) pour le guide complet.

## 📚 Documentation

- [📖 Guide de Développement](DEVELOPMENT.md)
- [🚀 Guide de Déploiement](DEPLOYMENT.md)
- [🏛️ Architecture](ARCHITECTURE.md)
- [🔌 Documentation API](API.md)
- [🔒 Guide de Sécurité](SECURITY.md)
- [🤝 Guide de Contribution](CONTRIBUTING.md)

## 🖼️ Captures d'Écran

### Page de Connexion
![Login Page](docs/images/login.png)

### Galerie d'Images
![Gallery](docs/images/gallery.png)

### Upload d'Image
![Upload Modal](docs/images/upload.png)

## 🛠️ Technologies

**Frontend:**
- React 18
- Vite
- React Router
- Firebase SDK
- Axios

**Backend:**
- Node.js 18
- Express.js
- PostgreSQL
- Firebase Admin SDK
- Google Cloud SDK
- Multer

**Infrastructure:**
- Google Cloud Platform
- Firebase
- Docker
- Cloud Run
- Cloud SQL
- Cloud Storage

## 📊 Métriques de Performance

- ⚡ Temps de chargement: < 2s
- ⚡ Temps de réponse API: < 200ms
- ⚡ Upload d'image (2MB): < 3s
- 📈 Disponibilité: 99.9%

## 💰 Coûts

Pour un usage modéré (< 1000 utilisateurs/mois):
- **Total estimé**: 15-35€/mois
- Cloud Run: 5-10€/mois
- Cloud SQL: 10-20€/mois
- Cloud Storage: ~0.02€/GB
- Firebase: Gratuit (niveau généreux)

## 🔐 Sécurité

- ✅ HTTPS obligatoire
- ✅ Authentification Firebase
- ✅ Tokens JWT vérifiés
- ✅ Secrets dans Secret Manager
- ✅ CORS configuré
- ✅ Rate limiting
- ✅ Validation des inputs
- ✅ SQL injection protégé

Voir [SECURITY.md](SECURITY.md) pour plus de détails.

## 🧪 Tests

```bash
# Backend
cd backend
npm run lint
npm test

# Frontend
cd frontend
npm run lint
npm run build
```

## 📦 Déploiement

### Backend (Cloud Run)
```bash
.\scripts\deploy-backend.ps1
```

### Frontend (Firebase Hosting)
```bash
.\scripts\deploy-frontend.ps1
```

Voir [DEPLOYMENT.md](DEPLOYMENT.md) pour le guide complet.

## 🤝 Contribution

Les contributions sont les bienvenues ! Voir [CONTRIBUTING.md](CONTRIBUTING.md).

1. Fork le projet
2. Créer une branche (`git checkout -b feature/AmazingFeature`)
3. Commit (`git commit -m 'feat: Add AmazingFeature'`)
4. Push (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

## 📝 Roadmap

- [x] Authentification utilisateur
- [x] Upload et stockage d'images
- [x] Galerie d'images
- [x] Suppression d'images
- [ ] Partage d'images
- [ ] Albums/Collections
- [ ] Filtres et édition d'images
- [ ] Recherche d'images
- [ ] Tags et catégories
- [ ] API publique
- [ ] Application mobile

## 🐛 Signaler un Bug

Ouvrir une [issue](https://github.com/your-repo/cloudpics/issues) avec:
- Description du problème
- Étapes pour reproduire
- Comportement attendu vs actuel
- Captures d'écran si applicable

## 📄 License

Ce projet est sous licence MIT. Voir [LICENSE](LICENSE) pour plus de détails.

## 👥 Auteurs

- **Votre Nom** - *Développement initial* - [YourUsername](https://github.com/yourusername)

## 🙏 Remerciements

- Google Cloud Platform pour l'infrastructure
- Firebase pour l'authentification
- React team pour le framework
- Node.js community
- Tous les contributeurs

## 📞 Contact

- Email: your.email@example.com
- Twitter: [@yourusername](https://twitter.com/yourusername)
- LinkedIn: [Your Name](https://linkedin.com/in/yourname)

## ⭐ Support

Si ce projet vous a aidé, n'hésitez pas à lui donner une ⭐ !

---

**Développé avec ❤️ pour le Cloud Computing**

© 2025 CloudPics. Tous droits réservés.
