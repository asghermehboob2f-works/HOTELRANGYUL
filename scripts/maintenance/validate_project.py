import glob
import os
import re
import sys
from xml.etree import ElementTree as ET

try:
    from PIL import Image
except ImportError:
    Image = None

errors = []

# Resolve repo root regardless of CWD
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, '..', '..'))
os.chdir(REPO_ROOT)

FRONTEND_PAGES = os.path.join('frontend', 'src', 'pages')
FRONTEND_STYLES = os.path.join('frontend', 'src', 'styles')
FRONTEND_SCRIPTS = os.path.join('frontend', 'src', 'scripts')
FRONTEND_PUBLIC = os.path.join('frontend', 'public')
# /uploads/* URLs are proxied at runtime by frontend/server.js to the backend
# API, which serves them from the backend storage directory.
BACKEND_STORAGE = os.path.join('backend', 'storage')
BACKEND_STORAGE_ALT = os.path.join('storage')
FRONTEND_STYLES = os.path.join('frontend', 'src', 'styles')
FRONTEND_SCRIPTS = os.path.join('frontend', 'src', 'scripts')
FRONTEND_PUBLIC = os.path.join('frontend', 'public')

print("=== 1. AUDITING WORKSPACE STRUCTURE & DEPLOYMENT MANIFESTS ===")
required_paths = [
    'package.json',
    '.env.example',
    '.gitignore',
    'README.md',
    'frontend/package.json',
    'frontend/server.js',
    'frontend/admin/index.html',
    'frontend/admin/styles/admin.css',
    'frontend/admin/scripts/admin.js',
    'frontend/admin/services/api.js',
    'backend/package.json',
    'backend/src/app.js',
    'backend/src/server.js',
    'backend/prisma/schema.prisma',
    'backend/prisma/seed/seed.js',
    'deployment/nginx/nginx.conf',
    'deployment/apache/.htaccess',
    'deployment/process-manager/ecosystem.config.js',
    'deployment/docker/docker-compose.yml',
    'deployment/scripts/backup.sh',
    'deployment/scripts/deploy.sh'
]

for p in required_paths:
    if not os.path.exists(p):
        errors.append(f"Missing required project file: {p}")
    else:
        print(f"  [PASSED] {p}")

print("\n=== 2. AUDITING HTML PAGES, CLEAN URLS & ASSET INTEGRITY ===")
html_files = sorted(glob.glob(os.path.join(FRONTEND_PAGES, '*.html')))
expected_files = 27
if len(html_files) != expected_files:
    errors.append(f"Expected {expected_files} HTML files in {FRONTEND_PAGES}, found {len(html_files)}")
else:
    print(f"Total HTML files found: {len(html_files)}")

