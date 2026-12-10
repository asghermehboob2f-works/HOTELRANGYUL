const prisma = require('../config/prisma');
const { AppError, sendSuccess } = require('../utils/response');

async function getBootstrapBySlug(req, res, next) {
    try {
        const { slug } = req.params;
        const now = new Date();

        const [page, hotels, navigation, announcements, settings] = await Promise.all([
            prisma.page.findFirst({
                where: { slug, isPublished: true },
                include: {
                    sections: {
                        where: { isPublished: true },
                        orderBy: { sortOrder: 'asc' }
                    }
                }
            }),
            prisma.hotel.findMany({
                where: { isPublished: true },
                include: {
                    accommodations: {
                        where: { isPublished: true },
                        orderBy: { sortOrder: 'asc' },
                        include: { imageAsset: { select: { publicUrl: true, altText: true } } }
                    },
                    amenities: {
                        where: { isPublished: true },
                        orderBy: { sortOrder: 'asc' }
                    },
                    galleryImages: {
                        where: { isPublished: true },
                        orderBy: { sortOrder: 'asc' },
                        include: { mediaAsset: { select: { publicUrl: true, altText: true, width: true, height: true } } }
                    }
                }
            }),
            prisma.navigationItem.findMany({
                where: { isPublished: true },
                orderBy: { sortOrder: 'asc' }
            }),
            prisma.announcement.findMany({
                where: {
                    isPublished: true,
                    AND: [
                        { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
                        { OR: [{ endsAt: null }, { endsAt: { gte: now } }] }
                    ]
                },
                orderBy: { createdAt: 'desc' }
            }),
            prisma.siteSetting.findMany()
        ]);

        if (!page) {
            return next(new AppError(404, 'PAGE_NOT_FOUND', 'Page not found'));
        }

        const settingsMap = {};
        for (const s of settings) {
            if (s.key === 'env_synced_admin_id') continue;
            settingsMap[s.key] = s.value;
        }

        res.setHeader('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');
        return sendSuccess(res, {
            page,
            hotels,
            navigation,
            announcements,
            settings: settingsMap
        });
    } catch (err) {
        return next(err);
    }
}

async function listPublishedPages(_req, res, next) {
    try {
        const pages = await prisma.page.findMany({
            where: { isPublished: true },
            select: { id: true, slug: true, title: true, metaDescription: true, canonicalUrl: true, updatedAt: true },
            orderBy: { slug: 'asc' }
        });
        return sendSuccess(res, pages);
    } catch (err) {
        return next(err);
    }
}

async function listPublishedAccommodations(req, res, next) {
    try {
        const { hotelSlug } = req.query;
        const items = await prisma.accommodation.findMany({
            where: {
                isPublished: true,
                ...(hotelSlug ? { hotel: { slug: String(hotelSlug), isPublished: true } } : { hotel: { isPublished: true } })
            },
            include: {
                hotel: { select: { id: true, slug: true, name: true } },
                imageAsset: { select: { publicUrl: true, altText: true } }
            },
            orderBy: { sortOrder: 'asc' }
        });
        return sendSuccess(res, items);
    } catch (err) {
        return next(err);
    }
}

async function listPublishedGallery(req, res, next) {
    try {
        const { hotelSlug, category } = req.query;
        const items = await prisma.galleryImage.findMany({
            where: {
                isPublished: true,
                ...(category ? { category: String(category) } : {}),
                ...(hotelSlug ? { hotel: { slug: String(hotelSlug) } } : {})
            },
            include: {
                hotel: { select: { id: true, slug: true, name: true } },
                mediaAsset: { select: { publicUrl: true, altText: true, width: true, height: true } }
            },
            orderBy: { sortOrder: 'asc' }
        });
        return sendSuccess(res, items);
    } catch (err) {
        return next(err);
    }
}

async function listPublishedAmenities(req, res, next) {
    try {
        const { hotelSlug } = req.query;
        const items = await prisma.amenity.findMany({
            where: {
                isPublished: true,
                ...(hotelSlug ? { hotel: { slug: String(hotelSlug) } } : {})
            },
            orderBy: { sortOrder: 'asc' }
        });
        return sendSuccess(res, items);
    } catch (err) {
        return next(err);
    }
}

async function listPublishedAnnouncements(_req, res, next) {
    try {
        const now = new Date();
        const items = await prisma.announcement.findMany({
            where: {
                isPublished: true,
                AND: [
                    { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
                    { OR: [{ endsAt: null }, { endsAt: { gte: now } }] }
                ]
            },
            orderBy: { createdAt: 'desc' }
        });
        return sendSuccess(res, items);
    } catch (err) {
        return next(err);
    }
}

async function getPublicSettings(_req, res, next) {
    try {
        const rows = await prisma.siteSetting.findMany({ orderBy: { key: 'asc' } });
        const map = {};
        for (const row of rows) {
            if (row.key === 'env_synced_admin_id') continue;
            map[row.key] = row.value;
        }
        return sendSuccess(res, map);
    } catch (err) {
        return next(err);
    }
}

module.exports = {
    getBootstrapBySlug,
    listPublishedPages,
    listPublishedAccommodations,
    listPublishedGallery,
    listPublishedAmenities,
    listPublishedAnnouncements,
    getPublicSettings
};
