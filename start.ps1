# =====================================================================
#  DataPro - Script de inicializacao (Windows / PowerShell)
#  Instala dependencias (se necessario) e sobe backend + frontend.
#  Uso:  ./start.ps1
# =====================================================================

$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot

Write-Host "==> DataPro - iniciando ambiente local" -ForegroundColor Cyan

# --- Backend ---
if (-not (Test-Path "$root\backend\node_modules")) {
    Write-Host "==> Instalando dependencias do backend..." -ForegroundColor Yellow
    Push-Location "$root\backend"; npm install; Pop-Location
}
if (-not (Test-Path "$root\backend\.env")) {
    Copy-Item "$root\backend\.env.example" "$root\backend\.env"
    Write-Host "==> backend/.env criado a partir do exemplo." -ForegroundColor Green
}

# --- Frontend ---
if (-not (Test-Path "$root\frontend\node_modules")) {
    Write-Host "==> Instalando dependencias do frontend..." -ForegroundColor Yellow
    Push-Location "$root\frontend"; npm install; Pop-Location
}
if (-not (Test-Path "$root\frontend\.env")) {
    Copy-Item "$root\frontend\.env.example" "$root\frontend\.env"
    Write-Host "==> frontend/.env criado a partir do exemplo." -ForegroundColor Green
}

# --- Sobe os dois servidores em janelas separadas ---
Write-Host "==> Subindo API (porta 4000) e Frontend (porta 5173)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\backend'; npm run dev"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\frontend'; npm run dev"

Write-Host ""
Write-Host "Backend:  http://localhost:4000/api/health" -ForegroundColor Green
Write-Host "Frontend: http://localhost:5173" -ForegroundColor Green
