const prisma = require('../config/prisma');
const { AppError, sendSuccess } = require('../utils/response');
const { recordAuditLog } = require('../services/auditService');

// ---------------------------------------------------------------------------
// Shared helpers
// ---------------------------------------------------------------------------

function sanitizeB2BEnquiry(enquiry) {
    if (!enquiry) return enquiry;
    const { ipAddress: _ip, ...safe } = enquiry;
    return safe;
}

function parseHighlights(pkg) {
    if (!pkg) return pkg;
    let highlights = [];
    try { highlights = JSON.parse(pkg.highlightsJson || '[]'); } catch { highlights = []; }
    const { highlightsJson: _hj, ...safe } = pkg;
    return { ...safe, highlights };
}

function generateB2BReferenceId() {
    return `B2B-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 46656).toString(36).toUpperCase().padStart(3, '0')}`;
}

// ---------------------------------------------------------------------------
// PUBLIC — Destinations
// ---------------------------------------------------------------------------

async function listPublicDestinations(_req, res, next) {
    try {
        const destinations = await prisma.destination.findMany({
            where: { isPublished: true },
            orderBy: [{ featured: 'desc' }, { sortOrder: 'asc' }, { name: 'asc' }],
            include: {
                images: {
                    where: { isPublished: true },
                    orderBy: { sortOrder: 'asc' },
                    include: { mediaAsset: { select: { publicUrl: true, altText: true, width: true, height: true } } }
                }
            }
        });
        return sendSuccess(res, destinations);
    } catch (err) {
        return next(err);
    }
}

async function getPublicDestinationBySlug(req, res, next) {
    try {
        const destination = await prisma.destination.findFirst({
            where: { slug: req.params.slug, isPublished: true },
            include: {
                images: {
                    where: { isPublished: true },
                    orderBy: { sortOrder: 'asc' },
                    include: { mediaAsset: { select: { publicUrl: true, altText: true, width: true, height: true } } }
                }
            }
        });
        if (!destination) return next(new AppError(404, 'DESTINATION_NOT_FOUND', 'Destination not found'));
        return sendSuccess(res, destination);
    } catch (err) {
        return next(err);
    }
}

// ---------------------------------------------------------------------------
// PUBLIC — Blog
// ---------------------------------------------------------------------------

async function listPublicBlogPosts(req, res, next) {
    try {
        const { category } = req.query;
        const limitRaw = parseInt(req.query.limit, 10);
        const limit = Number.isFinite(limitRaw) && limitRaw > 0 && limitRaw <= 50 ? limitRaw : 24;
        const posts = await prisma.blogPost.findMany({
            where: {
                isPublished: true,
                publishedAt: { lte: new Date() },
                ...(category ? { category: { slug: String(category) } } : {})
            },
            orderBy: { publishedAt: 'desc' },
            take: limit,
            include: {
                category: { select: { id: true, slug: true, name: true } },
                coverAsset: { select: { publicUrl: true, altText: true } }
            }
        });
        return sendSuccess(res, posts);
    } catch (err) {
        return next(err);
    }
}

async function getPublicBlogPostBySlug(req, res, next) {
    try {
        const post = await prisma.blogPost.findFirst({
            where: {
                slug: req.params.slug,
                isPublished: true,
                publishedAt: { lte: new Date() }
            },
            include: {
                category: { select: { id: true, slug: true, name: true } },
                coverAsset: { select: { publicUrl: true, altText: true } }
            }
        });
        if (!post) return next(new AppError(404, 'POST_NOT_FOUND', 'Blog post not found'));
        return sendSuccess(res, post);
    } catch (err) {
        return next(err);
    }
}

async function listPublicBlogCategories(_req, res, next) {
    try {
        const categories = await prisma.blogCategory.findMany({
            orderBy: { sortOrder: 'asc' },
            include: { _count: { select: { posts: { where: { isPublished: true } } } } }
        });
        return sendSuccess(res, categories.map((c) => ({ id: c.id, slug: c.slug, name: c.name, description: c.description, postCount: c._count.posts })));
    } catch (err) {
        return next(err);
    }
}

// ---------------------------------------------------------------------------
// PUBLIC — Taxi & Transportation
// ---------------------------------------------------------------------------

