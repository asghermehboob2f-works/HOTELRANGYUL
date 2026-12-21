const prisma = require('../config/prisma');
const { AppError, sendSuccess } = require('../utils/response');
const { recordAuditLog } = require('../services/auditService');
const mediaService = require('../services/mediaService');

function parsePagination(query) {
    const page = Math.max(1, parseInt(query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 25));
    return { page, limit, skip: (page - 1) * limit };
}

async function recordRevision({ entityType, entityId, summary, previous, next, adminId }) {
    try {
        await prisma.contentRevision.create({
            data: {
                entityType,
                entityId: String(entityId),
                summary: summary || null,
                previousJson: JSON.stringify(previous),
                newJson: JSON.stringify(next),
                adminId
            }
        });
    } catch (err) {
        console.error('[ContentRevision Error]', err.message);
    }
}

async function getDashboardStats(_req, res, next) {
    try {
        const [
            totalPages,
            publishedPages,
            totalSections,
            publishedSections,
            totalHotels,
            totalAccommodations,
            publishedAccommodations,
            totalGalleryImages,
            publishedGalleryImages,
            totalAnnouncements,
            publishedAnnouncements,
            totalContacts,
            newContacts,
            totalDestinations,
            totalBlogPosts,
            totalTaxiPackages,
            newB2BEnquiries,
            recentActivities
        ] = await Promise.all([
            prisma.page.count(),
            prisma.page.count({ where: { isPublished: true } }),
            prisma.contentSection.count(),
            prisma.contentSection.count({ where: { isPublished: true } }),
            prisma.hotel.count(),
            prisma.accommodation.count(),
            prisma.accommodation.count({ where: { isPublished: true } }),
            prisma.galleryImage.count(),
            prisma.galleryImage.count({ where: { isPublished: true } }),
            prisma.announcement.count(),
            prisma.announcement.count({ where: { isPublished: true } }),
            prisma.contactSubmission.count(),
            prisma.contactSubmission.count({ where: { status: 'new' } }),
            prisma.destination.count({ where: { isPublished: true } }),
            prisma.blogPost.count({ where: { isPublished: true } }),
            prisma.taxiPackage.count({ where: { isPublished: true } }),
            prisma.b2BEnquiry.count({ where: { status: 'new' } }),
            prisma.auditLog.findMany({
                take: 15,
                orderBy: { createdAt: 'desc' },
                include: { admin: { select: { id: true, name: true, email: true } } }
            })
        ]);

        return sendSuccess(res, {
            pages: { total: totalPages, published: publishedPages, unpublished: totalPages - publishedPages },
            sections: { total: totalSections, published: publishedSections, unpublished: totalSections - publishedSections },
            hotels: { total: totalHotels },
            accommodations: { total: totalAccommodations, published: publishedAccommodations },
            galleryImages: { total: totalGalleryImages, published: publishedGalleryImages },
            announcements: { total: totalAnnouncements, published: publishedAnnouncements },
            contacts: { total: totalContacts, newCount: newContacts },
            tourism: {
                destinations: totalDestinations,
                blogPosts: totalBlogPosts,
                taxiPackages: totalTaxiPackages,
                newB2BEnquiries
            },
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
        const previous = await prisma.contentSection.findUnique({
            where: { pageId_sectionKey: { pageId, sectionKey } }
        });
        const section = await prisma.contentSection.upsert({
            where: { pageId_sectionKey: { pageId, sectionKey } },
            update: rest,
            create: { pageId, sectionKey, ...rest }
        });
        if (previous) {
            await recordRevision({
                entityType: 'content_section',
                entityId: section.id,
                summary: `Updated section ${sectionKey}`,
                previous,
                next: section,
                adminId: req.admin.id
            });
        }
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
        const previous = await prisma.contentSection.findUnique({ where: { id: req.params.id } });
        if (!previous) return next(new AppError(404, 'NOT_FOUND', 'Content section not found'));

        const section = await prisma.contentSection.update({
            where: { id: req.params.id },
            data: req.body
        });
        await recordRevision({
            entityType: 'content_section',
            entityId: section.id,
            summary: `Updated section ${section.sectionKey}`,
            previous,
            next: section,
            adminId: req.admin.id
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

async function reorderContentSections(req, res, next) {
    try {
        await prisma.$transaction(
            req.body.items.map((item) =>
                prisma.contentSection.update({
                    where: { id: item.id },
                    data: { sortOrder: item.sortOrder }
                })
            )
        );
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'CONTENT_SECTIONS_REORDERED',
            resourceType: 'content_section',
            changes: { count: req.body.items.length },
            ipAddress: req.ip
        });
        return sendSuccess(res, { reordered: true });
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
        const hotels = await prisma.hotel.findMany({
            include: {
                _count: { select: { accommodations: true, amenities: true, galleryImages: true } }
            },
            orderBy: { name: 'asc' }
        });
        return sendSuccess(res, hotels);
    } catch (err) {
        return next(err);
    }
}

async function getHotelDetail(req, res, next) {
    try {
        const hotel = await prisma.hotel.findUnique({
            where: { id: req.params.id },
            include: {
                accommodations: {
                    include: { imageAsset: { select: { id: true, publicUrl: true, altText: true } } },
                    orderBy: { sortOrder: 'asc' }
                },
                amenities: { orderBy: { sortOrder: 'asc' } },
                galleryImages: {
                    include: { mediaAsset: true },
                    orderBy: { sortOrder: 'asc' }
                }
            }
        });
        if (!hotel) return next(new AppError(404, 'NOT_FOUND', 'Property not found'));

        const revisions = await prisma.contentRevision.findMany({
            where: { entityType: 'hotel', entityId: hotel.id },
            orderBy: { createdAt: 'desc' },
            take: 10
        });

        return sendSuccess(res, { hotel, revisions });
    } catch (err) {
        return next(err);
    }
}

async function updateHotel(req, res, next) {
    try {
        const previous = await prisma.hotel.findUnique({ where: { id: req.params.id } });
        if (!previous) return next(new AppError(404, 'NOT_FOUND', 'Property not found'));

        const hotel = await prisma.hotel.update({
            where: { id: req.params.id },
            data: req.body
        });
        await recordRevision({
            entityType: 'hotel',
            entityId: hotel.id,
            summary: `Updated ${hotel.name}`,
            previous,
            next: hotel,
            adminId: req.admin.id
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
        const q = (req.query.q || '').trim().toLowerCase();
        const hotelIdFilter = req.query.hotelId ? String(req.query.hotelId) : null;
        const roleFilter = req.query.role ? String(req.query.role) : null;
        const scopeFilter = req.query.scope ? String(req.query.scope) : null;

        const [allItems, hotels, destinations, contentSections] = await Promise.all([
            prisma.mediaAsset.findMany({
                where: {
                    ...(hotelIdFilter === 'tourism' ? { scope: 'tourism' } : (hotelIdFilter ? { hotelId: hotelIdFilter } : {})),
                    ...(roleFilter && roleFilter !== 'all' ? { role: roleFilter } : {}),
                    ...(scopeFilter === 'tourism' ? { scope: 'tourism' } : {})
                },
                include: {
                    hotel: { select: { id: true, name: true, slug: true } },
                    accommodations: { select: { id: true, name: true, hotel: { select: { name: true } } } },
                    galleryImages: { select: { id: true, title: true, category: true, hotel: { select: { name: true } } } },
                    destinationImages: { select: { id: true, destination: { select: { name: true } } } },
                    blogPosts: { select: { id: true, title: true } }
                },
                orderBy: { createdAt: 'desc' }
            }),
            prisma.hotel.findMany({ select: { id: true, name: true, mainImageUrl: true, coverImageUrl: true, homepageImageUrl: true } }),
            prisma.destination.findMany({ select: { name: true, heroImageUrl: true } }),
            prisma.contentSection.findMany({ select: { sectionKey: true, imageUrl: true, page: { select: { slug: true } } } })
        ]);

        const enriched = allItems.map((m) => {
            const usages = [];
            for (const g of m.galleryImages) {
                const scope = g.category === 'homepage_card'
                    ? 'Card Slideshow'
                    : (g.category === 'property_hero' || g.category === 'homepage_hero'
                        ? 'Hero Slide'
                        : (g.category.startsWith('guide_') ? `Guide (${g.category.replace(/^guide_/, '')})` : 'Gallery'));
                usages.push(`${scope}: ${g.hotel?.name || 'Tourism/Group'} - ${g.title}`);
            }
            for (const a of m.accommodations) usages.push(`Room: ${a.hotel?.name || ''} - ${a.name}`);
            for (const di of m.destinationImages) usages.push(`Destination Gallery: ${di.destination?.name || ''}`);
            for (const bp of m.blogPosts) usages.push(`Blog Cover: ${bp.title}`);
            for (const d of destinations) {
                if (d.heroImageUrl === m.publicUrl) usages.push(`Destination Hero: ${d.name}`);
            }
            for (const cs of contentSections) {
                if (cs.imageUrl === m.publicUrl) usages.push(`Page Section: /${cs.page?.slug || ''} (${cs.sectionKey})`);
            }
            for (const h of hotels) {
                if (h.mainImageUrl === m.publicUrl) usages.push(`Property Hero: ${h.name}`);
                if (h.coverImageUrl === m.publicUrl) usages.push(`Property Cover: ${h.name}`);
                if (h.homepageImageUrl === m.publicUrl && !m.galleryImages.some((g) => g.category === 'homepage_card')) {
                    usages.push(`Homepage Card: ${h.name}`);
                }
            }
            return { ...m, usages };
        });

        const filtered = enriched.filter((m) => {
            if (req.query.usage === 'used' && m.usages.length === 0) return false;
            if (req.query.usage === 'unused' && m.usages.length > 0) return false;
            if (q && !m.filename.toLowerCase().includes(q) && !(m.altText || '').toLowerCase().includes(q)) return false;
            return true;
        });

        const paged = filtered.slice(skip, skip + limit);
        return sendSuccess(res, paged, 200, { page, limit, total: filtered.length });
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
            hotelId: req.body.hotelId || null,
            role: req.body.role || 'general',
            scope: req.body.scope || null,
            scopeGroup: req.body.scopeGroup || null,
            scopeSlug: req.body.scopeSlug || null,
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
        const asset = await prisma.mediaAsset.findUnique({
            where: { id: req.params.id },
            include: {
                _count: { select: { accommodations: true, galleryImages: true, destinationImages: true, blogPosts: true } }
            }
        });
        if (!asset) return next(new AppError(404, 'NOT_FOUND', 'Media asset not found'));

        const [hotelRefs, destRefs, blogUrlRefs, sectionRefs, promoRefs] = await Promise.all([
            prisma.hotel.count({
                where: {
                    OR: [
                        { mainImageUrl: asset.publicUrl },
                        { coverImageUrl: asset.publicUrl },
                        { homepageImageUrl: asset.publicUrl }
                    ]
                }
            }),
            prisma.destination.count({ where: { heroImageUrl: asset.publicUrl } }),
            prisma.blogPost.count({ where: { heroImageUrl: asset.publicUrl } }),
            prisma.contentSection.count({ where: { imageUrl: asset.publicUrl } }),
            prisma.promoPopup.count({ where: { imageUrl: asset.publicUrl } })
        ]);

        if (
            asset._count.accommodations > 0 ||
            asset._count.galleryImages > 0 ||
            asset._count.destinationImages > 0 ||
            asset._count.blogPosts > 0 ||
            hotelRefs > 0 ||
            destRefs > 0 ||
            blogUrlRefs > 0 ||
            sectionRefs > 0 ||
            promoRefs > 0
        ) {
            return next(new AppError(
                409,
                'MEDIA_IN_USE',
                'This image is currently in use. Remove or replace its references before deleting.'
            ));
        }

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

async function syncHotelHomepageImageFromSlides(hotelId) {
    if (!hotelId) return;
    const firstSlide = await prisma.galleryImage.findFirst({
        where: { hotelId, category: 'homepage_card', isPublished: true },
        include: { mediaAsset: { select: { publicUrl: true } } },
        orderBy: { sortOrder: 'asc' }
    });
    await prisma.hotel.update({
        where: { id: hotelId },
        data: { homepageImageUrl: firstSlide?.mediaAsset?.publicUrl || null }
    });
}

async function cleanupAssetIfUnreferenced(asset, adminId, ipAddress) {
    if (!asset || !asset.publicUrl || !asset.publicUrl.startsWith('/uploads/')) return;
    const [galRefs, accRefs, hotelRefs] = await Promise.all([
        prisma.galleryImage.count({ where: { mediaAssetId: asset.id } }),
        prisma.accommodation.count({ where: { imageAssetId: asset.id } }),
        prisma.hotel.count({
            where: {
                OR: [
                    { mainImageUrl: asset.publicUrl },
                    { coverImageUrl: asset.publicUrl },
                    { homepageImageUrl: asset.publicUrl }
                ]
            }
        })
    ]);
    if (galRefs === 0 && accRefs === 0 && hotelRefs === 0) {
        await mediaService.deleteImage({
            assetId: asset.id,
            adminId,
            ipAddress
        });
    }
}

async function createGalleryItem(req, res, next) {
    try {
        const item = await prisma.galleryImage.create({
            data: req.body,
            include: { mediaAsset: true, hotel: { select: { id: true, name: true } } }
        });
        if (item.hotelId && item.category === 'homepage_card') {
            await syncHotelHomepageImageFromSlides(item.hotelId);
        }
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
        const previous = await prisma.galleryImage.findUnique({
            where: { id: req.params.id },
            include: { mediaAsset: true }
        });
        if (!previous) {
            return next(new AppError(404, 'NOT_FOUND', 'Gallery item not found'));
        }
        const item = await prisma.galleryImage.update({
            where: { id: req.params.id },
            data: req.body,
            include: { mediaAsset: true }
        });
        if (item.hotelId && (item.category === 'homepage_card' || previous.category === 'homepage_card')) {
            await syncHotelHomepageImageFromSlides(item.hotelId);
        }
        if (req.body.mediaAssetId && req.body.mediaAssetId !== previous.mediaAssetId) {
            await cleanupAssetIfUnreferenced(previous.mediaAsset, req.admin.id, req.ip);
        }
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
        const affectedCardItems = await prisma.galleryImage.findMany({
            where: { id: { in: req.body.items.map((i) => i.id) }, category: 'homepage_card' },
            select: { hotelId: true }
        });
        const uniqueHotelIds = [...new Set(affectedCardItems.map((i) => i.hotelId).filter(Boolean))];
        for (const hId of uniqueHotelIds) {
            await syncHotelHomepageImageFromSlides(hId);
        }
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
        if (existing.hotelId && existing.category === 'homepage_card') {
            await syncHotelHomepageImageFromSlides(existing.hotelId);
        }
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'GALLERY_IMAGE_DELETED',
            resourceType: 'gallery_image',
            resourceId: req.params.id,
            ipAddress: req.ip
        });

        await cleanupAssetIfUnreferenced(existing.mediaAsset, req.admin.id, req.ip);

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

// --- Contact Submissions ---
async function listContacts(req, res, next) {
    try {
        const { page, limit, skip } = parsePagination(req.query);
        const status = req.query.status ? String(req.query.status) : undefined;
        const q = (req.query.q || '').trim();
        const dateFrom = req.query.dateFrom ? new Date(String(req.query.dateFrom)) : null;

        const where = {
            ...(status && status !== 'all' ? { status } : {}),
            ...(dateFrom && !Number.isNaN(dateFrom.getTime()) ? { createdAt: { gte: dateFrom } } : {}),
            ...(q ? {
                OR: [
                    { name: { contains: q } },
                    { email: { contains: q } },
                    { referenceId: { contains: q } },
                    { subject: { contains: q } }
                ]
            } : {})
        };

        const [items, total] = await Promise.all([
            prisma.contactSubmission.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' }
            }),
            prisma.contactSubmission.count({ where })
        ]);
        return sendSuccess(res, items, 200, { page, limit, total });
    } catch (err) {
        return next(err);
    }
}

async function getContact(req, res, next) {
    try {
        const item = await prisma.contactSubmission.findUnique({ where: { id: req.params.id } });
        if (!item) return next(new AppError(404, 'NOT_FOUND', 'Contact submission not found'));
        return sendSuccess(res, item);
    } catch (err) {
        return next(err);
    }
}

async function updateContact(req, res, next) {
    try {
        const item = await prisma.contactSubmission.update({
            where: { id: req.params.id },
            data: req.body
        });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'CONTACT_UPDATED',
            resourceType: 'contact_submission',
            resourceId: item.id,
            changes: req.body,
            ipAddress: req.ip
        });
        return sendSuccess(res, item);
    } catch (err) {
        return next(err);
    }
}

async function deleteContact(req, res, next) {
    try {
        await prisma.contactSubmission.delete({ where: { id: req.params.id } });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'CONTACT_DELETED',
            resourceType: 'contact_submission',
            resourceId: req.params.id,
            ipAddress: req.ip
        });
        return sendSuccess(res, { deleted: true });
    } catch (err) {
        return next(err);
    }
}

// --- Content Revisions ---
async function listRevisions(req, res, next) {
    try {
        const { entityType, entityId } = req.query;
        const items = await prisma.contentRevision.findMany({
            where: {
                ...(entityType ? { entityType: String(entityType) } : {}),
                ...(entityId ? { entityId: String(entityId) } : {})
            },
            orderBy: { createdAt: 'desc' },
            take: 30
        });
        return sendSuccess(res, items);
    } catch (err) {
        return next(err);
    }
}

async function restoreRevision(req, res, next) {
    try {
        const rev = await prisma.contentRevision.findUnique({ where: { id: req.params.id } });
        if (!rev) return next(new AppError(404, 'NOT_FOUND', 'Revision not found'));

        const prevData = JSON.parse(rev.previousJson);
        if (rev.entityType === 'hotel') {
            const allowed = [
                'name', 'categoryLabel', 'locationLabel', 'tagline', 'shortDescription', 'description',
                'importantInfo', 'address', 'phone', 'secondaryPhone', 'email', 'whatsapp',
                'websiteUrl', 'instagramUrl', 'facebookUrl', 'mapsUrl', 'directionsUrl',
                'latitude', 'longitude', 'mainImageUrl', 'coverImageUrl', 'homepageImageUrl', 'totalRooms', 'isPublished'
            ];
            const data = {};
            for (const k of allowed) {
                if (prevData[k] !== undefined) data[k] = prevData[k];
            }
            const restored = await prisma.hotel.update({ where: { id: rev.entityId }, data });
            await recordAuditLog({
                adminId: req.admin.id,
                action: 'HOTEL_REVISION_RESTORED',
                resourceType: 'hotel',
                resourceId: rev.entityId,
                changes: { revisionId: rev.id },
                ipAddress: req.ip
            });
            return sendSuccess(res, restored);
        }

        if (rev.entityType === 'content_section') {
            const allowed = ['sectionType', 'heading', 'subheading', 'body', 'imageUrl', 'ctaLabel', 'ctaUrl', 'sortOrder', 'isPublished'];
            const data = {};
            for (const k of allowed) {
                if (prevData[k] !== undefined) data[k] = prevData[k];
            }
            const restored = await prisma.contentSection.update({ where: { id: rev.entityId }, data });
            await recordAuditLog({
                adminId: req.admin.id,
                action: 'SECTION_REVISION_RESTORED',
                resourceType: 'content_section',
                resourceId: rev.entityId,
                changes: { revisionId: rev.id },
                ipAddress: req.ip
            });
            return sendSuccess(res, restored);
        }

        return next(new AppError(400, 'UNSUPPORTED_REVISION', 'Revision type cannot be restored'));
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
    reorderContentSections,
    deleteContentSection,
    listHotels,
    getHotelDetail,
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
    listContacts,
    getContact,
    updateContact,
    deleteContact,
    listRevisions,
    restoreRevision,
    listAuditLogs
};
