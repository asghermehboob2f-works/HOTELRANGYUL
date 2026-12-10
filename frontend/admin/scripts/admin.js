import { apiRequest, setCsrfToken } from '../services/api.js';

const loginView = document.getElementById('loginView');
const appShell = document.getElementById('appShell');
const loginForm = document.getElementById('loginForm');
const loginError = document.getElementById('loginError');
const tabContent = document.getElementById('tabContent');
const pageHeading = document.getElementById('pageHeading');
const toastBanner = document.getElementById('toastBanner');
const sidebar = document.getElementById('sidebar');

let currentTab = 'dashboard';

function esc(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function showToast(msg, isError = false) {
    toastBanner.textContent = msg;
    toastBanner.className = `toast ${isError ? 'error' : ''}`;
    setTimeout(() => { toastBanner.className = 'toast hidden'; }, 3500);
}

function showApp(sessionData) {
    setCsrfToken(sessionData.csrfToken);
    document.getElementById('adminNameDisplay').textContent = sessionData.admin.name;
    document.getElementById('adminEmailDisplay').textContent = sessionData.admin.email;
    loginView.classList.add('hidden');
    appShell.classList.remove('hidden');
    loadTab(currentTab);
}

function showLogin() {
    setCsrfToken(null);
    appShell.classList.add('hidden');
    loginView.classList.remove('hidden');
}

async function checkSession() {
    try {
        const data = await apiRequest('/auth/me');
        showApp(data);
    } catch {
        showLogin();
    }
}

loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginError.classList.add('hidden');
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    try {
        const data = await apiRequest('/auth/login', { method: 'POST', body: { email, password } });
        document.getElementById('loginPassword').value = '';
        showApp(data);
    } catch (err) {
        loginError.textContent = err.message;
        loginError.classList.remove('hidden');
    }
});

document.getElementById('logoutBtn').addEventListener('click', async () => {
    try { await apiRequest('/auth/logout', { method: 'POST' }); } catch { /* ignore */ }
    showLogin();
});

document.getElementById('mobileMenuBtn').addEventListener('click', () => {
    sidebar.classList.toggle('open');
});

document.getElementById('sidebarNav').addEventListener('click', (e) => {
    const btn = e.target.closest('.nav-item');
    if (!btn) return;
    document.querySelectorAll('.nav-item').forEach((n) => n.classList.remove('active'));
    btn.classList.add('active');
    currentTab = btn.dataset.tab;
    sidebar.classList.remove('open');
    loadTab(currentTab);
});

async function loadTab(tab) {
    const titles = {
        dashboard: 'Dashboard',
        pages: 'Pages & Content Sections',
        hotels: 'Hotels & Accommodations',
        gallery: 'Gallery & Media Assets',
        amenities: 'Amenities & Announcements',
        settings: 'Navigation & Site Settings',
        audit: 'Security Audit Logs',
        security: 'Account Security'
    };
    pageHeading.textContent = titles[tab] || 'Dashboard';
    tabContent.innerHTML = '<div class="card">Loading...</div>';

    try {
        if (tab === 'dashboard') await renderDashboard();
        else if (tab === 'pages') await renderPages();
        else if (tab === 'hotels') await renderHotels();
        else if (tab === 'gallery') await renderGallery();
        else if (tab === 'amenities') await renderAmenities();
        else if (tab === 'settings') await renderSettings();
        else if (tab === 'audit') await renderAudit();
        else if (tab === 'security') renderSecurity();
    } catch (err) {
        if (err.status === 401) return showLogin();
        tabContent.innerHTML = `<div class="alert alert-error">${esc(err.message)}</div>`;
    }
}

