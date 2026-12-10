module.exports = {
    apps: [
        {
            name: 'rangyul-backend',
            cwd: './backend',
            script: 'src/server.js',
            instances: 1,
            autorestart: true,
            max_memory_restart: '512M',
            env: {
                NODE_ENV: 'production',
                PORT: 4000
            }
        },
        {
            name: 'rangyul-frontend',
            cwd: './frontend',
            script: 'server.js',
            instances: 1,
            autorestart: true,
            max_memory_restart: '256M',
            env: {
                NODE_ENV: 'production',
                FRONTEND_PORT: 3000,
                BACKEND_INTERNAL_URL: 'http://127.0.0.1:4000'
            }
        }
    ]
};
