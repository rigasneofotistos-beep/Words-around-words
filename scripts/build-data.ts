// Builds src/data/moons.json, planets.json and sources.json from the raw pages
// in data-raw/ (see fetch-sources.ts). Run: npm run data:build
// Data rules: never invent numbers; unknown -> null; every value carries unit,
// sigma (if given), source URL and retrieval date. See CLAUDE.md.

import fs from 'node:fs';
import path from 'node:path';
import { rows, tables, num, valueRefSigma, stripTags } from './lib/html-table.ts';
import type { Moon, Planet, PlanetId, Quantity, SourceEntry, SourceRef } from '../src/data/types.ts';

const root = path.resolve(import.meta.dirname, '..');
const read = (p: string) => fs.readFileSync(path.join(root, p), 'utf8');
const readJson = (p: string) => JSON.parse(read(p));

const sources: Record<string, { url: string; file: string | null; title: string }> = readJson('scripts/config/sources.json');
const manifest: Record<string, { retrieved: string }> = readJson('data-raw/manifest.json');
const config: { moons: { id: string; planet: PlanetId; jplName: string; group: 'major' | 'notable'; elemEphemeris?: string; knownSinceAntiquity?: boolean }[] } =
  readJson('scripts/config/moons.config.json');
const manual = readJson('scripts/config/manual-values.json');

const warnings: string[] = [];
const warn = (m: string) => warnings.push(m);

function src(id: string, retrieved?: string): SourceRef {
  const s = sources[id];
  if (!s) throw new Error(`unknown source ${id}`);
  const r = retrieved ?? manifest[id]?.retrieved;
  if (!r) throw new Error(`no retrieval date for ${id} — run npm run data:fetch`);
  return { id, url: s.url, retrieved: r };
}

function q(value: number | null, unit: string, sigma: number | null, source: SourceRef, extra: Partial<Quantity> = {}): Quantity {
  return { value, unit, sigma, source, ...extra };
}

// ---------- JPL satellite physical parameters ----------
const physHtml = read('data-raw/phys_par.html');
const [satTable, planetGmTable] = tables(physHtml);
const phys = new Map<string, string[]>();
for (const r of rows(satTable)) {
  // Planet, Satellite, Code, GM, σ, ref, R, σ, ref, ρ, σ, ref
  if (r.length >= 12 && /^\d+$/.test(r[2])) phys.set(r[1], r);
}
const planetGm = new Map<string, string[]>();
// cells: Planet | "value sigma" | ref  -> normalise to [planet, value, sigma, ref]
for (const r of rows(planetGmTable)) {
  const [v, sg] = (r[1] ?? '').split(' ');
  if (num(v) != null) planetGm.set(r[0], [r[0], v, sg, r[2]]);
}

// ---------- JPL satellite mean elements ----------
// A satellite can have several rows (one per ephemeris). moons.config.json may
// pick one with "elemEphemeris"; otherwise the first row is used and we warn.
const elemRows = new Map<string, string[][]>();
for (const r of rows(read('data-raw/elem.html'))) {
  // ID, Planet, Satellite, Code, Ephemeris, Frame, Epoch, a, e, ω, M, i, node, P, ...
  if (r.length < 14 || !/^\d+$/.test(r[3] ?? '')) continue;
  elemRows.set(r[2], [...(elemRows.get(r[2]) ?? []), r]);
}
function elemFor(name: string, eph?: string): string[] | undefined {
  const list = elemRows.get(name) ?? [];
  if (eph) {
    const hit = list.find((r) => r[4] === eph);
    if (!hit) throw new Error(`${name}: no elements row with ephemeris ${eph}`);
    return hit;
  }
  if (list.length > 1) warn(`elements: ${list.length} rows for ${name} (${list.map((r) => r[4]).join(', ')}); using ${list[0][4]}. Set elemEphemeris to choose.`);
  return list[0];
}

// ---------- JPL discovery circumstances + moon counts ----------
const discHtml = read('data-raw/discovery.html');
const disc = new Map<string, string[]>();
const countByPlanet = new Map<string, { stated: number; rows: number; provisionalOnly: number }>();
{
  let current: string | null = null;
  for (const r of rows(discHtml)) {
    const head = r.length === 1 ? r[0].match(/Satellites of\s+(?:Dwarf Planet\s+)?(\w+):\s*(\d+)/) : null;
    if (head) {
      current = head[1].toLowerCase();
      countByPlanet.set(current, { stated: Number(head[2]), rows: 0, provisionalOnly: 0 });
      continue;
    }
    if (current && r.length >= 5 && /^\d{4}/.test(r[3])) {
      const c = countByPlanet.get(current)!;
      c.rows++;
      if (!r[1]) c.provisionalOnly++;
      if (r[1]) disc.set(r[1], r);
    }
  }
}
const discLastUpdated = stripTags(discHtml).match(/last updated (\d{4}-\w{3}-\d{2})/)?.[1] ?? null;

