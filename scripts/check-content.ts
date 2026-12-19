// Checks the hand-written content in src/content/ against the data rules.
// Run: npm run content:check   (also runs before every build)

import fs from 'node:fs';
import path from 'node:path';
import type { ImageRecord, MissionContent, MoonContent } from '../src/content/types.ts';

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

// ---- Mission pages: every shown fact needs two independent sources ----
const missionList = JSON.parse(fs.readFileSync(path.join(root, 'src/content/missions.json'), 'utf8')) as MissionContent[];
const contentById = new Map<string, MoonContent>();
for (const f of fs.readdirSync(dir)) {
  const c = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) as MoonContent;
  contentById.set(c.id, c);
}
let missionProposed = 0;
for (const m of missionList) {
  const where = `missions/${m.slug}`;
  for (const [k, u] of Object.entries(m.src)) if (!isUrl(u)) err(`${where}: source ${k} is not an https URL`);
  const checkSrc = (what: string, src: string[], review: string) => {
    for (const k of src) if (!m.src[k]) err(`${where}: ${what} cites unknown source "${k}"`);
    if (review === 'approved' && new Set(src.map((k) => m.src[k])).size < 2) err(`${where}: ${what} is approved with fewer than two sources`);
    if (review === 'proposed') missionProposed++;
  };
  const bi = (what: string, b?: { en?: string; el?: string }) => {
    if (!filled(b?.en) || !filled(b?.el)) err(`${where}: ${what} text missing`);
  };
  checkSrc('status', m.status.src, m.status.review);
  bi('aims', m.aims.text);
  checkSrc('aims', m.aims.src, m.aims.review);
  let prev = '';
  for (const e of m.events) {
    if (!/^\d{4}(-\d{2}(-\d{2})?)?$/.test(e.date)) err(`${where}: event ${e.id} has a bad date "${e.date}"`);
    if (e.date < prev) err(`${where}: events must be in date order (${e.id})`);
    prev = e.date;
    bi(`event ${e.id}`, e.label);
    if (e.note) bi(`event ${e.id} note`, e.note);
    checkSrc(`event ${e.id}`, e.src, e.review);
  }
  for (const h of m.highlights) {
    if ('claim' in h) {
      const cl = contentById.get(h.moon)?.claims.find((c) => c.id === h.claim);
      if (!cl) err(`${where}: highlight ${h.moon}/${h.claim} not found`);
      else if (cl.review !== 'approved') err(`${where}: highlight ${h.claim} is not an approved claim`);
    } else {
      bi('highlight', h.text);
      checkSrc('highlight', h.src, h.review);
    }
  }
}
console.log(`missions: ${missionList.length} pages, ${missionProposed} one-source items hidden until checked`);

const withContent = fs.readdirSync(dir).length;
console.log(notes.join('\n'));
console.log(`content for ${withContent}/${moons.length} moons; ${proposed} items still "proposed" (awaiting owner review)`);
if (errors.length) {
  console.error(`\n${errors.length} problem(s):\n` + errors.map((e) => '  - ' + e).join('\n'));
  process.exit(1);
}
console.log('content OK');
