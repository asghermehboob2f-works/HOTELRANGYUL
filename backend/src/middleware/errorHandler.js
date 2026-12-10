const { ZodError } = require('zod');
const env = require('../config/env');
const { AppError, sendError } = require('../utils/response');

function notFoundHandler(req, res) {
    return sendError(res, 404, 'NOT_FOUND', `Route ${req.method} ${req.originalUrl} not found`);
}

function errorHandler(err, req, res, _next) {
    if (err instanceof ZodError) {
        return sendError(res, 400, 'VALIDATION_ERROR', 'Invalid request data', err.flatten().fieldErrors);
    }

    if (err instanceof AppError) {
        return sendError(res, err.statusCode, err.code, err.message, err.details);
    }

    if (err.code === 'LIMIT_FILE_SIZE') {
        return sendError(res, 413, 'FILE_TOO_LARGE', `File exceeds maximum size of ${env.MAX_UPLOAD_SIZE_MB} MB`);
    }

    if (err.code === 'P2002') {
        return sendError(res, 409, 'CONFLICT', 'A record with that unique value already exists');
    }

    if (err.code === 'P2025') {
        return sendError(res, 404, 'NOT_FOUND', 'Requested record was not found');
    }

    if (err.name === 'PrismaClientInitializationError' || err.code === 'P1001') {
        return sendError(
            res,
            503,
            'DATABASE_UNAVAILABLE',
            'Database server is unreachable. Please start PostgreSQL and run "npm run setup".'
        );
    }

    console.error('[Unhandled Error]', env.IS_PROD ? err.message : err);
    return sendError(
        res,
        500,
        'INTERNAL_SERVER_ERROR',
        env.IS_PROD ? 'An unexpected error occurred' : err.message
    );
}

module.exports = { notFoundHandler, errorHandler };
