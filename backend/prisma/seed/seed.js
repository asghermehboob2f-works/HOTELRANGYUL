const prisma = require('../../src/config/prisma');

const PAGES = [
    {
        slug: 'index',
        title: 'Rangyul Group of Hotels | Luxury Hotels & Resorts in Kargil, Ladakh',
        metaDescription: 'Official website of Rangyul Group of Hotels in Kargil, Ladakh. Experience Himalayan luxury across Hotel Rangyul (Baroo), Rangyul Resort (Khurba Thang, Kargil), and Galaxy Hotel (Town Center).',
        canonicalUrl: 'https://rangyulhotels.in/'
    },
    {
        slug: 'hotel-rangyul',
        title: 'Hotel Rangyul | Luxury Hotel in Baroo, Kargil, Ladakh',
        metaDescription: 'Hotel Rangyul in Baroo, Kargil offers 25+ heated rooms, multi-cuisine dining, mountain-view balconies, and private parking on the Srinagar-Ladakh Highway.',
        canonicalUrl: 'https://rangyulhotels.in/hotel-rangyul'
    },
    {
        slug: 'rangyul-resort',
        title: 'Rangyul Resort | Scenic Himalayan Resort in Khurba Thang, Kargil',
        metaDescription: 'Rangyul Resort in Khurba Thang, Kargil offers peaceful hillside cottages, lush gardens, organic dining, and panoramic mountain views.',
        canonicalUrl: 'https://rangyulhotels.in/rangyul-resort'
    },
    {
        slug: 'galaxy-hotel',
        title: 'Galaxy Hotel | Central Market Hotel in Kargil, Ladakh',
        metaDescription: 'Galaxy Hotel in Central Kargil offers modern, convenient rooms near Main Market, ideal for transit travelers, bikers, and business guests.',
        canonicalUrl: 'https://rangyulhotels.in/galaxy-hotel'
    },
    {
        slug: 'sky-line-hotel-kargil',
        title: 'Sky Line Hotel Kargil | Tumail Colony, Kargil, Ladakh',
        metaDescription: 'Sky Line Hotel Kargil near TV Station, Tumail Colony, Kargil, Ladakh. Clean, welcoming hospitality in a quiet town location.',
        canonicalUrl: 'https://rangyulhotels.in/sky-line-hotel-kargil'
    },
    {
        slug: 'zara-guest-house',
        title: 'Zara Guest House | Titi Chumik, Khurba Thang, Kargil | Rangyul Group',
        metaDescription: 'Zara Guest House in Titi Chumik / Khurba Thang, Kargil, Ladakh. Family-run guest house with traditional Ladakhi woodwork, modern interiors, and home-cooked meals.',
        canonicalUrl: 'https://rangyulhotels.in/zara-guest-house'
    },
    {
        slug: 'contact',
        title: 'Contact Us | Rangyul Group of Hotels | Kargil, Ladakh',
        metaDescription: 'Contact Rangyul Group of Hotels in Kargil, Ladakh for direct room bookings, group rates, and travel assistance.',
        canonicalUrl: 'https://rangyulhotels.in/contact'
    },
    {
        slug: 'property-comparison',
        title: 'Rangyul Hotels Property Comparison | Hotel Rangyul vs Resort vs Galaxy',
        metaDescription: 'Compare Hotel Rangyul (Baroo), Rangyul Resort (Khurba Thang), and Galaxy Hotel (Town Center) in Kargil, Ladakh.',
        canonicalUrl: 'https://rangyulhotels.in/property-comparison'
    },
    {
        slug: 'guide-staying-in-kargil',
        title: 'Complete Guide to Staying in Kargil, Ladakh | Rangyul Hotels',
        metaDescription: 'Everything travelers need to know about staying in Kargil along the Srinagar-Leh Highway.',
        canonicalUrl: 'https://rangyulhotels.in/guide-staying-in-kargil'
    },
    {
        slug: 'kargil-hotel-booking-guide',
        title: 'Hotel Booking Guide for Kargil, Ladakh | Rangyul Group of Hotels',
        metaDescription: 'How to choose and book the best hotel in Kargil for families, bikers, and Ladakh road trips.',
        canonicalUrl: 'https://rangyulhotels.in/kargil-hotel-booking-guide'
    },
    {
        slug: 'kargil-travel-faq',
        title: 'Kargil Travel Information & FAQs | Rangyul Group of Hotels',
        metaDescription: 'Frequently asked questions about Kargil weather, highway openings, acclimatization, and hotel amenities.',
        canonicalUrl: 'https://rangyulhotels.in/kargil-travel-faq'
    },
    {
        slug: 'ladakh-accommodation-guide',
        title: 'Ladakh Accommodation & Road Trip Guide | Rangyul Group of Hotels',
        metaDescription: 'Plan your Srinagar-Kargil-Leh road trip stopover with trusted hospitality in Kargil.',
        canonicalUrl: 'https://rangyulhotels.in/ladakh-accommodation-guide'
    },
    {
        slug: 'places-to-visit-kargil',
        title: 'Top Places to Visit Near Kargil, Ladakh | Rangyul Group of Hotels',
        metaDescription: 'Explore Suru Valley, Kargil War Memorial, Hunderman, Mulbekh Monastery, and Batalik from Kargil.',
        canonicalUrl: 'https://rangyulhotels.in/places-to-visit-kargil'
    },
    {
        slug: 'suru-valley-travel-guide',
        title: 'Complete Travel Guide to Suru Valley, Kargil | Rangyul Group of Hotels',
        metaDescription: 'Discover Nun-Kun peaks, Panikhar, Parkachik Glacier, and Sankoo in Suru Valley.',
        canonicalUrl: 'https://rangyulhotels.in/suru-valley-travel-guide'
    },
    {
        slug: 'privacy-policy',
        title: 'Privacy Policy | Rangyul Group of Hotels',
        metaDescription: 'Privacy Policy for Rangyul Group of Hotels (rangyulhotels.in).',
        canonicalUrl: 'https://rangyulhotels.in/privacy-policy'
    },
    {
        slug: 'terms-conditions',
        title: 'Terms & Conditions | Rangyul Group of Hotels',
        metaDescription: 'Terms and Conditions for reservations and stays at Rangyul Group of Hotels.',
        canonicalUrl: 'https://rangyulhotels.in/terms-conditions'
    },
    {
        slug: '404',
        title: 'Page Not Found | Rangyul Group of Hotels',
        metaDescription: 'The requested page could not be found on Rangyul Group of Hotels.',
        canonicalUrl: null
    }
];

