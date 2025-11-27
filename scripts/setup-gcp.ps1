# Script PowerShell de configuration initiale de GCP pour CloudPics
# Usage: .\setup-gcp.ps1

$ErrorActionPreference = "Stop"

Write-Host "⚙️  Configuration de Google Cloud Platform pour CloudPics" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host ""

# Variables - À MODIFIER selon votre projet
$PROJECT_ID = Read-Host "Entrez votre Project ID GCP"
$REGION = "europe-west1"
$ZONE = "europe-west1-b"
$BUCKET_NAME = "cloudpics-images-$PROJECT_ID"
$DB_INSTANCE = "cloudpics-db"
$DB_NAME = "cloudpics"
$DB_USER = "cloudpics_user"
$SERVICE_ACCOUNT = "cloudpics-api"

Write-Host ""
Write-Host "📋 Configuration du projet: $PROJECT_ID" -ForegroundColor Yellow
gcloud config set project $PROJECT_ID
gcloud config set compute/region $REGION
gcloud config set compute/zone $ZONE

Write-Host ""
Write-Host "🔌 Activation des API nécessaires..." -ForegroundColor Yellow
gcloud services enable cloudbuild.googleapis.com
gcloud services enable run.googleapis.com
gcloud services enable sqladmin.googleapis.com
gcloud services enable storage.googleapis.com
gcloud services enable secretmanager.googleapis.com
gcloud services enable cloudmonitoring.googleapis.com

