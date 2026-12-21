import { apiRequest, setCsrfToken } from '../services/api.js';
import { esc, renderPropertiesList, renderPropertyDetail } from './propertyView.js';
import { renderContactsView } from './contactsView.js';
import {
    renderExploreKargilHub,
    renderBlogView,
    renderTaxiView,
    renderB2BView,
    renderPromotionsView
} from './tourismView.js';

const loginView = document.getElementById('loginView');
const appShell = document.getElementById('appShell');
const loginForm = document.getElementById('loginForm');
const loginError = document.getElementById('loginError');
const tabContent = document.getElementById('tabContent');
const pageHeading = document.getElementById('pageHeading');
const toastBanner = document.getElementById('toastBanner');
const sidebar = document.getElementById('sidebar');

let currentTab = 'dashboard';
let selectedPropertyId = null;

function showToast(msg, isError = false) {
    toastBanner.textContent = msg;
    toastBanner.className = `toast ${isError ? 'error' : ''}`;
    setTimeout(() => { toastBanner.className = 'toast hidden'; }, 3500);
}

async function refreshUnreadBadge() {
    try {
        const d = await apiRequest('/admin/dashboard');
        const badge = document.getElementById('newContactsBadge');
        if (badge) {
            const count = d.contacts?.newCount || 0;
            badge.textContent = String(count);
            badge.classList.toggle('hidden', count === 0);
        }
        const b2bBadge = document.getElementById('newB2BBadge');
        if (b2bBadge) {
            const bCount = d.tourism?.newB2BEnquiries || 0;
            b2bBadge.textContent = String(bCount);
            b2bBadge.classList.toggle('hidden', bCount === 0);
        }
    } catch { /* ignore */ }
}

function showApp(sessionData) {
    setCsrfToken(sessionData.csrfToken);
    document.getElementById('adminNameDisplay').textContent = sessionData.admin.name;
    document.getElementById('adminEmailDisplay').textContent = sessionData.admin.email;
    loginView.classList.add('hidden');
    appShell.classList.remove('hidden');
    refreshUnreadBadge();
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
    selectedPropertyId = null;
    sidebar.classList.remove('open');
    loadTab(currentTab);
});

async function loadTab(tab) {
    const titles = {
        dashboard: 'Dashboard',
        properties: 'Property Management',
        homepage: 'Homepage Management',
        contacts: 'Contact Submissions',
        destinations: 'Explore Kargil — Destinations',
        blog: 'Travel Blog & Road Updates',
        taxi: 'Taxi & Transportation',
        b2b: 'B2B Travel Trade Enquiries',
        promotions: 'Promotional Pop-ups',
        pages: 'Pages & SEO',
        media: 'Media Library & Cleanup',
        amenities: 'Amenities & Announcements',
        settings: 'Global Contact, Social & Navigation',
        audit: 'Security Audit Logs'
    };
    pageHeading.textContent = titles[tab] || 'Dashboard';
    tabContent.innerHTML = '<div class="card">Loading...</div>';

    try {
        if (tab === 'dashboard') await renderDashboard();
        else if (tab === 'properties') await renderPropertiesSection();
        else if (tab === 'homepage') await renderHomepage();
        else if (tab === 'contacts') await renderContactsView(tabContent, showToast, refreshUnreadBadge);
        else if (tab === 'destinations') await renderExploreKargilHub(tabContent, showToast);
        else if (tab === 'blog') await renderBlogView(tabContent, showToast);
        else if (tab === 'taxi') await renderTaxiView(tabContent, showToast);
        else if (tab === 'b2b') await renderB2BView(tabContent, showToast, refreshUnreadBadge);
        else if (tab === 'promotions') await renderPromotionsView(tabContent, showToast);
        else if (tab === 'pages') await renderPages();
        else if (tab === 'media') await renderMediaLibrary();
        else if (tab === 'amenities') await renderAmenities();
        else if (tab === 'settings') await renderSettings();
        else if (tab === 'audit') await renderAudit();
    } catch (err) {
        if (err.status === 401) return showLogin();
        tabContent.innerHTML = `<div class="alert alert-error">${esc(err.message)}</div>`;
    }
}

