# Production Hosting, MilesWeb Compatibility & Rollback Guide

## 1. MilesWeb Hosting Verification Checklist
Before deploying to MilesWeb, verify your plan capabilities:
- **Node.js (v20/v22+) & Persistent Process Support (PM2/Docker):** Required to run `backend/src/server.js` (port 4000) and `frontend/server.js` (port 3000).
- **PostgreSQL 16+:** Required by Prisma (`DATABASE_URL`).
- **Nginx / Apache Reverse Proxy + SSL:** Routes `https://rangyulhotels.in/` → `:3000` and `/api/v1` + `/uploads` → `:4000`.

### If MilesWeb Plan Is Shared Hosting (No Node.js / No PostgreSQL)
- **Option A (Recommended):** Upgrade to a MilesWeb Cloud/VPS plan and run `deployment/nginx/nginx.conf` + `deployment/process-manager/ecosystem.config.js` (or `deployment/docker/docker-compose.yml`).
- **Option B (Hybrid):** Host the `backend/` + PostgreSQL on a managed Node+PostgreSQL platform (e.g., Render / Railway / DigitalOcean) and point `window.RANGYUL_API_BASE` or Apache `ProxyPass` to the backend.

## 2. Production Deployment Steps (VPS / Linux)
1. Copy `.env.example` to `.env` and set `NODE_ENV=production`, `COOKIE_SECURE=true`, `DATABASE_URL`, and a 64-char `SESSION_SECRET`.
2. Run `./deployment/scripts/deploy.sh` (automatically backs up DB + media, installs production deps, runs `prisma migrate deploy`, reloads PM2, and verifies health checks).
3. Create the initial admin account via CLI:
   ```bash
   npm --prefix backend run create-admin -- admin@rangyulhotels.in "Rangyul Admin"
   ```
4. Configure daily cron for backups:
   ```cron
   0 2 * * * /var/www/HOTELRANGYUL/deployment/scripts/backup.sh >> /var/log/rangyul-backup.log 2>&1
   ```

## 3. Rollback Procedure
To roll back to the previous deployed commit (and optionally restore a PostgreSQL dump):
```bash
./deployment/scripts/rollback.sh ./storage/backups/db_YYYYMMDD_HHMMSS.sql.gz
```
