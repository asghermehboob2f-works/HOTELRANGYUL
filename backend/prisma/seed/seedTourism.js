const prisma = require('../../src/config/prisma');

const NEW_PAGES = [
    {
        slug: 'explore-kargil',
        title: 'Explore Kargil — Top Tourist Places & Destinations in Kargil, Ladakh',
        metaDescription: 'Discover the best places to visit in Kargil, Ladakh: Suru Valley, LOC Hunderman, Drass War Memorial, Mulbekh Chamba, Apricot Blossom villages, and Zanskar routes.',
        canonicalUrl: 'https://rangyulhotels.in/explore-kargil'
    },
    {
        slug: 'kargil-to-zanskar',
        title: 'Kargil to Zanskar (Padum) Complete Travel Guide | Route, Distance & Stay',
        metaDescription: 'Plan your Kargil to Zanskar road trip to Padum: 235 km route via Sankoo, Panikhar, Parkachik, Rangdum, Pensi La & Drang-Drung Glacier, road conditions, taxis & stays.',
        canonicalUrl: 'https://rangyulhotels.in/kargil-to-zanskar'
    },
    {
        slug: 'taxi-services-kargil',
        title: 'Taxi Services & Sightseeing Fares in Kargil | Rangyul Group of Hotels',
        metaDescription: 'Explore local taxi services, vehicle options, sightseeing routes, and approximate fares in Kargil for Suru Valley, Zanskar, Drass, Hunderman, Leh, and Srinagar.',
        canonicalUrl: 'https://rangyulhotels.in/taxi-services-kargil'
    },
    {
        slug: 'apricot-blossom-kargil',
        title: 'Apricot Blossom in Kargil — Best Time, Villages & Itinerary | Rangyul Hotels',
        metaDescription: 'Experience spring Apricot Blossom in Kargil across Hardass, Garkone, Darchiks, and Batalik. Best season, photography spots, village culture & hotel stays.',
        canonicalUrl: 'https://rangyulhotels.in/apricot-blossom-kargil'
    },
    {
        slug: 'autumn-in-kargil',
        title: 'Autumn in Kargil & Suru Valley — Golden Landscapes & Travel Guide',
        metaDescription: 'Visit Kargil in autumn (late September to October) for golden poplar valleys, crisp Himalayan views, photography spots, and peaceful stays with Rangyul Hotels.',
        canonicalUrl: 'https://rangyulhotels.in/autumn-in-kargil'
    },
    {
        slug: 'hunderman-loc-village',
        title: 'LOC Hunderman Village & Museum of Memories | Kargil Heritage Tourism',
        metaDescription: 'Visit Hunderman Village near the Line of Control in Kargil. Explore its Museum of Memories, traditional Balti heritage houses, history, route, and visitor guidelines.',
        canonicalUrl: 'https://rangyulhotels.in/hunderman-loc-village'
    },
    {
        slug: 'b2b-partnership',
        title: 'B2B & Travel Trade Partnership | Rangyul Group of Hotels Kargil',
        metaDescription: 'Partner with Rangyul Group of Hotels in Kargil for group tours, FIT bookings, B2B meal plans (EP/CP/MAP/AP), 5 properties, and dedicated travel agent support.',
        canonicalUrl: 'https://rangyulhotels.in/b2b-partnership'
    },
    {
        slug: 'blog',
        title: 'Kargil Travel Blog, Road Conditions & Seasonal Updates | Rangyul Hotels',
        metaDescription: 'Latest Kargil travel guides, Zoji La and Pensi La road updates, apricot blossom bloom dates, autumn itineraries, and local culture stories from Rangyul Hotels.',
        canonicalUrl: 'https://rangyulhotels.in/blog'
    }
];

