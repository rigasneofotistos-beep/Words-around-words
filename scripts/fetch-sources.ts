// Downloads the raw source pages into data-raw/ and records the retrieval date
// in data-raw/manifest.json. Run: npm run data:fetch
// The raw files are committed, so `npm run data:build` is reproducible offline.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = path.resolve(import.meta.dirname, '..');
const rawDir = path.join(root, 'data-raw');
const sources: Record<string, { url: string; file: string | null; title: string }> = JSON.parse(
  fs.readFileSync(path.join(root, 'scripts/config/sources.json'), 'utf8'),
);

const manifestPath = path.join(rawDir, 'manifest.json');
const manifest: Record<string, { url: string; file: string; retrieved: string; sha256: string; bytes: number }> =
  fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : {};

const today = new Date().toISOString().slice(0, 10);
fs.mkdirSync(rawDir, { recursive: true });

for (const [id, s] of Object.entries(sources)) {
  if (!s.file) continue; // values from this source are entered by hand (manual-values.json)
  process.stdout.write(`fetching ${id} … `);
  const res = await fetch(s.url, { headers: { 'User-Agent': 'educational-data-build' } });
  if (!res.ok) throw new Error(`${s.url}: HTTP ${res.status}`);
  const body = await res.text();
  fs.writeFileSync(path.join(rawDir, s.file), body);
  const sha256 = crypto.createHash('sha256').update(body).digest('hex');
  const changed = manifest[id]?.sha256 !== sha256;
  manifest[id] = { url: s.url, file: s.file, retrieved: today, sha256, bytes: body.length };
  console.log(`${body.length} bytes${changed ? ' (changed)' : ''}`);
}

fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
console.log(`manifest written: ${manifestPath}`);
