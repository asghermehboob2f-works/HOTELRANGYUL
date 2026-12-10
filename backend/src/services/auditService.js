const prisma = require('../config/prisma');

const SENSITIVE_KEYS = new Set([
    'password',
    'passwordHash',
    'currentPassword',
    'newPassword',
    'token',
    'tokenHash',
    'csrfToken',
    'cookie',
    'SESSION_SECRET'
]);

function sanitizeChanges(obj) {
    if (!obj || typeof obj !== 'object') return obj;
    if (Array.isArray(obj)) return obj.map(sanitizeChanges);
    const clean = {};
    for (const [k, v] of Object.entries(obj)) {
        if (SENSITIVE_KEYS.has(k)) {
            clean[k] = '[REDACTED]';
        } else if (v && typeof v === 'object') {
            clean[k] = sanitizeChanges(v);
        } else {
            clean[k] = v;
        }
    }
    return clean;
}

async function recordAuditLog({ adminId = null, action, resourceType, resourceId = null, changes = null, ipAddress = null }) {
    try {
        await prisma.auditLog.create({
            data: {
                adminId,
                action,
                resourceType,
                resourceId: resourceId ? String(resourceId) : null,
                changesJson: changes ? JSON.stringify(sanitizeChanges(changes)) : null,
                ipAddress
            }
        });
    } catch (err) {
        // Audit log failures should be logged server-side without leaking internals
        console.error('[AuditLog Error]', err.message);
    }
}

module.exports = { recordAuditLog, sanitizeChanges };
