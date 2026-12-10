const prisma = require('../config/prisma');
const { AppError, sendSuccess } = require('../utils/response');
const { recordAuditLog } = require('../services/auditService');
const mediaService = require('../services/mediaService');

function parsePagination(query) {
    const page = Math.max(1, parseInt(query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 25));
    return { page, limit, skip: (page - 1) * limit };
}

async function getDashboardStats(_req, res, next) {
    try {
        const [
            totalPages,
            publishedPages,
            totalSections,
            publishedSections,
            totalAccommodations,
            publishedAccommodations,
            totalGalleryImages,
            publishedGalleryImages,
            totalAnnouncements,
            publishedAnnouncements,
            recentActivities
        ] = await Promise.all([
            prisma.page.count(),
            prisma.page.count({ where: { isPublished: true } }),
            prisma.contentSection.count(),
            prisma.contentSection.count({ where: { isPublished: true } }),
            prisma.accommodation.count(),
            prisma.accommodation.count({ where: { isPublished: true } }),
            prisma.galleryImage.count(),
            prisma.galleryImage.count({ where: { isPublished: true } }),
            prisma.announcement.count(),
            prisma.announcement.count({ where: { isPublished: true } }),
            prisma.auditLog.findMany({
                take: 15,
                orderBy: { createdAt: 'desc' },
                include: { admin: { select: { id: true, name: true, email: true } } }
            })
        ]);

        return sendSuccess(res, {
            pages: { total: totalPages, published: publishedPages, unpublished: totalPages - publishedPages },
            sections: { total: totalSections, published: publishedSections, unpublished: totalSections - publishedSections },
            accommodations: { total: totalAccommodations, published: publishedAccommodations },
            galleryImages: { total: totalGalleryImages, published: publishedGalleryImages },
            announcements: { total: totalAnnouncements, published: publishedAnnouncements },
            recentActivities
        });
    } catch (err) {
        return next(err);
    }
}

// --- Pages & Content Sections ---
async function listPages(_req, res, next) {
    try {
        const pages = await prisma.page.findMany({
            include: { sections: { orderBy: { sortOrder: 'asc' } } },
            orderBy: { slug: 'asc' }
        });
        return sendSuccess(res, pages);
    } catch (err) {
        return next(err);
    }
}

async function updatePage(req, res, next) {
    try {
        const updated = await prisma.page.update({
            where: { id: req.params.id },
            data: req.body
        });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'PAGE_UPDATED',
            resourceType: 'page',
            resourceId: updated.id,
            changes: req.body,
            ipAddress: req.ip
        });
        return sendSuccess(res, updated);
    } catch (err) {
        return next(err);
    }
}

async function upsertContentSection(req, res, next) {
    try {
        const { pageId, sectionKey, ...rest } = req.body;
        const section = await prisma.contentSection.upsert({
            where: { pageId_sectionKey: { pageId, sectionKey } },
            update: rest,
            create: { pageId, sectionKey, ...rest }
        });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'CONTENT_SECTION_SAVED',
            resourceType: 'content_section',
            resourceId: section.id,
            changes: { pageId, sectionKey, ...rest },
            ipAddress: req.ip
        });
        return sendSuccess(res, section, 201);
    } catch (err) {
        return next(err);
    }
}

async function updateContentSection(req, res, next) {
    try {
        const section = await prisma.contentSection.update({
            where: { id: req.params.id },
            data: req.body
        });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'CONTENT_SECTION_UPDATED',
            resourceType: 'content_section',
            resourceId: section.id,
            changes: req.body,
            ipAddress: req.ip
        });
        return sendSuccess(res, section);
    } catch (err) {
        return next(err);
    }
}

async function deleteContentSection(req, res, next) {
    try {
        await prisma.contentSection.delete({ where: { id: req.params.id } });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'CONTENT_SECTION_DELETED',
            resourceType: 'content_section',
            resourceId: req.params.id,
            ipAddress: req.ip
        });
        return sendSuccess(res, { deleted: true });
    } catch (err) {
        return next(err);
    }
}

// --- Hotels ---
async function listHotels(_req, res, next) {
    try {
        const hotels = await prisma.hotel.findMany({ orderBy: { name: 'asc' } });
        return sendSuccess(res, hotels);
    } catch (err) {
        return next(err);
    }
}

async function updateHotel(req, res, next) {
    try {
        const hotel = await prisma.hotel.update({
            where: { id: req.params.id },
            data: req.body
        });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'HOTEL_UPDATED',
            resourceType: 'hotel',
            resourceId: hotel.id,
            changes: req.body,
            ipAddress: req.ip
        });
        return sendSuccess(res, hotel);
    } catch (err) {
        return next(err);
    }
}

