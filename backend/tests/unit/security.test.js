const test = require('node:test');
const assert = require('node:assert/strict');

process.env.DATABASE_URL = process.env.DATABASE_URL || 'postgresql://postgres:test@localhost:5432/rangyul_test';
process.env.SESSION_SECRET = process.env.SESSION_SECRET || 'test-session-secret-minimum-32-chars!!';

const { detectImageSignature } = require('../../src/middleware/upload');
const { sanitizeChanges } = require('../../src/services/auditService');
const { generateRandomToken, hashSessionToken, constantTimeEquals } = require('../../src/utils/crypto');
const { safeResolveStorageFile } = require('../../src/services/mediaService');

test('detectImageSignature accepts valid JPEG, PNG, WebP and rejects spoofed executables', () => {
    const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    const webp = Buffer.from('RIFF\x00\x00\x00\x00WEBP', 'binary');
    const phpFake = Buffer.from('<?php system($_GET["c"]); ?>');

    assert.equal(detectImageSignature(jpeg)?.mime, 'image/jpeg');
    assert.equal(detectImageSignature(png)?.mime, 'image/png');
    assert.equal(detectImageSignature(webp)?.mime, 'image/webp');
    assert.equal(detectImageSignature(phpFake), null);
});

test('sanitizeChanges redacts passwords, tokens, and secrets from audit logs', () => {
    const clean = sanitizeChanges({
        email: 'admin@rangyulhotels.in',
        password: 'MySecretPassword123',
        nested: { csrfToken: 'abc', title: 'Updated' }
    });
    assert.equal(clean.email, 'admin@rangyulhotels.in');
    assert.equal(clean.password, '[REDACTED]');
    assert.equal(clean.nested.csrfToken, '[REDACTED]');
    assert.equal(clean.nested.title, 'Updated');
});

test('hashSessionToken and constantTimeEquals behave securely', () => {
    const t1 = generateRandomToken(32);
    const t2 = generateRandomToken(32);
    assert.equal(t1.length, 64);
    assert.notEqual(t1, t2);
    assert.equal(hashSessionToken(t1).length, 64);
    assert.equal(constantTimeEquals('abc123', 'abc123'), true);
    assert.equal(constantTimeEquals('abc123', 'abc124'), false);
    assert.equal(constantTimeEquals('abc', 'abcd'), false);
});

test('safeResolveStorageFile blocks path traversal', () => {
    assert.throws(() => safeResolveStorageFile('../../etc/passwd'), /Invalid filename/);
    assert.throws(() => safeResolveStorageFile('..\\secret.txt'), /Invalid filename/);
    const ok = safeResolveStorageFile('valid-uuid.webp');
    assert.ok(ok.endsWith('valid-uuid.webp'));
});
