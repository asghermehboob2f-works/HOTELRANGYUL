const argon2 = require('argon2');
const prisma = require('../config/prisma');
const env = require('../config/env');
const { AppError } = require('../utils/response');
const { generateRandomToken, hashSessionToken } = require('../utils/crypto');
const { recordAuditLog } = require('./auditService');

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 15;

async function hashPassword(plainPassword) {
    return argon2.hash(plainPassword, {
        type: argon2.argon2id,
        memoryCost: 65536,
        timeCost: 3,
        parallelism: 1
    });
}

async function verifyPassword(hash, plainPassword) {
    try {
        return await argon2.verify(hash, plainPassword);
    } catch {
        return false;
    }
}

async function loginAdmin({ email, password, ipAddress, userAgent }) {
    const admin = await prisma.admin.findUnique({ where: { email } });

    if (!admin || !admin.isActive) {
        await recordAuditLog({
            adminId: null,
            action: 'AUTH_LOGIN_FAILED',
            resourceType: 'admin',
            changes: { email, reason: 'unknown_or_inactive' },
            ipAddress
        });
        throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
    }

    if (admin.lockedUntil && admin.lockedUntil > new Date()) {
        await recordAuditLog({
            adminId: admin.id,
            action: 'AUTH_LOGIN_LOCKED',
            resourceType: 'admin',
            resourceId: admin.id,
            ipAddress
        });
        throw new AppError(429, 'ACCOUNT_LOCKED', 'Too many failed attempts. Please try again later.');
    }

    const valid = await verifyPassword(admin.passwordHash, password);
    if (!valid) {
        const attempts = admin.failedLoginAttempts + 1;
        const shouldLock = attempts >= MAX_FAILED_ATTEMPTS;
        await prisma.admin.update({
            where: { id: admin.id },
            data: {
                failedLoginAttempts: attempts,
                lockedUntil: shouldLock ? new Date(Date.now() + LOCKOUT_MINUTES * 60 * 1000) : null
            }
        });
        await recordAuditLog({
            adminId: admin.id,
            action: 'AUTH_LOGIN_FAILED',
            resourceType: 'admin',
            resourceId: admin.id,
            changes: { attempts, locked: shouldLock },
            ipAddress
        });
        throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
    }

    const rawToken = generateRandomToken(32);
    const tokenHash = hashSessionToken(rawToken);
    const csrfToken = generateRandomToken(24);
    const expiresAt = new Date(Date.now() + env.SESSION_TTL_HOURS * 60 * 60 * 1000);

    await prisma.$transaction([
        prisma.admin.update({
            where: { id: admin.id },
            data: {
                failedLoginAttempts: 0,
                lockedUntil: null,
                lastLoginAt: new Date()
            }
        }),
        prisma.adminSession.create({
            data: {
                adminId: admin.id,
                tokenHash,
                csrfToken,
                ipAddress,
                userAgent: userAgent ? userAgent.slice(0, 300) : null,
                expiresAt
            }
        })
    ]);

    await recordAuditLog({
        adminId: admin.id,
        action: 'AUTH_LOGIN_SUCCESS',
        resourceType: 'admin',
        resourceId: admin.id,
        ipAddress
    });

    return {
        rawToken,
        csrfToken,
        expiresAt,
        admin: {
            id: admin.id,
            email: admin.email,
            name: admin.name
        }
    };
}

async function logoutAdmin({ sessionId, adminId, ipAddress }) {
    await prisma.adminSession.delete({ where: { id: sessionId } }).catch(() => {});
    await recordAuditLog({
        adminId,
        action: 'AUTH_LOGOUT',
        resourceType: 'admin_session',
        resourceId: sessionId,
        ipAddress
    });
}

async function changeAdminPassword({ adminId, currentPassword, newPassword, currentSessionId, ipAddress }) {
    const admin = await prisma.admin.findUnique({ where: { id: adminId } });
    if (!admin) throw new AppError(404, 'NOT_FOUND', 'Administrator not found');

    const valid = await verifyPassword(admin.passwordHash, currentPassword);
    if (!valid) {
        await recordAuditLog({
            adminId,
            action: 'AUTH_PASSWORD_CHANGE_FAILED',
            resourceType: 'admin',
            resourceId: adminId,
            ipAddress
        });
        throw new AppError(400, 'INVALID_PASSWORD', 'Current password is incorrect');
    }

    const newHash = await hashPassword(newPassword);
    await prisma.$transaction([
        prisma.admin.update({
            where: { id: adminId },
            data: { passwordHash: newHash }
        }),
        // Invalidate other active sessions for security
        prisma.adminSession.deleteMany({
            where: {
                adminId,
                id: { not: currentSessionId }
            }
        })
    ]);

    await recordAuditLog({
        adminId,
        action: 'AUTH_PASSWORD_CHANGED',
        resourceType: 'admin',
        resourceId: adminId,
        ipAddress
    });
}