const HOTELS = [
    {
        slug: 'hotel-rangyul',
        name: 'Hotel Rangyul',
        categoryLabel: 'TOWN PROPERTY',
        locationLabel: 'Baroo, Kargil',
        tagline: 'Flagship Himalayan Luxury in Baroo, Kargil',
        shortDescription: 'Stay at Hotel Rangyul, a comfortable hotel in the heart of Kargil town. Ideal for families and transit travelers, our hotel offers easy access to Kargil Market, local attractions, restaurants, and transport hubs. Making it one of the most convenient hotels in Kargil.',
        description: 'Flagship luxury hotel in Baroo, Kargil, offering 25+ premium heated rooms, multi-cuisine dining, mountain-view balconies, and secure private parking.',
        address: 'Srinagar – Ladakh Road, Baroo, Kargil, Ladakh 194103',
        phone: '+91 88994 52417',
        email: 'rangyulgroupofhotels@gmail.com',
        whatsapp: '918899452417',
        websiteUrl: 'https://rangyulhotels.in/hotel-rangyul',
        instagramUrl: 'https://instagram.com/rangyulhotels',
        facebookUrl: 'https://www.facebook.com/profile.php?id=100063778661678',
        mapsUrl: 'https://maps.google.com/?cid=16686757320064643956&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAMYASAF',
        directionsUrl: 'https://maps.google.com/?cid=16686757320064643956&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAMYASAF',
        latitude: 34.543849694979336,
        longitude: 76.14157919476445,
        mainImageUrl: '/assets/images/hotel/hero-bg.jpg',
        coverImageUrl: '/assets/images/hotel/hotel-premium.jpg',
        homepageImageUrl: '/assets/images/town-1.jpg',
        totalRooms: 25
    },
    {
        slug: 'rangyul-resort',
        name: 'Rangyul Resort',
        categoryLabel: 'RESORT EXPERIENCE',
        locationLabel: 'Khurba Thang, Kargil',
        tagline: 'Scenic Nature Retreat in Khurba Thang, Kargil',
        shortDescription: 'Rangyul Resort is a premium cottage-style resort in Kargil located along the Leh–Srinagar Highway. Surrounded by mountains and open meadows, our eco-designed mud cottages offer natural temperature balance, stunning views, and peaceful luxury — perfect for honeymooners, bikers, and group tours.',
        description: 'Scenic Himalayan resort in Khurba Thang, Kargil featuring private hillside cottages, lush gardens, organic dining, and tranquil mountain panoramas.',
        address: 'Khurba Thang, Kargil, Ladakh 194103',
        phone: '+91 88994 52417',
        email: 'rangyulgroupofhotels@gmail.com',
        whatsapp: '918899452417',
        websiteUrl: 'https://rangyulhotels.in/rangyul-resort',
        instagramUrl: 'https://instagram.com/rangyulhotels',
        facebookUrl: 'https://www.facebook.com/profile.php?id=100063778661678',
        mapsUrl: 'https://maps.google.com/?cid=2884667034322721300&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAMYASAF',
        directionsUrl: 'https://maps.google.com/?cid=2884667034322721300&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAMYASAF',
        latitude: 34.53255446351925,
        longitude: 76.16883459375603,
        mainImageUrl: '/assets/images/resort/resort-hero.jpg',
        coverImageUrl: '/assets/images/resort/resort-main.jpg',
        homepageImageUrl: '/assets/images/resort-mountain.jpg',
        totalRooms: 18
    },
    {
        slug: 'galaxy-hotel',
        name: 'Galaxy Hotel',
        categoryLabel: 'PREMIUM STAY',
        locationLabel: 'Kargil Center',
        tagline: 'Modern Comfort in Central Kargil',
        shortDescription: 'Galaxy Hotel is a value-for-money hotel in Kargil preferred by tour operators and group travelers. With spacious rooms, quick check-ins, and modern facilities, Galaxy Hotel is the perfect budget hotel in Kargil for bikers, trekking groups, and travel agencies.',
        description: 'Well-appointed central market hotel in Kargil Town Center, ideal for transit travelers, road-trippers, and business guests seeking convenience and comfort.',
        address: 'Main Market, Town Center, Kargil, Ladakh 194103',
        phone: '+91 88994 52417',
        email: 'rangyulgroupofhotels@gmail.com',
        whatsapp: '918899452417',
        websiteUrl: 'https://rangyulhotels.in/galaxy-hotel',
        instagramUrl: 'https://instagram.com/rangyulhotels',
        facebookUrl: 'https://www.facebook.com/profile.php?id=100063778661678',
        mapsUrl: 'https://maps.google.com/?cid=14881670350111774285&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAMYASAF',
        directionsUrl: 'https://maps.google.com/?cid=14881670350111774285&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAMYASAF',
        latitude: 34.54163671874515,
        longitude: 76.13960730483689,
        mainImageUrl: '/assets/images/galaxy/hero-bg.jpg',
        coverImageUrl: '/assets/images/galaxy/hotel-main.jpg',
        homepageImageUrl: '/assets/images/galaxy-1.jpg',
        totalRooms: 20
    },
    {
        slug: 'sky-line-hotel-kargil',
        name: 'Sky Line Hotel Kargil',
        propertyType: 'Hotel',
        groupAssociation: null,
        categoryLabel: 'TOWN HOTEL',
        locationLabel: 'Tumail Colony, Kargil',
        locationDescription: 'Located near the TV Station in Tumail Colony, Kargil — slightly away from the main Lal Chowk market hub while remaining within Kargil town.',
        tagline: 'Near TV Station, Tumail Colony, Kargil',
        shortDescription: 'Sky Line Hotel Kargil is located near the TV Station in Tumail Colony, slightly away from the main Lal Chowk market hub while remaining within Kargil town.',
        description: 'Located near the TV Station in Tumail Colony, Sky Line Hotel Kargil offers clean, relatively newer rooms and welcoming hospitality in a quieter stretch of Kargil town away from the busy Lal Chowk market.',
        reportedRating: '4.2/5',
        guestFeedback: 'Noted for clean rooms and friendly hosts; some guests mention service responsiveness concerns',
        address: 'Near TV Station, Tumail Colony, Kargil, Ladakh 194103, India',
        phone: '+91 8899452417',
        email: null,
        whatsapp: '918899452417',
        websiteUrl: 'https://rangyulhotels.in/sky-line-hotel-kargil',
        mapsUrl: 'https://maps.google.com/?cid=14056698052148828967&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAMYASAF',
        directionsUrl: 'https://maps.google.com/?cid=14056698052148828967&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAMYASAF',
        latitude: 34.5510951919197,
        longitude: 76.15254567978495,
        mainImageUrl: null,
        coverImageUrl: null,
        homepageImageUrl: null,
        totalRooms: 0
    },
    {
        slug: 'zara-guest-house',
        name: 'Zara Guest House',
        propertyType: 'Guest House',
        groupAssociation: 'Rangyul Group of Hotels',
        categoryLabel: 'GUEST HOUSE',
        locationLabel: 'Titi Chumik / Khurba Thang, Kargil',
        locationDescription: 'Quiet residential setting in the Titi Chumik / Khurba Thang area of Kargil, Ladakh with surrounding mountain views.',
        tagline: 'Family-Run Guest House in Titi Chumik / Khurba Thang, Kargil',
        shortDescription: 'Family-run guest house in Titi Chumik / Khurba Thang, Kargil featuring traditional Ladakhi woodwork, modern interior elements, and home-cooked Ladakhi meals.',
        description: 'Part of Rangyul Group of Hotels, Zara Guest House is a family-run stay in Titi Chumik, Khurba Thang, known for clean rooms, mountain views, and warm home-cooked meals.',
        importantInfo: 'Admin Reference: External tariff estimate for standard deluxe rooms is ₹2,800–₹3,125 per night (not a confirmed direct booking rate). Winter availability, heating, and seasonal operations remain unconfirmed.',
        guestFeedback: 'Family-run care noted for clean rooms, bathrooms, and peaceful atmosphere',
        address: 'Titi Chumik / Khurba Thang area, Kargil, Ladakh, India',
        phone: '+91 8899452417',
        internalContactsJson: JSON.stringify([
            { label: 'Internal Contact 1', phone: '+91 60054 81155' },
            { label: 'Internal Contact 2', phone: '+91 94196 13292' },
            { label: 'Internal Contact 3', phone: '+91 60057 26080' }
        ]),
        email: null,
        whatsapp: '918899452417',
        websiteUrl: 'https://rangyulhotels.in/zara-guest-house',
        mapsUrl: 'https://maps.google.com/?cid=18015860388031794451&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAMYASAF',
        directionsUrl: 'https://maps.google.com/?cid=18015860388031794451&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAMYASAF',
        latitude: 34.52498774821754,
        longitude: 76.13461193353072,
        mainImageUrl: null,
        coverImageUrl: null,
        homepageImageUrl: null,
        totalRooms: 0
    }
];

