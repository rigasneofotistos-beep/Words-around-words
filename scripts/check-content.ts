// Checks the hand-written content in src/content/ against the data rules.
// Run: npm run content:check   (also runs before every build)

import fs from 'node:fs';
import path from 'node:path';
import type { ImageRecord, MoonContent } from '../src/content/types.ts';

const root = path.resolve(import.meta.dirname, '..');
const moons: { id: string }[] = JSON.parse(fs.readFileSync(path.join(root, 'src/data/moons.json'), 'utf8'));
const images: ImageRecord[] = JSON.parse(fs.readFileSync(path.join(root, 'src/content/images.json'), 'utf8'));
const en = JSON.parse(fs.readFileSync(path.join(root, 'src/i18n/en.json'), 'utf8'));
const el = JSON.parse(fs.readFileSync(path.join(root, 'src/i18n/el.json'), 'utf8'));
const dir = path.join(root, 'src/content/moons');

const errors: string[] = [];
const notes: string[] = [];
const err = (m: string) => errors.push(m);
const isUrl = (u: unknown) => typeof u === 'string' && /^https:\/\//.test(u);
const filled = (s: unknown) => typeof s === 'string' && s.trim().length > 0;
const LIFE_FOUND = /life (has been|was) (found|discovered|detected)|βρέθηκε ζωή|ανακαλύφθηκε ζωή/i;

for (const m of moons) {
  for (const [lang, d] of [['en', en], ['el', el]] as const)
    for (const k of ['moons', 'moonsOf', 'moonsOn']) if (!filled(d[k]?.[m.id])) err(`i18n ${lang}.${k}.${m.id} missing`);
}

for (const img of images) {
  if (!fs.existsSync(path.join(root, 'public', img.file))) err(`image ${img.id}: ${img.file} missing (run npm run images:build)`);
  if (!filled(img.alt?.en) || !filled(img.alt?.el) || img.alt.en === 'TODO' || img.alt.el === 'TODO') err(`image ${img.id}: alt text missing`);
  if (!filled(img.credit)) err(`image ${img.id}: credit missing`);
  if (!['true', 'approxTrue', 'enhanced', 'false', 'monochrome', 'unstated'].includes(img.colour)) err(`image ${img.id}: colour type invalid`);
}

let proposed = 0;
for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.json'))) {
  const c: MoonContent = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  const where = `content/${f}`;
  if (c.id + '.json' !== f) err(`${where}: id "${c.id}" does not match file name`);
  if (!moons.some((m) => m.id === c.id)) err(`${where}: unknown moon id`);
  if (c.image && !images.some((i) => i.id === c.image)) err(`${where}: image ${c.image} not in images.json`);
  for (const l of ['en', 'el'] as const) for (const v of ['explorer', 'scientist'] as const) if (!filled(c.summary?.[l]?.[v])) err(`${where}: summary.${l}.${v} missing`);
  for (const cl of c.claims) {
    if (!isUrl(cl.source)) err(`${where}: claim ${cl.id} has no source URL`);
    if (!['observed', 'inferred', 'hypothesis'].includes(cl.kind)) err(`${where}: claim ${cl.id} bad kind`);
    for (const l of ['en', 'el'] as const)
      for (const v of ['explorer', 'scientist'] as const) {
        if (!filled(cl.text?.[l]?.[v])) err(`${where}: claim ${cl.id} text.${l}.${v} missing`);
        if (LIFE_FOUND.test(cl.text?.[l]?.[v] ?? '') && !/no life|δεν έχει βρεθεί/i.test(cl.text[l][v])) err(`${where}: claim ${cl.id} may say life was found`);
      }
    if (cl.review === 'proposed') proposed++;
  }
  for (const [i, d] of c.didYouKnow.entries()) {
    if (!isUrl(d.source)) err(`${where}: didYouKnow[${i}] has no source URL`);
    if (!filled(d.text?.en) || !filled(d.text?.el)) err(`${where}: didYouKnow[${i}] text missing`);
  }
  for (const ms of c.missions) if (!isUrl(ms.source)) err(`${where}: mission ${ms.name} has no source URL`);
  if (c.interior) {
    if (!isUrl(c.interior.source)) err(`${where}: interior has no source URL`);
    let prev = 0;
    for (const l of c.interior.layers) {
      if (!(l.r > prev && l.r <= 1)) err(`${where}: interior layers must grow outwards (0 < r <= 1)`);
      prev = l.r;
    }
    if (c.interior.review === 'proposed') proposed++;
  }
  notes.push(`${c.id}: ${c.claims.length} claims, ${c.didYouKnow.length} facts, ${c.missions.length} missions, interior ${c.interior ? 'yes' : 'no'}`);
}

const withContent = fs.readdirSync(dir).length;
console.log(notes.join('\n'));
console.log(`content for ${withContent}/${moons.length} moons; ${proposed} items still "proposed" (awaiting owner review)`);
if (errors.length) {
  console.error(`\n${errors.length} problem(s):\n` + errors.map((e) => '  - ' + e).join('\n'));
  process.exit(1);
}
console.log('content OK');