async function syncAdminFromEnv() {
    if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) {
        return null;
    }
    if (env.ADMIN_PASSWORD.length < 8) {
        console.warn('[Admin Sync] ADMIN_PASSWORD in .env must be at least 8 characters; skipping sync.');
        return null;
    }

    const trackingKey = 'env_synced_admin_id';
    const trackedSetting = await prisma.siteSetting.findUnique({ where: { key: trackingKey } });

    let existingAdmin = null;
    if (trackedSetting?.value) {
        existingAdmin = await prisma.admin.findUnique({ where: { id: trackedSetting.value } });
    }
    if (!existingAdmin) {
        existingAdmin = await prisma.admin.findUnique({ where: { email: env.ADMIN_EMAIL } });
    }

    if (existingAdmin) {
        const emailChanged = existingAdmin.email !== env.ADMIN_EMAIL;
        const nameChanged = existingAdmin.name !== env.ADMIN_NAME;
        const passwordMatches = await verifyPassword(existingAdmin.passwordHash, env.ADMIN_PASSWORD);

        if (!emailChanged && !nameChanged && passwordMatches && existingAdmin.isActive) {
            // Ensure tracking setting points to this admin
            if (!trackedSetting || trackedSetting.value !== existingAdmin.id) {
                await prisma.siteSetting.upsert({
                    where: { key: trackingKey },
                    update: { value: existingAdmin.id, group: 'general' },
                    create: { key: trackingKey, value: existingAdmin.id, group: 'general' }
                });
            }
            return existingAdmin;
        }

        const newHash = passwordMatches ? existingAdmin.passwordHash : await hashPassword(env.ADMIN_PASSWORD);
        const updated = await prisma.$transaction(async (tx) => {
            const adm = await tx.admin.update({
                where: { id: existingAdmin.id },
                data: {
                    email: env.ADMIN_EMAIL,
                    name: env.ADMIN_NAME,
                    passwordHash: newHash,
                    isActive: true,
                    failedLoginAttempts: 0,
                    lockedUntil: null
                }
            });
            // Invalidate active sessions whenever credentials change in .env
            if (emailChanged || !passwordMatches) {
                await tx.adminSession.deleteMany({ where: { adminId: adm.id } });
            }
            await tx.siteSetting.upsert({
                where: { key: trackingKey },
                update: { value: adm.id, group: 'general' },
                create: { key: trackingKey, value: adm.id, group: 'general' }
            });
            return adm;
        });

        await recordAuditLog({
            adminId: updated.id,
            action: 'ADMIN_SYNCED_FROM_ENV',
            resourceType: 'admin',
            resourceId: updated.id,
            changes: { email: updated.email, emailChanged, passwordUpdated: !passwordMatches },
            ipAddress: 'env-sync'
        });
        console.log(`[Admin Sync] Updated administrator credentials from .env (${updated.email})`);
        return updated;
    }

    const passwordHash = await hashPassword(env.ADMIN_PASSWORD);
    const created = await prisma.$transaction(async (tx) => {
        const adm = await tx.admin.create({
            data: {
                email: env.ADMIN_EMAIL,
                name: env.ADMIN_NAME,
                passwordHash,
                isActive: true
            }
        });
        await tx.siteSetting.upsert({
            where: { key: trackingKey },
            update: { value: adm.id, group: 'general' },
            create: { key: trackingKey, value: adm.id, group: 'general' }
        });
        return adm;
    });

    await recordAuditLog({
        adminId: created.id,
        action: 'ADMIN_PROVISIONED_FROM_ENV',
        resourceType: 'admin',
        resourceId: created.id,
        changes: { email: created.email },
        ipAddress: 'env-sync'
    });
    console.log(`[Admin Sync] Provisioned administrator from .env (${created.email})`);
    return created;
}

module.exports = {
    hashPassword,
    verifyPassword,
    loginAdmin,
    logoutAdmin,
    changeAdminPassword,
    syncAdminFromEnv
};
