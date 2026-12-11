const express = require('express');
const rateLimit = require('express-rate-limit');
const publicController = require('../controllers/publicController');
const contactController = require('../controllers/contactController');
const tourismController = require('../controllers/tourismController');
const { validate } = require('../middleware/validate');
const { slugParamSchema, contactSubmissionCreateSchema, b2bEnquiryCreateSchema } = require('../validators/schemas');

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

const b2bLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        error: {
            code: 'RATE_LIMITED',
            message: 'Too many partnership enquiries submitted. Please try again later or email us directly.'
        }
    }
});

// Core CMS bootstrap & content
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

// Tourism platform: destinations, blog, taxi, promo popup, B2B
router.get('/destinations', tourismController.listPublicDestinations);
router.get('/destinations/:slug', validate(slugParamSchema, 'params'), tourismController.getPublicDestinationBySlug);
router.get('/blog/posts', tourismController.listPublicBlogPosts);
router.get('/blog/categories', tourismController.listPublicBlogCategories);
router.get('/blog/posts/:slug', validate(slugParamSchema, 'params'), tourismController.getPublicBlogPostBySlug);
router.get('/taxi', tourismController.listPublicTaxiData);
router.get('/promo-popup', tourismController.getActivePromoPopup);
router.post('/b2b-enquiry', b2bLimiter, validate(b2bEnquiryCreateSchema), tourismController.submitB2BEnquiry);

module.exports = router;
