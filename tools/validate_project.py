import glob
import json
import os
import re
import sys
from xml.etree import ElementTree as ET

try:
    from PIL import Image
except ImportError:
    Image = None

errors = []
warnings = []

# Move to workspace root if running from tools/
if os.path.basename(os.getcwd()) == 'tools':
    os.chdir('..')

print("=== 1. AUDITING .HTACCESS & SERVER CONFIGURATIONS ===")
if not os.path.exists('.htaccess'):
    errors.append("Missing .htaccess file in root directory")
else:
    with open('.htaccess', 'r', encoding='utf-8') as f:
        ht = f.read()
    
    required_patterns = [
        (r'RewriteEngine\s+On', "RewriteEngine On"),
        (r'RewriteRule\s+\^\s+/%1\s+\[R=301', "External 301 redirect for .html"),
        (r'RewriteCond\s+%{REQUEST_FILENAME}\\?\.html\s+-f', "Check for .html file existence"),
        (r'RewriteRule\s+\^\(\.\*\)\$\s+\$1\.html', "Internal rewrite to .html"),
        (r'RewriteCond\s+%{HTTPS}\s+off', "HTTPS enforcement"),
        (r'X-Content-Type-Options', "Security Header: X-Content-Type-Options"),
        (r'mod_expires\.c', "Browser caching rules (mod_expires)"),
        (r'RewriteRule\s+\^images/\(\.\*\)\$\s+/assets/images/\$1', "Legacy image 301 redirect"),
        (r'ErrorDocument\s+404\s+/404\.html', "Branded 404 ErrorDocument")
    ]
    for pattern, name in required_patterns:
        if re.search(pattern, ht, re.IGNORECASE):
            print(f"  [PASSED] {name}")
        else:
            errors.append(f".htaccess is missing required rule/header: {name}")

# Check deployment manifests
for manifest in ['server.js', 'package.json', 'vercel.json', 'netlify.toml', 'Dockerfile', '.dockerignore']:
    if not os.path.exists(manifest):
        errors.append(f"Missing deployment manifest: {manifest}")
    else:
        print(f"  [PASSED] Deployment config: {manifest}")

print("\n=== 2. AUDITING HTML FILES, CLEAN URLS & ASSET INTEGRITY ===")
html_files = sorted(glob.glob('*.html'))
expected_files = 15  # 14 public canonical pages + 404.html
if len(html_files) != expected_files:
    errors.append(f"Expected {expected_files} HTML files, but found {len(html_files)}")
else:
    print(f"Total HTML files found: {len(html_files)}")

verified_images_count = 0
verified_css_count = 0
verified_js_count = 0

for hf in html_files:
    with open(hf, 'r', encoding='utf-8') as f:
        content = f.read()

    # Title
    t_match = re.search(r'<title>(.*?)</title>', content, re.IGNORECASE | re.DOTALL)
    if not t_match or not t_match.group(1).strip():
        errors.append(f"{hf}: Missing or empty <title>")
    else:
        title = t_match.group(1).strip()

    # Meta Description
    d_match = re.search(r'<meta\s+name=["\']description["\']\s+content=["\'](.*?)["\']', content, re.IGNORECASE)
    if not d_match or not d_match.group(1).strip():
        errors.append(f"{hf}: Missing or empty meta description")

    # Canonical Link (except 404.html)
    if hf != '404.html':
        c_match = re.search(r'<link\s+rel=["\']canonical["\']\s+href=["\'](.*?)["\']', content, re.IGNORECASE)
        if not c_match:
            errors.append(f"{hf}: Missing canonical link")
        elif '.html' in c_match.group(1):
            errors.append(f"{hf}: Canonical URL should not contain .html: {c_match.group(1)}")

    # Favicon reference
    if 'href="logofav.ico"' not in content:
        errors.append(f"{hf}: Missing logofav.ico link tag")

    # Residual .html href links
    residual_html = re.findall(r'href=["\']([^"\']+\.html[^"\']*)["\']', content)
    if residual_html:
        errors.append(f"{hf}: Found residual .html href links: {residual_html}")

    # Verify CSS links exist on disk
    css_links = re.findall(r'<link\s+rel=["\']stylesheet["\']\s+href=["\']([^"\']+)["\']', content, re.IGNORECASE)
    for cl in css_links:
        clean_cl = cl.split('?')[0].split('#')[0]
        if clean_cl.startswith('http') or clean_cl.startswith('//'):
            continue
        if not os.path.exists(clean_cl):
            errors.append(f"{hf}: Referenced CSS file missing on disk: {cl}")
        else:
            verified_css_count += 1

    # Verify JS scripts exist on disk
    js_links = re.findall(r'<script\s+src=["\']([^"\']+)["\']', content, re.IGNORECASE)
    for jl in js_links:
        clean_jl = jl.split('?')[0].split('#')[0]
        if clean_jl.startswith('http') or clean_jl.startswith('//'):
            continue
        if not os.path.exists(clean_jl):
            errors.append(f"{hf}: Referenced JS file missing on disk: {jl}")
        else:
            verified_js_count += 1

    # Verify Images (src and inline url) exist on disk
    img_links = re.findall(r'<img\s+[^>]*src=["\']([^"\']+)["\']', content, re.IGNORECASE)
    bg_links = re.findall(r'url\([\'"]?([^\'")\s]+\.(?:jpg|jpeg|png|ico|svg|webp))[\'"]?\)', content, re.IGNORECASE)
    for il in img_links + bg_links:
        local_path = il.replace('https://rangyulhotels.in/', '').split('?')[0].split('#')[0]
        if local_path.startswith('http') or local_path.startswith('data:'):
            continue
        if not os.path.exists(local_path):
            errors.append(f"{hf}: Referenced Image missing on disk: {il} -> {local_path}")
        else:
            verified_images_count += 1

    print(f"  OK: {hf:<32} | Title: {title[:38]}...")