async function seed() {
    console.log('Seeding Rangyul Hotels database...');

    // 1. Pages & Home Content Sections
    const pageMap = {};
    for (const p of PAGES) {
        const page = await prisma.page.upsert({
            where: { slug: p.slug },
            update: { title: p.title, metaDescription: p.metaDescription, canonicalUrl: p.canonicalUrl },
            create: p
        });
        pageMap[p.slug] = page;
    }

    await prisma.contentSection.upsert({
        where: { pageId_sectionKey: { pageId: pageMap['index'].id, sectionKey: 'hero' } },
        update: {
            heading: 'RANGYUL GROUP OF HOTELS',
            subheading: 'WELCOME TO',
            ctaLabel: 'Quick Book',
            ctaUrl: '#properties'
        },
        create: {
            pageId: pageMap['index'].id,
            sectionKey: 'hero',
            heading: 'RANGYUL GROUP OF HOTELS',
            subheading: 'WELCOME TO',
            ctaLabel: 'Quick Book',
            ctaUrl: '#properties',
            sortOrder: 1
        }
    });

    // 2. Hotels (preserve existing uploaded /uploads/ images on re-seed)
    const hotelMap = {};
    for (const h of HOTELS) {
        const existing = await prisma.hotel.findUnique({ where: { slug: h.slug } });
        const safeUpdate = { ...h };
        if (existing?.mainImageUrl?.startsWith('/uploads/')) safeUpdate.mainImageUrl = existing.mainImageUrl;
        if (existing?.coverImageUrl?.startsWith('/uploads/')) safeUpdate.coverImageUrl = existing.coverImageUrl;
        if (existing?.homepageImageUrl?.startsWith('/uploads/')) safeUpdate.homepageImageUrl = existing.homepageImageUrl;
        const hotel = await prisma.hotel.upsert({
            where: { slug: h.slug },
            update: safeUpdate,
            create: h
        });
        hotelMap[h.slug] = hotel;
    }

    // 3. Media Assets for existing static images (mapped to exact property & role)
    const existingImages = [
        // Homepage hero slides
        { filename: 'hero-1.jpg', publicUrl: '/assets/images/hero-1.jpg', altText: 'Rangyul Group of Hotels Himalayan View', hotelSlug: null, role: 'hero' },
        { filename: 'hero-2.jpg', publicUrl: '/assets/images/hero-2.jpg', altText: 'Rangyul Resort Scenic Grounds', hotelSlug: null, role: 'hero' },
        { filename: 'hero-3.jpg', publicUrl: '/assets/images/hero-3.jpg', altText: 'Rangyul Luxury Cottages', hotelSlug: null, role: 'hero' },

        // Hotel Rangyul
        { filename: 'hotel-hero-bg.jpg', publicUrl: '/assets/images/hotel/hero-bg.jpg', altText: 'Hotel Rangyul Exterior', hotelSlug: 'hotel-rangyul', role: 'hero' },
        { filename: 'hotel-premium.jpg', publicUrl: '/assets/images/hotel/hotel-premium.jpg', altText: 'Luxury Hotel Rangyul Lobby', hotelSlug: 'hotel-rangyul', role: 'cover' },
        { filename: 'town-1.jpg', publicUrl: '/assets/images/town-1.jpg', altText: 'Hotel Rangyul Exterior', hotelSlug: 'hotel-rangyul', role: 'homepage_card' },
        { filename: 'town-2.jpg', publicUrl: '/assets/images/town-2.jpg', altText: 'Hotel Rangyul Accommodations', hotelSlug: 'hotel-rangyul', role: 'homepage_card' },
        { filename: 'town-3.jpg', publicUrl: '/assets/images/town-3.jpg', altText: 'Hotel Rangyul Reception', hotelSlug: 'hotel-rangyul', role: 'homepage_card' },
        { filename: 'hotel-room-standard.jpg', publicUrl: '/assets/images/hotel/room-standard.jpg', altText: 'Hotel Rangyul Standard Room', hotelSlug: 'hotel-rangyul', role: 'room' },
        { filename: 'hotel-room-deluxe.jpg', publicUrl: '/assets/images/hotel/room-deluxe.jpg', altText: 'Hotel Rangyul Deluxe Room', hotelSlug: 'hotel-rangyul', role: 'room' },
        { filename: 'hotel-gal-room-1.jpg', publicUrl: '/assets/images/hotel/gallery/room-1.jpg', altText: 'Deluxe Room Interior', hotelSlug: 'hotel-rangyul', role: 'gallery' },
        { filename: 'hotel-gal-dining-1.jpg', publicUrl: '/assets/images/hotel/gallery/dining-1.jpg', altText: 'Restaurant', hotelSlug: 'hotel-rangyul', role: 'gallery' },
        { filename: 'hotel-gal-view-1.jpg', publicUrl: '/assets/images/hotel/gallery/view-1.jpg', altText: 'Mountain View', hotelSlug: 'hotel-rangyul', role: 'gallery' },
        { filename: 'hotel-gal-lobby-1.jpg', publicUrl: '/assets/images/hotel/gallery/lobby-1.jpg', altText: 'Hotel Lobby', hotelSlug: 'hotel-rangyul', role: 'gallery' },

        // Rangyul Resort
        { filename: 'resort-hero.jpg', publicUrl: '/assets/images/resort/resort-hero.jpg', altText: 'Rangyul Resort Exterior', hotelSlug: 'rangyul-resort', role: 'hero' },
        { filename: 'resort-main.jpg', publicUrl: '/assets/images/resort/resort-main.jpg', altText: 'Rangyul Resort Grounds', hotelSlug: 'rangyul-resort', role: 'cover' },
        { filename: 'resort-mountain.jpg', publicUrl: '/assets/images/resort-mountain.jpg', altText: 'Rangyul Resort Mountain View', hotelSlug: 'rangyul-resort', role: 'homepage_card' },
        { filename: 'resort-greenery.jpg', publicUrl: '/assets/images/resort-greenery.jpg', altText: 'Rangyul Resort Gardens', hotelSlug: 'rangyul-resort', role: 'homepage_card' },
        { filename: 'resort-nature.jpg', publicUrl: '/assets/images/resort-nature.jpg', altText: 'Rangyul Resort Scenic Grounds', hotelSlug: 'rangyul-resort', role: 'homepage_card' },
        { filename: 'resort-cottage-standard.jpg', publicUrl: '/assets/images/resort/standard-cottage.jpg', altText: 'Rangyul Resort Standard Cottage', hotelSlug: 'rangyul-resort', role: 'room' },
        { filename: 'resort-cottage-deluxe.jpg', publicUrl: '/assets/images/resort/deluxe-cottage.jpg', altText: 'Rangyul Resort Deluxe Cottage', hotelSlug: 'rangyul-resort', role: 'room' },
        { filename: 'resort-gal-cottage-1.jpg', publicUrl: '/assets/images/resort/gallery/cottage-1.jpg', altText: 'Deluxe Cottage Interior', hotelSlug: 'rangyul-resort', role: 'gallery' },
        { filename: 'resort-gal-dining-1.jpg', publicUrl: '/assets/images/resort/gallery/dining-1.jpg', altText: 'Restaurant', hotelSlug: 'rangyul-resort', role: 'gallery' },
        { filename: 'resort-gal-view-1.jpg', publicUrl: '/assets/images/resort/gallery/view-1.jpg', altText: 'Mountain View', hotelSlug: 'rangyul-resort', role: 'gallery' },
        { filename: 'resort-gal-garden-1.jpg', publicUrl: '/assets/images/resort/gallery/garden-1.jpg', altText: 'Resort Garden', hotelSlug: 'rangyul-resort', role: 'gallery' },

        // Galaxy Hotel
        { filename: 'galaxy-hero-bg.jpg', publicUrl: '/assets/images/galaxy/hero-bg.jpg', altText: 'Galaxy Hotel Exterior', hotelSlug: 'galaxy-hotel', role: 'hero' },
        { filename: 'galaxy-hotel-main.jpg', publicUrl: '/assets/images/galaxy/hotel-main.jpg', altText: 'Galaxy Hotel Front', hotelSlug: 'galaxy-hotel', role: 'cover' },
        { filename: 'galaxy-1.jpg', publicUrl: '/assets/images/galaxy-1.jpg', altText: 'Galaxy Hotel Kargil', hotelSlug: 'galaxy-hotel', role: 'homepage_card' },
        { filename: 'galaxy-2.jpg', publicUrl: '/assets/images/galaxy-2.jpg', altText: 'Galaxy Hotel Rooms', hotelSlug: 'galaxy-hotel', role: 'homepage_card' },
        { filename: 'galaxy-3.jpg', publicUrl: '/assets/images/galaxy-3.jpg', altText: 'Galaxy Hotel View', hotelSlug: 'galaxy-hotel', role: 'homepage_card' },
        { filename: 'galaxy-room-standard.jpg', publicUrl: '/assets/images/galaxy/room-standard.jpg', altText: 'Galaxy Hotel Standard Room', hotelSlug: 'galaxy-hotel', role: 'room' },
        { filename: 'galaxy-room-deluxe.jpg', publicUrl: '/assets/images/galaxy/room-deluxe.jpg', altText: 'Galaxy Hotel Deluxe Room', hotelSlug: 'galaxy-hotel', role: 'room' },
        { filename: 'galaxy-gal-room-1.jpg', publicUrl: '/assets/images/galaxy/gallery/room-1.jpg', altText: 'Deluxe Room Interior', hotelSlug: 'galaxy-hotel', role: 'gallery' },
        { filename: 'galaxy-gal-dining-1.jpg', publicUrl: '/assets/images/galaxy/gallery/dining-1.jpg', altText: 'Restaurant', hotelSlug: 'galaxy-hotel', role: 'gallery' },
        { filename: 'galaxy-gal-view-1.jpg', publicUrl: '/assets/images/galaxy/gallery/view-1.jpg', altText: 'Mountain View', hotelSlug: 'galaxy-hotel', role: 'gallery' },
        { filename: 'galaxy-gal-lobby.jpg', publicUrl: '/assets/images/galaxy/gallery/lobby.jpg', altText: 'Hotel Lobby', hotelSlug: 'galaxy-hotel', role: 'gallery' }
    ];

    const assetMap = {};
    for (const img of existingImages) {
        const hotelId = img.hotelSlug ? hotelMap[img.hotelSlug].id : null;
        const asset = await prisma.mediaAsset.upsert({
            where: { filename: img.filename },
            update: { publicUrl: img.publicUrl, altText: img.altText, hotelId, role: img.role },
            create: {
                hotelId,
                role: img.role,
                filename: img.filename,
                originalName: img.filename,
                mimeType: 'image/jpeg',
                sizeBytes: 0,
                storagePath: `frontend/public${img.publicUrl}`,
                publicUrl: img.publicUrl,
                altText: img.altText
            }
        });
        assetMap[img.filename] = asset;
    }

    // 4. Accommodations (real existing rooms)
    const existingAccCount = await prisma.accommodation.count();
    if (existingAccCount === 0) {
        await prisma.accommodation.createMany({
            data: [
                {
                    hotelId: hotelMap['hotel-rangyul'].id,
                    name: 'Standard Room',
                    categoryTag: 'STANDARD',
                    description: 'Comfortable heated room with essential amenities, crisp linen, and 24/7 hot water.',
                    pricePerNight: '₹3,000',
                    capacity: '2 Guests',
                    bedType: 'Queen / Twin Bed',
                    featuresJson: JSON.stringify(['Room Heater', '24/7 Hot Water', 'High-Speed Wi-Fi', 'Mountain View']),
                    imageAssetId: assetMap['hotel-room-standard.jpg'].id,
                    sortOrder: 1
                },
                {
                    hotelId: hotelMap['hotel-rangyul'].id,
                    name: 'Deluxe Room',
                    categoryTag: 'DELUXE',
                    description: 'Spacious room with premium amenities, private mountain-view balcony, and lounge seating.',
                    pricePerNight: '₹4,500',
                    capacity: '2-3 Guests',
                    bedType: 'King Size Bed',
                    featuresJson: JSON.stringify(['Private Balcony', 'Central Heating', '24/7 Hot Water', 'Room Service']),
                    imageAssetId: assetMap['hotel-room-deluxe.jpg'].id,
                    sortOrder: 2
                },
                {
                    hotelId: hotelMap['rangyul-resort'].id,
                    name: 'Standard Cottage',
                    categoryTag: 'STANDARD',
                    description: 'Cozy hillside cottage surrounded by greenery with peaceful Himalayan views.',
                    pricePerNight: '₹3,500',
                    capacity: '2 Guests',
                    bedType: 'Queen Bed',
                    featuresJson: JSON.stringify(['Garden Access', 'Room Heater', '24/7 Hot Water', 'Organic Dining']),
                    imageAssetId: assetMap['resort-cottage-standard.jpg'].id,
                    sortOrder: 1
                },
                {
                    hotelId: hotelMap['rangyul-resort'].id,
                    name: 'Deluxe Cottage',
                    categoryTag: 'DELUXE',
                    description: 'Spacious luxury cottage with private sit-out and panoramic views of Kargil valley.',
                    pricePerNight: '₹5,000',
                    capacity: '2-3 Guests',
                    bedType: 'King Size Bed',
                    featuresJson: JSON.stringify(['Panoramic Valley View', 'Private Sit-out', 'Heated Interiors', '24/7 Hot Water']),
                    imageAssetId: assetMap['resort-cottage-deluxe.jpg'].id,
                    sortOrder: 2
                },
                {
                    hotelId: hotelMap['galaxy-hotel'].id,
                    name: 'Standard Room',
                    categoryTag: 'STANDARD',
                    description: 'Clean, modern room in central Kargil ideal for transit and highway travelers.',
                    pricePerNight: '₹2,500',
                    capacity: '2 Guests',
                    bedType: 'Double Bed',
                    featuresJson: JSON.stringify(['Central Market Access', 'Hot Water', 'Wi-Fi', '24/7 Front Desk']),
                    imageAssetId: assetMap['galaxy-room-standard.jpg'].id,
                    sortOrder: 1
                },
                {
                    hotelId: hotelMap['galaxy-hotel'].id,
                    name: 'Deluxe Room',
                    categoryTag: 'DELUXE',
                    description: 'Upgraded spacious room with extra comfort, heating, and town views.',
                    pricePerNight: '₹3,500',
                    capacity: '2-3 Guests',
                    bedType: 'King Size Bed',
                    featuresJson: JSON.stringify(['Room Heater', '24/7 Hot Water', 'High-Speed Wi-Fi', 'In-Room Dining']),
                    imageAssetId: assetMap['galaxy-room-deluxe.jpg'].id,
                    sortOrder: 2
                }
            ]
        });
    }

    // 4b. Confirmed room & amenities for Zara Guest House (only confirmed details, no invented prices)
    const zaraHotel = hotelMap['zara-guest-house'];
    if (zaraHotel) {
        const zaraAccCount = await prisma.accommodation.count({ where: { hotelId: zaraHotel.id } });
        if (zaraAccCount === 0) {
            await prisma.accommodation.create({
                data: {
                    hotelId: zaraHotel.id,
                    name: 'Private Double-Bed Room',
                    categoryTag: 'PRIVATE DOUBLE',
                    description: 'Comfortable double-bed room pairing traditional Ladakhi woodwork with modern interiors and an attached washroom.',
                    pricePerNight: null,
                    capacity: null,
                    bedType: 'Double Bed',
                    featuresJson: JSON.stringify(['Attached Washroom', 'Geyser', 'Seating Area']),
                    sortOrder: 1,
                    isPublished: true
                }
            });
        }

        const zaraAmenityCount = await prisma.amenity.count({ where: { hotelId: zaraHotel.id } });
        if (zaraAmenityCount === 0) {
            await prisma.amenity.createMany({
                data: [
                    { hotelId: zaraHotel.id, name: 'Private Double-Bed Rooms', iconClass: 'fas fa-bed', description: 'Private double-bed accommodation with seating area', category: 'accommodation', sortOrder: 1 },
                    { hotelId: zaraHotel.id, name: 'Attached Washrooms with Geyser', iconClass: 'fas fa-bath', description: 'Private attached washroom fitted with geyser', category: 'accommodation', sortOrder: 2 },
                    { hotelId: zaraHotel.id, name: 'Traditional Ladakhi Woodwork', iconClass: 'fas fa-home', description: 'Ladakhi woodwork blended with modern interior touches', category: 'accommodation', sortOrder: 3 },
                    { hotelId: zaraHotel.id, name: 'Free Wi-Fi', iconClass: 'fas fa-wifi', description: 'Complimentary Wi-Fi access for guests', category: 'connectivity', sortOrder: 4 },
                    { hotelId: zaraHotel.id, name: 'Free Private Parking', iconClass: 'fas fa-parking', description: 'Complimentary private parking on site', category: 'facilities', sortOrder: 5 },
                    { hotelId: zaraHotel.id, name: 'Shared Balcony with Hill Views', iconClass: 'fas fa-mountain', description: 'Shared balcony overlooking the surrounding hills', category: 'views', sortOrder: 6 },
                    { hotelId: zaraHotel.id, name: 'Home-Cooked Ladakhi Cuisine', iconClass: 'fas fa-utensils', description: 'Home-cooked meals and authentic local Ladakhi cuisine', category: 'dining', sortOrder: 7 },
                    { hotelId: zaraHotel.id, name: 'Continental, Asian & Vegetarian Breakfast', iconClass: 'fas fa-coffee', description: 'Daily breakfast options tailored to guest preferences', category: 'dining', sortOrder: 8 }
                ]
            });
        }
    }

    // 5. Amenities
    const existingAmenityCount = await prisma.amenity.count();
    if (existingAmenityCount === 0) {
        await prisma.amenity.createMany({
            data: [
                { name: '24/7 Hot Water', iconClass: 'fas fa-hot-tub', description: 'Continuous hot water supply across all properties', category: 'comfort', sortOrder: 1 },
                { name: 'Heated Rooms', iconClass: 'fas fa-temperature-high', description: 'Warm, insulated rooms for crisp Himalayan nights', category: 'comfort', sortOrder: 2 },
                { name: 'Multi-Cuisine Dining', iconClass: 'fas fa-utensils', description: 'Authentic Ladakhi, Indian, and Continental cuisine', category: 'dining', sortOrder: 3 },
                { name: 'Secure Private Parking', iconClass: 'fas fa-parking', description: 'Dedicated parking for cars, SUVs, and touring bikes', category: 'facilities', sortOrder: 4 },
                { name: 'High-Speed Wi-Fi', iconClass: 'fas fa-wifi', description: 'Reliable connectivity across rooms and lounges', category: 'connectivity', sortOrder: 5 }
            ]
        });
    }

    // 5b. Initial Homepage Hero Slides in Gallery
    const heroSlideCount = await prisma.galleryImage.count({ where: { category: 'homepage_hero' } });
    if (heroSlideCount === 0) {
        await prisma.galleryImage.createMany({
            data: [
                { mediaAssetId: assetMap['hero-1.jpg'].id, title: 'Hero Slide 1', category: 'homepage_hero', sortOrder: 1, isPublished: true },
                { mediaAssetId: assetMap['hero-2.jpg'].id, title: 'Hero Slide 2', category: 'homepage_hero', sortOrder: 2, isPublished: true },
                { mediaAssetId: assetMap['hero-3.jpg'].id, title: 'Hero Slide 3', category: 'homepage_hero', sortOrder: 3, isPublished: true }
            ]
        });
    }

    // 5c. Seed existing Property Hero & Property Gallery photos per property
    const propertyMediaSeeds = [
        { hotelSlug: 'hotel-rangyul', filename: 'hotel-hero-bg.jpg', title: 'Hotel Rangyul Hero', category: 'property_hero', sortOrder: 1 },
        { hotelSlug: 'hotel-rangyul', filename: 'hotel-gal-room-1.jpg', title: 'Deluxe Room Interior', category: 'rooms', sortOrder: 1 },
        { hotelSlug: 'hotel-rangyul', filename: 'hotel-gal-dining-1.jpg', title: 'Restaurant', category: 'dining', sortOrder: 2 },
        { hotelSlug: 'hotel-rangyul', filename: 'hotel-gal-view-1.jpg', title: 'Mountain View', category: 'views', sortOrder: 3 },
        { hotelSlug: 'hotel-rangyul', filename: 'hotel-gal-lobby-1.jpg', title: 'Hotel Lobby', category: 'lobby', sortOrder: 4 },

        { hotelSlug: 'rangyul-resort', filename: 'resort-hero.jpg', title: 'Rangyul Resort Hero', category: 'property_hero', sortOrder: 1 },
        { hotelSlug: 'rangyul-resort', filename: 'resort-gal-cottage-1.jpg', title: 'Deluxe Cottage Interior', category: 'rooms', sortOrder: 1 },
        { hotelSlug: 'rangyul-resort', filename: 'resort-gal-dining-1.jpg', title: 'Restaurant', category: 'dining', sortOrder: 2 },
        { hotelSlug: 'rangyul-resort', filename: 'resort-gal-view-1.jpg', title: 'Mountain View', category: 'views', sortOrder: 3 },
        { hotelSlug: 'rangyul-resort', filename: 'resort-gal-garden-1.jpg', title: 'Resort Garden', category: 'garden', sortOrder: 4 },

        { hotelSlug: 'galaxy-hotel', filename: 'galaxy-hero-bg.jpg', title: 'Galaxy Hotel Hero', category: 'property_hero', sortOrder: 1 },
        { hotelSlug: 'galaxy-hotel', filename: 'galaxy-gal-room-1.jpg', title: 'Deluxe Room Interior', category: 'rooms', sortOrder: 1 },
        { hotelSlug: 'galaxy-hotel', filename: 'galaxy-gal-dining-1.jpg', title: 'Restaurant', category: 'dining', sortOrder: 2 },
        { hotelSlug: 'galaxy-hotel', filename: 'galaxy-gal-view-1.jpg', title: 'Mountain View', category: 'views', sortOrder: 3 },
        { hotelSlug: 'galaxy-hotel', filename: 'galaxy-gal-lobby.jpg', title: 'Hotel Lobby', category: 'lobby', sortOrder: 4 }
    ];

    for (const item of propertyMediaSeeds) {
        const hotelId = hotelMap[item.hotelSlug].id;
        const assetId = assetMap[item.filename].id;
        const exists = await prisma.galleryImage.findFirst({
            where: { hotelId, mediaAssetId: assetId, category: item.category }
        });
        if (!exists) {
            await prisma.galleryImage.create({
                data: {
                    hotelId,
                    mediaAssetId: assetId,
                    title: item.title,
                    category: item.category,
                    sortOrder: item.sortOrder,
                    isPublished: true
                }
            });
        }
    }

    // 5d. Homepage Card Slideshow (3-4 rotating photos per property; never overwrite existing card slides)
    const defaultCardSlidesSeeds = {
        'hotel-rangyul': [
            { filename: 'town-1.jpg', title: 'Card Slide 1' },
            { filename: 'town-2.jpg', title: 'Card Slide 2' },
            { filename: 'town-3.jpg', title: 'Card Slide 3' }
        ],
        'rangyul-resort': [
            { filename: 'resort-mountain.jpg', title: 'Card Slide 1' },
            { filename: 'resort-greenery.jpg', title: 'Card Slide 2' },
            { filename: 'resort-nature.jpg', title: 'Card Slide 3' }
        ],
        'galaxy-hotel': [
            { filename: 'galaxy-1.jpg', title: 'Card Slide 1' },
            { filename: 'galaxy-2.jpg', title: 'Card Slide 2' },
            { filename: 'galaxy-3.jpg', title: 'Card Slide 3' }
        ]
    };

    for (const hotel of Object.values(hotelMap)) {
        const existingCardCount = await prisma.galleryImage.count({
            where: { hotelId: hotel.id, category: 'homepage_card' }
        });
        if (existingCardCount > 0) continue;

        const defaults = defaultCardSlidesSeeds[hotel.slug];
        if (defaults) {
            for (let i = 0; i < defaults.length; i++) {
                const asset = assetMap[defaults[i].filename];
                if (!asset) continue;
                await prisma.galleryImage.create({
                    data: {
                        hotelId: hotel.id,
                        mediaAssetId: asset.id,
                        title: defaults[i].title,
                        category: 'homepage_card',
                        sortOrder: i + 1,
                        isPublished: true
                    }
                });
            }
            continue;
        }

        // For newly added / uploaded properties (e.g. Sky Line & Zara), backfill from existing homepage_card assets
        const uploadedCardAssets = await prisma.mediaAsset.findMany({
            where: { hotelId: hotel.id, role: 'homepage_card' },
            orderBy: { createdAt: 'asc' }
        });
        if (uploadedCardAssets.length > 0) {
            const ordered = [...uploadedCardAssets].sort((a, b) => {
                if (a.publicUrl === hotel.homepageImageUrl) return -1;
                if (b.publicUrl === hotel.homepageImageUrl) return 1;
                return 0;
            });
            for (let i = 0; i < ordered.length; i++) {
                await prisma.galleryImage.create({
                    data: {
                        hotelId: hotel.id,
                        mediaAssetId: ordered[i].id,
                        title: `Card Slide ${i + 1}`,
                        category: 'homepage_card',
                        sortOrder: i + 1,
                        isPublished: true
                    }
                });
            }
        }
    }

    // 6. Announcements / Special Offers (real offers from index.html)
    const existingAnnCount = await prisma.announcement.count();
    if (existingAnnCount === 0) {
        await prisma.announcement.createMany({
            data: [
                {
                    title: 'Direct Booking Advantage',
                    badgeText: 'DIRECT RATE',
                    description: 'Best guaranteed direct rates when booking via phone or WhatsApp with Rangyul Group of Hotels.',
                    offerValue: 'Best Direct Rates',
                    offerCondition: 'No intermediary fees',
                    ctaLabel: 'Book Direct',
                    ctaUrl: '/contact',
                    isPublished: true
                },
                {
                    title: 'Group Travel Deal',
                    badgeText: 'GROUP OFFER',
                    description: 'Special group packages for Ladakh road-trip convoys, families, and tour groups.',
                    offerValue: '1 Room Free',
                    offerCondition: 'on 10+ rooms booking',
                    ctaLabel: 'Inquire Now',
                    ctaUrl: '/contact',
                    isPublished: true
                }
            ]
        });
    }

    // 7. Navigation Items
    const existingNavCount = await prisma.navigationItem.count();
    if (existingNavCount === 0) {
        await prisma.navigationItem.createMany({
            data: [
                { location: 'header', label: 'Home', url: '/', sortOrder: 1 },
                { location: 'header', label: 'Hotel Rangyul', url: '/hotel-rangyul', sortOrder: 2 },
                { location: 'header', label: 'Rangyul Resort', url: '/rangyul-resort', sortOrder: 3 },
                { location: 'header', label: 'Galaxy Hotel', url: '/galaxy-hotel', sortOrder: 4 },
                { location: 'header', label: 'Compare Properties', url: '/property-comparison', sortOrder: 5 },
                { location: 'header', label: 'Contact', url: '/contact', sortOrder: 6 },
                { location: 'footer', label: 'Travel Guides', url: '/guide-staying-in-kargil', sortOrder: 1 },
                { location: 'footer', label: 'Travel FAQs', url: '/kargil-travel-faq', sortOrder: 2 },
                { location: 'footer', label: 'Privacy Policy', url: '/privacy-policy', sortOrder: 3 },
                { location: 'footer', label: 'Terms & Conditions', url: '/terms-conditions', sortOrder: 4 }
            ]
        });
    }

    // 8. Site Settings
    const settings = [
        { key: 'site_name', value: 'Rangyul Group of Hotels', group: 'general' },
        { key: 'contact_phone', value: '+91 88994 52417', group: 'contact' },
        { key: 'contact_secondary_phone', value: '', group: 'contact' },
        { key: 'contact_whatsapp', value: '918899452417', group: 'contact' },
        { key: 'contact_email', value: 'rangyulgroupofhotels@gmail.com', group: 'contact' },
        { key: 'contact_address', value: 'Srinagar – Ladakh Road, Baroo, Kargil, Ladakh 194103', group: 'contact' },
        { key: 'maps_url', value: 'https://maps.google.com/?cid=16686757320064643956&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAMYASAF', group: 'contact' },
        { key: 'directions_url', value: 'https://maps.google.com/?cid=16686757320064643956&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAMYASAF', group: 'contact' },
        { key: 'social_instagram', value: 'https://instagram.com/rangyulhotels', group: 'social' },
        { key: 'social_facebook', value: 'https://www.facebook.com/profile.php?id=100063778661678', group: 'social' },
        { key: 'footer_tagline', value: 'Premier Himalayan hospitality across Baroo, Khurba Thang, and Central Kargil.', group: 'footer' }
    ];
    for (const s of settings) {
        await prisma.siteSetting.upsert({
            where: { key: s.key },
            update: { value: s.value, group: s.group },
            create: s
        });
    }

    console.log('Seed completed successfully.');
}

const { seedTourism } = require('./seedTourism');

seed()
    .then(() => seedTourism())
    .catch((err) => {
        console.error('Seed failed:', err);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
