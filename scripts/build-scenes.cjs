// Builds square "scene" crops of the moon photos (used as page backgrounds, style A).
// Input: public/images/moons/*-hd.jpg (already committed). Output: *-scene.jpg next to them.
// The crop is centred on the bright body (bounding box of pixels above a dark threshold) with a small margin.
// Run: node scripts/build-scenes.cjs
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const DIR = path.join(__dirname, '..', 'public', 'images', 'moons');
const OUT_JSON = path.join(__dirname, '..', 'src', 'content', 'sceneSizes.json');
(async () => {
  const sizes = {};
  for (const f of fs.readdirSync(DIR).filter((n) => n.endsWith('-hd.jpg'))) {
    const src = path.join(DIR, f);
    const { width: W, height: H } = await sharp(src).metadata();
    const sw = 400, sh = Math.round((400 * H) / W);
    const { data } = await sharp(src).resize(sw, sh).greyscale().raw().toBuffer({ resolveWithObject: true });
    let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) if (data[y * sw + x] > 30) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x1 < 0) { console.log('skip (dark)', f); continue; }
    const s = W / sw;
    const cx = ((x0 + x1) / 2) * s, cy = ((y0 + y1) / 2) * s;
    const body = Math.max(x1 - x0, y1 - y0) * s;
    const side = Math.round(body * 1.08);
    // Extend onto a black canvas when the crop runs past the photo's edge (body cut by the frame).
    const pad = side;
    const padded = await sharp(src).extend({ top: pad, bottom: pad, left: pad, right: pad, background: '#000' }).toBuffer();
    const left = Math.round(cx - side / 2 + pad), top = Math.round(cy - side / 2 + pad);
    const out = Math.min(1400, side);
    await sharp(padded).extract({ left, top, width: side, height: side }).resize(out, out).jpeg({ quality: 80, mozjpeg: true }).toFile(src.replace('-hd.jpg', '-scene.jpg'));
    console.log(f, `${W}x${H}`, '->', out);
    sizes[`images/moons/${f.replace('-hd.jpg', '-scene.jpg')}`] = out;
  }
  // Pixel size of each scene, so the app can skip photos too small to fill a background.
  fs.writeFileSync(OUT_JSON, JSON.stringify(sizes, null, 2) + '\n');
})();
