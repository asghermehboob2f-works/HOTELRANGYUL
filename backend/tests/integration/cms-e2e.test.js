const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const request = require('supertest');
const sharp = require('sharp');

// Load root .env if present so integration test uses the real SQLite DB
const envPath = path.resolve(__dirname, '../../../.env');
if (fs.existsSync(envPath)) {
    for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
        const t = line.trim();
        if (!t || t.startsWith('#')) continue;
        const eq = t.indexOf('=');
        if (eq > 0 && process.env[t.slice(0, eq).trim()] === undefined) {
            process.env[t.slice(0, eq).trim()] = t.slice(eq + 1).trim();
        }
    }
}

const { createApp } = require('../../src/app');
const prisma = require('../../src/config/prisma');
const { syncAdminFromEnv } = require('../../src/services/authService');

const TINY_PNG = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
    'base64'
);

test('End-to-end CMS workflow: contact submission, admin auth, property edit + revision restore, and media upload/delete', async () => {
    await syncAdminFromEnv();
    const app = createApp();
    const agent = request.agent(app);

    // 1. Public contact form submission
    const contactRes = await agent.post('/api/v1/contact').send({
        name: 'Integration Test Guest',
        email: 'guest.test@example.com',
        phone: '+91 99999 00000',
        guests: '2 Guests',
        subject: 'Room Inquiry',
        propertySlug: 'hotel-rangyul',
        message: 'Testing end-to-end contact persistence.'
    });
    assert.equal(contactRes.status, 201);
    assert.equal(contactRes.body.success, true);
    const contactId = contactRes.body.data.id;
    assert.ok(contactRes.body.data.referenceId.startsWith('RHG-'));

    // 2. Unauthenticated admin contact access is rejected
    const unauthContacts = await request(app).get('/api/v1/admin/contacts');
    assert.equal(unauthContacts.status, 401);

    // 3. Admin login
    const loginRes = await agent.post('/api/v1/auth/login').send({
        email: process.env.ADMIN_EMAIL,
        password: process.env.ADMIN_PASSWORD
    });
    assert.equal(loginRes.status, 200);
    const csrf = loginRes.body.data.csrfToken;
    assert.ok(csrf);

    // 4. Admin views, updates status, and cleans up test contact
    const listContacts = await agent.get('/api/v1/admin/contacts?status=new');
    assert.equal(listContacts.status, 200);
    assert.ok(listContacts.body.data.some((c) => c.id === contactId));

    const updContact = await agent
        .patch(`/api/v1/admin/contacts/${contactId}`)
        .set('X-CSRF-Token', csrf)
        .send({ status: 'contacted', adminNotes: 'Verified in test' });
    assert.equal(updContact.status, 200);
    assert.equal(updContact.body.data.status, 'contacted');

    const delContact = await agent
        .delete(`/api/v1/admin/contacts/${contactId}`)
        .set('X-CSRF-Token', csrf);
    assert.equal(delContact.status, 200);

    // 5. Property detail, update, public bootstrap reflection, and revision restore
    const hotelsRes = await agent.get('/api/v1/admin/hotels');
    assert.equal(hotelsRes.status, 200);
    const hotel = hotelsRes.body.data[0];
    const origLocation = hotel.locationLabel;

    const updHotel = await agent
        .patch(`/api/v1/admin/hotels/${hotel.id}`)
        .set('X-CSRF-Token', csrf)
        .send({ locationLabel: 'Baroo Test Location' });
    assert.equal(updHotel.status, 200);

    const bootRes = await request(app).get('/api/v1/public/bootstrap/index');
    assert.equal(bootRes.status, 200);
    const updatedHotelPublic = bootRes.body.data.hotels.find((h) => h.id === hotel.id);
    assert.equal(updatedHotelPublic.locationLabel, 'Baroo Test Location');

    const detailRes = await agent.get(`/api/v1/admin/hotels/${hotel.id}`);
    assert.equal(detailRes.status, 200);
    assert.ok(detailRes.body.data.revisions.length >= 1);
    const latestRevId = detailRes.body.data.revisions[0].id;

    const restoreRes = await agent
        .post(`/api/v1/admin/revisions/${latestRevId}/restore`)
        .set('X-CSRF-Token', csrf);
    assert.equal(restoreRes.status, 200);
    assert.equal(restoreRes.body.data.locationLabel, origLocation);

    // 6. Contextual Media Upload (with hotelId & role) + filtering + delete
    const upRes = await agent
        .post('/api/v1/admin/media/upload')
        .set('X-CSRF-Token', csrf)
        .field('hotelId', hotel.id)
        .field('role', 'cover')
        .field('altText', 'Contextual cover test')
        .attach('image', TINY_PNG, 'e2e-test.png');
    assert.equal(upRes.status, 201);
    assert.equal(upRes.body.data.hotelId, hotel.id);
    assert.equal(upRes.body.data.role, 'cover');
    const assetId = upRes.body.data.id;

    const filteredMedia = await agent.get(`/api/v1/admin/media?hotelId=${hotel.id}&role=cover`);
    assert.equal(filteredMedia.status, 200);
    assert.ok(filteredMedia.body.data.some((m) => m.id === assetId));

    const delMedia = await agent
        .delete(`/api/v1/admin/media/${assetId}`)
        .set('X-CSRF-Token', csrf);
    assert.equal(delMedia.status, 200);

    // 6b. WebP photo upload (both image/webp and Windows application/octet-stream fallback)
    const tinyWebp = await sharp(TINY_PNG).webp().toBuffer();
    const webpRes1 = await agent
        .post('/api/v1/admin/media/upload')
        .set('X-CSRF-Token', csrf)
        .field('hotelId', hotel.id)
        .field('role', 'gallery')
        .attach('image', tinyWebp, { filename: 'e2e-photo.webp', contentType: 'image/webp' });
    assert.equal(webpRes1.status, 201);
    assert.equal(webpRes1.body.data.mimeType, 'image/webp');

    const webpRes2 = await agent
        .post('/api/v1/admin/media/upload')
        .set('X-CSRF-Token', csrf)
        .field('hotelId', hotel.id)
        .field('role', 'gallery')
        .attach('image', tinyWebp, { filename: 'e2e-photo-win.webp', contentType: 'application/octet-stream' });
    assert.equal(webpRes2.status, 201);
    assert.equal(webpRes2.body.data.mimeType, 'image/webp');

    const delW1 = await agent.delete(`/api/v1/admin/media/${webpRes1.body.data.id}`).set('X-CSRF-Token', csrf);
    assert.equal(delW1.status, 200);
    const delW2 = await agent.delete(`/api/v1/admin/media/${webpRes2.body.data.id}`).set('X-CSRF-Token', csrf);
    assert.equal(delW2.status, 200);

    // 7. Room edit & restore
    const roomsRes = await agent.get(`/api/v1/admin/accommodations?hotelId=${hotel.id}`);
    assert.equal(roomsRes.status, 200);
    const room = roomsRes.body.data[0];
    const origPrice = room.pricePerNight;

    const editRoom = await agent
        .patch(`/api/v1/admin/accommodations/${room.id}`)
        .set('X-CSRF-Token', csrf)
        .send({ pricePerNight: '₹9,999' });
    assert.equal(editRoom.status, 200);
    assert.equal(editRoom.body.data.pricePerNight, '₹9,999');

    await agent
        .patch(`/api/v1/admin/accommodations/${room.id}`)
        .set('X-CSRF-Token', csrf)
        .send({ pricePerNight: origPrice });

    // 8. Verify Sky Line Hotel Kargil & Zara Guest House + Zara internal phone privacy
    const propsRes = await request(app).get('/api/v1/properties');
    assert.equal(propsRes.status, 200);
    const slugs = propsRes.body.data.map((p) => p.slug);
    assert.ok(slugs.includes('sky-line-hotel-kargil'));
    assert.ok(slugs.includes('zara-guest-house'));

    const zaraPublic = await request(app).get('/api/v1/properties/zara-guest-house');
    assert.equal(zaraPublic.status, 200);
    const zaraJsonStr = JSON.stringify(zaraPublic.body);
    assert.equal(zaraPublic.body.data.phone, '+91 8899452417');
    assert.equal(zaraJsonStr.includes('60054'), false, 'Zara internal contact 1 must NOT be exposed publicly');
    assert.equal(zaraJsonStr.includes('94196'), false, 'Zara internal contact 2 must NOT be exposed publicly');
    assert.equal(zaraJsonStr.includes('60057'), false, 'Zara internal contact 3 must NOT be exposed publicly');

    // Verify property-scoped upload for Zara Guest House stores in storage/properties/zara-guest-house/cover/
    const zaraAdminUpload = await agent
        .post('/api/v1/admin/media/upload')
        .set('X-CSRF-Token', csrf)
        .field('hotelId', zaraPublic.body.data.id)
        .field('role', 'cover')
        .attach('image', TINY_PNG, 'zara-cover-test.png');
    assert.equal(zaraAdminUpload.status, 201);
    assert.ok(zaraAdminUpload.body.data.publicUrl.startsWith('/uploads/properties/zara-guest-house/cover/'));
    assert.ok(fs.existsSync(zaraAdminUpload.body.data.storagePath));

    await agent
        .delete(`/api/v1/admin/media/${zaraAdminUpload.body.data.id}`)
        .set('X-CSRF-Token', csrf);

    await prisma.$disconnect();
});