// --- Accommodations ---
async function listAccommodations(req, res, next) {
    try {
        const { hotelId } = req.query;
        const items = await prisma.accommodation.findMany({
            where: hotelId ? { hotelId: String(hotelId) } : undefined,
            include: {
                hotel: { select: { id: true, name: true, slug: true } },
                imageAsset: { select: { id: true, publicUrl: true, altText: true } }
            },
            orderBy: [{ hotelId: 'asc' }, { sortOrder: 'asc' }]
        });
        return sendSuccess(res, items);
    } catch (err) {
        return next(err);
    }
}

async function createAccommodation(req, res, next) {
    try {
        const data = {
            ...req.body,
            featuresJson: JSON.stringify(req.body.featuresJson || [])
        };
        const item = await prisma.accommodation.create({ data });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'ACCOMMODATION_CREATED',
            resourceType: 'accommodation',
            resourceId: item.id,
            changes: req.body,
            ipAddress: req.ip
        });
        return sendSuccess(res, item, 201);
    } catch (err) {
        return next(err);
    }
}

async function updateAccommodation(req, res, next) {
    try {
        const data = { ...req.body };
        if (data.featuresJson !== undefined) {
            data.featuresJson = JSON.stringify(data.featuresJson);
        }
        const item = await prisma.accommodation.update({
            where: { id: req.params.id },
            data
        });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'ACCOMMODATION_UPDATED',
            resourceType: 'accommodation',
            resourceId: item.id,
            changes: req.body,
            ipAddress: req.ip
        });
        return sendSuccess(res, item);
    } catch (err) {
        return next(err);
    }
}

async function deleteAccommodation(req, res, next) {
    try {
        await prisma.accommodation.delete({ where: { id: req.params.id } });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'ACCOMMODATION_DELETED',
            resourceType: 'accommodation',
            resourceId: req.params.id,
            ipAddress: req.ip
        });
        return sendSuccess(res, { deleted: true });
    } catch (err) {
        return next(err);
    }
}

// --- Amenities ---
async function listAmenities(req, res, next) {
    try {
        const { hotelId } = req.query;
        const items = await prisma.amenity.findMany({
            where: hotelId ? { hotelId: String(hotelId) } : undefined,
            include: { hotel: { select: { id: true, name: true } } },
            orderBy: { sortOrder: 'asc' }
        });
        return sendSuccess(res, items);
    } catch (err) {
        return next(err);
    }
}

async function createAmenity(req, res, next) {
    try {
        const item = await prisma.amenity.create({ data: req.body });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'AMENITY_CREATED',
            resourceType: 'amenity',
            resourceId: item.id,
            changes: req.body,
            ipAddress: req.ip
        });
        return sendSuccess(res, item, 201);
    } catch (err) {
        return next(err);
    }
}

async function updateAmenity(req, res, next) {
    try {
        const item = await prisma.amenity.update({ where: { id: req.params.id }, data: req.body });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'AMENITY_UPDATED',
            resourceType: 'amenity',
            resourceId: item.id,
            changes: req.body,
            ipAddress: req.ip
        });
        return sendSuccess(res, item);
    } catch (err) {
        return next(err);
    }
}

async function deleteAmenity(req, res, next) {
    try {
        await prisma.amenity.delete({ where: { id: req.params.id } });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'AMENITY_DELETED',
            resourceType: 'amenity',
            resourceId: req.params.id,
            ipAddress: req.ip
        });
        return sendSuccess(res, { deleted: true });
    } catch (err) {
        return next(err);
    }
}

// --- Media & Gallery ---
async function listMedia(req, res, next) {
    try {
        const { page, limit, skip } = parsePagination(req.query);
        const [items, total] = await Promise.all([
            prisma.mediaAsset.findMany({ skip, take: limit, orderBy: { createdAt: 'desc' } }),
            prisma.mediaAsset.count()
        ]);
        return sendSuccess(res, items, 200, { page, limit, total });
    } catch (err) {
        return next(err);
    }
}

async function uploadMedia(req, res, next) {
    try {
        if (!req.file) {
            return next(new AppError(400, 'FILE_REQUIRED', 'Please attach an image file'));
        }
        const asset = await mediaService.processAndSaveImage({
            buffer: req.file.buffer,
            originalName: req.file.originalname,
            altText: req.body.altText || '',
            adminId: req.admin.id,
            ipAddress: req.ip
        });
        return sendSuccess(res, asset, 201);
    } catch (err) {
        return next(err);
    }
}

async function replaceMedia(req, res, next) {
    try {
        if (!req.file) {
            return next(new AppError(400, 'FILE_REQUIRED', 'Please attach an image file'));
        }
        const updated = await mediaService.replaceImage({
            assetId: req.params.id,
            buffer: req.file.buffer,
            originalName: req.file.originalname,
            altText: req.body.altText,
            adminId: req.admin.id,
            ipAddress: req.ip
        });
        return sendSuccess(res, updated);
    } catch (err) {
        return next(err);
    }
}

