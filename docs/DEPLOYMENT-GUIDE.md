# Production Deployment Guide — Rangyul Group of Hotels

**Official Website:** https://rangyulhotels.in  
**Project:** Rangyul Group of Hotels (Hotel Rangyul, Rangyul Resort, Galaxy Hotel)

This project has been built to be **100% turnkey and universal**. You can deploy it to any web server, hosting platform, or cloud container with zero code modifications.

---

## 1. Shared Hosting / cPanel / LiteSpeed / Apache (Most Common)

If your hosting provides **cPanel**, **DirectAdmin**, or an **Apache web server** (e.g., Hostinger, Bluehost, GoDaddy, Namecheap):

1. Log in to your cPanel or hosting control panel.
2. Open **File Manager** and navigate to your `public_html/` folder (or website root folder).
3. Upload all project files and folders:
   - Make sure hidden files (like `.htaccess`) are uploaded.
   - Upload `assets/`, `index.html`, all `.html` pages, `robots.txt`, `sitemap.xml`, `llms.txt`, and `logofav.ico`.
4. **That's it!**
   - The included `.htaccess` file automatically handles:
     - Enforcing HTTPS.
     - Stripping `.html` from all URLs (`/hotel-rangyul`, `/rangyul-resort`, etc.).
     - 301 redirects for legacy URLs.
     - Security headers and browser caching.
     - Custom branded `404.html` page.

---

## 2. Node.js Cloud Hosting (Render, Railway, Heroku, DigitalOcean, VPS)

If deploying to a Node.js environment or cloud platform:

1. Connect your GitHub repository to **Render**, **Railway**, or your host of choice.
2. Set the build and start commands:
   - **Build Command:** *(None required, pure static/native Node)*
   - **Start Command:** `npm start` (or `node server.js`)
3. The server automatically:
   - Binds to `0.0.0.0` and `process.env.PORT`.
   - Enables built-in Gzip compression.
   - Serves clean URLs (`/hotel-rangyul`).
   - Serves `404.html` for unknown routes.
   - Sets production security and caching headers.

### VPS with PM2 (Ubuntu / Debian / CentOS)
```bash
# Clone or upload project
cd /var/www/HOTELRANGYUL
# Start with PM2 process manager
pm2 start server.js --name "rangyul-hotels"
pm2 save
pm2 startup
```

---

## 3. Vercel

If deploying to **Vercel**:
1. Drag and drop the project folder onto the [Vercel Dashboard](https://vercel.com) or run:
   ```bash
   npx vercel
   ```
2. The included `vercel.json` automatically activates clean URLs (`cleanUrls: true`) and asset caching.

---

## 4. Netlify

If deploying to **Netlify**:
1. Drag and drop the project folder onto the [Netlify Drop](https://app.netlify.com/drop) or connect your repository.
2. The included `netlify.toml` automatically configures:
   - Clean URL routing (`/page` -> `page.html`).
   - Legacy image redirects.
   - Long-term asset caching headers.
   - Branded 404 error routing.

---

## 5. Docker / Container Deployment

A production `Dockerfile` and `.dockerignore` are included:

```bash
# 1. Build Docker image
docker build -t rangyul-hotels .

# 2. Run container on port 3000 (or map to port 80)
docker run -d -p 3000:3000 --name rangyul-website rangyul-hotels
```

---

## 6. Linux VPS with Nginx

If you run your own Linux VPS with **Nginx**:
1. Upload the website files to `/var/www/rangyulhotels.in`.
2. Copy the production Nginx configuration from `docs/nginx.conf`:
   ```bash
   sudo cp docs/nginx.conf /etc/nginx/sites-available/rangyulhotels.in
   sudo ln -s /etc/nginx/sites-available/rangyulhotels.in /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl reload nginx
   ```

---

## Summary of Platform Configurations Included

| Platform / Server | Configuration File | Behavior |
| :--- | :--- | :--- |
| **Apache / cPanel** | `.htaccess` | Clean URLs, 301 redirects, HTTPS, caching, security headers |
| **Node.js / VPS / Cloud** | `server.js` | Gzip compression, clean URLs, 0.0.0.0 binding, auto PORT |
| **Vercel** | `vercel.json` | Clean URLs, asset caching |
| **Netlify** | `netlify.toml` | Clean URL rewrites, legacy redirects, asset caching |
| **Docker** | `Dockerfile` | Production Node Alpine container |
| **Nginx** | `docs/nginx.conf` | VirtualHost with SSL, Gzip, clean URLs |
| **Local Preview** | `START_WEBSITE.bat` | 1-click double-click launcher for Windows |