async function listPublicTaxiData(_req, res, next) {
    try {
        const vehicles = await prisma.taxiVehicle.findMany({
            where: { isPublished: true },
            orderBy: { sortOrder: 'asc' },
            include: {
                packages: {
                    where: { isPublished: true },
                    orderBy: { sortOrder: 'asc' }
                }
            }
        });
        return sendSuccess(res, vehicles.map((v) => ({
            ...v,
            packages: v.packages.map(parseHighlights)
        })));
    } catch (err) {
        return next(err);
    }
}

// ---------------------------------------------------------------------------
// PUBLIC — Promo Popup
// ---------------------------------------------------------------------------

async function getActivePromoPopup(_req, res, next) {
    try {
        const now = new Date();
        const promo = await prisma.promoPopup.findFirst({
            where: {
                isPublished: true,
                AND: [
                    { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
                    { OR: [{ endsAt: null }, { endsAt: { gte: now } }] }
                ]
            },
            orderBy: { updatedAt: 'desc' }
        });
        if (!promo) return sendSuccess(res, null);
        return sendSuccess(res, {
            id: promo.id,
            title: promo.title,
            badgeText: promo.badgeText,
            description: promo.description,
            imageUrl: promo.imageUrl,
            ctaLabel: promo.ctaLabel,
            ctaUrl: promo.ctaUrl,
            frequencyHours: promo.frequencyHours,
            endsAt: promo.endsAt
        });
    } catch (err) {
        return next(err);
    }
}

// ---------------------------------------------------------------------------
// PUBLIC — B2B Enquiry submission (rate limited at route level)
// ---------------------------------------------------------------------------

async function submitB2BEnquiry(req, res, next) {
    try {
        const enquiry = await prisma.b2BEnquiry.create({
            data: {
                referenceId: generateB2BReferenceId(),
                companyName: req.body.companyName,
                contactName: req.body.contactName,
                email: req.body.email,
                phone: req.body.phone,
                businessType: req.body.businessType || 'travel-agency',
                city: req.body.city || null,
                message: req.body.message,
                requirements: req.body.requirements || null,
                ipAddress: req.ip
            }
        });
        await recordAuditLog({
            adminId: null,
            action: 'B2B_ENQUIRY_RECEIVED',
            resourceType: 'b2b_enquiry',
            resourceId: enquiry.id,
            changes: { company: enquiry.companyName, referenceId: enquiry.referenceId },
            ipAddress: req.ip
        });
        return sendSuccess(res, {
            referenceId: enquiry.referenceId,
            message: 'Thank you for your interest in partnering with Rangyul Group of Hotels. Our trade team will contact you within 48 hours.'
        }, 201);
    } catch (err) {
        return next(err);
    }
}

// ---------------------------------------------------------------------------
// ADMIN — Destinations CRUD
// ---------------------------------------------------------------------------

async function adminListDestinations(_req, res, next) {
    try {
        const destinations = await prisma.destination.findMany({
            orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
            include: {
                images: {
                    orderBy: { sortOrder: 'asc' },
                    include: { mediaAsset: { select: { publicUrl: true, altText: true } } }
                },
                _count: { select: { images: true } }
            }
        });
        return sendSuccess(res, destinations);
    } catch (err) {
        return next(err);
    }
}

async function adminCreateDestination(req, res, next) {
    try {
        const destination = await prisma.destination.create({ data: req.body });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'DESTINATION_CREATED',
            resourceType: 'destination',
            resourceId: destination.id,
            changes: { slug: destination.slug, name: destination.name },
            ipAddress: req.ip
        });
        return sendSuccess(res, destination, 201);
    } catch (err) {
        if (err.code === 'P2002') {
            return next(new AppError(409, 'DUPLICATE_SLUG', 'A destination with this slug already exists'));
        }
        return next(err);
    }
}

async function adminUpdateDestination(req, res, next) {
    try {
        const existing = await prisma.destination.findUnique({ where: { id: req.params.id } });
        if (!existing) return next(new AppError(404, 'NOT_FOUND', 'Destination not found'));
        const destination = await prisma.destination.update({ where: { id: req.params.id }, data: req.body });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'DESTINATION_UPDATED',
            resourceType: 'destination',
            resourceId: destination.id,
            changes: req.body,
            ipAddress: req.ip
        });
        return sendSuccess(res, destination);
    } catch (err) {
        return next(err);
    }
}

