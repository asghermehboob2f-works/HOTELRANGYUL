const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '../..');
const BACKEND_DIR = path.join(ROOT, 'backend');
const ENV_PATH = path.join(ROOT, '.env');
const ENV_EXAMPLE_PATH = path.join(ROOT, '.env.example');
const MIGRATIONS_DIR = path.join(BACKEND_DIR, 'prisma', 'migrations');

function loadRootEnv() {
    if (!fs.existsSync(ENV_PATH)) return;
    const lines = fs.readFileSync(ENV_PATH, 'utf8').split(/\r?\n/);
    for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eqIdx = trimmed.indexOf('=');
        if (eqIdx === -1) continue;
        const key = trimmed.slice(0, eqIdx).trim();
        let val = trimmed.slice(eqIdx + 1).trim();
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
            val = val.slice(1, -1);
        }
        if (process.env[key] === undefined) {
            process.env[key] = val;
        }
    }
}

function run(cmd, args, cwd = ROOT) {
    const res = spawnSync(cmd, args, {
        cwd,
        stdio: 'inherit',
        shell: process.platform === 'win32',
        env: process.env
    });
    if (res.status !== 0) {
        process.exit(res.status || 1);
    }
}

function hasMigrations() {
    if (!fs.existsSync(MIGRATIONS_DIR)) return false;
    return fs.readdirSync(MIGRATIONS_DIR).some((entry) => {
        const full = path.join(MIGRATIONS_DIR, entry);
        return fs.statSync(full).isDirectory();
    });
}

function main() {
    if (!fs.existsSync(ENV_PATH) && fs.existsSync(ENV_EXAMPLE_PATH)) {
        fs.copyFileSync(ENV_EXAMPLE_PATH, ENV_PATH);
        console.log('Created .env from .env.example. Please ensure DATABASE_URL and SESSION_SECRET are set.');
    }

    const dbDir = path.join(ROOT, 'storage', 'database');
    fs.mkdirSync(dbDir, { recursive: true });

    const envContent = fs.existsSync(ENV_PATH) ? fs.readFileSync(ENV_PATH, 'utf8') : '';
    if (envContent.includes('CHANGE_ME_PASSWORD')) {
        console.error('\nERROR: Please update DATABASE_URL in .env before running setup.\n');
        process.exit(1);
    }
    loadRootEnv();

    console.log('\n[1/4] Generating Prisma client...');
    run('npm', ['--prefix', 'backend', 'run', 'prisma:generate']);

    console.log('\n[2/4] Applying database migrations...');
    if (hasMigrations()) {
        run('npx', ['prisma', 'migrate', 'deploy'], BACKEND_DIR);
    } else {
        run('npx', ['prisma', 'migrate', 'dev', '--name', 'init', '--skip-seed'], BACKEND_DIR);
    }

    console.log('\n[3/4] Seeding initial hotel, room & page content...');
    run('npm', ['--prefix', 'backend', 'run', 'prisma:seed']);

    console.log('\n[4/4] Provisioning administrator account...');
    const hasEnvAdmin = /^ADMIN_EMAIL=.+/m.test(envContent) && /^ADMIN_PASSWORD=.+/m.test(envContent);
    if (hasEnvAdmin) {
        run('node', ['src/utils/syncAdminCli.js'], BACKEND_DIR);
    } else {
        const email = process.argv[2] || 'admin@rangyulhotels.in';
        const name = process.argv[3] || 'Rangyul Admin';
        run('node', ['src/utils/createAdminCli.js', email, name], BACKEND_DIR);
    }

    console.log('\nSetup complete! Start the full website and API with: npm start\n');
}

main();
