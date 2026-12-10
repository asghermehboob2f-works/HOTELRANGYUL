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
        tagline: 'Flagship Himalayan Luxury in Baroo, Kargil',
        description: 'Flagship luxury hotel in Baroo, Kargil, offering 25+ premium heated rooms, multi-cuisine dining, mountain-view balconies, and secure private parking.',
        address: 'Srinagar – Ladakh Road, Baroo, Kargil, Ladakh 194103',
        phone: '+91 88994 52417',
        email: 'rangyulgroupofhotels@gmail.com',
        whatsapp: '918899452417',
        latitude: 34.5539,
        longitude: 76.1349,
        totalRooms: 25
    },
    {
        slug: 'rangyul-resort',
        name: 'Rangyul Resort',
        tagline: 'Scenic Nature Retreat in Khurba Thang, Kargil',
        description: 'Scenic Himalayan resort in Khurba Thang, Kargil featuring private hillside cottages, lush gardens, organic dining, and tranquil mountain panoramas.',
        address: 'Khurba Thang, Kargil, Ladakh 194103',
        phone: '+91 88994 52417',
        email: 'rangyulgroupofhotels@gmail.com',
        whatsapp: '918899452417',
        latitude: 34.5602,
        longitude: 76.1415,
        totalRooms: 18
    },
    {
        slug: 'galaxy-hotel',
        name: 'Galaxy Hotel',
        tagline: 'Modern Comfort in Central Kargil',
        description: 'Well-appointed central market hotel in Kargil Town Center, ideal for transit travelers, road-trippers, and business guests seeking convenience and comfort.',
        address: 'Main Market, Town Center, Kargil, Ladakh 194103',
        phone: '+91 88994 52417',
        email: 'rangyulgroupofhotels@gmail.com',
        whatsapp: '918899452417',
        latitude: 34.5553,
        longitude: 76.1322,
        totalRooms: 20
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
        update: {},
        create: {
            pageId: pageMap['index'].id,
            sectionKey: 'hero',
            heading: 'RANGYUL GROUP OF HOTELS',
            subheading: 'Experience Himalayan Hospitality Across Three Premier Properties in Kargil, Ladakh',
            ctaLabel: 'Explore Properties',
            ctaUrl: '#properties',
            sortOrder: 1
        }
    });

    // 2. Hotels
    const hotelMap = {};
    for (const h of HOTELS) {
        const hotel = await prisma.hotel.upsert({
            where: { slug: h.slug },
            update: h,
            create: h
        });
        hotelMap[h.slug] = hotel;
    }

    // 3. Media Assets for existing static images
    const existingImages = [
        { filename: 'hotel-room-standard.jpg', publicUrl: '/assets/images/hotel/room-standard.jpg', altText: 'Hotel Rangyul Standard Room' },
        { filename: 'hotel-room-deluxe.jpg', publicUrl: '/assets/images/hotel/room-deluxe.jpg', altText: 'Hotel Rangyul Deluxe Room' },
        { filename: 'resort-cottage-standard.jpg', publicUrl: '/assets/images/resort/standard-cottage.jpg', altText: 'Rangyul Resort Standard Cottage' },
        { filename: 'resort-cottage-deluxe.jpg', publicUrl: '/assets/images/resort/deluxe-cottage.jpg', altText: 'Rangyul Resort Deluxe Cottage' },
        { filename: 'galaxy-room-standard.jpg', publicUrl: '/assets/images/galaxy/room-standard.jpg', altText: 'Galaxy Hotel Standard Room' },
        { filename: 'galaxy-room-deluxe.jpg', publicUrl: '/assets/images/galaxy/room-deluxe.jpg', altText: 'Galaxy Hotel Deluxe Room' }
    ];

    const assetMap = {};
    for (const img of existingImages) {
        const asset = await prisma.mediaAsset.upsert({
            where: { filename: img.filename },
            update: { publicUrl: img.publicUrl, altText: img.altText },
            create: {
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
        { key: 'contact_whatsapp', value: '918899452417', group: 'contact' },
        { key: 'contact_email', value: 'rangyulgroupofhotels@gmail.com', group: 'contact' },
        { key: 'contact_address', value: 'Srinagar – Ladakh Road, Baroo, Kargil, Ladakh 194103', group: 'contact' },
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

seed()
    .catch((err) => {
        console.error('Seed failed:', err);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
