const test = require('node:test');
const assert = require('node:assert/strict');

process.env.DATABASE_URL = process.env.DATABASE_URL || 'postgresql://postgres:test@localhost:5432/rangyul_test';
process.env.SESSION_SECRET = process.env.SESSION_SECRET || 'test-session-secret-minimum-32-chars!!';
process.env.ADMIN_EMAIL = 'first-admin@rangyulhotels.in';
process.env.ADMIN_NAME = 'First Admin';
process.env.ADMIN_PASSWORD = 'InitialPassword123';

const env = require('../../src/config/env');
const prisma = require('../../src/config/prisma');
const authService = require('../../src/services/authService');

test('syncAdminFromEnv provisions and rotates admin email & password when .env changes', async () => {
    const admins = new Map();
    const settings = new Map();
    let sessionsClearedFor = null;

    const orig = {
        settingFind: prisma.siteSetting.findUnique,
        settingUpsert: prisma.siteSetting.upsert,
        adminFind: prisma.admin.findUnique,
        adminCreate: prisma.admin.create,
        adminUpdate: prisma.admin.update,
        sessionDeleteMany: prisma.adminSession.deleteMany,
        transaction: prisma.$transaction,
        auditCreate: prisma.auditLog.create
    };

    const tx = {
        siteSetting: {
            upsert: async ({ where, update, create }) => {
                const existing = settings.get(where.key);
                const val = existing ? { ...existing, ...update } : { ...create };
                settings.set(where.key, val);
                return val;
            }
        },
        admin: {
            create: async ({ data }) => {
                const rec = { id: 'admin-uuid-1', isActive: true, ...data };
                admins.set(rec.id, rec);
                return rec;
            },
            update: async ({ where, data }) => {
                const rec = { ...admins.get(where.id), ...data };
                admins.set(rec.id, rec);
                return rec;
            }
        },
        adminSession: {
            deleteMany: async ({ where }) => {
                sessionsClearedFor = where.adminId;
                return { count: 1 };
            }
        }
    };

    prisma.siteSetting.findUnique = async ({ where }) => settings.get(where.key) || null;
    prisma.siteSetting.upsert = tx.siteSetting.upsert;
    prisma.admin.findUnique = async ({ where }) => {
        if (where.id) return admins.get(where.id) || null;
        return [...admins.values()].find((a) => a.email === where.email) || null;
    };
    prisma.$transaction = async (fn) => fn(tx);
    prisma.auditLog.create = async () => ({});

    try {
        // 1. Initial provision from .env
        const created = await authService.syncAdminFromEnv();
        assert.equal(created.email, 'first-admin@rangyulhotels.in');
        assert.equal(await authService.verifyPassword(created.passwordHash, 'InitialPassword123'), true);

        // 2. Simulate user updating ADMIN_EMAIL and ADMIN_PASSWORD in .env
        env.ADMIN_EMAIL = 'new-admin@rangyulhotels.in';
        env.ADMIN_PASSWORD = 'NewRotatedPassword456';

        const updated = await authService.syncAdminFromEnv();
        assert.equal(updated.id, created.id);
        assert.equal(updated.email, 'new-admin@rangyulhotels.in');
        assert.equal(await authService.verifyPassword(updated.passwordHash, 'NewRotatedPassword456'), true);
        assert.equal(await authService.verifyPassword(updated.passwordHash, 'InitialPassword123'), false);
        assert.equal(sessionsClearedFor, created.id, 'Active sessions must be invalidated when .env credentials change');
    } finally {
        prisma.siteSetting.findUnique = orig.settingFind;
        prisma.siteSetting.upsert = orig.settingUpsert;
        prisma.admin.findUnique = orig.adminFind;
        prisma.admin.create = orig.adminCreate;
        prisma.admin.update = orig.adminUpdate;
        prisma.adminSession.deleteMany = orig.sessionDeleteMany;
        prisma.$transaction = orig.transaction;
        prisma.auditLog.create = orig.auditCreate;
    }
});
