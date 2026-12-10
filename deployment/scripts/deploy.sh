#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# Rangyul Group of Hotels — Zero-Downtime Production Deployment Script
# ==============================================================================

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$APP_DIR"

if [ ! -f ".env" ]; then
  echo "ERROR: .env file not found in $APP_DIR" >&2
  exit 1
fi

set -a
source .env
set +a

echo "[1/6] Recording current git commit for rollback..."
git rev-parse HEAD > ./storage/backups/last_deployed_commit.txt || true

echo "[2/6] Running pre-deployment backup..."
./deployment/scripts/backup.sh

echo "[3/6] Installing backend production dependencies..."
npm --prefix backend ci --omit=dev

echo "[4/6] Generating Prisma client & applying database migrations..."
npm --prefix backend run prisma:generate
npm --prefix backend run prisma:deploy

echo "[5/6] Reloading PM2 processes..."
pm2 startOrReload deployment/process-manager/ecosystem.config.js --update-env
pm2 save

echo "[6/6] Running post-deployment health checks..."
sleep 2
curl -fsS "http://127.0.0.1:${PORT:-4000}/api/v1/health" >/dev/null
curl -fsS -I "http://127.0.0.1:${FRONTEND_PORT:-3000}/" >/dev/null

echo "Deployment completed successfully!"
