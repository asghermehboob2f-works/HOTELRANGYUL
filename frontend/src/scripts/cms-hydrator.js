// ==============================================================================
// Rangyul Group of Hotels — Graceful Public CMS Hydrator
// Preserves 100% of original DOM & visual layout with zero layout shift.
// Falls back silently to static HTML if backend API is unavailable.
// ==============================================================================

(function () {
    'use strict';

    const API_BASE = window.RANGYUL_API_BASE || '/api/v1';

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

    function applyContentSections(sections) {
        if (!Array.isArray(sections) || !sections.length) return;
        for (const sec of sections) {
            if (!sec.isPublished) continue;
            if (sec.sectionKey === 'hero') {
                const h1 = document.querySelector('.hero h1, .hotel-hero h1');
                const sub = document.querySelector('.hero p, .hotel-hero .hero-subtitle');
                if (h1 && sec.heading) h1.textContent = sec.heading;
                if (sub && sec.subheading) sub.textContent = sec.subheading;
            }
            const target = document.querySelector(`[data-cms-section="${sec.sectionKey}"]`);
            if (target) {
                const headingEl = target.querySelector('[data-cms-field="heading"]');
                const bodyEl = target.querySelector('[data-cms-field="body"]');
                if (headingEl && sec.heading) headingEl.textContent = sec.heading;
                if (bodyEl && sec.body) bodyEl.textContent = sec.body;
            }
        }
    }

    function applyAccommodations(slug, hotels) {
        if (!Array.isArray(hotels)) return;
        const hotel = hotels.find((h) => h.slug === slug);
        if (!hotel || !Array.isArray(hotel.accommodations)) return;

        const roomCards = document.querySelectorAll('.rooms-grid .room-card');
        if (!roomCards.length) return;

        hotel.accommodations.forEach((acc, idx) => {
            const card = roomCards[idx];
            if (!card || !acc.isPublished) return;

            const tagEl = card.querySelector('.room-tag');
            const nameEl = card.querySelector('.room-name');
            const descEl = card.querySelector('.room-description');
            const priceEl = card.querySelector('.price-amount');
            const imgEl = card.querySelector('.room-image-container img');

            if (tagEl && acc.categoryTag) tagEl.textContent = acc.categoryTag;
            if (nameEl && acc.name) nameEl.textContent = acc.name;
            if (descEl && acc.description) descEl.textContent = acc.description;
            if (priceEl && acc.pricePerNight) priceEl.textContent = acc.pricePerNight;
            if (imgEl && acc.imageAsset && acc.imageAsset.publicUrl) {
                const currentSrc = imgEl.getAttribute('src') || '';
                if (!currentSrc.endsWith(acc.imageAsset.publicUrl)) {
                    imgEl.setAttribute('src', acc.imageAsset.publicUrl);
                }
                if (acc.imageAsset.altText) {
                    imgEl.setAttribute('alt', acc.imageAsset.altText);
                }
            }
        });
    }

    function applyGlobalSettings(settings) {
        if (!settings) return;
        if (settings.contact_phone) {
            const telClean = settings.contact_phone.replace(/\s+/g, '');
            document.querySelectorAll('a[href^="tel:"]').forEach((a) => {
                a.setAttribute('href', `tel:${telClean}`);
                if (a.textContent.includes('88994')) {
                    a.textContent = settings.contact_phone;
                }
            });
        }
        if (settings.contact_email) {
            document.querySelectorAll('a[href^="mailto:"]').forEach((a) => {
                a.setAttribute('href', `mailto:${settings.contact_email}`);
                if (a.textContent.includes('@')) {
                    a.textContent = settings.contact_email;
                }
            });
        }
    }

    async function hydrate() {
        const slug = getCurrentSlug();
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 2500);

        try {
            const res = await fetch(`${API_BASE}/public/bootstrap/${encodeURIComponent(slug)}`, {
                signal: controller.signal,
                headers: { Accept: 'application/json' }
            });
            clearTimeout(timer);
            if (!res.ok) return;

            const json = await res.json();
            if (!json || !json.success || !json.data) return;

            const { page, hotels, settings } = json.data;
            applySeoMetadata(page);
            applyContentSections(page?.sections);
            applyAccommodations(slug, hotels);
            applyGlobalSettings(settings);
        } catch {
            // Silent graceful fallback to static HTML
            clearTimeout(timer);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', hydrate);
    } else {
        hydrate();
    }
})();
