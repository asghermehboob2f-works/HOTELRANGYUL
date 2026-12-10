import { apiRequest } from '../services/api.js';
import { esc } from './propertyView.js';

export async function renderContactsView(tabContent, showToast, refreshUnreadBadge) {
    let state = { page: 1, status: 'all', q: '', dateFrom: '' };

    async function load() {
        const params = new URLSearchParams({
            page: String(state.page),
            limit: '20',
            status: state.status
        });
        if (state.q) params.set('q', state.q);
        if (state.dateFrom) params.set('dateFrom', state.dateFrom);

        const res = await fetch(`/api/v1/admin/contacts?${params.toString()}`, { credentials: 'include' });
        const json = await res.json();
        if (!res.ok || !json.success) {
            throw new Error(json?.error?.message || 'Failed to load contact submissions');
        }
        const items = json.data;
        const meta = json.meta || { page: 1, limit: 20, total: items.length };

        tabContent.innerHTML = `
            <div class="card">
                <form id="contactFilterForm" class="form-row" style="align-items:end;">
                    <div class="field"><label>Search (Name, Email, Reference)</label><input id="cfSearch" value="${esc(state.q)}" placeholder="Search..."></div>
                    <div class="field"><label>Status</label>
                        <select id="cfStatus">
                            ${['all', 'new', 'read', 'contacted', 'resolved', 'archived'].map((s) => `<option value="${s}" ${state.status === s ? 'selected' : ''}>${s.toUpperCase()}</option>`).join('')}
                        </select>
                    </div>
                    <div class="field"><label>From Date</label><input type="date" id="cfDate" value="${esc(state.dateFrom)}"></div>
                    <div style="display:flex;gap:8px;">
                        <button class="btn btn-primary btn-sm" type="submit">Filter</button>
                        <button class="btn btn-ghost btn-sm" type="button" id="cfResetBtn">Reset</button>
                    </div>
                </form>
            </div>

            <div class="card">
                <h3 style="margin-bottom:12px;">Contact Form Submissions (${meta.total})</h3>
                <div class="table-wrap">
                    <table>
                        <thead><tr><th>Ref</th><th>Visitor</th><th>Subject &amp; Property</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead>
                        <tbody>
                            ${items.map((c) => `
                                <tr>
                                    <td><code>${esc(c.referenceId)}</code></td>
                                    <td><strong>${esc(c.name)}</strong><br><small style="color:var(--muted)">${esc(c.email)} ${c.phone ? `&middot; ${esc(c.phone)}` : ''}</small></td>
                                    <td>${esc(c.subject)}${c.propertySlug ? `<br><small style="color:var(--muted)">Property: ${esc(c.propertySlug)}</small>` : ''}</td>
                                    <td>${esc(new Date(c.createdAt).toLocaleString())}</td>
                                    <td><span class="badge ${c.status === 'new' ? 'badge-warn' : (c.status === 'resolved' ? 'badge-ok' : 'badge-muted')}">${esc(c.status.toUpperCase())}</span></td>
                                    <td>
                                        <button class="btn btn-ghost btn-sm view-contact-btn" data-id="${esc(c.id)}">Open</button>
                                        <button class="btn btn-danger btn-sm del-contact-btn" data-id="${esc(c.id)}">Delete</button>
                                    </td>
                                </tr>
                            `).join('') || '<tr><td colspan="6">No contact submissions match your filter.</td></tr>'}
                        </tbody>
                    </table>
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px;">
                    <small style="color:var(--muted);">Page ${meta.page} &middot; Total ${meta.total}</small>
                    <div style="display:flex;gap:8px;">
                        <button class="btn btn-ghost btn-sm" id="prevContactPage" ${meta.page <= 1 ? 'disabled' : ''}>Previous</button>
                        <button class="btn btn-ghost btn-sm" id="nextContactPage" ${meta.page * meta.limit >= meta.total ? 'disabled' : ''}>Next</button>
                    </div>
                </div>
            </div>
            <div id="contactDetailCard"></div>
        `;

        document.getElementById('contactFilterForm').addEventListener('submit', (e) => {
            e.preventDefault();
            state.q = document.getElementById('cfSearch').value.trim();
            state.status = document.getElementById('cfStatus').value;
            state.dateFrom = document.getElementById('cfDate').value;
            state.page = 1;
            load();
        });

        document.getElementById('cfResetBtn').addEventListener('click', () => {
            state = { page: 1, status: 'all', q: '', dateFrom: '' };
            load();
        });

        document.getElementById('prevContactPage').addEventListener('click', () => { state.page--; load(); });
        document.getElementById('nextContactPage').addEventListener('click', () => { state.page++; load(); });

        tabContent.querySelectorAll('.view-contact-btn').forEach((btn) => {
            btn.addEventListener('click', async () => {
                const item = await apiRequest(`/admin/contacts/${btn.dataset.id}`);
                if (item.status === 'new') {
                    await apiRequest(`/admin/contacts/${item.id}`, { method: 'PATCH', body: { status: 'read' } });
                    item.status = 'read';
                    refreshUnreadBadge();
                }
                const detail = document.getElementById('contactDetailCard');
                detail.innerHTML = `
                    <div class="card">
                        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                            <h3>Message: ${esc(item.referenceId)}</h3>
                            <button class="btn btn-ghost btn-sm" id="closeContactDetail">Close</button>
                        </div>
                        <p><strong>From:</strong> ${esc(item.name)} (${esc(item.email)}) ${item.phone ? `| ${esc(item.phone)}` : ''}</p>
                        <p><strong>Subject:</strong> ${esc(item.subject)} ${item.guests ? `| Guests: ${esc(item.guests)}` : ''} ${item.propertySlug ? `| Property: ${esc(item.propertySlug)}` : ''}</p>
                        <div style="background:var(--bg);border:1px solid var(--border);padding:12px;border-radius:8px;margin:12px 0;white-space:pre-wrap;">${esc(item.message)}</div>
                        <form id="updateContactForm" class="stack-form">
                            <div class="form-row">
                                <div class="field"><label>Status</label>
                                    <select id="ucStatus">
                                        ${['new', 'read', 'contacted', 'resolved', 'archived'].map((s) => `<option value="${s}" ${item.status === s ? 'selected' : ''}>${s.toUpperCase()}</option>`).join('')}
                                    </select>
                                </div>
                                <div class="field"><label>Admin Notes</label><input id="ucNotes" value="${esc(item.adminNotes || '')}" placeholder="Internal follow-up notes"></div>
                            </div>
                            <div><button class="btn btn-primary btn-sm" type="submit">Update Submission</button></div>
                        </form>
                    </div>
                `;
                document.getElementById('closeContactDetail').addEventListener('click', () => { detail.innerHTML = ''; load(); });
                document.getElementById('updateContactForm').addEventListener('submit', async (e) => {
                    e.preventDefault();
                    await apiRequest(`/admin/contacts/${item.id}`, {
                        method: 'PATCH',
                        body: {
                            status: document.getElementById('ucStatus').value,
                            adminNotes: document.getElementById('ucNotes').value.trim() || null
                        }
                    });
                    showToast('Submission updated');
                    refreshUnreadBadge();
                    load();
                });
            });
        });

        tabContent.querySelectorAll('.del-contact-btn').forEach((btn) => {
            btn.addEventListener('click', async () => {
                if (!confirm('Permanently delete this contact submission?')) return;
                await apiRequest(`/admin/contacts/${btn.dataset.id}`, { method: 'DELETE' });
                showToast('Contact submission deleted');
                refreshUnreadBadge();
                load();
            });
        });
    }

    await load();
}
