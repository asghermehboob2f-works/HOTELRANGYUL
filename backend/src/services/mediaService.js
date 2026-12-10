const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const sharp = require('sharp');
const prisma = require('../config/prisma');
const env = require('../config/env');
const { AppError } = require('../utils/response');
const { detectImageSignature } = require('../middleware/upload');
const { recordAuditLog } = require('./auditService');

function getOptimizedDir() {
    const dir = path.join(env.STORAGE_ABS_ROOT, 'optimized');
    fs.mkdirSync(dir, { recursive: true });
    return dir;
}

function getTemporaryDir() {
    const dir = path.join(env.STORAGE_ABS_ROOT, 'temporary');
    fs.mkdirSync(dir, { recursive: true });
    return dir;
}

function safeResolveStorageFile(filename) {
    const base = path.basename(filename);
    if (base !== filename || base.includes('..')) {
        throw new AppError(400, 'INVALID_FILENAME', 'Invalid filename');
    }
    const dir = getOptimizedDir();
    const full = path.resolve(dir, base);
    if (!full.startsWith(path.resolve(dir))) {
        throw new AppError(400, 'INVALID_PATH', 'Invalid storage path');
    }
    return full;
}

async function processAndSaveImage({ buffer, originalName, altText = '', adminId, ipAddress }) {
    const sig = detectImageSignature(buffer);
    if (!sig) {
        throw new AppError(400, 'INVALID_IMAGE_SIGNATURE', 'File content does not match an allowed image format (JPEG, PNG, WebP)');
    }

    const id = crypto.randomUUID();
    const outExt = sig.ext === 'png' ? 'png' : 'webp';
    const filename = `${id}.${outExt}`;
    const destPath = safeResolveStorageFile(filename);

    let pipeline = sharp(buffer, { failOn: 'error' }).rotate();
    const meta = await pipeline.metadata();

    if (meta.width && meta.width > 2400) {
        pipeline = pipeline.resize({ width: 2400, withoutEnlargement: true });
    }

    if (outExt === 'png') {
        await pipeline.png({ compressionLevel: 8 }).toFile(destPath);
    } else {
        await pipeline.webp({ quality: 84 }).toFile(destPath);
    }

    const outStats = fs.statSync(destPath);
    const outMeta = await sharp(destPath).metadata();

    const asset = await prisma.mediaAsset.create({
        data: {
            filename,
            originalName: path.basename(originalName || filename).slice(0, 200),
            mimeType: outExt === 'png' ? 'image/png' : 'image/webp',
            sizeBytes: outStats.size,
            width: outMeta.width || null,
            height: outMeta.height || null,
            storagePath: destPath,
            publicUrl: `/uploads/${filename}`,
            altText: altText ? altText.slice(0, 300) : null
        }
    });

    await recordAuditLog({
        adminId,
        action: 'MEDIA_UPLOADED',
        resourceType: 'media_asset',
        resourceId: asset.id,
        changes: { filename, originalName: asset.originalName, sizeBytes: asset.sizeBytes },
        ipAddress
    });

    return asset;
}

async function replaceImage({ assetId, buffer, originalName, altText, adminId, ipAddress }) {
    const existing = await prisma.mediaAsset.findUnique({ where: { id: assetId } });
    if (!existing) throw new AppError(404, 'NOT_FOUND', 'Media asset not found');

    const sig = detectImageSignature(buffer);
    if (!sig) {
        throw new AppError(400, 'INVALID_IMAGE_SIGNATURE', 'File content does not match an allowed image format');
    }

    const id = crypto.randomUUID();
    const outExt = sig.ext === 'png' ? 'png' : 'webp';
    const newFilename = `${id}.${outExt}`;
    const newDestPath = safeResolveStorageFile(newFilename);

    let pipeline = sharp(buffer, { failOn: 'error' }).rotate();
    const meta = await pipeline.metadata();
    if (meta.width && meta.width > 2400) {
        pipeline = pipeline.resize({ width: 2400, withoutEnlargement: true });
    }
    if (outExt === 'png') {
        await pipeline.png({ compressionLevel: 8 }).toFile(newDestPath);
    } else {
        await pipeline.webp({ quality: 84 }).toFile(newDestPath);
    }

    const outStats = fs.statSync(newDestPath);
    const outMeta = await sharp(newDestPath).metadata();

    const updated = await prisma.mediaAsset.update({
        where: { id: assetId },
        data: {
            filename: newFilename,
            originalName: path.basename(originalName || newFilename).slice(0, 200),
            mimeType: outExt === 'png' ? 'image/png' : 'image/webp',
            sizeBytes: outStats.size,
            width: outMeta.width || null,
            height: outMeta.height || null,
            storagePath: newDestPath,
            publicUrl: `/uploads/${newFilename}`,
            ...(altText !== undefined ? { altText: altText ? altText.slice(0, 300) : null } : {})
        }
    });

    // Clean up old file if it was in storage/optimized
    if (existing.storagePath && existing.storagePath.startsWith(getOptimizedDir()) && fs.existsSync(existing.storagePath)) {
        fs.unlinkSync(existing.storagePath);
    }

    await recordAuditLog({
        adminId,
        action: 'MEDIA_REPLACED',
        resourceType: 'media_asset',
        resourceId: assetId,
        changes: { oldFilename: existing.filename, newFilename },
        ipAddress
    });

    return updated;
}

