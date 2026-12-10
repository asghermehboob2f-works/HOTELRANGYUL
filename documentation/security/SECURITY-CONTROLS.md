# Security Architecture & Controls

1. **Administrator-Only Authentication:**
   - Zero public user registration or customer login endpoints.
   - Passwords hashed with **Argon2id** (`memoryCost: 65536`, `timeCost: 3`).
   - Initial administrators provisioned strictly via CLI (`npm --prefix backend run create-admin`).
2. **Session & CSRF Protection:**
   - Session tokens are 32 random bytes, stored hashed with HMAC-SHA256 in PostgreSQL (`admin_sessions`).
   - Delivered in `HttpOnly`, `SameSite=Lax`, `Secure` (production) cookies.
   - Mutating admin requests (`POST`, `PUT`, `PATCH`, `DELETE`) require a constant-time verified `X-CSRF-Token` header.
3. **Brute-Force & Abuse Prevention:**
   - `/api/v1/auth/login` rate-limited to 10 attempts per 15 minutes per IP.
   - Per-account progressive lockout for 15 minutes after 5 consecutive failed logins.
4. **File Upload Hardening:**
   - Strict MIME allowlist + magic-byte signature verification (`JPEG`, `PNG`, `WebP`).
   - 10 MB upload limit, UUID filenames, `sharp` re-encoding/stripping metadata, and path-traversal guards.
   - Automatic cleanup of replaced/deleted files in `storage/optimized/`.
5. **Audit Logging:**
   - Immutable `audit_logs` table recording login/logout, failed auth, content, accommodation, media, and settings changes.
   - Passwords, tokens, and secrets are automatically redacted (`[REDACTED]`).