// ---------- JPL planetary physical parameters ----------
const planetPhys = new Map<string, string[]>();
for (const r of rows(read('data-raw/planets_phys_par.html'))) if (r.length >= 7 && valueRefSigma(r[2]).value != null) planetPhys.set(r[0].toLowerCase(), r);

// ---------- build moons ----------
const moons: Moon[] = config.moons.map((c) => {
  const p = phys.get(c.jplName);
  const e = elemFor(c.jplName, c.elemEphemeris);
  const d = disc.get(c.jplName);
  const sPhys = src('jpl-sat-phys');
  const sElem = src('jpl-sat-elem');

  // GM: JPL writes 0.00000 ± 0.00000 when GM is not determined (e.g. Nereid). That is "unknown", not zero.
  let gmVal = p ? num(p[3]) : null;
  let gmSig = p ? num(p[4]) : null;
  let gmNote: string | undefined;
  if (gmVal === 0) {
    gmVal = null;
    gmSig = null;
    gmNote = 'JPL lists 0.00000 ± 0.00000, i.e. GM not determined. Stored as unknown.';
    warn(`${c.id}: GM listed as 0 by JPL -> stored as null`);
  }
  const gm = q(gmVal, 'km^3/s^2', gmSig, sPhys, { ref: p?.[5], note: gmNote });

  let meanRadius: Quantity;
  if (p && num(p[6]) != null) {
    meanRadius = q(num(p[6]), 'km', num(p[7]), sPhys, { ref: p[8] === '1' ? 'Archinal et al. 2018 (IAU WGCCRE)' : p[8] });
  } else if (manual.moonRadius[c.id]) {
    const m = manual.moonRadius[c.id];
    meanRadius = q(m.value, 'km', m.sigma, src(m.source, m.retrieved), { approximate: m.approximate, note: m.note });
    warn(`${c.id}: radius from manual-values.json (${m.source}), approximate`);
  } else {
    throw new Error(`${c.id}: no mean radius in JPL table and none in manual-values.json`);
  }

  const density = q(p ? num(p[9]) : null, 'g/cm^3', p ? num(p[10]) : null, sPhys, {
    note: p?.[11] === '*' ? 'JPL derives density from GM and mean radius.' : undefined,
  });

  // Surface gravity g = GM / R^2, derived by us. 1 km/s^2 = 1000 m/s^2.
  const R = meanRadius.value;
  const g = gm.value != null && R ? (gm.value / (R * R)) * 1000 : null;
  const gSig =
    g != null && gm.sigma != null && meanRadius.sigma != null && R
      ? g * Math.sqrt((gm.sigma / gm.value!) ** 2 + ((2 * meanRadius.sigma) / R) ** 2)
      : null;
  const surfaceGravity = q(g, 'm/s^2', gSig, sPhys, {
    derived: true,
    note: 'g = GM / R² (mean radius), computed from the JPL values; uncertainty propagated.',
  });

  if (!e) warn(`${c.id}: no mean elements found`);
  const orbit = {
    semiMajorAxis: q(e ? num(e[7]) : null, 'km', null, sElem, { ref: e?.[4] }),
    eccentricity: q(e ? num(e[8]) : null, '', null, sElem, { ref: e?.[4] }),
    inclination: q(e ? num(e[11]) : null, 'deg', null, sElem, { ref: e?.[4], note: e ? `Relative to the ${e[5]} plane.` : undefined }),
    period: q(e ? num(e[13]) : null, 'd', null, sElem, { ref: e?.[4], note: 'Sidereal period.' }),
    frame: e?.[5] ?? null,
    epoch: e?.[6] ?? null,
  };

  if (!d && !c.knownSinceAntiquity) warn(`${c.id}: no discovery row`);
  const discovery = {
    year: d ? Number(d[3].slice(0, 4)) : null, // first year listed
    yearText: d ? d[3] : null, // e.g. "1966, 1980" (first sighting, confirmation)
    discoverer: d ? d[4] : null,
    knownSinceAntiquity: c.knownSinceAntiquity ?? false,
    source: src('jpl-sat-discovery'),
  };

  return { id: c.id, planet: c.planet, jplName: c.jplName, group: c.group, physical: { meanRadius, gm, density, surfaceGravity }, orbit, discovery };
});

