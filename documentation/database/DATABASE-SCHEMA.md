# Database Schema Overview (`backend/prisma/schema.prisma`)

PostgreSQL 16+ managed via **Prisma ORM** with migrations in `backend/prisma/migrations/` and real-data seeding in `backend/prisma/seed/seed.js`.

## Core Tables
- `admins` — Administrator accounts, Argon2id hashes, lockout counters.
- `admin_sessions` — Hashed session tokens, CSRF tokens, expiration timestamps.
- `pages` & `content_sections` — 15 canonical pages and ordered editable sections (`[pageId, sectionKey]` unique).
- `hotels` — Hotel Rangyul, Rangyul Resort, Galaxy Hotel metadata, coordinates, contact info.
- `accommodations` — Room/cottage types, rates, capacity, features JSON, linked `media_assets`.
- `amenities` — Group-wide and property-specific amenities.
- `media_assets` & `gallery_images` — Uploaded/optimized media metadata and ordered gallery entries.
- `navigation_items` — Header and footer navigation links.
- `announcements` — Active offers/deals with optional start/end scheduling.
- `site_settings` — Key-value settings grouped by `general`, `contact`, `social`, `footer`, `seo`.
- `audit_logs` — Append-only administrative & security event log.