async function deleteMedia(req, res, next) {
    try {
        await mediaService.deleteImage({
            assetId: req.params.id,
            adminId: req.admin.id,
            ipAddress: req.ip
        });
        return sendSuccess(res, { deleted: true });
    } catch (err) {
        return next(err);
    }
}

async function scanUnusedMedia(_req, res, next) {
    try {
        const report = await mediaService.findUnusedAndOrphanedMedia();
        return sendSuccess(res, report);
    } catch (err) {
        return next(err);
    }
}

async function cleanupUnusedMedia(req, res, next) {
    try {
        const result = await mediaService.cleanupUnusedAndOrphanedMedia({
            adminId: req.admin.id,
            ipAddress: req.ip
        });
        return sendSuccess(res, result);
    } catch (err) {
        return next(err);
    }
}

async function listGallery(req, res, next) {
    try {
        const { hotelId, category } = req.query;
        const items = await prisma.galleryImage.findMany({
            where: {
                ...(hotelId ? { hotelId: String(hotelId) } : {}),
                ...(category ? { category: String(category) } : {})
            },
            include: {
                hotel: { select: { id: true, name: true, slug: true } },
                mediaAsset: true
            },
            orderBy: { sortOrder: 'asc' }
        });
        return sendSuccess(res, items);
    } catch (err) {
        return next(err);
    }
}

async function createGalleryItem(req, res, next) {
    try {
        const item = await prisma.galleryImage.create({
            data: req.body,
            include: { mediaAsset: true, hotel: { select: { id: true, name: true } } }
        });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'GALLERY_IMAGE_CREATED',
            resourceType: 'gallery_image',
            resourceId: item.id,
            changes: req.body,
            ipAddress: req.ip
        });
        return sendSuccess(res, item, 201);
    } catch (err) {
        return next(err);
    }
}

async function updateGalleryItem(req, res, next) {
    try {
        const item = await prisma.galleryImage.update({
            where: { id: req.params.id },
            data: req.body,
            include: { mediaAsset: true }
        });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'GALLERY_IMAGE_UPDATED',
            resourceType: 'gallery_image',
            resourceId: item.id,
            changes: req.body,
            ipAddress: req.ip
        });
        return sendSuccess(res, item);
    } catch (err) {
        return next(err);
    }
}

async function reorderGallery(req, res, next) {
    try {
        await prisma.$transaction(
            req.body.items.map((entry) =>
                prisma.galleryImage.update({
                    where: { id: entry.id },
                    data: { sortOrder: entry.sortOrder }
                })
            )
        );
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'GALLERY_REORDERED',
            resourceType: 'gallery_image',
            changes: { count: req.body.items.length },
            ipAddress: req.ip
        });
        return sendSuccess(res, { reordered: true });
    } catch (err) {
        return next(err);
    }
}

async function deleteGalleryItem(req, res, next) {
    try {
        const existing = await prisma.galleryImage.findUnique({
            where: { id: req.params.id },
            include: { mediaAsset: true }
        });
        if (!existing) {
            return next(new AppError(404, 'NOT_FOUND', 'Gallery item not found'));
        }

        await prisma.galleryImage.delete({ where: { id: req.params.id } });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'GALLERY_IMAGE_DELETED',
            resourceType: 'gallery_image',
            resourceId: req.params.id,
            ipAddress: req.ip
        });

        // Auto-clean uploaded media asset if no longer referenced anywhere
        if (existing.mediaAsset && existing.mediaAsset.publicUrl.startsWith('/uploads/')) {
            const [galRefs, accRefs] = await Promise.all([
                prisma.galleryImage.count({ where: { mediaAssetId: existing.mediaAssetId } }),
                prisma.accommodation.count({ where: { imageAssetId: existing.mediaAssetId } })
            ]);
            if (galRefs === 0 && accRefs === 0) {
                await mediaService.deleteImage({
                    assetId: existing.mediaAssetId,
                    adminId: req.admin.id,
                    ipAddress: req.ip
                });
            }
        }

        return sendSuccess(res, { deleted: true });
    } catch (err) {
        return next(err);
    }
}

// --- Navigation ---
async function listNavigation(_req, res, next) {
    try {
        const items = await prisma.navigationItem.findMany({ orderBy: [{ location: 'asc' }, { sortOrder: 'asc' }] });
        return sendSuccess(res, items);
    } catch (err) {
        return next(err);
    }
}