const DESTINATIONS = [
    {
        slug: 'kargil-war-memorial-drass',
        name: 'Kargil War Memorial, Drass (Tololing)',
        category: 'historical',
        summary: 'Tribute to the Indian Armed Forces at the foothills of Tololing Hill in Drass, honoring the heroes of the 1999 Kargil Conflict.',
        description: 'Situated about 5 km from Drass town along the Srinagar–Leh National Highway (NH-1), the Kargil War Memorial is one of the most moving historical landmarks in Ladakh. Built in pink sandstone against the dramatic backdrop of Tololing, Tiger Hill, and Point 4875, the memorial features the Amar Jawan Jyoti, the Vijaypath flag, the Wall of Remembrance inscribed with the names of fallen soldiers, and the Manoj Pandey War Gallery displaying battle maps, photographs, and captured artifacts.',
        howToReach: 'Located directly on NH-1 between Sonamarg (Zoji La) and Kargil town. Easily reachable by private taxi or shared cab from Kargil town in approximately 1.5 hours.',
        distanceFromKargil: '56 km west of Kargil',
        travelTime: '1.5 hours by road',
        timeRequired: '1.5 to 2 hours',
        bestTimeToVisit: 'May to October',
        altitude: '3,280 m (10,760 ft)',
        tips: 'Carry a valid photo ID, dress warmly as Drass is one of the coldest inhabited places in the world, and attend the evening Beating Retreat / documentary screening when available.',
        heroImageUrl: '/assets/images/hero-1.jpg',
        featured: true,
        sortOrder: 1
    },
    {
        slug: 'loc-hunderman-village',
        name: 'LOC Hunderman Village & Museum of Memories',
        category: 'heritage',
        summary: 'A historic border village overlooking the Line of Control with traditional Balti stone-and-mud homes and the famous Museum of Memories.',
        description: 'Perched on a dramatic hillside just 10–12 km north of Kargil town, Hunderman is a living heritage village with an extraordinary history shaped by the 1947 and 1971 conflicts. Today visitors can explore the abandoned old stone-and-timber settlement, walk through the Museum of Memories curated by Ilyas Ansari containing heirloom utensils, letters, coins, and war-era artifacts, and enjoy panoramic views toward the northern ridges.',
        howToReach: 'Drive uphill from Kargil town via Baroo / Poyen road along a steep paved mountain road. Only local taxis or experienced hill drivers are recommended.',
        distanceFromKargil: '11 km north of Kargil',
        travelTime: '25–30 minutes',
        timeRequired: '2 to 3 hours',
        bestTimeToVisit: 'April to October',
        altitude: '2,950 m (9,680 ft)',
        tips: 'Stay strictly within designated public village areas and viewpoints. Do not cross barriers or enter restricted forward zones, and always respect military photography signage.',
        heroImageUrl: '/assets/images/town-1.jpg',
        featured: true,
        sortOrder: 2
    },
    {
        slug: 'suru-valley-sankoo',
        name: 'Suru Valley & Sankoo',
        category: 'attraction',
        summary: 'Lush emerald valley watered by the Suru River, dotted with willow groves, terraced barley fields, and dramatic snow peaks.',
        description: 'Stretching southward from Kargil town toward Pensi La, Suru Valley is one of Ladakh’s greenest and most photogenic regions. Unlike the arid moonscapes of central Ladakh, Suru is lush with poplar and willow plantations, apricot orchards, and alpine pastures. Sankoo (42 km from Kargil) serves as the cultural and agricultural heart of the lower valley, featuring the Kartse Khar rock-carved Maitreya Buddha nearby.',
        howToReach: 'Drive south from Kargil town on the Kargil–Padum road via Minji and Trespone. Good tarmac up to Sankoo and Panikhar.',
        distanceFromKargil: '42 km to Sankoo',
        travelTime: '1 to 1.5 hours',
        timeRequired: 'Half day to 2 days',
        bestTimeToVisit: 'May to October (Autumn colours in late Sep–Oct)',
        altitude: '2,800 – 3,200 m',
        tips: 'Ideal as a relaxing day trip from Hotel Rangyul or Rangyul Resort, or as the first leg of a multi-day Zanskar journey.',
        heroImageUrl: '/assets/images/resort-mountain.jpg',
        featured: true,
        sortOrder: 3
    },
    {
        slug: 'parkachik-glacier-nun-kun',
        name: 'Parkachik Glacier & Nun-Kun Massif',
        category: 'viewpoint',
        summary: 'Towering ice wall cascading down the flanks of the 7,135 m Nun-Kun twin Himalayan peaks right beside the Suru River.',
        description: 'Beyond Panikhar, the Suru Valley opens into an amphitheater dominated by Mount Nun (7,135 m) and Mount Kun (7,077 m). At Parkachik, a massive hanging glacier descends almost to the river valley floor, offering breathtaking close-up views of crevasses and seracs directly from the highway and suspension bridge.',
        howToReach: 'Continue past Sankoo and Panikhar along the Kargil–Padum road. Road conditions vary from paved stretches to gravel mountain tracks.',
        distanceFromKargil: '90 km south of Kargil',
        travelTime: '3 to 3.5 hours',
        timeRequired: '2 to 3 hours on site (full-day trip from Kargil)',
        bestTimeToVisit: 'June to October',
        altitude: '3,600 m (11,810 ft)',
        tips: 'Start early from Kargil by 7:00 AM if doing a same-day return. Carry windproof layers even in summer.',
        heroImageUrl: '/assets/images/resort-nature.jpg',
        featured: true,
        sortOrder: 4
    },
    {
        slug: 'rangdum-monastery-valley',
        name: 'Rangdum Monastery & High-Altitude Plateau',
        category: 'monastery',
        summary: '18th-century Gelugpa Tibetan Buddhist monastery perched atop a sugarloaf hill in an isolated high-altitude plateau.',
        description: 'Sitting halfway between Kargil and Padum at 3,657 meters, Rangdum marks the cultural transition from Suru Valley to Zanskar. The fortified 18th-century Rangdum Gompa sits dramatically on an isolated hillock surrounded by sweeping meadows, grazing yaks, and snow-rimmed ridges.',
        howToReach: 'Located on the Kargil–Padum highway beyond Parkachik. Requires an SUV or high-clearance vehicle.',
        distanceFromKargil: '130 km from Kargil',
        travelTime: '4.5 to 5.5 hours',
        timeRequired: '1.5 to 2 hours (often an overnight halt)',
        bestTimeToVisit: 'June to September',
        altitude: '3,657 m (12,000 ft)',
        tips: 'Mobile network is limited beyond Panikhar. Carry cash, warm clothing, and spare water.',
        heroImageUrl: '/assets/images/hero-2.jpg',
        featured: false,
        sortOrder: 5
    },
    {
        slug: 'drang-drung-glacier-pensi-la',
        name: 'Drang-Drung Glacier & Pensi La Pass',
        category: 'adventure',
        summary: 'One of the largest accessible glaciers in Ladakh, seen in sweeping panorama from Pensi La Pass (4,400 m) en route to Padum.',
        description: 'Just past Pensi La (the 4,400 m gateway to Zanskar), the road reveals the colossal S-shaped river of ice known as Drang-Drung Glacier — the source of the Stod (Doda) River. Stretching over 20 km in length, its moraines, icefalls, and twin Statso-Langtso glacial lakes below the pass make it one of the finest natural spectacles in the Indian Himalayas.',
        howToReach: 'Drive via Suru Valley, Parkachik, and Rangdum across Pensi La Pass toward Zanskar.',
        distanceFromKargil: '165 km from Kargil',
        travelTime: '6 to 7 hours',
        timeRequired: '1 to 2 hours at viewpoint',
        bestTimeToVisit: 'Late June to September (pass closed in winter)',
        altitude: '4,400 m (14,436 ft)',
        tips: 'Acclimatize in Kargil for at least one night before crossing Pensi La. Watch for altitude headache and stay hydrated.',
        heroImageUrl: '/assets/images/hero-3.jpg',
        featured: true,
        sortOrder: 6
    },
    {
        slug: 'mulbekh-chamba-statue',
        name: 'Mulbekh Chamba (Maitreya Buddha)',
        category: 'monastery',
        summary: 'Ancient 9-meter rock-cut Maitreya Buddha sculpture carved directly into a limestone cliffside along the Kargil–Leh highway.',
        description: 'Located 40 km east of Kargil on NH-1, Mulbekh marks the entry into Buddhist Ladakh. The colossal 9-meter Maitreya Buddha relief—believed to date back to the Kushan period (around 8th century)—is carved into a towering vertical rock face, with a small monastery shrine built into its base.',
        howToReach: 'Located right on NH-1 between Kargil and Lamayuru / Leh.',
        distanceFromKargil: '40 km east of Kargil',
        travelTime: '1 hour',
        timeRequired: '45 minutes to 1 hour',
        bestTimeToVisit: 'April to November',
        altitude: '3,304 m (10,840 ft)',
        tips: 'Great stopover on a half-day excursion from Kargil or while travelling between Kargil and Leh.',
        heroImageUrl: '/assets/images/resort-greenery.jpg',
        featured: false,
        sortOrder: 7
    },
    {
        slug: 'hardass-apricot-village',
        name: 'Hardass Apricot Village',
        category: 'seasonal',
        summary: 'Famous apricot-growing village just outside Kargil town that turns into a sea of pink-and-white blossoms every spring.',
        description: 'Set along the lower Suru / Indus tributary belt near Kargil, Hardass is celebrated across Ladakh for its organic Halman and Raktsey Karpo apricots. Every spring (late March to mid-April), the terraced orchards burst into fragrant pink and white blooms, celebrated with cultural gatherings and village walks.',
        howToReach: '15–20 minutes north-east of Kargil town along the Batalik road.',
        distanceFromKargil: '10 km from Kargil',
        travelTime: '20 minutes',
        timeRequired: '2 to 3 hours',
        bestTimeToVisit: 'Late March – Mid April (Blossom) & July – August (Harvest)',
        altitude: '2,720 m',
        tips: 'Morning light between 7:30 AM and 10:00 AM is best for apricot blossom photography.',
        heroImageUrl: '/assets/images/resort/gallery/garden-1.jpg',
        featured: false,
        sortOrder: 8
    },
    {
        slug: 'aryan-valley-darchiks-garkone',
        name: 'Aryan Valley (Darchiks & Garkone)',
        category: 'village',
        summary: 'Lush river-gorge villages of the Brokpa community, famed for floral headgear, traditional festivals, and early spring blossoms.',
        description: 'Located along the Indus River canyon northeast of Kargil toward Batalik, Darchiks and Garkone are home to the Brokpa (Dard) community who preserve ancient traditions, distinctive woollen attire, juniper-and-flower headdresses, and terraced apricot orchards. Because of the lower altitude, blossoms arrive slightly earlier here than in central Ladakh.',
        howToReach: 'Drive along the Kargil–Batalik–Dah road. Indian nationals do not normally need special permits for Batalik/Darchiks, though ID checks occur at checkpoints.',
        distanceFromKargil: '60–75 km from Kargil',
        travelTime: '2 to 2.5 hours',
        timeRequired: 'Half day to full day',
        bestTimeToVisit: 'March–April (Apricot Blossom) & September–October (Autumn)',
        altitude: '2,650 m',
        tips: 'Ask permission before photographing villagers up close, and carry original government photo ID for highway checkpoints.',
        heroImageUrl: '/assets/images/resort-main.jpg',
        featured: false,
        sortOrder: 9
    },
    {
        slug: 'munshi-aziz-bhat-museum',
        name: 'Munshi Aziz Bhat Museum of Central Asian & Kargil Trade',
        category: 'historical',
        summary: 'Private heritage museum in Kargil town preserving Silk Route trade artifacts, manuscripts, textiles, and old Balti-Ladakhi crafts.',
        description: 'Housed in Kargil town, the Munshi Aziz Bhat Museum showcases rare Silk Route trade goods carried over the Karakoram and Zoji La passes—including antique turquoise jewelry, samovars, Persian manuscripts, woven carpets, and everyday objects of 19th-century Kargil.',
        howToReach: 'Located inside Kargil town, just 5–10 minutes from Hotel Rangyul and Galaxy Hotel.',
        distanceFromKargil: '2 km (Kargil town)',
        travelTime: '10 minutes',
        timeRequired: '1 to 1.5 hours',
        bestTimeToVisit: 'April to November',
        altitude: '2,676 m',
        tips: 'Check local opening hours with our hotel front desk before visiting.',
        heroImageUrl: '/assets/images/hotel/gallery/lobby-1.jpg',
        featured: false,
        sortOrder: 10
    },
    {
        slug: 'padum-zanskar-valley',
        name: 'Padum & Zanskar Valley',
        category: 'adventure',
        summary: 'Remote high-Himalayan valley of ancient monasteries like Karsha, Phugtal, Stongdey, and dramatic river canyons.',
        description: 'Padum is the administrative center of Zanskar, surrounded by soaring peaks, braided river plains, and centuries-old monasteries including Karsha Gompa, Stongdey Monastery, Bardan, and the cliff-hanging Phugtal Monastery. Whether arriving via Suru Valley and Pensi La or the newer Shinku La / Nimmu-Padum-Darcha corridors, Zanskar rewards slow, unhurried exploration.',
        howToReach: '235 km from Kargil via Sankoo, Panikhar, Parkachik, Rangdum, and Pensi La Pass.',
        distanceFromKargil: '235 km from Kargil',
        travelTime: '8 to 10 hours',
        timeRequired: '3 to 5 days',
        bestTimeToVisit: 'June to September',
        altitude: '3,669 m (12,037 ft)',
        tips: 'Break the journey in Kargil at Rangyul Group of Hotels on both the inbound and outbound leg to rest well and acclimatize comfortably.',
        heroImageUrl: '/assets/images/galaxy-1.jpg',
        featured: true,
        sortOrder: 11
    }
];