async function renderDashboard() {
    const d = await apiRequest('/admin/dashboard');
    tabContent.innerHTML = `
        <div class="grid-cards">
            <div class="card stat-card"><div class="stat-value">${d.pages.published}/${d.pages.total}</div><div class="stat-label">Published Pages</div></div>
            <div class="card stat-card"><div class="stat-value">${d.sections.published}/${d.sections.total}</div><div class="stat-label">Content Sections</div></div>
            <div class="card stat-card"><div class="stat-value">${d.accommodations.published}/${d.accommodations.total}</div><div class="stat-label">Accommodations</div></div>
            <div class="card stat-card"><div class="stat-value">${d.galleryImages.published}/${d.galleryImages.total}</div><div class="stat-label">Gallery Images</div></div>
            <div class="card stat-card"><div class="stat-value">${d.announcements.published}/${d.announcements.total}</div><div class="stat-label">Active Announcements</div></div>
        </div>
        <div class="card">
            <h3 style="margin-bottom:12px;">Recent Administrative Activity</h3>
            <div class="table-wrap">
                <table>
                    <thead><tr><th>Time</th><th>Admin</th><th>Action</th><th>Resource</th></tr></thead>
                    <tbody>
                        ${d.recentActivities.map((a) => `
                            <tr>
                                <td>${esc(new Date(a.createdAt).toLocaleString())}</td>
                                <td>${esc(a.admin?.email || 'System')}</td>
                                <td><span class="badge badge-ok">${esc(a.action)}</span></td>
                                <td>${esc(a.resourceType)} ${a.resourceId ? `(${esc(a.resourceId.slice(0, 8))})` : ''}</td>
                            </tr>
                        `).join('') || '<tr><td colspan="4">No activity recorded yet.</td></tr>'}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

async function renderPages() {
    const pages = await apiRequest('/admin/pages');
    tabContent.innerHTML = `
        <div class="card">
            <h3 style="margin-bottom:12px;">Add or Update Content Section</h3>
            <form id="sectionForm" class="stack-form">
                <div class="form-row">
                    <div class="field">
                        <label>Page</label>
                        <select id="secPageId" required>
                            ${pages.map((p) => `<option value="${esc(p.id)}">${esc(p.slug)} — ${esc(p.title)}</option>`).join('')}
                        </select>
                    </div>
                    <div class="field"><label>Section Key</label><input id="secKey" required placeholder="e.g. hero, about, offers_intro"></div>
                    <div class="field"><label>Sort Order</label><input id="secOrder" type="number" value="1" min="0"></div>
                </div>
                <div class="form-row">
                    <div class="field"><label>Heading</label><input id="secHeading" placeholder="Section heading"></div>
                    <div class="field"><label>Subheading</label><input id="secSubheading" placeholder="Section subheading"></div>
                </div>
                <div class="field"><label>Body</label><textarea id="secBody" placeholder="Section text content"></textarea></div>
                <div class="form-row">
                    <div class="field"><label>CTA Label</label><input id="secCtaLabel" placeholder="Optional button label"></div>
                    <div class="field"><label>CTA URL</label><input id="secCtaUrl" placeholder="/contact"></div>
                </div>
                <div><button class="btn btn-primary" type="submit">Save Content Section</button></div>
            </form>
        </div>
        ${pages.map((p) => `
            <div class="card">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:10px;flex-wrap:wrap;">
                    <div>
                        <strong>/${esc(p.slug === 'index' ? '' : p.slug)}</strong>
                        <span class="badge ${p.isPublished ? 'badge-ok' : 'badge-muted'}">${p.isPublished ? 'Published' : 'Unpublished'}</span>
                    </div>
                    <button class="btn btn-ghost btn-sm toggle-page-btn" data-id="${esc(p.id)}" data-pub="${!p.isPublished}">
                        ${p.isPublished ? 'Unpublish' : 'Publish'}
                    </button>
                </div>
                <form class="page-meta-form stack-form" data-id="${esc(p.id)}">
                    <div class="form-row">
                        <div class="field"><label>SEO Title</label><input name="title" value="${esc(p.title)}" required></div>
                        <div class="field"><label>Meta Description</label><input name="metaDescription" value="${esc(p.metaDescription)}" required></div>
                    </div>
                    <div><button class="btn btn-ghost btn-sm" type="submit">Update Page Metadata</button></div>
                </form>
                ${p.sections.length ? `
                    <div class="table-wrap" style="margin-top:12px;">
                        <table>
                            <thead><tr><th>Key</th><th>Heading</th><th>Status</th><th>Actions</th></tr></thead>
                            <tbody>
                                ${p.sections.map((s) => `
                                    <tr>
                                        <td><code>${esc(s.sectionKey)}</code></td>
                                        <td>${esc(s.heading || s.body?.slice(0, 60) || '-')}</td>
                                        <td><span class="badge ${s.isPublished ? 'badge-ok' : 'badge-muted'}">${s.isPublished ? 'Published' : 'Hidden'}</span></td>
                                        <td>
                                            <button class="btn btn-ghost btn-sm toggle-sec-btn" data-id="${esc(s.id)}" data-pub="${!s.isPublished}">${s.isPublished ? 'Hide' : 'Show'}</button>
                                            <button class="btn btn-danger btn-sm del-sec-btn" data-id="${esc(s.id)}">Delete</button>
                                        </td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                ` : ''}
            </div>
        `).join('')}
    `;

    document.getElementById('sectionForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        await apiRequest('/admin/content', {
            method: 'POST',
            body: {
                pageId: document.getElementById('secPageId').value,
                sectionKey: document.getElementById('secKey').value.trim(),
                heading: document.getElementById('secHeading').value.trim() || null,
                subheading: document.getElementById('secSubheading').value.trim() || null,
                body: document.getElementById('secBody').value.trim() || null,
                ctaLabel: document.getElementById('secCtaLabel').value.trim() || null,
                ctaUrl: document.getElementById('secCtaUrl').value.trim() || null,
                sortOrder: Number(document.getElementById('secOrder').value) || 0,
                isPublished: true
            }
        });
        showToast('Content section saved');
        renderPages();
    });

    tabContent.querySelectorAll('.page-meta-form').forEach((form) => {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            await apiRequest(`/admin/pages/${form.dataset.id}`, {
                method: 'PATCH',
                body: {
                    title: form.title.value.trim(),
                    metaDescription: form.metaDescription.value.trim()
                }
            });
            showToast('Page metadata updated');
        });
    });

    tabContent.querySelectorAll('.toggle-page-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
            await apiRequest(`/admin/pages/${btn.dataset.id}`, { method: 'PATCH', body: { isPublished: btn.dataset.pub === 'true' } });
            showToast('Page status updated');
            renderPages();
        });
    });

    tabContent.querySelectorAll('.toggle-sec-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
            await apiRequest(`/admin/content/${btn.dataset.id}`, { method: 'PATCH', body: { isPublished: btn.dataset.pub === 'true' } });
            showToast('Section visibility updated');
            renderPages();
        });
    });

    tabContent.querySelectorAll('.del-sec-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
            if (!confirm('Delete this content section?')) return;
            await apiRequest(`/admin/content/${btn.dataset.id}`, { method: 'DELETE' });
            showToast('Section deleted');
            renderPages();
        });
    });
}

