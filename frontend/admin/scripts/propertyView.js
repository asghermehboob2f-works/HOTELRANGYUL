import { apiRequest } from '../services/api.js';

export function esc(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

async function uploadContextualImage(file, { hotelId, role, altText }) {
    const fd = new FormData();
    fd.append('image', file);
    if (hotelId) fd.append('hotelId', hotelId);
    if (role) fd.append('role', role);
    if (altText) fd.append('altText', altText);
    return apiRequest('/admin/media/upload', { method: 'POST', body: fd, isFormData: true });
}

export async function renderPropertiesList(tabContent, _showToast, onOpenProperty) {
    const hotels = await apiRequest('/admin/hotels');
    tabContent.innerHTML = `
        <div class="prop-grid">
            ${hotels.map((h) => {
                const thumbUrl = h.mainImageUrl || h.homepageImageUrl;
                return `
                <div class="prop-card">
                    ${thumbUrl
                        ? `<img class="prop-card-img" src="${esc(thumbUrl)}" alt="${esc(h.name)}">`
                        : `<div class="prop-card-img" style="display:flex;align-items:center;justify-content:center;background:var(--bg);color:var(--muted);font-size:0.85rem;">No Photo Uploaded Yet</div>`}
                    <div class="prop-card-body">
                        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                            <strong>${esc(h.name)}</strong>
                            <span class="badge ${h.isPublished ? 'badge-ok' : 'badge-muted'}">${h.isPublished ? 'Published' : 'Unpublished'}</span>
                        </div>
                        <small style="color:var(--muted);">${esc(h.propertyType || 'Hotel')} ${h.groupAssociation ? `&middot; ${esc(h.groupAssociation)}` : ''}</small>
                        <small style="color:var(--muted);">${esc(h.locationLabel || h.address)}</small>
                        <div style="font-size:0.82rem;color:var(--muted);">
                            Rooms: <strong>${esc(h._count?.accommodations ?? 0)}</strong> &middot;
                            Phone: <strong>${esc(h.phone)}</strong>
                        </div>
                        <div style="display:flex;gap:8px;margin-top:auto;padding-top:8px;">
                            <button class="btn btn-primary btn-sm open-prop-btn" data-id="${esc(h.id)}">Manage Property</button>
                            <a class="btn btn-ghost btn-sm" href="/${esc(h.slug)}" target="_blank" rel="noopener">View Public Page</a>
                        </div>
                    </div>
                </div>
            `;
            }).join('')}
        </div>
    `;

    tabContent.querySelectorAll('.open-prop-btn').forEach((btn) => {
        btn.addEventListener('click', () => onOpenProperty(btn.dataset.id));
    });
}

export async function renderPropertyDetail(hotelId, tabContent, showToast, onBack, initialSub = 'overview') {
    const { hotel } = await apiRequest(`/admin/hotels/${hotelId}`);
    const heroSlides = hotel.galleryImages.filter((g) => g.category === 'property_hero');
    const cardSlides = hotel.galleryImages.filter((g) => g.category === 'homepage_card');
    const galleryPhotos = hotel.galleryImages.filter((g) => g.category !== 'property_hero' && g.category !== 'homepage_card');

    let activeSub = initialSub;
    let dirty = false;

    const markDirty = (state) => {
        dirty = state;
        const badge = document.getElementById('unsavedBadge');
        if (badge) badge.classList.toggle('hidden', !dirty);
    };

    tabContent.innerHTML = `
        <div class="card" style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
            <div>
                <button class="btn btn-ghost btn-sm" id="backToPropsBtn">&larr; All Properties</button>
                <strong style="margin-left:10px;font-size:1.1rem;">${esc(hotel.name)}</strong>
                <span class="badge ${hotel.isPublished ? 'badge-ok' : 'badge-muted'}" style="margin-left:8px;">${hotel.isPublished ? 'Published' : 'Unpublished'}</span>
                <span id="unsavedBadge" class="badge badge-warn hidden" style="margin-left:8px;">Unsaved Changes</span>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <a class="btn btn-ghost btn-sm" href="/${esc(hotel.slug)}" target="_blank" rel="noopener">Preview Public Page</a>
                <button class="btn btn-ghost btn-sm" id="togglePubPropBtn">${hotel.isPublished ? 'Unpublish' : 'Publish'}</button>
            </div>
        </div>

        <div class="subtabs" id="propSubtabs">
            <button class="subtab-btn ${activeSub === 'overview' ? 'active' : ''}" data-sub="overview">Overview</button>
            <button class="subtab-btn ${activeSub === 'info' ? 'active' : ''}" data-sub="info">Property Information</button>
            <button class="subtab-btn ${activeSub === 'hero' ? 'active' : ''}" data-sub="hero">Hero Section (${heroSlides.length})</button>
            <button class="subtab-btn ${activeSub === 'card_slides' ? 'active' : ''}" data-sub="card_slides">Card Slideshow (${cardSlides.length})</button>
            <button class="subtab-btn ${activeSub === 'rooms' ? 'active' : ''}" data-sub="rooms">Rooms &amp; Rates (${hotel.accommodations.length})</button>
            <button class="subtab-btn ${activeSub === 'cover' ? 'active' : ''}" data-sub="cover">Cover Photograph</button>
            <button class="subtab-btn ${activeSub === 'gallery' ? 'active' : ''}" data-sub="gallery">Photo Gallery (${galleryPhotos.length})</button>
        </div>

        <div id="propSubContent"></div>
    `;

    document.getElementById('backToPropsBtn').addEventListener('click', () => {
        if (dirty && !confirm('You have unsaved changes. Leave without saving?')) return;
        onBack();
    });

    document.getElementById('togglePubPropBtn').addEventListener('click', async () => {
        try {
            await apiRequest(`/admin/hotels/${hotel.id}`, {
                method: 'PATCH',
                body: { isPublished: !hotel.isPublished }
            });
            showToast(`Property ${!hotel.isPublished ? 'published' : 'unpublished'}`);
            renderPropertyDetail(hotelId, tabContent, showToast, onBack, activeSub);
        } catch (err) {
            showToast(err.message, true);
        }
    });

    const subContent = document.getElementById('propSubContent');

    function switchSub(sub) {
        if (dirty && !confirm('You have unsaved changes. Switch section anyway?')) return;
        markDirty(false);
        activeSub = sub;
        document.querySelectorAll('#propSubtabs .subtab-btn').forEach((b) => {
            b.classList.toggle('active', b.dataset.sub === sub);
        });
        if (sub === 'overview') renderOverviewTab();
        else if (sub === 'info') renderInfoTab();
        else if (sub === 'hero') renderHeroTab();
        else if (sub === 'card_slides') renderCardSlidesTab();
        else if (sub === 'rooms') renderRoomsTab();
        else if (sub === 'cover') renderCoverTab();
        else if (sub === 'gallery') renderGalleryTab();
    }

    document.getElementById('propSubtabs').addEventListener('click', (e) => {
        const btn = e.target.closest('.subtab-btn');
        if (!btn) return;
        switchSub(btn.dataset.sub);
    });

    // 1. OVERVIEW
    function renderOverviewTab() {
        subContent.innerHTML = `
            <div class="grid-cards">
                <div class="card stat-card"><div class="stat-value">${hotel.accommodations.length}</div><div class="stat-label">Rooms / Cottages</div></div>
                <div class="card stat-card"><div class="stat-value">${cardSlides.length}</div><div class="stat-label">Card Slideshow Photos</div></div>
                <div class="card stat-card"><div class="stat-value">${galleryPhotos.length}</div><div class="stat-label">Gallery Photos</div></div>
                <div class="card stat-card"><div class="stat-value" style="font-size:1.1rem;">${esc(hotel.phone)}</div><div class="stat-label">Primary Phone</div></div>
                <div class="card stat-card"><div class="stat-value" style="font-size:1rem;">${esc(new Date(hotel.updatedAt).toLocaleDateString())}</div><div class="stat-label">Last Updated</div></div>
            </div>
            <div class="card" style="display:grid;grid-template-columns:280px 1fr;gap:20px;align-items:start;">
                ${hotel.mainImageUrl
                    ? `<img src="${esc(hotel.mainImageUrl)}" alt="${esc(hotel.name)}" style="width:100%;height:190px;object-fit:cover;border-radius:8px;border:1px solid var(--border);">`
                    : `<div style="width:100%;height:190px;display:flex;align-items:center;justify-content:center;background:var(--bg);border-radius:8px;border:1px dashed var(--border);color:var(--muted);font-size:0.86rem;">No Hero Photo Uploaded</div>`}
                <div>
                    <h3 style="margin-bottom:6px;">${esc(hotel.name)}</h3>
                    <p style="color:var(--gold);font-size:0.85rem;margin-bottom:4px;">${esc(hotel.propertyType || 'Hotel')}${hotel.groupAssociation ? ` &middot; ${esc(hotel.groupAssociation)}` : ''}</p>
                    <p style="color:var(--muted);font-size:0.9rem;margin-bottom:10px;">${esc(hotel.address)}</p>
                    <p style="font-size:0.92rem;margin-bottom:16px;">${esc(hotel.description)}</p>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;">
                        <button class="btn btn-primary btn-sm quick-jump-btn" data-jump="info">Edit Property Info</button>
                        <button class="btn btn-ghost btn-sm quick-jump-btn" data-jump="hero">Manage Hero Section</button>
                        <button class="btn btn-ghost btn-sm quick-jump-btn" data-jump="card_slides">Card Slideshow (${cardSlides.length})</button>
                        <button class="btn btn-ghost btn-sm quick-jump-btn" data-jump="rooms">Edit Rooms &amp; Rates</button>
                        <button class="btn btn-ghost btn-sm quick-jump-btn" data-jump="cover">Change Cover Photo</button>
                        <button class="btn btn-ghost btn-sm quick-jump-btn" data-jump="gallery">Manage Photo Gallery</button>
                    </div>
                </div>
            </div>
        `;
        subContent.querySelectorAll('.quick-jump-btn').forEach((btn) => {
            btn.addEventListener('click', () => switchSub(btn.dataset.jump));
        });
    }

    // 2. PROPERTY INFORMATION
    function renderInfoTab() {
        let internalContacts = [];
        try {
            internalContacts = hotel.internalContactsJson ? JSON.parse(hotel.internalContactsJson) : [];
        } catch { internalContacts = []; }

        subContent.innerHTML = `
            <div class="card">
                <form id="propInfoForm" class="stack-form">
                    <div class="form-row">
                        <div class="field"><label>Property Name</label><input name="name" value="${esc(hotel.name)}" required></div>
                        <div class="field"><label>Property Type</label><input name="propertyType" value="${esc(hotel.propertyType || 'Hotel')}" required></div>
                        <div class="field"><label>Group Association (optional)</label><input name="groupAssociation" value="${esc(hotel.groupAssociation || '')}" placeholder="e.g. Rangyul Group of Hotels"></div>
                        <div class="field"><label>Location Label</label><input name="locationLabel" value="${esc(hotel.locationLabel || '')}"></div>
                    </div>
                    <div class="field"><label>Location Description</label><textarea name="locationDescription">${esc(hotel.locationDescription || '')}</textarea></div>
                    <div class="field"><label>Short Description (Property Card)</label><textarea name="shortDescription">${esc(hotel.shortDescription || '')}</textarea></div>
                    <div class="field"><label>Full Property Description</label><textarea name="description" required>${esc(hotel.description)}</textarea></div>
                    <div class="form-row">
                        <div class="field"><label>Reported Rating (if any)</label><input name="reportedRating" value="${esc(hotel.reportedRating || '')}" placeholder="e.g. 4.2/5"></div>
                        <div class="field"><label>Category Tag</label><input name="categoryLabel" value="${esc(hotel.categoryLabel || '')}"></div>
                    </div>
                    <div class="field"><label>Guest Feedback Summary</label><textarea name="guestFeedback">${esc(hotel.guestFeedback || '')}</textarea></div>
                    <div class="field"><label>Admin Internal Notes (Not Public)</label><textarea name="importantInfo">${esc(hotel.importantInfo || '')}</textarea></div>

                    <h4 style="margin-top:8px;color:var(--gold);">Public Contact &amp; Address</h4>
                    <div class="form-row">
                        <div class="field"><label>Primary Public Phone</label><input name="phone" value="${esc(hotel.phone)}" required></div>
                        <div class="field"><label>Email Address</label><input name="email" type="email" value="${esc(hotel.email || '')}"></div>
                    </div>
                    <div class="field"><label>Full Address</label><input name="address" value="${esc(hotel.address)}" required></div>

                    <h4 style="margin-top:8px;color:var(--gold);">Additional Internal Contact Numbers (Admin Only — Hidden on Public Site)</h4>
                    <div id="internalContactsList" class="stack-form">
                        ${internalContacts.map((ic) => `
                            <div class="form-row ic-row">
                                <div class="field"><label>Label</label><input class="ic-label" value="${esc(ic.label || '')}" placeholder="e.g. Manager / Desk"></div>
                                <div class="field"><label>Phone Number</label><input class="ic-phone" value="${esc(ic.phone || '')}" placeholder="+91 ..."></div>
                                <div style="display:flex;align-items:end;"><button type="button" class="btn btn-danger btn-sm remove-ic-btn">Remove</button></div>
                            </div>
                        `).join('')}
                    </div>
                    <div><button type="button" class="btn btn-ghost btn-sm" id="addInternalContactBtn">+ Add Internal Contact Number</button></div>

                    <h4 style="margin-top:8px;color:var(--gold);">Google Maps &amp; Coordinates</h4>
                    <div class="form-row">
                        <div class="field"><label>Google Maps URL</label><input name="mapsUrl" value="${esc(hotel.mapsUrl || '')}"></div>
                        <div class="field"><label>Google Maps Directions URL</label><input name="directionsUrl" value="${esc(hotel.directionsUrl || '')}"></div>
                        <div class="field"><label>Latitude</label><input name="latitude" type="number" step="any" value="${esc(hotel.latitude ?? '')}"></div>
                        <div class="field"><label>Longitude</label><input name="longitude" type="number" step="any" value="${esc(hotel.longitude ?? '')}"></div>
                    </div>
                    <div class="form-row">
                        <div class="field"><label>Instagram URL</label><input name="instagramUrl" value="${esc(hotel.instagramUrl || '')}"></div>
                        <div class="field"><label>Facebook URL</label><input name="facebookUrl" value="${esc(hotel.facebookUrl || '')}"></div>
                    </div>
                    <div style="display:flex;gap:10px;padding-top:6px;">
                        <button class="btn btn-primary" type="submit">Save Property Information</button>
                        <button class="btn btn-ghost" type="button" id="cancelPropBtn">Cancel</button>
                    </div>
                </form>
            </div>
        `;

        const form = document.getElementById('propInfoForm');
        const icList = document.getElementById('internalContactsList');
        icList.addEventListener('click', (e) => {
            if (e.target.classList.contains('remove-ic-btn')) {
                e.target.closest('.ic-row').remove();
                markDirty(true);
            }
        });
        document.getElementById('addInternalContactBtn').addEventListener('click', () => {
            const row = document.createElement('div');
            row.className = 'form-row ic-row';
            row.innerHTML = `
                <div class="field"><label>Label</label><input class="ic-label" placeholder="e.g. Caretaker"></div>
                <div class="field"><label>Phone Number</label><input class="ic-phone" placeholder="+91 ..."></div>
                <div style="display:flex;align-items:end;"><button type="button" class="btn btn-danger btn-sm remove-ic-btn">Remove</button></div>
            `;
            icList.appendChild(row);
            markDirty(true);
        });

        form.addEventListener('input', () => markDirty(true));
        document.getElementById('cancelPropBtn').addEventListener('click', () => {
            markDirty(false);
            renderPropertyDetail(hotelId, tabContent, showToast, onBack, 'info');
        });
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const icRows = [...icList.querySelectorAll('.ic-row')].map((r) => ({
                label: r.querySelector('.ic-label').value.trim() || 'Internal Contact',
                phone: r.querySelector('.ic-phone').value.trim()
            })).filter((r) => r.phone.length > 0);

            try {
                await apiRequest(`/admin/hotels/${hotel.id}`, {
                    method: 'PATCH',
                    body: {
                        name: form.name.value.trim(),
                        propertyType: form.propertyType.value.trim() || 'Hotel',
                        groupAssociation: form.groupAssociation.value.trim() || null,
                        locationLabel: form.locationLabel.value.trim() || null,
                        locationDescription: form.locationDescription.value.trim() || null,
                        categoryLabel: form.categoryLabel.value.trim() || null,
                        shortDescription: form.shortDescription.value.trim() || null,
                        description: form.description.value.trim(),
                        reportedRating: form.reportedRating.value.trim() || null,
                        guestFeedback: form.guestFeedback.value.trim() || null,
                        importantInfo: form.importantInfo.value.trim() || null,
                        phone: form.phone.value.trim(),
                        internalContactsJson: JSON.stringify(icRows),
                        email: form.email.value.trim() || null,
                        address: form.address.value.trim(),
                        mapsUrl: form.mapsUrl.value.trim() || null,
                        directionsUrl: form.directionsUrl.value.trim() || null,
                        latitude: form.latitude.value ? Number(form.latitude.value) : null,
                        longitude: form.longitude.value ? Number(form.longitude.value) : null,
                        instagramUrl: form.instagramUrl.value.trim() || null,
                        facebookUrl: form.facebookUrl.value.trim() || null
                    }
                });
                markDirty(false);
                showToast('Property information saved & live');
                renderPropertyDetail(hotelId, tabContent, showToast, onBack, 'info');
            } catch (err) {
                showToast(err.message, true);
            }
        });
    }

    // 3. HERO SECTION
    function renderHeroTab() {
        subContent.innerHTML = `
            <div class="card">
                <h4 style="margin-bottom:8px;">Active Property Hero Photographs</h4>
                <p style="font-size:0.85rem;color:var(--muted);margin-bottom:14px;">
                    Currently displayed on <code>/${esc(hotel.slug)}</code> hero section. Replacing or setting a slide as Main updates the live hero immediately.
                </p>
                <input type="file" id="heroReplaceInput" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" class="hidden">
                <div class="table-wrap">
                    <table>
                        <thead><tr><th>Preview</th><th>Title</th><th>Status</th><th>Order</th><th>Actions</th></tr></thead>
                        <tbody>
                            ${heroSlides.map((g, idx) => {
                                const isMain = g.mediaAsset?.publicUrl === hotel.mainImageUrl;
                                return `
                                <tr>
                                    <td><img class="thumb" src="${esc(g.mediaAsset?.publicUrl)}" alt="${esc(g.title)}"></td>
                                    <td>
                                        <strong>${esc(g.title)}</strong>
                                        ${isMain ? '<br><span class="badge badge-warn">Active Main Hero</span>' : ''}
                                    </td>
                                    <td><span class="badge ${g.isPublished ? 'badge-ok' : 'badge-muted'}">${g.isPublished ? 'Active' : 'Disabled'}</span></td>
                                    <td>
                                        <button class="btn btn-ghost btn-sm move-hero-btn" data-idx="${idx}" data-dir="-1" ${idx === 0 ? 'disabled' : ''}>&uarr;</button>
                                        <button class="btn btn-ghost btn-sm move-hero-btn" data-idx="${idx}" data-dir="1" ${idx === heroSlides.length - 1 ? 'disabled' : ''}>&darr;</button>
                                    </td>
                                    <td style="display:flex;gap:6px;flex-wrap:wrap;">
                                        ${!isMain ? `<button class="btn btn-primary btn-sm set-main-hero-btn" data-url="${esc(g.mediaAsset?.publicUrl)}">Set Main</button>` : ''}
                                        <button class="btn btn-ghost btn-sm replace-hero-btn" data-asset="${esc(g.mediaAssetId)}" data-gal="${esc(g.id)}" data-main="${isMain}">Replace</button>
                                        <button class="btn btn-ghost btn-sm toggle-hero-btn" data-id="${esc(g.id)}" data-pub="${!g.isPublished}">${g.isPublished ? 'Disable' : 'Enable'}</button>
                                        <button class="btn btn-danger btn-sm del-hero-btn" data-id="${esc(g.id)}" data-main="${isMain}">Delete</button>
                                    </td>
                                </tr>`;
                            }).join('') || '<tr><td colspan="5">No hero photographs found.</td></tr>'}
                        </tbody>
                    </table>
                </div>
            </div>

            <div class="card">
                <h4 style="margin-bottom:10px;">Add New Hero Photograph(s)</h4>
                <form id="addHeroForm" class="stack-form">
                    <div class="form-row">
                        <div class="field"><label>Select Photo(s) (JPEG, PNG, WebP)</label><input type="file" id="addHeroFiles" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" multiple required></div>
                        <div class="field"><label>Title</label><input id="addHeroTitle" required placeholder="e.g. Hotel Exterior View"></div>
                    </div>
                    <div><button class="btn btn-primary btn-sm" type="submit">Upload to Hero Section</button></div>
                </form>
            </div>
        `;

        const replaceInput = document.getElementById('heroReplaceInput');
        let targetReplace = null;
        subContent.querySelectorAll('.replace-hero-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                targetReplace = {
                    galId: btn.dataset.gal,
                    isMain: btn.dataset.main === 'true'
                };
                replaceInput.value = '';
                replaceInput.click();
            });
        });

        replaceInput.addEventListener('change', async () => {
            const file = replaceInput.files[0];
            if (!file || !targetReplace) return;
            try {
                const newAsset = await uploadContextualImage(file, {
                    hotelId: hotel.id,
                    role: 'hero',
                    altText: `${hotel.name} Hero`
                });
                await apiRequest(`/admin/gallery/${targetReplace.galId}`, {
                    method: 'PATCH',
                    body: { mediaAssetId: newAsset.id }
                });
                if (targetReplace.isMain) {
                    await apiRequest(`/admin/hotels/${hotel.id}`, {
                        method: 'PATCH',
                        body: { mainImageUrl: newAsset.publicUrl }
                    });
                }
                showToast('Hero photograph replaced');
                renderPropertyDetail(hotelId, tabContent, showToast, onBack, 'hero');
            } catch (err) {
                showToast(err.message, true);
            }
        });

        subContent.querySelectorAll('.set-main-hero-btn').forEach((btn) => {
            btn.addEventListener('click', async () => {
                await apiRequest(`/admin/hotels/${hotel.id}`, {
                    method: 'PATCH',
                    body: { mainImageUrl: btn.dataset.url }
                });
                showToast('Main hero photograph updated');
                renderPropertyDetail(hotelId, tabContent, showToast, onBack, 'hero');
            });
        });

        subContent.querySelectorAll('.move-hero-btn').forEach((btn) => {
            btn.addEventListener('click', async () => {
                const idx = Number(btn.dataset.idx);
                const target = idx + Number(btn.dataset.dir);
                const list = [...heroSlides];
                [list[idx], list[target]] = [list[target], list[idx]];
                await apiRequest('/admin/gallery/reorder', {
                    method: 'PATCH',
                    body: { items: list.map((it, i) => ({ id: it.id, sortOrder: i + 1 })) }
                });
                showToast('Hero slide order updated');
                renderPropertyDetail(hotelId, tabContent, showToast, onBack, 'hero');
            });
        });

        subContent.querySelectorAll('.toggle-hero-btn').forEach((btn) => {
            btn.addEventListener('click', async () => {
                await apiRequest(`/admin/gallery/${btn.dataset.id}`, {
                    method: 'PATCH',
                    body: { isPublished: btn.dataset.pub === 'true' }
                });
                showToast('Hero slide status updated');
                renderPropertyDetail(hotelId, tabContent, showToast, onBack, 'hero');
            });
        });

        subContent.querySelectorAll('.del-hero-btn').forEach((btn) => {
            btn.addEventListener('click', async () => {
                if (heroSlides.length <= 1) {
                    showToast('At least one hero photograph must remain.', true);
                    return;
                }
                if (!confirm('Delete this hero photograph?')) return;
                await apiRequest(`/admin/gallery/${btn.dataset.id}`, { method: 'DELETE' });
                if (btn.dataset.main === 'true') {
                    const fallback = heroSlides.find((s) => s.id !== btn.dataset.id);
                    if (fallback?.mediaAsset?.publicUrl) {
                        await apiRequest(`/admin/hotels/${hotel.id}`, {
                            method: 'PATCH',
                            body: { mainImageUrl: fallback.mediaAsset.publicUrl }
                        });
                    }
                }
                showToast('Hero photograph deleted');
                renderPropertyDetail(hotelId, tabContent, showToast, onBack, 'hero');
            });
        });

        document.getElementById('addHeroForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const files = [...document.getElementById('addHeroFiles').files];
            const titleBase = document.getElementById('addHeroTitle').value.trim();
            try {
                let order = heroSlides.length + 1;
                for (let i = 0; i < files.length; i++) {
                    const asset = await uploadContextualImage(files[i], {
                        hotelId: hotel.id,
                        role: 'hero',
                        altText: `${hotel.name} - ${titleBase}`
                    });
                    await apiRequest('/admin/gallery', {
                        method: 'POST',
                        body: {
                            hotelId: hotel.id,
                            mediaAssetId: asset.id,
                            title: files.length > 1 ? `${titleBase} (${i + 1})` : titleBase,
                            category: 'property_hero',
                            sortOrder: order++,
                            isPublished: true
                        }
                    });
                    if (!hotel.mainImageUrl && i === 0) {
                        await apiRequest(`/admin/hotels/${hotel.id}`, {
                            method: 'PATCH',
                            body: { mainImageUrl: asset.publicUrl }
                        });
                    }
                }
                showToast(`Added ${files.length} hero photograph(s)`);
                renderPropertyDetail(hotelId, tabContent, showToast, onBack, 'hero');
            } catch (err) {
                showToast(err.message, true);
            }
        });
    }

    // 3b. HOMEPAGE CARD SLIDESHOW (3-4+ ROTATING PHOTOS PER PROPERTY)
    function renderCardSlidesTab() {
        const slotCount = Math.max(4, cardSlides.length);
        const slotCardsHtml = Array.from({ length: slotCount }, (_, idx) => {
            const slide = cardSlides[idx];
            if (!slide) {
                return `
                    <div class="slide-slot-empty">
                        <span class="badge badge-muted">Photo Slot ${idx + 1}</span>
                        <strong style="font-size:0.95rem;">Empty Slide Slot</strong>
                        <small style="color:var(--muted);">Add a photo here so the ${esc(hotel.name)} homepage card cycles 3–4 images smoothly.</small>
                        <button type="button" class="btn btn-primary btn-sm upload-card-slot-btn" data-slot="${idx + 1}">+ Upload Slot ${idx + 1} Photo</button>
                    </div>
                `;
            }

            const isLead = cardSlides.findIndex((s) => s.isPublished) === idx;
            return `
                <div class="slide-slot-card">
                    <img class="slide-slot-thumb" src="${esc(slide.mediaAsset?.publicUrl)}" alt="${esc(slide.title)}">
                    <div class="slide-slot-body">
                        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
                            <span class="badge ${isLead ? 'badge-warn' : (slide.isPublished ? 'badge-ok' : 'badge-muted')}">
                                ${isLead ? `Slide ${idx + 1} · Lead` : `Slide ${idx + 1} · ${slide.isPublished ? 'Active' : 'Hidden'}`}
                            </span>
                            <div style="display:flex;gap:4px;">
                                <button type="button" class="btn btn-ghost btn-sm move-cs-btn" data-idx="${idx}" data-dir="-1" ${idx === 0 ? 'disabled' : ''} title="Move Left / Up">&larr;</button>
                                <button type="button" class="btn btn-ghost btn-sm move-cs-btn" data-idx="${idx}" data-dir="1" ${idx === cardSlides.length - 1 ? 'disabled' : ''} title="Move Right / Down">&rarr;</button>
                            </div>
                        </div>
                        <div style="display:flex;gap:6px;align-items:center;">
                            <input class="cs-title-input" data-id="${esc(slide.id)}" value="${esc(slide.title)}" placeholder="Slide label" style="flex:1;min-width:0;background:var(--surface);border:1px solid var(--border);color:var(--text);padding:5px 8px;border-radius:6px;font-size:0.84rem;">
                            <button type="button" class="btn btn-ghost btn-sm save-cs-title-btn" data-id="${esc(slide.id)}">Save</button>
                        </div>
                        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:auto;">
                            <button type="button" class="btn btn-ghost btn-sm replace-cs-btn" data-id="${esc(slide.id)}" data-title="${esc(slide.title)}">Replace</button>
                            <button type="button" class="btn btn-ghost btn-sm toggle-cs-btn" data-id="${esc(slide.id)}" data-pub="${!slide.isPublished}">${slide.isPublished ? 'Hide' : 'Show'}</button>
                            <button type="button" class="btn btn-danger btn-sm del-cs-btn" data-id="${esc(slide.id)}">Delete</button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        subContent.innerHTML = `
            <div class="card">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:10px;">
                    <div>
                        <h4 style="margin-bottom:4px;">Homepage Property Card Slideshow (${cardSlides.length} Active / 3–4 Recommended)</h4>
                        <p style="font-size:0.85rem;color:var(--muted);">
                            Controls the rotating slideshow on the <strong>Our Properties</strong> card for <strong>${esc(hotel.name)}</strong> on the homepage (<code>/</code>). Every upload, replace, reorder, or delete updates the live website automatically.
                        </p>
                    </div>
                    <a href="/#properties" target="_blank" rel="noopener" class="btn btn-ghost btn-sm">Preview Homepage Cards</a>
                </div>
                <input type="file" id="csSlotUploadInput" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" class="hidden">
                <input type="file" id="csReplaceInput" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" class="hidden">
                <div class="slide-slots-grid">
                    ${slotCardsHtml}
                </div>
            </div>

            <div class="card">
                <h4 style="margin-bottom:10px;">Batch Upload Homepage Card Slideshow Photos</h4>
                <form id="addCardSlidesForm" class="stack-form">
                    <div class="form-row">
                        <div class="field"><label>Select Photo(s) (JPEG, PNG, WebP — Select 1 to 4 files)</label><input type="file" id="addCsFiles" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" multiple required></div>
                        <div class="field"><label>Slide Title Prefix</label><input id="addCsTitle" value="Card Slide" required placeholder="e.g. Exterior, Room, View"></div>
                    </div>
                    <div><button class="btn btn-primary btn-sm" type="submit">Upload Photo(s) to Card Slideshow</button></div>
                </form>
            </div>
        `;

        const slotInput = document.getElementById('csSlotUploadInput');
        let pendingSlotNumber = 1;
        subContent.querySelectorAll('.upload-card-slot-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                pendingSlotNumber = Number(btn.dataset.slot) || cardSlides.length + 1;
                slotInput.value = '';
                slotInput.click();
            });
        });

        slotInput.addEventListener('change', async () => {
            const file = slotInput.files[0];
            if (!file) return;
            try {
                const asset = await uploadContextualImage(file, {
                    hotelId: hotel.id,
                    role: 'homepage_card',
                    altText: `${hotel.name} Card Slide ${pendingSlotNumber}`
                });
                await apiRequest('/admin/gallery', {
                    method: 'POST',
                    body: {
                        hotelId: hotel.id,
                        mediaAssetId: asset.id,
                        title: `Card Slide ${pendingSlotNumber}`,
                        category: 'homepage_card',
                        sortOrder: cardSlides.length + 1,
                        isPublished: true
                    }
                });
                showToast(`Uploaded Slot ${pendingSlotNumber} photo & synced homepage slideshow`);
                renderPropertyDetail(hotelId, tabContent, showToast, onBack, 'card_slides');
            } catch (err) {
                showToast(err.message, true);
            }
        });

        const replaceInput = document.getElementById('csReplaceInput');
        let replaceTarget = null;
        subContent.querySelectorAll('.replace-cs-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                replaceTarget = { id: btn.dataset.id, title: btn.dataset.title };
                replaceInput.value = '';
                replaceInput.click();
            });
        });

        replaceInput.addEventListener('change', async () => {
            const file = replaceInput.files[0];
            if (!file || !replaceTarget) return;
            try {
                const asset = await uploadContextualImage(file, {
                    hotelId: hotel.id,
                    role: 'homepage_card',
                    altText: `${hotel.name} - ${replaceTarget.title}`
                });
                await apiRequest(`/admin/gallery/${replaceTarget.id}`, {
                    method: 'PATCH',
                    body: { mediaAssetId: asset.id }
                });
                showToast('Card slide replaced & previous unused upload cleaned');
                renderPropertyDetail(hotelId, tabContent, showToast, onBack, 'card_slides');
            } catch (err) {
                showToast(err.message, true);
            }
        });

        subContent.querySelectorAll('.save-cs-title-btn').forEach((btn) => {
            btn.addEventListener('click', async () => {
                const inp = subContent.querySelector(`.cs-title-input[data-id="${btn.dataset.id}"]`);
                if (!inp) return;
                try {
                    await apiRequest(`/admin/gallery/${btn.dataset.id}`, {
                        method: 'PATCH',
                        body: { title: inp.value.trim() || 'Card Slide' }
                    });
                    showToast('Slide label saved');
                } catch (err) {
                    showToast(err.message, true);
                }
            });
        });

        subContent.querySelectorAll('.move-cs-btn').forEach((btn) => {
            btn.addEventListener('click', async () => {
                const idx = Number(btn.dataset.idx);
                const target = idx + Number(btn.dataset.dir);
                const list = [...cardSlides];
                [list[idx], list[target]] = [list[target], list[idx]];
                try {
                    await apiRequest('/admin/gallery/reorder', {
                        method: 'PATCH',
                        body: { items: list.map((it, i) => ({ id: it.id, sortOrder: i + 1 })) }
                    });
                    showToast('Card slide order updated');
                    renderPropertyDetail(hotelId, tabContent, showToast, onBack, 'card_slides');
                } catch (err) {
                    showToast(err.message, true);
                }
            });
        });

        subContent.querySelectorAll('.toggle-cs-btn').forEach((btn) => {
            btn.addEventListener('click', async () => {
                try {
                    await apiRequest(`/admin/gallery/${btn.dataset.id}`, {
                        method: 'PATCH',
                        body: { isPublished: btn.dataset.pub === 'true' }
                    });
                    showToast('Card slide visibility updated');
                    renderPropertyDetail(hotelId, tabContent, showToast, onBack, 'card_slides');
                } catch (err) {
                    showToast(err.message, true);
                }
            });
        });

        subContent.querySelectorAll('.del-cs-btn').forEach((btn) => {
            btn.addEventListener('click', async () => {
                if (!confirm('Delete this card slideshow photo? Unused uploaded files will also be removed from disk.')) return;
                try {
                    await apiRequest(`/admin/gallery/${btn.dataset.id}`, { method: 'DELETE' });
                    showToast('Card slideshow photo deleted');
                    renderPropertyDetail(hotelId, tabContent, showToast, onBack, 'card_slides');
                } catch (err) {
                    showToast(err.message, true);
                }
            });
        });

        document.getElementById('addCardSlidesForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const files = [...document.getElementById('addCsFiles').files];
            if (!files.length) return;
            const titleBase = document.getElementById('addCsTitle').value.trim() || 'Card Slide';
            try {
                let order = cardSlides.length + 1;
                for (let i = 0; i < files.length; i++) {
                    const num = order++;
                    const title = `${titleBase} ${num}`;
                    const asset = await uploadContextualImage(files[i], {
                        hotelId: hotel.id,
                        role: 'homepage_card',
                        altText: `${hotel.name} - ${title}`
                    });
                    await apiRequest('/admin/gallery', {
                        method: 'POST',
                        body: {
                            hotelId: hotel.id,
                            mediaAssetId: asset.id,
                            title,
                            category: 'homepage_card',
                            sortOrder: num,
                            isPublished: true
                        }
                    });
                }
                showToast(`Added ${files.length} card slideshow photo(s)`);
                renderPropertyDetail(hotelId, tabContent, showToast, onBack, 'card_slides');
            } catch (err) {
                showToast(err.message, true);
            }
        });
    }

    // 4. ROOMS & RATES (WITH COMPLETE EDIT MODAL/PANEL)
    function renderRoomsTab() {
        subContent.innerHTML = `
            <div class="card">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
                    <h4>Rooms &amp; Rates (${hotel.accommodations.length})</h4>
                    <button class="btn btn-primary btn-sm" id="showAddRoomBtn">+ Add New Room</button>
                </div>
                <div class="table-wrap">
                    <table>
                        <thead><tr><th>Photo</th><th>Room Name</th><th>Rate</th><th>Order</th><th>Status</th><th>Actions</th></tr></thead>
                        <tbody>
                            ${hotel.accommodations.map((a, idx) => `
                                <tr>
                                    <td><img class="thumb" src="${esc(a.imageAsset?.publicUrl || '/assets/images/hero-1.jpg')}" alt="${esc(a.name)}"></td>
                                    <td>
                                        <strong>${esc(a.name)}</strong> <span class="badge badge-muted">${esc(a.categoryTag)}</span><br>
                                        <small style="color:var(--muted)">${esc(a.description.slice(0, 90))}</small>
                                    </td>
                                    <td><strong>${esc(a.pricePerNight || '-')}</strong></td>
                                    <td>
                                        <button class="btn btn-ghost btn-sm move-room-btn" data-idx="${idx}" data-dir="-1" ${idx === 0 ? 'disabled' : ''}>&uarr;</button>
                                        <button class="btn btn-ghost btn-sm move-room-btn" data-idx="${idx}" data-dir="1" ${idx === hotel.accommodations.length - 1 ? 'disabled' : ''}>&darr;</button>
                                    </td>
                                    <td><span class="badge ${a.isPublished ? 'badge-ok' : 'badge-muted'}">${a.isPublished ? 'Published' : 'Hidden'}</span></td>
                                    <td style="display:flex;gap:6px;flex-wrap:wrap;">
                                        <button class="btn btn-primary btn-sm edit-room-btn" data-id="${esc(a.id)}">Edit Room</button>
                                        <button class="btn btn-ghost btn-sm toggle-pr-btn" data-id="${esc(a.id)}" data-pub="${!a.isPublished}">${a.isPublished ? 'Hide' : 'Show'}</button>
                                        <button class="btn btn-danger btn-sm del-pr-btn" data-id="${esc(a.id)}">Delete</button>
                                    </td>
                                </tr>
                            `).join('') || '<tr><td colspan="6">No rooms configured.</td></tr>'}
                        </tbody>
                    </table>
                </div>
            </div>
            <div id="roomEditorSlot"></div>
        `;

        const slot = document.getElementById('roomEditorSlot');

        function openRoomEditor(room = null) {
            const isEdit = Boolean(room);
            let featuresList = [];
            try {
                featuresList = room?.featuresJson ? JSON.parse(room.featuresJson) : [];
            } catch { featuresList = []; }

            slot.innerHTML = `
                <div class="card">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
                        <h4>${isEdit ? `Edit Room: ${esc(room.name)}` : 'Add New Room'}</h4>
                        <button class="btn btn-ghost btn-sm" id="closeRoomEditor">Cancel</button>
                    </div>
                    <form id="roomEditForm" class="stack-form">
                        <div class="form-row">
                            <div class="field"><label>Room Name</label><input id="reName" value="${esc(room?.name || '')}" required></div>
                            <div class="field"><label>Category Tag</label><input id="reTag" value="${esc(room?.categoryTag || 'STANDARD')}" required></div>
                            <div class="field"><label>Room Rate (e.g. ₹4,500)</label><input id="rePrice" value="${esc(room?.pricePerNight || '')}"></div>
                            <div class="field"><label>Display Order</label><input id="reOrder" type="number" min="0" value="${esc(room?.sortOrder ?? hotel.accommodations.length + 1)}"></div>
                        </div>
                        <div class="form-row">
                            <div class="field"><label>Capacity</label><input id="reCap" value="${esc(room?.capacity || '')}" placeholder="2-3 Guests"></div>
                            <div class="field"><label>Bed Type</label><input id="reBed" value="${esc(room?.bedType || '')}" placeholder="King Size Bed"></div>
                            <div class="field"><label>Facilities (comma separated)</label><input id="reFeatures" value="${esc(featuresList.join(', '))}"></div>
                        </div>
                        <div class="field"><label>Room Description</label><textarea id="reDesc" required>${esc(room?.description || '')}</textarea></div>
                        <div class="form-row" style="align-items:center;">
                            ${room?.imageAsset?.publicUrl ? `<div><label style="display:block;font-size:0.82rem;color:var(--muted);margin-bottom:6px;">Current Room Photo</label><img src="${esc(room.imageAsset.publicUrl)}" alt="${esc(room.name)}" style="height:90px;border-radius:6px;border:1px solid var(--border);"></div>` : ''}
                            <div class="field"><label>${isEdit ? 'Replace Room Photograph (optional)' : 'Room Photograph'}</label><input type="file" id="rePhoto" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"></div>
                        </div>
                        <div><button class="btn btn-primary" type="submit">${isEdit ? 'Save Room Changes' : 'Create Room'}</button></div>
                    </form>
                </div>
            `;
            slot.scrollIntoView({ behavior: 'smooth' });

            document.getElementById('closeRoomEditor').addEventListener('click', () => { slot.innerHTML = ''; });

            document.getElementById('roomEditForm').addEventListener('submit', async (e) => {
                e.preventDefault();
                try {
                    let imageAssetId = room?.imageAssetId || null;
                    const photoFile = document.getElementById('rePhoto').files[0];
                    const roomName = document.getElementById('reName').value.trim();

                    if (photoFile) {
                        const uploaded = await uploadContextualImage(photoFile, {
                            hotelId: hotel.id,
                            role: 'room',
                            altText: `${hotel.name} - ${roomName}`
                        });
                        imageAssetId = uploaded.id;
                    }

                    const features = document.getElementById('reFeatures').value.split(',').map((s) => s.trim()).filter(Boolean);
                    const payload = {
                        hotelId: hotel.id,
                        name: roomName,
                        categoryTag: document.getElementById('reTag').value.trim(),
                        pricePerNight: document.getElementById('rePrice').value.trim() || null,
                        capacity: document.getElementById('reCap').value.trim() || null,
                        bedType: document.getElementById('reBed').value.trim() || null,
                        description: document.getElementById('reDesc').value.trim(),
                        featuresJson: features,
                        imageAssetId,
                        sortOrder: Number(document.getElementById('reOrder').value) || 0,
                        isPublished: room ? room.isPublished : true
                    };

                    if (isEdit) {
                        await apiRequest(`/admin/accommodations/${room.id}`, { method: 'PATCH', body: payload });
                        showToast('Room updated & live on website');
                    } else {
                        await apiRequest('/admin/accommodations', { method: 'POST', body: payload });
                        showToast('New room added');
                    }
                    renderPropertyDetail(hotelId, tabContent, showToast, onBack, 'rooms');
                } catch (err) {
                    showToast(err.message, true);
                }
            });
        }

        document.getElementById('showAddRoomBtn').addEventListener('click', () => openRoomEditor(null));

        subContent.querySelectorAll('.edit-room-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                const room = hotel.accommodations.find((r) => r.id === btn.dataset.id);
                if (room) openRoomEditor(room);
            });
        });

        subContent.querySelectorAll('.move-room-btn').forEach((btn) => {
            btn.addEventListener('click', async () => {
                const idx = Number(btn.dataset.idx);
                const target = idx + Number(btn.dataset.dir);
                const list = [...hotel.accommodations];
                [list[idx], list[target]] = [list[target], list[idx]];
                await Promise.all(list.map((r, i) =>
                    apiRequest(`/admin/accommodations/${r.id}`, { method: 'PATCH', body: { sortOrder: i + 1 } })
                ));
                showToast('Room order updated');
                renderPropertyDetail(hotelId, tabContent, showToast, onBack, 'rooms');
            });
        });

        subContent.querySelectorAll('.toggle-pr-btn').forEach((btn) => {
            btn.addEventListener('click', async () => {
                await apiRequest(`/admin/accommodations/${btn.dataset.id}`, { method: 'PATCH', body: { isPublished: btn.dataset.pub === 'true' } });
                showToast('Room status updated');
                renderPropertyDetail(hotelId, tabContent, showToast, onBack, 'rooms');
            });
        });

        subContent.querySelectorAll('.del-pr-btn').forEach((btn) => {
            btn.addEventListener('click', async () => {
                if (!confirm('Delete this room entry?')) return;
                await apiRequest(`/admin/accommodations/${btn.dataset.id}`, { method: 'DELETE' });
                showToast('Room deleted');
                renderPropertyDetail(hotelId, tabContent, showToast, onBack, 'rooms');
            });
        });
    }

    // 5. COVER PHOTOGRAPH
    function renderCoverTab() {
        const leadCardUrl = cardSlides.find((s) => s.isPublished)?.mediaAsset?.publicUrl || hotel.homepageImageUrl;
        subContent.innerHTML = `
            <div class="form-row">
                <div class="card">
                    <h4 style="margin-bottom:6px;">Property Page Cover Photograph</h4>
                    <p style="font-size:0.84rem;color:var(--muted);margin-bottom:12px;">
                        Displayed in the About section on <code>/${esc(hotel.slug)}</code>.
                    </p>
                    ${hotel.coverImageUrl
                        ? `<img src="${esc(hotel.coverImageUrl)}" alt="${esc(hotel.name)} Cover" style="width:100%;height:220px;object-fit:cover;border-radius:8px;border:1px solid var(--border);margin-bottom:12px;">`
                        : `<div style="width:100%;height:220px;display:flex;align-items:center;justify-content:center;background:var(--bg);border-radius:8px;border:1px dashed var(--border);color:var(--muted);margin-bottom:12px;">No Cover Photograph Uploaded Yet</div>`}
                    <form id="coverPhotoForm" class="stack-form">
                        <input type="file" id="coverPhotoFile" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" required>
                        <div style="display:flex;gap:8px;flex-wrap:wrap;">
                            <button class="btn btn-primary btn-sm" type="submit">${hotel.coverImageUrl ? 'Replace Cover Photograph' : 'Upload Cover Photograph'}</button>
                            ${hotel.coverImageUrl ? '<button class="btn btn-danger btn-sm" type="button" id="removeCoverBtn">Remove Cover Photo</button>' : ''}
                        </div>
                    </form>
                </div>

                <div class="card">
                    <h4 style="margin-bottom:6px;">Homepage Card Slideshow (${cardSlides.length} Photos)</h4>
                    <p style="font-size:0.84rem;color:var(--muted);margin-bottom:12px;">
                        Homepage property cards now support 3–4 rotating slideshow photos managed in the Card Slideshow tab.
                    </p>
                    ${leadCardUrl
                        ? `<img src="${esc(leadCardUrl)}" alt="${esc(hotel.name)} Lead Card Slide" style="width:100%;height:220px;object-fit:cover;border-radius:8px;border:1px solid var(--border);margin-bottom:12px;">`
                        : `<div style="width:100%;height:220px;display:flex;align-items:center;justify-content:center;background:var(--bg);border-radius:8px;border:1px dashed var(--border);color:var(--muted);margin-bottom:12px;">No Card Slideshow Photos Uploaded Yet</div>`}
                    <div>
                        <button type="button" class="btn btn-primary btn-sm" id="jumpToCardSlidesBtn">Manage 3–4 Card Slideshow Photos &rarr;</button>
                    </div>
                </div>
            </div>
        `;

        document.getElementById('jumpToCardSlidesBtn')?.addEventListener('click', () => {
            switchSub('card_slides');
        });

        document.getElementById('coverPhotoForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const file = document.getElementById('coverPhotoFile').files[0];
            if (!file) return;
            try {
                const asset = await uploadContextualImage(file, { hotelId: hotel.id, role: 'cover', altText: `${hotel.name} Cover` });
                await apiRequest(`/admin/hotels/${hotel.id}`, { method: 'PATCH', body: { coverImageUrl: asset.publicUrl } });
                showToast('Cover photograph updated & live');
                renderPropertyDetail(hotelId, tabContent, showToast, onBack, 'cover');
            } catch (err) {
                showToast(err.message, true);
            }
        });

        document.getElementById('removeCoverBtn')?.addEventListener('click', async () => {
            if (!confirm('Remove the cover photograph from this property?')) return;
            await apiRequest(`/admin/hotels/${hotel.id}`, { method: 'PATCH', body: { coverImageUrl: null } });
            showToast('Cover photograph removed');
            renderPropertyDetail(hotelId, tabContent, showToast, onBack, 'cover');
        });
    }

    // 6. PHOTO GALLERY
    function renderGalleryTab() {
        subContent.innerHTML = `
            <div class="card">
                <h4 style="margin-bottom:10px;">Add Photographs to ${esc(hotel.name)} Gallery</h4>
                <form id="propGalForm" class="stack-form">
                    <div class="form-row">
                        <div class="field"><label>Select Photo(s)</label><input type="file" id="propGalFiles" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" multiple required></div>
                        <div class="field"><label>Title</label><input id="propGalTitle" required placeholder="e.g. Mountain View Balcony"></div>
                        <div class="field"><label>Category</label><input id="propGalCat" value="rooms" placeholder="rooms, dining, views, lobby"></div>
                        <div class="field"><label>Alt Text</label><input id="propGalAlt" placeholder="SEO alt text"></div>
                    </div>
                    <div><button class="btn btn-primary btn-sm" type="submit">Upload to Property Gallery</button></div>
                </form>
            </div>

            <div class="card">
                <h4 style="margin-bottom:12px;">${esc(hotel.name)} Gallery (${galleryPhotos.length})</h4>
                <input type="file" id="replaceGalFileInput" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" class="hidden">
                <div class="table-wrap">
                    <table>
                        <thead><tr><th>Preview</th><th>Title &amp; Category</th><th>Order</th><th>Status</th><th>Actions</th></tr></thead>
                        <tbody>
                            ${galleryPhotos.map((g, idx) => `
                                <tr>
                                    <td><img class="thumb" src="${esc(g.mediaAsset?.publicUrl)}" alt="${esc(g.title)}"></td>
                                    <td>
                                        <input class="gal-title-input" data-id="${esc(g.id)}" value="${esc(g.title)}" style="background:var(--bg);border:1px solid var(--border);color:var(--text);padding:4px 8px;border-radius:6px;width:100%;max-width:220px;"><br>
                                        <small style="color:var(--muted)">Category: ${esc(g.category)}</small>
                                    </td>
                                    <td>
                                        <button class="btn btn-ghost btn-sm move-gal-btn" data-idx="${idx}" data-dir="-1" ${idx === 0 ? 'disabled' : ''}>&uarr;</button>
                                        <button class="btn btn-ghost btn-sm move-gal-btn" data-idx="${idx}" data-dir="1" ${idx === galleryPhotos.length - 1 ? 'disabled' : ''}>&darr;</button>
                                    </td>
                                    <td><span class="badge ${g.isPublished ? 'badge-ok' : 'badge-muted'}">${g.isPublished ? 'Published' : 'Hidden'}</span></td>
                                    <td style="display:flex;gap:6px;flex-wrap:wrap;">
                                        <button class="btn btn-ghost btn-sm save-gal-title-btn" data-id="${esc(g.id)}">Save Title</button>
                                        <button class="btn btn-ghost btn-sm replace-pgal-btn" data-id="${esc(g.id)}" data-title="${esc(g.title)}">Replace</button>
                                        <button class="btn btn-ghost btn-sm toggle-pgal-btn" data-id="${esc(g.id)}" data-pub="${!g.isPublished}">${g.isPublished ? 'Hide' : 'Show'}</button>
                                        <button class="btn btn-danger btn-sm del-pgal-btn" data-id="${esc(g.id)}">Delete</button>
                                    </td>
                                </tr>
                            `).join('') || '<tr><td colspan="5">No gallery photos found.</td></tr>'}
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        document.getElementById('propGalForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const files = [...document.getElementById('propGalFiles').files];
            if (!files.length) return;
            try {
                let order = galleryPhotos.length + 1;
                const titleBase = document.getElementById('propGalTitle').value.trim();
                const category = document.getElementById('propGalCat').value.trim() || 'general';
                const altText = document.getElementById('propGalAlt').value.trim() || titleBase;

                for (let i = 0; i < files.length; i++) {
                    const asset = await uploadContextualImage(files[i], {
                        hotelId: hotel.id,
                        role: 'gallery',
                        altText
                    });
                    await apiRequest('/admin/gallery', {
                        method: 'POST',
                        body: {
                            hotelId: hotel.id,
                            mediaAssetId: asset.id,
                            title: files.length > 1 ? `${titleBase} (${i + 1})` : titleBase,
                            category,
                            sortOrder: order++,
                            isPublished: true
                        }
                    });
                }
                showToast(`Uploaded ${files.length} photo(s) to gallery`);
                renderPropertyDetail(hotelId, tabContent, showToast, onBack, 'gallery');
            } catch (err) {
                showToast(err.message, true);
            }
        });

        const replaceGalInput = document.getElementById('replaceGalFileInput');
        let replaceGalTarget = null;
        subContent.querySelectorAll('.replace-pgal-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                replaceGalTarget = { id: btn.dataset.id, title: btn.dataset.title };
                replaceGalInput.value = '';
                replaceGalInput.click();
            });
        });

        replaceGalInput.addEventListener('change', async () => {
            const file = replaceGalInput.files[0];
            if (!file || !replaceGalTarget) return;
            try {
                const asset = await uploadContextualImage(file, {
                    hotelId: hotel.id,
                    role: 'gallery',
                    altText: replaceGalTarget.title
                });
                await apiRequest(`/admin/gallery/${replaceGalTarget.id}`, {
                    method: 'PATCH',
                    body: { mediaAssetId: asset.id }
                });
                showToast('Gallery photo replaced');
                renderPropertyDetail(hotelId, tabContent, showToast, onBack, 'gallery');
            } catch (err) {
                showToast(err.message, true);
            }
        });

        subContent.querySelectorAll('.save-gal-title-btn').forEach((btn) => {
            btn.addEventListener('click', async () => {
                const inp = subContent.querySelector(`.gal-title-input[data-id="${btn.dataset.id}"]`);
                if (!inp) return;
                await apiRequest(`/admin/gallery/${btn.dataset.id}`, {
                    method: 'PATCH',
                    body: { title: inp.value.trim() }
                });
                showToast('Photo title updated');
            });
        });

        subContent.querySelectorAll('.move-gal-btn').forEach((btn) => {
            btn.addEventListener('click', async () => {
                const idx = Number(btn.dataset.idx);
                const target = idx + Number(btn.dataset.dir);
                const list = [...galleryPhotos];
                [list[idx], list[target]] = [list[target], list[idx]];
                await apiRequest('/admin/gallery/reorder', {
                    method: 'PATCH',
                    body: { items: list.map((item, i) => ({ id: item.id, sortOrder: i + 1 })) }
                });
                showToast('Gallery order updated');
                renderPropertyDetail(hotelId, tabContent, showToast, onBack, 'gallery');
            });
        });

        subContent.querySelectorAll('.toggle-pgal-btn').forEach((btn) => {
            btn.addEventListener('click', async () => {
                await apiRequest(`/admin/gallery/${btn.dataset.id}`, {
                    method: 'PATCH',
                    body: { isPublished: btn.dataset.pub === 'true' }
                });
                showToast('Gallery photo visibility updated');
                renderPropertyDetail(hotelId, tabContent, showToast, onBack, 'gallery');
            });
        });

        subContent.querySelectorAll('.del-pgal-btn').forEach((btn) => {
            btn.addEventListener('click', async () => {
                if (!confirm('Delete this gallery photograph?')) return;
                await apiRequest(`/admin/gallery/${btn.dataset.id}`, { method: 'DELETE' });
                showToast('Gallery photograph deleted');
                renderPropertyDetail(hotelId, tabContent, showToast, onBack, 'gallery');
            });
        });
    }

    switchSub(activeSub);
}
