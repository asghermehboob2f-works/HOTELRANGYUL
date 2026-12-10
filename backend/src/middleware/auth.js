const prisma = require('../config/prisma');
const env = require('../config/env');
const { AppError } = require('../utils/response');
const { hashSessionToken, constantTimeEquals } = require('../utils/crypto');

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

async function requireAdmin(req, _res, next) {
    try {
        const rawToken = req.cookies?.[env.SESSION_COOKIE_NAME];
        if (!rawToken || typeof rawToken !== 'string') {
            return next(new AppError(401, 'UNAUTHORIZED', 'Administrator authentication required'));
        }

        const tokenHash = hashSessionToken(rawToken);
        const session = await prisma.adminSession.findUnique({
            where: { tokenHash },
            include: { admin: true }
        });

        if (!session || session.expiresAt <= new Date() || !session.admin || !session.admin.isActive) {
            if (session) {
                await prisma.adminSession.delete({ where: { id: session.id } }).catch(() => {});
            }
            return next(new AppError(401, 'SESSION_EXPIRED', 'Session is invalid or expired'));
        }

        // Enforce CSRF header on all mutating authenticated requests
        if (MUTATING_METHODS.has(req.method)) {
            const csrfHeader = req.get('x-csrf-token');
            if (!csrfHeader || !constantTimeEquals(csrfHeader, session.csrfToken)) {
                return next(new AppError(403, 'CSRF_INVALID', 'Invalid or missing CSRF token'));
            }
        }

        req.admin = {
            id: session.admin.id,
            email: session.admin.email,
            name: session.admin.name
        };
        req.session = {
            id: session.id,
            csrfToken: session.csrfToken,
            expiresAt: session.expiresAt
        };
        return next();
    } catch (err) {
        return next(err);
    }
}

module.exports = { requireAdmin };
