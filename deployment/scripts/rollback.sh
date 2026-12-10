#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# Rangyul Group of Hotels — Production Rollback Script
# Usage: ./deployment/scripts/rollback.sh [db_backup.sql.gz]
# ==============================================================================

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$APP_DIR"

if [ ! -f "./storage/backups/last_deployed_commit.txt" ]; then
  echo "ERROR: No previous commit recorded in storage/backups/last_deployed_commit.txt" >&2
  exit 1
fi

PREV_COMMIT="$(cat ./storage/backups/last_deployed_commit.txt)"
echo "Rolling back code to commit: $PREV_COMMIT"
git checkout "$PREV_COMMIT"

npm --prefix backend ci --omit=dev
npm --prefix backend run prisma:generate

if [ -n "${1:-}" ]; then
  if [ ! -f "$1" ]; then
    echo "ERROR: Database backup file not found: $1" >&2
    exit 1
  fi
  set -a
  source .env
  set +a
  echo "Restoring database from $1..."
  gunzip -c "$1" | psql "$DATABASE_URL"
fi

pm2 startOrReload deployment/process-manager/ecosystem.config.js --update-env
echo "Rollback complete."