const BLOG_CATEGORIES = [
    { slug: 'travel-guides', name: 'Travel Guides', sortOrder: 1, description: 'Comprehensive guides for planning your Kargil and Ladakh holiday.' },
    { slug: 'where-to-stay', name: 'Where to Stay in Kargil', sortOrder: 2, description: 'Insights on hotels, resorts, and guesthouses across Kargil.' },
    { slug: 'how-to-reach', name: 'How to Reach Kargil', sortOrder: 3, description: 'Routes from Srinagar, Leh, and Manali by road and air.' },
    { slug: 'suru-valley', name: 'Suru Valley Travel Guide', sortOrder: 4, description: 'Sankoo, Panikhar, Parkachik, and Rangdum travel tips.' },
    { slug: 'zanskar-guide', name: 'Zanskar Travel Guide', sortOrder: 5, description: 'Kargil to Padum road trip advice, passes, and monasteries.' },
    { slug: 'road-updates', name: 'Road Conditions and Travel Updates', sortOrder: 6, description: 'Latest highway status for Zoji La, NH-1, and Pensi La.' },
    { slug: 'weather-updates', name: 'Weather and Seasonal Updates', sortOrder: 7, description: 'Temperature, snowfall, and packing advice across Kargil seasons.' },
    { slug: 'apricot-blossom', name: 'Apricot Blossom Updates', sortOrder: 8, description: 'Bloom dates and orchard guides for Hardass, Batalik & Garkone.' },
    { slug: 'autumn-updates', name: 'Autumn Travel Updates', sortOrder: 9, description: 'Golden foliage updates across Kargil and Suru Valley.' },
    { slug: 'local-culture', name: 'Local Culture and Festivals', sortOrder: 10, description: 'Ladakhi and Balti heritage, cuisine, and seasonal festivals.' },
    { slug: 'travel-itineraries', name: 'Suggested Travel Itineraries', sortOrder: 11, description: 'Day-by-day plans for 2 to 7 days in Kargil and Zanskar.' }
];

