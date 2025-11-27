#!/bin/bash

# Script de déploiement du backend sur Cloud Run
# Usage: ./deploy-backend.sh

set -e

echo "🚀 Déploiement du backend CloudPics sur Cloud Run"
echo "=================================================="

# Variables de configuration
PROJECT_ID="your-project-id"
SERVICE_NAME="cloudpics-api"
REGION="europe-west1"
IMAGE_NAME="gcr.io/${PROJECT_ID}/${SERVICE_NAME}"

# Vérifier que gcloud est installé
if ! command -v gcloud &> /dev/null; then
    echo "❌ gcloud CLI n'est pas installé"
    exit 1
fi

# Configurer le projet
echo "📋 Configuration du projet: ${PROJECT_ID}"
gcloud config set project ${PROJECT_ID}

# Build de l'image Docker avec Cloud Build
echo "🔨 Build de l'image Docker..."
gcloud builds submit --tag ${IMAGE_NAME} ./backend

# Déployer sur Cloud Run
echo "🚀 Déploiement sur Cloud Run..."
gcloud run deploy ${SERVICE_NAME} \
  --image ${IMAGE_NAME} \
  --platform managed \
  --region ${REGION} \
  --allow-unauthenticated \
  --set-env-vars "NODE_ENV=production,USE_SECRET_MANAGER=true,GCP_PROJECT_ID=${PROJECT_ID}" \
  --add-cloudsql-instances ${PROJECT_ID}:${REGION}:cloudpics-db \
  --service-account cloudpics-api@${PROJECT_ID}.iam.gserviceaccount.com \
  --memory 512Mi \
  --cpu 1 \
  --timeout 300 \
  --max-instances 10 \
  --min-instances 0

# Récupérer l'URL du service
SERVICE_URL=$(gcloud run services describe ${SERVICE_NAME} --platform managed --region ${REGION} --format 'value(status.url)')

echo ""
echo "✅ Déploiement terminé avec succès!"
echo "🔗 URL du service: ${SERVICE_URL}"
echo ""
echo "Pour tester l'API:"
echo "curl ${SERVICE_URL}/health"
