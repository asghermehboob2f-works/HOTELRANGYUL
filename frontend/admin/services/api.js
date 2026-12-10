const API_BASE = '/api/v1';

let csrfToken = null;

export function setCsrfToken(token) {
    csrfToken = token || null;
}

export async function apiRequest(endpoint, { method = 'GET', body = null, isFormData = false } = {}) {
    const headers = {};
    if (!isFormData && body !== null) {
        headers['Content-Type'] = 'application/json';
    }
    if (method !== 'GET' && method !== 'HEAD' && csrfToken) {
        headers['X-CSRF-Token'] = csrfToken;
    }

    const res = await fetch(`${API_BASE}${endpoint}`, {
        method,
        credentials: 'include',
        headers,
        body: body === null ? undefined : (isFormData ? body : JSON.stringify(body))
    });

    const json = await res.json().catch(() => ({ success: false, error: { message: 'Invalid server response' } }));
    if (!res.ok || !json.success) {
        const msg = json?.error?.message || `Request failed (${res.status})`;
        const err = new Error(msg);
        err.status = res.status;
        err.code = json?.error?.code;
        throw err;
    }
    return json.data;
}
