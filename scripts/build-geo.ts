// Builds the country outlines and city list used by the size comparison.
// Input: Natural Earth 1:50m (public domain) in data-raw/naturalearth/.
// Output: public/geo/countries.topo.json (simplified outlines + names + area)
//         public/geo/cities.json (cities with Greek/English names and coordinates)
// Run: npm run geo:build
//
// Country area is computed on the sphere from the UNsimplified 1:50m outline,
// using Earth's mean radius from planets.json (JPL). It is approximate: Natural
// Earth outlines are generalised, and official areas may differ by a few %.

import fs from 'node:fs';
import path from 'node:path';
import { geoArea, geoCentroid } from 'd3-geo';
import { topology } from 'topojson-server';
import { presimplify, simplify, quantile } from 'topojson-simplify';
import { quantize } from 'topojson-client';
import type { Feature, FeatureCollection, Geometry } from 'geojson';

const root = path.resolve(import.meta.dirname, '..');
const ne = (f: string) => JSON.parse(fs.readFileSync(path.join(root, 'data-raw/naturalearth', f), 'utf8'));

const planets = JSON.parse(fs.readFileSync(path.join(root, 'src/data/planets.json'), 'utf8'));
const earthR: number = planets.find((p: { id: string }) => p.id === 'earth').meanRadius.value; // km

type P = Record<string, string | number | null>;
const countriesIn: FeatureCollection<Geometry, P> = ne('ne_50m_admin_0_countries.geojson');
const placesIn: FeatureCollection<Geometry, P> = ne('ne_50m_populated_places.geojson');

const warnings: string[] = [];

// ---- countries ----
const features: Feature<Geometry, P>[] = [];
for (const f of countriesIn.features) {
  const p = f.properties;
  // id = ADM0_A3 (unique). iso2 is kept for matching the browser's region (several
  // territories share an iso2, e.g. AU; the app picks the largest one).
  const iso2 = p.ISO_A2_EH !== '-99' ? (p.ISO_A2_EH as string) : null;
  const id = p.ADM0_A3 as string;
  let sr = geoArea(f); // steradians; d3 expects clockwise exterior rings
  if (sr > 2 * Math.PI) {
    sr = 4 * Math.PI - sr; // ring winding reversed in source
    warnings.push(`${id}: reversed winding, area corrected`);
  }
  const areaKm2 = Math.round(sr * earthR * earthR);
  const [cx, cy] = geoCentroid(f);
  features.push({
    type: 'Feature',
    geometry: f.geometry,
    properties: {
      id,
      iso2,
      en: p.NAME_EN as string,
      el: (p.NAME_EL as string) || (p.NAME_EN as string),
      area: areaKm2,
      cx: +cx.toFixed(3),
      cy: +cy.toFixed(3),
    },
  });
  if (!p.NAME_EL) warnings.push(`${id}: no Greek name, using English`);
}
const ids = new Set<string>();
for (const f of features) {
  if (ids.has(f.properties.id as string)) warnings.push(`duplicate id ${f.properties.id}`);
  ids.add(f.properties.id as string);
}

let topo = topology({ countries: { type: 'FeatureCollection', features } });
topo = presimplify(topo);
topo = simplify(topo, quantile(topo, 0.6)); // keep the most significant 40% of points
topo = quantize(topo, 3e4); // integer, delta-encoded coordinates (~1 km grid)
fs.mkdirSync(path.join(root, 'public/geo'), { recursive: true });
fs.writeFileSync(path.join(root, 'public/geo/countries.topo.json'), JSON.stringify(topo));

// ---- cities ----
const cities = placesIn.features
  .map((f) => {
    const p = f.properties;
    return {
      en: (p.NAME_EN as string) || (p.NAME as string),
      el: (p.NAME_EL as string) || (p.NAME_EN as string) || (p.NAME as string),
      a3: p.ADM0_A3 as string,
      lat: +(+p.LATITUDE!).toFixed(4),
      lon: +(+p.LONGITUDE!).toFixed(4),
      pop: Number(p.POP_MAX) || 0,
      cap: Number(p.ADM0CAP) === 1 ? 1 : 0,
    };
  })
  .sort((a, b) => b.pop - a.pop);
fs.writeFileSync(path.join(root, 'public/geo/cities.json'), JSON.stringify(cities));

const noCap = features.filter((f) => !cities.some((c) => c.cap && c.a3 === f.properties.id));
const kb = (f: string) => (fs.statSync(path.join(root, 'public/geo', f)).size / 1024).toFixed(0);
console.log(`countries: ${features.length} (${kb('countries.topo.json')} KB), cities: ${cities.length} (${kb('cities.json')} KB)`);
console.log(`countries without a capital in the city list: ${noCap.length} (${noCap.slice(0, 15).map((f) => f.properties.id).join(', ')}…)`);
const gr = features.find((f) => f.properties.id === 'GRC')!.properties;
console.log(`check: Greece area ${gr.area} km² (${gr.el})`);
console.log(`warnings: ${warnings.length}`);
warnings.slice(0, 20).forEach((w) => console.log('  - ' + w));