async function adminDeleteDestination(req, res, next) {
    try {
        const existing = await prisma.destination.findUnique({ where: { id: req.params.id } });
        if (!existing) return next(new AppError(404, 'NOT_FOUND', 'Destination not found'));
        await prisma.destination.delete({ where: { id: req.params.id } });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'DESTINATION_DELETED',
            resourceType: 'destination',
            resourceId: req.params.id,
            ipAddress: req.ip
        });
        return sendSuccess(res, { deleted: true });
    } catch (err) {
        return next(err);
    }
}

async function adminAddDestinationImage(req, res, next) {
    try {
        const destination = await prisma.destination.findUnique({ where: { id: req.params.id } });
        if (!destination) return next(new AppError(404, 'NOT_FOUND', 'Destination not found'));
        const count = await prisma.destinationImage.count({ where: { destinationId: destination.id } });
        const image = await prisma.destinationImage.create({
            data: {
                destinationId: destination.id,
                mediaAssetId: req.body.mediaAssetId,
                title: req.body.title || destination.name,
                caption: req.body.caption || null,
                sortOrder: req.body.sortOrder ?? count,
                isPublished: true
            },
            include: { mediaAsset: { select: { publicUrl: true, altText: true } } }
        });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'DESTINATION_IMAGE_ADDED',
            resourceType: 'destination_image',
            resourceId: image.id,
            changes: { destinationId: destination.id },
            ipAddress: req.ip
        });
        return sendSuccess(res, image, 201);
    } catch (err) {
        return next(err);
    }
}

async function adminDeleteDestinationImage(req, res, next) {
    try {
        const existing = await prisma.destinationImage.findUnique({ where: { id: req.params.id } });
        if (!existing) return next(new AppError(404, 'NOT_FOUND', 'Destination image not found'));
        await prisma.destinationImage.delete({ where: { id: req.params.id } });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'DESTINATION_IMAGE_DELETED',
            resourceType: 'destination_image',
            resourceId: req.params.id,
            ipAddress: req.ip
        });
        return sendSuccess(res, { deleted: true });
    } catch (err) {
        return next(err);
    }
}

// ---------------------------------------------------------------------------
// ADMIN — Blog Categories CRUD
// ---------------------------------------------------------------------------

async function adminListBlogCategories(_req, res, next) {
    try {
        const categories = await prisma.blogCategory.findMany({
            orderBy: { sortOrder: 'asc' },
            include: { _count: { select: { posts: true } } }
        });
        return sendSuccess(res, categories.map((c) => ({ ...c, postCount: c._count.posts })));
    } catch (err) {
        return next(err);
    }
}

async function adminCreateBlogCategory(req, res, next) {
    try {
        const category = await prisma.blogCategory.create({ data: req.body });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'BLOG_CATEGORY_CREATED',
            resourceType: 'blog_category',
            resourceId: category.id,
            changes: { slug: category.slug },
            ipAddress: req.ip
        });
        return sendSuccess(res, category, 201);
    } catch (err) {
        if (err.code === 'P2002') {
            return next(new AppError(409, 'DUPLICATE_SLUG', 'A category with this slug already exists'));
        }
        return next(err);
    }
}

async function adminUpdateBlogCategory(req, res, next) {
    try {
        const existing = await prisma.blogCategory.findUnique({ where: { id: req.params.id } });
        if (!existing) return next(new AppError(404, 'NOT_FOUND', 'Category not found'));
        const category = await prisma.blogCategory.update({ where: { id: req.params.id }, data: req.body });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'BLOG_CATEGORY_UPDATED',
            resourceType: 'blog_category',
            resourceId: category.id,
            changes: req.body,
            ipAddress: req.ip
        });
        return sendSuccess(res, category);
    } catch (err) {
        return next(err);
    }
}

async function adminDeleteBlogCategory(req, res, next) {
    try {
        const existing = await prisma.blogCategory.findUnique({ where: { id: req.params.id } });
        if (!existing) return next(new AppError(404, 'NOT_FOUND', 'Category not found'));
        await prisma.blogCategory.delete({ where: { id: req.params.id } });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'BLOG_CATEGORY_DELETED',
            resourceType: 'blog_category',
            resourceId: req.params.id,
            ipAddress: req.ip
        });
        return sendSuccess(res, { deleted: true });
    } catch (err) {
        return next(err);
    }
}

// ---------------------------------------------------------------------------
// ADMIN — Blog Posts CRUD
// ---------------------------------------------------------------------------

