# Rangyul Group of Hotels — Official Web Platform

[![Production Status](https://img.shields.io/badge/status-production--ready-brightgreen.svg)](https://rangyulhotels.in)
[![License: Proprietary](https://img.shields.io/badge/license-Proprietary-gold.svg)](LICENSE)
[![Architecture: Enterprise Static](https://img.shields.io/badge/architecture-enterprise%20modular-blue.svg)](#-project-architecture)

Official digital platform and direct booking gateway for **Rangyul Group of Hotels**, Ladakh's premier hospitality brand featuring properties across Kargil and Suru Valley.

🌐 **Live Website:** [https://rangyulhotels.in](https://rangyulhotels.in)  
📍 **Headquarters:** Srinagar – Ladakh Road, Baroo, Kargil, Ladakh – 194103  
📞 **Reservations:** [+91 88994 52417](tel:+918899452417) | [+91 94191 76092](tel:+919419176092)  
✉️ **Email:** [rangyulgroupofhotels@gmail.com](mailto:rangyulgroupofhotels@gmail.com)

---

## 🏨 Featured Properties

| Property | Type | Location | Highlights |
| :--- | :--- | :--- | :--- |
| **Hotel Rangyul** | Premium Town Hotel | Baroo, Kargil | River/mountain view balconies, restaurant, 24/7 power & hot water, elevator |
| **Rangyul Resort** | Eco-Luxury Resort | Suru Valley, Kargil | Glamping cottages, organic orchard, bonfire lawn, Nun-Kun mountain view |
| **Galaxy Hotel** | Heritage Center Hotel | Kargil Center | Close to main bazaar, spacious transit suites, private secure parking |

---

## ⚡ Quick Start (Single-Command Run)

### Option 1: Double-Click (Windows)
Double-click **`START_WEBSITE.bat`** in the root directory.  
It will automatically verify dependencies, launch the high-performance local server, and open your default browser at `http://localhost:3000`.

### Option 2: Node.js CLI
```bash
# 1. Install dependencies (optional / zero-dependency native fallback supported)
npm install

# 2. Start server
npm start
```
Your website will immediately be accessible at **`http://localhost:3000`** with Clean URLs enabled (e.g. `http://localhost:3000/hotel-rangyul`).

---

## 📂 Project Architecture

The codebase has been refactored into a scalable, high-performance architecture:

```
HOTELRANGYUL/
├── assets/
│   ├── css/                  # Modular styles (styles.css, hotel pages, legal)
│   ├── js/                   # Vanilla JavaScript modules & navigation logic
│   └── images/               # WebP/JPG compressed imagery & properties
│       ├── brand/            # Official logos, favicons, brand marks
│       ├── galaxy/           # Galaxy Hotel galleries & interiors
│       ├── hero/             # High-res responsive hero sliders
│       ├── legal/            # Privacy & terms visual assets
│       ├── rangyul/          # Hotel Rangyul rooms, balcony views
│       └── resort/           # Rangyul Resort cottages & Suru Valley views
├── docs/                     # Technical architecture & deployment documentation
│   ├── DEPLOYMENT-GUIDE.md   # Apache, Nginx, Docker, Vercel, Netlify deployment
│   ├── nginx.conf            # Production Nginx virtual host with caching & security
│   └── SEO-AI-PERFORMANCE.md # Geo/AEO/SEO knowledge graph framework
├── tools/                    # Codebase integrity & validation automation
│   └── validate_project.py   # Linkage, asset, script & schema integrity validator
├── .htaccess                 # Apache / cPanel clean URLs & security headers
├── .gitignore                # Git hygiene rules
├── Dockerfile                # Ultra-light alpine production container
├── netlify.toml              # Netlify Edge configuration with clean routing
├── vercel.json               # Vercel Serverless clean routing
├── server.js                 # Unified Node.js dev & production HTTP server
├── START_WEBSITE.bat         # 1-click Windows development launcher
├── sitemap.xml               # Search engine index with full canonical routes
├── robots.txt                # Crawler directives (Googlebot, Bingbot, GPTBot, Perplexity)
├── index.html                # Main homepage
├── hotel-rangyul.html        # Hotel Rangyul property page
├── rangyul-resort.html       # Rangyul Resort property page
├── galaxy-hotel.html         # Galaxy Hotel property page
├── travel-guides.html        # Ladakh travel guides & itineraries
├── contact.html              # Direct reservation & inquiry hub
├── privacy-policy.html       # Legal Privacy Policy
└── terms-conditions.html     # Legal Terms & Conditions
```

---

## 🛠️ Multi-Platform Deployment Support

This project is configured out-of-the-box for any hosting provider:

- **cPanel / Apache / LiteSpeed:** `.htaccess` handles Clean URLs, Gzip compression, and security headers automatically.
- **Node.js / VPS / Render / Railway:** Run `npm start` (powered by `server.js`).
- **Nginx:** Use the battle-tested configuration in `docs/nginx.conf`.
- **Docker:** `docker build -t rangyul-hotels . && docker run -p 3000:3000 rangyul-hotels`.
- **Vercel / Netlify:** Pre-configured with `vercel.json` and `netlify.toml`.

---

## 🔍 Validation & Quality Assurance

Run the built-in integrity validator to ensure 0 broken links, missing assets, or invalid schemas:
```bash
npm run validate
```
This runs `tools/validate_project.py` checking all HTML files, CSS links, scripts, image sources, and sitemaps.

---

## 📄 License & Attribution

© 2026 **Rangyul Group of Hotels**. All rights reserved.  
Unauthorized duplication or publication of imagery, brand assets, or proprietary copy without explicit written consent is strictly prohibited.
