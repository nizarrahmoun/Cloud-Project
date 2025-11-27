# Script PowerShell de déploiement du backend sur Cloud Run
# Usage: .\deploy-backend.ps1

$ErrorActionPreference = "Stop"

Write-Host "🚀 Déploiement du backend CloudPics sur Cloud Run" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan

# Variables de configuration
$PROJECT_ID = "your-project-id"
$SERVICE_NAME = "cloudpics-api"
$REGION = "europe-west1"
$IMAGE_NAME = "gcr.io/$PROJECT_ID/$SERVICE_NAME"

# Vérifier que gcloud est installé
if (-not (Get-Command gcloud -ErrorAction SilentlyContinue)) {
    Write-Host "❌ gcloud CLI n'est pas installé" -ForegroundColor Red
    exit 1
}

# Configurer le projet
Write-Host "📋 Configuration du projet: $PROJECT_ID" -ForegroundColor Yellow
gcloud config set project $PROJECT_ID

# Build de l'image Docker avec Cloud Build
Write-Host "🔨 Build de l'image Docker..." -ForegroundColor Yellow
gcloud builds submit --tag $IMAGE_NAME ./backend

# Déployer sur Cloud Run
Write-Host "🚀 Déploiement sur Cloud Run..." -ForegroundColor Yellow
gcloud run deploy $SERVICE_NAME `
  --image $IMAGE_NAME `
  --platform managed `
  --region $REGION `
  --allow-unauthenticated `
  --set-env-vars "NODE_ENV=production,USE_SECRET_MANAGER=true,GCP_PROJECT_ID=$PROJECT_ID" `
  --add-cloudsql-instances "$PROJECT_ID:$REGION:cloudpics-db" `
  --service-account "cloudpics-api@$PROJECT_ID.iam.gserviceaccount.com" `
  --memory 512Mi `
  --cpu 1 `
  --timeout 300 `
  --max-instances 10 `
  --min-instances 0

# Récupérer l'URL du service
$SERVICE_URL = gcloud run services describe $SERVICE_NAME --platform managed --region $REGION --format 'value(status.url)'

Write-Host ""
Write-Host "✅ Déploiement terminé avec succès!" -ForegroundColor Green
Write-Host "🔗 URL du service: $SERVICE_URL" -ForegroundColor Green
Write-Host ""
Write-Host "Pour tester l'API:" -ForegroundColor Cyan
Write-Host "curl $SERVICE_URL/health"
