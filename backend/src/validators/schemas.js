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

const safeUrlOrPath = z
    .string()
    .max(500)
    .refine(
        (val) => val.startsWith('/') || val.startsWith('https://') || val.startsWith('http://'),
        'Must be a valid http(s) URL or relative path starting with /'
    );

const contentSectionUpsertSchema = z.object({
    pageId: z.string().uuid(),
    sectionKey: z.string().min(1).max(100).regex(/^[a-z0-9_-]+$/),
    sectionType: z.enum(['standard', 'text_banner', 'feature_highlight', 'announcement_banner', 'image_text', 'hero', 'facts_strip', 'itinerary', 'advisory', 'cta_banner']).default('standard'),
    heading: z.string().max(300).nullable().optional(),
    subheading: z.string().max(500).nullable().optional(),
    body: z.string().max(15000).nullable().optional(),
    imageUrl: safeUrlOrPath.nullable().optional(),
    ctaLabel: z.string().max(120).nullable().optional(),
    ctaUrl: z.string().max(300).nullable().optional(),
    sortOrder: z.number().int().min(0).max(9999).optional(),
    isPublished: z.boolean().optional()
});

const contentSectionUpdateSchema = contentSectionUpsertSchema.partial().omit({ pageId: true, sectionKey: true });

const contentSectionReorderSchema = z.object({
    items: z.array(z.object({
        id: z.string().uuid(),
        sortOrder: z.number().int().min(0).max(9999)
    })).min(1).max(100)
});

