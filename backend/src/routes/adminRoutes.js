const express = require('express');
const adminController = require('../controllers/adminController');
const { requireAdmin } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { upload } = require('../middleware/upload');
const schemas = require('../validators/schemas');

const router = express.Router();

// All routes in this router require an authenticated administrator
router.use(requireAdmin);

router.get('/dashboard', adminController.getDashboardStats);

// Pages & Content Sections
router.get('/pages', adminController.listPages);
router.patch('/pages/:id', validate(schemas.uuidParamSchema, 'params'), validate(schemas.pageUpdateSchema), adminController.updatePage);
router.post('/content', validate(schemas.contentSectionUpsertSchema), adminController.upsertContentSection);
router.patch('/content/reorder', validate(schemas.contentSectionReorderSchema), adminController.reorderContentSections);
router.patch('/content/:id', validate(schemas.uuidParamSchema, 'params'), validate(schemas.contentSectionUpdateSchema), adminController.updateContentSection);
router.delete('/content/:id', validate(schemas.uuidParamSchema, 'params'), adminController.deleteContentSection);

// Hotels
router.get('/hotels', adminController.listHotels);
router.get('/hotels/:id', validate(schemas.uuidParamSchema, 'params'), adminController.getHotelDetail);
router.patch('/hotels/:id', validate(schemas.uuidParamSchema, 'params'), validate(schemas.hotelUpdateSchema), adminController.updateHotel);

// Accommodations
router.get('/accommodations', adminController.listAccommodations);
router.post('/accommodations', validate(schemas.accommodationCreateSchema), adminController.createAccommodation);
router.patch('/accommodations/:id', validate(schemas.uuidParamSchema, 'params'), validate(schemas.accommodationUpdateSchema), adminController.updateAccommodation);
router.delete('/accommodations/:id', validate(schemas.uuidParamSchema, 'params'), adminController.deleteAccommodation);

// Amenities
router.get('/amenities', adminController.listAmenities);
router.post('/amenities', validate(schemas.amenityCreateSchema), adminController.createAmenity);
router.patch('/amenities/:id', validate(schemas.uuidParamSchema, 'params'), validate(schemas.amenityUpdateSchema), adminController.updateAmenity);
router.delete('/amenities/:id', validate(schemas.uuidParamSchema, 'params'), adminController.deleteAmenity);

// Media Assets & Cleanup
router.get('/media', adminController.listMedia);
router.get('/media/unused', adminController.scanUnusedMedia);
router.post('/media/cleanup', adminController.cleanupUnusedMedia);
router.post('/media/upload', upload.single('image'), adminController.uploadMedia);
router.put('/media/:id/replace', validate(schemas.uuidParamSchema, 'params'), upload.single('image'), adminController.replaceMedia);
router.delete('/media/:id', validate(schemas.uuidParamSchema, 'params'), adminController.deleteMedia);

// Gallery
router.get('/gallery', adminController.listGallery);
router.post('/gallery', validate(schemas.galleryCreateSchema), adminController.createGalleryItem);
router.patch('/gallery/reorder', validate(schemas.galleryReorderSchema), adminController.reorderGallery);
router.patch('/gallery/:id', validate(schemas.uuidParamSchema, 'params'), validate(schemas.galleryUpdateSchema), adminController.updateGalleryItem);
router.delete('/gallery/:id', validate(schemas.uuidParamSchema, 'params'), adminController.deleteGalleryItem);

// Navigation
router.get('/navigation', adminController.listNavigation);
router.post('/navigation', validate(schemas.navigationCreateSchema), adminController.createNavigationItem);
router.patch('/navigation/:id', validate(schemas.uuidParamSchema, 'params'), validate(schemas.navigationUpdateSchema), adminController.updateNavigationItem);
router.delete('/navigation/:id', validate(schemas.uuidParamSchema, 'params'), adminController.deleteNavigationItem);

// Announcements
router.get('/announcements', adminController.listAnnouncements);
router.post('/announcements', validate(schemas.announcementCreateSchema), adminController.createAnnouncement);
router.patch('/announcements/:id', validate(schemas.uuidParamSchema, 'params'), validate(schemas.announcementUpdateSchema), adminController.updateAnnouncement);
router.delete('/announcements/:id', validate(schemas.uuidParamSchema, 'params'), adminController.deleteAnnouncement);

// Settings
router.get('/settings', adminController.listSettings);
router.put('/settings', validate(schemas.settingsBulkUpdateSchema), adminController.bulkUpdateSettings);

// Contact Submissions
router.get('/contacts', adminController.listContacts);
router.get('/contacts/:id', validate(schemas.uuidParamSchema, 'params'), adminController.getContact);
router.patch('/contacts/:id', validate(schemas.uuidParamSchema, 'params'), validate(schemas.contactSubmissionUpdateSchema), adminController.updateContact);
router.delete('/contacts/:id', validate(schemas.uuidParamSchema, 'params'), adminController.deleteContact);

