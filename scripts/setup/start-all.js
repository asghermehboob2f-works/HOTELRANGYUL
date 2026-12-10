const path = require('path');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '../..');
const isDev = process.argv.includes('--dev');

function startService(name, scriptPath, cwd) {
    const args = isDev ? ['--watch', scriptPath] : [scriptPath];
    const child = spawn(process.execPath, args, {
        cwd,
        stdio: ['ignore', 'pipe', 'pipe'],
        env: process.env
    });

    child.stdout.on('data', (chunk) => {
        for (const line of chunk.toString().split(/\r?\n/)) {
            if (line) console.log(`[${name}] ${line}`);
        }
    });

    child.stderr.on('data', (chunk) => {
        for (const line of chunk.toString().split(/\r?\n/)) {
            if (line) console.error(`[${name}] ${line}`);
        }
    });

    child.on('exit', (code) => {
        if (code !== 0 && code !== null) {
            console.error(`[${name}] exited with code ${code}`);
        }
    });

    return child;
}

const backend = startService('backend', 'src/server.js', path.join(ROOT, 'backend'));
const frontend = startService('frontend', 'server.js', path.join(ROOT, 'frontend'));

console.log('Starting Rangyul Hotels Full-Stack System...');
console.log('  Public Website : http://localhost:3000');
console.log('  Admin CMS      : http://localhost:3000/admin');
console.log('  Backend API    : http://localhost:4000/api/v1');

function shutdown() {
    backend.kill('SIGTERM');
    frontend.kill('SIGTERM');
    process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