async function adminListBlogPosts(req, res, next) {
    try {
        const { status, categoryId } = req.query;
        const posts = await prisma.blogPost.findMany({
            where: {
                ...(status === 'published' ? { isPublished: true } : {}),
                ...(status === 'draft' ? { isPublished: false } : {}),
                ...(categoryId ? { categoryId: String(categoryId) } : {})
            },
            orderBy: { updatedAt: 'desc' },
            include: {
                category: { select: { id: true, slug: true, name: true } },
                coverAsset: { select: { publicUrl: true, altText: true } }
            }
        });
        return sendSuccess(res, posts);
    } catch (err) {
        return next(err);
    }
}

async function adminGetBlogPost(req, res, next) {
    try {
        const post = await prisma.blogPost.findUnique({
            where: { id: req.params.id },
            include: {
                category: { select: { id: true, slug: true, name: true } },
                coverAsset: { select: { id: true, publicUrl: true, altText: true } }
            }
        });
        if (!post) return next(new AppError(404, 'NOT_FOUND', 'Blog post not found'));
        return sendSuccess(res, post);
    } catch (err) {
        return next(err);
    }
}

async function adminCreateBlogPost(req, res, next) {
    try {
        const data = { ...req.body };
        if (data.isPublished && !data.publishedAt) data.publishedAt = new Date();
        const post = await prisma.blogPost.create({
            data,
            include: { category: { select: { id: true, slug: true, name: true } }, coverAsset: { select: { publicUrl: true } } }
        });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'BLOG_POST_CREATED',
            resourceType: 'blog_post',
            resourceId: post.id,
            changes: { slug: post.slug, title: post.title },
            ipAddress: req.ip
        });
        return sendSuccess(res, post, 201);
    } catch (err) {
        if (err.code === 'P2002') {
            return next(new AppError(409, 'DUPLICATE_SLUG', 'A post with this slug already exists'));
        }
        return next(err);
    }
}

async function adminUpdateBlogPost(req, res, next) {
    try {
        const existing = await prisma.blogPost.findUnique({ where: { id: req.params.id } });
        if (!existing) return next(new AppError(404, 'NOT_FOUND', 'Blog post not found'));
        const data = { ...req.body };
        // Set publishedAt when first publishing; clear it when unpublishing
        if (data.isPublished === true && !existing.publishedAt) data.publishedAt = new Date();
        if (data.isPublished === false) data.publishedAt = null;
        const post = await prisma.blogPost.update({
            where: { id: req.params.id },
            data,
            include: { category: { select: { id: true, slug: true, name: true } }, coverAsset: { select: { publicUrl: true } } }
        });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'BLOG_POST_UPDATED',
            resourceType: 'blog_post',
            resourceId: post.id,
            changes: req.body,
            ipAddress: req.ip
        });
        return sendSuccess(res, post);
    } catch (err) {
        return next(err);
    }
}

async function adminDeleteBlogPost(req, res, next) {
    try {
        const existing = await prisma.blogPost.findUnique({ where: { id: req.params.id } });
        if (!existing) return next(new AppError(404, 'NOT_FOUND', 'Blog post not found'));
        await prisma.blogPost.delete({ where: { id: req.params.id } });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'BLOG_POST_DELETED',
            resourceType: 'blog_post',
            resourceId: req.params.id,
            ipAddress: req.ip
        });
        return sendSuccess(res, { deleted: true });
    } catch (err) {
        return next(err);
    }
}

// ---------------------------------------------------------------------------
// ADMIN — Taxi Vehicles & Packages CRUD
// ---------------------------------------------------------------------------

async function adminListTaxiVehicles(_req, res, next) {
    try {
        const vehicles = await prisma.taxiVehicle.findMany({
            orderBy: { sortOrder: 'asc' },
            include: {
                packages: { orderBy: { sortOrder: 'asc' } }
            }
        });
        return sendSuccess(res, vehicles.map((v) => ({
            ...v,
            packages: v.packages.map(parseHighlights)
        })));
    } catch (err) {
        return next(err);
    }
}

async function adminCreateTaxiVehicle(req, res, next) {
    try {
        const vehicle = await prisma.taxiVehicle.create({ data: req.body });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'TAXI_VEHICLE_CREATED',
            resourceType: 'taxi_vehicle',
            resourceId: vehicle.id,
            changes: { name: vehicle.name },
            ipAddress: req.ip
        });
        return sendSuccess(res, vehicle, 201);
    } catch (err) {
        return next(err);
    }
}

