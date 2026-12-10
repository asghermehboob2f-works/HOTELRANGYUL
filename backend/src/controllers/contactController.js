const crypto = require('crypto');
const prisma = require('../config/prisma');
const { AppError, sendSuccess } = require('../utils/response');

async function submitContactForm(req, res, next) {
    try {
        const { name, email, phone, guests, subject, propertySlug, message, website } = req.body;

        // Honeypot spam protection
        if (website && website.trim().length > 0) {
            return sendSuccess(res, { accepted: true, referenceId: 'RHG-SPAM-FILTERED' }, 201);
        }

        // Prevent duplicate submissions within 5 minutes
        const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000);
        const duplicate = await prisma.contactSubmission.findFirst({
            where: {
                email,
                message,
                createdAt: { gte: fiveMinAgo }
            }
        });
        if (duplicate) {
            return sendSuccess(res, {
                referenceId: duplicate.referenceId,
                status: duplicate.status,
                duplicate: true
            }, 200);
        }

        const year = new Date().getFullYear();
        const suffix = crypto.randomInt(1000, 9999);
        const referenceId = `RHG-${year}-${suffix}`;

        const created = await prisma.contactSubmission.create({
            data: {
                referenceId,
                name,
                email,
                phone: phone || null,
                guests: guests || null,
                subject,
                propertySlug: propertySlug || null,
                message,
                status: 'new',
                ipAddress: req.ip
            }
        });

        return sendSuccess(res, {
            id: created.id,
            referenceId: created.referenceId,
            status: created.status,
            createdAt: created.createdAt
        }, 201);
    } catch (err) {
        return next(err);
    }
}

module.exports = { submitContactForm };
