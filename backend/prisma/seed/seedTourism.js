const prisma = require('../../src/config/prisma');

// ContentSection definitions for all tourism guide pages
// Structure: hero, quick_facts, overview, itinerary, advisory, stay_cta
const GUIDE_PAGE_SECTIONS = {
    'explore-kargil': {
        hero: {
            sectionKey: 'hero',
            sectionType: 'hero',
            heading: 'Explore Kargil, Ladakh',
            subheading: 'Your complete travel hub for Suru Valley, Zanskar, seasonal experiences, and heritage villages',
            body: null,
            ctaLabel: 'Browse Destinations',
            ctaUrl: '#all-destinations',
            sortOrder: 1
        },
        quick_facts: {
            sectionKey: 'quick_facts',
            sectionType: 'facts_strip',
            heading: 'Quick Facts for Kargil Visitors',
            subheading: 'Essential information at a glance',
            body: 'Altitude: 2,676 m (8,780 ft) | Best Season: March – October | Highway Access: Srinagar (205 km) · Leh (215 km) | Recommended Stay: 2 – 4 Nights',
            sortOrder: 2
        },
        overview: {
            sectionKey: 'overview',
            sectionType: 'standard',
            heading: 'Welcome to Kargil Tourism Hub',
            subheading: 'From emerald valleys to golden autumns, ancient heritage to living culture',
            body: 'Kargil sits at the crossroads of the Srinagar–Leh highway and the gateway to Suru Valley and Zanskar. Whether you seek the emerald meadows of Suru Valley, the towering Nun-Kun glaciers, the living heritage of LOC Hunderman, the pink clouds of apricot blossom in spring, or the golden poplar avenues of autumn — this hub connects you to every experience. Our locally managed hotel group provides the perfect base with heated rooms, 24/7 hot water, secure parking, and an in-house travel desk that knows every mountain pass and village lane.',
            sortOrder: 3
        },
        itinerary: {
            sectionKey: 'itinerary',
            sectionType: 'itinerary',
            heading: 'Suggested Kargil Itineraries',
            subheading: 'Choose your adventure based on days available',
            body: `## 2 Nights / 3 Days — Kargil Essentials
**Day 1:** Arrive Kargil, check in, visit Drass War Memorial & LOC Hunderman (afternoon).
**Day 2:** Full-day Suru Valley to Sankoo & Parkachik Glacier.
**Day 3:** Mulbekh Chamba Buddha & Munshi Aziz Bhat Museum before departure.

## 4 Nights / 5 Days — Suru Valley & Zanskar Taste
**Day 1:** Kargil arrival, local heritage sites.
**Day 2:** Suru Valley deep drive — Sankoo, Panikhar, Parkachik Glacier, overnight Rangdum.
**Day 3:** Pensi La & Drang-Drung Glacier to Padum (Zanskar), explore Karsha Monastery.
**Day 4:** Stongdey & Phugtal (day trip) or Padum valley exploration.
**Day 5:** Return via Pensi La, stop at Rangdum Monastery.

## 6 Nights / 7 Days — Complete Kargil–Zanskar Immersion
Add Aryan Valley (Darchiks, Garkone) for Apricot Blossom or Autumn colours, Batalik, and a rest day in Suru Valley homestays.`,
            sortOrder: 4
        },
        advisory: {
            sectionKey: 'advisory',
            sectionType: 'advisory',
            heading: 'Important Travel Advisory',
            subheading: 'Before you plan your Kargil journey',
            body: '• **Acclimatization:** Spend at least 1 night in Kargil before crossing Pensi La (4,400 m) or Fotu La (4,108 m).\n• **Road Status:** Check Zoji La & Pensi La opening dates (typically May–Oct for Zoji La, Jun–Sep for Pensi La).\n• **Permits:** Indian nationals do not need Inner Line Permits for Kargil, Suru Valley, or Zanskar. Foreign nationals require Protected Area Permit for areas beyond Drass/Kargil on NH-1.\n• **Connectivity:** BSNL/Postpaid Jio/Airtel work in Kargil town; signal drops beyond Panikhar.\n• **Cash & ATMs:** Carry cash; ATMs available in Kargil town only.',
            sortOrder: 5
        },
        stay_cta: {
            sectionKey: 'stay_cta',
            sectionType: 'cta_banner',
            heading: 'Stay in Kargil with Rangyul Group of Hotels',
            subheading: '5 properties across Baroo, Khurba Thang, Central Market & Tumail Colony — heated rooms, 24/7 hot water, travel desk support',
            body: null,
            ctaLabel: 'Compare Properties & Book',
            ctaUrl: '/property-comparison',
            sortOrder: 6
        }
    },
    'suru-valley-travel-guide': {
        hero: {
            sectionKey: 'hero',
            sectionType: 'hero',
            heading: 'Suru Valley Complete Travel Guide',
            subheading: 'Sankoo, Panikhar, Parkachik Glacier, Rangdum Monastery & the Nun-Kun Massif',
            body: null,
            ctaLabel: 'Explore Destinations',
            ctaUrl: '/explore-kargil',
            sortOrder: 1
        },
        quick_facts: {
            sectionKey: 'quick_facts',
            sectionType: 'facts_strip',
            heading: 'Suru Valley at a Glance',
            subheading: '',
            body: 'Distance from Kargil: 42 km to Sankoo | Travel Time: 1–1.5 hrs to Sankoo | Best Season: May–Oct (Autumn: late Sep–Oct) | Altitude: 2,800–3,600 m | Time Needed: Half day to 2 days',
            sortOrder: 2
        },
        overview: {
            sectionKey: 'overview',
            sectionType: 'standard',
            heading: 'The Green Heart of Ladakh',
            subheading: 'Lush meadows, apricot orchards, and the mighty Nun-Kun peaks',
            body: 'Stretching south from Kargil town toward Pensi La, Suru Valley is one of Ladakh\'s greenest regions — a striking contrast to the arid moonscapes further east. The Suru River waters terraced barley fields, willow groves, and apricot orchards, while the 7,135 m Nun-Kun twin peaks dominate the southern horizon. This valley is not just a transit corridor to Zanskar; it\'s a destination in its own right with cultural sites like the Kartse Khar Maitreya Buddha, the 18th-century Rangdum Monastery, and authentic village life in Sankoo and Panikhar.',
            sortOrder: 3
        },
        itinerary: {
            sectionKey: 'itinerary',
            sectionType: 'itinerary',
            heading: 'Suggested Suru Valley Itineraries',
            subheading: '',
            body: `## Half-Day from Kargil (5–6 hrs)
**Morning:** Depart Kargil 8 AM → Minji → Trespone → Sankoo (Kartse Khar Buddha) → Panikhar → Return by 2 PM.

## Full-Day Deep Valley (10–11 hrs)
**Morning:** Kargil → Sankoo → Kartse Khar → Panikhar → Parkachik Glacier (suspension bridge, Nun-Kun views).
**Afternoon:** Continue to Rangdum Monastery (optional overnight) → Return via same route.

## 2-Day Immersive with Overnight
**Day 1:** Kargil → Sankoo → Panikhar → Parkachik → Rangdum Monastery (overnight at guest house).
**Day 2:** Rangdum plateau walks → Pensi La viewpoint (if open) → Return to Kargil with photography stops.`,
            sortOrder: 4
        },
        advisory: {
            sectionKey: 'advisory',
            sectionType: 'advisory',
            heading: 'Suru Valley Travel Advisory',
            subheading: '',
            body: '• **Road Conditions:** Good tarmac to Sankoo & Panikhar; gravel patches beyond Parkachik to Rangdum.\n• **Vehicle:** SUV/high-clearance recommended beyond Panikhar; sedan fine for Sankoo day trip.\n• **Fuel:** Last reliable fuel in Kargil town; top up before departing.\n• **Mobile Network:** BSNL/Postpaid works to Panikhar; very limited beyond.\n• **Accommodation:** Basic guest houses in Sankoo & Panikhar; Rangdum has monastery guest house (basic). Best to base at Rangyul Hotels in Kargil for comfort.\n• **Weather:** Afternoon clouds common in summer; start early for glacier views.\n• **Altitude:** Rangdum at 3,657 m — hydrate, ascend slowly if coming from plains.',
            sortOrder: 5
        },
        stay_cta: {
            sectionKey: 'stay_cta',
            sectionType: 'cta_banner',
            heading: 'Perfect Base for Suru Valley Exploration',
            subheading: 'Stay at Hotel Rangyul or Rangyul Resort in Kargil — early starts, heated rooms, packed lunches, and expert local drivers arranged by our travel desk.',
            body: null,
            ctaLabel: 'Book Your Stay & Plan Suru Valley',
            ctaUrl: '/contact',
            sortOrder: 6
        }
    },
    'kargil-to-zanskar': {
        hero: {
            sectionKey: 'hero',
            sectionType: 'hero',
            heading: 'Kargil to Zanskar (Padum) — Complete Travel Guide',
            subheading: '235 km across Pensi La (4,400 m), Drang-Drung Glacier, Rangdum & remote Himalayan monasteries',
            body: null,
            ctaLabel: 'View Taxi Packages',
            ctaUrl: '/taxi-services-kargil',
            sortOrder: 1
        },
        quick_facts: {
            sectionKey: 'quick_facts',
            sectionType: 'facts_strip',
            heading: 'Kargil–Zanskar Route Essentials',
            subheading: '',
            body: 'Distance: 235 km one-way | Travel Time: 8–10 hours | Best Season: Mid-June to September | Highest Pass: Pensi La 4,400 m | Recommended: 3–5 days in Zanskar | Vehicle: High-clearance SUV mandatory',
            sortOrder: 2
        },
        overview: {
            sectionKey: 'overview',
            sectionType: 'standard',
            heading: 'The Road to the Hidden Kingdom',
            subheading: 'One of the Himalaya\'s most spectacular mountain drives',
            body: 'The journey from Kargil to Padum (Zanskar\'s administrative center) traverses the entire length of Suru Valley before ascending the dramatic Pensi La Pass at 4,400 m. The road reveals the colossal Drang-Drung Glacier — a 20+ km river of ice feeding the Stod River — before descending into the isolated Zanskar Valley with its ancient monasteries (Karsha, Stongdey, Phugtal, Bardan) and traditional villages. This is not a day trip; it\'s an expedition requiring acclimatization, the right vehicle, and respect for mountain weather.',
            sortOrder: 3
        },
        itinerary: {
            sectionKey: 'itinerary',
            sectionType: 'itinerary',
            heading: 'Recommended Kargil–Zanskar Itineraries',
            subheading: '',
            body: `## 3 Nights / 4 Days — Zanskar Highlights (Minimum Viable)
**Day 1:** Kargil → Suru Valley → Sankoo → Panikhar → Parkachik Glacier → Rangdum Monastery (overnight).
**Day 2:** Rangdum → Pensi La (4,400 m) → Drang-Drung Glacier viewpoint → Descend to Padum (visit Karsha Monastery en route).
**Day 3:** Padum area — Stongdey Monastery, Sani Monastery, local market.
**Day 4:** Padum → Pensi La → Suru Valley → Kargil (or continue to Leh via Shinku La if open).

## 5 Nights / 6 Days — Deep Zanskar Immersion
**Days 1–2:** As above.
**Day 3:** Phugtal Monastery day trip (road + 2 hr trek) or Zangla/Karsha extended.
**Day 4:** Bardan Monastery & Zangla Palace, or rest day in Padum.
**Day 5:** Padum → Pensi La → Rangdum (overnight) or push to Kargil.
**Day 6:** Return to Kargil with photography stops.

## Key Stopovers & Sightseeing
- **Kartse Khar (Sankoo):** Ancient rock-cut Maitreya Buddha
- **Parkachik Glacier:** Suspension bridge, Nun-Kun massif views
- **Rangdum Monastery:** 18th-century Gelugpa gompa on isolated hillock
- **Pensi La (4,400 m):** Gateway to Zanskar, panoramic views
- **Drang-Drung Glacier:** Largest accessible glacier in Ladakh
- **Statso & Langtso Lakes:** Twin glacial lakes below Pensi La
- **Padum:** Karsha Gompa (largest in Zanskar), Stongdey, Sani, local bazaar`,
            sortOrder: 4
        },
        advisory: {
            sectionKey: 'advisory',
            sectionType: 'advisory',
            heading: 'Critical Zanskar Travel Advisory',
            subheading: '',
            body: '• **Acclimatization Mandatory:** Minimum 1 night in Kargil (2,676 m) before crossing Pensi La (4,400 m). AMS risk is real.\n• **Pensi La Opening:** Typically mid-June to late September/early October. **Closed in winter.** Confirm with our travel desk.\n• **Vehicle:** Only high-clearance SUVs (Innova Crysta, Scorpio, Xylo) or Tempo Travellers. No sedans beyond Panikhar.\n• **Fuel:** No fuel stations between Kargil and Padum. Fill full tank in Kargil; carry 10–15L reserve.\n• **Connectivity:** Zero mobile signal Pensi La to Padum. Satellite messenger recommended for groups.\n• **Medical:** No hospitals in Zanskar except basic PHC in Padum. Carry personal meds, Diamox, first aid.\n• **Cash Only:** No ATMs, no card acceptance in Zanskar. Carry ₹15,000–20,000 cash per person.\n• **Permits:** Indian nationals — no permits needed. Foreign nationals — Protected Area Permit required (arrange via registered tour operator).\n• **Respect Culture:** Monasteries require modest dress, no shoes inside, photography permission for inner sanctums.',
            sortOrder: 5
        },
        stay_cta: {
            sectionKey: 'stay_cta',
            sectionType: 'cta_banner',
            heading: 'Rest Well Before & After Your Zanskar Expedition',
            subheading: 'Rangyul Group of Hotels in Kargil — heated rooms, 24/7 hot water, secure parking, packed breakfasts for early Pensi La starts, and post-trek recovery comfort.',
            body: null,
            ctaLabel: 'Book Kargil Base & Zanskar Transfer',
            ctaUrl: '/contact',
            sortOrder: 6
        }
    },
    'apricot-blossom-kargil': {
        hero: {
            sectionKey: 'hero',
            sectionType: 'hero',
            heading: 'Apricot Blossom in Kargil — Spring\'s Pink & White Spectacle',
            subheading: 'Late March to mid-April: Hardass, Garkone, Darchiks, Batalik orchards in full bloom',
            body: null,
            ctaLabel: 'View Seasonal Experiences',
            ctaUrl: '/explore-kargil',
            sortOrder: 1
        },
        quick_facts: {
            sectionKey: 'quick_facts',
            sectionType: 'facts_strip',
            heading: 'Apricot Blossom Season Quick Facts',
            subheading: '',
            body: 'Peak Bloom: Late March – Mid April | Key Villages: Hardass, Garkone, Darchiks, Batalik | Best Photography: 7:30–10:00 AM | Altitude: 2,650–2,750 m | Duration: 2–3 hours per village | Stay Base: Kargil town',
            sortOrder: 2
        },
        overview: {
            sectionKey: 'overview',
            sectionType: 'standard',
            heading: 'Chuli Mendok — Ladakh\'s Spring Awakening',
            subheading: 'When the cold desert erupts in fragrant pink and white clouds',
            body: 'Every spring, Kargil\'s lower river valleys — fed by the Indus and Suru tributaries — transform into a breathtaking canvas of apricot blossoms. Known locally as **Chuli Mendok**, this fleeting spectacle (late March to mid-April) draws photographers, nature lovers, and cultural travelers to villages like Hardass (just 10 km from Kargil), the Brokpa settlements of Garkone and Darchiks in Aryan Valley, and the peaceful riverside orchards of Batalik. The contrast of delicate blossoms against snow-capped peaks and traditional stone-and-mud villages creates one of the Himalaya\'s most photogenic seasonal experiences.',
            sortOrder: 3
        },
        itinerary: {
            sectionKey: 'itinerary',
            sectionType: 'itinerary',
            heading: 'Apricot Blossom Itineraries',
            subheading: '',
            body: `## Half-Day Blossom Circuit (4–5 hrs)
**Morning (Best Light):** Depart Kargil 7:00 AM → Hardass orchards (7:30–9:30 AM) → Batalik riverside (10:00–11:00 AM) → Return by noon.

## Full-Day Aryan Valley & Blossoms (8–9 hrs)
**Morning:** Kargil → Batalik → Darchiks (Brokpa village, early blossoms) → Garkone (cultural interaction, headdresses).
**Afternoon:** Silmoo orchards → Hardass (late morning light) → Return via Kargil town museums.

## 2-Day Blossom & Culture Immersion
**Day 1:** Full Aryan Valley circuit with village walks, Brokpa cultural interaction, traditional lunch.
**Day 2:** Hardass deep dive — orchard walks, apricot processing demo, photography workshop, Munshi Aziz Bhat Museum.

## Photography Tips
- **Golden Hour:** 7:30–9:30 AM for east-facing orchards (Hardass, Batalik).
- **Backlighting:** Position blossoms between camera and sun for glowing petals.
- **Village Portraits:** Ask permission; Brokpa elders in floral headdresses are iconic.
- **Landscape:** Include snow peaks (Nun-Kun visible from Hardass) for scale.`,
            sortOrder: 4
        },
        advisory: {
            sectionKey: 'advisory',
            sectionType: 'advisory',
            heading: 'Apricot Blossom Travel Advisory',
            subheading: '',
            body: '• **Timing is Everything:** Bloom dates shift yearly by ±1 week based on winter severity. Confirm with our travel desk 1 week before travel.\n• **Aryan Valley Access:** Darchiks/Garkone require ID checks at Batalik checkpoint. Carry original government photo ID (Aadhaar/Passport).\n• **Respect Privacy:** Always ask before photographing villagers, especially women and children.\n• **Road Conditions:** Batalik road is paved but narrow; Aryan Valley roads can be rough after rain.\n• **Accommodation:** No tourist lodging in blossom villages. Base in Kargil (Hotel Rangyul, Rangyul Resort) for comfort.\n• **Weather:** Mornings cold (5–10°C), afternoons pleasant (15–20°C). Layer up.\n• **Harvest Season:** July–August for fresh apricots; different experience, equally photogenic.',
            sortOrder: 5
        },
        stay_cta: {
            sectionKey: 'stay_cta',
            sectionType: 'cta_banner',
            heading: 'Wake Up to Blossoms from Your Kargil Base',
            subheading: 'Hotel Rangyul & Rangyul Resort offer heated rooms, early breakfast (6:30 AM) for photographers, packed lunches, and drivers who know every orchard lane in Hardass, Batalik & Aryan Valley.',
            body: null,
            ctaLabel: 'Book Apricot Blossom Stay',
            ctaUrl: '/contact',
            sortOrder: 6
        }
    },
    'autumn-in-kargil': {
        hero: {
            sectionKey: 'hero',
            sectionType: 'hero',
            heading: 'Autumn in Kargil & Suru Valley — Golden Landscapes & Crisp Himalayan Air',
            subheading: 'Late September to October: amber poplar avenues, crystal-clear peaks, and peaceful mountain roads',
            body: null,
            ctaLabel: 'View Seasonal Experiences',
            ctaUrl: '/explore-kargil',
            sortOrder: 1
        },
        quick_facts: {
            sectionKey: 'quick_facts',
            sectionType: 'facts_strip',
            heading: 'Autumn in Kargil Quick Facts',
            subheading: '',
            body: 'Peak Colours: Late Sep – Mid Oct | Best Valleys: Suru (Sankoo, Trespone, Minji), Aryan Valley, Kargil town | Photography: Crystal-clear post-monsoon air | Temperature: 5–20°C | Duration: 2–4 days ideal | Stay: Kargil town hotels',
            sortOrder: 2
        },
        overview: {
            sectionKey: 'overview',
            sectionType: 'standard',
            heading: 'Ladakh\'s Best-Kept Seasonal Secret',
            subheading: 'When summer crowds vanish, the mountains turn gold',
            body: 'As the monsoon retreats and peak summer tourists depart, Kargil and Suru Valley enter their most photogenic season. Poplar and willow avenues lining the Suru River turn brilliant amber and gold against impossibly blue skies. The post-monsoon air clarity makes Nun-Kun, the Zanskar range, and distant K2 (on clear days) razor-sharp for landscape photography. Villagers harvest barley and dry apricots for winter, offering authentic glimpses of rural Purigi and Balti life without the summer bustle. It\'s the season photographers and slow travelers dream of — and one that remains delightfully uncrowded.',
            sortOrder: 3
        },
        itinerary: {
            sectionKey: 'itinerary',
            sectionType: 'itinerary',
            heading: 'Autumn Itineraries for Kargil & Suru Valley',
            subheading: '',
            body: `## 3 Nights / 4 Days — Golden Suru Valley
**Day 1:** Arrive Kargil, evening Baroo poplar avenue walk.
**Day 2:** Full-day Suru Valley — Sankoo golden willows, Trespone, Minji, Panikhar, Parkachik Glacier with autumn light.
**Day 3:** Aryan Valley (Darchiks, Garkone) for lower-altitude gold + Brokpa culture, or Kargil town heritage (Mulbekh, Munshi Aziz Bhat Museum).
**Day 4:** Morning photography at Drass river poplars, depart.

## 5 Nights / 6 Days — Kargil Autumn Immersion
**Days 1–3:** As above.
**Day 4:** Day trip to Mulbekh & Lamayuru (golden valleys en route to Fotu La).
**Day 5:** Rest day / revisit favorite photography spots / village homestay lunch.
**Day 6:** Depart.

## Top Autumn Photography Spots
- **Sankoo–Trespone Poplar Avenue:** Kilometer-long golden tunnel along Suru River.
- **Minji Village:** Terraced fields + poplars + mountain backdrop.
- **Parkachik Glacier:** Autumn light on ice + golden valley floor.
- **Aryan Valley (Garkone/Darchiks):** Unique cultural + landscape combo.
- **Drass Riverfront:** Early morning mist over golden poplars.
- **Rangdum Plateau:** High-altitude gold meadows (if Pensi La open).`,
            sortOrder: 4
        },
        advisory: {
            sectionKey: 'advisory',
            sectionType: 'advisory',
            heading: 'Autumn Travel Advisory',
            subheading: '',
            body: '• **Peak Colour Window:** Narrow — typically last week Sep to mid-Oct. Varies by altitude; lower valleys (Aryan) turn first.\n• **Temperature Swing:** Mornings 0–5°C, afternoons 15–20°C. Pack warm layers, windproof jacket, gloves for early shoots.\n• **Road Access:** All routes open (Zoji La, Pensi La usually open through Sep). Confirm Pensi La status for Zanskar trips.\n• **Accommodation:** More availability than summer; still book early for best heated rooms.\n• **Daylight:** Shorter days — sunrise ~6:30 AM, sunset ~5:30 PM by mid-Oct. Plan photography windows accordingly.\n• **Festivals:** Ladakhi harvest festivals (local, dates vary) — ask our desk for village events.\n• **Photography Ethics:** Same as always — ask permission for portraits, respect monastery rules.',
            sortOrder: 5
        },
        stay_cta: {
            sectionKey: 'stay_cta',
            sectionType: 'cta_banner',
            heading: 'Cosy Autumn Stays with Mountain Views',
            subheading: 'Hotel Rangyul & Rangyul Resort — heated rooms, wood-fired common areas, hot butter tea on tap, and drivers who know every golden poplar lane in Suru Valley.',
            body: null,
            ctaLabel: 'Book Autumn Getaway',
            ctaUrl: '/contact',
            sortOrder: 6
        }
    },
    'hunderman-loc-village': {
        hero: {
            sectionKey: 'hero',
            sectionType: 'hero',
            heading: 'LOC Hunderman Village & Museum of Memories',
            subheading: 'A living heritage village on the Line of Control — history, culture, and panoramic views',
            body: null,
            ctaLabel: 'Explore All Destinations',
            ctaUrl: '/explore-kargil',
            sortOrder: 1
        },
        quick_facts: {
            sectionKey: 'quick_facts',
            sectionType: 'facts_strip',
            heading: 'Hunderman Village Quick Facts',
            subheading: '',
            body: 'Distance from Kargil: 11 km north | Travel Time: 25–30 min | Time Required: 2–3 hours | Best Season: April–October | Altitude: 2,950 m | Access: Paved mountain road, local taxi recommended',
            sortOrder: 2
        },
        overview: {
            sectionKey: 'overview',
            sectionType: 'standard',
            heading: 'Where History Lives on the Edge',
            subheading: 'A village shaped by 1947, 1971, and 1999 — now a beacon of peace and heritage',
            body: 'Perched on a dramatic hillside just 10–12 km north of Kargil town, Hunderman is a living heritage village with an extraordinary history shaped by the 1947 and 1971 conflicts. Once split by the ceasefire line, the village now stands as a testament to resilience. Visitors can explore the abandoned old stone-and-timber settlement, walk through the **Museum of Memories** curated by village elder Ilyas Ansari (containing heirloom utensils, letters, coins, and war-era artifacts), and enjoy panoramic views toward the northern ridges. Traditional Balti stone-and-mud houses, some still inhabited, showcase indigenous architecture adapted to the harsh climate.',
            sortOrder: 3
        },
        itinerary: {
            sectionKey: 'itinerary',
            sectionType: 'itinerary',
            heading: 'Visiting Hunderman — Suggested Plans',
            subheading: '',
            body: `## Half-Day from Kargil (3–4 hrs)
**Afternoon:** Depart Kargil 2 PM → Drive up Baroo/Poyen road (steep, paved) → Hunderman Village (2:30 PM).
- Museum of Memories (45 min)
- Old village walk & traditional houses (45 min)
- Viewpoint toward LOC ridges (30 min)
- Return to Kargil by 5:30 PM.

## Combined Heritage Day (6–7 hrs)
**Morning:** Munshi Aziz Bhat Museum (Kargil town) → Mulbekh Chamba Buddha.
**Afternoon:** Hunderman Village & Museum of Memories → Poyen viewpoint → Return.

## Photography & Culture Focus (Full Day)
**Morning:** Early light on old village stone houses (7:30–9:30 AM).
**Midday:** Museum deep-dive with curator (if available by prior arrangement).
**Afternoon:** Balti cultural interaction, traditional tea, valley panoramas.`,
            sortOrder: 4
        },
        advisory: {
            sectionKey: 'advisory',
            sectionType: 'advisory',
            heading: 'Critical Visitor Guidelines — Hunderman & LOC Area',
            subheading: '',
            body: '• **Stay in Designated Areas:** Only visit the public village area, Museum of Memories, and marked viewpoints. **Do not cross barriers or enter restricted forward zones.**\n• **Photography Restrictions:** **Strictly no photography of military installations, personnel, checkpoints, or forward areas.** Observe all signage.\n• **Permissions:** Indian nationals — no special permit for village visit. Foreign nationals — check current regulations (may require permit).\n• **Road Access:** Steep paved mountain road from Kargil via Baroo/Poyen. Only local taxis or experienced hill drivers recommended. Not suitable for self-drive sedans in winter.\n• **Respect Privacy:** Village is inhabited. Ask permission before photographing residents or homes.\n• **Museum Hours:** Typically 10 AM – 5 PM, but confirm with our travel desk as curator availability varies.\n• **Weather:** Exposed hillside — windy, colder than Kargil town. Carry windproof layer.\n• **No Facilities:** No restaurants, toilets, or shops in old village area. Use Kargil town facilities before/after.',
            sortOrder: 5
        },
        stay_cta: {
            sectionKey: 'stay_cta',
            sectionType: 'cta_banner',
            heading: 'Stay in Kargil — Your Comfortable Hunderman Base',
            subheading: 'Hotel Rangyul & Rangyul Resort: 25–30 min drive to Hunderman, heated rooms, early departure support, and drivers who know the mountain road and military protocols.',
            body: null,
            ctaLabel: 'Book Stay & Hunderman Visit',
            ctaUrl: '/contact',
            sortOrder: 6
        }
    },
    'taxi-services-kargil': {
        hero: {
            sectionKey: 'hero',
            sectionType: 'hero',
            heading: 'Taxi Services & Sightseeing Fares in Kargil',
            subheading: 'Vehicle options, union-aligned packages, Zanskar transfers, and direct booking through Rangyul travel desk',
            body: null,
            ctaLabel: 'Submit Enquiry',
            ctaUrl: '#taxiEnquiry',
            sortOrder: 1
        },
        quick_facts: {
            sectionKey: 'quick_facts',
            sectionType: 'facts_strip',
            heading: 'Kargil Taxi Services at a Glance',
            subheading: '',
            body: 'Vehicle Types: Luxury SUV, Mountain SUV, Sedan, Tempo Traveller (12/17 seat) | Key Routes: Drass, Suru Valley, Zanskar, Leh, Srinagar, Aryan Valley | Booking: Direct via hotel travel desk or phone | Fares: Union-aligned approximate rates',
            sortOrder: 2
        },
        overview: {
            sectionKey: 'overview',
            sectionType: 'standard',
            heading: 'Your Trusted Transport Partner in Kargil',
            subheading: 'Experienced mountain drivers, union-approved rates, and hotel-coordinated logistics',
            body: 'Navigating Ladakh\'s mountain roads requires more than a vehicle — it requires a driver who knows every hairpin, gate timing at Zoji La, weather patterns on Pensi La, and the cultural nuances of Aryan Valley checkpoints. Rangyul Group of Hotels operates an in-house travel desk that coordinates directly with Kargil\'s registered taxi unions to provide transparent, union-aligned fares for every major route. Whether you need a half-day Drass excursion, a full-day Suru Valley glacier run, a multi-day Zanskar expedition, or a comfortable Srinagar/Leh highway transfer, we match you with the right vehicle and an experienced local driver.',
            sortOrder: 3
        },
        itinerary: {
            sectionKey: 'itinerary',
            sectionType: 'itinerary',
            heading: 'Popular Taxi Packages & Routes',
            subheading: '',
            body: `## Local Sightseeing (Half-Day, 3–4 hrs)
- **LOC Hunderman & Museum:** ~35 km | ₹2,500–3,200
- **Mulbekh Chamba & Town Museums:** ~85 km | ₹2,800–3,400
- **Drass War Memorial (from Kargil):** ~120 km | ₹4,500–5,500

## Full-Day Valley Excursions (8–9 hrs)
- **Suru Valley to Parkachik Glacier:** ~180 km | ₹6,800–7,800
- **Apricot Blossom / Aryan Valley Circuit:** ~160 km | ₹5,800–6,800
- **Rangdum Monastery Day Trip:** ~260 km | ₹7,500–8,500

## Highway Transfers (One-Way)
- **Kargil → Leh (via Mulbekh, Fotu La):** ~215 km | ₹8,500–9,800
- **Kargil → Srinagar (via Zoji La):** ~205 km | ₹8,500–10,000
- **Kargil → Padum, Zanskar (via Pensi La):** ~235 km | ₹13,500–15,500

## Multi-Day & Group
- **Zanskar 3–5 Day Expedition:** Custom quote (vehicle + driver allowance + fuel)
- **Group Tempo Traveller (12/17 seat):** ₹7,500–14,000/day`,
            sortOrder: 4
        },
        advisory: {
            sectionKey: 'advisory',
            sectionType: 'advisory',
            heading: 'Taxi Booking Advisory',
            subheading: '',
            body: '• **Fares Are Approximate:** Final fare depends on exact route, waiting time, fuel price revisions, and union tariff updates. Confirm at booking.\n• **Driver Allowance:** Included in quoted packages for full-day/multi-day. For custom routes, ₹300–500/day driver allowance applies.\n• **Fuel Surcharge:** May apply for routes beyond standard packages (e.g., Phugtal trek approach, Shinku La).\n• **Advance Booking:** Recommended 2–3 days ahead for Zanskar, Leh, Srinagar transfers; same-day often possible for local sightseeing.\n• **Vehicle Choice:** SUV mandatory for Zanskar, Suru Valley beyond Panikhar, Aryan Valley. Sedan only for paved NH-1 routes (Drass, Mulbekh, Leh, Srinagar).\n• **Cancellation:** 24 hrs notice for full refund; same-day cancellation 50% charge; driver dispatched — full charge.\n• **Payment:** Cash preferred; UPI accepted. Receipt provided.\n• **Insurance:** Vehicles carry commercial passenger insurance. Personal travel insurance recommended.',
            sortOrder: 5
        },
        stay_cta: {
            sectionKey: 'stay_cta',
            sectionType: 'cta_banner',
            heading: 'Stay & Travel Seamlessly with Rangyul',
            subheading: 'Book your Kargil stay and taxi packages together — single point of contact, coordinated pick-up/drop at your hotel, packed breakfasts for early starts, and 24/7 support desk.',
            body: null,
            ctaLabel: 'Book Stay + Taxi Package',
            ctaUrl: '/contact',
            sortOrder: 6
        }
    },
    'b2b-partnership': {
        hero: {
            sectionKey: 'hero',
            sectionType: 'hero',
            heading: 'B2B & Travel Trade Partnerships',
            subheading: 'Rangyul Group of Hotels — Your Reliable Hospitality Partner in Kargil, Ladakh',
            body: null,
            ctaLabel: 'Submit Partnership Enquiry',
            ctaUrl: '#b2bEnquiry',
            sortOrder: 1
        },
        quick_facts: {
            sectionKey: 'quick_facts',
            sectionType: 'facts_strip',
            heading: 'Rangyul Group B2B Overview',
            subheading: '',
            body: '5 Properties | 100+ Rooms & Cottages | Baroo, Khurba Thang, Town Center, Tumail Colony | Meal Plans: EP, CP, MAP, AP | Dedicated B2B Desk | Group & FIT Support',
            sortOrder: 2
        },
        overview: {
            sectionKey: 'overview',
            sectionType: 'standard',
            heading: 'Why Partner with Rangyul Group of Hotels?',
            subheading: 'Local expertise, reliable service, and commissionable rates for travel professionals',
            body: 'As the largest hospitality group in Kargil with five distinct properties, Rangyul Group of Hotels is uniquely positioned to serve travel agencies, tour operators, and corporate clients across the Srinagar–Leh–Zanskar triangle. We understand the operational realities of Ladakh travel — from acclimatization needs and road uncertainties to group dining logistics and driver management. Our B2B programme offers transparent, commissionable rates, flexible meal plans (European, Continental, Modified American, American), dedicated booking support, and a single point of contact for multi-property itineraries. Whether you\'re sending FITs, groups, bike tours, or corporate retreats, we deliver consistent quality and local insight that elevates your clients\' Ladakh experience.',
            sortOrder: 3
        },
        itinerary: {
            sectionKey: 'itinerary',
            sectionType: 'itinerary',
            heading: 'Our Properties & B2B Offerings',
            subheading: '',
            body: `## Hotel Rangyul (Baroo — Highway Convenience)
**25+ heated rooms** | Multi-cuisine restaurant | Secure gated parking | Travel desk | Ideal for: Transit groups, families, Srinagar/Leh highway stopovers

## Rangyul Resort (Khurba Thang — Nature & Serenity)
**Eco cottages** | Meadow & mountain views | Organic garden | Conference/meeting space | Ideal for: Corporate retreats, wellness groups, photographers, extended stays

## Galaxy Hotel (Town Center — Market Access)
**Central location** | Bike-group favourite | Quick market access | 24/7 front desk | Ideal for: Tour operator groups, bike expeditions, budget-conscious FITs

## Sky Line Hotel Kargil (Tumail Colony — Quiet Comfort)
**Away from market bustle** | Mountain views | Family-run warmth | Ideal for: Repeat guests, senior travellers, quiet seekers

## Zara Guest House (Khurba Thang — Authentic Homestay Feel)
**Family hospitality** | Home-cooked Ladakhi meals | Cultural immersion | Ideal for: Cultural tours, solo travellers, authentic experience seekers

## B2B Benefits
- **Commissionable Rates:** Standard 10% commission on room revenue (negotiable for volume)
- **Meal Plans:** EP (Room Only), CP (Breakfast), MAP (Breakfast + Dinner), AP (All Meals)
- **Group Policies:** 1 FOC room per 15 paying (standard), flexible for long-stay groups
- **Dedicated Support:** WhatsApp/Email B2B desk, 24/7 during season, single invoice billing
- **Value Adds:** Complimentary early check-in (subj. availability), packed breakfasts, driver rooms at reduced rate, local sightseeing coordination`,
            sortOrder: 4
        },
        advisory: {
            sectionKey: 'advisory',
            sectionType: 'advisory',
            heading: 'B2B Partnership Terms & Guidelines',
            subheading: '',
            body: '• **Rate Validity:** Seasonal rates (Apr–Sep, Oct–Mar). Confirm current tariff before quoting clients.\n• **Booking Window:** Groups — 30 days advance recommended; FIT — 7 days. Last-minute subject to availability.\n• **Payment Terms:** Net 30 days for approved partners; 50% advance for new partners/groups >10 rooms.\n• **Cancellation:** FIT — 7 days free; Group — 21 days free; Peak season (Jun–Aug) stricter terms apply.\n• **Meal Plan Changes:** 24 hrs notice for MAP/AP adjustments; no refund for unused meals.\n• **Driver/Guide Rooms:** Available at 50% of CP rate (subject to availability).\n• **Exclusivity:** No territorial exclusivity; we welcome multiple partners.\n• **Compliance:** GST-compliant invoices, TDS deduction as applicable, PAN/GSTIN required.\n• **Sustainability:** We encourage partners to promote responsible tourism — no single-use plastic, respect local culture, support local economy.',
            sortOrder: 5
        },
        stay_cta: {
            sectionKey: 'stay_cta',
            sectionType: 'cta_banner',
            heading: 'Ready to Partner? Let\'s Connect.',
            subheading: 'Our B2B team responds within 4 hours during business days. Share your requirements and we\'ll send a custom rate sheet and property fact pack.',
            body: null,
            ctaLabel: 'Submit B2B Enquiry',
            ctaUrl: '#b2bEnquiry',
            sortOrder: 6
        }
    }
};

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

    // 1b. ContentSections for Guide Pages (100% editable via Admin)
    console.log('  Seeding ContentSections for tourism guide pages...');
    const guidePageSlugs = [
        'explore-kargil',
        'suru-valley-travel-guide',
        'kargil-to-zanskar',
        'apricot-blossom-kargil',
        'autumn-in-kargil',
        'hunderman-loc-village',
        'taxi-services-kargil',
        'b2b-partnership'
    ];
    for (const slug of guidePageSlugs) {
        const page = await prisma.page.findUnique({ where: { slug } });
        if (!page) continue;
        const sections = GUIDE_PAGE_SECTIONS[slug];
        if (!sections) continue;
        for (const [sectionKey, sectionData] of Object.entries(sections)) {
            await prisma.contentSection.upsert({
                where: { pageId_sectionKey: { pageId: page.id, sectionKey } },
                update: {},
                create: { ...sectionData, pageId: page.id, isPublished: true }
            });
        }
    }
    console.log(`  Seeded ContentSections for ${guidePageSlugs.length} guide pages.`);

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