async function adminUpdateTaxiVehicle(req, res, next) {
    try {
        const existing = await prisma.taxiVehicle.findUnique({ where: { id: req.params.id } });
        if (!existing) return next(new AppError(404, 'NOT_FOUND', 'Vehicle not found'));
        const vehicle = await prisma.taxiVehicle.update({ where: { id: req.params.id }, data: req.body });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'TAXI_VEHICLE_UPDATED',
            resourceType: 'taxi_vehicle',
            resourceId: vehicle.id,
            changes: req.body,
            ipAddress: req.ip
        });
        return sendSuccess(res, vehicle);
    } catch (err) {
        return next(err);
    }
}

async function adminDeleteTaxiVehicle(req, res, next) {
    try {
        const existing = await prisma.taxiVehicle.findUnique({ where: { id: req.params.id } });
        if (!existing) return next(new AppError(404, 'NOT_FOUND', 'Vehicle not found'));
        await prisma.taxiVehicle.delete({ where: { id: req.params.id } });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'TAXI_VEHICLE_DELETED',
            resourceType: 'taxi_vehicle',
            resourceId: req.params.id,
            ipAddress: req.ip
        });
        return sendSuccess(res, { deleted: true });
    } catch (err) {
        return next(err);
    }
}

async function adminCreateTaxiPackage(req, res, next) {
    try {
        const { highlights, ...data } = req.body;
        const pkg = await prisma.taxiPackage.create({
            data: {
                ...data,
                ...(Array.isArray(highlights) ? { highlightsJson: JSON.stringify(highlights) } : {})
            }
        });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'TAXI_PACKAGE_CREATED',
            resourceType: 'taxi_package',
            resourceId: pkg.id,
            changes: { title: pkg.title, routeName: pkg.routeName },
            ipAddress: req.ip
        });
        return sendSuccess(res, parseHighlights(pkg), 201);
    } catch (err) {
        return next(err);
    }
}

async function adminUpdateTaxiPackage(req, res, next) {
    try {
        const existing = await prisma.taxiPackage.findUnique({ where: { id: req.params.id } });
        if (!existing) return next(new AppError(404, 'NOT_FOUND', 'Package not found'));
        const { highlights, ...data } = req.body;
        const pkg = await prisma.taxiPackage.update({
            where: { id: req.params.id },
            data: {
                ...data,
                ...(Array.isArray(highlights) ? { highlightsJson: JSON.stringify(highlights) } : {})
            }
        });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'TAXI_PACKAGE_UPDATED',
            resourceType: 'taxi_package',
            resourceId: pkg.id,
            changes: req.body,
            ipAddress: req.ip
        });
        return sendSuccess(res, parseHighlights(pkg));
    } catch (err) {
        return next(err);
    }
}

async function adminDeleteTaxiPackage(req, res, next) {
    try {
        const existing = await prisma.taxiPackage.findUnique({ where: { id: req.params.id } });
        if (!existing) return next(new AppError(404, 'NOT_FOUND', 'Package not found'));
        await prisma.taxiPackage.delete({ where: { id: req.params.id } });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'TAXI_PACKAGE_DELETED',
            resourceType: 'taxi_package',
            resourceId: req.params.id,
            ipAddress: req.ip
        });
        return sendSuccess(res, { deleted: true });
    } catch (err) {
        return next(err);
    }
}

// ---------------------------------------------------------------------------
// ADMIN — B2B Enquiries
// ---------------------------------------------------------------------------

async function adminListB2BEnquiries(req, res, next) {
    try {
        const { status } = req.query;
        const enquiries = await prisma.b2BEnquiry.findMany({
            where: status ? { status: String(status) } : {},
            orderBy: { createdAt: 'desc' }
        });
        return sendSuccess(res, enquiries.map(sanitizeB2BEnquiry));
    } catch (err) {
        return next(err);
    }
}

async function adminUpdateB2BEnquiry(req, res, next) {
    try {
        const existing = await prisma.b2BEnquiry.findUnique({ where: { id: req.params.id } });
        if (!existing) return next(new AppError(404, 'NOT_FOUND', 'Enquiry not found'));
        const enquiry = await prisma.b2BEnquiry.update({ where: { id: req.params.id }, data: req.body });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'B2B_ENQUIRY_UPDATED',
            resourceType: 'b2b_enquiry',
            resourceId: enquiry.id,
            changes: req.body,
            ipAddress: req.ip
        });
        return sendSuccess(res, sanitizeB2BEnquiry(enquiry));
    } catch (err) {
        return next(err);
    }
}

