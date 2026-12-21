// ==============================================================================
// Rangyul Group of Hotels — Graceful Public CMS Hydrator
// Preserves 100% of original DOM & visual layout with zero layout shift.
// Always fetches fresh DB state (cache: 'no-store') and updates exact DOM nodes.
// ==============================================================================

(function () {
    'use strict';

    const API_BASE = window.RANGYUL_API_BASE || '/api/v1';

    function esc(str) {
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function getCurrentSlug() {
        const raw = window.location.pathname.replace(/\/+$/, '').replace(/\.html$/, '');
        if (!raw || raw === '' || raw === '/index') return 'index';
        return raw.replace(/^\//, '');
    }

    function applySeoMetadata(page) {
        if (!page) return;
        if (page.title && document.title !== page.title) {
            document.title = page.title;
        }
        if (page.metaDescription) {
            const meta = document.querySelector('meta[name="description"]');
            if (meta && meta.getAttribute('content') !== page.metaDescription) {
                meta.setAttribute('content', page.metaDescription);
            }
        }
    }

    function applyHeroSlides(heroSlides) {
        if (!Array.isArray(heroSlides) || !heroSlides.length) return;
        const slideEls = document.querySelectorAll('.hero-slider .hero-slide');
        heroSlides.forEach((slide, idx) => {
            if (slideEls[idx] && slide.mediaAsset?.publicUrl) {
                slideEls[idx].style.backgroundImage = `url('${slide.mediaAsset.publicUrl}')`;
            }
        });
    }

    function applyContentSections(slug, sections) {
        if (!Array.isArray(sections) || !sections.length) return;
        const hero = sections.find((s) => s.sectionKey === 'hero' && s.isPublished);
        if (hero && slug === 'index') {
            const brandPart = document.querySelector('.hero-brand-part');
            const brandSub = document.querySelector('.hero-brand-sub');
            const pretext = document.querySelector('.hero-pretext');
            const ctaBtn = document.querySelector('.hero-quick-book-btn');

            if (hero.heading && brandPart && brandSub) {
                const words = hero.heading.trim().split(/\s+/);
                brandPart.textContent = words[0] || hero.heading;
                brandSub.textContent = words.slice(1).join(' ');
            }
            if (hero.subheading && pretext) {
                pretext.textContent = hero.subheading;
            }
            if (hero.ctaLabel && ctaBtn) {
                const icon = ctaBtn.querySelector('i');
                ctaBtn.textContent = '';
                if (icon) {
                    ctaBtn.appendChild(icon);
                    ctaBtn.appendChild(document.createTextNode(' ' + hero.ctaLabel));
                } else {
                    ctaBtn.textContent = hero.ctaLabel;
                }
            }
        }

        if (slug === 'index') {
            const customSections = sections.filter((s) => s.sectionKey !== 'hero' && s.isPublished);
            const anchor = document.querySelector('.properties-section');
            document.querySelectorAll('[data-cms-dynamic="true"]').forEach((el) => el.remove());

            if (anchor && customSections.length) {
                customSections.forEach((sec) => {
                    const wrapper = document.createElement('section');
                    wrapper.className = 'section';
                    wrapper.setAttribute('data-cms-dynamic', 'true');
                    wrapper.setAttribute('data-cms-section', sec.sectionKey);
                    wrapper.style.padding = '56px 20px';
                    wrapper.style.background = sec.sectionType === 'text_banner' ? 'rgba(212, 175, 55, 0.05)' : 'transparent';

                    const container = document.createElement('div');
                    container.className = 'container';
                    container.style.maxWidth = '1100px';
                    container.style.margin = '0 auto';
                    container.style.textAlign = 'center';

                    if (sec.heading) {
                        const h2 = document.createElement('h2');
                        h2.className = 'section-title';
                        h2.textContent = sec.heading;
                        container.appendChild(h2);
                    }
                    if (sec.subheading) {
                        const sub = document.createElement('p');
                        sub.className = 'section-subtitle';
                        sub.style.marginBottom = '16px';
                        sub.textContent = sec.subheading;
                        container.appendChild(sub);
                    }
                    if (sec.body) {
                        const p = document.createElement('p');
                        p.style.maxWidth = '820px';
                        p.style.margin = '0 auto 20px';
                        p.style.lineHeight = '1.7';
                        p.textContent = sec.body;
                        container.appendChild(p);
                    }
                    if (sec.ctaLabel && sec.ctaUrl) {
                        const a = document.createElement('a');
                        a.href = sec.ctaUrl;
                        a.className = 'nav-cta';
                        a.style.display = 'inline-block';
                        a.style.padding = '12px 26px';
                        a.style.borderRadius = '6px';
                        a.style.fontWeight = '700';
                        a.textContent = sec.ctaLabel;
                        container.appendChild(a);
                    }

                    wrapper.appendChild(container);
                    anchor.parentNode.insertBefore(wrapper, anchor);
                });
            }
        }
    }

    function applyHomepageProperties(hotels) {
        if (!Array.isArray(hotels)) return;
        const cards = document.querySelectorAll('.properties-grid .property-card');
        if (!cards.length) return;

        cards.forEach((card) => {
            const href = (card.getAttribute('href') || '').replace(/^\//, '').replace(/\.html$/, '');
            const hotel = hotels.find((h) => h.slug === href);
            if (!hotel) return;

            card.style.display = hotel.isPublished ? '' : 'none';
            if (!hotel.isPublished) return;

            const nameEl = card.querySelector('.property-name');
            const locEl = card.querySelector('.property-location');
            const tagEl = card.querySelector('.property-tag');
            const descEl = card.querySelector('.property-description p');
            const slider = card.querySelector('.property-slider');
            const emptyNotice = card.querySelector('.property-empty-photo');

            if (nameEl && hotel.name) {
                const cardTitle = (hotel.slug === 'sky-line-hotel-kargil' && hotel.name.trim() === 'Sky Line Hotel Kargil')
                    ? 'SKY LINE HOTEL'
                    : hotel.name.toUpperCase();
                nameEl.textContent = cardTitle;
            }
            if (locEl && hotel.locationLabel) locEl.textContent = hotel.locationLabel;
            if (tagEl && hotel.categoryLabel) tagEl.textContent = hotel.categoryLabel;
            if (descEl && hotel.shortDescription) descEl.textContent = hotel.shortDescription;

            if (slider && Array.isArray(hotel.galleryImages)) {
                const cardSlides = hotel.galleryImages
                    .filter((g) => g.category === 'homepage_card' && g.isPublished && g.mediaAsset?.publicUrl)
                    .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

                const slideUrls = cardSlides.length
                    ? cardSlides.map((g) => g.mediaAsset.publicUrl)
                    : (hotel.homepageImageUrl ? [hotel.homepageImageUrl] : []);

                slider.innerHTML = '';
                if (slideUrls.length > 0) {
                    slideUrls.forEach((url, idx) => {
                        const slideDiv = document.createElement('div');
                        slideDiv.className = idx === 0 ? 'property-slide active' : 'property-slide';
                        slideDiv.style.backgroundImage = `url('${url}')`;
                        slider.appendChild(slideDiv);
                    });
                    if (emptyNotice) emptyNotice.style.display = 'none';
                } else {
                    const slideDiv = document.createElement('div');
                    slideDiv.className = 'property-slide active';
                    slider.appendChild(slideDiv);
                    if (emptyNotice) emptyNotice.style.display = 'flex';
                }

                if (typeof window.initPropertySlider === 'function') {
                    window.initPropertySlider(card);
                }
            } else {
                const firstSlide = card.querySelector('.property-slide.active') || card.querySelector('.property-slide');
                if (firstSlide && hotel.homepageImageUrl) {
                    firstSlide.style.backgroundImage = `url('${hotel.homepageImageUrl}')`;
                    if (emptyNotice) emptyNotice.style.display = 'none';
                }
            }
        });

        document.querySelectorAll('.map-property-card[data-location]').forEach((mc) => {
            const hotel = hotels.find((h) => h.slug === mc.dataset.location);
            if (!hotel) return;
            if (hotel.latitude != null) mc.setAttribute('data-lat', String(hotel.latitude));
            if (hotel.longitude != null) mc.setAttribute('data-lng', String(hotel.longitude));
            const mUrl = hotel.mapsUrl || hotel.directionsUrl;
            if (mUrl) mc.setAttribute('data-maps-url', mUrl);
        });
    }

    function ensureGalleryLightbox(galleryGrid) {
        if (!galleryGrid || galleryGrid.dataset.lightboxBound === '1') return;
        galleryGrid.dataset.lightboxBound = '1';

        let modal = document.querySelector('.gallery-modal');
        const hasStaticLightbox = Boolean(modal);
        if (!modal) {
            modal = document.createElement('div');
            modal.className = 'gallery-modal';
            modal.innerHTML = `
                <div class="gallery-modal-content">
                    <button class="gallery-modal-close" aria-label="Close gallery">
                        <i class="fas fa-times"></i>
                    </button>
                    <img class="gallery-modal-img" src="" alt="">
                    <div class="gallery-modal-caption"></div>
                </div>
            `;
            document.body.appendChild(modal);

            const closeBtn = modal.querySelector('.gallery-modal-close');
            const closeModal = () => {
                modal.style.opacity = '0';
                modal.classList.remove('active');
                setTimeout(() => {
                    modal.style.display = 'none';
                    document.body.style.overflow = '';
                }, 300);
            };

            if (closeBtn) closeBtn.addEventListener('click', closeModal);
            modal.addEventListener('click', (e) => {
                if (e.target === modal) closeModal();
            });
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && modal.classList.contains('active')) closeModal();
            });
        }

        const modalImg = modal.querySelector('.gallery-modal-img');
        const modalCaption = modal.querySelector('.gallery-modal-caption');

        galleryGrid.addEventListener('click', (e) => {
            const item = e.target.closest('.gallery-item');
            if (!item || (hasStaticLightbox && item.dataset.dynamicGallery !== '1')) return;
            const img = item.querySelector('img');
            if (!img || !img.src) return;
            const captionText = item.querySelector('.gallery-text')?.textContent || img.alt || '';
            if (modalImg) {
                modalImg.src = img.src;
                modalImg.alt = captionText;
            }
            if (modalCaption) modalCaption.textContent = captionText;
            modal.style.display = 'flex';
            setTimeout(() => {
                modal.style.opacity = '1';
                modal.classList.add('active');
                document.body.style.overflow = 'hidden';
            }, 10);
        });
    }

    function applyPropertyPage(slug, hotels) {
        if (!Array.isArray(hotels)) return;
        const hotel = hotels.find((h) => h.slug === slug);
        if (!hotel) return;

        // Property hero title, subtitle & photo
        const heroTitle = document.querySelector('.hotel-hero .hotel-hero-title');
        const heroSub = document.querySelector('.hotel-hero .hotel-hero-subtitle');
        if (heroTitle && hotel.name) heroTitle.textContent = hotel.name.toUpperCase();
        if (heroSub && hotel.tagline) heroSub.textContent = hotel.tagline;

        const heroEl = document.querySelector('.hotel-hero');
        if (heroEl) {
            const heroImg = heroEl.querySelector('img.hotel-hero-image, .hotel-hero-bg img');
            if (heroImg) {
                if (hotel.mainImageUrl) {
                    heroImg.setAttribute('src', hotel.mainImageUrl);
                    heroImg.style.display = '';
                } else if (!heroImg.getAttribute('src')) {
                    heroImg.style.display = 'none';
                }
            } else if (hotel.mainImageUrl) {
                const heroBg = heroEl.querySelector('.hero-bg, .hotel-hero-bg');
                if (heroBg) heroBg.style.backgroundImage = `url('${hotel.mainImageUrl}')`;
            }
        }

        // Property cover photograph (.about-hotel-section .about-image img)
        const aboutGrid = document.querySelector('.about-hotel-section .about-grid');
        const aboutImgWrap = document.querySelector('.about-hotel-section .about-image');
        const coverImg = document.querySelector('.about-hotel-section img');
        if (coverImg) {
            if (hotel.coverImageUrl) {
                coverImg.setAttribute('src', hotel.coverImageUrl);
                if (aboutImgWrap) aboutImgWrap.style.display = '';
                if (aboutGrid) aboutGrid.classList.remove('single-col');
            } else if (!coverImg.getAttribute('src')) {
                if (aboutImgWrap) aboutImgWrap.style.display = 'none';
                if (aboutGrid) aboutGrid.classList.add('single-col');
            }
        }

        // Property description, feedback & location description
        if (hotel.description) {
            const aboutDesc = document.querySelector('.about-hotel-section [data-cms-prop="description"], .about-hotel-section .about-description, .about-hotel-section .about-text .about-lead');
            if (aboutDesc) aboutDesc.textContent = hotel.description;
        }
        const fbEl = document.querySelector('[data-cms-prop="guestFeedback"]');
        if (fbEl && hotel.guestFeedback) fbEl.textContent = hotel.guestFeedback;
        const locDescEl = document.querySelector('[data-cms-prop="locationDescription"]');
        if (locDescEl && hotel.locationDescription) locDescEl.textContent = hotel.locationDescription;

        // Property contact details (Address, Phone, Email)
        const contactDetails = document.querySelectorAll('.contact-details-grid .contact-detail');
        if (contactDetails.length) {
            if (hotel.address && contactDetails[0]) {
                const addrP = contactDetails[0].querySelector('.contact-text p');
                if (addrP) addrP.textContent = hotel.address;
            }
            if (hotel.phone && contactDetails[1]) {
                const telA = contactDetails[1].querySelector('a[href^="tel:"]');
                if (telA) {
                    telA.setAttribute('href', `tel:${hotel.phone.replace(/\s+/g, '')}`);
                    telA.textContent = hotel.phone;
                }
            }
            if (hotel.email && contactDetails[2]) {
                const mailA = contactDetails[2].querySelector('a[href^="mailto:"]');
                if (mailA) {
                    mailA.setAttribute('href', `mailto:${hotel.email}`);
                    mailA.textContent = hotel.email;
                }
            }
        }

        // Property Google Maps & WhatsApp links
        const mapLink = hotel.mapsUrl || hotel.directionsUrl;
        if (mapLink) {
            document.querySelectorAll('a.map-btn, a[href*="maps.app.goo.gl"], a[href*="maps.google.com"], a[href*="google.com/maps"]').forEach((a) => {
                a.setAttribute('href', mapLink);
            });
        }
        if (hotel.directionsUrl) {
            document.querySelectorAll('a[href*="google.com/maps/dir"]').forEach((a) => {
                a.setAttribute('href', hotel.directionsUrl);
            });
        }
        if (hotel.whatsapp) {
            const waClean = hotel.whatsapp.replace(/[^\d]/g, '');
            if (waClean) {
                document.querySelectorAll('a[href*="wa.me/"]').forEach((a) => {
                    a.setAttribute('href', `https://wa.me/${waClean}`);
                });
            }
        }

        // Property location label in header/footer
        const footerBrand = document.querySelector('.footer-brand-name');
        const footerLoc = document.querySelector('.footer-location');
        if (footerBrand && hotel.name) footerBrand.textContent = hotel.name;
        if (footerLoc && hotel.locationLabel) footerLoc.textContent = `${hotel.locationLabel} | Ladakh`;

        function getFeatureIcon(text) {
            const t = String(text || '').toLowerCase();
            if (t.includes('bed')) return 'fas fa-bed';
            if (t.includes('washroom') || t.includes('bath')) return 'fas fa-bath';
            if (t.includes('geyser') || t.includes('shower') || t.includes('water')) return 'fas fa-shower';
            if (t.includes('seat') || t.includes('chair') || t.includes('sofa')) return 'fas fa-couch';
            if (t.includes('wifi') || t.includes('wi-fi')) return 'fas fa-wifi';
            if (t.includes('balcony') || t.includes('mountain') || t.includes('view')) return 'fas fa-mountain';
            if (t.includes('guest')) return 'fas fa-user-friends';
            if (t.includes('park')) return 'fas fa-parking';
            return 'fas fa-check';
        }

        // Accommodations / Rooms (supports both static cards and dynamic grids)
        const dynamicRoomsGrid = document.getElementById('dynamicRoomsGrid');
        const roomsEmptyNotice = document.getElementById('roomsEmptyNotice');
        if (dynamicRoomsGrid && Array.isArray(hotel.accommodations)) {
            const publishedRooms = hotel.accommodations.filter((a) => a.isPublished);
            if (publishedRooms.length === 0) {
                dynamicRoomsGrid.innerHTML = '';
                if (roomsEmptyNotice) roomsEmptyNotice.style.display = '';
            } else {
                if (roomsEmptyNotice) roomsEmptyNotice.style.display = 'none';
                dynamicRoomsGrid.innerHTML = '';
                publishedRooms.forEach((acc) => {
                    const card = document.createElement('div');
                    card.className = 'room-card';

                    const hasImg = Boolean(acc.imageAsset?.publicUrl);
                    if (hasImg) {
                        const imgWrap = document.createElement('div');
                        imgWrap.className = 'room-image-container';
                        const img = document.createElement('img');
                        img.className = 'room-image';
                        img.src = acc.imageAsset.publicUrl;
                        img.alt = acc.imageAsset.altText || acc.name;
                        imgWrap.appendChild(img);

                        const overlay = document.createElement('div');
                        overlay.className = 'room-overlay';
                        const tag = document.createElement('div');
                        tag.className = 'room-tag';
                        tag.textContent = acc.categoryTag;
                        overlay.appendChild(tag);
                        imgWrap.appendChild(overlay);
                        card.appendChild(imgWrap);
                    }

                    const content = document.createElement('div');
                    content.className = 'room-content';

                    if (!hasImg && acc.categoryTag) {
                        const tag = document.createElement('div');
                        tag.className = 'room-tag';
                        tag.textContent = acc.categoryTag;
                        content.appendChild(tag);
                    }

                    const h3 = document.createElement('h3');
                    h3.className = 'room-name';
                    h3.textContent = acc.name;
                    content.appendChild(h3);

                    const p = document.createElement('p');
                    p.className = 'room-description';
                    p.textContent = acc.description;
                    content.appendChild(p);

                    let features = [];
                    try { features = typeof acc.featuresJson === 'string' ? JSON.parse(acc.featuresJson) : (acc.featuresJson || []); } catch { features = []; }
                    if (features.length) {
                        const fWrap = document.createElement('div');
                        fWrap.className = 'room-features';
                        features.forEach((ft) => {
                            const span = document.createElement('span');
                            span.className = 'room-feature';
                            const icon = document.createElement('i');
                            icon.className = getFeatureIcon(ft);
                            span.appendChild(icon);
                            span.appendChild(document.createTextNode(` ${ft}`));
                            fWrap.appendChild(span);
                        });
                        content.appendChild(fWrap);
                    }

                    const footer = document.createElement('div');
                    footer.className = 'room-footer';
                    const priceDiv = document.createElement('div');
                    priceDiv.className = 'room-price';
                    const priceSpan = document.createElement('span');
                    priceSpan.className = acc.pricePerNight ? 'price-amount' : 'price-inquiry';
                    priceSpan.textContent = acc.pricePerNight || 'Call for Direct Tariff';
                    priceDiv.appendChild(priceSpan);
                    footer.appendChild(priceDiv);

                    const cta = document.createElement('a');
                    cta.className = 'room-book-btn';
                    cta.href = `tel:${(hotel.phone || '+918899452417').replace(/\s+/g, '')}`;
                    const ctaLabel = document.createElement('span');
                    ctaLabel.textContent = 'Call to Inquire';
                    const ctaIcon = document.createElement('i');
                    ctaIcon.className = 'fas fa-arrow-right';
                    cta.appendChild(ctaLabel);
                    cta.appendChild(ctaIcon);
                    footer.appendChild(cta);

                    content.appendChild(footer);
                    card.appendChild(content);
                    dynamicRoomsGrid.appendChild(card);
                });
            }
        } else {
            const roomCards = document.querySelectorAll('.rooms-grid .room-card');
            if (roomCards.length && Array.isArray(hotel.accommodations)) {
                hotel.accommodations.forEach((acc, idx) => {
                    const card = roomCards[idx];
                    if (!card) return;
                    card.style.display = acc.isPublished ? '' : 'none';
                    if (!acc.isPublished) return;

                    const tagEl = card.querySelector('.room-tag');
                    const nameEl = card.querySelector('.room-name');
                    const descEl = card.querySelector('.room-description');
                    const priceEl = card.querySelector('.price-amount');
                    const imgEl = card.querySelector('.room-image-container img');

                    if (tagEl && acc.categoryTag) tagEl.textContent = acc.categoryTag;
                    if (nameEl && acc.name) nameEl.textContent = acc.name;
                    if (descEl && acc.description) descEl.textContent = acc.description;
                    if (priceEl && acc.pricePerNight) priceEl.textContent = acc.pricePerNight;
                    if (imgEl && acc.imageAsset?.publicUrl) {
                        imgEl.setAttribute('src', acc.imageAsset.publicUrl);
                        if (acc.imageAsset.altText) imgEl.setAttribute('alt', acc.imageAsset.altText);
                    }
                });
            }
        }

        // Dynamic Amenities (#dynamicAmenitiesGrid rendered using .amenity-category matching original properties)
        const dynAmenSection = document.getElementById('dynamicAmenitiesSection');
        const dynAmenGrid = document.getElementById('dynamicAmenitiesGrid');
        if (dynAmenSection && dynAmenGrid && Array.isArray(hotel.amenities)) {
            const pubAmen = hotel.amenities.filter((a) => a.isPublished);
            if (pubAmen.length) {
                dynAmenSection.style.display = '';
                dynAmenGrid.innerHTML = '';
                const categoryMeta = {
                    accommodation: { title: 'Accommodation', icon: 'fas fa-bed' },
                    facilities: { title: 'Facilities & Views', icon: 'fas fa-concierge-bell' },
                    connectivity: { title: 'Facilities & Views', icon: 'fas fa-concierge-bell' },
                    views: { title: 'Facilities & Views', icon: 'fas fa-concierge-bell' },
                    dining: { title: 'Dining & Breakfast', icon: 'fas fa-utensils' },
                    comfort: { title: 'Comfort & Care', icon: 'fas fa-spa' }
                };
                const groups = new Map();
                pubAmen.forEach((am) => {
                    const key = (am.category || 'facilities').toLowerCase();
                    const meta = categoryMeta[key] || { title: 'Amenities & Services', icon: am.iconClass || 'fas fa-concierge-bell' };
                    if (!groups.has(meta.title)) {
                        groups.set(meta.title, { icon: meta.icon, items: [] });
                    }
                    groups.get(meta.title).items.push(am);
                });
                groups.forEach((group, title) => {
                    const catCard = document.createElement('div');
                    catCard.className = 'amenity-category';

                    const iconWrap = document.createElement('div');
                    iconWrap.className = 'category-icon';
                    const icon = document.createElement('i');
                    icon.className = group.icon;
                    iconWrap.appendChild(icon);
                    catCard.appendChild(iconWrap);

                    const h3 = document.createElement('h3');
                    h3.className = 'category-title';
                    h3.textContent = title;
                    catCard.appendChild(h3);

                    const ul = document.createElement('ul');
                    ul.className = 'amenity-list';
                    group.items.forEach((am) => {
                        const li = document.createElement('li');
                        li.className = 'amenity-item';
                        const check = document.createElement('i');
                        check.className = 'fas fa-check-circle';
                        const span = document.createElement('span');
                        span.textContent = am.name;
                        li.appendChild(check);
                        li.appendChild(span);
                        ul.appendChild(li);
                    });
                    catCard.appendChild(ul);
                    dynAmenGrid.appendChild(catCard);
                });
            }
        }

        // Property Photo Gallery (.gallery-section .gallery-grid)
        const galleryEmptyNotice = document.getElementById('galleryEmptyNotice');
        if (Array.isArray(hotel.galleryImages)) {
            const propGallery = hotel.galleryImages.filter((g) => g.category !== 'property_hero' && g.category !== 'homepage_card' && g.isPublished);
            const galleryGrid = document.querySelector('.gallery-section .gallery-grid');
            if (galleryGrid) {
                ensureGalleryLightbox(galleryGrid);
                if (propGallery.length === 0) {
                    if (galleryEmptyNotice) galleryEmptyNotice.style.display = '';
                } else {
                    if (galleryEmptyNotice) galleryEmptyNotice.style.display = 'none';
                    const existingItems = galleryGrid.querySelectorAll('.gallery-item');
                    propGallery.forEach((g, idx) => {
                        if (!g.mediaAsset?.publicUrl) return;
                        const labelText = g.title || g.mediaAsset.altText || hotel.name;
                        if (existingItems[idx]) {
                            existingItems[idx].style.display = '';
                            const img = existingItems[idx].querySelector('img');
                            if (img) {
                                img.setAttribute('src', g.mediaAsset.publicUrl);
                                img.setAttribute('alt', labelText);
                            }
                            const txtEl = existingItems[idx].querySelector('.gallery-text');
                            if (txtEl) txtEl.textContent = labelText;
                        } else {
                            const div = document.createElement('div');
                            div.className = 'gallery-item';
                            div.dataset.dynamicGallery = '1';

                            const img = document.createElement('img');
                            img.src = g.mediaAsset.publicUrl;
                            img.alt = labelText;
                            div.appendChild(img);

                            const overlay = document.createElement('div');
                            overlay.className = 'gallery-overlay';
                            const textDiv = document.createElement('div');
                            textDiv.className = 'gallery-text';
                            textDiv.textContent = labelText;
                            overlay.appendChild(textDiv);
                            div.appendChild(overlay);

                            galleryGrid.appendChild(div);
                        }
                    });
                    for (let j = propGallery.length; j < existingItems.length; j++) {
                        existingItems[j].style.display = 'none';
                    }
                }
            }
        }
    }

    const TOURISM_GUIDE_SLUGS = new Set([
        'explore-kargil',
        'suru-valley-travel-guide',
        'kargil-to-zanskar',
        'apricot-blossom-kargil',
        'autumn-in-kargil',
        'hunderman-loc-village',
        'taxi-services-kargil',
        'b2b-partnership'
    ]);

    function renderTourismMarkdown(text) {
        const lines = String(text || '').split(/\r?\n/);
        const html = [];
        let inList = false;
        const formatInline = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

        for (const raw of lines) {
            const line = raw.trim();
            if (!line) {
                if (inList) { html.push('</ul>'); inList = false; }
                continue;
            }
            if (line.startsWith('## ')) {
                if (inList) { html.push('</ul>'); inList = false; }
                html.push(`<h3>${formatInline(line.slice(3))}</h3>`);
            } else if (line.startsWith('### ')) {
                if (inList) { html.push('</ul>'); inList = false; }
                html.push(`<h4>${formatInline(line.slice(4))}</h4>`);
            } else if (line.startsWith('- ') || line.startsWith('• ')) {
                if (!inList) { html.push('<ul>'); inList = true; }
                html.push(`<li>${formatInline(line.slice(2))}</li>`);
            } else {
                if (inList) { html.push('</ul>'); inList = false; }
                html.push(`<p>${formatInline(line)}</p>`);
            }
        }
        if (inList) html.push('</ul>');
        return html.join('\n');
    }

    function applyTourismGuidePage(slug, page, guideGallery) {
        if (!TOURISM_GUIDE_SLUGS.has(slug) && !document.body?.dataset?.cmsPage) return;
        const sections = Array.isArray(page?.sections) ? page.sections : [];

        const hero = sections.find((s) => s.sectionKey === 'hero' && s.isPublished);
        if (hero) {
            const heroEl = document.querySelector('.tourism-hero, .guide-hero');
            if (heroEl && hero.imageUrl) {
                heroEl.style.backgroundImage = `url('${hero.imageUrl}')`;
            }
            const h1 = document.querySelector('.tourism-hero h1, .guide-hero-title');
            if (h1 && hero.heading) {
                h1.textContent = hero.heading;
            }
            const lead = document.querySelector('.tourism-hero .lead, .guide-hero-subtitle');
            if (lead && hero.subheading) {
                lead.textContent = hero.subheading;
            }
            if (hero.ctaLabel && hero.ctaUrl) {
                const cta = document.querySelector('.tourism-hero-actions a.btn-gold');
                if (cta) {
                    cta.textContent = hero.ctaLabel;
                    cta.setAttribute('href', hero.ctaUrl);
                }
            }
        }

        const quickFacts = sections.find((s) => s.sectionKey === 'quick_facts' && s.isPublished);
        if (quickFacts && quickFacts.body) {
            const factsGrid = document.querySelector('.facts-strip .facts-grid');
            if (factsGrid && quickFacts.body.includes('|')) {
                const parts = quickFacts.body.split('|').map((p) => p.trim()).filter(Boolean);
                const boxes = factsGrid.querySelectorAll('.fact-box');
                parts.forEach((part, idx) => {
                    const colon = part.indexOf(':');
                    if (colon > 0 && boxes[idx]) {
                        const lbl = boxes[idx].querySelector('.fact-label');
                        const val = boxes[idx].querySelector('.fact-value');
                        if (lbl) lbl.textContent = part.slice(0, colon).trim();
                        if (val) val.textContent = part.slice(colon + 1).trim();
                    }
                });
            }
        }

        ['overview', 'itinerary', 'advisory'].forEach((key) => {
            const sec = sections.find((s) => s.sectionKey === key && s.isPublished);
            const target = document.querySelector(`[data-cms-section="${key}"]`);
            if (!sec || !target) return;

            const wasEdited = sec.updatedAt && sec.createdAt && (new Date(sec.updatedAt).getTime() - new Date(sec.createdAt).getTime() > 2000);
            if (!wasEdited && !sec.imageUrl) return;

            const container = target.querySelector('.tourism-container') || target;
            if (wasEdited && sec.body) {
                container.innerHTML = `
                    <div class="editorial-card">
                        ${sec.heading ? `<h2>${esc(sec.heading)}</h2>` : ''}
                        ${sec.subheading ? `<p style="color:var(--luxury-gold-light);margin-bottom:16px;">${esc(sec.subheading)}</p>` : ''}
                        ${sec.imageUrl ? `<img src="${esc(sec.imageUrl)}" alt="${esc(sec.heading || slug)}" style="width:100%;max-height:380px;object-fit:cover;border-radius:10px;margin-bottom:18px;">` : ''}
                        <div class="cms-section-body">${renderTourismMarkdown(sec.body)}</div>
                    </div>
                `;
            } else if (sec.imageUrl) {
                let img = container.querySelector('.cms-section-banner-img');
                if (!img) {
                    img = document.createElement('img');
                    img.className = 'cms-section-banner-img';
                    img.style.cssText = 'width:100%;max-height:360px;object-fit:cover;border-radius:12px;margin-bottom:22px;border:1px solid rgba(212,175,55,0.2);';
                    container.insertBefore(img, container.firstChild);
                }
                img.src = sec.imageUrl;
                img.alt = sec.heading || slug;
            }
        });

        const stayCta = sections.find((s) => s.sectionKey === 'stay_cta' && s.isPublished);
        if (stayCta) {
            const banner = document.querySelector('.stay-cta-banner, .guide-cta-banner');
            if (banner) {
                const h = banner.querySelector('h2, .guide-cta-title');
                const p = banner.querySelector('p, .guide-cta-text');
                const a = banner.querySelector('a.btn-gold, a.guide-btn-primary');
                if (h && stayCta.heading) h.textContent = stayCta.heading;
                if (p && stayCta.subheading) p.textContent = stayCta.subheading;
                if (a && stayCta.ctaLabel) a.textContent = stayCta.ctaLabel;
                if (a && stayCta.ctaUrl) a.setAttribute('href', stayCta.ctaUrl);
            }
        }

        // Guide Photo Gallery (with lightbox)
        if (Array.isArray(guideGallery) && guideGallery.length > 0) {
            const publishedPhotos = guideGallery.filter((g) => g.isPublished && g.mediaAsset?.publicUrl);
            if (publishedPhotos.length > 0) {
                let gallerySection = document.querySelector('[data-cms-gallery]');
                if (!gallerySection) {
                    gallerySection = document.createElement('section');
                    gallerySection.className = 'tourism-section alt-bg gallery-section';
                    gallerySection.setAttribute('data-cms-gallery', 'true');
                    gallerySection.innerHTML = `
                        <div class="tourism-container">
                            <div class="section-header-center">
                                <h2>Photo Gallery</h2>
                                <p>Curated photographs from this Kargil destination — click any photo to enlarge.</p>
                            </div>
                            <div class="gallery-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:18px;"></div>
                        </div>
                    `;
                    const staySec = document.querySelector('[data-cms-section="stay_cta"]')?.closest('section') || document.querySelector('.stay-cta-banner')?.closest('section');
                    const mainEl = document.querySelector('main');
                    if (staySec && staySec.parentNode) {
                        staySec.parentNode.insertBefore(gallerySection, staySec);
                    } else if (mainEl) {
                        mainEl.appendChild(gallerySection);
                    }
                }
                const grid = gallerySection.querySelector('.gallery-grid');
                if (grid) {
                    grid.innerHTML = '';
                    publishedPhotos.forEach((g) => {
                        const labelText = g.caption || g.title || g.mediaAsset.altText || 'Kargil Tourism';
                        const item = document.createElement('div');
                        item.className = 'gallery-item';
                        item.dataset.dynamicGallery = '1';
                        item.style.cssText = 'position:relative;border-radius:12px;overflow:hidden;cursor:pointer;aspect-ratio:4/3;border:1px solid rgba(212,175,55,0.2);';

                        const img = document.createElement('img');
                        img.src = g.mediaAsset.publicUrl;
                        img.alt = labelText;
                        img.loading = 'lazy';
                        img.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;';
                        item.appendChild(img);

                        const overlay = document.createElement('div');
                        overlay.className = 'gallery-overlay';
                        const txt = document.createElement('div');
                        txt.className = 'gallery-text';
                        txt.textContent = labelText;
                        overlay.appendChild(txt);
                        item.appendChild(overlay);
                        grid.appendChild(item);
                    });
                    gallerySection.style.display = '';
                    ensureGalleryLightbox(grid);
                }
            }
        }
    }

    function applyGlobalSettings(slug, settings) {
        if (!settings) return;
        const isPropertyPage = [
            'hotel-rangyul',
            'rangyul-resort',
            'galaxy-hotel',
            'sky-line-hotel-kargil',
            'zara-guest-house'
        ].includes(slug);

        if (!isPropertyPage && settings.contact_phone) {
            const telClean = settings.contact_phone.replace(/\s+/g, '');
            document.querySelectorAll('a[href^="tel:"]').forEach((a) => {
                a.setAttribute('href', `tel:${telClean}`);
                if (a.textContent.trim().startsWith('+') || a.textContent.includes('88994')) {
                    a.textContent = settings.contact_phone;
                }
            });
        }
        if (!isPropertyPage && settings.contact_email) {
            document.querySelectorAll('a[href^="mailto:"]').forEach((a) => {
                a.setAttribute('href', `mailto:${settings.contact_email}`);
                if (a.textContent.includes('@')) {
                    a.textContent = settings.contact_email;
                }
            });
        }
        if (settings.social_instagram) {
            document.querySelectorAll('a[href*="instagram.com"]').forEach((a) => {
                a.setAttribute('href', settings.social_instagram);
            });
        }
        if (settings.social_facebook) {
            document.querySelectorAll('a[href*="facebook.com"]').forEach((a) => {
                a.setAttribute('href', settings.social_facebook);
            });
        }
        if (!isPropertyPage && settings.directions_url) {
            document.querySelectorAll('footer a[href*="google.com/maps"], footer a[href*="maps.google.com"], .contact-page a[href*="google.com/maps"], .contact-page a[href*="maps.google.com"], a#directionsBtn, a.map-visual-box').forEach((a) => {
                a.setAttribute('href', settings.directions_url);
            });
        }
    }

    async function hydrate() {
        const slug = getCurrentSlug();
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 4000);

        try {
            const res = await fetch(`${API_BASE}/public/bootstrap/${encodeURIComponent(slug)}?t=${Date.now()}`, {
                signal: controller.signal,
                cache: 'no-store',
                headers: { Accept: 'application/json' }
            });
            clearTimeout(timer);
            if (!res.ok) return;

            const json = await res.json();
            if (!json || !json.success || !json.data) return;

            const { page, hotels, settings, heroSlides, guideGallery } = json.data;
            applySeoMetadata(page);
            applyHeroSlides(heroSlides);
            applyContentSections(slug, page?.sections);
            if (slug === 'index') applyHomepageProperties(hotels);
            applyPropertyPage(slug, hotels);
            applyTourismGuidePage(slug, page, guideGallery);
            applyGlobalSettings(slug, settings);
        } catch {
            clearTimeout(timer);
        }
    }

    function initHeroStatsCounter() {
        const slug = getCurrentSlug();
        if (['hotel-rangyul', 'rangyul-resort', 'galaxy-hotel'].includes(slug)) return;
        const statNumbers = document.querySelectorAll('.hotel-hero-stats .stat-number[data-value]');
        statNumbers.forEach((stat) => {
            const targetValue = parseFloat(stat.getAttribute('data-value'));
            if (Number.isNaN(targetValue)) return;
            const isDecimal = targetValue % 1 !== 0;
            const duration = 1500;
            const stepTime = 40;
            const steps = Math.max(1, Math.round(duration / stepTime));
            const increment = targetValue / steps;
            let currentValue = 0;
            let stepCount = 0;

            const timer = setInterval(() => {
                stepCount += 1;
                currentValue += increment;
                if (stepCount >= steps) {
                    currentValue = targetValue;
                    clearInterval(timer);
                }
                stat.textContent = isDecimal ? currentValue.toFixed(1) : Math.floor(currentValue);
            }, stepTime);
        });
    }

    function ensureTourismNavigation() {
        const navMenu = document.querySelector('.nav-menu');
        if (!navMenu) return;

        const currentSlug = getCurrentSlug();
        const isTourismRoute = TOURISM_GUIDE_SLUGS.has(currentSlug) || currentSlug === 'blog' || currentSlug.startsWith('destinations/') || currentSlug.startsWith('blog/');

        if (!navMenu.querySelector('.nav-dropdown')) {
            const contactLink = navMenu.querySelector('.nav-cta');
            const dropdown = document.createElement('div');
            dropdown.className = 'nav-dropdown';
            dropdown.innerHTML = `
            <button type="button" class="nav-explore-btn" aria-expanded="false" aria-haspopup="true" aria-controls="exploreKargilMenu">
                <i class="fas fa-compass"></i>
                <span>Explore Kargil</span>
                <i class="fas fa-chevron-down" style="font-size:10px;transition:transform 0.25s ease;"></i>
            </button>
            <div class="nav-dropdown-menu grouped" id="exploreKargilMenu" role="menu">
                <div class="nav-dropdown-group">
                    <div class="nav-dropdown-group-title"><i class="fas fa-map-marked-alt"></i> Tourist Destinations</div>
                    <div class="nav-dropdown-group-links">
                        <a href="/explore-kargil" role="menuitem"><i class="fas fa-mountain"></i> All Destinations Directory</a>
                        <a href="/suru-valley-travel-guide" role="menuitem"><i class="fas fa-water"></i> Suru Valley Complete Guide</a>
                        <a href="/kargil-to-zanskar" role="menuitem"><i class="fas fa-route"></i> Kargil to Zanskar (Padum)</a>
                        <a href="/hunderman-loc-village" role="menuitem"><i class="fas fa-landmark"></i> LOC Hunderman Heritage</a>
                    </div>
                </div>
                <div class="nav-dropdown-group">
                    <div class="nav-dropdown-group-title"><i class="fas fa-calendar-alt"></i> Seasonal Experiences</div>
                    <div class="nav-dropdown-group-links">
                        <a href="/apricot-blossom-kargil" role="menuitem"><i class="fas fa-spa"></i> Apricot Blossom (Mar–Apr)</a>
                        <a href="/autumn-in-kargil" role="menuitem"><i class="fas fa-leaf"></i> Autumn in Kargil (Oct–Nov)</a>
                    </div>
                </div>
                <div class="nav-dropdown-divider major"></div>
                <div class="nav-dropdown-group">
                    <div class="nav-dropdown-group-title"><i class="fas fa-concierge-bell"></i> Travel Services</div>
                    <div class="nav-dropdown-group-links">
                        <a href="/taxi-services-kargil" role="menuitem"><i class="fas fa-taxi"></i> Taxi &amp; Transport Fares</a>
                        <a href="/blog" role="menuitem"><i class="fas fa-newspaper"></i> Travel Blog &amp; Road Updates</a>
                        <a href="/b2b-partnership" role="menuitem"><i class="fas fa-handshake"></i> B2B Travel Trade</a>
                    </div>
                </div>
            </div>
        `;
        const toggle = dropdown.querySelector('.nav-explore-btn');
        const menu = dropdown.querySelector('.nav-dropdown-menu');
        const chevron = toggle.querySelector('.fa-chevron-down');
        
        toggle.addEventListener('click', (e) => {
            if (window.innerWidth <= 1180) {
                e.preventDefault();
                dropdown.classList.toggle('open');
                const isOpen = dropdown.classList.contains('open');
                toggle.setAttribute('aria-expanded', isOpen);
                if (chevron) {
                    chevron.style.transform = isOpen ? 'rotate(180deg)' : 'rotate(0deg)';
                }
            } else {
                window.location.href = '/explore-kargil';
            }
        });
        
        // Close dropdown when clicking outside on desktop
        document.addEventListener('click', (e) => {
            if (window.innerWidth > 1180 && !dropdown.contains(e.target)) {
                dropdown.classList.remove('open');
                toggle.setAttribute('aria-expanded', 'false');
                if (chevron) {
                    chevron.style.transform = 'rotate(0deg)';
                }
            }
        });
        
        // Keyboard navigation
        toggle.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                if (window.innerWidth <= 1180) {
                    dropdown.classList.toggle('open');
                    const isOpen = dropdown.classList.contains('open');
                    toggle.setAttribute('aria-expanded', isOpen);
                    if (chevron) {
                        chevron.style.transform = isOpen ? 'rotate(180deg)' : 'rotate(0deg)';
                    }
                } else {
                    window.location.href = '/explore-kargil';
                }
            } else if (e.key === 'Escape') {
                dropdown.classList.remove('open');
                toggle.setAttribute('aria-expanded', 'false');
                if (chevron) {
                    chevron.style.transform = 'rotate(0deg)';
                }
            }
        });
        
        if (contactLink) {
            navMenu.insertBefore(dropdown, contactLink);
        } else {
            navMenu.appendChild(dropdown);
        }
        }

        if (isTourismRoute) {
            const exploreBtn = navMenu.querySelector('.nav-explore-btn, .nav-dropdown-toggle');
            if (exploreBtn) exploreBtn.classList.add('active');
            navMenu.querySelectorAll('.nav-dropdown-menu a').forEach((a) => {
                const href = (a.getAttribute('href') || '').replace(/^\//, '');
                if (href === currentSlug || (currentSlug.startsWith('destinations/') && href === 'explore-kargil') || (currentSlug.startsWith('blog/') && href === 'blog')) {
                    a.classList.add('active');
                }
            });
        }
    }

    async function initPromoPopup() {
        try {
            const res = await fetch(`${API_BASE}/promo-popup?t=${Date.now()}`, {
                cache: 'no-store',
                headers: { Accept: 'application/json' }
            });
            if (!res.ok) return;
            const json = await res.json();
            const promo = json?.data;
            if (!promo || !promo.id) return;
            if (promo.endsAt && new Date(promo.endsAt).getTime() < Date.now()) return;

            const storageKey = `rangyul_promo_seen_${promo.id}`;
            const lastSeenRaw = localStorage.getItem(storageKey);
            const cooldownMs = Math.max(1, Number(promo.frequencyHours || 24)) * 3600 * 1000;
            if (lastSeenRaw && (Date.now() - Number(lastSeenRaw)) < cooldownMs) {
                return;
            }

            setTimeout(() => {
                if (document.querySelector('.promo-popup-overlay')) return;
                const overlay = document.createElement('div');
                overlay.className = 'promo-popup-overlay';
                overlay.setAttribute('role', 'dialog');
                overlay.setAttribute('aria-modal', 'true');
                overlay.setAttribute('aria-label', promo.title || 'Special Offer');

                const safeUrl = (u) => (u && (u.startsWith('/') || u.startsWith('https://') || u.startsWith('http://'))) ? u : '/contact';
                const safeImg = promo.imageUrl ? safeUrl(promo.imageUrl) : '';

                overlay.innerHTML = `
                    <div class="promo-popup-card">
                        <button type="button" class="promo-popup-close" aria-label="Close promotion">&times;</button>
                        ${safeImg ? `<img class="promo-popup-image" src="${esc(safeImg)}" alt="${esc(promo.title)}">` : ''}
                        <div class="promo-popup-body">
                            ${promo.badgeText ? `<span class="promo-popup-badge">${esc(promo.badgeText)}</span>` : ''}
                            <h3 class="promo-popup-title">${esc(promo.title)}</h3>
                            <p class="promo-popup-desc">${esc(promo.description)}</p>
                            <div class="promo-popup-actions">
                                <a class="promo-popup-cta" href="${esc(safeUrl(promo.ctaUrl))}">
                                    ${esc(promo.ctaLabel || 'Enquire Now')} <i class="fas fa-arrow-right"></i>
                                </a>
                                <button type="button" class="promo-popup-dismiss">Maybe Later</button>
                            </div>
                        </div>
                    </div>
                `;

                const closePopup = () => {
                    localStorage.setItem(storageKey, String(Date.now()));
                    overlay.classList.remove('active');
                    setTimeout(() => overlay.remove(), 350);
                };

                overlay.querySelector('.promo-popup-close').addEventListener('click', closePopup);
                overlay.querySelector('.promo-popup-dismiss').addEventListener('click', closePopup);
                overlay.querySelector('.promo-popup-cta').addEventListener('click', () => {
                    localStorage.setItem(storageKey, String(Date.now()));
                });
                overlay.addEventListener('click', (e) => {
                    if (e.target === overlay) closePopup();
                });
                document.addEventListener('keydown', function onEsc(ev) {
                    if (ev.key === 'Escape') {
                        closePopup();
                        document.removeEventListener('keydown', onEsc);
                    }
                });

                document.body.appendChild(overlay);
                requestAnimationFrame(() => overlay.classList.add('active'));
            }, 3500);
        } catch {
            // Non-blocking promotional popup failure
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            initHeroStatsCounter();
            ensureTourismNavigation();
            hydrate();
            initPromoPopup();
        });
    } else {
        initHeroStatsCounter();
        ensureTourismNavigation();
        hydrate();
        initPromoPopup();
    }
})();
