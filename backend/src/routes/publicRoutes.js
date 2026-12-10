const express = require('express');
const publicController = require('../controllers/publicController');
const { validate } = require('../middleware/validate');
const { slugParamSchema } = require('../validators/schemas');

const router = express.Router();

router.get('/public/bootstrap/:slug', validate(slugParamSchema, 'params'), publicController.getBootstrapBySlug);
router.get('/pages', publicController.listPublishedPages);
router.get('/accommodations', publicController.listPublishedAccommodations);
router.get('/gallery', publicController.listPublishedGallery);
router.get('/amenities', publicController.listPublishedAmenities);
router.get('/announcements', publicController.listPublishedAnnouncements);
router.get('/settings', publicController.getPublicSettings);

module.exports = router;