async function renderHotels() {
    const [hotels, accommodations] = await Promise.all([
        apiRequest('/admin/hotels'),
        apiRequest('/admin/accommodations')
    ]);

    tabContent.innerHTML = `
        <div class="card">
            <h3 style="margin-bottom:12px;">Add Accommodation Entry</h3>
            <form id="accForm" class="stack-form">
                <div class="form-row">
                    <div class="field"><label>Property</label><select id="accHotelId">${hotels.map((h) => `<option value="${esc(h.id)}">${esc(h.name)}</option>`).join('')}</select></div>
                    <div class="field"><label>Room / Cottage Name</label><input id="accName" required placeholder="e.g. Deluxe Room"></div>
                    <div class="field"><label>Category Tag</label><input id="accTag" required placeholder="STANDARD / DELUXE"></div>
                    <div class="field"><label>Price Per Night</label><input id="accPrice" placeholder="₹4,500"></div>
                </div>
                <div class="field"><label>Description</label><textarea id="accDesc" required></textarea></div>
                <div class="form-row">
                    <div class="field"><label>Capacity</label><input id="accCap" placeholder="2-3 Guests"></div>
                    <div class="field"><label>Bed Type</label><input id="accBed" placeholder="King Size Bed"></div>
                    <div class="field"><label>Features (comma separated)</label><input id="accFeatures" placeholder="Room Heater, 24/7 Hot Water, Wi-Fi"></div>
                    <div class="field"><label>Sort Order</label><input id="accOrder" type="number" value="0"></div>
                </div>
                <div><button class="btn btn-primary" type="submit">Add Accommodation</button></div>
            </form>
        </div>

        <div class="card">
            <h3 style="margin-bottom:12px;">Existing Accommodations</h3>
            <div class="table-wrap">
                <table>
                    <thead><tr><th>Property</th><th>Name</th><th>Tag</th><th>Rate</th><th>Status</th><th>Actions</th></tr></thead>
                    <tbody>
                        ${accommodations.map((a) => `
                            <tr>
                                <td>${esc(a.hotel?.name)}</td>
                                <td><strong>${esc(a.name)}</strong><br><small style="color:var(--muted)">${esc(a.description.slice(0, 80))}</small></td>
                                <td>${esc(a.categoryTag)}</td>
                                <td>${esc(a.pricePerNight || '-')}</td>
                                <td><span class="badge ${a.isPublished ? 'badge-ok' : 'badge-muted'}">${a.isPublished ? 'Published' : 'Hidden'}</span></td>
                                <td>
                                    <button class="btn btn-ghost btn-sm toggle-acc-btn" data-id="${esc(a.id)}" data-pub="${!a.isPublished}">${a.isPublished ? 'Unpublish' : 'Publish'}</button>
                                    <button class="btn btn-danger btn-sm del-acc-btn" data-id="${esc(a.id)}">Delete</button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>

        ${hotels.map((h) => `
            <div class="card">
                <h3 style="margin-bottom:10px;">${esc(h.name)} (${esc(h.slug)})</h3>
                <form class="hotel-form stack-form" data-id="${esc(h.id)}">
                    <div class="form-row">
                        <div class="field"><label>Tagline</label><input name="tagline" value="${esc(h.tagline || '')}"></div>
                        <div class="field"><label>Phone</label><input name="phone" value="${esc(h.phone)}" required></div>
                        <div class="field"><label>WhatsApp</label><input name="whatsapp" value="${esc(h.whatsapp || '')}"></div>
                        <div class="field"><label>Total Rooms</label><input name="totalRooms" type="number" value="${esc(h.totalRooms)}"></div>
                    </div>
                    <div class="field"><label>Address</label><input name="address" value="${esc(h.address)}" required></div>
                    <div class="field"><label>Description</label><textarea name="description" required>${esc(h.description)}</textarea></div>
                    <div><button class="btn btn-ghost btn-sm" type="submit">Save Property Info</button></div>
                </form>
            </div>
        `).join('')}
    `;

    document.getElementById('accForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const features = document.getElementById('accFeatures').value.split(',').map((s) => s.trim()).filter(Boolean);
        await apiRequest('/admin/accommodations', {
            method: 'POST',
            body: {
                hotelId: document.getElementById('accHotelId').value,
                name: document.getElementById('accName').value.trim(),
                categoryTag: document.getElementById('accTag').value.trim(),
                pricePerNight: document.getElementById('accPrice').value.trim() || null,
                description: document.getElementById('accDesc').value.trim(),
                capacity: document.getElementById('accCap').value.trim() || null,
                bedType: document.getElementById('accBed').value.trim() || null,
                featuresJson: features,
                sortOrder: Number(document.getElementById('accOrder').value) || 0,
                isPublished: true
            }
        });
        showToast('Accommodation added');
        renderHotels();
    });

    tabContent.querySelectorAll('.toggle-acc-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
            await apiRequest(`/admin/accommodations/${btn.dataset.id}`, { method: 'PATCH', body: { isPublished: btn.dataset.pub === 'true' } });
            showToast('Accommodation status updated');
            renderHotels();
        });
    });

    tabContent.querySelectorAll('.del-acc-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
            if (!confirm('Delete this accommodation entry?')) return;
            await apiRequest(`/admin/accommodations/${btn.dataset.id}`, { method: 'DELETE' });
            showToast('Accommodation deleted');
            renderHotels();
        });
    });

    tabContent.querySelectorAll('.hotel-form').forEach((form) => {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            await apiRequest(`/admin/hotels/${form.dataset.id}`, {
                method: 'PATCH',
                body: {
                    tagline: form.tagline.value.trim() || null,
                    phone: form.phone.value.trim(),
                    whatsapp: form.whatsapp.value.trim() || null,
                    totalRooms: Number(form.totalRooms.value) || 0,
                    address: form.address.value.trim(),
                    description: form.description.value.trim()
                }
            });
            showToast('Property details saved');
        });
    });
}

async function renderGallery() {
    const [media, gallery, hotels, unusedReport] = await Promise.all([
        apiRequest('/admin/media?limit=50'),
        apiRequest('/admin/gallery'),
        apiRequest('/admin/hotels'),
        apiRequest('/admin/media/unused')
    ]);

    const unusedCount = unusedReport.unusedAssets.length;
    const orphanCount = unusedReport.orphanedFiles.length;
    const reclaimKb = Math.round((unusedReport.totalReclaimableBytes || 0) / 1024);

    tabContent.innerHTML = `
        <div class="card">
            <h3 style="margin-bottom:12px;">Upload &amp; Optimize Image</h3>
            <form id="uploadForm" class="stack-form">
                <div class="form-row">
                    <div class="field"><label>Image File (JPEG, PNG, WebP, max 10MB)</label><input type="file" id="uploadFile" accept="image/jpeg,image/png,image/webp" required></div>
                    <div class="field"><label>Alt Text</label><input id="uploadAlt" placeholder="Descriptive alt text for SEO"></div>
                    <div class="field"><label>Gallery Title (optional)</label><input id="uploadTitle" placeholder="Add directly to gallery"></div>
                    <div class="field"><label>Property</label><select id="uploadHotel"><option value="">Group / General</option>${hotels.map((h) => `<option value="${esc(h.id)}">${esc(h.name)}</option>`).join('')}</select></div>
                </div>
                <div><button class="btn btn-primary" type="submit" id="uploadSubmitBtn">Upload Image</button></div>
            </form>
        </div>

        <div class="card" style="display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;">
            <div>
                <h3 style="margin-bottom:4px;">Unused &amp; Orphaned Photo Cleanup</h3>
                <p style="font-size:0.86rem;color:var(--muted);">
                    Unused uploaded assets: <strong>${unusedCount}</strong> &middot;
                    Orphaned disk files: <strong>${orphanCount}</strong> &middot;
                    Reclaimable space: <strong>${reclaimKb} KB</strong>
                </p>
            </div>
            <div style="display:flex;gap:8px;">
                <button class="btn btn-ghost btn-sm" id="rescanMediaBtn">Rescan</button>
                <button class="btn btn-danger btn-sm" id="cleanupMediaBtn" ${(unusedCount + orphanCount) === 0 ? 'disabled' : ''}>Clean Up Unused Photos</button>
            </div>
        </div>

        <div class="card">
            <h3 style="margin-bottom:12px;">Gallery Entries</h3>
            <div class="table-wrap">
                <table>
                    <thead><tr><th>Preview</th><th>Title</th><th>Property</th><th>Category</th><th>Order</th><th>Status</th><th>Actions</th></tr></thead>
                    <tbody>
                        ${gallery.map((g) => `
                            <tr>
                                <td><img class="thumb" src="${esc(g.mediaAsset?.publicUrl)}" alt="${esc(g.title)}"></td>
                                <td>${esc(g.title)}</td>
                                <td>${esc(g.hotel?.name || 'General')}</td>
                                <td>${esc(g.category)}</td>
                                <td>${esc(g.sortOrder)}</td>
                                <td><span class="badge ${g.isPublished ? 'badge-ok' : 'badge-muted'}">${g.isPublished ? 'Published' : 'Hidden'}</span></td>
                                <td>
                                    <button class="btn btn-ghost btn-sm toggle-gal-btn" data-id="${esc(g.id)}" data-pub="${!g.isPublished}">${g.isPublished ? 'Unpublish' : 'Publish'}</button>
                                    <button class="btn btn-danger btn-sm del-gal-btn" data-id="${esc(g.id)}">Remove</button>
                                </td>
                            </tr>
                        `).join('') || '<tr><td colspan="7">No gallery entries yet.</td></tr>'}
                    </tbody>
                </table>
            </div>
        </div>

        <div class="card">
            <h3 style="margin-bottom:12px;">Media Library</h3>
            <input type="file" id="replaceFileInput" accept="image/jpeg,image/png,image/webp" class="hidden">
            <div class="table-wrap">
                <table>
                    <thead><tr><th>Preview</th><th>Filename</th><th>Alt Text</th><th>Size</th><th>Actions</th></tr></thead>
                    <tbody>
                        ${media.map((m) => `
                            <tr>
                                <td><img class="thumb" src="${esc(m.publicUrl)}" alt="${esc(m.altText || m.filename)}"></td>
                                <td><code>${esc(m.filename)}</code></td>
                                <td>${esc(m.altText || '-')}</td>
                                <td>${m.sizeBytes ? `${Math.round(m.sizeBytes / 1024)} KB` : 'Static'}</td>
                                <td>
                                    <button class="btn btn-ghost btn-sm replace-media-btn" data-id="${esc(m.id)}">Replace</button>
                                    <button class="btn btn-danger btn-sm del-media-btn" data-id="${esc(m.id)}">Delete</button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;

    document.getElementById('uploadForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const file = document.getElementById('uploadFile').files[0];
        if (!file) return;
        const btn = document.getElementById('uploadSubmitBtn');
        btn.disabled = true;
        btn.textContent = 'Uploading...';
        try {
            const fd = new FormData();
            fd.append('image', file);
            fd.append('altText', document.getElementById('uploadAlt').value.trim());
            const asset = await apiRequest('/admin/media/upload', { method: 'POST', body: fd, isFormData: true });

            const title = document.getElementById('uploadTitle').value.trim();
            if (title) {
                await apiRequest('/admin/gallery', {
                    method: 'POST',
                    body: {
                        hotelId: document.getElementById('uploadHotel').value || null,
                        mediaAssetId: asset.id,
                        title,
                        category: 'general',
                        sortOrder: gallery.length + 1,
                        isPublished: true
                    }
                });
            }
            showToast('Image uploaded and optimized');
            renderGallery();
        } catch (err) {
            showToast(err.message, true);
        } finally {
            btn.disabled = false;
            btn.textContent = 'Upload Image';
        }
    });

    document.getElementById('rescanMediaBtn').addEventListener('click', () => renderGallery());

    document.getElementById('cleanupMediaBtn').addEventListener('click', async () => {
        if (!confirm(`Delete ${unusedCount} unused uploaded asset(s) and ${orphanCount} orphaned disk file(s)?`)) return;
        try {
            const res = await apiRequest('/admin/media/cleanup', { method: 'POST' });
            showToast(`Cleaned ${res.deletedAssetsCount} assets & ${res.deletedOrphanedFilesCount} files`);
            renderGallery();
        } catch (err) {
            showToast(err.message, true);
        }
    });

    const replaceInput = document.getElementById('replaceFileInput');
    let replaceTargetId = null;
    tabContent.querySelectorAll('.replace-media-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            replaceTargetId = btn.dataset.id;
            replaceInput.value = '';
            replaceInput.click();
        });
    });

    replaceInput.addEventListener('change', async () => {
        const file = replaceInput.files[0];
        if (!file || !replaceTargetId) return;
        try {
            const fd = new FormData();
            fd.append('image', file);
            await apiRequest(`/admin/media/${replaceTargetId}/replace`, { method: 'PUT', body: fd, isFormData: true });
            showToast('Image replaced and old file cleaned up');
            renderGallery();
        } catch (err) {
            showToast(err.message, true);
        }
    });

    tabContent.querySelectorAll('.toggle-gal-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
            await apiRequest(`/admin/gallery/${btn.dataset.id}`, { method: 'PATCH', body: { isPublished: btn.dataset.pub === 'true' } });
            showToast('Gallery item updated');
            renderGallery();
        });
    });

    tabContent.querySelectorAll('.del-gal-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
            if (!confirm('Remove this gallery item? Unused uploaded files will also be cleaned up.')) return;
            await apiRequest(`/admin/gallery/${btn.dataset.id}`, { method: 'DELETE' });
            showToast('Gallery item removed');
            renderGallery();
        });
    });

    tabContent.querySelectorAll('.del-media-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
            if (!confirm('Permanently delete this media asset and its file on disk?')) return;
            await apiRequest(`/admin/media/${btn.dataset.id}`, { method: 'DELETE' });
            showToast('Media asset deleted');
            renderGallery();
        });
    });
}

async function renderAmenities() {
    const [amenities, announcements] = await Promise.all([
        apiRequest('/admin/amenities'),
        apiRequest('/admin/announcements')
    ]);

    tabContent.innerHTML = `
        <div class="card">
            <h3 style="margin-bottom:12px;">Add Announcement / Special Offer</h3>
            <form id="annForm" class="stack-form">
                <div class="form-row">
                    <div class="field"><label>Title</label><input id="annTitle" required placeholder="Offer title"></div>
                    <div class="field"><label>Badge Text</label><input id="annBadge" placeholder="DIRECT RATE"></div>
                    <div class="field"><label>Offer Value</label><input id="annVal" placeholder="1 Room Free"></div>
                    <div class="field"><label>Condition</label><input id="annCond" placeholder="on 10+ rooms booking"></div>
                </div>
                <div class="field"><label>Description</label><textarea id="annDesc" required></textarea></div>
                <div><button class="btn btn-primary" type="submit">Publish Announcement</button></div>
            </form>
        </div>
        <div class="card">
            <h3 style="margin-bottom:12px;">Announcements</h3>
            <div class="table-wrap">
                <table>
                    <thead><tr><th>Title</th><th>Value</th><th>Status</th><th>Actions</th></tr></thead>
                    <tbody>
                        ${announcements.map((a) => `
                            <tr>
                                <td><strong>${esc(a.title)}</strong><br><small style="color:var(--muted)">${esc(a.description)}</small></td>
                                <td>${esc(a.offerValue || '-')}</td>
                                <td><span class="badge ${a.isPublished ? 'badge-ok' : 'badge-muted'}">${a.isPublished ? 'Active' : 'Hidden'}</span></td>
                                <td>
                                    <button class="btn btn-ghost btn-sm toggle-ann-btn" data-id="${esc(a.id)}" data-pub="${!a.isPublished}">${a.isPublished ? 'Unpublish' : 'Publish'}</button>
                                    <button class="btn btn-danger btn-sm del-ann-btn" data-id="${esc(a.id)}">Delete</button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
        <div class="card">
            <h3 style="margin-bottom:12px;">Amenities</h3>
            <div class="table-wrap">
                <table>
                    <thead><tr><th>Name</th><th>Category</th><th>Status</th><th>Actions</th></tr></thead>
                    <tbody>
                        ${amenities.map((am) => `
                            <tr>
                                <td>${esc(am.name)}</td>
                                <td>${esc(am.category)}</td>
                                <td><span class="badge ${am.isPublished ? 'badge-ok' : 'badge-muted'}">${am.isPublished ? 'Published' : 'Hidden'}</span></td>
                                <td><button class="btn btn-ghost btn-sm toggle-am-btn" data-id="${esc(am.id)}" data-pub="${!am.isPublished}">${am.isPublished ? 'Hide' : 'Show'}</button></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;

    document.getElementById('annForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        await apiRequest('/admin/announcements', {
            method: 'POST',
            body: {
                title: document.getElementById('annTitle').value.trim(),
                badgeText: document.getElementById('annBadge').value.trim() || null,
                offerValue: document.getElementById('annVal').value.trim() || null,
                offerCondition: document.getElementById('annCond').value.trim() || null,
                description: document.getElementById('annDesc').value.trim(),
                isPublished: true
            }
        });
        showToast('Announcement created');
        renderAmenities();
    });

    tabContent.querySelectorAll('.toggle-ann-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
            await apiRequest(`/admin/announcements/${btn.dataset.id}`, { method: 'PATCH', body: { isPublished: btn.dataset.pub === 'true' } });
            showToast('Announcement updated');
            renderAmenities();
        });
    });

    tabContent.querySelectorAll('.del-ann-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
            if (!confirm('Delete this announcement?')) return;
            await apiRequest(`/admin/announcements/${btn.dataset.id}`, { method: 'DELETE' });
            showToast('Announcement deleted');
            renderAmenities();
        });
    });

    tabContent.querySelectorAll('.toggle-am-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
            await apiRequest(`/admin/amenities/${btn.dataset.id}`, { method: 'PATCH', body: { isPublished: btn.dataset.pub === 'true' } });
            showToast('Amenity updated');
            renderAmenities();
        });
    });
}

