import { apiRequest } from '../services/api.js';
import { esc } from './propertyView.js';

function slugify(str) {
    return String(str || '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

function toDatetimeLocal(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// ===========================================================================
// 1. DESTINATIONS (Explore Kargil)
// ===========================================================================
export async function renderDestinationsView(tabContent, showToast) {
    let editingId = null;

    async function load() {
        const destinations = await apiRequest('/admin/destinations');
        const editing = editingId ? destinations.find((d) => d.id === editingId) : null;

        tabContent.innerHTML = `
            <div class="card">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:10px;">
                    <h3>${editing ? `Edit Destination: ${esc(editing.name)}` : 'Add Tourist Destination'}</h3>
                    <div style="display:flex;gap:8px;">
                        ${editing ? '<button type="button" id="cancelDestEdit" class="btn btn-ghost btn-sm">Cancel Edit</button>' : ''}
                        <a href="/explore-kargil" target="_blank" rel="noopener" class="btn btn-ghost btn-sm">View Public Page</a>
                    </div>
                </div>
                <form id="destForm" class="stack-form">
                    <div class="form-row">
                        <div class="field"><label>Destination Name *</label><input id="dName" required value="${esc(editing?.name || '')}" placeholder="e.g. Drang-Drung Glacier"></div>
                        <div class="field"><label>URL Slug *</label><input id="dSlug" required pattern="[a-z0-9-]+" value="${esc(editing?.slug || '')}" ${editing ? 'readonly' : ''} placeholder="drang-drung-glacier"></div>
                        <div class="field"><label>Category</label>
                            <select id="dCategory">
                                ${['attraction', 'historical', 'heritage', 'monastery', 'village', 'viewpoint', 'adventure', 'seasonal', 'lake'].map((c) => `
                                    <option value="${c}" ${editing?.category === c ? 'selected' : ''}>${c}</option>
                                `).join('')}
                            </select>
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="field"><label>Distance from Kargil</label><input id="dDistance" value="${esc(editing?.distanceFromKargil || '')}" placeholder="e.g. 56 km west of Kargil"></div>
                        <div class="field"><label>Travel Time</label><input id="dTravelTime" value="${esc(editing?.travelTime || '')}" placeholder="e.g. 1.5 hours by road"></div>
                        <div class="field"><label>Time Required</label><input id="dTimeReq" value="${esc(editing?.timeRequired || '')}" placeholder="e.g. 2–3 hours"></div>
                        <div class="field"><label>Best Time to Visit</label><input id="dBestTime" value="${esc(editing?.bestTimeToVisit || '')}" placeholder="e.g. May to October"></div>
                        <div class="field"><label>Altitude</label><input id="dAltitude" value="${esc(editing?.altitude || '')}" placeholder="e.g. 3,280 m"></div>
                    </div>
                    <div class="field"><label>Short Summary (for cards &amp; SEO) *</label><textarea id="dSummary" rows="2" required>${esc(editing?.summary || '')}</textarea></div>
                    <div class="field"><label>Full Description (supports ## headings and - bullet lists) *</label><textarea id="dDesc" rows="5" required>${esc(editing?.description || '')}</textarea></div>
                    <div class="form-row">
                        <div class="field"><label>How to Reach</label><textarea id="dReach" rows="2">${esc(editing?.howToReach || '')}</textarea></div>
                        <div class="field"><label>Visitor Tips &amp; Restrictions</label><textarea id="dTips" rows="2">${esc(editing?.tips || '')}</textarea></div>
                    </div>
                    <div class="form-row">
                        <div class="field"><label>Hero Image URL (or upload below)</label><input id="dHeroUrl" value="${esc(editing?.heroImageUrl || '')}" placeholder="/assets/images/hero-1.jpg"></div>
                        <div class="field"><label>Upload New Hero Photo</label><input type="file" id="dHeroFile" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"></div>
                        <div class="field"><label>Sort Order</label><input id="dOrder" type="number" min="0" value="${editing?.sortOrder ?? destinations.length}"></div>
                    </div>
                    <div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap;">
                        <label style="display:inline-flex;align-items:center;gap:6px;font-size:0.9rem;"><input type="checkbox" id="dFeatured" ${editing?.featured ? 'checked' : ''}> Featured Destination</label>
                        <label style="display:inline-flex;align-items:center;gap:6px;font-size:0.9rem;"><input type="checkbox" id="dPublished" ${editing ? (editing.isPublished ? 'checked' : '') : 'checked'}> Published</label>
                        <button type="submit" class="btn btn-primary btn-sm">${editing ? 'Save Destination' : 'Create Destination'}</button>
                    </div>
                </form>
            </div>

            ${editing ? `
                <div class="card">
                    <h3 style="margin-bottom:10px;">Destination Gallery Photos (${(editing.images || []).length})</h3>
                    <form id="destGalleryForm" class="form-row" style="align-items:end;margin-bottom:14px;">
                        <div class="field"><label>Add Gallery Image</label><input type="file" id="dgFile" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" required></div>
                        <div class="field"><label>Caption</label><input id="dgCaption" placeholder="Optional caption"></div>
                        <div><button type="submit" class="btn btn-primary btn-sm">Upload Photo</button></div>
                    </form>
                    <div style="display:flex;gap:12px;flex-wrap:wrap;">
                        ${(editing.images || []).map((img) => `
                            <div style="width:160px;border:1px solid var(--border);border-radius:8px;overflow:hidden;background:var(--surface-2);">
                                <img src="${esc(img.mediaAsset?.publicUrl)}" style="width:100%;height:100px;object-fit:cover;">
                                <div style="padding:8px;font-size:0.8rem;">
                                    <div style="margin-bottom:6px;">${esc(img.caption || img.title)}</div>
                                    <button type="button" class="btn btn-danger btn-sm del-dest-img-btn" data-id="${esc(img.id)}">Remove</button>
                                </div>
                            </div>
                        `).join('') || '<p style="color:var(--muted);font-size:0.86rem;">No extra gallery photos added yet.</p>'}
                    </div>
                </div>
            ` : ''}

            <div class="card">
                <h3 style="margin-bottom:12px;">All Tourist Destinations (${destinations.length})</h3>
                <div class="table-wrap">
                    <table>
                        <thead><tr><th>Photo</th><th>Destination</th><th>Distance &amp; Best Time</th><th>Status</th><th>Actions</th></tr></thead>
                        <tbody>
                            ${destinations.map((d) => `
                                <tr>
                                    <td><img class="thumb" src="${esc(d.heroImageUrl || '/assets/images/hero-1.jpg')}" alt="${esc(d.name)}"></td>
                                    <td>
                                        <strong>${esc(d.name)}</strong><br>
                                        <small style="color:var(--muted);"><code>/destinations/${esc(d.slug)}</code> &middot; ${esc(d.category)}</small>
                                    </td>
                                    <td>
                                        <small>${esc(d.distanceFromKargil || '-')}</small><br>
                                        <small style="color:var(--muted);">${esc(d.bestTimeToVisit || '-')}</small>
                                    </td>
                                    <td><span class="badge ${d.isPublished ? 'badge-ok' : 'badge-muted'}">${d.isPublished ? 'Published' : 'Hidden'}</span></td>
                                    <td>
                                        <button type="button" class="btn btn-ghost btn-sm edit-dest-btn" data-id="${esc(d.id)}">Edit</button>
                                        <button type="button" class="btn btn-ghost btn-sm toggle-dest-btn" data-id="${esc(d.id)}" data-pub="${!d.isPublished}">${d.isPublished ? 'Hide' : 'Publish'}</button>
                                        <button type="button" class="btn btn-danger btn-sm del-dest-btn" data-id="${esc(d.id)}">Delete</button>
                                    </td>
                                </tr>
                            `).join('') || '<tr><td colspan="5">No destinations yet.</td></tr>'}
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        const nameInput = document.getElementById('dName');
        const slugInput = document.getElementById('dSlug');
        if (!editing && nameInput && slugInput) {
            nameInput.addEventListener('input', () => {
                if (!slugInput.dataset.touched) slugInput.value = slugify(nameInput.value);
            });
            slugInput.addEventListener('input', () => { slugInput.dataset.touched = '1'; });
        }

        document.getElementById('cancelDestEdit')?.addEventListener('click', () => {
            editingId = null;
            load();
        });

        document.getElementById('destForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
                let heroImageUrl = document.getElementById('dHeroUrl').value.trim() || null;
                const file = document.getElementById('dHeroFile').files[0];
                const destSlug = editing ? editing.slug : document.getElementById('dSlug').value.trim();
                if (file) {
                    const fd = new FormData();
                    fd.append('image', file);
                    fd.append('altText', document.getElementById('dName').value.trim());
                    fd.append('scope', 'tourism');
                    fd.append('scopeGroup', 'destinations');
                    fd.append('scopeSlug', destSlug || 'general');
                    fd.append('role', 'hero');
                    const asset = await apiRequest('/admin/media/upload', { method: 'POST', body: fd, isFormData: true });
                    heroImageUrl = asset.publicUrl;
                }

                const payload = {
                    name: document.getElementById('dName').value.trim(),
                    category: document.getElementById('dCategory').value,
                    distanceFromKargil: document.getElementById('dDistance').value.trim() || null,
                    travelTime: document.getElementById('dTravelTime').value.trim() || null,
                    timeRequired: document.getElementById('dTimeReq').value.trim() || null,
                    bestTimeToVisit: document.getElementById('dBestTime').value.trim() || null,
                    altitude: document.getElementById('dAltitude').value.trim() || null,
                    summary: document.getElementById('dSummary').value.trim(),
                    description: document.getElementById('dDesc').value.trim(),
                    howToReach: document.getElementById('dReach').value.trim() || null,
                    tips: document.getElementById('dTips').value.trim() || null,
                    heroImageUrl,
                    sortOrder: Number(document.getElementById('dOrder').value || 0),
                    featured: document.getElementById('dFeatured').checked,
                    isPublished: document.getElementById('dPublished').checked
                };

                if (editing) {
                    await apiRequest(`/admin/destinations/${editing.id}`, { method: 'PATCH', body: payload });
                    showToast('Destination updated');
                } else {
                    payload.slug = document.getElementById('dSlug').value.trim();
                    await apiRequest('/admin/destinations', { method: 'POST', body: payload });
                    showToast('Destination created');
                }
                editingId = null;
                load();
            } catch (err) {
                showToast(err.message, true);
            }
        });

        document.getElementById('destGalleryForm')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const file = document.getElementById('dgFile').files[0];
            if (!file || !editing) return;
            try {
                const fd = new FormData();
                fd.append('image', file);
                fd.append('altText', document.getElementById('dgCaption').value.trim() || editing.name);
                fd.append('scope', 'tourism');
                fd.append('scopeGroup', 'destinations');
                fd.append('scopeSlug', editing.slug);
                fd.append('role', 'gallery');
                const asset = await apiRequest('/admin/media/upload', { method: 'POST', body: fd, isFormData: true });
                await apiRequest(`/admin/destinations/${editing.id}/images`, {
                    method: 'POST',
                    body: { mediaAssetId: asset.id, title: editing.name, caption: document.getElementById('dgCaption').value.trim() || null }
                });
                showToast('Photo added to destination');
                load();
            } catch (err) {
                showToast(err.message, true);
            }
        });

        tabContent.querySelectorAll('.del-dest-img-btn').forEach((btn) => {
            btn.addEventListener('click', async () => {
                if (!confirm('Remove this gallery photo?')) return;
                await apiRequest(`/admin/destinations/images/${btn.dataset.id}`, { method: 'DELETE' });
                showToast('Photo removed');
                load();
            });
        });

        tabContent.querySelectorAll('.edit-dest-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                editingId = btn.dataset.id;
                load();
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
        });

        tabContent.querySelectorAll('.toggle-dest-btn').forEach((btn) => {
            btn.addEventListener('click', async () => {
                await apiRequest(`/admin/destinations/${btn.dataset.id}`, { method: 'PATCH', body: { isPublished: btn.dataset.pub === 'true' } });
                showToast('Destination visibility updated');
                load();
            });
        });

        tabContent.querySelectorAll('.del-dest-btn').forEach((btn) => {
            btn.addEventListener('click', async () => {
                if (!confirm('Delete this destination permanently?')) return;
                await apiRequest(`/admin/destinations/${btn.dataset.id}`, { method: 'DELETE' });
                showToast('Destination deleted');
                if (editingId === btn.dataset.id) editingId = null;
                load();
            });
        });
    }

    await load();
}

// ===========================================================================
// 2. TRAVEL BLOG & ROAD UPDATES
// ===========================================================================
export async function renderBlogView(tabContent, showToast) {
    let editingPostId = null;

    async function load() {
        const [posts, categories] = await Promise.all([
            apiRequest('/admin/blog/posts'),
            apiRequest('/admin/blog/categories')
        ]);
        const editing = editingPostId ? posts.find((p) => p.id === editingPostId) : null;

        tabContent.innerHTML = `
            <div class="card">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:10px;">
                    <h3>${editing ? `Edit Article: ${esc(editing.title)}` : 'Write New Blog Post / Road Update'}</h3>
                    <div style="display:flex;gap:8px;">
                        ${editing ? '<button type="button" id="cancelBlogEdit" class="btn btn-ghost btn-sm">Cancel Edit</button>' : ''}
                        <a href="/blog" target="_blank" rel="noopener" class="btn btn-ghost btn-sm">View Public Blog</a>
                    </div>
                </div>
                <form id="blogPostForm" class="stack-form">
                    <div class="form-row">
                        <div class="field"><label>Article Title *</label><input id="bpTitle" required value="${esc(editing?.title || '')}" placeholder="e.g. Zoji La Road Opening Update"></div>
                        <div class="field"><label>URL Slug *</label><input id="bpSlug" required pattern="[a-z0-9-]+" value="${esc(editing?.slug || '')}" ${editing ? 'readonly' : ''} placeholder="zoji-la-road-update"></div>
                        <div class="field"><label>Category</label>
                            <select id="bpCat">
                                <option value="">Uncategorized</option>
                                ${categories.map((c) => `<option value="${esc(c.id)}" ${editing?.categoryId === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}
                            </select>
                        </div>
                    </div>
                    <div class="field"><label>Excerpt (Card preview text)</label><textarea id="bpExcerpt" rows="2">${esc(editing?.excerpt || '')}</textarea></div>
                    <div class="field"><label>Article Body (supports ## headings, - bullet points, **bold**) *</label><textarea id="bpBody" rows="8" required>${esc(editing?.body || '')}</textarea></div>
                    <div class="form-row">
                        <div class="field"><label>Featured Image URL</label><input id="bpImgUrl" value="${esc(editing?.heroImageUrl || editing?.coverAsset?.publicUrl || '')}" placeholder="/assets/images/hero-1.jpg"></div>
                        <div class="field"><label>Or Upload Featured Photo</label><input type="file" id="bpImgFile" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"></div>
                        <div class="field"><label>Read Minutes</label><input id="bpReadMin" type="number" min="1" max="60" value="${editing?.readMinutes ?? 5}"></div>
                    </div>
                    <div class="form-row">
                        <div class="field"><label>SEO Meta Title</label><input id="bpMetaTitle" value="${esc(editing?.metaTitle || '')}" placeholder="Optional custom SEO title"></div>
                        <div class="field"><label>SEO Meta Description</label><input id="bpMetaDesc" value="${esc(editing?.metaDescription || '')}" placeholder="Optional custom meta description"></div>
                    </div>
                    <div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;">
                        <label style="display:inline-flex;align-items:center;gap:6px;font-size:0.9rem;"><input type="checkbox" id="bpPublished" ${editing ? (editing.isPublished ? 'checked' : '') : 'checked'}> Publish immediately</label>
                        <button type="submit" class="btn btn-primary btn-sm">${editing ? 'Save Article' : 'Publish / Save Article'}</button>
                    </div>
                </form>
            </div>

            <div class="card">
                <h3 style="margin-bottom:12px;">All Articles &amp; Updates (${posts.length})</h3>
                <div class="table-wrap">
                    <table>
                        <thead><tr><th>Cover</th><th>Title &amp; Category</th><th>Status</th><th>Actions</th></tr></thead>
                        <tbody>
                            ${posts.map((p) => `
                                <tr>
                                    <td><img class="thumb" src="${esc(p.coverAsset?.publicUrl || p.heroImageUrl || '/assets/images/hero-2.jpg')}" alt="${esc(p.title)}"></td>
                                    <td>
                                        <strong>${esc(p.title)}</strong><br>
                                        <small style="color:var(--muted);">${esc(p.category?.name || 'General')} &middot; <code>/blog/${esc(p.slug)}</code></small>
                                    </td>
                                    <td><span class="badge ${p.isPublished ? 'badge-ok' : 'badge-muted'}">${p.isPublished ? 'Published' : 'Draft'}</span></td>
                                    <td>
                                        <button type="button" class="btn btn-ghost btn-sm edit-bp-btn" data-id="${esc(p.id)}">Edit</button>
                                        <button type="button" class="btn btn-ghost btn-sm toggle-bp-btn" data-id="${esc(p.id)}" data-pub="${!p.isPublished}">${p.isPublished ? 'Unpublish' : 'Publish'}</button>
                                        <button type="button" class="btn btn-danger btn-sm del-bp-btn" data-id="${esc(p.id)}">Delete</button>
                                    </td>
                                </tr>
                            `).join('') || '<tr><td colspan="4">No blog posts yet.</td></tr>'}
                        </tbody>
                    </table>
                </div>
            </div>

            <div class="card">
                <h3 style="margin-bottom:12px;">Blog Categories (${categories.length})</h3>
                <form id="blogCatForm" class="form-row" style="align-items:end;margin-bottom:14px;">
                    <div class="field"><label>Category Name</label><input id="bcName" required placeholder="e.g. Winter Travel"></div>
                    <div class="field"><label>Slug</label><input id="bcSlug" required pattern="[a-z0-9-]+" placeholder="winter-travel"></div>
                    <div><button type="submit" class="btn btn-primary btn-sm">Add Category</button></div>
                </form>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                    ${categories.map((c) => `
                        <span class="usage-pill">${esc(c.name)} (${c.postCount})</span>
                    `).join('')}
                </div>
            </div>
        `;

        const tIn = document.getElementById('bpTitle');
        const sIn = document.getElementById('bpSlug');
        if (!editing && tIn && sIn) {
            tIn.addEventListener('input', () => { if (!sIn.dataset.touched) sIn.value = slugify(tIn.value); });
            sIn.addEventListener('input', () => { sIn.dataset.touched = '1'; });
        }
        const bcN = document.getElementById('bcName');
        const bcS = document.getElementById('bcSlug');
        if (bcN && bcS) {
            bcN.addEventListener('input', () => { if (!bcS.dataset.touched) bcS.value = slugify(bcN.value); });
            bcS.addEventListener('input', () => { bcS.dataset.touched = '1'; });
        }

        document.getElementById('cancelBlogEdit')?.addEventListener('click', () => { editingPostId = null; load(); });

        document.getElementById('blogPostForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
                let heroImageUrl = document.getElementById('bpImgUrl').value.trim() || null;
                let coverAssetId = editing?.coverAssetId || null;
                const file = document.getElementById('bpImgFile').files[0];
                const postSlug = editing ? editing.slug : document.getElementById('bpSlug').value.trim();
                if (file) {
                    const fd = new FormData();
                    fd.append('image', file);
                    fd.append('altText', document.getElementById('bpTitle').value.trim());
                    fd.append('scope', 'tourism');
                    fd.append('scopeGroup', 'blog');
                    fd.append('scopeSlug', postSlug || 'general');
                    fd.append('role', 'cover');
                    const asset = await apiRequest('/admin/media/upload', { method: 'POST', body: fd, isFormData: true });
                    coverAssetId = asset.id;
                    heroImageUrl = asset.publicUrl;
                }

                const payload = {
                    title: document.getElementById('bpTitle').value.trim(),
                    categoryId: document.getElementById('bpCat').value || null,
                    excerpt: document.getElementById('bpExcerpt').value.trim() || null,
                    body: document.getElementById('bpBody').value.trim(),
                    heroImageUrl,
                    coverAssetId,
                    readMinutes: Number(document.getElementById('bpReadMin').value || 5),
                    metaTitle: document.getElementById('bpMetaTitle').value.trim() || null,
                    metaDescription: document.getElementById('bpMetaDesc').value.trim() || null,
                    isPublished: document.getElementById('bpPublished').checked
                };

                if (editing) {
                    await apiRequest(`/admin/blog/posts/${editing.id}`, { method: 'PATCH', body: payload });
                    showToast('Article updated');
                } else {
                    payload.slug = document.getElementById('bpSlug').value.trim();
                    await apiRequest('/admin/blog/posts', { method: 'POST', body: payload });
                    showToast('Article created');
                }
                editingPostId = null;
                load();
            } catch (err) {
                showToast(err.message, true);
            }
        });

        document.getElementById('blogCatForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
                await apiRequest('/admin/blog/categories', {
                    method: 'POST',
                    body: {
                        name: document.getElementById('bcName').value.trim(),
                        slug: document.getElementById('bcSlug').value.trim(),
                        sortOrder: categories.length + 1
                    }
                });
                showToast('Category added');
                load();
            } catch (err) {
                showToast(err.message, true);
            }
        });

        tabContent.querySelectorAll('.edit-bp-btn').forEach((btn) => {
            btn.addEventListener('click', () => { editingPostId = btn.dataset.id; load(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
        });
        tabContent.querySelectorAll('.toggle-bp-btn').forEach((btn) => {
            btn.addEventListener('click', async () => {
                await apiRequest(`/admin/blog/posts/${btn.dataset.id}`, { method: 'PATCH', body: { isPublished: btn.dataset.pub === 'true' } });
                showToast('Article status updated');
                load();
            });
        });
        tabContent.querySelectorAll('.del-bp-btn').forEach((btn) => {
            btn.addEventListener('click', async () => {
                if (!confirm('Delete this article permanently?')) return;
                await apiRequest(`/admin/blog/posts/${btn.dataset.id}`, { method: 'DELETE' });
                showToast('Article deleted');
                if (editingPostId === btn.dataset.id) editingPostId = null;
                load();
            });
        });
    }

    await load();
}

// ===========================================================================
// 3. TAXI & TRANSPORTATION
// ===========================================================================
export async function renderTaxiView(tabContent, showToast) {
    let editingPkgId = null;

    async function load() {
        const vehicles = await apiRequest('/admin/taxi/vehicles');
        const allPackages = vehicles.flatMap((v) => (v.packages || []).map((p) => ({ ...p, vehicleName: v.name })));
        const editingPkg = editingPkgId ? allPackages.find((p) => p.id === editingPkgId) : null;

        tabContent.innerHTML = `
            <div class="card">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
                    <h3>${editingPkg ? `Edit Taxi Package: ${esc(editingPkg.title)}` : 'Add Taxi Route / Fare Package'}</h3>
                    <div style="display:flex;gap:8px;">
                        ${editingPkg ? '<button type="button" id="cancelPkgEdit" class="btn btn-ghost btn-sm">Cancel</button>' : ''}
                        <a href="/taxi-services-kargil" target="_blank" rel="noopener" class="btn btn-ghost btn-sm">View Public Taxi Page</a>
                    </div>
                </div>
                <form id="taxiPkgForm" class="stack-form">
                    <div class="form-row">
                        ${!editingPkg ? `
                            <div class="field"><label>Vehicle Category *</label>
                                <select id="tpVehicle" required>
                                    ${vehicles.map((v) => `<option value="${esc(v.id)}">${esc(v.name)} (${esc(v.capacity)})</option>`).join('')}
                                </select>
                            </div>
                        ` : ''}
                        <div class="field"><label>Package Title *</label><input id="tpTitle" required value="${esc(editingPkg?.title || '')}" placeholder="e.g. Suru Valley Day Tour"></div>
                        <div class="field"><label>Route Name *</label><input id="tpRoute" required value="${esc(editingPkg?.routeName || '')}" placeholder="Kargil – Sankoo – Parkachik"></div>
                    </div>
                    <div class="form-row">
                        <div class="field"><label>Route Type</label>
                            <select id="tpType">
                                ${['sightseeing', 'outstation', 'transfer', 'multi-day'].map((t) => `<option value="${t}" ${editingPkg?.routeType === t ? 'selected' : ''}>${t}</option>`).join('')}
                            </select>
                        </div>
                        <div class="field"><label>Distance</label><input id="tpDist" value="${esc(editingPkg?.distanceLabel || '')}" placeholder="e.g. ~180 km round trip"></div>
                        <div class="field"><label>Est. Duration</label><input id="tpDur" value="${esc(editingPkg?.durationLabel || '')}" placeholder="e.g. 8–9 Hours"></div>
                        <div class="field"><label>Approx. Fare / Price *</label><input id="tpPrice" required value="${esc(editingPkg?.priceLabel || '')}" placeholder="e.g. ₹6,800 – ₹7,800 (approx.)"></div>
                    </div>
                    <div class="field"><label>Description</label><textarea id="tpDesc" rows="2">${esc(editingPkg?.description || '')}</textarea></div>
                    <div style="display:flex;gap:16px;align-items:center;">
                        <label style="display:inline-flex;align-items:center;gap:6px;font-size:0.9rem;"><input type="checkbox" id="tpPublished" ${editingPkg ? (editingPkg.isPublished ? 'checked' : '') : 'checked'}> Published</label>
                        <button type="submit" class="btn btn-primary btn-sm">${editingPkg ? 'Save Package' : 'Add Taxi Package'}</button>
                    </div>
                </form>
            </div>

            <div class="card">
                <h3 style="margin-bottom:12px;">Add Vehicle Category</h3>
                <form id="taxiVehForm" class="stack-form">
                    <div class="form-row">
                        <div class="field"><label>Vehicle Name *</label><input id="tvName" required placeholder="e.g. Luxury SUV (Innova Crysta)"></div>
                        <div class="field"><label>Category</label>
                            <select id="tvCat">
                                ${['suv', 'sedan', 'van', 'tempo-traveller', 'luxury'].map((c) => `<option value="${c}">${c}</option>`).join('')}
                            </select>
                        </div>
                        <div class="field"><label>Capacity *</label><input id="tvCap" required placeholder="e.g. 6 + 1 Passengers"></div>
                        <div class="field"><label>Models</label><input id="tvModel" placeholder="Innova Crysta / Hycross"></div>
                    </div>
                    <div class="field"><label>Description</label><input id="tvDesc" placeholder="Short description for visitors"></div>
                    <div><button type="submit" class="btn btn-ghost btn-sm">Add Vehicle Category</button></div>
                </form>
            </div>

            ${vehicles.map((v) => `
                <div class="card">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px;">
                        <div>
                            <strong>${esc(v.name)}</strong>
                            <span class="badge badge-muted">${esc(v.capacity)}</span>
                            <span class="badge ${v.isPublished ? 'badge-ok' : 'badge-muted'}">${v.isPublished ? 'Active' : 'Hidden'}</span>
                        </div>
                        <div style="display:flex;gap:8px;">
                            <button type="button" class="btn btn-ghost btn-sm toggle-tv-btn" data-id="${esc(v.id)}" data-pub="${!v.isPublished}">${v.isPublished ? 'Hide' : 'Show'}</button>
                            <button type="button" class="btn btn-danger btn-sm del-tv-btn" data-id="${esc(v.id)}">Delete Vehicle</button>
                        </div>
                    </div>
                    <div class="table-wrap">
                        <table>
                            <thead><tr><th>Package &amp; Route</th><th>Distance / Time</th><th>Fare</th><th>Status</th><th>Actions</th></tr></thead>
                            <tbody>
                                ${(v.packages || []).map((p) => `
                                    <tr>
                                        <td><strong>${esc(p.title)}</strong><br><small style="color:var(--muted);">${esc(p.routeName)}</small></td>
                                        <td><small>${esc(p.distanceLabel || '-')} &middot; ${esc(p.durationLabel || '-')}</small></td>
                                        <td><strong>${esc(p.priceLabel)}</strong></td>
                                        <td><span class="badge ${p.isPublished ? 'badge-ok' : 'badge-muted'}">${p.isPublished ? 'Published' : 'Hidden'}</span></td>
                                        <td>
                                            <button type="button" class="btn btn-ghost btn-sm edit-tp-btn" data-id="${esc(p.id)}">Edit</button>
                                            <button type="button" class="btn btn-ghost btn-sm toggle-tp-btn" data-id="${esc(p.id)}" data-pub="${!p.isPublished}">${p.isPublished ? 'Hide' : 'Show'}</button>
                                            <button type="button" class="btn btn-danger btn-sm del-tp-btn" data-id="${esc(p.id)}">Delete</button>
                                        </td>
                                    </tr>
                                `).join('') || '<tr><td colspan="5">No packages under this vehicle yet.</td></tr>'}
                            </tbody>
                        </table>
                    </div>
                </div>
            `).join('')}
        `;

        document.getElementById('cancelPkgEdit')?.addEventListener('click', () => { editingPkgId = null; load(); });

        document.getElementById('taxiPkgForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
                const payload = {
                    title: document.getElementById('tpTitle').value.trim(),
                    routeName: document.getElementById('tpRoute').value.trim(),
                    routeType: document.getElementById('tpType').value,
                    distanceLabel: document.getElementById('tpDist').value.trim() || null,
                    durationLabel: document.getElementById('tpDur').value.trim() || null,
                    priceLabel: document.getElementById('tpPrice').value.trim(),
                    description: document.getElementById('tpDesc').value.trim() || null,
                    isPublished: document.getElementById('tpPublished').checked
                };
                if (editingPkg) {
                    await apiRequest(`/admin/taxi/packages/${editingPkg.id}`, { method: 'PATCH', body: payload });
                    showToast('Taxi package updated');
                } else {
                    payload.vehicleId = document.getElementById('tpVehicle').value;
                    await apiRequest('/admin/taxi/packages', { method: 'POST', body: payload });
                    showToast('Taxi package created');
                }
                editingPkgId = null;
                load();
            } catch (err) {
                showToast(err.message, true);
            }
        });

        document.getElementById('taxiVehForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
                await apiRequest('/admin/taxi/vehicles', {
                    method: 'POST',
                    body: {
                        name: document.getElementById('tvName').value.trim(),
                        category: document.getElementById('tvCat').value,
                        capacity: document.getElementById('tvCap').value.trim(),
                        exampleModel: document.getElementById('tvModel').value.trim() || null,
                        description: document.getElementById('tvDesc').value.trim() || null,
                        sortOrder: vehicles.length + 1
                    }
                });
                showToast('Vehicle category added');
                load();
            } catch (err) {
                showToast(err.message, true);
            }
        });

        tabContent.querySelectorAll('.edit-tp-btn').forEach((btn) => {
            btn.addEventListener('click', () => { editingPkgId = btn.dataset.id; load(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
        });
        tabContent.querySelectorAll('.toggle-tp-btn').forEach((btn) => {
            btn.addEventListener('click', async () => {
                await apiRequest(`/admin/taxi/packages/${btn.dataset.id}`, { method: 'PATCH', body: { isPublished: btn.dataset.pub === 'true' } });
                showToast('Package updated');
                load();
            });
        });
        tabContent.querySelectorAll('.del-tp-btn').forEach((btn) => {
            btn.addEventListener('click', async () => {
                if (!confirm('Delete this taxi package?')) return;
                await apiRequest(`/admin/taxi/packages/${btn.dataset.id}`, { method: 'DELETE' });
                showToast('Package deleted');
                load();
            });
        });
        tabContent.querySelectorAll('.toggle-tv-btn').forEach((btn) => {
            btn.addEventListener('click', async () => {
                await apiRequest(`/admin/taxi/vehicles/${btn.dataset.id}`, { method: 'PATCH', body: { isPublished: btn.dataset.pub === 'true' } });
                showToast('Vehicle updated');
                load();
            });
        });
        tabContent.querySelectorAll('.del-tv-btn').forEach((btn) => {
            btn.addEventListener('click', async () => {
                if (!confirm('Delete this vehicle category and all its packages?')) return;
                await apiRequest(`/admin/taxi/vehicles/${btn.dataset.id}`, { method: 'DELETE' });
                showToast('Vehicle deleted');
                load();
            });
        });
    }

    await load();
}

// ===========================================================================
// 4. B2B PARTNERSHIP ENQUIRIES
// ===========================================================================
export async function renderB2BView(tabContent, showToast, refreshUnreadBadge) {
    let statusFilter = '';

    async function load() {
        const query = statusFilter ? `?status=${encodeURIComponent(statusFilter)}` : '';
        const list = await apiRequest(`/admin/b2b-enquiries${query}`);

        tabContent.innerHTML = `
            <div class="card" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
                <div>
                    <h3>Travel Trade &amp; B2B Partnership Enquiries (${list.length})</h3>
                    <p style="font-size:0.86rem;color:var(--muted);">Submitted via <a href="/b2b-partnership" target="_blank" rel="noopener">/b2b-partnership</a></p>
                </div>
                <div style="display:flex;gap:8px;align-items:center;">
                    <label style="font-size:0.85rem;">Filter:</label>
                    <select id="b2bStatusFilter">
                        <option value="" ${!statusFilter ? 'selected' : ''}>All</option>
                        <option value="new" ${statusFilter === 'new' ? 'selected' : ''}>New</option>
                        <option value="reviewing" ${statusFilter === 'reviewing' ? 'selected' : ''}>Reviewing</option>
                        <option value="onboarded" ${statusFilter === 'onboarded' ? 'selected' : ''}>Onboarded</option>
                        <option value="archived" ${statusFilter === 'archived' ? 'selected' : ''}>Archived</option>
                    </select>
                </div>
            </div>

            ${list.map((b) => `
                <div class="card">
                    <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
                        <div>
                            <span class="badge ${b.status === 'new' ? 'badge-warn' : 'badge-ok'}">${esc(b.status)}</span>
                            <strong style="margin-left:8px;">${esc(b.companyName)}</strong>
                            <small style="color:var(--muted);margin-left:6px;">(${esc(b.referenceId)})</small><br>
                            <small style="color:var(--muted);">
                                Contact: ${esc(b.contactName)} &middot; ${esc(b.email)} &middot; ${esc(b.phone)}
                                ${b.city ? ` &middot; ${esc(b.city)}` : ''} &middot; ${esc(b.businessType)}
                            </small>
                        </div>
                        <small style="color:var(--muted);">${esc(new Date(b.createdAt).toLocaleString())}</small>
                    </div>
                    ${b.requirements ? `<p style="font-size:0.88rem;margin-bottom:6px;"><strong>Requirements:</strong> ${esc(b.requirements)}</p>` : ''}
                    <p style="font-size:0.9rem;margin-bottom:12px;">${esc(b.message)}</p>
                    <form class="b2b-upd-form form-row" data-id="${esc(b.id)}" style="align-items:end;">
                        <div class="field"><label>Status</label>
                            <select name="status">
                                ${['new', 'reviewing', 'onboarded', 'archived'].map((s) => `<option value="${s}" ${b.status === s ? 'selected' : ''}>${s}</option>`).join('')}
                            </select>
                        </div>
                        <div class="field"><label>Internal Notes</label><input name="adminNotes" value="${esc(b.adminNotes || '')}" placeholder="Contract rates sent, follow-up date..."></div>
                        <div style="display:flex;gap:8px;">
                            <button type="submit" class="btn btn-primary btn-sm">Update</button>
                            <button type="button" class="btn btn-danger btn-sm del-b2b-btn" data-id="${esc(b.id)}">Delete</button>
                        </div>
                    </form>
                </div>
            `).join('') || '<div class="card"><p style="color:var(--muted);">No B2B partnership enquiries found.</p></div>'}
        `;

        document.getElementById('b2bStatusFilter').addEventListener('change', (e) => {
            statusFilter = e.target.value;
            load();
        });

        tabContent.querySelectorAll('.b2b-upd-form').forEach((form) => {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                await apiRequest(`/admin/b2b-enquiries/${form.dataset.id}`, {
                    method: 'PATCH',
                    body: { status: form.status.value, adminNotes: form.adminNotes.value.trim() || null }
                });
                showToast('B2B enquiry updated');
                refreshUnreadBadge?.();
                load();
            });
        });

        tabContent.querySelectorAll('.del-b2b-btn').forEach((btn) => {
            btn.addEventListener('click', async () => {
                if (!confirm('Delete this B2B enquiry?')) return;
                await apiRequest(`/admin/b2b-enquiries/${btn.dataset.id}`, { method: 'DELETE' });
                showToast('B2B enquiry deleted');
                refreshUnreadBadge?.();
                load();
            });
        });
    }

    await load();
}

// ===========================================================================
// 5. PROMOTIONAL POP-UPS
// ===========================================================================
export async function renderPromotionsView(tabContent, showToast) {
    let editingId = null;

    async function load() {
        const promos = await apiRequest('/admin/promo-popups');
        const editing = editingId ? promos.find((p) => p.id === editingId) : null;

        tabContent.innerHTML = `
            <div class="card">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
                    <h3>${editing ? `Edit Promotion: ${esc(editing.title)}` : 'Create Promotional Pop-up Campaign'}</h3>
                    ${editing ? '<button type="button" id="cancelPromoEdit" class="btn btn-ghost btn-sm">Cancel Edit</button>' : ''}
                </div>
                <p style="font-size:0.86rem;color:var(--muted);margin-bottom:14px;">
                    Only the most recent published &amp; non-expired campaign is shown to visitors, and each visitor sees it at most once per configured cooldown hours.
                </p>
                <form id="promoForm" class="stack-form">
                    <div class="form-row">
                        <div class="field"><label>Campaign Title *</label><input id="prTitle" required value="${esc(editing?.title || '')}" placeholder="e.g. Early Bird 15% Off"></div>
                        <div class="field"><label>Badge Text</label><input id="prBadge" value="${esc(editing?.badgeText || '')}" placeholder="SEASON SPECIAL"></div>
                        <div class="field"><label>Cooldown Frequency (Hours)</label><input id="prFreq" type="number" min="1" max="720" value="${editing?.frequencyHours ?? 24}"></div>
                    </div>
                    <div class="field"><label>Promotional Message *</label><textarea id="prDesc" rows="3" required>${esc(editing?.description || '')}</textarea></div>
                    <div class="form-row">
                        <div class="field"><label>CTA Button Label</label><input id="prCtaLabel" value="${esc(editing?.ctaLabel || 'Book Direct & Save')}"></div>
                        <div class="field"><label>CTA Button Link</label><input id="prCtaUrl" value="${esc(editing?.ctaUrl || '/contact')}"></div>
                        <div class="field"><label>Image URL</label><input id="prImgUrl" value="${esc(editing?.imageUrl || '/assets/images/hero-1.jpg')}"></div>
                        <div class="field"><label>Or Upload Promo Image</label><input type="file" id="prImgFile" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"></div>
                    </div>
                    <div class="form-row">
                        <div class="field"><label>Start Date &amp; Time (optional)</label><input id="prStart" type="datetime-local" value="${toDatetimeLocal(editing?.startsAt)}"></div>
                        <div class="field"><label>End / Expiry Date &amp; Time (optional)</label><input id="prEnd" type="datetime-local" value="${toDatetimeLocal(editing?.endsAt)}"></div>
                    </div>
                    <div style="display:flex;gap:16px;align-items:center;">
                        <label style="display:inline-flex;align-items:center;gap:6px;font-size:0.9rem;"><input type="checkbox" id="prPub" ${editing?.isPublished ? 'checked' : ''}> Enable Campaign</label>
                        <button type="submit" class="btn btn-primary btn-sm">${editing ? 'Save Campaign' : 'Create Campaign'}</button>
                    </div>
                </form>
            </div>

            <div class="card">
                <h3 style="margin-bottom:12px;">Promotional Pop-ups (${promos.length})</h3>
                <div class="table-wrap">
                    <table>
                        <thead><tr><th>Preview</th><th>Campaign</th><th>Schedule &amp; Frequency</th><th>Status</th><th>Actions</th></tr></thead>
                        <tbody>
                            ${promos.map((p) => {
                                const expired = p.endsAt && new Date(p.endsAt).getTime() < Date.now();
                                return `
                                    <tr>
                                        <td><img class="thumb" src="${esc(p.imageUrl || '/assets/images/hero-1.jpg')}" alt="${esc(p.title)}"></td>
                                        <td>
                                            <strong>${esc(p.title)}</strong><br>
                                            <small style="color:var(--muted);">${esc(p.badgeText || '')} &middot; ${esc(p.ctaLabel || '')} &rarr; ${esc(p.ctaUrl || '/contact')}</small>
                                        </td>
                                        <td>
                                            <small>Every ${p.frequencyHours}h</small><br>
                                            <small style="color:var(--muted);">${p.endsAt ? `Ends: ${new Date(p.endsAt).toLocaleDateString()}` : 'No expiry'}</small>
                                        </td>
                                        <td>
                                            ${expired
                                                ? '<span class="badge badge-muted">Expired</span>'
                                                : `<span class="badge ${p.isPublished ? 'badge-ok' : 'badge-muted'}">${p.isPublished ? 'Active' : 'Disabled'}</span>`}
                                        </td>
                                        <td>
                                            <button type="button" class="btn btn-ghost btn-sm edit-pr-btn" data-id="${esc(p.id)}">Edit</button>
                                            <button type="button" class="btn btn-ghost btn-sm toggle-pr-btn" data-id="${esc(p.id)}" data-pub="${!p.isPublished}">${p.isPublished ? 'Disable' : 'Enable'}</button>
                                            <button type="button" class="btn btn-danger btn-sm del-pr-btn" data-id="${esc(p.id)}">Delete</button>
                                        </td>
                                    </tr>
                                `;
                            }).join('') || '<tr><td colspan="5">No promotional popups created yet.</td></tr>'}
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        document.getElementById('cancelPromoEdit')?.addEventListener('click', () => { editingId = null; load(); });

        document.getElementById('promoForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
                let imageUrl = document.getElementById('prImgUrl').value.trim() || null;
                const file = document.getElementById('prImgFile').files[0];
                if (file) {
                    const fd = new FormData();
                    fd.append('image', file);
                    fd.append('altText', document.getElementById('prTitle').value.trim());
                    fd.append('scope', 'tourism');
                    fd.append('scopeGroup', 'promotions');
                    fd.append('scopeSlug', 'banner');
                    fd.append('role', 'cover');
                    const asset = await apiRequest('/admin/media/upload', { method: 'POST', body: fd, isFormData: true });
                    imageUrl = asset.publicUrl;
                }

                const startVal = document.getElementById('prStart').value;
                const endVal = document.getElementById('prEnd').value;

                const payload = {
                    title: document.getElementById('prTitle').value.trim(),
                    badgeText: document.getElementById('prBadge').value.trim() || null,
                    description: document.getElementById('prDesc').value.trim(),
                    ctaLabel: document.getElementById('prCtaLabel').value.trim() || null,
                    ctaUrl: document.getElementById('prCtaUrl').value.trim() || null,
                    imageUrl,
                    frequencyHours: Number(document.getElementById('prFreq').value || 24),
                    startsAt: startVal ? new Date(startVal).toISOString() : null,
                    endsAt: endVal ? new Date(endVal).toISOString() : null,
                    isPublished: document.getElementById('prPub').checked
                };

                if (editing) {
                    await apiRequest(`/admin/promo-popups/${editing.id}`, { method: 'PATCH', body: payload });
                    showToast('Promotion updated');
                } else {
                    await apiRequest('/admin/promo-popups', { method: 'POST', body: payload });
                    showToast('Promotion created');
                }
                editingId = null;
                load();
            } catch (err) {
                showToast(err.message, true);
            }
        });

        tabContent.querySelectorAll('.edit-pr-btn').forEach((btn) => {
            btn.addEventListener('click', () => { editingId = btn.dataset.id; load(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
        });
        tabContent.querySelectorAll('.toggle-pr-btn').forEach((btn) => {
            btn.addEventListener('click', async () => {
                await apiRequest(`/admin/promo-popups/${btn.dataset.id}`, { method: 'PATCH', body: { isPublished: btn.dataset.pub === 'true' } });
                showToast('Promotion status updated');
                load();
            });
        });
        tabContent.querySelectorAll('.del-pr-btn').forEach((btn) => {
            btn.addEventListener('click', async () => {
                if (!confirm('Delete this promotion?')) return;
                await apiRequest(`/admin/promo-popups/${btn.dataset.id}`, { method: 'DELETE' });
                showToast('Promotion deleted');
                load();
            });
        });
    }

    await load();
}


// ===========================================================================
// 6. EXPLORE KARGIL HUB (Guide Pages & Photos + Destinations Sub-tabs)
// ===========================================================================
const GUIDE_PAGES_META = [
    { slug: 'explore-kargil', label: 'Explore Kargil Hub' },
    { slug: 'suru-valley-travel-guide', label: 'Suru Valley Guide' },
    { slug: 'kargil-to-zanskar', label: 'Kargil to Zanskar' },
    { slug: 'apricot-blossom-kargil', label: 'Apricot Blossom' },
    { slug: 'autumn-in-kargil', label: 'Autumn in Kargil' },
    { slug: 'hunderman-loc-village', label: 'LOC Hunderman' },
    { slug: 'taxi-services-kargil', label: 'Taxi & Transport Page' },
    { slug: 'b2b-partnership', label: 'B2B Partnerships Page' }
];

const GUIDE_SECTION_LABELS = {
    quick_facts: 'Quick Facts Strip (Label: Value | Label: Value)',
    overview: 'Main Overview & Story',
    itinerary: 'Suggested Itineraries / Highlights',
    advisory: 'Travel Advisory & Permissions',
    stay_cta: 'Bottom Stay CTA Banner'
};

export async function renderGuidePagesView(tabContent, showToast) {
    let selectedSlug = 'explore-kargil';
    let activeSubTab = 'seo-hero'; // 'seo-hero' | 'sections' | 'gallery'

    async function load() {
        const [pages, gallery] = await Promise.all([
            apiRequest('/admin/pages'),
            apiRequest(`/admin/gallery?category=${encodeURIComponent(`guide_${selectedSlug}`)}`)
        ]);

        const page = pages.find((p) => p.slug === selectedSlug);
        const sections = page?.sections || [];
        const heroSec = sections.find((s) => s.sectionKey === 'hero') || {};
        const editableKeys = ['quick_facts', 'overview', 'itinerary', 'advisory', 'stay_cta'];

        tabContent.innerHTML = `
            <div class="card" style="margin-bottom:16px;">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
                    <div class="field" style="min-width:260px;margin:0;">
                        <label>Select Explore Kargil Page</label>
                        <select id="guidePageSelector">
                            ${GUIDE_PAGES_META.map((g) => `<option value="${esc(g.slug)}" ${g.slug === selectedSlug ? 'selected' : ''}>${esc(g.label)} (/${esc(g.slug)})</option>`).join('')}
                        </select>
                    </div>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;">
                        <button type="button" class="btn btn-sm ${activeSubTab === 'seo-hero' ? 'btn-primary' : 'btn-ghost'} gp-subtab" data-sub="seo-hero">SEO &amp; Hero</button>
                        <button type="button" class="btn btn-sm ${activeSubTab === 'sections' ? 'btn-primary' : 'btn-ghost'} gp-subtab" data-sub="sections">Content Sections</button>
                        <button type="button" class="btn btn-sm ${activeSubTab === 'gallery' ? 'btn-primary' : 'btn-ghost'} gp-subtab" data-sub="gallery">Photo Gallery (${gallery.length})</button>
                        <a href="/${esc(selectedSlug)}" target="_blank" rel="noopener" class="btn btn-ghost btn-sm">View Live Page</a>
                    </div>
                </div>
            </div>

            ${!page ? '<div class="alert alert-error">Page record not found in database. Run seed script to initialize.</div>' : ''}

            ${page && activeSubTab === 'seo-hero' ? `
                <div class="card">
                    <h3 style="margin-bottom:12px;">SEO Metadata</h3>
                    <form id="gpSeoForm" class="stack-form">
                        <div class="field"><label>SEO Page Title *</label><input id="gpSeoTitle" required value="${esc(page.title)}"></div>
                        <div class="field"><label>SEO Meta Description *</label><textarea id="gpSeoDesc" rows="2" required>${esc(page.metaDescription)}</textarea></div>
                        <button type="submit" class="btn btn-primary btn-sm">Save SEO Metadata</button>
                    </form>
                </div>

                <div class="card">
                    <h3 style="margin-bottom:12px;">Hero Banner &amp; Background Photo</h3>
                    <form id="gpHeroForm" class="stack-form">
                        <div class="form-row">
                            <div class="field"><label>Hero Heading (H1)</label><input id="gpHeroHeading" value="${esc(heroSec.heading || '')}"></div>
                            <div class="field"><label>Hero Subtitle</label><input id="gpHeroSub" value="${esc(heroSec.subheading || '')}"></div>
                        </div>
                        <div class="form-row">
                            <div class="field"><label>Primary CTA Button Label</label><input id="gpHeroCtaLbl" value="${esc(heroSec.ctaLabel || '')}"></div>
                            <div class="field"><label>Primary CTA Link</label><input id="gpHeroCtaUrl" value="${esc(heroSec.ctaUrl || '')}"></div>
                        </div>
                        <div class="form-row" style="align-items:end;">
                            <div class="field"><label>Hero Background Image URL</label><input id="gpHeroImgUrl" value="${esc(heroSec.imageUrl || '')}" placeholder="/uploads/tourism/guides/..."></div>
                            <div class="field"><label>Upload / Replace Hero Photo</label><input type="file" id="gpHeroFile" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"></div>
                        </div>
                        ${heroSec.imageUrl ? `<div style="margin-bottom:10px;"><img src="${esc(heroSec.imageUrl)}" alt="Hero preview" style="max-height:140px;border-radius:8px;border:1px solid var(--border);"></div>` : ''}
                        <button type="submit" class="btn btn-primary btn-sm">Save Hero Banner</button>
                    </form>
                </div>
            ` : ''}

            ${page && activeSubTab === 'sections' ? `
                ${editableKeys.map((key, idx) => {
                    const sec = sections.find((s) => s.sectionKey === key) || { sectionKey: key, sectionType: 'standard', sortOrder: idx + 2, isPublished: true };
                    return `
                        <div class="card">
                            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                                <h3>${esc(GUIDE_SECTION_LABELS[key] || key)}</h3>
                                <span class="badge ${sec.isPublished !== false ? 'badge-ok' : 'badge-muted'}">${sec.isPublished !== false ? 'Published' : 'Hidden'}</span>
                            </div>
                            <form class="stack-form gp-sec-form" data-key="${esc(key)}" data-type="${esc(sec.sectionType || 'standard')}" data-order="${sec.sortOrder ?? (idx + 2)}">
                                <div class="form-row">
                                    <div class="field"><label>Heading</label><input class="sec-heading" value="${esc(sec.heading || '')}"></div>
                                    <div class="field"><label>Subheading</label><input class="sec-sub" value="${esc(sec.subheading || '')}"></div>
                                </div>
                                ${key !== 'stay_cta' ? `
                                    <div class="field">
                                        <label>Body Content (supports ## headings, - bullets, **bold**)</label>
                                        <textarea class="sec-body" rows="${key === 'quick_facts' ? 2 : 6}">${esc(sec.body || '')}</textarea>
                                    </div>
                                ` : `
                                    <div class="form-row">
                                        <div class="field"><label>CTA Button Label</label><input class="sec-cta-lbl" value="${esc(sec.ctaLabel || '')}"></div>
                                        <div class="field"><label>CTA Button URL</label><input class="sec-cta-url" value="${esc(sec.ctaUrl || '')}"></div>
                                    </div>
                                `}
                                ${key !== 'quick_facts' && key !== 'stay_cta' ? `
                                    <div class="form-row" style="align-items:end;">
                                        <div class="field"><label>Optional Section Image URL</label><input class="sec-img-url" value="${esc(sec.imageUrl || '')}"></div>
                                        <div class="field"><label>Upload Section Photo</label><input type="file" class="sec-img-file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"></div>
                                    </div>
                                ` : ''}
                                <div style="display:flex;gap:14px;align-items:center;">
                                    <label style="display:inline-flex;align-items:center;gap:6px;font-size:0.88rem;"><input type="checkbox" class="sec-pub" ${sec.isPublished !== false ? 'checked' : ''}> Published</label>
                                    <button type="submit" class="btn btn-primary btn-sm">Save Section</button>
                                </div>
                            </form>
                        </div>
                    `;
                }).join('')}
            ` : ''}

            ${page && activeSubTab === 'gallery' ? `
                <div class="card">
                    <h3 style="margin-bottom:10px;">Upload Photos to ${esc(GUIDE_PAGES_META.find((g) => g.slug === selectedSlug)?.label || selectedSlug)}</h3>
                    <form id="gpGalleryUploadForm" class="form-row" style="align-items:end;margin-bottom:16px;">
                        <div class="field"><label>Select Photo(s) *</label><input type="file" id="gpGalFiles" multiple accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" required></div>
                        <div class="field"><label>Title / Caption</label><input id="gpGalCaption" placeholder="e.g. Suru Valley sunrise"></div>
                        <div><button type="submit" class="btn btn-primary btn-sm">Upload Photo(s)</button></div>
                    </form>
                    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px;">
                        ${gallery.map((item, i) => `
                            <div style="border:1px solid var(--border);border-radius:10px;overflow:hidden;background:var(--surface-2);">
                                <img src="${esc(item.mediaAsset?.publicUrl)}" alt="${esc(item.title)}" style="width:100%;height:140px;object-fit:cover;display:block;">
                                <div style="padding:10px;font-size:0.85rem;">
                                    <input type="text" class="gp-gal-cap-input" data-id="${esc(item.id)}" value="${esc(item.caption || item.title || '')}" style="width:100%;margin-bottom:8px;padding:5px 8px;font-size:0.82rem;">
                                    <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                                        <button type="button" class="btn btn-ghost btn-sm gp-gal-save" data-id="${esc(item.id)}">Save</button>
                                        <button type="button" class="btn btn-ghost btn-sm gp-gal-move" data-id="${esc(item.id)}" data-dir="-1" ${i === 0 ? 'disabled' : ''}>&uarr;</button>
                                        <button type="button" class="btn btn-ghost btn-sm gp-gal-move" data-id="${esc(item.id)}" data-dir="1" ${i === gallery.length - 1 ? 'disabled' : ''}>&darr;</button>
                                        <button type="button" class="btn btn-ghost btn-sm gp-gal-toggle" data-id="${esc(item.id)}" data-pub="${!item.isPublished}">${item.isPublished ? 'Hide' : 'Show'}</button>
                                        <button type="button" class="btn btn-danger btn-sm gp-gal-del" data-id="${esc(item.id)}">Delete</button>
                                    </div>
                                </div>
                            </div>
                        `).join('') || '<p style="color:var(--muted);">No gallery photos uploaded for this guide page yet.</p>'}
                    </div>
                </div>
            ` : ''}
        `;

        document.getElementById('guidePageSelector')?.addEventListener('change', (e) => {
            selectedSlug = e.target.value;
            load();
        });

        tabContent.querySelectorAll('.gp-subtab').forEach((btn) => {
            btn.addEventListener('click', () => {
                activeSubTab = btn.dataset.sub;
                load();
            });
        });

        document.getElementById('gpSeoForm')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
                await apiRequest(`/admin/pages/${page.id}`, {
                    method: 'PATCH',
                    body: {
                        title: document.getElementById('gpSeoTitle').value.trim(),
                        metaDescription: document.getElementById('gpSeoDesc').value.trim()
                    }
                });
                showToast('SEO metadata saved');
                load();
            } catch (err) {
                showToast(err.message, true);
            }
        });

        document.getElementById('gpHeroForm')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
                let imageUrl = document.getElementById('gpHeroImgUrl').value.trim() || null;
                const file = document.getElementById('gpHeroFile').files[0];
                if (file) {
                    const fd = new FormData();
                    fd.append('image', file);
                    fd.append('altText', document.getElementById('gpHeroHeading').value.trim() || selectedSlug);
                    fd.append('scope', 'tourism');
                    fd.append('scopeGroup', 'guides');
                    fd.append('scopeSlug', selectedSlug);
                    fd.append('role', 'hero');
                    const asset = await apiRequest('/admin/media/upload', { method: 'POST', body: fd, isFormData: true });
                    imageUrl = asset.publicUrl;
                }
                await apiRequest('/admin/content', {
                    method: 'POST',
                    body: {
                        pageId: page.id,
                        sectionKey: 'hero',
                        sectionType: 'hero',
                        heading: document.getElementById('gpHeroHeading').value.trim() || null,
                        subheading: document.getElementById('gpHeroSub').value.trim() || null,
                        ctaLabel: document.getElementById('gpHeroCtaLbl').value.trim() || null,
                        ctaUrl: document.getElementById('gpHeroCtaUrl').value.trim() || null,
                        imageUrl,
                        sortOrder: 1,
                        isPublished: true
                    }
                });
                showToast('Hero banner saved');
                load();
            } catch (err) {
                showToast(err.message, true);
            }
        });

        tabContent.querySelectorAll('.gp-sec-form').forEach((form) => {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                try {
                    const key = form.dataset.key;
                    let imageUrl = form.querySelector('.sec-img-url')?.value.trim() || null;
                    const file = form.querySelector('.sec-img-file')?.files[0];
                    if (file) {
                        const fd = new FormData();
                        fd.append('image', file);
                        fd.append('altText', form.querySelector('.sec-heading').value.trim() || key);
                        fd.append('scope', 'tourism');
                        fd.append('scopeGroup', 'guides');
                        fd.append('scopeSlug', selectedSlug);
                        fd.append('role', 'section');
                        const asset = await apiRequest('/admin/media/upload', { method: 'POST', body: fd, isFormData: true });
                        imageUrl = asset.publicUrl;
                    }
                    await apiRequest('/admin/content', {
                        method: 'POST',
                        body: {
                            pageId: page.id,
                            sectionKey: key,
                            sectionType: form.dataset.type || 'standard',
                            heading: form.querySelector('.sec-heading')?.value.trim() || null,
                            subheading: form.querySelector('.sec-sub')?.value.trim() || null,
                            body: form.querySelector('.sec-body')?.value.trim() || null,
                            ctaLabel: form.querySelector('.sec-cta-lbl')?.value.trim() || null,
                            ctaUrl: form.querySelector('.sec-cta-url')?.value.trim() || null,
                            imageUrl,
                            sortOrder: Number(form.dataset.order || 2),
                            isPublished: form.querySelector('.sec-pub')?.checked ?? true
                        }
                    });
                    showToast(`Section "${key}" updated`);
                    load();
                } catch (err) {
                    showToast(err.message, true);
                }
            });
        });

        document.getElementById('gpGalleryUploadForm')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const files = Array.from(document.getElementById('gpGalFiles').files || []);
            if (!files.length) return;
            const caption = document.getElementById('gpGalCaption').value.trim();
            try {
                let order = gallery.length;
                for (const file of files) {
                    const fd = new FormData();
                    fd.append('image', file);
                    fd.append('altText', caption || selectedSlug);
                    fd.append('scope', 'tourism');
                    fd.append('scopeGroup', 'guides');
                    fd.append('scopeSlug', selectedSlug);
                    fd.append('role', 'gallery');
                    const asset = await apiRequest('/admin/media/upload', { method: 'POST', body: fd, isFormData: true });
                    await apiRequest('/admin/gallery', {
                        method: 'POST',
                        body: {
                            hotelId: null,
                            mediaAssetId: asset.id,
                            title: caption || file.name.replace(/\.[^.]+$/, ''),
                            caption: caption || null,
                            category: `guide_${selectedSlug}`,
                            sortOrder: order++,
                            isPublished: true
                        }
                    });
                }
                showToast(`Uploaded ${files.length} photo(s)`);
                load();
            } catch (err) {
                showToast(err.message, true);
            }
        });

        tabContent.querySelectorAll('.gp-gal-save').forEach((btn) => {
            btn.addEventListener('click', async () => {
                const input = tabContent.querySelector(`.gp-gal-cap-input[data-id="${btn.dataset.id}"]`);
                const val = input ? input.value.trim() : '';
                await apiRequest(`/admin/gallery/${btn.dataset.id}`, {
                    method: 'PATCH',
                    body: { title: val || 'Kargil Tourism', caption: val || null }
                });
                showToast('Photo caption saved');
                load();
            });
        });

        tabContent.querySelectorAll('.gp-gal-toggle').forEach((btn) => {
            btn.addEventListener('click', async () => {
                await apiRequest(`/admin/gallery/${btn.dataset.id}`, {
                    method: 'PATCH',
                    body: { isPublished: btn.dataset.pub === 'true' }
                });
                showToast('Photo visibility updated');
                load();
            });
        });

        tabContent.querySelectorAll('.gp-gal-move').forEach((btn) => {
            btn.addEventListener('click', async () => {
                const idx = gallery.findIndex((g) => g.id === btn.dataset.id);
                const dir = Number(btn.dataset.dir);
                const swapIdx = idx + dir;
                if (idx < 0 || swapIdx < 0 || swapIdx >= gallery.length) return;
                const reordered = [...gallery];
                [reordered[idx], reordered[swapIdx]] = [reordered[swapIdx], reordered[idx]];
                await apiRequest('/admin/gallery/reorder', {
                    method: 'PATCH',
                    body: { items: reordered.map((g, i) => ({ id: g.id, sortOrder: i })) }
                });
                load();
            });
        });

        tabContent.querySelectorAll('.gp-gal-del').forEach((btn) => {
            btn.addEventListener('click', async () => {
                if (!confirm('Delete this gallery photo permanently?')) return;
                await apiRequest(`/admin/gallery/${btn.dataset.id}`, { method: 'DELETE' });
                showToast('Photo deleted');
                load();
            });
        });
    }

    await load();
}

export async function renderExploreKargilHub(tabContent, showToast) {
    let subMode = 'destinations'; // 'destinations' | 'guides'

    async function renderHub() {
        tabContent.innerHTML = `
            <div class="card" style="padding:12px 16px;margin-bottom:16px;display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
                <strong style="margin-right:8px;">Explore Kargil Manager:</strong>
                <button type="button" class="btn btn-sm ${subMode === 'destinations' ? 'btn-primary' : 'btn-ghost'}" id="ekSubDest">Tourist Destinations</button>
                <button type="button" class="btn btn-sm ${subMode === 'guides' ? 'btn-primary' : 'btn-ghost'}" id="ekSubGuides">Guide Pages &amp; Photos</button>
            </div>
            <div id="ekHubBody"></div>
        `;
        document.getElementById('ekSubDest').addEventListener('click', () => { subMode = 'destinations'; renderHub(); });
        document.getElementById('ekSubGuides').addEventListener('click', () => { subMode = 'guides'; renderHub(); });

        const body = document.getElementById('ekHubBody');
        if (subMode === 'destinations') {
            await renderDestinationsView(body, showToast);
        } else {
            await renderGuidePagesView(body, showToast);
        }
    }

    await renderHub();
}