async function deleteImage({ assetId, adminId, ipAddress }) {
    const existing = await prisma.mediaAsset.findUnique({ where: { id: assetId } });
    if (!existing) throw new AppError(404, 'NOT_FOUND', 'Media asset not found');

    await prisma.mediaAsset.delete({ where: { id: assetId } });

    if (existing.storagePath && existing.storagePath.startsWith(getOptimizedDir()) && fs.existsSync(existing.storagePath)) {
        fs.unlinkSync(existing.storagePath);
    }

    await recordAuditLog({
        adminId,
        action: 'MEDIA_DELETED',
        resourceType: 'media_asset',
        resourceId: assetId,
        changes: { filename: existing.filename },
        ipAddress
    });
}

async function findUnusedAndOrphanedMedia() {
    const optimizedDir = getOptimizedDir();
    const tempDir = getTemporaryDir();

    // 1. Uploaded DB media assets not linked to any accommodation or gallery entry
    const unusedAssets = await prisma.mediaAsset.findMany({
        where: {
            publicUrl: { startsWith: '/uploads/' },
            accommodations: { none: {} },
            galleryImages: { none: {} }
        },
        orderBy: { createdAt: 'desc' }
    });

    // 2. Orphaned files on disk in storage/optimized with no matching DB record
    const allDbFilenames = new Set(
        (await prisma.mediaAsset.findMany({ select: { filename: true } })).map((a) => a.filename)
    );

    const orphanedFiles = [];
    if (fs.existsSync(optimizedDir)) {
        for (const entry of fs.readdirSync(optimizedDir)) {
            if (entry === '.gitkeep') continue;
            if (!allDbFilenames.has(entry)) {
                const fullPath = path.join(optimizedDir, entry);
                if (fs.statSync(fullPath).isFile()) {
                    orphanedFiles.push({ filename: entry, dir: 'optimized', fullPath, sizeBytes: fs.statSync(fullPath).size });
                }
            }
        }
    }

    if (fs.existsSync(tempDir)) {
        for (const entry of fs.readdirSync(tempDir)) {
            if (entry === '.gitkeep') continue;
            const fullPath = path.join(tempDir, entry);
            if (fs.statSync(fullPath).isFile()) {
                orphanedFiles.push({ filename: entry, dir: 'temporary', fullPath, sizeBytes: fs.statSync(fullPath).size });
            }
        }
    }

    return {
        unusedAssets,
        orphanedFiles,
        totalReclaimableBytes:
            unusedAssets.reduce((sum, a) => sum + (a.sizeBytes || 0), 0) +
            orphanedFiles.reduce((sum, f) => sum + (f.sizeBytes || 0), 0)
    };
}

async function cleanupUnusedAndOrphanedMedia({ adminId = null, ipAddress = null } = {}) {
    const { unusedAssets, orphanedFiles, totalReclaimableBytes } = await findUnusedAndOrphanedMedia();
    const optimizedDir = getOptimizedDir();

    let deletedAssetsCount = 0;
    let deletedOrphanedFilesCount = 0;

    for (const asset of unusedAssets) {
        await prisma.mediaAsset.delete({ where: { id: asset.id } });
        deletedAssetsCount += 1;
        if (asset.storagePath && path.resolve(asset.storagePath).startsWith(path.resolve(optimizedDir)) && fs.existsSync(asset.storagePath)) {
            fs.unlinkSync(asset.storagePath);
        }
    }

    for (const file of orphanedFiles) {
        if (fs.existsSync(file.fullPath)) {
            fs.unlinkSync(file.fullPath);
            deletedOrphanedFilesCount += 1;
        }
    }

    await recordAuditLog({
        adminId,
        action: 'MEDIA_CLEANUP_EXECUTED',
        resourceType: 'media_asset',
        changes: {
            deletedAssetsCount,
            deletedOrphanedFilesCount,
            reclaimedBytes: totalReclaimableBytes
        },
        ipAddress
    });

    return {
        deletedAssetsCount,
        deletedOrphanedFilesCount,
        reclaimedBytes: totalReclaimableBytes
    };
}

module.exports = {
    getOptimizedDir,
    getTemporaryDir,
    safeResolveStorageFile,
    processAndSaveImage,
    replaceImage,
    deleteImage,
    findUnusedAndOrphanedMedia,
    cleanupUnusedAndOrphanedMedia
};