const BLOG_POSTS = [
    {
        slug: 'kargil-road-conditions-and-highway-status-guide',
        categorySlug: 'road-updates',
        title: 'Kargil Road Conditions & Seasonal Pass Opening Guide (Zoji La, NH-1 & Pensi La)',
        excerpt: 'Essential road accessibility briefing for travellers planning Srinagar–Kargil–Leh or Kargil–Padum (Zanskar) road journeys.',
        heroImageUrl: '/assets/images/hero-1.jpg',
        metaTitle: 'Kargil Road Conditions & Zoji La / Pensi La Status Guide | Rangyul Hotels',
        metaDescription: 'Check seasonal opening windows and driving tips for Zoji La Pass, NH-1 Srinagar–Kargil–Leh highway, and Pensi La Pass to Zanskar.',
        readMinutes: 5,
        body: `Planning a road trip into Kargil and Ladakh requires keeping a close eye on mountain passes and seasonal highway schedules. Here is a practical overview of the main corridors connecting Kargil:\n\n## 1. Srinagar – Sonamarg – Zoji La – Kargil (NH-1)\nNH-1 connects Kashmir to Kargil via Zoji La Pass (3,528 m). The pass typically remains open from late April/May through November, depending on BRO snow-clearance operations and early winter snowfall. During peak summer, one-way traffic timing windows may apply at Zoji La—confirm daily gate timings with our front desk before departing.\n\n## 2. Kargil – Mulbekh – Fotu La – Leh (NH-1)\nThe eastern stretch of NH-1 from Kargil to Leh is well-paved all-weather tarmac and generally remains open throughout the year except for brief weather disruptions in severe winter storms. Driving time is roughly 5 to 6 hours.\n\n## 3. Kargil – Suru Valley – Pensi La – Padum (Zanskar)\nThe Kargil–Padum highway through Sankoo, Panikhar, Parkachik, and Rangdum crosses Pensi La (4,400 m). Pensi La is usually open from mid-June to late September or early October. Always travel in a high-clearance SUV and start early from Kargil.\n\n## Travel Safety Checklist\n- Check weather alerts 24 hours before crossing Zoji La or Pensi La.\n- Keep buffer days in your itinerary during shoulder months (April, May, October).\n- Carry warm layers, drinking water, and offline maps as mobile signal drops in high passes.\n\nNeed live road status before checking out? Contact our 24/7 Kargil travel desk at +91 88994 52417.`
    },
    {
        slug: 'apricot-blossom-season-kargil-complete-guide',
        categorySlug: 'apricot-blossom',
        title: 'Apricot Blossom Season in Kargil: Best Villages, Dates & Photography Tips',
        excerpt: 'Every spring, Kargil’s river valleys erupt into clouds of pale pink and white apricot blossoms across Hardass, Garkone, Darchiks, and Batalik.',
        heroImageUrl: '/assets/images/resort/gallery/garden-1.jpg',
        metaTitle: 'Apricot Blossom in Kargil: Dates, Villages & Guide | Rangyul Hotels',
        metaDescription: 'When and where to see apricot blossoms in Kargil: Hardass, Batalik, Garkone, Darchiks, plus photography tips and hotel stays.',
        readMinutes: 6,
        body: `While most visitors think of Ladakh only in summer, spring arrives in Kargil in a delicate burst of pink and white known locally as **Chuli Mendok** — the Apricot Blossom season.\n\n## Best Time to Visit\nDepending on winter snowmelt, blossoms typically peak between **late March and mid-April**. Lower-altitude river gorges along the Batalik–Dah–Hanu belt (Garkone, Darchiks) bloom slightly earlier (late March to early April), followed by Hardass, Minji, and Kargil town orchards in early-to-mid April.\n\n## Top Apricot Blossom Villages\n- **Hardass:** Just 10 km from Kargil town, famous for dense terraced orchards.\n- **Garkone & Darchiks (Aryan Valley):** Dramatic gorge scenery combined with unique Brokpa cultural heritage.\n- **Batalik & Silmoo:** Peaceful riverside orchards with snow-capped peaks towering above.\n\n## Where to Stay\nStay in central comfort with heated rooms and 24/7 hot water at **Hotel Rangyul**, **Rangyul Resort**, or **Galaxy Hotel**, and take relaxed morning and golden-hour drives out to the orchards.`
    },
    {
        slug: 'where-to-stay-in-kargil-choosing-right-property',
        categorySlug: 'where-to-stay',
        title: 'Where to Stay in Kargil: Choosing Between Town Hotels, Resorts & Guest Houses',
        excerpt: 'A practical comparison of Kargil’s top neighbourhoods—Baroo, Khurba Thang, Lal Chowk Center, and Tumail Colony—for every kind of traveller.',
        heroImageUrl: '/assets/images/hotel/hotel-premium.jpg',
        metaTitle: 'Where to Stay in Kargil: Best Areas & Hotels | Rangyul Group of Hotels',
        metaDescription: 'Compare Baroo, Khurba Thang, Kargil Center, and Tumail Colony to choose the best hotel, resort, or guest house in Kargil.',
        readMinutes: 5,
        body: `Because Kargil sits right at the midpoint of the Srinagar–Leh highway and serves as the gateway to Suru Valley and Zanskar, picking the right location in town makes your stay far more restful.\n\n## 1. Baroo — Highway Convenience & Flagship Comfort\nLocated along the Srinagar–Ladakh Road, **Hotel Rangyul** offers 25+ heated rooms, multi-cuisine dining, and secure gated parking—ideal for families and transit travellers.\n\n## 2. Khurba Thang — Nature Resorts & Peaceful Views\nSet above the valley floor, **Rangyul Resort** provides eco-designed cottages surrounded by meadows and mountain vistas, while **Zara Guest House** delivers warm family hospitality and home-cooked Ladakhi meals.\n\n## 3. Town Center & Tumail Colony — Budget & Market Access\n**Galaxy Hotel** in Kargil Center is a favourite for bike groups and tour operators seeking quick access to markets, while **Sky Line Hotel Kargil** in Tumail Colony offers quiet comfort away from market bustle.`
    },
    {
        slug: '3-day-suru-valley-and-zanskar-explorer-itinerary',
        categorySlug: 'travel-itineraries',
        title: 'Suggested 4-Day Kargil, Suru Valley & Zanskar Road Trip Itinerary',
        excerpt: 'Make the most of Kargil town, LOC Hunderman, Suru Valley, Drang-Drung Glacier, and Padum with an acclimatization-friendly itinerary.',
        heroImageUrl: '/assets/images/resort-mountain.jpg',
        metaTitle: '4-Day Kargil, Suru Valley & Zanskar Itinerary | Rangyul Hotels',
        metaDescription: 'Day-by-day itinerary covering Kargil town, LOC Hunderman, Sankoo, Parkachik Glacier, Rangdum, and Pensi La.',
        readMinutes: 5,
        body: `## Day 1: Arrive in Kargil & LOC Hunderman Heritage\nArrive in Kargil from Srinagar or Leh and check in at Hotel Rangyul or Rangyul Resort. Rest and hydrate for acclimatization. In the afternoon, visit **LOC Hunderman Village** and its Museum of Memories, followed by an evening stroll along the Suru riverfront.\n\n## Day 2: Suru Valley — Sankoo, Panikhar & Parkachik Glacier\nDepart after breakfast toward Sankoo and Panikhar. Stop at Kartse Khar’s rock-carved Maitreya statue before reaching **Parkachik Glacier** directly beneath the Nun-Kun massif. Return to Kargil by evening or continue onward to Rangdum.\n\n## Day 3: Rangdum, Pensi La & Drang-Drung Glacier to Padum\nCross the high plateau of Rangdum and ascend **Pensi La (4,400 m)** for sweeping panoramas of **Drang-Drung Glacier** before descending into Padum, Zanskar.\n\n## Day 4: Zanskar Monasteries or Return to Kargil\nExplore Karsha and Stongdey Monasteries around Padum before beginning your return journey.`
    },
    {
        slug: 'golden-autumn-in-kargil-and-suru-valley',
        categorySlug: 'autumn-updates',
        title: 'Golden Autumn in Kargil & Suru Valley: Why October Is Ladakh’s Best-Kept Secret',
        excerpt: 'Crisp blue skies, amber willow avenues, and quiet mountain roads make late September to October magical in Kargil.',
        heroImageUrl: '/assets/images/resort-greenery.jpg',
        metaTitle: 'Autumn in Kargil & Suru Valley: Golden Landscapes | Rangyul Hotels',
        metaDescription: 'Why autumn (late September–October) is the best season for photography, culture, and peaceful stays in Kargil and Suru Valley.',
        readMinutes: 4,
        body: `As peak summer crowds fade in late September, Kargil and Suru Valley transform into a painter’s palette of burnished gold, ochre, and amber.\n\n## What Makes Autumn Special in Kargil\n- **Golden Poplar & Willow Valleys:** Sankoo, Trespone, Minji, and Baroo glow bright yellow against deep cobalt Himalayan skies.\n- **Crystal-Clear Visibility:** Post-monsoon air clarity makes Nun-Kun and surrounding peaks razor-sharp for landscape photographers.\n- **Peaceful Stays & Harvest Culture:** Villagers dry apricots and harvest barley for winter, offering authentic glimpses of rural Ladakhi and Purigi life.\n\nBook a cosy heated room at **Hotel Rangyul** or a cottage at **Rangyul Resort** and enjoy crisp mornings with hot Ladakhi butter tea.`
    }
];

