const express = require('express');
const rateLimit = require('express-rate-limit');
const publicController = require('../controllers/publicController');
const contactController = require('../controllers/contactController');
const { validate } = require('../middleware/validate');
const { slugParamSchema, contactSubmissionCreateSchema } = require('../validators/schemas');

const router = express.Router();

const contactLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        error: {
            code: 'RATE_LIMITED',
            message: 'Too many contact submissions. Please wait a few minutes before trying again.'
        }
    }
});

router.get('/public/bootstrap/:slug', validate(slugParamSchema, 'params'), publicController.getBootstrapBySlug);
router.get('/properties', publicController.listPublishedProperties);
router.get('/properties/:slug', validate(slugParamSchema, 'params'), publicController.getPublishedPropertyBySlug);
router.post('/contact', contactLimiter, validate(contactSubmissionCreateSchema), contactController.submitContactForm);
router.get('/pages', publicController.listPublishedPages);
router.get('/accommodations', publicController.listPublishedAccommodations);
router.get('/gallery', publicController.listPublishedGallery);
router.get('/amenities', publicController.listPublishedAmenities);
router.get('/announcements', publicController.listPublishedAnnouncements);
router.get('/settings', publicController.getPublicSettings);

module.exports = router;
