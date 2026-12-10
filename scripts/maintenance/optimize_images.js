const fs = require('fs');
const path = require('path');
const sharp = require('../../backend/node_modules/sharp');

const IMAGES_DIR = path.resolve(__dirname, '../../frontend/public/assets/images');

function walk(dir) {
    let files = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) files = files.concat(walk(full));
        else files.push(full);
    }
    return files;
}

async function main() {
    const files = walk(IMAGES_DIR).filter((f) => /\.(jpe?g|png)$/i.test(f));
    let totalBefore = 0;
    let totalAfter = 0;
    let optimizedCount = 0;

    for (const file of files) {
        const inputBuf = fs.readFileSync(file);
        const before = inputBuf.length;
        totalBefore += before;

        if (before < 200 * 1024) {
            totalAfter += before;
            continue;
        }

        const ext = path.extname(file).toLowerCase();
        const isHeroOrBanner = /hero|banner|contact-hero|resort-main|hotel-main|hotel-premium/i.test(path.basename(file));
        const maxWidth = isHeroOrBanner ? 1920 : 1280;

        let pipeline = sharp(inputBuf).rotate();
        const meta = await pipeline.metadata();
        if (meta.width && meta.width > maxWidth) {
            pipeline = pipeline.resize({ width: maxWidth, withoutEnlargement: true });
        }

        const outBuf = ext === '.png'
            ? await pipeline.png({ compressionLevel: 9, palette: true, quality: 85 }).toBuffer()
            : await pipeline.jpeg({ quality: 82, progressive: true, mozjpeg: true }).toBuffer();

        if (outBuf.length < before) {
            fs.writeFileSync(file, outBuf);
            totalAfter += outBuf.length;
            optimizedCount += 1;
            const savedPct = Math.round(((before - outBuf.length) / before) * 100);
            console.log(`Optimized ${path.relative(IMAGES_DIR, file)}: ${Math.round(before / 1024)}KB -> ${Math.round(outBuf.length / 1024)}KB (-${savedPct}%)`);
        } else {
            totalAfter += before;
        }
    }

    console.log(`\nTotal images optimized: ${optimizedCount}`);
    console.log(`Total size: ${(totalBefore / (1024 * 1024)).toFixed(2)} MB -> ${(totalAfter / (1024 * 1024)).toFixed(2)} MB`);
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