async function renderSettings() {
    const [settings, nav] = await Promise.all([
        apiRequest('/admin/settings'),
        apiRequest('/admin/navigation')
    ]);

    tabContent.innerHTML = `
        <div class="card">
            <h3 style="margin-bottom:12px;">Global Contact, Social &amp; Footer Settings</h3>
            <form id="settingsForm" class="stack-form">
                ${settings.map((s) => `
                    <div class="field">
                        <label>${esc(s.key)} (${esc(s.group)})</label>
                        <input name="${esc(s.key)}" data-group="${esc(s.group)}" value="${esc(s.value)}">
                    </div>
                `).join('')}
                <div><button class="btn btn-primary" type="submit">Save Settings</button></div>
            </form>
        </div>
        <div class="card">
            <h3 style="margin-bottom:12px;">Navigation Links</h3>
            <div class="table-wrap">
                <table>
                    <thead><tr><th>Location</th><th>Label</th><th>URL</th><th>Status</th><th>Action</th></tr></thead>
                    <tbody>
                        ${nav.map((n) => `
                            <tr>
                                <td>${esc(n.location)}</td>
                                <td>${esc(n.label)}</td>
                                <td><code>${esc(n.url)}</code></td>
                                <td><span class="badge ${n.isPublished ? 'badge-ok' : 'badge-muted'}">${n.isPublished ? 'Visible' : 'Hidden'}</span></td>
                                <td><button class="btn btn-ghost btn-sm toggle-nav-btn" data-id="${esc(n.id)}" data-pub="${!n.isPublished}">${n.isPublished ? 'Hide' : 'Show'}</button></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;

    document.getElementById('settingsForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const inputs = [...e.target.querySelectorAll('input')];
        await apiRequest('/admin/settings', {
            method: 'PUT',
            body: {
                settings: inputs.map((inp) => ({
                    key: inp.name,
                    value: inp.value,
                    group: inp.dataset.group
                }))
            }
        });
        showToast('Site settings saved');
    });

    tabContent.querySelectorAll('.toggle-nav-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
            await apiRequest(`/admin/navigation/${btn.dataset.id}`, { method: 'PATCH', body: { isPublished: btn.dataset.pub === 'true' } });
            showToast('Navigation updated');
            renderSettings();
        });
    });
}