async function adminDeleteB2BEnquiry(req, res, next) {
    try {
        const existing = await prisma.b2BEnquiry.findUnique({ where: { id: req.params.id } });
        if (!existing) return next(new AppError(404, 'NOT_FOUND', 'Enquiry not found'));
        await prisma.b2BEnquiry.delete({ where: { id: req.params.id } });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'B2B_ENQUIRY_DELETED',
            resourceType: 'b2b_enquiry',
            resourceId: req.params.id,
            ipAddress: req.ip
        });
        return sendSuccess(res, { deleted: true });
    } catch (err) {
        return next(err);
    }
}

// ---------------------------------------------------------------------------
// ADMIN — Promo Popups CRUD
// ---------------------------------------------------------------------------

async function adminListPromoPopups(_req, res, next) {
    try {
        const promos = await prisma.promoPopup.findMany({ orderBy: { createdAt: 'desc' } });
        return sendSuccess(res, promos);
    } catch (err) {
        return next(err);
    }
}

async function adminCreatePromoPopup(req, res, next) {
    try {
        const promo = await prisma.promoPopup.create({ data: req.body });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'PROMO_POPUP_CREATED',
            resourceType: 'promo_popup',
            resourceId: promo.id,
            changes: { title: promo.title },
            ipAddress: req.ip
        });
        return sendSuccess(res, promo, 201);
    } catch (err) {
        return next(err);
    }
}

async function adminUpdatePromoPopup(req, res, next) {
    try {
        const existing = await prisma.promoPopup.findUnique({ where: { id: req.params.id } });
        if (!existing) return next(new AppError(404, 'NOT_FOUND', 'Promotion not found'));
        const promo = await prisma.promoPopup.update({ where: { id: req.params.id }, data: req.body });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'PROMO_POPUP_UPDATED',
            resourceType: 'promo_popup',
            resourceId: promo.id,
            changes: req.body,
            ipAddress: req.ip
        });
        return sendSuccess(res, promo);
    } catch (err) {
        return next(err);
    }
}

async function adminDeletePromoPopup(req, res, next) {
    try {
        const existing = await prisma.promoPopup.findUnique({ where: { id: req.params.id } });
        if (!existing) return next(new AppError(404, 'NOT_FOUND', 'Promotion not found'));
        await prisma.promoPopup.delete({ where: { id: req.params.id } });
        await recordAuditLog({
            adminId: req.admin.id,
            action: 'PROMO_POPUP_DELETED',
            resourceType: 'promo_popup',
            resourceId: req.params.id,
            ipAddress: req.ip
        });
        return sendSuccess(res, { deleted: true });
    } catch (err) {
        return next(err);
    }
}

module.exports = {
    // public
    listPublicDestinations,
    getPublicDestinationBySlug,
    listPublicBlogPosts,
    getPublicBlogPostBySlug,
    listPublicBlogCategories,
    listPublicTaxiData,
    getActivePromoPopup,
    submitB2BEnquiry,
    // admin: destinations
    adminListDestinations,
    adminCreateDestination,
    adminUpdateDestination,
    adminDeleteDestination,
    adminAddDestinationImage,
    adminDeleteDestinationImage,
    // admin: blog
    adminListBlogCategories,
    adminCreateBlogCategory,
    adminUpdateBlogCategory,
    adminDeleteBlogCategory,
    adminListBlogPosts,
    adminGetBlogPost,
    adminCreateBlogPost,
    adminUpdateBlogPost,
    adminDeleteBlogPost,
    // admin: taxi
    adminListTaxiVehicles,
    adminCreateTaxiVehicle,
    adminUpdateTaxiVehicle,
    adminDeleteTaxiVehicle,
    adminCreateTaxiPackage,
    adminUpdateTaxiPackage,
    adminDeleteTaxiPackage,
    // admin: b2b
    adminListB2BEnquiries,
    adminUpdateB2BEnquiry,
    adminDeleteB2BEnquiry,
    // admin: promo
    adminListPromoPopups,
    adminCreatePromoPopup,
    adminUpdatePromoPopup,
    adminDeletePromoPopup
};
