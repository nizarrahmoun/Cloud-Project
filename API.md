# API Documentation - CloudPics

## Base URL
```
Development: http://localhost:8080
Production: https://cloudpics-api-xxx.run.app
```

## Authentification

Toutes les routes API (sauf `/` et `/health`) nécessitent un token Firebase JWT dans l'en-tête Authorization :

```
Authorization: Bearer <firebase-jwt-token>
```

## Endpoints

### Santé du Service

#### GET /
Informations sur l'API

**Réponse:**
```json
{
  "message": "CloudPics API v1.0",
  "status": "running",
  "endpoints": {
    "health": "/health",
    "upload": "POST /api/upload",
    "images": "GET /api/images",
    "imageById": "GET /api/images/:id",
    "deleteImage": "DELETE /api/images/:id"
  }
}
```

#### GET /health
Health check pour Cloud Run

**Réponse:**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

---

### Upload d'Images

#### POST /api/upload
Upload une nouvelle image

**Headers:**
```
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Body (Form Data):**
- `image` (file, required): Fichier image (JPEG, PNG, GIF, WebP, max 10MB)
- `title` (string, required): Titre de l'image
- `description` (string, optional): Description de l'image

**Exemple (curl):**
```bash
curl -X POST https://cloudpics-api-xxx.run.app/api/upload \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "image=@/path/to/image.jpg" \
  -F "title=Mon Image" \
  -F "description=Une belle photo"
```

**Réponse Success (201):**
```json
{
  "success": true,
  "message": "Image uploadée avec succès",
  "image": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "title": "Mon Image",
    "description": "Une belle photo",
    "url": "https://storage.googleapis.com/bucket-name/user-uid/filename.jpg",
    "fileName": "user-uid/550e8400-e29b-41d4-a716-446655440000.jpg",
    "size": 245678,
    "mimeType": "image/jpeg",
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

**Erreurs:**
- `400`: Fichier manquant, titre manquant, type non supporté, fichier trop volumineux
- `401`: Non autorisé (token invalide)
- `500`: Erreur serveur

---

### Récupération d'Images

#### GET /api/images
Récupère toutes les images de l'utilisateur connecté

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `limit` (number, optional): Nombre d'images à retourner (défaut: 50)
- `offset` (number, optional): Décalage pour pagination (défaut: 0)
- `sortBy` (string, optional): Champ de tri (défaut: 'created_at')
- `order` (string, optional): Ordre de tri 'asc' ou 'desc' (défaut: 'desc')

**Exemple:**
```bash
curl https://cloudpics-api-xxx.run.app/api/images?limit=20&offset=0 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Réponse Success (200):**
```json
{
  "success": true,
  "images": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "title": "Mon Image",
      "description": "Une belle photo",
      "image_url": "https://storage.googleapis.com/...",
      "file_name": "user-uid/filename.jpg",
      "file_size": 245678,
      "mime_type": "image/jpeg",
      "created_at": "2024-01-15T10:30:00.000Z",
      "updated_at": "2024-01-15T10:30:00.000Z"
    }
  ],
  "pagination": {
    "total": 42,
    "limit": 20,
    "offset": 0,
    "hasMore": true
  }
}
```

---

#### GET /api/images/:id
Récupère une image spécifique par son ID

**Headers:**
```
Authorization: Bearer <token>
```

**Exemple:**
```bash
curl https://cloudpics-api-xxx.run.app/api/images/550e8400-e29b-41d4-a716-446655440000 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Réponse Success (200):**
```json
{
  "success": true,
  "image": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "title": "Mon Image",
    "description": "Une belle photo",
    "image_url": "https://storage.googleapis.com/...",
    "file_name": "user-uid/filename.jpg",
    "file_size": 245678,
    "mime_type": "image/jpeg",
    "created_at": "2024-01-15T10:30:00.000Z",
    "updated_at": "2024-01-15T10:30:00.000Z"
  }
}
```

**Erreurs:**
- `404`: Image non trouvée
- `401`: Non autorisé

---

### Modification d'Images

#### PUT /api/images/:id
Met à jour les métadonnées d'une image

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Body:**
```json
{
  "title": "Nouveau titre",
  "description": "Nouvelle description"
}
```

**Exemple:**
```bash
curl -X PUT https://cloudpics-api-xxx.run.app/api/images/550e8400-e29b-41d4-a716-446655440000 \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Nouveau titre"}'
```

**Réponse Success (200):**
```json
{
  "success": true,
  "message": "Image mise à jour avec succès",
  "image": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "title": "Nouveau titre",
    "description": "Nouvelle description",
    ...
  }
}
```

---

### Suppression d'Images

#### DELETE /api/images/:id
Supprime une image (fichier et métadonnées)

**Headers:**
```
Authorization: Bearer <token>
```

**Exemple:**
```bash
curl -X DELETE https://cloudpics-api-xxx.run.app/api/images/550e8400-e29b-41d4-a716-446655440000 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Réponse Success (200):**
```json
{
  "success": true,
  "message": "Image supprimée avec succès",
  "deletedId": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Erreurs:**
- `404`: Image non trouvée
- `401`: Non autorisé
- `500`: Erreur lors de la suppression

---

## Codes d'Erreur

| Code | Signification |
|------|---------------|
| 200 | Succès |
| 201 | Créé avec succès |
| 400 | Requête invalide |
| 401 | Non autorisé (token manquant/invalide) |
| 404 | Ressource non trouvée |
| 500 | Erreur serveur |

## Format des Erreurs

```json
{
  "error": "Titre de l'erreur",
  "message": "Description détaillée de l'erreur"
}
```

## Limites

- **Taille maximale des fichiers**: 10 MB
- **Types de fichiers acceptés**: JPEG, PNG, GIF, WebP
- **Rate limiting**: 100 requêtes/minute (à implémenter en production)
- **Timeout**: 300 secondes

## Exemples de Code

### JavaScript (Frontend)

```javascript
// Avec le service API fourni
import { uploadImage, getImages, deleteImage } from './services/api';

// Upload
const file = document.querySelector('input[type="file"]').files[0];
const result = await uploadImage(file, 'Titre', 'Description');

// Liste
const { images } = await getImages({ limit: 20 });

// Suppression
await deleteImage(imageId);
```

### Python

```python
import requests

# Configuration
API_URL = "https://cloudpics-api-xxx.run.app"
TOKEN = "your-firebase-token"

headers = {
    "Authorization": f"Bearer {TOKEN}"
}

# Upload
files = {'image': open('photo.jpg', 'rb')}
data = {'title': 'Mon Image', 'description': 'Test'}
response = requests.post(f"{API_URL}/api/upload", 
                        headers=headers, 
                        files=files, 
                        data=data)
print(response.json())

# Liste
response = requests.get(f"{API_URL}/api/images", headers=headers)
images = response.json()['images']
```

### cURL

```bash
# Upload
curl -X POST https://cloudpics-api-xxx.run.app/api/upload \
  -H "Authorization: Bearer TOKEN" \
  -F "image=@photo.jpg" \
  -F "title=Mon Image"

# Liste
curl https://cloudpics-api-xxx.run.app/api/images \
  -H "Authorization: Bearer TOKEN"

# Suppression
curl -X DELETE https://cloudpics-api-xxx.run.app/api/images/IMAGE_ID \
  -H "Authorization: Bearer TOKEN"
```
