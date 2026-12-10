const prisma = require('../config/prisma');
const { syncAdminFromEnv } = require('../services/authService');

syncAdminFromEnv()
    .then(async () => {
        await prisma.$disconnect();
        process.exit(0);
    })
    .catch(async (err) => {
        console.error('Admin sync failed:', err.message);
        await prisma.$disconnect();
        process.exit(1);
    });