async function renderDashboard() {
    const d = await apiRequest('/admin/dashboard');
    tabContent.innerHTML = `
        <div class="grid-cards">
            <div class="card stat-card"><div class="stat-value">${d.hotels?.total ?? 3}</div><div class="stat-label">Managed Properties</div></div>
            <div class="card stat-card"><div class="stat-value">${d.contacts?.newCount ?? 0} / ${d.contacts?.total ?? 0}</div><div class="stat-label">New / Total Inquiries</div></div>
            <div class="card stat-card"><div class="stat-value">${d.pages.published}/${d.pages.total}</div><div class="stat-label">Published Pages</div></div>
            <div class="card stat-card"><div class="stat-value">${d.accommodations.published}/${d.accommodations.total}</div><div class="stat-label">Accommodations</div></div>
            <div class="card stat-card"><div class="stat-value">${d.galleryImages.published}/${d.galleryImages.total}</div><div class="stat-label">Gallery Photos</div></div>
            <div class="card stat-card"><div class="stat-value">${d.announcements.published}/${d.announcements.total}</div><div class="stat-label">Active Offers</div></div>
            <div class="card stat-card"><div class="stat-value">${d.tourism?.destinations ?? 0}</div><div class="stat-label">Kargil Destinations</div></div>
            <div class="card stat-card"><div class="stat-value">${d.tourism?.blogPosts ?? 0}</div><div class="stat-label">Blog Articles</div></div>
            <div class="card stat-card"><div class="stat-value">${d.tourism?.taxiPackages ?? 0}</div><div class="stat-label">Taxi Routes</div></div>
            <div class="card stat-card"><div class="stat-value">${d.tourism?.newB2BEnquiries ?? 0}</div><div class="stat-label">New B2B Enquiries</div></div>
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

async function renderPropertiesSection() {
    if (selectedPropertyId) {
        await renderPropertyDetail(selectedPropertyId, tabContent, showToast, () => {
            selectedPropertyId = null;
            renderPropertiesSection();
        });
    } else {
        await renderPropertiesList(tabContent, showToast, (id) => {
            selectedPropertyId = id;
            renderPropertiesSection();
        });
    }
}

async function renderHomepage() {
    const [pages, gallery] = await Promise.all([
        apiRequest('/admin/pages'),
        apiRequest('/admin/gallery?category=homepage_hero')
    ]);
    const homePage = pages.find((p) => p.slug === 'index');
    if (!homePage) {
        tabContent.innerHTML = '<div class="alert alert-error">Homepage record not found in database.</div>';
        return;
    }

    const heroSection = homePage.sections.find((s) => s.sectionKey === 'hero') || {};
    const dynamicSections = homePage.sections.filter((s) => s.sectionKey !== 'hero');

    tabContent.innerHTML = `
        <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
                <h3>Homepage Hero Content</h3>
                <a href="/" target="_blank" rel="noopener" class="btn btn-ghost btn-sm">Preview Homepage</a>
            </div>
            <form id="homeHeroForm" class="stack-form">
                <div class="form-row">
                    <div class="field"><label>Main Hero Heading</label><input id="hhHeading" value="${esc(heroSection.heading || 'RANGYUL GROUP OF HOTELS')}"></div>
                    <div class="field"><label>Hero Subtitle</label><input id="hhSubheading" value="${esc(heroSection.subheading || '')}"></div>
                </div>
                <div class="form-row">
                    <div class="field"><label>Primary CTA Button Label</label><input id="hhCtaLabel" value="${esc(heroSection.ctaLabel || '')}"></div>
                    <div class="field"><label>Primary CTA Link</label><input id="hhCtaUrl" value="${esc(heroSection.ctaUrl || '#properties')}"></div>
                </div>
                <div><button class="btn btn-primary btn-sm" type="submit">Save Hero Content</button></div>
            </form>
        </div>

        <div class="card">
            <h3 style="margin-bottom:12px;">Homepage Hero Background Slides (${gallery.length})</h3>
            <form id="heroSlideUploadForm" class="stack-form" style="margin-bottom:16px;">
                <div class="form-row">
                    <div class="field"><label>Add Hero Slide Image</label><input type="file" id="heroSlideFile" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" required></div>
                    <div class="field"><label>Slide Title</label><input id="heroSlideTitle" required placeholder="e.g. Himalayan Sunrise View"></div>
                    <div class="field"><label>Alt Text</label><input id="heroSlideAlt" placeholder="SEO alt text"></div>
                </div>
                <div><button class="btn btn-primary btn-sm" type="submit">Upload Hero Slide</button></div>
            </form>
            <div class="table-wrap">
                <table>
                    <thead><tr><th>Preview</th><th>Title</th><th>Order</th><th>Status</th><th>Actions</th></tr></thead>
                    <tbody>
                        ${gallery.map((g, idx) => `
                            <tr>
                                <td><img class="thumb" src="${esc(g.mediaAsset?.publicUrl)}" alt="${esc(g.title)}"></td>
                                <td>${esc(g.title)}</td>
                                <td>
                                    <button class="btn btn-ghost btn-sm move-hs-btn" data-idx="${idx}" data-dir="-1" ${idx === 0 ? 'disabled' : ''}>&uarr;</button>
                                    <button class="btn btn-ghost btn-sm move-hs-btn" data-idx="${idx}" data-dir="1" ${idx === gallery.length - 1 ? 'disabled' : ''}>&darr;</button>
                                </td>
                                <td><span class="badge ${g.isPublished ? 'badge-ok' : 'badge-muted'}">${g.isPublished ? 'Published' : 'Hidden'}</span></td>
                                <td>
                                    <button class="btn btn-ghost btn-sm toggle-hs-btn" data-id="${esc(g.id)}" data-pub="${!g.isPublished}">${g.isPublished ? 'Hide' : 'Show'}</button>
                                    <button class="btn btn-danger btn-sm del-hs-btn" data-id="${esc(g.id)}">Remove</button>
                                </td>
                            </tr>
                        `).join('') || '<tr><td colspan="5">No hero slides configured.</td></tr>'}
                    </tbody>
                </table>
            </div>
        </div>

        <div class="card">
            <h3 style="margin-bottom:12px;">Add Design-Compatible Homepage Section</h3>
            <form id="addHomeSecForm" class="stack-form">
                <div class="form-row">
                    <div class="field"><label>Section Key (slug)</label><input id="ahsKey" required pattern="[a-z0-9_-]+" placeholder="e.g. seasonal_notice"></div>
                    <div class="field"><label>Section Template</label>
                        <select id="ahsType">
                            <option value="text_banner">Text Banner (Gold Accent)</option>
                            <option value="feature_highlight">Feature Highlight</option>
                            <option value="announcement_banner">Announcement Banner</option>
                            <option value="image_text">Image + Text Block</option>
                        </select>
                    </div>
                    <div class="field"><label>Heading</label><input id="ahsHeading" required></div>
                    <div class="field"><label>Subheading</label><input id="ahsSubheading"></div>
                </div>
                <div class="field"><label>Body Text</label><textarea id="ahsBody" required></textarea></div>
                <div class="form-row">
                    <div class="field"><label>Button Label (optional)</label><input id="ahsCtaLabel" placeholder="Learn More"></div>
                    <div class="field"><label>Button URL (optional)</label><input id="ahsCtaUrl" placeholder="/contact"></div>
                    <div class="field"><label>Image URL (optional, for Image+Text)</label><input id="ahsImgUrl" placeholder="/uploads/..."></div>
                </div>
                <div><button class="btn btn-primary btn-sm" type="submit">Add Homepage Section</button></div>
            </form>
        </div>

        <div class="card">
            <h3 style="margin-bottom:12px;">Custom Homepage Sections (${dynamicSections.length})</h3>
            <div class="table-wrap">
                <table>
                    <thead><tr><th>Key</th><th>Template</th><th>Heading</th><th>Order</th><th>Status</th><th>Actions</th></tr></thead>
                    <tbody>
                        ${dynamicSections.map((s, idx) => `
                            <tr>
                                <td><code>${esc(s.sectionKey)}</code></td>
                                <td>${esc(s.sectionType)}</td>
                                <td>${esc(s.heading || '-')}</td>
                                <td>
                                    <button class="btn btn-ghost btn-sm move-ds-btn" data-idx="${idx}" data-dir="-1" ${idx === 0 ? 'disabled' : ''}>&uarr;</button>
                                    <button class="btn btn-ghost btn-sm move-ds-btn" data-idx="${idx}" data-dir="1" ${idx === dynamicSections.length - 1 ? 'disabled' : ''}>&darr;</button>
                                </td>
                                <td><span class="badge ${s.isPublished ? 'badge-ok' : 'badge-muted'}">${s.isPublished ? 'Published' : 'Hidden'}</span></td>
                                <td>
                                    <button class="btn btn-ghost btn-sm toggle-ds-btn" data-id="${esc(s.id)}" data-pub="${!s.isPublished}">${s.isPublished ? 'Hide' : 'Show'}</button>
                                    <button class="btn btn-danger btn-sm del-ds-btn" data-id="${esc(s.id)}">Delete</button>
                                </td>
                            </tr>
                        `).join('') || '<tr><td colspan="6">No extra homepage sections added yet.</td></tr>'}
                    </tbody>
                </table>
            </div>
        </div>
    `;

    document.getElementById('homeHeroForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        await apiRequest('/admin/content', {
            method: 'POST',
            body: {
                pageId: homePage.id,
                sectionKey: 'hero',
                sectionType: 'standard',
                heading: document.getElementById('hhHeading').value.trim() || null,
                subheading: document.getElementById('hhSubheading').value.trim() || null,
                ctaLabel: document.getElementById('hhCtaLabel').value.trim() || null,
                ctaUrl: document.getElementById('hhCtaUrl').value.trim() || null,
                sortOrder: 1,
                isPublished: true
            }
        });
        showToast('Homepage hero updated');
    });

    document.getElementById('heroSlideUploadForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const file = document.getElementById('heroSlideFile').files[0];
        if (!file) return;
        try {
            const fd = new FormData();
            fd.append('image', file);
            fd.append('altText', document.getElementById('heroSlideAlt').value.trim());
            const asset = await apiRequest('/admin/media/upload', { method: 'POST', body: fd, isFormData: true });
            await apiRequest('/admin/gallery', {
                method: 'POST',
                body: {
                    hotelId: null,
                    mediaAssetId: asset.id,
                    title: document.getElementById('heroSlideTitle').value.trim(),
                    category: 'homepage_hero',
                    sortOrder: gallery.length + 1,
                    isPublished: true
                }
            });
            showToast('Hero slide uploaded');
            renderHomepage();
        } catch (err) {
            showToast(err.message, true);
        }
    });

    tabContent.querySelectorAll('.move-hs-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
            const idx = Number(btn.dataset.idx);
            const target = idx + Number(btn.dataset.dir);
            const list = [...gallery];
            [list[idx], list[target]] = [list[target], list[idx]];
            await apiRequest('/admin/gallery/reorder', {
                method: 'PATCH',
                body: { items: list.map((it, i) => ({ id: it.id, sortOrder: i + 1 })) }
            });
            showToast('Hero slide order updated');
            renderHomepage();
        });
    });

    tabContent.querySelectorAll('.toggle-hs-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
            await apiRequest(`/admin/gallery/${btn.dataset.id}`, { method: 'PATCH', body: { isPublished: btn.dataset.pub === 'true' } });
            showToast('Hero slide updated');
            renderHomepage();
        });
    });

    tabContent.querySelectorAll('.del-hs-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
            if (!confirm('Remove this hero slide?')) return;
            await apiRequest(`/admin/gallery/${btn.dataset.id}`, { method: 'DELETE' });
            showToast('Hero slide removed');
            renderHomepage();
        });
    });

    document.getElementById('addHomeSecForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
            await apiRequest('/admin/content', {
                method: 'POST',
                body: {
                    pageId: homePage.id,
                    sectionKey: document.getElementById('ahsKey').value.trim(),
                    sectionType: document.getElementById('ahsType').value,
                    heading: document.getElementById('ahsHeading').value.trim(),
                    subheading: document.getElementById('ahsSubheading').value.trim() || null,
                    body: document.getElementById('ahsBody').value.trim(),
                    ctaLabel: document.getElementById('ahsCtaLabel').value.trim() || null,
                    ctaUrl: document.getElementById('ahsCtaUrl').value.trim() || null,
                    imageUrl: document.getElementById('ahsImgUrl').value.trim() || null,
                    sortOrder: dynamicSections.length + 2,
                    isPublished: true
                }
            });
            showToast('Homepage section added');
            renderHomepage();
        } catch (err) {
            showToast(err.message, true);
        }
    });

    tabContent.querySelectorAll('.move-ds-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
            const idx = Number(btn.dataset.idx);
            const target = idx + Number(btn.dataset.dir);
            const list = [...dynamicSections];
            [list[idx], list[target]] = [list[target], list[idx]];
            await apiRequest('/admin/content/reorder', {
                method: 'PATCH',
                body: { items: list.map((it, i) => ({ id: it.id, sortOrder: i + 2 })) }
            });
            showToast('Section order updated');
            renderHomepage();
        });
    });

    tabContent.querySelectorAll('.toggle-ds-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
            await apiRequest(`/admin/content/${btn.dataset.id}`, { method: 'PATCH', body: { isPublished: btn.dataset.pub === 'true' } });
            showToast('Section updated');
            renderHomepage();
        });
    });

    tabContent.querySelectorAll('.del-ds-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
            if (!confirm('Delete this homepage section?')) return;
            await apiRequest(`/admin/content/${btn.dataset.id}`, { method: 'DELETE' });
            showToast('Section deleted');
            renderHomepage();
        });
    });
}

async function renderPages() {
    const pages = await apiRequest('/admin/pages');
    tabContent.innerHTML = pages.map((p) => `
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
        </div>
    `).join('');

    tabContent.querySelectorAll('.page-meta-form').forEach((form) => {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            await apiRequest(`/admin/pages/${form.dataset.id}`, {
                method: 'PATCH',
                body: { title: form.title.value.trim(), metaDescription: form.metaDescription.value.trim() }
            });
            showToast('Page SEO updated');
        });
    });

    tabContent.querySelectorAll('.toggle-page-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
            await apiRequest(`/admin/pages/${btn.dataset.id}`, { method: 'PATCH', body: { isPublished: btn.dataset.pub === 'true' } });
            showToast('Page status updated');
            renderPages();
        });
    });
}

async function renderMediaLibrary() {
    let filterState = { q: '', usage: 'all', hotelId: '', role: 'all' };

    async function load() {
        const params = new URLSearchParams({ limit: '50', usage: filterState.usage, role: filterState.role });
        if (filterState.q) params.set('q', filterState.q);
        if (filterState.hotelId === 'tourism') params.set('scope', 'tourism');
        else if (filterState.hotelId) params.set('hotelId', filterState.hotelId);

        const [media, unusedReport, hotels] = await Promise.all([
            apiRequest(`/admin/media?${params.toString()}`),
            apiRequest('/admin/media/unused'),
            apiRequest('/admin/hotels')
        ]);

        const unusedCount = unusedReport.unusedAssets.length;
        const orphanCount = unusedReport.orphanedFiles.length;
        const reclaimKb = Math.round((unusedReport.totalReclaimableBytes || 0) / 1024);

        tabContent.innerHTML = `
            <div class="card">
                <h3 style="margin-bottom:12px;">Upload &amp; Optimize Image</h3>
                <form id="uploadForm" class="stack-form">
                    <div class="form-row">
                        <div class="field"><label>Image File (JPEG, PNG, WebP, max 10MB)</label><input type="file" id="uploadFile" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" required></div>
                        <div class="field"><label>Property</label><select id="uploadHotelId"><option value="">Group / Homepage</option>${hotels.map((h) => `<option value="${esc(h.id)}">${esc(h.name)}</option>`).join('')}</select></div>
                        <div class="field"><label>Image Role</label>
                            <select id="uploadRole">
                                <option value="general">General</option>
                                <option value="hero">Hero</option>
                                <option value="cover">Cover</option>
                                <option value="homepage_card">Homepage Card</option>
                                <option value="room">Room</option>
                                <option value="gallery">Gallery</option>
                            </select>
                        </div>
                        <div class="field"><label>Alt Text</label><input id="uploadAlt" placeholder="Descriptive alt text for SEO"></div>
                    </div>
                    <div><button class="btn btn-primary btn-sm" type="submit" id="uploadSubmitBtn">Upload Image</button></div>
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
                <form id="mediaFilterForm" class="form-row" style="align-items:end;margin-bottom:14px;">
                    <div class="field"><label>Search Filename / Alt Text</label><input id="mfSearch" value="${esc(filterState.q)}" placeholder="Search..."></div>
                    <div class="field"><label>Property / Scope</label>
                        <select id="mfHotel">
                            <option value="">All Properties &amp; Tourism</option>
                            <option value="tourism" ${filterState.hotelId === 'tourism' ? 'selected' : ''}>Explore Kargil / Tourism</option>
                            ${hotels.map((h) => `<option value="${esc(h.id)}" ${filterState.hotelId === h.id ? 'selected' : ''}>${esc(h.name)}</option>`).join('')}
                        </select>
                    </div>
                    <div class="field"><label>Role</label>
                        <select id="mfRole">
                            ${['all', 'hero', 'cover', 'homepage_card', 'room', 'gallery', 'general'].map((r) => `<option value="${r}" ${filterState.role === r ? 'selected' : ''}>${r === 'all' ? 'All Roles' : r}</option>`).join('')}
                        </select>
                    </div>
                    <div class="field"><label>Usage</label>
                        <select id="mfUsage">
                            <option value="all" ${filterState.usage === 'all' ? 'selected' : ''}>All Images</option>
                            <option value="used" ${filterState.usage === 'used' ? 'selected' : ''}>In Use Only</option>
                            <option value="unused" ${filterState.usage === 'unused' ? 'selected' : ''}>Unused Only</option>
                        </select>
                    </div>
                    <div><button class="btn btn-primary btn-sm" type="submit">Filter</button></div>
                </form>

                <input type="file" id="replaceFileInput" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" class="hidden">
                <div class="table-wrap">
                    <table>
                        <thead><tr><th>Preview</th><th>Filename &amp; Info</th><th>Property / Role</th><th>Where Used</th><th>Actions</th></tr></thead>
                        <tbody>
                            ${media.map((m) => `
                                <tr>
                                    <td><img class="thumb" src="${esc(m.publicUrl)}" alt="${esc(m.altText || m.filename)}"></td>
                                    <td>
                                        <code>${esc(m.filename)}</code><br>
                                        <small style="color:var(--muted)">
                                            ${esc(m.mimeType)} &middot;
                                            ${m.width && m.height ? `${m.width}x${m.height}px &middot;` : ''}
                                            ${m.sizeBytes ? `${Math.round(m.sizeBytes / 1024)} KB` : 'Static'}
                                        </small>
                                        ${m.altText ? `<br><small>${esc(m.altText)}</small>` : ''}
                                    </td>
                                    <td>
                                        <span class="badge badge-muted">${esc(m.hotel?.name || 'Group')}</span><br>
                                        <small style="color:var(--gold)">${esc(m.role || 'general')}</small>
                                    </td>
                                    <td>
                                        ${(m.usages || []).length
                                            ? m.usages.map((u) => `<span class="usage-pill">${esc(u)}</span>`).join('')
                                            : '<span class="badge badge-muted">Unused</span>'}
                                    </td>
                                    <td>
                                        <button class="btn btn-ghost btn-sm replace-media-btn" data-id="${esc(m.id)}">Replace</button>
                                        <button class="btn btn-danger btn-sm del-media-btn" data-id="${esc(m.id)}">Delete</button>
                                    </td>
                                </tr>
                            `).join('') || '<tr><td colspan="5">No media assets found.</td></tr>'}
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
                fd.append('hotelId', document.getElementById('uploadHotelId').value);
                fd.append('role', document.getElementById('uploadRole').value);
                fd.append('altText', document.getElementById('uploadAlt').value.trim());
                await apiRequest('/admin/media/upload', { method: 'POST', body: fd, isFormData: true });
                showToast('Image uploaded and optimized');
                load();
            } catch (err) {
                showToast(err.message, true);
            } finally {
                btn.disabled = false;
                btn.textContent = 'Upload Image';
            }
        });

        document.getElementById('mediaFilterForm').addEventListener('submit', (e) => {
            e.preventDefault();
            filterState.q = document.getElementById('mfSearch').value.trim();
            filterState.hotelId = document.getElementById('mfHotel').value;
            filterState.role = document.getElementById('mfRole').value;
            filterState.usage = document.getElementById('mfUsage').value;
            load();
        });

        document.getElementById('rescanMediaBtn').addEventListener('click', () => load());
        document.getElementById('cleanupMediaBtn').addEventListener('click', async () => {
            if (!confirm(`Delete ${unusedCount} unused uploaded asset(s) and ${orphanCount} orphaned disk file(s)?`)) return;
            const res = await apiRequest('/admin/media/cleanup', { method: 'POST' });
            showToast(`Cleaned ${res.deletedAssetsCount} assets & ${res.deletedOrphanedFilesCount} files`);
            load();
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
                load();
            } catch (err) {
                showToast(err.message, true);
            }
        });

        tabContent.querySelectorAll('.del-media-btn').forEach((btn) => {
            btn.addEventListener('click', async () => {
                if (!confirm('Permanently delete this media asset?')) return;
                try {
                    await apiRequest(`/admin/media/${btn.dataset.id}`, { method: 'DELETE' });
                    showToast('Media asset deleted');
                    load();
                } catch (err) {
                    showToast(err.message, true);
                }
            });
        });
    }

    await load();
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
                <div><button class="btn btn-primary btn-sm" type="submit">Publish Announcement</button></div>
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
    const visibleSettings = settings.filter((s) => s.key !== 'env_synced_admin_id');

    tabContent.innerHTML = `
        <div class="card">
            <h3 style="margin-bottom:12px;">Global Contact, Social, Maps &amp; Footer Settings</h3>
            <p style="font-size:0.85rem;color:var(--muted);margin-bottom:14px;">Changes saved here automatically update matching phone numbers, emails, addresses, social links, and map links across the public website.</p>
            <form id="settingsForm" class="stack-form">
                ${visibleSettings.map((s) => `
                    <div class="field">
                        <label>${esc(s.key)} (${esc(s.group)})</label>
                        <input name="${esc(s.key)}" data-group="${esc(s.group)}" value="${esc(s.value)}">
                    </div>
                `).join('')}
                <div><button class="btn btn-primary btn-sm" type="submit">Save Global Settings</button></div>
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
        showToast('Global settings saved & live');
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

checkSession();
