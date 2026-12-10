#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# Rangyul Group of Hotels — Automated PostgreSQL & Media Backup Script
# Usage: ./deployment/scripts/backup.sh
# ==============================================================================

BACKUP_DIR="./storage/backups"
TIMESTAMP="$(date +%Y%m%d_%H%M%S)"
mkdir -p "$BACKUP_DIR"

if [ -z "${DATABASE_URL:-}" ]; then
  echo "ERROR: DATABASE_URL environment variable is required." >&2
  exit 1
fi

echo "Backing up PostgreSQL database..."
pg_dump "$DATABASE_URL" | gzip > "$BACKUP_DIR/db_${TIMESTAMP}.sql.gz"

echo "Backing up uploaded/optimized media..."
tar -czf "$BACKUP_DIR/media_${TIMESTAMP}.tar.gz" -C ./storage optimized

# Retain last 14 backups
find "$BACKUP_DIR" -name "db_*.sql.gz" -mtime +14 -delete
find "$BACKUP_DIR" -name "media_*.tar.gz" -mtime +14 -delete

echo "Backup complete: $BACKUP_DIR/db_${TIMESTAMP}.sql.gz & media_${TIMESTAMP}.tar.gz"
