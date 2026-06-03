#!/usr/bin/env bash
# =====================================================================
#  DataPro - Script de inicializacao (Linux / macOS)
#  Uso:  bash start.sh
# =====================================================================
set -e
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "==> DataPro - iniciando ambiente local"

# --- Backend ---
if [ ! -d "$ROOT/backend/node_modules" ]; then
  echo "==> Instalando dependencias do backend..."
  (cd "$ROOT/backend" && npm install)
fi
[ -f "$ROOT/backend/.env" ] || cp "$ROOT/backend/.env.example" "$ROOT/backend/.env"

# --- Frontend ---
if [ ! -d "$ROOT/frontend/node_modules" ]; then
  echo "==> Instalando dependencias do frontend..."
  (cd "$ROOT/frontend" && npm install)
fi
[ -f "$ROOT/frontend/.env" ] || cp "$ROOT/frontend/.env.example" "$ROOT/frontend/.env"

# --- Sobe os dois servidores ---
echo "==> Subindo API (4000) e Frontend (5173)..."
(cd "$ROOT/backend" && npm run dev) &
(cd "$ROOT/frontend" && npm run dev) &
wait