// Content Revisions
router.get('/revisions', adminController.listRevisions);
router.post('/revisions/:id/restore', validate(schemas.uuidParamSchema, 'params'), adminController.restoreRevision);

// Audit Logs (Read-only)
router.get('/audit-logs', adminController.listAuditLogs);

// ---------------------------------------------------------------------------
// Tourism Platform Management
// ---------------------------------------------------------------------------
const tourismController = require('../controllers/tourismController');

// Destinations
router.get('/destinations', tourismController.adminListDestinations);
router.post('/destinations', validate(schemas.destinationCreateSchema), tourismController.adminCreateDestination);
router.patch('/destinations/:id', validate(schemas.uuidParamSchema, 'params'), validate(schemas.destinationUpdateSchema), tourismController.adminUpdateDestination);
router.delete('/destinations/:id', validate(schemas.uuidParamSchema, 'params'), tourismController.adminDeleteDestination);
router.post('/destinations/:id/images', validate(schemas.uuidParamSchema, 'params'), validate(schemas.destinationImageSchema), tourismController.adminAddDestinationImage);
router.delete('/destinations/images/:id', validate(schemas.uuidParamSchema, 'params'), tourismController.adminDeleteDestinationImage);

// Blog categories
router.get('/blog/categories', tourismController.adminListBlogCategories);
router.post('/blog/categories', validate(schemas.blogCategoryCreateSchema), tourismController.adminCreateBlogCategory);
router.patch('/blog/categories/:id', validate(schemas.uuidParamSchema, 'params'), validate(schemas.blogCategoryUpdateSchema), tourismController.adminUpdateBlogCategory);
router.delete('/blog/categories/:id', validate(schemas.uuidParamSchema, 'params'), tourismController.adminDeleteBlogCategory);

// Blog posts
router.get('/blog/posts', tourismController.adminListBlogPosts);
router.get('/blog/posts/:id', validate(schemas.uuidParamSchema, 'params'), tourismController.adminGetBlogPost);
router.post('/blog/posts', validate(schemas.blogPostCreateSchema), tourismController.adminCreateBlogPost);
router.patch('/blog/posts/:id', validate(schemas.uuidParamSchema, 'params'), validate(schemas.blogPostUpdateSchema), tourismController.adminUpdateBlogPost);
router.delete('/blog/posts/:id', validate(schemas.uuidParamSchema, 'params'), tourismController.adminDeleteBlogPost);

// Taxi vehicles & packages
router.get('/taxi/vehicles', tourismController.adminListTaxiVehicles);
router.post('/taxi/vehicles', validate(schemas.taxiVehicleCreateSchema), tourismController.adminCreateTaxiVehicle);
router.patch('/taxi/vehicles/:id', validate(schemas.uuidParamSchema, 'params'), validate(schemas.taxiVehicleUpdateSchema), tourismController.adminUpdateTaxiVehicle);
router.delete('/taxi/vehicles/:id', validate(schemas.uuidParamSchema, 'params'), tourismController.adminDeleteTaxiVehicle);
router.post('/taxi/packages', validate(schemas.taxiPackageCreateSchema), tourismController.adminCreateTaxiPackage);
router.patch('/taxi/packages/:id', validate(schemas.uuidParamSchema, 'params'), validate(schemas.taxiPackageUpdateSchema), tourismController.adminUpdateTaxiPackage);
router.delete('/taxi/packages/:id', validate(schemas.uuidParamSchema, 'params'), tourismController.adminDeleteTaxiPackage);

// B2B enquiries
router.get('/b2b-enquiries', tourismController.adminListB2BEnquiries);
router.patch('/b2b-enquiries/:id', validate(schemas.uuidParamSchema, 'params'), validate(schemas.b2bEnquiryUpdateSchema), tourismController.adminUpdateB2BEnquiry);
router.delete('/b2b-enquiries/:id', validate(schemas.uuidParamSchema, 'params'), tourismController.adminDeleteB2BEnquiry);

// Promo popups
router.get('/promo-popups', tourismController.adminListPromoPopups);
router.post('/promo-popups', validate(schemas.promoPopupCreateSchema), tourismController.adminCreatePromoPopup);
router.patch('/promo-popups/:id', validate(schemas.uuidParamSchema, 'params'), validate(schemas.promoPopupUpdateSchema), tourismController.adminUpdatePromoPopup);
router.delete('/promo-popups/:id', validate(schemas.uuidParamSchema, 'params'), tourismController.adminDeletePromoPopup);

module.exports = router;