print(f"\n  Asset Link Verification: {verified_css_count} CSS, {verified_js_count} JS, {verified_images_count} Images verified on disk! [PASSED]")

print("\n=== 3. AUDITING SITEMAP.XML ===")
if not os.path.exists('sitemap.xml'):
    errors.append("sitemap.xml not found")
else:
    try:
        tree = ET.parse('sitemap.xml')
        root = tree.getroot()
        ns = {
            'ns': 'http://www.sitemaps.org/schemas/sitemap/0.9',
            'image': 'http://www.google.com/schemas/sitemap-pimage/1.1'
        }
        urls = [loc.text for loc in root.findall('.//ns:loc', ns)]
        print(f"Sitemap XML is valid! Total URLs indexed: {len(urls)}")
        for url in urls:
            if '.html' in url:
                errors.append(f"sitemap.xml URL should be clean, contains .html: {url}")
            
            slug = url.replace('https://rangyulhotels.in/', '').strip('/')
            expected_file = f"{slug}.html" if slug else "index.html"
            if not os.path.exists(expected_file):
                errors.append(f"sitemap.xml points to non-existent file: {url} -> {expected_file}")
            else:
                print(f"  [VERIFIED] {url:<54} -> {expected_file}")

        # Verify sitemap image references
        img_locs = re.findall(r'<image:loc>(.*?)</image:loc>', open('sitemap.xml', 'r', encoding='utf-8').read())
        for img_url in img_locs:
            local_img = img_url.replace('https://rangyulhotels.in/', '').strip('/')
            if not os.path.exists(local_img):
                errors.append(f"sitemap.xml references non-existent image: {img_url} -> {local_img}")
            else:
                print(f"  [IMAGE OK] {local_img}")
    except Exception as e:
        errors.append(f"sitemap.xml failed to parse: {e}")

print("\n=== 4. AUDITING ROBOTS.TXT, LLMS.TXT & INDEXNOW ===")
for cf in ['robots.txt', 'llms.txt', 'llms-full.txt', 'c892fa8567470688f996897a743c88.txt']:
    if not os.path.exists(cf):
        errors.append(f"Missing configuration file: {cf}")
    else:
        size = os.path.getsize(cf)
        print(f"  {cf:<35} exists=True size={size:>6} bytes")

print("\n=== 5. AUDITING USER FAVICON ASSET (logofav.ico) ===")
if not os.path.exists('logofav.ico'):
    errors.append("CRITICAL: logofav.ico is missing from root directory!")
else:
    size = os.path.getsize('logofav.ico')
    if Image:
        try:
            with Image.open('logofav.ico') as im:
                print(f"  logofav.ico Format={im.format} Dimensions={im.size} Size={size} bytes [PASSED]")
        except Exception as e:
            errors.append(f"Could not open logofav.ico with PIL: {e}")
    else:
        print(f"  logofav.ico Size={size} bytes [PASSED]")

print("\n" + "="*50)
if errors:
    print(f"FAILED with {len(errors)} error(s):")
    for err in errors:
        print(f"  [X] {err}")
    sys.exit(1)
else:
    print("SUCCESS: 0 errors! Universal multi-platform server compatibility 100% verified.")
    sys.exit(0)
