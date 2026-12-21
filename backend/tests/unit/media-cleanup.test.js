const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

process.env.DATABASE_URL = process.env.DATABASE_URL || 'postgresql://postgres:test@localhost:5432/rangyul_test';
process.env.SESSION_SECRET = process.env.SESSION_SECRET || 'test-session-secret-minimum-32-chars!!';

const prisma = require('../../src/config/prisma');
const mediaService = require('../../src/services/mediaService');

// Valid 1x1 transparent PNG buffer
const TINY_PNG = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
    'base64'
);

test('processAndSaveImage, replaceImage, and cleanupUnusedAndOrphanedMedia manage disk files cleanly', async () => {
    const dbAssets = new Map();

    // Stub Prisma calls in-memory for deterministic unit testing
    const origCreate = prisma.mediaAsset.create;
    const origFindUnique = prisma.mediaAsset.findUnique;
    const origUpdate = prisma.mediaAsset.update;
    const origFindMany = prisma.mediaAsset.findMany;
    const origDelete = prisma.mediaAsset.delete;
    const origAuditCreate = prisma.auditLog.create;
    const origHotelFindMany = prisma.hotel.findMany;
    const origDestFindMany = prisma.destination.findMany;
    const origBlogFindMany = prisma.blogPost.findMany;
    const origSectionFindMany = prisma.contentSection.findMany;
    const origPromoFindMany = prisma.promoPopup.findMany;

    prisma.hotel.findMany = async () => [];
    prisma.destination.findMany = async () => [];
    prisma.blogPost.findMany = async () => [];
    prisma.contentSection.findMany = async () => [];
    prisma.promoPopup.findMany = async () => [];
    prisma.auditLog.create = async () => ({});
    prisma.mediaAsset.create = async ({ data }) => {
        const rec = { id: '11111111-1111-4111-8111-111111111111', ...data };
        dbAssets.set(rec.id, rec);
        return rec;
    };
    prisma.mediaAsset.findUnique = async ({ where }) => dbAssets.get(where.id) || null;
    prisma.mediaAsset.update = async ({ where, data }) => {
        const updated = { ...dbAssets.get(where.id), ...data };
        dbAssets.set(where.id, updated);
        return updated;
    };
    prisma.mediaAsset.findMany = async (args = {}) => {
        const all = [...dbAssets.values()];
        if (args.where?.accommodations) return all;
        return all;
    };
    prisma.mediaAsset.delete = async ({ where }) => {
        const rec = dbAssets.get(where.id);
        dbAssets.delete(where.id);
        return rec;
    };

    try {
        // 1. Upload
        const uploaded = await mediaService.processAndSaveImage({
            buffer: TINY_PNG,
            originalName: 'test-room.png',
            altText: 'Test room',
            adminId: 'admin-1',
            ipAddress: '127.0.0.1'
        });
        assert.ok(fs.existsSync(uploaded.storagePath), 'Uploaded file should exist on disk');

        // 2. Replace (should delete old file and keep new file)
        const oldPath = uploaded.storagePath;
        const replaced = await mediaService.replaceImage({
            assetId: uploaded.id,
            buffer: TINY_PNG,
            originalName: 'test-room-v2.png',
            adminId: 'admin-1',
            ipAddress: '127.0.0.1'
        });
        assert.equal(fs.existsSync(oldPath), false, 'Old replaced file should be deleted from disk');
        assert.ok(fs.existsSync(replaced.storagePath), 'New replacement file should exist on disk');

        // 3. Create an orphaned file on disk with no DB record
        const orphanPath = path.join(mediaService.getOptimizedDir(), 'orphan-test-file.webp');
        fs.writeFileSync(orphanPath, Buffer.from('orphan'));

        // 4. Cleanup should remove both unused DB asset and orphaned disk file
        const result = await mediaService.cleanupUnusedAndOrphanedMedia({ adminId: 'admin-1', ipAddress: '127.0.0.1' });
        assert.equal(result.deletedAssetsCount, 1);
        assert.ok(result.deletedOrphanedFilesCount >= 1);
        assert.equal(fs.existsSync(replaced.storagePath), false, 'Unused uploaded file should be deleted');
        assert.equal(fs.existsSync(orphanPath), false, 'Orphaned disk file should be deleted');
    } finally {
        prisma.mediaAsset.create = origCreate;
        prisma.mediaAsset.findUnique = origFindUnique;
        prisma.mediaAsset.update = origUpdate;
        prisma.mediaAsset.findMany = origFindMany;
        prisma.mediaAsset.delete = origDelete;
        prisma.auditLog.create = origAuditCreate;
        prisma.hotel.findMany = origHotelFindMany;
        prisma.destination.findMany = origDestFindMany;
        prisma.blogPost.findMany = origBlogFindMany;
        prisma.contentSection.findMany = origSectionFindMany;
        prisma.promoPopup.findMany = origPromoFindMany;
    }
});