const TAXI_VEHICLES = [
    {
        name: 'Luxury SUV (Toyota Innova Crysta)',
        category: 'suv',
        capacity: '6 + 1 Passengers',
        exampleModel: 'Toyota Innova Crysta / Hycross',
        luggageNote: 'Up to 4–5 medium suitcases (carrier available)',
        description: 'Our most popular choice for families, Zanskar expeditions, and Srinagar–Kargil–Leh highway transfers with extra comfort and high ground clearance.',
        sortOrder: 1,
        packages: [
            {
                title: 'Kargil Local & LOC Hunderman Half-Day',
                routeName: 'Kargil Town – LOC Hunderman – Museum – Poyen Viewpoint',
                routeType: 'sightseeing',
                distanceLabel: '~35 km round trip',
                durationLabel: '3–4 Hours',
                priceLabel: '₹2,500 – ₹3,200 (approx.)',
                description: 'Comfortable half-day heritage excursion covering Hunderman Village, Museum of Memories, and Kargil viewpoints.',
                highlights: ['Hotel pick-up & drop', 'Experienced hill driver', 'Flexible photo stops'],
                sortOrder: 1
            },
            {
                title: 'Drass & Kargil War Memorial Day Excursion',
                routeName: 'Kargil – Bimbat – Drass War Memorial – Tololing View – Kargil',
                routeType: 'sightseeing',
                distanceLabel: '~120 km round trip',
                durationLabel: '5–6 Hours',
                priceLabel: '₹4,500 – ₹5,500 (approx.)',
                description: 'Full historical excursion along NH-1 to Drass War Memorial and surrounding mountain landmarks.',
                highlights: ['NH-1 scenic highway drive', 'Time at War Gallery & Memorial', 'Waiting time included'],
                sortOrder: 2
            },
            {
                title: 'Suru Valley & Parkachik Glacier Full-Day',
                routeName: 'Kargil – Sankoo – Kartse Khar – Panikhar – Parkachik Glacier',
                routeType: 'sightseeing',
                distanceLabel: '~180 km round trip',
                durationLabel: '8–9 Hours',
                priceLabel: '₹6,800 – ₹7,800 (approx.)',
                description: 'Scenic day journey deep into Suru Valley up to the Nun-Kun Massif and Parkachik hanging glacier.',
                highlights: ['Kartse Khar Buddha stop', 'Parkachik Glacier & suspension bridge', 'Nun-Kun viewpoints'],
                sortOrder: 3
            },
            {
                title: 'Kargil to Padum (Zanskar) Expedition Transfer',
                routeName: 'Kargil – Suru Valley – Rangdum – Pensi La – Drang-Drung – Padum',
                routeType: 'outstation',
                distanceLabel: '~235 km one-way',
                durationLabel: '8–10 Hours',
                priceLabel: '₹13,500 – ₹15,500 (approx. one-way)',
                description: 'Full-day mountain transfer across Pensi La (4,400 m) into Zanskar Valley. Multi-day round-trip packages available on request.',
                highlights: ['Drang-Drung Glacier viewpoint', 'High-clearance mountain vehicle', 'Experienced Zanskar route driver'],
                sortOrder: 4
            }
        ]
    },
    {
        name: 'Mountain Utility SUV (Mahindra Scorpio / Xylo)',
        category: 'suv',
        capacity: '6 + 1 Passengers',
        exampleModel: 'Mahindra Scorpio / Xylo / Bolero Neo',
        luggageNote: 'Up to 4–5 bags with roof carrier',
        description: 'Rugged, high-torque mountain SUVs trusted by Kargil taxi unions for rough Zanskar tracks, Batalik gorges, and Apricot Blossom circuits.',
        sortOrder: 2,
        packages: [
            {
                title: 'Apricot Blossom & Aryan Valley Circuit',
                routeName: 'Kargil – Hardass – Batalik – Darchiks – Garkone – Kargil',
                routeType: 'sightseeing',
                distanceLabel: '~160 km round trip',
                durationLabel: '7–8 Hours',
                priceLabel: '₹5,800 – ₹6,800 (approx.)',
                description: 'Seasonal spring & autumn cultural circuit through Hardass orchards and the Brokpa villages of Aryan Valley.',
                highlights: ['Hardass orchards', 'Darchiks & Garkone villages', 'Indus canyon drives'],
                sortOrder: 1
            },
            {
                title: 'Kargil to Leh Highway Transfer (via Mulbekh & Lamayuru)',
                routeName: 'Kargil – Mulbekh Chamba – Namika La – Fotu La – Lamayuru – Leh',
                routeType: 'transfer',
                distanceLabel: '~215 km one-way',
                durationLabel: '5.5–6.5 Hours',
                priceLabel: '₹8,500 – ₹9,800 (approx.)',
                description: 'Scenic highway transfer between Kargil and Leh with optional sightseeing stops at Mulbekh Maitreya and Lamayuru Monastery.',
                highlights: ['Mulbekh Chamba stop', 'Fotu La & Namika La passes', 'Door-to-door hotel drop'],
                sortOrder: 2
            },
            {
                title: 'Kargil to Srinagar Highway Transfer (via Zoji La)',
                routeName: 'Kargil – Drass – Zoji La – Sonamarg – Srinagar',
                routeType: 'transfer',
                distanceLabel: '~205 km one-way',
                durationLabel: '6–7 Hours',
                priceLabel: '₹8,500 – ₹10,000 (approx.)',
                description: 'Reliable Srinagar airport or Dal Lake drop across Zoji La Pass with early morning departure aligned to traffic gate windows.',
                highlights: ['Zoji La gate timing coordination', 'Drass refreshment halt', 'Airport or hotel drop'],
                sortOrder: 3
            }
        ]
    },
    {
        name: 'Comfort Sedan (Swift Dzire / Etios)',
        category: 'sedan',
        capacity: '4 Passengers',
        exampleModel: 'Maruti Dzire / Toyota Etios',
        luggageNote: '2–3 medium suitcases',
        description: 'Economical choice for couples and solo travellers on paved NH-1 routes (Drass, Mulbekh, Srinagar, Leh, and local town transfers).',
        sortOrder: 3,
        packages: [
            {
                title: 'Mulbekh Chamba & Town Heritage Half-Day',
                routeName: 'Kargil – Mulbekh Maitreya Buddha – Munshi Aziz Bhat Museum',
                routeType: 'sightseeing',
                distanceLabel: '~85 km round trip',
                durationLabel: '3.5–4 Hours',
                priceLabel: '₹2,800 – ₹3,400 (approx.)',
                description: 'Paved highway trip to the 9-meter rock-cut Maitreya Buddha at Mulbekh combined with local Kargil heritage.',
                highlights: ['Budget-friendly sedan', 'Paved NH-1 route', 'Flexible departure'],
                sortOrder: 1
            }
        ]
    },
    {
        name: 'Group Tempo Traveller (12 / 17 Seater)',
        category: 'tempo-traveller',
        capacity: '12 to 17 Passengers',
        exampleModel: 'Force Tempo Traveller (Pushback Seats)',
        luggageNote: 'Full roof luggage carrier for group bags',
        description: 'Ideal for tour operators, corporate retreats, biking support crews, and large family groups travelling together across Ladakh.',
        sortOrder: 4,
        packages: [
            {
                title: 'Custom Group Charter (Kargil / Suru / Leh / Srinagar)',
                routeName: 'Custom Multi-Day Group Itinerary',
                routeType: 'multi-day',
                distanceLabel: 'Custom km',
                durationLabel: 'Full Day / Multi-Day',
                priceLabel: '₹7,500 – ₹14,000 / day (approx.)',
                description: 'Dedicated group vehicle with experienced Ladakh mountain driver, coordinated directly with Rangyul Group hotels.',
                highlights: ['Group & B2B rates available', 'Luggage carrier included', '24/7 dispatch support'],
                sortOrder: 1
            }
        ]
    }
];

