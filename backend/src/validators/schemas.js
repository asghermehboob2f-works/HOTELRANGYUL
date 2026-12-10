const { z } = require('zod');

const uuidParamSchema = z.object({
    id: z.string().uuid('Invalid resource ID')
});

const slugParamSchema = z.object({
    slug: z.string().min(1).max(120).regex(/^[a-z0-9-]+$/, 'Invalid slug format')
});

const loginSchema = z.object({
    email: z.string().email().max(255).transform((v) => v.trim().toLowerCase()),
    password: z.string().min(1).max(200)
});

const changePasswordSchema = z.object({
    currentPassword: z.string().min(1).max(200),
    newPassword: z
        .string()
        .min(12, 'New password must be at least 12 characters')
        .max(200)
        .regex(/[A-Z]/, 'Must include an uppercase letter')
        .regex(/[a-z]/, 'Must include a lowercase letter')
        .regex(/[0-9]/, 'Must include a number')
});

const pageUpdateSchema = z.object({
    title: z.string().min(1).max(200).optional(),
    metaDescription: z.string().min(1).max(500).optional(),
    canonicalUrl: z.string().url().max(300).nullable().optional(),
    isPublished: z.boolean().optional()
});

const contentSectionUpsertSchema = z.object({
    pageId: z.string().uuid(),
    sectionKey: z.string().min(1).max(100).regex(/^[a-z0-9_-]+$/),
    heading: z.string().max(300).nullable().optional(),
    subheading: z.string().max(500).nullable().optional(),
    body: z.string().max(15000).nullable().optional(),
    ctaLabel: z.string().max(120).nullable().optional(),
    ctaUrl: z.string().max(300).nullable().optional(),
    sortOrder: z.number().int().min(0).max(9999).optional(),
    isPublished: z.boolean().optional()
});

const contentSectionUpdateSchema = contentSectionUpsertSchema.partial().omit({ pageId: true, sectionKey: true });

const hotelUpdateSchema = z.object({
    name: z.string().min(1).max(200).optional(),
    tagline: z.string().max(300).nullable().optional(),
    description: z.string().min(1).max(5000).optional(),
    address: z.string().min(1).max(500).optional(),
    phone: z.string().min(5).max(50).optional(),
    email: z.string().email().max(255).nullable().optional(),
    whatsapp: z.string().max(50).nullable().optional(),
    latitude: z.number().min(-90).max(90).nullable().optional(),
    longitude: z.number().min(-180).max(180).nullable().optional(),
    totalRooms: z.number().int().min(0).max(1000).optional(),
    isPublished: z.boolean().optional()
});

const accommodationCreateSchema = z.object({
    hotelId: z.string().uuid(),
    name: z.string().min(1).max(200),
    categoryTag: z.string().min(1).max(80),
    description: z.string().min(1).max(3000),
    pricePerNight: z.string().max(100).nullable().optional(),
    capacity: z.string().max(100).nullable().optional(),
    bedType: z.string().max(100).nullable().optional(),
    roomSize: z.string().max(100).nullable().optional(),
    featuresJson: z.array(z.string().max(120)).max(25).default([]),
    imageAssetId: z.string().uuid().nullable().optional(),
    sortOrder: z.number().int().min(0).max(9999).default(0),
    isPublished: z.boolean().default(true)
});

const accommodationUpdateSchema = accommodationCreateSchema.partial();

const amenityCreateSchema = z.object({
    hotelId: z.string().uuid().nullable().optional(),
    name: z.string().min(1).max(150),
    iconClass: z.string().max(100).nullable().optional(),
    description: z.string().max(1000).nullable().optional(),
    category: z.string().min(1).max(80).default('general'),
    sortOrder: z.number().int().min(0).max(9999).default(0),
    isPublished: z.boolean().default(true)
});

const amenityUpdateSchema = amenityCreateSchema.partial();

const galleryCreateSchema = z.object({
    hotelId: z.string().uuid().nullable().optional(),
    mediaAssetId: z.string().uuid(),
    title: z.string().min(1).max(200),
    caption: z.string().max(500).nullable().optional(),
    category: z.string().min(1).max(80).default('general'),
    sortOrder: z.number().int().min(0).max(9999).default(0),
    isPublished: z.boolean().default(true)
});

const galleryUpdateSchema = galleryCreateSchema.partial();

const galleryReorderSchema = z.object({
    items: z.array(z.object({
        id: z.string().uuid(),
        sortOrder: z.number().int().min(0).max(9999)
    })).min(1).max(200)
});

const navigationCreateSchema = z.object({
    location: z.enum(['header', 'footer']),
    label: z.string().min(1).max(100),
    url: z.string().min(1).max(300),
    parentId: z.string().uuid().nullable().optional(),
    sortOrder: z.number().int().min(0).max(9999).default(0),
    isPublished: z.boolean().default(true)
});

const navigationUpdateSchema = navigationCreateSchema.partial();

const announcementCreateSchema = z.object({
    title: z.string().min(1).max(200),
    badgeText: z.string().max(100).nullable().optional(),
    description: z.string().min(1).max(2000),
    offerValue: z.string().max(100).nullable().optional(),
    offerCondition: z.string().max(150).nullable().optional(),
    ctaLabel: z.string().max(100).nullable().optional(),
    ctaUrl: z.string().max(300).nullable().optional(),
    isPublished: z.boolean().default(true),
    startsAt: z.string().datetime().nullable().optional(),
    endsAt: z.string().datetime().nullable().optional()
});

const announcementUpdateSchema = announcementCreateSchema.partial();

const settingsBulkUpdateSchema = z.object({
    settings: z.array(z.object({
        key: z.string().min(1).max(120).regex(/^[a-z0-9_.-]+$/),
        value: z.string().max(5000),
        group: z.enum(['general', 'contact', 'social', 'footer', 'seo']).default('general')
    })).min(1).max(100)
});

module.exports = {
    uuidParamSchema,
    slugParamSchema,
    loginSchema,
    changePasswordSchema,
    pageUpdateSchema,
    contentSectionUpsertSchema,
    contentSectionUpdateSchema,
    hotelUpdateSchema,
    accommodationCreateSchema,
    accommodationUpdateSchema,
    amenityCreateSchema,
    amenityUpdateSchema,
    galleryCreateSchema,
    galleryUpdateSchema,
    galleryReorderSchema,
    navigationCreateSchema,
    navigationUpdateSchema,
    announcementCreateSchema,
    announcementUpdateSchema,
    settingsBulkUpdateSchema
};
