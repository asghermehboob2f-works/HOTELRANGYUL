# Rangyul Group of Hotels — Full-Stack Web Platform

Official website and Content Management System for **Rangyul Group of Hotels** (`https://rangyulhotels.in`) — **Hotel Rangyul (Baroo)**, **Rangyul Resort (Khurba Thang)**, and **Galaxy Hotel (Town Center)** in Kargil, Ladakh.

## Project Structure

```text
HOTEL RANGYUL/
├── frontend/
│   ├── public/                  # Static assets, images, favicon, robots.txt, sitemap.xml
│   ├── src/
│   │   ├── pages/               # 15 original HTML pages (clean URLs preserved)
│   │   ├── styles/              # Original CSS stylesheets
│   │   └── scripts/             # Original JS + graceful CMS hydrator (cms-hydrator.js)
│   ├── admin/                   # Dedicated Administrator CMS Panel (/admin)
│   └── server.js                # Frontend server (http://localhost:3000)
├── backend/
│   ├── src/
│   │   ├── config/              # Zod-validated env & Prisma client
│   │   ├── routes/              # /api/v1/auth, /api/v1/admin, /api/v1/*
│   │   ├── controllers/         # Auth, Public, Admin controllers
│   │   ├── services/            # Auth (Argon2id), Media (Sharp), Audit logging
│   │   ├── middleware/          # Session+CSRF guard, magic-byte upload check, errors
│   │   ├── validators/          # Zod input schemas
│   │   └── utils/               # Crypto, response helpers, createAdminCli
│   ├── prisma/
│   │   ├── schema.prisma        # 13-table PostgreSQL relational schema
│   │   └── seed/                # Seeds real hotel, room, page & setting data
│   └── tests/                   # Unit & security tests (node --test + supertest)
├── storage/                     # Private uploads, optimized WebP/PNG & backups
├── deployment/                  # Nginx, PM2, Docker Compose, Apache, backup scripts
├── documentation/               # Deployment, SEO & architecture docs
├── scripts/                     # Setup & maintenance scripts
├── .env.example                 # Environment variable template
└── package.json                 # Root workspace scripts
```

## Quick Start (2 Commands)

1. **Configure `.env`** (copy `.env.example` to `.env` and set `DATABASE_URL` + `SESSION_SECRET`).
2. **Command 1 — One-time Setup** (generates Prisma client, runs migrations, seeds content, and creates admin):
   ```bash
   npm run setup
   ```
3. **Command 2 — Start Full System** (starts Backend `:4000` + Public Website `:3000` + Admin `/admin`):
   ```bash
   npm start
   ```
   *(Use `npm run dev` for auto-reload during development, and `npm test` to run all tests.)*

## Production & MilesWeb Hosting Notes

- **VPS / Cloud / Node.js Hosting:** Use `deployment/nginx/nginx.conf` + `deployment/process-manager/ecosystem.config.js` (PM2) or `deployment/docker/docker-compose.yml`.
- **Shared Hosting (cPanel without PostgreSQL/Node.js):** Host the backend + PostgreSQL on a managed Node/Postgres service and proxy `/api/v1` + `/uploads` or upgrade to a VPS/Cloud plan.
