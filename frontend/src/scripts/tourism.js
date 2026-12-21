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

    function safeImageUrl(url, fallback) {
        if (!url) return fallback || '/assets/images/hero-1.jpg';
        if (url.startsWith('/') || url.startsWith('https://') || url.startsWith('http://')) return url;
        return fallback || '/assets/images/hero-1.jpg';
    }

    function renderFormattedBody(text) {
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
                html.push(`<h2>${formatInline(line.slice(3))}</h2>`);
            } else if (line.startsWith('### ')) {
                if (inList) { html.push('</ul>'); inList = false; }
                html.push(`<h3>${formatInline(line.slice(4))}</h3>`);
            } else if (line.startsWith('- ')) {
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

    async function apiGet(path) {
        const res = await fetch(`${API_BASE}${path}`, { cache: 'no-store', headers: { Accept: 'application/json' } });
        const json = await res.json();
        if (!res.ok || !json.success) {
            throw new Error(json?.error?.message || 'Unable to load data');
        }
        return json.data;
    }

    function initNavDropdowns() {
        document.querySelectorAll('.nav-dropdown-toggle').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                if (window.innerWidth <= 1180) {
                    e.preventDefault();
                    btn.closest('.nav-dropdown')?.classList.toggle('open');
                }
            });
        });
    }

    // -----------------------------------------------------------------------
    // 1. Explore Kargil Directory
    // -----------------------------------------------------------------------
    async function initExploreKargil() {
        const grid = document.getElementById('destinationsGrid');
        const filters = document.getElementById('destinationFilters');
        if (!grid) return;

        let allDestinations = [];
        let activeCategory = 'all';

        const categoryLabels = {
            all: 'All Places',
            historical: 'Historical',
            heritage: 'Heritage',
            attraction: 'Valleys & Nature',
            viewpoint: 'Glaciers & Peaks',
            monastery: 'Monasteries',
            adventure: 'Adventure & Passes',
            seasonal: 'Seasonal',
            village: 'Villages'
        };

        function render() {
            const list = activeCategory === 'all'
                ? allDestinations
                : allDestinations.filter((d) => d.category === activeCategory);

            if (list.length === 0) {
                grid.innerHTML = '<div class="editorial-card" style="grid-column:1/-1;text-align:center;"><p>No destinations in this category yet.</p></div>';
                return;
            }

            grid.innerHTML = list.map((d) => {
                const img = safeImageUrl(d.images?.[0]?.mediaAsset?.publicUrl || d.heroImageUrl, '/assets/images/hero-1.jpg');
                return `
                    <article class="tourism-card">
                        <div class="tourism-card-media">
                            <img src="${esc(img)}" alt="${esc(d.name)}" loading="lazy">
                            <span class="tourism-card-badge">${esc(categoryLabels[d.category] || d.category)}</span>
                        </div>
                        <div class="tourism-card-body">
                            <h3>${esc(d.name)}</h3>
                            <div class="tourism-card-meta">
                                ${d.distanceFromKargil ? `<span><i class="fas fa-route"></i> ${esc(d.distanceFromKargil)}</span>` : ''}
                                ${d.bestTimeToVisit ? `<span><i class="far fa-calendar-alt"></i> ${esc(d.bestTimeToVisit)}</span>` : ''}
                            </div>
                            <p>${esc(d.summary)}</p>
                            <a class="tourism-card-link" href="/destinations/${encodeURIComponent(d.slug)}">
                                Read Full Guide <i class="fas fa-arrow-right"></i>
                            </a>
                        </div>
                    </article>
                `;
            }).join('');
        }

        try {
            allDestinations = await apiGet('/destinations');
            if (filters) {
                const usedCats = ['all', ...new Set(allDestinations.map((d) => d.category))];
                filters.innerHTML = usedCats.map((c) => `
                    <button type="button" class="filter-pill ${c === 'all' ? 'active' : ''}" data-cat="${esc(c)}">${esc(categoryLabels[c] || c)}</button>
                `).join('');
                filters.querySelectorAll('.filter-pill').forEach((btn) => {
                    btn.addEventListener('click', () => {
                        activeCategory = btn.dataset.cat;
                        filters.querySelectorAll('.filter-pill').forEach((b) => b.classList.remove('active'));
                        btn.classList.add('active');
                        render();
                    });
                });
            }
            render();
        } catch (err) {
            grid.innerHTML = `<div class="editorial-card" style="grid-column:1/-1;"><p>Unable to load destinations right now. Please refresh shortly.</p></div>`;
        }
    }

    // -----------------------------------------------------------------------
    // 2. Destination Detail Page (/destinations/<slug>)
    // -----------------------------------------------------------------------
    async function initDestinationDetail() {
        const root = document.getElementById('destinationDetailRoot');
        if (!root) return;

        const slug = window.location.pathname.replace(/\/+$/, '').split('/').pop();
        if (!slug) return;

        try {
            const d = await apiGet(`/destinations/${encodeURIComponent(slug)}`);
            document.title = `${d.name} | Explore Kargil — Rangyul Group of Hotels`;
            const metaDesc = document.querySelector('meta[name="description"]');
            if (metaDesc) metaDesc.setAttribute('content', d.summary);
            const canonical = document.querySelector('link[rel="canonical"]');
            if (canonical) canonical.setAttribute('href', `https://rangyulhotels.in/destinations/${d.slug}`);

            const hero = document.getElementById('destHero');
            const heroUrl = safeImageUrl(d.images?.[0]?.mediaAsset?.publicUrl || d.heroImageUrl, '/assets/images/hero-1.jpg');
            if (hero) hero.style.backgroundImage = `url('${heroUrl}')`;

            const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val || '-'; };
            setTxt('destTitle', d.name);
            setTxt('destSummary', d.summary);
            setTxt('destBreadcrumb', d.name);
            setTxt('destCategory', d.category);
            setTxt('destDistance', d.distanceFromKargil || 'Near Kargil');
            setTxt('destTravelTime', d.travelTime || 'By Road');
            setTxt('destTimeRequired', d.timeRequired || '1–3 Hours');
            setTxt('destBestTime', d.bestTimeToVisit || 'May – October');
            setTxt('destAltitude', d.altitude || 'Ladakh');

            const bodyEl = document.getElementById('destDescription');
            if (bodyEl) bodyEl.innerHTML = renderFormattedBody(d.description);

            const reachEl = document.getElementById('destHowToReach');
            if (reachEl) reachEl.innerHTML = d.howToReach ? renderFormattedBody(d.howToReach) : '<p>Reachable by local taxi or private vehicle from Kargil town.</p>';

            const tipsEl = document.getElementById('destTips');
            if (tipsEl) {
                if (d.tips) {
                    tipsEl.innerHTML = `<i class="fas fa-compass"></i><div><h3>Visitor Tips &amp; Essential Information</h3><p>${esc(d.tips)}</p></div>`;
                } else {
                    tipsEl.style.display = 'none';
                }
            }

            const galleryEl = document.getElementById('destGallery');
            if (galleryEl && d.images && d.images.length > 0) {
                galleryEl.innerHTML = d.images.map((img) => `
                    <div class="tourism-card">
                        <div class="tourism-card-media">
                            <img src="${esc(safeImageUrl(img.mediaAsset?.publicUrl))}" alt="${esc(img.title || d.name)}" loading="lazy">
                        </div>
                        ${img.caption ? `<div class="tourism-card-body"><p style="margin:0">${esc(img.caption)}</p></div>` : ''}
                    </div>
                `).join('');
            } else if (galleryEl) {
                document.getElementById('destGallerySection')?.setAttribute('style', 'display:none');
            }

            // Inject TouristAttraction Schema.org JSON-LD
            const ld = {
                '@context': 'https://schema.org',
                '@type': 'TouristAttraction',
                name: d.name,
                description: d.summary,
                url: `https://rangyulhotels.in/destinations/${d.slug}`,
                image: `https://rangyulhotels.in${heroUrl.startsWith('/') ? heroUrl : '/' + heroUrl}`,
                address: {
                    '@type': 'PostalAddress',
                    addressLocality: 'Kargil',
                    addressRegion: 'Ladakh',
                    addressCountry: 'IN'
                }
            };
            const script = document.createElement('script');
            script.type = 'application/ld+json';
            script.textContent = JSON.stringify(ld);
            document.head.appendChild(script);
        } catch (err) {
            root.innerHTML = `
                <div class="tourism-container" style="padding:80px 24px;text-align:center;">
                    <h2 style="font-family:var(--font-cinzel);color:var(--luxury-gold);margin-bottom:14px;">Destination Not Found</h2>
                    <p style="margin-bottom:24px;color:rgba(245,241,232,0.8);">This destination guide may have been moved or unpublished.</p>
                    <a href="/explore-kargil" class="btn-gold">Back to Explore Kargil</a>
                </div>
            `;
        }
    }

    // -----------------------------------------------------------------------
    // 3. Taxi & Transportation Page
    // -----------------------------------------------------------------------
    function bindTaxiEnquiryForm() {
        const taxiForm = document.getElementById('taxiEnquiryForm');
        const feedback = document.getElementById('taxiFormFeedback');
        if (!taxiForm || taxiForm.dataset.bound === '1') return;
        taxiForm.dataset.bound = '1';

        taxiForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (taxiForm.dataset.submitting === '1') return;
            if (feedback) { feedback.className = 'form-feedback'; feedback.textContent = ''; }

            const name = document.getElementById('txName')?.value.trim() || '';
            const email = document.getElementById('txEmail')?.value.trim() || '';
            const phone = document.getElementById('txPhone')?.value.trim() || '';
            const passengers = document.getElementById('txPassengers')?.value.trim() || '';
            const route = document.getElementById('taxiRouteSelect')?.value || 'General Taxi Enquiry';
            const date = document.getElementById('txDate')?.value || 'Flexible';
            const pickup = document.getElementById('txPickup')?.value.trim() || 'Kargil';
            const notes = document.getElementById('txMessage')?.value.trim() || '';

            if (name.length < 2 || !email.includes('@') || phone.length < 6 || notes.length < 5) {
                if (feedback) {
                    feedback.className = 'form-feedback err';
                    feedback.textContent = 'Please fill in your name, valid email, phone number, and itinerary notes (at least 5 characters).';
                }
                return;
            }

            const submitBtn = taxiForm.querySelector('button[type="submit"]');
            const origBtnHtml = submitBtn ? submitBtn.innerHTML : '';
            taxiForm.dataset.submitting = '1';
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting Enquiry...';
            }

            const compiledMessage = `Route: ${route}\nTravel Date: ${date}\nPickup: ${pickup}\nNotes: ${notes}`;

            try {
                const payload = {
                    name,
                    email,
                    phone,
                    guests: passengers,
                    subject: `Taxi Enquiry: ${route}`.slice(0, 150),
                    message: compiledMessage,
                    website: document.getElementById('txWebsite')?.value || ''
                };
                const res = await fetch(`${API_BASE}/contact`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                    body: JSON.stringify(payload)
                });
                const json = await res.json().catch(() => null);
                if (!res.ok || !json?.success) {
                    const errMsg = json?.error?.message || `Server error (${res.status})`;
                    if (res.status >= 400 && res.status < 500) {
                        throw new Error(errMsg);
                    }
                    throw new Error('BACKEND_UNAVAILABLE');
                }
                if (feedback) {
                    feedback.className = 'form-feedback ok';
                    feedback.innerHTML = `<strong>Enquiry Saved (Ref: ${esc(json.data.referenceId)})</strong> — Our Kargil transport desk has received your request and will confirm availability and final fare shortly.`;
                }
                taxiForm.reset();
            } catch (err) {
                if (err.message === 'BACKEND_UNAVAILABLE' || err.name === 'TypeError') {
                    try {
                        sessionStorage.setItem('rangyul_prefill_enquiry', JSON.stringify({
                            name,
                            email,
                            phone,
                            guests: passengers,
                            subject: 'other',
                            message: `Taxi Enquiry — ${compiledMessage}`
                        }));
                    } catch { /* ignore storage quota */ }
                    if (feedback) {
                        feedback.className = 'form-feedback err';
                        feedback.textContent = 'Redirecting to our main Contact page with your taxi details preserved...';
                    }
                    setTimeout(() => {
                        window.location.href = '/contact?source=taxi';
                    }, 600);
                } else if (feedback) {
                    feedback.className = 'form-feedback err';
                    feedback.textContent = err.message;
                }
            } finally {
                taxiForm.dataset.submitting = '0';
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = origBtnHtml;
                }
            }
        });
    }

    async function initTaxiPage() {
        bindTaxiEnquiryForm();
        const container = document.getElementById('taxiVehiclesContainer');
        const routeSelect = document.getElementById('taxiRouteSelect');
        if (!container) return;

        try {
            const vehicles = await apiGet('/taxi');
            if (vehicles.length === 0) {
                container.innerHTML = '<div class="editorial-card"><p>Taxi fleet rates are currently being updated. Call +91 88994 52417 for immediate bookings.</p></div>';
                return;
            }

            const allRouteNames = [];
            container.innerHTML = vehicles.map((v) => {
                (v.packages || []).forEach((p) => allRouteNames.push(`${p.title} (${v.name})`));
                return `
                    <div class="editorial-card" style="margin-bottom:28px;">
                        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;margin-bottom:14px;">
                            <div>
                                <span class="tourism-eyebrow" style="margin-bottom:8px;">${esc(v.category)} &middot; ${esc(v.capacity)}</span>
                                <h3 style="margin-bottom:6px;font-size:1.45rem;">${esc(v.name)}</h3>
                                ${v.exampleModel ? `<p style="font-size:0.9rem;color:var(--luxury-gold-light);margin-bottom:4px;">Vehicles: ${esc(v.exampleModel)}${v.luggageNote ? ` &middot; Luggage: ${esc(v.luggageNote)}` : ''}</p>` : ''}
                            </div>
                        </div>
                        ${v.description ? `<p style="margin-bottom:18px;">${esc(v.description)}</p>` : ''}
                        ${v.packages && v.packages.length ? `
                            <div class="luxury-table-wrap">
                                <table class="luxury-table">
                                    <thead>
                                        <tr>
                                            <th>Route / Package</th>
                                            <th>Distance</th>
                                            <th>Est. Duration</th>
                                            <th>Approx. Fare</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${v.packages.map((p) => `
                                            <tr>
                                                <td>
                                                    <strong style="color:var(--luxury-ivory);">${esc(p.title)}</strong><br>
                                                    <small style="color:rgba(245,241,232,0.72);">${esc(p.routeName)}</small>
                                                    ${p.description ? `<div style="margin-top:4px;font-size:0.84rem;color:rgba(245,241,232,0.68);">${esc(p.description)}</div>` : ''}
                                                </td>
                                                <td>${esc(p.distanceLabel || '-')}</td>
                                                <td>${esc(p.durationLabel || '-')}</td>
                                                <td><span class="price-pill">${esc(p.priceLabel)}</span></td>
                                            </tr>
                                        `).join('')}
                                    </tbody>
                                </table>
                            </div>
                        ` : '<p>Custom route tariffs available on enquiry.</p>'}
                    </div>
                `;
            }).join('');

            if (routeSelect && allRouteNames.length > 0) {
                routeSelect.innerHTML = '<option value="General Taxi Enquiry">General Taxi / Custom Route</option>' +
                    allRouteNames.map((n) => `<option value="${esc(n)}">${esc(n)}</option>`).join('');
            }
        } catch (err) {
            container.innerHTML = '<div class="editorial-card"><p>Unable to load taxi fares right now. Please contact +91 88994 52417.</p></div>';
        }
    }

    // -----------------------------------------------------------------------
    // 4. Travel Blog Directory (/blog)
    // -----------------------------------------------------------------------
    async function initBlogDirectory() {
        const grid = document.getElementById('blogPostsGrid');
        const filters = document.getElementById('blogCategoryFilters');
        if (!grid) return;

        let activeCat = new URLSearchParams(window.location.search).get('category') || '';

        async function loadPosts() {
            const query = activeCat ? `?category=${encodeURIComponent(activeCat)}` : '';
            const posts = await apiGet(`/blog/posts${query}`);
            if (posts.length === 0) {
                grid.innerHTML = '<div class="editorial-card" style="grid-column:1/-1;text-align:center;"><p>No articles published in this category yet. Check back soon!</p></div>';
                return;
            }
            grid.innerHTML = posts.map((p) => {
                const img = safeImageUrl(p.coverAsset?.publicUrl || p.heroImageUrl, '/assets/images/hero-2.jpg');
                const dateStr = p.publishedAt ? new Date(p.publishedAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' }) : '';
                return `
                    <article class="tourism-card">
                        <div class="tourism-card-media">
                            <img src="${esc(img)}" alt="${esc(p.title)}" loading="lazy">
                            ${p.category ? `<span class="tourism-card-badge">${esc(p.category.name)}</span>` : ''}
                        </div>
                        <div class="tourism-card-body">
                            <h3>${esc(p.title)}</h3>
                            <div class="tourism-card-meta">
                                ${dateStr ? `<span><i class="far fa-calendar"></i> ${esc(dateStr)}</span>` : ''}
                                <span><i class="far fa-clock"></i> ${esc(p.readMinutes || 5)} min read</span>
                            </div>
                            <p>${esc(p.excerpt || '')}</p>
                            <a class="tourism-card-link" href="/blog/${encodeURIComponent(p.slug)}">
                                Read Article <i class="fas fa-arrow-right"></i>
                            </a>
                        </div>
                    </article>
                `;
            }).join('');
        }

        try {
            const cats = await apiGet('/blog/categories');
            if (filters) {
                filters.innerHTML = `
                    <button type="button" class="filter-pill ${!activeCat ? 'active' : ''}" data-cat="">All Updates &amp; Guides</button>
                    ${cats.map((c) => `
                        <button type="button" class="filter-pill ${activeCat === c.slug ? 'active' : ''}" data-cat="${esc(c.slug)}">${esc(c.name)} (${c.postCount})</button>
                    `).join('')}
                `;
                filters.querySelectorAll('.filter-pill').forEach((btn) => {
                    btn.addEventListener('click', () => {
                        activeCat = btn.dataset.cat;
                        filters.querySelectorAll('.filter-pill').forEach((b) => b.classList.remove('active'));
                        btn.classList.add('active');
                        loadPosts();
                    });
                });
            }
            await loadPosts();
        } catch (err) {
            grid.innerHTML = '<div class="editorial-card" style="grid-column:1/-1;"><p>Unable to load travel articles right now.</p></div>';
        }
    }

    // -----------------------------------------------------------------------
    // 5. Blog Article Reader (/blog/<slug>)
    // -----------------------------------------------------------------------
    async function initBlogArticle() {
        const root = document.getElementById('blogArticleRoot');
        if (!root) return;

        const slug = window.location.pathname.replace(/\/+$/, '').split('/').pop();
        if (!slug) return;

        try {
            const post = await apiGet(`/blog/posts/${encodeURIComponent(slug)}`);
            document.title = post.metaTitle || `${post.title} | Rangyul Hotels Travel Blog`;
            const metaDesc = document.querySelector('meta[name="description"]');
            if (metaDesc && (post.metaDescription || post.excerpt)) {
                metaDesc.setAttribute('content', post.metaDescription || post.excerpt);
            }
            const canonical = document.querySelector('link[rel="canonical"]');
            if (canonical) canonical.setAttribute('href', `https://rangyulhotels.in/blog/${post.slug}`);

            const img = safeImageUrl(post.coverAsset?.publicUrl || post.heroImageUrl, '/assets/images/hero-1.jpg');
            const dateStr = post.publishedAt ? new Date(post.publishedAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' }) : '';

            const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val || ''; };
            setTxt('postTitle', post.title);
            setTxt('postBreadcrumb', post.title);
            setTxt('postCategory', post.category?.name || 'Travel Update');
            setTxt('postMeta', `${dateStr}${dateStr ? ' · ' : ''}${post.readMinutes || 5} min read`);

            const hero = document.getElementById('postHero');
            if (hero) hero.style.backgroundImage = `url('${img}')`;

            const coverEl = document.getElementById('postCoverImg');
            if (coverEl) { coverEl.src = img; coverEl.alt = post.title; }

            const bodyEl = document.getElementById('postBody');
            if (bodyEl) bodyEl.innerHTML = renderFormattedBody(post.body);

            const ld = {
                '@context': 'https://schema.org',
                '@type': 'BlogPosting',
                headline: post.title,
                description: post.metaDescription || post.excerpt || post.title,
                image: `https://rangyulhotels.in${img.startsWith('/') ? img : '/' + img}`,
                datePublished: post.publishedAt || post.createdAt,
                dateModified: post.updatedAt,
                author: { '@type': 'Organization', name: 'Rangyul Group of Hotels' },
                publisher: { '@type': 'Organization', name: 'Rangyul Group of Hotels', url: 'https://rangyulhotels.in/' }
            };
            const script = document.createElement('script');
            script.type = 'application/ld+json';
            script.textContent = JSON.stringify(ld);
            document.head.appendChild(script);
        } catch (err) {
            root.innerHTML = `
                <div class="tourism-container" style="padding:80px 24px;text-align:center;">
                    <h2 style="font-family:var(--font-cinzel);color:var(--luxury-gold);margin-bottom:14px;">Article Not Found</h2>
                    <p style="margin-bottom:24px;color:rgba(245,241,232,0.8);">This travel article could not be found.</p>
                    <a href="/blog" class="btn-gold">Back to Travel Blog</a>
                </div>
            `;
        }
    }

    // -----------------------------------------------------------------------
    // 6. B2B Partnership Enquiry Form (/b2b-partnership)
    // -----------------------------------------------------------------------
    function initB2BForm() {
        const form = document.getElementById('b2bEnquiryForm');
        const feedback = document.getElementById('b2bFormFeedback');
        if (!form) return;

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (feedback) { feedback.className = 'form-feedback'; feedback.textContent = ''; }
            const btn = form.querySelector('button[type="submit"]');
            if (btn) btn.disabled = true;

            try {
                const payload = {
                    companyName: document.getElementById('b2bCompany').value.trim(),
                    contactName: document.getElementById('b2bContact').value.trim(),
                    email: document.getElementById('b2bEmail').value.trim(),
                    phone: document.getElementById('b2bPhone').value.trim(),
                    businessType: document.getElementById('b2bType').value,
                    city: document.getElementById('b2bCity').value.trim(),
                    requirements: document.getElementById('b2bRequirements').value.trim(),
                    message: document.getElementById('b2bMessage').value.trim(),
                    website: document.getElementById('b2bWebsite')?.value || ''
                };
                const res = await fetch(`${API_BASE}/b2b-enquiry`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                    body: JSON.stringify(payload)
                });
                const json = await res.json();
                if (!res.ok || !json.success) throw new Error(json?.error?.message || 'Submission failed');
                if (feedback) {
                    feedback.className = 'form-feedback ok';
                    feedback.innerHTML = `<strong>Partnership Enquiry Submitted (Ref: ${esc(json.data.referenceId)})</strong><br>${esc(json.data.message)}`;
                }
                form.reset();
            } catch (err) {
                if (feedback) {
                    feedback.className = 'form-feedback err';
                    feedback.textContent = err.message;
                }
            } finally {
                if (btn) btn.disabled = false;
            }
        });
    }

    function initAll() {
        initNavDropdowns();
        initExploreKargil();
        initDestinationDetail();
        initTaxiPage();
        initBlogDirectory();
        initBlogArticle();
        initB2BForm();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAll);
    } else {
        initAll();
    }
})();

