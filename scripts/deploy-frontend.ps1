# Script PowerShell de déploiement du frontend sur Firebase Hosting
# Usage: .\deploy-frontend.ps1

$ErrorActionPreference = "Stop"

Write-Host "🚀 Déploiement du frontend CloudPics sur Firebase Hosting" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

# Vérifier que firebase CLI est installé
if (-not (Get-Command firebase -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Firebase CLI n'est pas installé" -ForegroundColor Red
    Write-Host "Installation: npm install -g firebase-tools" -ForegroundColor Yellow
    exit 1
}

# Se déplacer dans le dossier frontend
Set-Location frontend

Write-Host "📦 Installation des dépendances..." -ForegroundColor Yellow
npm install

Write-Host "🔨 Build de l'application React..." -ForegroundColor Yellow
npm run build

Write-Host "🚀 Déploiement sur Firebase Hosting..." -ForegroundColor Yellow
Set-Location ..
firebase deploy --only hosting

Write-Host ""
Write-Host "✅ Déploiement terminé avec succès!" -ForegroundColor Green
Write-Host "🔗 Votre application est disponible sur Firebase Hosting" -ForegroundColor Green
