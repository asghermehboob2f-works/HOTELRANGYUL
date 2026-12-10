const path = require('path');
const multer = require('multer');
const env = require('../config/env');
const { AppError } = require('../utils/response');

const ALLOWED_MIME_TYPES = new Set([
    'image/jpeg',
    'image/jpg',
    'image/pjpeg',
    'image/png',
    'image/webp',
    'image/x-webp'
]);

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: env.MAX_UPLOAD_BYTES,
        files: 1
    },
    fileFilter: (_req, file, cb) => {
        const mime = String(file.mimetype || '').toLowerCase().split(';')[0].trim();
        const ext = path.extname(file.originalname || '').toLowerCase();
        const isGenericMime = !mime || mime === 'application/octet-stream';

        if (!ALLOWED_MIME_TYPES.has(mime) && !(isGenericMime && ALLOWED_EXTENSIONS.has(ext))) {
            return cb(new AppError(400, 'INVALID_FILE_TYPE', 'Only JPEG, PNG, and WebP images are allowed'));
        }
        return cb(null, true);
    }
});

/**
 * Inspect magic bytes to verify actual file signature matches an approved image format.
 */
function detectImageSignature(buffer) {
    if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;

    // JPEG: FF D8 FF
    if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
        return { mime: 'image/jpeg', ext: 'jpg' };
    }
    // PNG: 89 50 4E 47 0D 0A 1A 0A
    if (
        buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47 &&
        buffer[4] === 0x0d && buffer[5] === 0x0a && buffer[6] === 0x1a && buffer[7] === 0x0a
    ) {
        return { mime: 'image/png', ext: 'png' };
    }
    // WebP: RIFF....WEBP
    if (
        buffer.toString('ascii', 0, 4) === 'RIFF' &&
        buffer.toString('ascii', 8, 12) === 'WEBP'
    ) {
        return { mime: 'image/webp', ext: 'webp' };
    }

    return null;
}

module.exports = { upload, detectImageSignature };
