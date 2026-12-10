const readline = require('readline');
const prisma = require('../config/prisma');
const { hashPassword } = require('../services/authService');
const { recordAuditLog } = require('../services/auditService');

function prompt(question) {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    return new Promise((resolve) => {
        rl.question(question, (ans) => {
            rl.close();
            resolve(ans.trim());
        });
    });
}

async function main() {
    const emailArg = process.argv[2];
    const nameArg = process.argv[3];
    const passArg = process.env.ADMIN_INIT_PASSWORD;

    const email = (emailArg || await prompt('Admin Email: ')).toLowerCase();
    const name = nameArg || await prompt('Admin Name: ');
    const password = passArg || await prompt('Admin Password (min 12 chars, upper+lower+number): ');

    if (!email || !email.includes('@')) {
        throw new Error('Valid email is required');
    }
    if (!password || password.length < 12) {
        throw new Error('Password must be at least 12 characters');
    }

    const passwordHash = await hashPassword(password);
    const admin = await prisma.admin.upsert({
        where: { email },
        update: { name, passwordHash, isActive: true, failedLoginAttempts: 0, lockedUntil: null },
        create: { email, name, passwordHash, isActive: true }
    });

    await recordAuditLog({
        adminId: admin.id,
        action: 'ADMIN_PROVISIONED_CLI',
        resourceType: 'admin',
        resourceId: admin.id,
        changes: { email: admin.email, name: admin.name }
    });

    console.log(`Administrator ready: ${admin.email} (${admin.id})`);
}

main()
    .catch((err) => {
        console.error('Failed to provision administrator:', err.message);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
