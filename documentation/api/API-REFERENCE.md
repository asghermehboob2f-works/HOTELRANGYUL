# REST API Reference (`/api/v1`)

All responses use a consistent JSON envelope:
- Success: `{ "success": true, "data": ..., "meta": ... }`
- Error: `{ "success": false, "error": { "code": "...", "message": "...", "details": ... } }`

## Public Endpoints (No Auth Required)
- `GET /api/v1/health` — Service health check.
- `GET /api/v1/public/bootstrap/:slug` — Aggregated published page, content sections, hotels, accommodations, navigation, announcements, and settings for a page slug (`index`, `hotel-rangyul`, etc.).
- `GET /api/v1/pages` — Published pages list.
- `GET /api/v1/accommodations?hotelSlug=` — Published accommodations.
- `GET /api/v1/gallery?hotelSlug=&category=` — Published gallery images.
- `GET /api/v1/amenities?hotelSlug=` — Published amenities.
- `GET /api/v1/announcements` — Active, published announcements/offers.
- `GET /api/v1/settings` — Public contact, social, and footer settings.

## Authentication Endpoints (`/api/v1/auth`)
- `POST /api/v1/auth/login` — Rate-limited (10 req / 15 min) + 5-attempt account lockout. Sets `HttpOnly` session cookie and returns `{ admin, csrfToken, expiresAt }`.
- `POST /api/v1/auth/logout` — Requires `requireAdmin` + `X-CSRF-Token`. Deletes session and clears cookie.
- `GET /api/v1/auth/me` — Returns current authenticated admin + CSRF token.
- `POST /api/v1/auth/change-password` — Requires current password; invalidates all other sessions.

## Protected Admin Endpoints (`/api/v1/admin/*`)
All require valid `HttpOnly` session cookie (`rangyul_admin_sid`) and `X-CSRF-Token` on `POST`/`PUT`/`PATCH`/`DELETE`:
- `GET /api/v1/admin/dashboard` — Real database counts + 15 latest audit log entries.
- `GET|PATCH /api/v1/admin/pages` & `/pages/:id`
- `POST|PATCH|DELETE /api/v1/admin/content` & `/content/:id`
- `GET|PATCH /api/v1/admin/hotels` & `/hotels/:id`
- `GET|POST|PATCH|DELETE /api/v1/admin/accommodations` & `/accommodations/:id`
- `GET|POST|PATCH|DELETE /api/v1/admin/amenities` & `/amenities/:id`
- `GET /api/v1/admin/media`, `POST /media/upload`, `PUT /media/:id/replace`, `DELETE /media/:id`
- `GET|POST|PATCH|DELETE /api/v1/admin/gallery`, `PATCH /gallery/reorder`
- `GET|POST|PATCH|DELETE /api/v1/admin/navigation`
- `GET|POST|PATCH|DELETE /api/v1/admin/announcements`
- `GET|PUT /api/v1/admin/settings`
- `GET /api/v1/admin/audit-logs` — Read-only paginated audit trail.
