const crypto = require('crypto');
const env = require('../config/env');

function generateRandomToken(bytes = 32) {
    return crypto.randomBytes(bytes).toString('hex');
}

function hashSessionToken(token) {
    return crypto
        .createHmac('sha256', env.SESSION_SECRET)
        .update(token)
        .digest('hex');
}

function constantTimeEquals(a, b) {
    if (typeof a !== 'string' || typeof b !== 'string') return false;
    const bufA = Buffer.from(a);
    const bufB = Buffer.from(b);
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
}

module.exports = {
    generateRandomToken,
    hashSessionToken,
    constantTimeEquals
};
