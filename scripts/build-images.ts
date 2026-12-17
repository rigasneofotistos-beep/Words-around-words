// Downloads each image in src/content/images.json from its NASA URL and saves a
// web-sized copy (max 900 px, JPEG) under public/, plus a zoom copy (max 2400 px, *-hd.jpg). Originals are not committed.
// Run: npm run images:build   (skips files that already exist; --force to redo)

import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import type { ImageRecord } from '../src/content/types.ts';

const root = path.resolve(import.meta.dirname, '..');
const images: ImageRecord[] = JSON.parse(fs.readFileSync(path.join(root, 'src/content/images.json'), 'utf8'));
const force = process.argv.includes('--force');

for (const img of images) {
  const out = path.join(root, 'public', img.file);
  const hd = out.replace(/\.jpg$/, '-hd.jpg');
  if (fs.existsSync(out) && fs.existsSync(hd) && !force) {
    console.log(`skip ${img.id} (exists)`);
    continue;
  }
  const res = await fetch(img.imageUrl, { headers: { 'User-Agent': 'educational-image-build' } });
  const type = res.headers.get('content-type') ?? '';
  if (!res.ok || !type.startsWith('image/')) throw new Error(`${img.id}: HTTP ${res.status} ${type}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const meta = await sharp(buf).metadata();
  await sharp(buf)
    .resize({ width: 900, height: 900, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(out);
  await sharp(buf)
    .resize({ width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 80, mozjpeg: true })
    .toFile(hd);
  const kb = (fs.statSync(out).size / 1024).toFixed(0);
  console.log(`${img.id}: original ${meta.width}×${meta.height}, ${(buf.length / 1024).toFixed(0)} KB -> ${img.file} (${kb} KB)`);
}