Write-Host ""
Write-Host "🪣 Création du bucket Cloud Storage..." -ForegroundColor Yellow
try {
    gsutil mb -p $PROJECT_ID -c STANDARD -l $REGION "gs://$BUCKET_NAME/"
    gsutil iam ch allUsers:objectViewer "gs://$BUCKET_NAME"
    Write-Host "✅ Bucket créé avec succès" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Bucket déjà existant ou erreur" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "🗄️  Création de l'instance Cloud SQL (PostgreSQL)..." -ForegroundColor Yellow
$DB_ROOT_PASSWORD = -join ((65..90) + (97..122) + (48..57) | Get-Random -Count 32 | ForEach-Object {[char]$_})

try {
    gcloud sql instances create $DB_INSTANCE `
        --database-version=POSTGRES_15 `
        --tier=db-f1-micro `
        --region=$REGION `
        --root-password=$DB_ROOT_PASSWORD `
        --storage-type=SSD `
        --storage-size=10GB
    Write-Host "✅ Instance Cloud SQL créée" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Instance déjà existante" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Création de la base de données..." -ForegroundColor Yellow
try {
    gcloud sql databases create $DB_NAME --instance=$DB_INSTANCE
    Write-Host "✅ Base de données créée" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Base de données déjà existante" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Création de l'utilisateur..." -ForegroundColor Yellow
$DB_PASSWORD = -join ((65..90) + (97..122) + (48..57) | Get-Random -Count 32 | ForEach-Object {[char]$_})

try {
    gcloud sql users create $DB_USER `
        --instance=$DB_INSTANCE `
        --password=$DB_PASSWORD
    Write-Host "✅ Utilisateur créé" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Utilisateur déjà existant" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "🔐 Configuration de Secret Manager..." -ForegroundColor Yellow

# Fonction pour créer un secret
function Create-Secret {
    param($name, $value)
    try {
        echo $value | gcloud secrets create $name --data-file=-
        Write-Host "✅ Secret $name créé" -ForegroundColor Green
    } catch {
        Write-Host "⚠️  Secret $name existe déjà" -ForegroundColor Yellow
    }
}

Create-Secret "DB_USER" $DB_USER
Create-Secret "DB_PASSWORD" $DB_PASSWORD
Create-Secret "DB_HOST" "/cloudsql/$PROJECT_ID`:$REGION`:$DB_INSTANCE"
Create-Secret "DB_NAME" $DB_NAME
Create-Secret "DB_PORT" "5432"

Write-Host ""
Write-Host "👤 Création du Service Account..." -ForegroundColor Yellow
try {
    gcloud iam service-accounts create $SERVICE_ACCOUNT `
        --display-name="CloudPics API Service Account"
    Write-Host "✅ Service Account créé" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Service Account déjà existant" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "🔑 Attribution des permissions..." -ForegroundColor Yellow
$SA_EMAIL = "$SERVICE_ACCOUNT@$PROJECT_ID.iam.gserviceaccount.com"

gcloud projects add-iam-policy-binding $PROJECT_ID `
    --member="serviceAccount:$SA_EMAIL" `
    --role="roles/cloudsql.client"

gcloud projects add-iam-policy-binding $PROJECT_ID `
    --member="serviceAccount:$SA_EMAIL" `
    --role="roles/storage.objectAdmin"

gcloud projects add-iam-policy-binding $PROJECT_ID `
    --member="serviceAccount:$SA_EMAIL" `
    --role="roles/secretmanager.secretAccessor"

Write-Host ""
Write-Host "✅ Configuration terminée!" -ForegroundColor Green
Write-Host ""
Write-Host "📝 Informations importantes:" -ForegroundColor Cyan
Write-Host "============================" -ForegroundColor Cyan
Write-Host "Project ID: $PROJECT_ID" -ForegroundColor White
Write-Host "Region: $REGION" -ForegroundColor White
Write-Host "Bucket Name: $BUCKET_NAME" -ForegroundColor White
Write-Host "Cloud SQL Instance: $DB_INSTANCE" -ForegroundColor White
Write-Host "Database Name: $DB_NAME" -ForegroundColor White
Write-Host "Database User: $DB_USER" -ForegroundColor White
Write-Host "Service Account: $SA_EMAIL" -ForegroundColor White
Write-Host ""
Write-Host "⚠️  IMPORTANT: Sauvegardez ces mots de passe:" -ForegroundColor Yellow
Write-Host "Root Password: $DB_ROOT_PASSWORD" -ForegroundColor Red
Write-Host "DB Password: $DB_PASSWORD" -ForegroundColor Red
Write-Host ""
Write-Host "💾 Ces informations ont été sauvegardées dans gcp-credentials.txt" -ForegroundColor Cyan

# Sauvegarder les credentials dans un fichier
$credentialsContent = @"
CloudPics GCP Configuration
===========================
Generated: $(Get-Date -Format "yyyy-MM-dd HH:mm:ss")

Project ID: $PROJECT_ID
Region: $REGION
Bucket Name: $BUCKET_NAME
Cloud SQL Instance: $DB_INSTANCE
Database Name: $DB_NAME
Database User: $DB_USER
Service Account: $SA_EMAIL

PASSWORDS (KEEP SECURE):
Root Password: $DB_ROOT_PASSWORD
DB Password: $DB_PASSWORD

Connection String (Local):
postgresql://${DB_USER}:${DB_PASSWORD}@localhost:5432/${DB_NAME}

Cloud SQL Proxy Command:
cloud_sql_proxy.exe -instances=$PROJECT_ID`:$REGION`:$DB_INSTANCE=tcp:5432
"@

$credentialsContent | Out-File -FilePath "gcp-credentials.txt" -Encoding UTF8

Write-Host ""
Write-Host "Prochaines etapes:" -ForegroundColor Cyan
Write-Host "1. Configurer Firebase Authentication" -ForegroundColor White
Write-Host "2. Copier backend/.env.example vers backend/.env" -ForegroundColor White
Write-Host "3. Copier frontend/.env.example vers frontend/.env" -ForegroundColor White
Write-Host "4. Mettre a jour les fichiers .env avec ces informations" -ForegroundColor White
Write-Host "5. Lancer le projet en local (voir DEVELOPMENT.md)" -ForegroundColor White
Write-Host ""
