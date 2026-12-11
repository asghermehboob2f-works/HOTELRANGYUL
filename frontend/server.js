// ==============================================================================
// Rangyul Group of Hotels - Frontend & Admin Static Server (Port 3000)
// Preserves 100% of original clean URLs, 301 SEO redirects, and asset paths.
// Proxies /api/v1/* and /uploads/* to Backend API (default http://localhost:4000).
// ==============================================================================

const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const PORT = parseInt(process.env.FRONTEND_PORT || process.env.PORT, 10) || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const BACKEND_URL = process.env.BACKEND_INTERNAL_URL || 'http://127.0.0.1:4000';
const IS_TEST = process.argv.includes('--test');

const FRONTEND_DIR = __dirname;
const PAGES_DIR = path.join(FRONTEND_DIR, 'src', 'pages');
const STYLES_DIR = path.join(FRONTEND_DIR, 'src', 'styles');
const SCRIPTS_DIR = path.join(FRONTEND_DIR, 'src', 'scripts');
const CONFIG_DIR = path.join(FRONTEND_DIR, 'src', 'config');
const PUBLIC_DIR = path.join(FRONTEND_DIR, 'public');
const ADMIN_DIR = path.join(FRONTEND_DIR, 'admin');

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.ico': 'image/x-icon',
    '.svg': 'image/svg+xml',
    '.webp': 'image/webp',
    '.txt': 'text/plain; charset=utf-8',
    '.xml': 'application/xml',
    '.woff2': 'font/woff2',
    '.woff': 'font/woff',
    '.ttf': 'font/ttf'
};

const COMPRESSIBLE_EXTS = new Set(['.html', '.css', '.js', '.json', '.txt', '.xml', '.svg']);

function runPreflight() {
    const required = [
        path.join(PAGES_DIR, 'index.html'),
        path.join(PAGES_DIR, 'hotel-rangyul.html'),
        path.join(PAGES_DIR, 'rangyul-resort.html'),
        path.join(PAGES_DIR, 'galaxy-hotel.html'),
        path.join(PAGES_DIR, 'contact.html'),
        path.join(PAGES_DIR, '404.html'),
        path.join(PUBLIC_DIR, 'logofav.ico'),
        path.join(STYLES_DIR, 'styles.css'),
        path.join(SCRIPTS_DIR, 'script.js'),
        path.join(PUBLIC_DIR, 'assets', 'images', 'logo.png')
    ];
    let ok = true;
    for (const item of required) {
        if (!fs.existsSync(item)) {
            console.warn(`  [Preflight Warning] Missing: ${item}`);
            ok = false;
        }
    }
    return ok;
}

function setSecurityHeaders(res) {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
}

function serveFile(req, res, filePath, statusCode = 200) {
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    setSecurityHeaders(res);
    res.setHeader('Content-Type', contentType);

    if (ext === '.html') {
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
    } else if (filePath.includes(path.join('assets', 'images')) || ext === '.ico') {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    } else if (ext === '.css' || ext === '.js') {
        if (process.env.NODE_ENV === 'production') {
            res.setHeader('Cache-Control', 'public, max-age=3600');
        } else {
            res.setHeader('Cache-Control', 'no-cache, must-revalidate');
        }
    } else {
        res.setHeader('Cache-Control', 'public, max-age=3600');
    }

    const acceptEncoding = req.headers['accept-encoding'] || '';
    const shouldGzip = COMPRESSIBLE_EXTS.has(ext) && acceptEncoding.includes('gzip');

    res.statusCode = statusCode;

    if (shouldGzip) {
        res.setHeader('Content-Encoding', 'gzip');
        res.setHeader('Vary', 'Accept-Encoding');
        fs.createReadStream(filePath).pipe(zlib.createGzip({ level: 6 })).pipe(res);
    } else {
        fs.createReadStream(filePath).pipe(res);
    }
}

function serve404(req, res) {
    const custom404 = path.join(PAGES_DIR, '404.html');
    if (fs.existsSync(custom404)) {
        serveFile(req, res, custom404, 404);
    } else {
        setSecurityHeaders(res);
        res.statusCode = 404;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end('<!DOCTYPE html><html><head><title>404 Not Found</title></head><body><h1>404 - Page Not Found</h1><a href="/">Return to Home</a></body></html>');
    }
}

function safeJoin(baseDir, relPath) {
    const normalized = path.normalize(relPath).replace(/^(\.\.[/\\])+/, '');
    const resolved = path.resolve(baseDir, '.' + path.sep + normalized);
    if (!resolved.startsWith(path.resolve(baseDir))) {
        return null;
    }
    return resolved;
}

function proxyToBackend(req, res) {
    const target = new URL(req.url, BACKEND_URL);
    const options = {
        hostname: target.hostname,
        port: target.port,
        path: target.pathname + target.search,
        method: req.method,
        headers: {
            ...req.headers,
            host: target.host,
            'x-forwarded-for': req.socket.remoteAddress || ''
        }
    };

    const proxyReq = http.request(options, (proxyRes) => {
        res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
        proxyRes.pipe(res);
    });

    proxyReq.on('error', () => {
        res.statusCode = 502;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ success: false, error: { code: 'BAD_GATEWAY', message: 'Backend API unavailable' } }));
    });

    req.pipe(proxyReq);
}