async function seedTourism() {
    console.log('Seeding Rangyul Tourism Platform content...');

    // 1. Pages
    for (const p of NEW_PAGES) {
        await prisma.page.upsert({
            where: { slug: p.slug },
            update: { title: p.title, metaDescription: p.metaDescription, canonicalUrl: p.canonicalUrl },
            create: p
        });
    }

    // 2. Destinations
    const existingDestCount = await prisma.destination.count();
    if (existingDestCount === 0) {
        for (const d of DESTINATIONS) {
            await prisma.destination.create({ data: d });
        }
        console.log(`  Seeded ${DESTINATIONS.length} destinations.`);
    }

    // 3. Blog Categories
    const catMap = {};
    for (const c of BLOG_CATEGORIES) {
        const cat = await prisma.blogCategory.upsert({
            where: { slug: c.slug },
            update: { name: c.name, description: c.description, sortOrder: c.sortOrder },
            create: c
        });
        catMap[c.slug] = cat;
    }

    // 4. Blog Posts
    const existingPostsCount = await prisma.blogPost.count();
    if (existingPostsCount === 0) {
        const now = new Date();
        for (let i = 0; i < BLOG_POSTS.length; i++) {
            const p = BLOG_POSTS[i];
            const cat = catMap[p.categorySlug];
            await prisma.blogPost.create({
                data: {
                    slug: p.slug,
                    categoryId: cat ? cat.id : null,
                    title: p.title,
                    excerpt: p.excerpt,
                    body: p.body,
                    heroImageUrl: p.heroImageUrl,
                    metaTitle: p.metaTitle,
                    metaDescription: p.metaDescription,
                    isPublished: true,
                    publishedAt: new Date(now.getTime() - i * 86400000),
                    readMinutes: p.readMinutes
                }
            });
        }
        console.log(`  Seeded ${BLOG_POSTS.length} blog posts.`);
    }

    // 5. Taxi Vehicles & Packages
    const existingTaxiCount = await prisma.taxiVehicle.count();
    if (existingTaxiCount === 0) {
        for (const v of TAXI_VEHICLES) {
            const { packages, ...vehicleData } = v;
            const vehicle = await prisma.taxiVehicle.create({ data: vehicleData });
            for (const pkg of packages) {
                await prisma.taxiPackage.create({
                    data: {
                        vehicleId: vehicle.id,
                        title: pkg.title,
                        routeName: pkg.routeName,
                        routeType: pkg.routeType,
                        distanceLabel: pkg.distanceLabel,
                        durationLabel: pkg.durationLabel,
                        priceLabel: pkg.priceLabel,
                        description: pkg.description,
                        highlightsJson: JSON.stringify(pkg.highlights || []),
                        sortOrder: pkg.sortOrder,
                        isPublished: true
                    }
                });
            }
        }
        console.log(`  Seeded ${TAXI_VEHICLES.length} taxi vehicles & packages.`);
    }

    // 6. Sample Promo Popup (published with seasonal offer)
    const existingPromoCount = await prisma.promoPopup.count();
    if (existingPromoCount === 0) {
        await prisma.promoPopup.create({
            data: {
                title: 'Direct Booking Advantage — Save Up to 15% in Kargil',
                badgeText: 'DIRECT SEASON OFFER',
                description: 'Book directly with Rangyul Group of Hotels for guaranteed best rates, complimentary early check-in (subject to availability), and local Kargil travel assistance.',
                imageUrl: '/assets/images/hero-1.jpg',
                ctaLabel: 'Explore Properties & Enquire',
                ctaUrl: '/contact',
                frequencyHours: 24,
                isPublished: true
            }
        });
        console.log('  Seeded sample promo popup.');
    }

    console.log('Tourism platform seed complete!');
}

module.exports = { seedTourism };

if (require.main === module) {
    seedTourism()
        .catch((err) => {
            console.error('Tourism seed error:', err);
            process.exitCode = 1;
        })
        .finally(async () => {
            await prisma.$disconnect();
        });
}
