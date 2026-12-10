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

function getPropertiesStorageDir() {
    const dir = path.join(env.STORAGE_ABS_ROOT, 'properties');
    fs.mkdirSync(dir, { recursive: true });
    return dir;
}

function isManagedStorageFile(filePath) {
    if (!filePath) return false;
    const resolved = path.resolve(filePath);
    return (
        resolved.startsWith(path.resolve(getOptimizedDir())) ||
        resolved.startsWith(path.resolve(getPropertiesStorageDir()))
    );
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

const ALLOWED_ROLES = new Set(['hero', 'cover', 'homepage_card', 'room', 'gallery', 'general']);

async function encodeAndWriteImage({ buffer, isWebp, outExt, destPath }) {
    let pipeline = sharp(buffer, { failOn: 'none', animated: isWebp }).rotate();
    const meta = await pipeline.metadata();

    if (meta.width && meta.width > 2400) {
        pipeline = pipeline.resize({ width: 2400, withoutEnlargement: true });
    }

    const encoded = outExt === 'png'
        ? await pipeline.png({ compressionLevel: 8 }).toBuffer({ resolveWithObject: true })
        : await pipeline.webp({ quality: 84 }).toBuffer({ resolveWithObject: true });

    fs.writeFileSync(destPath, encoded.data);

    return {
        sizeBytes: encoded.info.size || encoded.data.length,
        width: encoded.info.width || null,
        height: encoded.info.height || null
    };
}

function safeUnlinkManagedFile(filePath) {
    if (!isManagedStorageFile(filePath) || !fs.existsSync(filePath)) return;
    fs.rmSync(filePath, { force: true, maxRetries: 5, retryDelay: 50 });
}

async function processAndSaveImage({ buffer, originalName, altText = '', hotelId = null, role = 'general', adminId, ipAddress }) {
    const sig = detectImageSignature(buffer);
    if (!sig) {
        throw new AppError(400, 'INVALID_IMAGE_SIGNATURE', 'File content does not match an allowed image format (JPEG, PNG, WebP)');
    }

    const safeRole = ALLOWED_ROLES.has(role) ? role : 'general';
    let verifiedHotel = null;
    if (hotelId) {
        const hotel = await prisma.hotel.findUnique({ where: { id: String(hotelId) }, select: { id: true, slug: true } });
        if (!hotel) throw new AppError(400, 'INVALID_HOTEL', 'Associated property not found');
        verifiedHotel = hotel;
    }

    const id = crypto.randomUUID();
    const outExt = sig.ext === 'png' ? 'png' : 'webp';
    const filename = `${id}.${outExt}`;

    let destPath;
    let publicUrl;
    if (verifiedHotel) {
        const roleDir = path.join(getPropertiesStorageDir(), verifiedHotel.slug, safeRole);
        fs.mkdirSync(roleDir, { recursive: true });
        destPath = path.resolve(roleDir, filename);
        publicUrl = `/uploads/properties/${verifiedHotel.slug}/${safeRole}/${filename}`;
    } else {
        destPath = safeResolveStorageFile(filename);
        publicUrl = `/uploads/${filename}`;
    }

    const outInfo = await encodeAndWriteImage({
        buffer,
        isWebp: sig.ext === 'webp',
        outExt,
        destPath
    });

    const asset = await prisma.mediaAsset.create({
        data: {
            hotelId: verifiedHotel ? verifiedHotel.id : null,
            role: safeRole,
            filename,
            originalName: path.basename(originalName || filename).slice(0, 200),
            mimeType: outExt === 'png' ? 'image/png' : 'image/webp',
            sizeBytes: outInfo.sizeBytes,
            width: outInfo.width,
            height: outInfo.height,
            storagePath: destPath,
            publicUrl,
            altText: altText ? altText.slice(0, 300) : null
        }
    });

    await recordAuditLog({
        adminId,
        action: 'MEDIA_UPLOADED',
        resourceType: 'media_asset',
        resourceId: asset.id,
        changes: { filename, originalName: asset.originalName, sizeBytes: asset.sizeBytes, hotelId: verifiedHotel?.id || null, role: safeRole },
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

    const outInfo = await encodeAndWriteImage({
        buffer,
        isWebp: sig.ext === 'webp',
        outExt,
        destPath: newDestPath
    });

    const updated = await prisma.mediaAsset.update({
        where: { id: assetId },
        data: {
            filename: newFilename,
            originalName: path.basename(originalName || newFilename).slice(0, 200),
            mimeType: outExt === 'png' ? 'image/png' : 'image/webp',
            sizeBytes: outInfo.sizeBytes,
            width: outInfo.width,
            height: outInfo.height,
            storagePath: newDestPath,
            publicUrl: `/uploads/${newFilename}`,
            ...(altText !== undefined ? { altText: altText ? altText.slice(0, 300) : null } : {})
        }
    });

    // Clean up old file if it was in managed storage
    safeUnlinkManagedFile(existing.storagePath);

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

    safeUnlinkManagedFile(existing.storagePath);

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
        if (isManagedStorageFile(asset.storagePath) && fs.existsSync(asset.storagePath)) {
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
    getPropertiesStorageDir,
    getTemporaryDir,
    safeResolveStorageFile,
    processAndSaveImage,
    replaceImage,
    deleteImage,
    findUnusedAndOrphanedMedia,
    cleanupUnusedAndOrphanedMedia
};