const server = http.createServer((req, res) => {
    try {
        const [urlPath, queryString] = req.url.split('?');
        const cleanPath = decodeURI(urlPath.split('#')[0]);

        // Proxy /api/v1/* and /uploads/* to Backend API (port 4000)
        if (cleanPath.startsWith('/api/') || cleanPath.startsWith('/uploads/')) {
            proxyToBackend(req, res);
            return;
        }

        if (req.method !== 'GET' && req.method !== 'HEAD') {
            res.statusCode = 405;
            res.end('Method Not Allowed');
            return;
        }

        // Admin CMS routes (/admin and /admin/*)
        if (cleanPath === '/admin' || cleanPath === '/admin/') {
            const adminIndex = path.join(ADMIN_DIR, 'index.html');
            if (fs.existsSync(adminIndex)) {
                serveFile(req, res, adminIndex, 200);
                return;
            }
        }
        if (cleanPath.startsWith('/admin/')) {
            const rel = cleanPath.slice('/admin/'.length);
            const adminFile = safeJoin(ADMIN_DIR, rel);
            if (adminFile && fs.existsSync(adminFile) && fs.statSync(adminFile).isFile()) {
                serveFile(req, res, adminFile, 200);
                return;
            }
            const adminIndex = path.join(ADMIN_DIR, 'index.html');
            if (fs.existsSync(adminIndex)) {
                serveFile(req, res, adminIndex, 200);
                return;
            }
        }

        // 1. Canonicalize /index.html and /index -> /
        if (cleanPath === '/index.html' || cleanPath === '/index') {
            res.writeHead(301, { Location: '/' + (queryString ? '?' + queryString : '') });
            res.end();
            return;
        }

        // 2. Redirect /page.html -> /page (SEO canonical 301)
        if (cleanPath.endsWith('.html') && cleanPath !== '/404.html') {
            const stripped = cleanPath.slice(0, -5);
            res.writeHead(301, { Location: stripped + (queryString ? '?' + queryString : '') });
            res.end();
            return;
        }

        // 3. Remove trailing slash on non-root paths
        if (cleanPath.length > 1 && cleanPath.endsWith('/')) {
            const noSlash = cleanPath.slice(0, -1);
            res.writeHead(301, { Location: noSlash + (queryString ? '?' + queryString : '') });
            res.end();
            return;
        }

        // 4. Asset routes: /assets/css/*, /assets/js/*, /assets/images/*, /config/*
        if (cleanPath.startsWith('/assets/css/')) {
            const cssFile = safeJoin(STYLES_DIR, cleanPath.slice('/assets/css/'.length));
            if (cssFile && fs.existsSync(cssFile) && fs.statSync(cssFile).isFile()) {
                serveFile(req, res, cssFile, 200);
                return;
            }
        }
        if (cleanPath.startsWith('/assets/js/')) {
            const jsFile = safeJoin(SCRIPTS_DIR, cleanPath.slice('/assets/js/'.length));
            if (jsFile && fs.existsSync(jsFile) && fs.statSync(jsFile).isFile()) {
                serveFile(req, res, jsFile, 200);
                return;
            }
        }
        if (cleanPath.startsWith('/config/')) {
            const cfgFile = safeJoin(CONFIG_DIR, cleanPath.slice('/config/'.length));
            if (cfgFile && fs.existsSync(cfgFile) && fs.statSync(cfgFile).isFile()) {
                serveFile(req, res, cfgFile, 200);
                return;
            }
        }
        if (cleanPath.startsWith('/images/')) {
            const mappedImg = safeJoin(PUBLIC_DIR, 'assets' + cleanPath);
            if (mappedImg && fs.existsSync(mappedImg) && fs.statSync(mappedImg).isFile()) {
                serveFile(req, res, mappedImg, 200);
                return;
            }
        }

        // 5. Public root files (favicon, robots.txt, sitemap.xml, /assets/images/*)
        const publicCandidate = safeJoin(PUBLIC_DIR, cleanPath);
        if (publicCandidate && fs.existsSync(publicCandidate) && fs.statSync(publicCandidate).isFile()) {
            serveFile(req, res, publicCandidate, 200);
            return;
        }

        // 5b. Dynamic tourism routes: /destinations/<slug> and /blog/<slug>
        if (cleanPath.startsWith('/destinations/') && cleanPath.length > '/destinations/'.length) {
            const destTpl = safeJoin(PAGES_DIR, 'destination-template.html');
            if (destTpl && fs.existsSync(destTpl)) {
                serveFile(req, res, destTpl, 200);
                return;
            }
        }
        if (cleanPath.startsWith('/blog/') && cleanPath.length > '/blog/'.length) {
            const blogTpl = safeJoin(PAGES_DIR, 'blog-template.html');
            if (blogTpl && fs.existsSync(blogTpl)) {
                serveFile(req, res, blogTpl, 200);
                return;
            }
        }

        // 6. Clean HTML page routes
        const pageSlug = cleanPath === '/' ? 'index.html' : `${cleanPath.replace(/^\//, '')}.html`;
        const pageCandidate = safeJoin(PAGES_DIR, pageSlug);
        if (pageCandidate && fs.existsSync(pageCandidate) && fs.statSync(pageCandidate).isFile()) {
            serveFile(req, res, pageCandidate, 200);
            return;
        }

        serve404(req, res);
    } catch (err) {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'text/plain');
        res.end('500 Internal Server Error');
    }
});

const preflightPassed = runPreflight();

if (IS_TEST) {
    console.log(`Frontend preflight status: ${preflightPassed ? 'ALL CHECKS PASSED' : 'WARNINGS FOUND'}`);
    process.exit(preflightPassed ? 0 : 1);
}

server.listen(PORT, HOST, () => {
    console.log(`Rangyul Frontend Server listening on http://localhost:${PORT} (Backend proxy -> ${BACKEND_URL})`);
});
