const env = require('../config/env');
const { sendSuccess } = require('../utils/response');
const { loginAdmin, logoutAdmin, changeAdminPassword } = require('../services/authService');

function setSessionCookie(res, rawToken, expiresAt) {
    res.cookie(env.SESSION_COOKIE_NAME, rawToken, {
        httpOnly: true,
        secure: env.COOKIE_SECURE,
        sameSite: 'lax',
        path: '/',
        expires: expiresAt
    });
}

async function login(req, res, next) {
    try {
        const result = await loginAdmin({
            email: req.body.email,
            password: req.body.password,
            ipAddress: req.ip,
            userAgent: req.get('user-agent')
        });

        setSessionCookie(res, result.rawToken, result.expiresAt);
        return sendSuccess(res, {
            admin: result.admin,
            csrfToken: result.csrfToken,
            expiresAt: result.expiresAt
        });
    } catch (err) {
        return next(err);
    }
}

async function logout(req, res, next) {
    try {
        await logoutAdmin({
            sessionId: req.session.id,
            adminId: req.admin.id,
            ipAddress: req.ip
        });
        res.clearCookie(env.SESSION_COOKIE_NAME, {
            httpOnly: true,
            secure: env.COOKIE_SECURE,
            sameSite: 'lax',
            path: '/'
        });
        return sendSuccess(res, { loggedOut: true });
    } catch (err) {
        return next(err);
    }
}

async function me(req, res) {
    return sendSuccess(res, {
        admin: req.admin,
        csrfToken: req.session.csrfToken,
        expiresAt: req.session.expiresAt
    });
}

async function changePassword(req, res, next) {
    try {
        await changeAdminPassword({
            adminId: req.admin.id,
            currentPassword: req.body.currentPassword,
            newPassword: req.body.newPassword,
            currentSessionId: req.session.id,
            ipAddress: req.ip
        });
        return sendSuccess(res, { passwordUpdated: true });
    } catch (err) {
        return next(err);
    }
}

module.exports = { login, logout, me, changePassword };