async function renderAudit() {
    const logs = await apiRequest('/admin/audit-logs?limit=50');
    tabContent.innerHTML = `
        <div class="card">
            <h3 style="margin-bottom:12px;">Immutable Security &amp; Activity Audit Log</h3>
            <div class="table-wrap">
                <table>
                    <thead><tr><th>Timestamp</th><th>Admin</th><th>Action</th><th>Resource</th><th>IP</th></tr></thead>
                    <tbody>
                        ${logs.map((l) => `
                            <tr>
                                <td>${esc(new Date(l.createdAt).toLocaleString())}</td>
                                <td>${esc(l.admin?.email || 'Anonymous/System')}</td>
                                <td><code>${esc(l.action)}</code></td>
                                <td>${esc(l.resourceType)} ${l.resourceId ? `(${esc(l.resourceId.slice(0, 8))})` : ''}</td>
                                <td>${esc(l.ipAddress || '-')}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function renderSecurity() {
    tabContent.innerHTML = `
        <div class="card" style="max-width:520px;">
            <h3 style="margin-bottom:12px;">Change Administrator Password</h3>
            <form id="pwForm" class="stack-form">
                <div class="field"><label>Current Password</label><input type="password" id="curPw" required></div>
                <div class="field"><label>New Password (min 12 chars, upper, lower, number)</label><input type="password" id="newPw" required minlength="12"></div>
                <div><button class="btn btn-primary" type="submit">Update Password</button></div>
            </form>
        </div>
    `;

    document.getElementById('pwForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        await apiRequest('/auth/change-password', {
            method: 'POST',
            body: {
                currentPassword: document.getElementById('curPw').value,
                newPassword: document.getElementById('newPw').value
            }
        });
        e.target.reset();
        showToast('Password updated; other sessions invalidated');
    });
}

checkSession();
