const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const request = require('supertest');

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

test('Tourism Platform APIs: destinations, blog, taxi, promo popup & B2B enquiry lifecycle', async () => {
    await syncAdminFromEnv();
    const app = createApp();
    const agent = request.agent(app);

    // 1. Public Destinations
    const destList = await request(app).get('/api/v1/destinations');
    assert.equal(destList.status, 200);
    assert.ok(destList.body.data.length >= 10);

    const singleDest = await request(app).get('/api/v1/destinations/loc-hunderman-village');
    assert.equal(singleDest.status, 200);
    assert.equal(singleDest.body.data.slug, 'loc-hunderman-village');

    // 2. Public Blog Categories & Posts
    const blogCats = await request(app).get('/api/v1/blog/categories');
    assert.equal(blogCats.status, 200);
    assert.ok(blogCats.body.data.length >= 11);

    const blogPosts = await request(app).get('/api/v1/blog/posts');
    assert.equal(blogPosts.status, 200);
    assert.ok(blogPosts.body.data.length >= 5);

    const singlePost = await request(app).get(`/api/v1/blog/posts/${blogPosts.body.data[0].slug}`);
    assert.equal(singlePost.status, 200);

    // 3. Public Taxi Vehicles & Packages
    const taxiRes = await request(app).get('/api/v1/taxi');
    assert.equal(taxiRes.status, 200);
    assert.ok(taxiRes.body.data.length >= 4);
    assert.ok(Array.isArray(taxiRes.body.data[0].packages));

    // 4. Public B2B Enquiry submission
    const b2bSubmit = await request(app).post('/api/v1/b2b-enquiry').send({
        companyName: 'Test Himalayan Tours',
        contactName: 'Tenzin Test',
        email: 'partner@testagency.in',
        phone: '+91 98765 43210',
        businessType: 'tour-operator',
        city: 'Leh',
        requirements: '10 rooms/week in July',
        message: 'Interested in contracted B2B rates for Kargil stopovers.'
    });
    assert.equal(b2bSubmit.status, 201);
    assert.ok(b2bSubmit.body.data.referenceId.startsWith('B2B-'));

    // 5. Public Promo Popup
    const promoRes = await request(app).get('/api/v1/promo-popup');
    assert.equal(promoRes.status, 200);

    // 6. Admin auth + CRUD verification
    const loginRes = await agent.post('/api/v1/auth/login').send({
        email: process.env.ADMIN_EMAIL,
        password: process.env.ADMIN_PASSWORD
    });
    assert.equal(loginRes.status, 200);
    const csrf = loginRes.body.data.csrfToken;

    // Admin lists B2B enquiry, updates status, then deletes test record
    const b2bList = await agent.get('/api/v1/admin/b2b-enquiries');
    assert.equal(b2bList.status, 200);
    const createdEnq = b2bList.body.data.find((e) => e.referenceId === b2bSubmit.body.data.referenceId);
    assert.ok(createdEnq);

    const b2bUpd = await agent
        .patch(`/api/v1/admin/b2b-enquiries/${createdEnq.id}`)
        .set('X-CSRF-Token', csrf)
        .send({ status: 'reviewing', adminNotes: 'Verified in test' });
    assert.equal(b2bUpd.status, 200);
    assert.equal(b2bUpd.body.data.status, 'reviewing');

    const b2bDel = await agent
        .delete(`/api/v1/admin/b2b-enquiries/${createdEnq.id}`)
        .set('X-CSRF-Token', csrf);
    assert.equal(b2bDel.status, 200);

    // Admin create/update/delete destination test
    const dCreate = await agent
        .post('/api/v1/admin/destinations')
        .set('X-CSRF-Token', csrf)
        .send({
            slug: 'e2e-test-viewpoint',
            name: 'E2E Test Viewpoint',
            category: 'viewpoint',
            summary: 'Temporary test viewpoint summary',
            description: 'Temporary test viewpoint description',
            isPublished: false
        });
    assert.equal(dCreate.status, 201);
    const dDel = await agent
        .delete(`/api/v1/admin/destinations/${dCreate.body.data.id}`)
        .set('X-CSRF-Token', csrf);
    assert.equal(dDel.status, 200);

    // Admin create/publish/delete blog post test
    const bpCreate = await agent
        .post('/api/v1/admin/blog/posts')
        .set('X-CSRF-Token', csrf)
        .send({
            slug: 'e2e-test-road-alert',
            title: 'E2E Test Road Alert',
            body: 'Road alert body content for testing.',
            isPublished: false
        });
    assert.equal(bpCreate.status, 201);
    const bpDel = await agent
        .delete(`/api/v1/admin/blog/posts/${bpCreate.body.data.id}`)
        .set('X-CSRF-Token', csrf);
    assert.equal(bpDel.status, 200);

    // 7. Scoped Tourism Media Upload, Guide Gallery Bootstrap, Static Serving & 409 Protection
    const png1x1 = Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
        'base64'
    );
    const upRes = await agent
        .post('/api/v1/admin/media/upload')
        .set('X-CSRF-Token', csrf)
        .field('scope', 'tourism')
        .field('scopeGroup', 'guides')
        .field('scopeSlug', 'suru-valley-travel-guide')
        .field('role', 'gallery')
        .field('altText', 'Suru Valley test photo')
        .attach('image', png1x1, 'suru-test.png');
    assert.equal(upRes.status, 201);
    const asset = upRes.body.data;
    assert.ok(asset.publicUrl.startsWith('/uploads/tourism/guides/suru-valley-travel-guide/gallery/'));
    assert.equal(asset.scope, 'tourism');
    assert.equal(asset.scopeGroup, 'guides');
    assert.equal(asset.scopeSlug, 'suru-valley-travel-guide');

    // Verify static serving of /uploads/tourism/...
    const staticRes = await request(app).get(asset.publicUrl);
    assert.equal(staticRes.status, 200);

    // Attach to guide_suru-valley-travel-guide gallery
    const galRes = await agent
        .post('/api/v1/admin/gallery')
        .set('X-CSRF-Token', csrf)
        .send({
            hotelId: null,
            mediaAssetId: asset.id,
            title: 'Suru Test Photo',
            caption: 'Test caption',
            category: 'guide_suru-valley-travel-guide',
            sortOrder: 0,
            isPublished: true
        });
    assert.equal(galRes.status, 201);

    // Verify public bootstrap includes guideGallery & seeded sections
    const bootRes = await request(app).get('/api/v1/public/bootstrap/suru-valley-travel-guide');
    assert.equal(bootRes.status, 200);
    assert.ok(Array.isArray(bootRes.body.data.page.sections));
    assert.ok(bootRes.body.data.page.sections.some((s) => s.sectionKey === 'hero'));
    assert.ok(bootRes.body.data.guideGallery.some((g) => g.mediaAsset?.publicUrl === asset.publicUrl));

    // Verify 409 MEDIA_IN_USE blocks deleting referenced tourism asset
    const blockedDel = await agent
        .delete(`/api/v1/admin/media/${asset.id}`)
        .set('X-CSRF-Token', csrf);
    assert.equal(blockedDel.status, 409);

    // Cleanup gallery item automatically removes unreferenced media asset & file
    const galDel = await agent
        .delete(`/api/v1/admin/gallery/${galRes.body.data.id}`)
        .set('X-CSRF-Token', csrf);
    assert.equal(galDel.status, 200);
    const assetDel = await agent
        .delete(`/api/v1/admin/media/${asset.id}`)
        .set('X-CSRF-Token', csrf);
    assert.equal(assetDel.status, 404);
    assert.equal(fs.existsSync(asset.storagePath), false);

    await prisma.$disconnect();
});