for hf_path in html_files:
    hf = os.path.basename(hf_path)
    with open(hf_path, 'r', encoding='utf-8') as f:
        content = f.read()

    t_match = re.search(r'<title>(.*?)</title>', content, re.IGNORECASE | re.DOTALL)
    if not t_match or not t_match.group(1).strip():
        errors.append(f"{hf}: Missing or empty <title>")

    d_match = re.search(r'<meta\s+name=["\']description["\']\s+content=["\'](.*?)["\']', content, re.IGNORECASE)
    if not d_match or not d_match.group(1).strip():
        errors.append(f"{hf}: Missing or empty meta description")

    if hf != '404.html':
        c_match = re.search(r'<link\s+rel=["\']canonical["\']\s+href=["\'](.*?)["\']', content, re.IGNORECASE)
        if not c_match:
            errors.append(f"{hf}: Missing canonical link")
        elif '.html' in c_match.group(1):
            errors.append(f"{hf}: Canonical URL should not contain .html: {c_match.group(1)}")

        if 'cms-hydrator.js' not in content:
            errors.append(f"{hf}: Missing cms-hydrator.js script tag")

    if 'href="logofav.ico"' not in content and 'href="/logofav.ico"' not in content:
        errors.append(f"{hf}: Missing logofav.ico link tag")

    residual_html = re.findall(r'href=["\']([^"\']+\.html[^"\']*)["\']', content)
    if residual_html:
        errors.append(f"{hf}: Found residual .html href links: {residual_html}")

    # Verify CSS links exist in frontend/src/styles
    css_links = re.findall(r'<link\s+rel=["\']stylesheet["\']\s+href=["\']([^"\']+)["\']', content, re.IGNORECASE)
    for cl in css_links:
        clean_cl = cl.split('?')[0].split('#')[0].lstrip('/')
        if clean_cl.startswith(('http', '//')):
            continue
        if clean_cl.startswith('assets/css/'):
            disk_path = os.path.join(FRONTEND_STYLES, clean_cl[len('assets/css/'):])
            if not os.path.exists(disk_path):
                errors.append(f"{hf}: Missing CSS file on disk: {disk_path}")

    # Verify JS links exist in frontend/src/scripts
    js_links = re.findall(r'<script[^>]+src=["\']([^"\']+)["\']', content, re.IGNORECASE)
    for jl in js_links:
        clean_jl = jl.split('?')[0].split('#')[0].lstrip('/')
        if clean_jl.startswith(('http', '//')):
            continue
        if clean_jl.startswith('assets/js/'):
            disk_path = os.path.join(FRONTEND_SCRIPTS, clean_jl[len('assets/js/'):])
            if not os.path.exists(disk_path):
                errors.append(f"{hf}: Missing JS file on disk: {disk_path}")

    # Verify image links exist in frontend/public (or backend storage for /uploads/)
    img_links = re.findall(r'<img[^>]+src=["\']([^"\']*)["\']', content, re.IGNORECASE)
    for il in img_links:
        clean_il = il.split('?')[0].split('#')[0]
        if not clean_il or clean_il.startswith(('http', '//', 'data:')):
            continue
        if clean_il.startswith('/uploads/') or clean_il.startswith('uploads/'):
            rel = clean_il.lstrip('/').split('/', 1)[1]  # strip leading 'uploads/'
            candidates = [
                os.path.join(BACKEND_STORAGE, rel),
                os.path.join(BACKEND_STORAGE_ALT, rel),
            ]
            if not any(os.path.exists(c) for c in candidates):
                errors.append(f"{hf}: Missing uploaded image in backend storage: {clean_il}")
            continue
        disk_path = os.path.join(FRONTEND_PUBLIC, clean_il.lstrip('/'))
        if not os.path.exists(disk_path):
            errors.append(f"{hf}: Missing image file on disk: {disk_path}")

print("\n=== 3. AUDITING SITEMAP.XML & SEO FILES ===")
sitemap_path = os.path.join(FRONTEND_PUBLIC, 'sitemap.xml')
if not os.path.exists(sitemap_path):
    errors.append(f"Missing {sitemap_path}")
else:
    tree = ET.parse(sitemap_path)
    root = tree.getroot()
    ns = {'sm': 'http://www.sitemaps.org/schemas/sitemap/0.9'}
    locs = root.findall('.//sm:url/sm:loc', ns)
    print(f"Sitemap XML valid! Total URLs indexed: {len(locs)}")
    for loc in locs:
        url = loc.text.strip()
        slug = url.replace('https://rangyulhotels.in', '').strip('/')
        if slug.startswith('destinations/'):
            target_html = os.path.join(FRONTEND_PAGES, 'destination-template.html')
        elif slug.startswith('blog/'):
            target_html = os.path.join(FRONTEND_PAGES, 'blog-template.html')
        else:
            target_html = os.path.join(FRONTEND_PAGES, 'index.html' if slug == '' else f'{slug}.html')
        if not os.path.exists(target_html):
            errors.append(f"Sitemap URL {url} maps to missing {target_html}")

for seo_file in ['robots.txt', 'llms.txt', 'llms-full.txt', 'c892fa8567470688f996897a743c88.txt', 'logofav.ico']:
    full_p = os.path.join(FRONTEND_PUBLIC, seo_file)
    if not os.path.exists(full_p):
        errors.append(f"Missing SEO/public file: {full_p}")
    else:
        print(f"  [PASSED] {full_p}")

if Image:
    ico_path = os.path.join(FRONTEND_PUBLIC, 'logofav.ico')
    if os.path.exists(ico_path):
        with Image.open(ico_path) as im:
            print(f"  logofav.ico Format={im.format} Dimensions={im.size}")

print("\n" + "=" * 50)
if errors:
    print(f"VALIDATION FAILED WITH {len(errors)} ERRORS:")
    for e in errors:
        print(f"  [ERROR] {e}")
    sys.exit(1)
else:
    print("SUCCESS: 0 errors! Full-stack project structure and assets 100% verified.")
    sys.exit(0)
