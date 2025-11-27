#!/bin/bash

# Script de configuration initiale de Google Cloud Platform pour CloudPics
# Ce script configure tous les services nécessaires

set -e

echo "⚙️  Configuration de Google Cloud Platform pour CloudPics"
echo "=========================================================="

# Variables - À MODIFIER selon votre projet
PROJECT_ID="your-project-id"
REGION="europe-west1"
ZONE="europe-west1-b"
BUCKET_NAME="cloudpics-images-${PROJECT_ID}"
DB_INSTANCE="cloudpics-db"
DB_NAME="cloudpics"
DB_USER="cloudpics_user"
SERVICE_ACCOUNT="cloudpics-api"

echo "📋 Configuration du projet: ${PROJECT_ID}"
gcloud config set project ${PROJECT_ID}
gcloud config set compute/region ${REGION}
gcloud config set compute/zone ${ZONE}

echo ""
echo "🔌 Activation des API nécessaires..."
gcloud services enable \
  cloudbuild.googleapis.com \
  run.googleapis.com \
  sqladmin.googleapis.com \
  storage.googleapis.com \
  secretmanager.googleapis.com \
  cloudmonitoring.googleapis.com

echo ""
echo "🪣 Création du bucket Cloud Storage..."
gsutil mb -p ${PROJECT_ID} -c STANDARD -l ${REGION} gs://${BUCKET_NAME}/ || echo "Bucket déjà existant"
gsutil iam ch allUsers:objectViewer gs://${BUCKET_NAME}

echo ""
echo "🗄️  Création de l'instance Cloud SQL (PostgreSQL)..."
gcloud sql instances create ${DB_INSTANCE} \
  --database-version=POSTGRES_15 \
  --tier=db-f1-micro \
  --region=${REGION} \
  --root-password=$(openssl rand -base64 32) \
  --storage-type=SSD \
  --storage-size=10GB \
  || echo "Instance déjà existante"

echo "Création de la base de données..."
gcloud sql databases create ${DB_NAME} --instance=${DB_INSTANCE} || echo "Base de données déjà existante"

echo "Création de l'utilisateur..."
DB_PASSWORD=$(openssl rand -base64 32)
gcloud sql users create ${DB_USER} \
  --instance=${DB_INSTANCE} \
  --password=${DB_PASSWORD} \
  || echo "Utilisateur déjà existant"

echo ""
echo "🔐 Configuration de Secret Manager..."
echo -n "${DB_USER}" | gcloud secrets create DB_USER --data-file=- || echo "Secret DB_USER existe"
echo -n "${DB_PASSWORD}" | gcloud secrets create DB_PASSWORD --data-file=- || echo "Secret DB_PASSWORD existe"
echo -n "/cloudsql/${PROJECT_ID}:${REGION}:${DB_INSTANCE}" | gcloud secrets create DB_HOST --data-file=- || echo "Secret DB_HOST existe"
echo -n "${DB_NAME}" | gcloud secrets create DB_NAME --data-file=- || echo "Secret DB_NAME existe"
echo -n "5432" | gcloud secrets create DB_PORT --data-file=- || echo "Secret DB_PORT existe"

echo ""
echo "👤 Création du Service Account..."
gcloud iam service-accounts create ${SERVICE_ACCOUNT} \
  --display-name="CloudPics API Service Account" \
  || echo "Service Account déjà existant"

# Accorder les permissions
gcloud projects add-iam-policy-binding ${PROJECT_ID} \
  --member="serviceAccount:${SERVICE_ACCOUNT}@${PROJECT_ID}.iam.gserviceaccount.com" \
  --role="roles/cloudsql.client"

gcloud projects add-iam-policy-binding ${PROJECT_ID} \
  --member="serviceAccount:${SERVICE_ACCOUNT}@${PROJECT_ID}.iam.gserviceaccount.com" \
  --role="roles/storage.objectAdmin"

gcloud projects add-iam-policy-binding ${PROJECT_ID} \
  --member="serviceAccount:${SERVICE_ACCOUNT}@${PROJECT_ID}.iam.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"

echo ""
echo "✅ Configuration terminée!"
echo ""
echo "📝 Informations importantes:"
echo "============================"
echo "Project ID: ${PROJECT_ID}"
echo "Region: ${REGION}"
echo "Bucket Name: ${BUCKET_NAME}"
echo "Cloud SQL Instance: ${DB_INSTANCE}"
echo "Database Name: ${DB_NAME}"
echo "Database User: ${DB_USER}"
echo "Service Account: ${SERVICE_ACCOUNT}@${PROJECT_ID}.iam.gserviceaccount.com"
echo ""
echo "⚠️  IMPORTANT: Sauvegardez le mot de passe de la base de données:"
echo "${DB_PASSWORD}"