async function createNavigationItem(req, res, next) {
    try {
        const item = await prisma.navigationItem.create({ data: req.body });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'NAVIGATION_CREATED',
            resourceType: 'navigation_item',
            resourceId: item.id,
            changes: req.body,
            ipAddress: req.ip
        });
        return sendSuccess(res, item, 201);
    } catch (err) {
        return next(err);
    }
}

async function updateNavigationItem(req, res, next) {
    try {
        const item = await prisma.navigationItem.update({ where: { id: req.params.id }, data: req.body });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'NAVIGATION_UPDATED',
            resourceType: 'navigation_item',
            resourceId: item.id,
            changes: req.body,
            ipAddress: req.ip
        });
        return sendSuccess(res, item);
    } catch (err) {
        return next(err);
    }
}

async function deleteNavigationItem(req, res, next) {
    try {
        await prisma.navigationItem.delete({ where: { id: req.params.id } });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'NAVIGATION_DELETED',
            resourceType: 'navigation_item',
            resourceId: req.params.id,
            ipAddress: req.ip
        });
        return sendSuccess(res, { deleted: true });
    } catch (err) {
        return next(err);
    }
}

// --- Announcements ---
async function listAnnouncements(_req, res, next) {
    try {
        const items = await prisma.announcement.findMany({ orderBy: { createdAt: 'desc' } });
        return sendSuccess(res, items);
    } catch (err) {
        return next(err);
    }
}

async function createAnnouncement(req, res, next) {
    try {
        const item = await prisma.announcement.create({ data: req.body });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'ANNOUNCEMENT_CREATED',
            resourceType: 'announcement',
            resourceId: item.id,
            changes: req.body,
            ipAddress: req.ip
        });
        return sendSuccess(res, item, 201);
    } catch (err) {
        return next(err);
    }
}

async function updateAnnouncement(req, res, next) {
    try {
        const item = await prisma.announcement.update({ where: { id: req.params.id }, data: req.body });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'ANNOUNCEMENT_UPDATED',
            resourceType: 'announcement',
            resourceId: item.id,
            changes: req.body,
            ipAddress: req.ip
        });
        return sendSuccess(res, item);
    } catch (err) {
        return next(err);
    }
}

async function deleteAnnouncement(req, res, next) {
    try {
        await prisma.announcement.delete({ where: { id: req.params.id } });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'ANNOUNCEMENT_DELETED',
            resourceType: 'announcement',
            resourceId: req.params.id,
            ipAddress: req.ip
        });
        return sendSuccess(res, { deleted: true });
    } catch (err) {
        return next(err);
    }
}

// --- Site Settings ---
async function listSettings(_req, res, next) {
    try {
        const items = await prisma.siteSetting.findMany({ orderBy: [{ group: 'asc' }, { key: 'asc' }] });
        return sendSuccess(res, items);
    } catch (err) {
        return next(err);
    }
}

async function bulkUpdateSettings(req, res, next) {
    try {
        const updated = await prisma.$transaction(
            req.body.settings.map((s) =>
                prisma.siteSetting.upsert({
                    where: { key: s.key },
                    update: { value: s.value, group: s.group },
                    create: { key: s.key, value: s.value, group: s.group }
                })
            )
        );
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'SETTINGS_UPDATED',
            resourceType: 'site_setting',
            changes: { keys: req.body.settings.map((s) => s.key) },
            ipAddress: req.ip
        });
        return sendSuccess(res, updated);
    } catch (err) {
        return next(err);
    }
}

// --- Audit Logs (Read-only) ---
async function listAuditLogs(req, res, next) {
    try {
        const { page, limit, skip } = parsePagination(req.query);
        const [items, total] = await Promise.all([
            prisma.auditLog.findMany({
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: { admin: { select: { id: true, name: true, email: true } } }
            }),
            prisma.auditLog.count()
        ]);
        return sendSuccess(res, items, 200, { page, limit, total });
    } catch (err) {
        return next(err);
    }
}

module.exports = {
    getDashboardStats,
    listPages,
    updatePage,
    upsertContentSection,
    updateContentSection,
    deleteContentSection,
    listHotels,
    updateHotel,
    listAccommodations,
    createAccommodation,
    updateAccommodation,
    deleteAccommodation,
    listAmenities,
    createAmenity,
    updateAmenity,
    deleteAmenity,
    listMedia,
    uploadMedia,
    replaceMedia,
    deleteMedia,
    scanUnusedMedia,
    cleanupUnusedMedia,
    listGallery,
    createGalleryItem,
    updateGalleryItem,
    reorderGallery,
    deleteGalleryItem,
    listNavigation,
    createNavigationItem,
    updateNavigationItem,
    deleteNavigationItem,
    listAnnouncements,
    createAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
    listSettings,
    bulkUpdateSettings,
    listAuditLogs
};