const hotelUpdateSchema = z.object({
    name: z.string().min(1).max(200).optional(),
    propertyType: z.string().min(1).max(80).optional(),
    groupAssociation: z.string().max(150).nullable().optional(),
    categoryLabel: z.string().max(100).nullable().optional(),
    locationLabel: z.string().max(150).nullable().optional(),
    locationDescription: z.string().max(1000).nullable().optional(),
    tagline: z.string().max(300).nullable().optional(),
    shortDescription: z.string().max(2000).nullable().optional(),
    description: z.string().min(1).max(5000).optional(),
    importantInfo: z.string().max(3000).nullable().optional(),
    reportedRating: z.string().max(50).nullable().optional(),
    guestFeedback: z.string().max(3000).nullable().optional(),
    address: z.string().min(1).max(500).optional(),
    phone: z.string().min(5).max(50).optional(),
    secondaryPhone: z.string().max(50).nullable().optional(),
    internalContactsJson: z.string().max(5000).optional(),
    email: z.string().email().max(255).nullable().optional(),
    whatsapp: z.string().max(50).nullable().optional(),
    websiteUrl: safeUrlOrPath.nullable().optional(),
    instagramUrl: safeUrlOrPath.nullable().optional(),
    facebookUrl: safeUrlOrPath.nullable().optional(),
    mapsUrl: safeUrlOrPath.nullable().optional(),
    directionsUrl: safeUrlOrPath.nullable().optional(),
    latitude: z.number().min(-90).max(90).nullable().optional(),
    longitude: z.number().min(-180).max(180).nullable().optional(),
    mainImageUrl: safeUrlOrPath.nullable().optional(),
    coverImageUrl: safeUrlOrPath.nullable().optional(),
    homepageImageUrl: safeUrlOrPath.nullable().optional(),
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

const contactSubmissionCreateSchema = z.object({
    name: z.string().trim().min(2, 'Name is required').max(150),
    email: z.string().trim().email('Valid email is required').max(255).transform((v) => v.toLowerCase()),
    phone: z.string().trim().max(50).optional().nullable(),
    guests: z.string().trim().max(50).optional().nullable(),
    subject: z.string().trim().min(1, 'Subject is required').max(150),
    propertySlug: z.string().trim().max(100).optional().nullable(),
    message: z.string().trim().min(5, 'Message must be at least 5 characters').max(4000),
    website: z.string().max(200).optional() // Honeypot
});

const contactSubmissionUpdateSchema = z.object({
    status: z.enum(['new', 'read', 'contacted', 'resolved', 'archived']).optional(),
    adminNotes: z.string().max(2000).nullable().optional()
});

// ---------------------------------------------------------------------------
// Tourism Platform schemas
// ---------------------------------------------------------------------------

const destinationCreateSchema = z.object({
    slug: z.string().min(1).max(120).regex(/^[a-z0-9-]+$/, 'Slug must be lowercase letters, numbers and dashes'),
    name: z.string().min(1).max(200),
    category: z.enum(['attraction', 'monastery', 'village', 'historical', 'adventure', 'viewpoint', 'lake', 'seasonal', 'heritage']).default('attraction'),
    summary: z.string().min(1).max(600),
    description: z.string().min(1).max(20000),
    howToReach: z.string().max(4000).nullable().optional(),
    distanceFromKargil: z.string().max(120).nullable().optional(),
    travelTime: z.string().max(120).nullable().optional(),
    timeRequired: z.string().max(120).nullable().optional(),
    bestTimeToVisit: z.string().max(200).nullable().optional(),
    altitude: z.string().max(120).nullable().optional(),
    tips: z.string().max(3000).nullable().optional(),
    heroImageUrl: safeUrlOrPath.nullable().optional(),
    featured: z.boolean().default(false),
    sortOrder: z.number().int().min(0).max(9999).default(0),
    isPublished: z.boolean().default(true)
});

const destinationUpdateSchema = destinationCreateSchema.partial().omit({ slug: true });

const destinationImageSchema = z.object({
    mediaAssetId: z.string().uuid(),
    title: z.string().max(200).optional(),
    caption: z.string().max(500).nullable().optional(),
    sortOrder: z.number().int().min(0).max(9999).optional()
});

const blogCategoryCreateSchema = z.object({
    slug: z.string().min(1).max(120).regex(/^[a-z0-9-]+$/, 'Slug must be lowercase letters, numbers and dashes'),
    name: z.string().min(1).max(150),
    description: z.string().max(500).nullable().optional(),
    sortOrder: z.number().int().min(0).max(9999).default(0)
});

const blogCategoryUpdateSchema = blogCategoryCreateSchema.partial().omit({ slug: true });

const blogPostCreateSchema = z.object({
    slug: z.string().min(1).max(150).regex(/^[a-z0-9-]+$/, 'Slug must be lowercase letters, numbers and dashes'),
    categoryId: z.string().uuid().nullable().optional(),
    title: z.string().min(1).max(250),
    excerpt: z.string().max(600).nullable().optional(),
    body: z.string().min(1).max(60000),
    coverAssetId: z.string().uuid().nullable().optional(),
    heroImageUrl: safeUrlOrPath.nullable().optional(),
    metaTitle: z.string().max(200).nullable().optional(),
    metaDescription: z.string().max(500).nullable().optional(),
    isPublished: z.boolean().default(false),
    publishedAt: z.string().datetime().nullable().optional(),
    readMinutes: z.number().int().min(1).max(120).default(5)
});

const blogPostUpdateSchema = blogPostCreateSchema.partial().omit({ slug: true });

const taxiVehicleCreateSchema = z.object({
    name: z.string().min(1).max(150),
    category: z.enum(['sedan', 'suv', 'van', 'tempo-traveller', 'luxury']).default('sedan'),
    capacity: z.string().min(1).max(100),
    description: z.string().max(2000).nullable().optional(),
    luggageNote: z.string().max(300).nullable().optional(),
    exampleModel: z.string().max(150).nullable().optional(),
    sortOrder: z.number().int().min(0).max(9999).default(0),
    isPublished: z.boolean().default(true)
});

const taxiVehicleUpdateSchema = taxiVehicleCreateSchema.partial();

const taxiPackageCreateSchema = z.object({
    vehicleId: z.string().uuid(),
    title: z.string().min(1).max(200),
    routeName: z.string().min(1).max(200),
    routeType: z.enum(['sightseeing', 'outstation', 'transfer', 'multi-day']).default('sightseeing'),
    distanceLabel: z.string().max(120).nullable().optional(),
    durationLabel: z.string().max(120).nullable().optional(),
    priceLabel: z.string().min(1).max(150),
    description: z.string().max(2000).nullable().optional(),
    highlights: z.array(z.string().max(200)).max(20).optional(),
    sortOrder: z.number().int().min(0).max(9999).default(0),
    isPublished: z.boolean().default(true)
});

const taxiPackageUpdateSchema = taxiPackageCreateSchema.partial().omit({ vehicleId: true });

const b2bEnquiryCreateSchema = z.object({
    companyName: z.string().trim().min(2, 'Company name is required').max(200),
    contactName: z.string().trim().min(2, 'Contact name is required').max(150),
    email: z.string().trim().email('Valid email is required').max(255).transform((v) => v.toLowerCase()),
    phone: z.string().trim().min(5, 'Phone number is required').max(50),
    businessType: z.enum(['travel-agency', 'tour-operator', 'corporate', 'other']).default('travel-agency'),
    city: z.string().trim().max(120).optional().nullable(),
    message: z.string().trim().min(10, 'Please describe your partnership interest').max(4000),
    requirements: z.string().trim().max(4000).optional().nullable(),
    website: z.string().max(200).optional() // Honeypot
});

const b2bEnquiryUpdateSchema = z.object({
    status: z.enum(['new', 'reviewing', 'onboarded', 'archived']).optional(),
    adminNotes: z.string().max(2000).nullable().optional()
});

const promoPopupCreateSchema = z.object({
    title: z.string().min(1).max(200),
    badgeText: z.string().max(80).nullable().optional(),
    description: z.string().min(1).max(2000),
    imageUrl: safeUrlOrPath.nullable().optional(),
    ctaLabel: z.string().max(100).nullable().optional(),
    ctaUrl: safeUrlOrPath.nullable().optional(),
    frequencyHours: z.number().int().min(1).max(720).default(24),
    startsAt: z.string().datetime().nullable().optional(),
    endsAt: z.string().datetime().nullable().optional(),
    isPublished: z.boolean().default(false)
});

const promoPopupUpdateSchema = promoPopupCreateSchema.partial();

module.exports = {
    uuidParamSchema,
    slugParamSchema,
    loginSchema,
    changePasswordSchema,
    pageUpdateSchema,
    contentSectionUpsertSchema,
    contentSectionUpdateSchema,
    contentSectionReorderSchema,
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
    settingsBulkUpdateSchema,
    contactSubmissionCreateSchema,
    contactSubmissionUpdateSchema,
    destinationCreateSchema,
    destinationUpdateSchema,
    destinationImageSchema,
    blogCategoryCreateSchema,
    blogCategoryUpdateSchema,
    blogPostCreateSchema,
    blogPostUpdateSchema,
    taxiVehicleCreateSchema,
    taxiVehicleUpdateSchema,
    taxiPackageCreateSchema,
    taxiPackageUpdateSchema,
    b2bEnquiryCreateSchema,
    b2bEnquiryUpdateSchema,
    promoPopupCreateSchema,
    promoPopupUpdateSchema
};
