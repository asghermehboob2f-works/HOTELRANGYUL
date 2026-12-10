const express = require('express');
const rateLimit = require('express-rate-limit');
const authController = require('../controllers/authController');
const { requireAdmin } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { loginSchema, changePasswordSchema } = require('../validators/schemas');

const router = express.Router();

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        error: {
            code: 'RATE_LIMITED',
            message: 'Too many login attempts. Please wait 15 minutes before trying again.'
        }
    }
});

router.post('/login', loginLimiter, validate(loginSchema), authController.login);
router.post('/logout', requireAdmin, authController.logout);
router.get('/me', requireAdmin, authController.me);
router.post('/change-password', requireAdmin, validate(changePasswordSchema), authController.changePassword);

module.exports = router;
