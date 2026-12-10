const prisma = require('../config/prisma');
const { cleanupUnusedAndOrphanedMedia } = require('../services/mediaService');

async function main() {
    const result = await cleanupUnusedAndOrphanedMedia({ adminId: null, ipAddress: 'cli' });
    console.log(
        `Media cleanup complete: ${result.deletedAssetsCount} unused DB assets deleted, ` +
        `${result.deletedOrphanedFilesCount} orphaned disk files deleted, ` +
        `${Math.round(result.reclaimedBytes / 1024)} KB reclaimed.`
    );
}

main()
    .catch((err) => {
        console.error('Media cleanup failed:', err.message);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
