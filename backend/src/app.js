const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const path = require('path');
const env = require('./config/env');
const { getOptimizedDir, getPropertiesStorageDir } = require('./services/mediaService');
const authRoutes = require('./routes/authRoutes');
const publicRoutes = require('./routes/publicRoutes');
const adminRoutes = require('./routes/adminRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

function createApp() {
    const app = express();

    app.set('trust proxy', 1);

    app.use(helmet({
        contentSecurityPolicy: {
            directives: {
                defaultSrc: ["'self'"],
                imgSrc: ["'self'", 'data:', 'https:'],
                scriptSrc: ["'self'"],
                styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com', 'https://cdnjs.cloudflare.com'],
                fontSrc: ["'self'", 'https://fonts.gstatic.com', 'https://cdnjs.cloudflare.com'],
                connectSrc: ["'self'"]
            }
        },
        crossOriginResourcePolicy: { policy: 'cross-origin' }
    }));

    app.use(cors({
        origin: env.CORS_ORIGIN.split(',').map((s) => s.trim()),
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'X-CSRF-Token']
    }));

    app.use(express.json({ limit: '1mb' }));
    app.use(cookieParser());

    const apiLimiter = rateLimit({
        windowMs: 60 * 1000,
        max: 180,
        standardHeaders: true,
        legacyHeaders: false
    });
    app.use('/api/v1', apiLimiter);

    // Health check
    app.get('/api/v1/health', (_req, res) => {
        res.json({ success: true, data: { status: 'ok', service: 'rangyul-hotels-api' } });
    });

    // Serve property-scoped and general optimized uploaded media safely
    app.use('/uploads/properties', express.static(getPropertiesStorageDir(), {
        fallthrough: false,
        maxAge: '30d',
        setHeaders: (res) => {
            res.setHeader('X-Content-Type-Options', 'nosniff');
        }
    }));

    // Serve tourism-scoped uploaded media safely
    app.use('/uploads/tourism', express.static(path.join(env.STORAGE_ABS_ROOT, 'tourism'), {
        fallthrough: false,
        maxAge: '30d',
        setHeaders: (res) => {
            res.setHeader('X-Content-Type-Options', 'nosniff');
        }
    }));

    app.use('/uploads', express.static(getOptimizedDir(), {
        fallthrough: false,
        maxAge: '30d',
        setHeaders: (res) => {
            res.setHeader('X-Content-Type-Options', 'nosniff');
        }
    }));

    // Versioned REST API
    app.use('/api/v1/auth', authRoutes);
    app.use('/api/v1/admin', adminRoutes);
    app.use('/api/v1', publicRoutes);

    app.use(notFoundHandler);
    app.use(errorHandler);

    return app;
}

module.exports = { createApp };