// ---------- build planets ----------
const ORDER: PlanetId[] = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
const planets: Planet[] = ORDER.map((id, i) => {
  const r = planetPhys.get(id);
  if (!r) throw new Error(`planet ${id} not found in JPL planet table`);
  const sP = src('jpl-planet-phys');
  const cell = (k: number, unit: string) => {
    const v = valueRefSigma(r[k]);
    return q(v.value, unit, v.sigma, sP, { ref: v.ref ?? undefined });
  };
  const name = id[0].toUpperCase() + id.slice(1);
  const gmRow = planetGm.get(name);
  const gm = q(gmRow ? num(gmRow[1]) : null, 'km^3/s^2', gmRow ? num(gmRow[2]) : null, src('jpl-sat-phys'), { ref: gmRow?.[3] });

  let moonCount: Planet['moonCount'];
  const c = countByPlanet.get(id);
  if (c) {
    if (c.rows !== c.stated) warn(`${id}: JPL header says ${c.stated} satellites but table has ${c.rows} rows`);
    const s = src('jpl-sat-discovery');
    moonCount = {
      value: c.stated,
      asOf: s.retrieved,
      sourceLastUpdated: discLastUpdated,
      source: s,
      note: `IAU-recognized satellites; ${c.rows - c.provisionalOnly} named, ${c.provisionalOnly} with provisional designation only.`,
    };
  } else if (manual.planetMoonCount[id]) {
    const m = manual.planetMoonCount[id];
    const s = src(m.source);
    moonCount = { value: m.value, asOf: s.retrieved, sourceLastUpdated: null, source: s, note: m.note };
  } else {
    throw new Error(`no moon count for ${id}`);
  }

  return {
    id,
    order: i + 1,
    meanRadius: cell(2, 'km'),
    mass: cell(3, '10^24 kg'),
    gm,
    rotationPeriod: cell(5, 'd'),
    orbitalPeriod: cell(6, 'yr'),
    moonCount,
  };
});

// Cross-check our moon list against the planet assignment in the JPL table.
for (const m of moons) {
  const p = phys.get(m.jplName);
  if (p && p[0].toLowerCase() !== m.planet) throw new Error(`${m.id}: config says ${m.planet}, JPL says ${p[0]}`);
}

// ---------- sources ----------
const sourceList: SourceEntry[] = Object.entries(sources).map(([id, s]) => ({
  id,
  url: s.url,
  title: s.title,
  retrieved:
    manifest[id]?.retrieved ??
    ([...Object.values(manual.moonRadius), ...Object.values(manual.constants)] as { source: string; retrieved: string }[]).find((m) => m.source === id)?.retrieved ??
    manual.sourceDates?.[id] ??
    null,
}));

// NASA's stated total, kept for the moon-count footnote.
const nasaTotal = stripTags(read('data-raw/nasa_moons_facts.html')).match(/As of (\w+ \d{4}) there were (\d+) officially recognized moons/);
const meta = {
  generated: new Date().toISOString().slice(0, 10),
  jplSatelliteTotal: Number(stripTags(discHtml).match(/total of (\d+) planetary satellites/)?.[1] ?? NaN) || null,
  nasaStatedTotal: nasaTotal ? { value: Number(nasaTotal[2]), asOf: nasaTotal[1], source: src('nasa-moons-facts') } : null,
};
if (meta.nasaStatedTotal && meta.jplSatelliteTotal && meta.nasaStatedTotal.value !== meta.jplSatelliteTotal)
  warn(`moon total: NASA states ${meta.nasaStatedTotal.value} (${meta.nasaStatedTotal.asOf}), JPL table says ${meta.jplSatelliteTotal}`);

const out = (f: string, data: unknown) => fs.writeFileSync(path.join(root, 'src/data', f), JSON.stringify(data, null, 2) + '\n');
out('moons.json', moons);
out('planets.json', planets);
out('sources.json', { meta, sources: sourceList });

// Physical constants entered by hand (exact defined values).
const constants: Record<string, Quantity> = {};
for (const [k, c] of Object.entries(manual.constants as Record<string, { value: number; unit: string; sigma: number; source: string; retrieved: string; note?: string }>))
  constants[k] = q(c.value, c.unit, c.sigma, src(c.source, c.retrieved), { note: c.note });
out('constants.json', constants);

console.log(`moons: ${moons.length}, planets: ${planets.length}`);
for (const p of planets) console.log(`  ${p.id.padEnd(8)} moons=${p.moonCount.value}  R=${p.meanRadius.value} km  GM=${p.gm.value}`);
console.log(`warnings (${warnings.length}):`);
for (const w of warnings) console.log('  - ' + w);
