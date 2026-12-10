const env = require('./config/env');
const prisma = require('./config/prisma');
const { createApp } = require('./app');
const { syncAdminFromEnv } = require('./services/authService');

const app = createApp();

const server = app.listen(env.PORT, env.HOST, async () => {
    console.log(`Rangyul Backend API listening on http://localhost:${env.PORT}/api/v1 (${env.NODE_ENV})`);
    try {
        await syncAdminFromEnv();
    } catch (err) {
        console.warn('[Admin Sync Warning]', err.message);
    }
});

async function shutdown(signal) {
    console.log(`Received ${signal}. Closing backend server...`);
    server.close(async () => {
        await prisma.$disconnect();
        process.exit(0);
    });
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
