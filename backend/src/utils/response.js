class AppError extends Error {
    constructor(statusCode, code, message, details = null) {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        this.details = details;
        this.isOperational = true;
    }
}

function sendSuccess(res, data = null, statusCode = 200, meta = null) {
    const payload = { success: true, data };
    if (meta) payload.meta = meta;
    return res.status(statusCode).json(payload);
}

function sendError(res, statusCode, code, message, details = null) {
    const error = { code, message };
    if (details) error.details = details;
    return res.status(statusCode).json({ success: false, error });
}

module.exports = { AppError, sendSuccess, sendError };
