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

const ALLOWED_ROLES = new Set(['hero', 'cover', 'homepage_card', 'room', 'gallery', 'section', 'general']);

const TOURISM_SCOPE_GROUPS = new Set(['guides', 'destinations', 'blog', 'promotions']);

function getTourismStorageDir(scopeGroup, scopeSlug, role) {
    if (!TOURISM_SCOPE_GROUPS.has(scopeGroup)) {
        scopeGroup = 'general';
    }
    const safeRole = ALLOWED_ROLES.has(role) ? role : 'general';
    const dir = path.join(env.STORAGE_ABS_ROOT, 'tourism', scopeGroup, scopeSlug, safeRole);
    fs.mkdirSync(dir, { recursive: true });
    return dir;
}

function isManagedStorageFile(filePath) {
    if (!filePath) return false;
    const resolved = path.resolve(filePath);
    return (
        resolved.startsWith(path.resolve(getOptimizedDir())) ||
        resolved.startsWith(path.resolve(getPropertiesStorageDir())) ||
        resolved.startsWith(path.resolve(path.join(env.STORAGE_ABS_ROOT, 'tourism')))
    );
}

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

async function processAndSaveImage({ buffer, originalName, altText = '', hotelId = null, role = 'general', scope = null, scopeGroup = null, scopeSlug = null, adminId, ipAddress }) {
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
    } else if (scope === 'tourism' && scopeGroup && scopeSlug) {
        const roleDir = getTourismStorageDir(scopeGroup, scopeSlug, safeRole);
        destPath = path.resolve(roleDir, filename);
        publicUrl = `/uploads/tourism/${scopeGroup}/${scopeSlug}/${safeRole}/${filename}`;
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
            scope: scope || null,
            scopeGroup: scopeGroup || null,
            scopeSlug: scopeSlug || null,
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
        changes: { filename, originalName: asset.originalName, sizeBytes: asset.sizeBytes, hotelId: verifiedHotel?.id || null, role: safeRole, scope, scopeGroup, scopeSlug },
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

    let newDestPath;
    let newPublicUrl;
    if (existing.hotelId) {
        const hotel = await prisma.hotel.findUnique({ where: { id: existing.hotelId }, select: { slug: true } });
        if (hotel) {
            const safeRole = ALLOWED_ROLES.has(existing.role) ? existing.role : 'general';
            const roleDir = path.join(getPropertiesStorageDir(), hotel.slug, safeRole);
            fs.mkdirSync(roleDir, { recursive: true });
            newDestPath = path.resolve(roleDir, newFilename);
            newPublicUrl = `/uploads/properties/${hotel.slug}/${safeRole}/${newFilename}`;
        }
    } else if (existing.scope === 'tourism' && existing.scopeGroup && existing.scopeSlug) {
        const safeRole = ALLOWED_ROLES.has(existing.role) ? existing.role : 'general';
        const roleDir = getTourismStorageDir(existing.scopeGroup, existing.scopeSlug, safeRole);
        newDestPath = path.resolve(roleDir, newFilename);
        newPublicUrl = `/uploads/tourism/${existing.scopeGroup}/${existing.scopeSlug}/${safeRole}/${newFilename}`;
    }
    if (!newDestPath) {
        newDestPath = safeResolveStorageFile(newFilename);
        newPublicUrl = `/uploads/${newFilename}`;
    }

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
            publicUrl: newPublicUrl,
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
        changes: { oldFilename: existing.filename, newFilename, scope: existing.scope, scopeGroup: existing.scopeGroup, scopeSlug: existing.scopeSlug },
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

function collectOrphanedInDir(dirPath, dirLabel, allDbFilenames, out) {
    if (!fs.existsSync(dirPath)) return;
    for (const entry of fs.readdirSync(dirPath)) {
        if (entry === '.gitkeep') continue;
        const fullPath = path.join(dirPath, entry);
        const st = fs.statSync(fullPath);
        if (st.isDirectory()) {
            collectOrphanedInDir(fullPath, dirLabel, allDbFilenames, out);
        } else if (st.isFile() && (!allDbFilenames || !allDbFilenames.has(entry))) {
            out.push({ filename: entry, dir: dirLabel, fullPath, sizeBytes: st.size });
        }
    }
}

async function findUnusedAndOrphanedMedia() {
    const optimizedDir = getOptimizedDir();
    const tempDir = getTemporaryDir();
    const tourismDir = path.join(env.STORAGE_ABS_ROOT, 'tourism');

    const [hotels, destinations, blogPosts, contentSections, promoPopups] = await Promise.all([
        prisma.hotel.findMany({
            select: { mainImageUrl: true, coverImageUrl: true, homepageImageUrl: true }
        }),
        prisma.destination.findMany({
            select: { heroImageUrl: true }
        }),
        prisma.blogPost.findMany({
            select: { heroImageUrl: true }
        }),
        prisma.contentSection.findMany({
            select: { imageUrl: true }
        }),
        prisma.promoPopup.findMany({
            select: { imageUrl: true }
        })
    ]);

    const referencedUrls = new Set();
    for (const h of hotels) {
        if (h.mainImageUrl && h.mainImageUrl.startsWith('/uploads/')) referencedUrls.add(h.mainImageUrl);
        if (h.coverImageUrl && h.coverImageUrl.startsWith('/uploads/')) referencedUrls.add(h.coverImageUrl);
        if (h.homepageImageUrl && h.homepageImageUrl.startsWith('/uploads/')) referencedUrls.add(h.homepageImageUrl);
    }
    for (const d of destinations) {
        if (d.heroImageUrl && d.heroImageUrl.startsWith('/uploads/')) referencedUrls.add(d.heroImageUrl);
    }
    for (const b of blogPosts) {
        if (b.heroImageUrl && b.heroImageUrl.startsWith('/uploads/')) referencedUrls.add(b.heroImageUrl);
    }
    for (const c of contentSections) {
        if (c.imageUrl && c.imageUrl.startsWith('/uploads/')) referencedUrls.add(c.imageUrl);
    }
    for (const p of promoPopups) {
        if (p.imageUrl && p.imageUrl.startsWith('/uploads/')) referencedUrls.add(p.imageUrl);
    }
    const referencedUrlList = Array.from(referencedUrls);

    // 1. Uploaded DB media assets not linked to any hotel, tourism, accommodation, or gallery entry
    const unusedAssets = await prisma.mediaAsset.findMany({
        where: {
            publicUrl: { startsWith: '/uploads/' },
            accommodations: { none: {} },
            galleryImages: { none: {} },
            destinationImages: { none: {} },
            blogPosts: { none: {} },
            ...(referencedUrlList.length ? { NOT: { publicUrl: { in: referencedUrlList } } } : {})
        },
        orderBy: { createdAt: 'desc' }
    });

    // 2. Orphaned files on disk in storage/optimized, tourism, or temporary with no matching DB record
    const allDbFilenames = new Set(
        (await prisma.mediaAsset.findMany({ select: { filename: true } })).map((a) => a.filename)
    );

    const orphanedFiles = [];
    collectOrphanedInDir(optimizedDir, 'optimized', allDbFilenames, orphanedFiles);
    collectOrphanedInDir(tourismDir, 'tourism', allDbFilenames, orphanedFiles);
    collectOrphanedInDir(tempDir, 'temporary', null, orphanedFiles);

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
