const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');

process.env.DATABASE_URL = process.env.DATABASE_URL || 'postgresql://postgres:test@localhost:5432/rangyul_test';
process.env.SESSION_SECRET = process.env.SESSION_SECRET || 'test-session-secret-minimum-32-chars!!';

const { createApp } = require('../../src/app');

const app = createApp();

test('GET /api/v1/health returns 200 and security headers', async () => {
    const res = await request(app).get('/api/v1/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.status, 'ok');
    assert.equal(res.headers['x-content-type-options'], 'nosniff');
});

test('Protected admin endpoints reject unauthenticated requests with 401', async () => {
    const endpoints = [
        ['get', '/api/v1/admin/dashboard'],
        ['get', '/api/v1/admin/pages'],
        ['post', '/api/v1/admin/media/upload'],
        ['get', '/api/v1/admin/audit-logs'],
        ['put', '/api/v1/admin/settings']
    ];
    for (const [method, url] of endpoints) {
        const res = await request(app)[method](url);
        assert.equal(res.status, 401, `${method.toUpperCase()} ${url} should return 401`);
        assert.equal(res.body.success, false);
        assert.equal(res.body.error.code, 'UNAUTHORIZED');
    }
});

test('Public registration endpoint does not exist (404)', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
        email: 'attacker@example.com',
        password: 'Password123456'
    });
    assert.equal(res.status, 404);
});

test('Login rejects malformed payloads with 400 validation error', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({
        email: 'not-an-email',
        password: ''
    });
    assert.equal(res.status, 400);
    assert.equal(res.body.error.code, 'VALIDATION_ERROR');
});
