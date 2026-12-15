// Country outlines + cities for the size comparison. Loaded lazily (only on
// moon profiles), from files built by scripts/build-geo.ts (Natural Earth 1:50m).

import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { Feature, Geometry } from 'geojson';
import { planetById } from '../data';
import { load } from './storage';

export type CountryProps = { id: string; iso2: string | null; en: string; el: string; area: number; cx: number; cy: number };
export type Country = Feature<Geometry, CountryProps>;
export type City = { en: string; el: string; a3: string; lat: number; lon: number; pop: number; cap: 0 | 1 };

export const EARTH_RADIUS_KM = planetById('earth')!.meanRadius.value!; // JPL mean radius

let cache: Promise<{ countries: Country[]; cities: City[] }> | null = null;

export function loadGeo() {
  cache ??= Promise.all([
    fetch(`${import.meta.env.BASE_URL}geo/countries.topo.json`).then((r) => r.json()),
    fetch(`${import.meta.env.BASE_URL}geo/cities.json`).then((r) => r.json()),
  ]).then(([topo, cities]: [Topology<{ countries: GeometryCollection<CountryProps> }>, City[]]) => {
    const fc = feature(topo, topo.objects.countries);
    return { countries: fc.features as Country[], cities };
  });
  cache.catch(() => (cache = null)); // allow retry after a network error
  return cache;
}

/** Default country: the saved one, else the browser's region (e.g. en-GB -> GB, el -> GR), else Greece. Never geolocation. */
export function defaultCountryId(countries: Country[]): string {
  const saved = load<string | null>('country', null);
  if (saved && countries.some((c) => c.properties.id === saved)) return saved;
  let iso2 = 'GR';
  try {
    for (const l of navigator.languages ?? [navigator.language]) {
      const m = l.match(/^([a-z]{2,3})(?:-([A-Z]{2}))?/i);
      if (m?.[2]) {
        iso2 = m[2].toUpperCase();
        break;
      }
      if (m?.[1]?.toLowerCase() === 'el') {
        iso2 = 'GR';
        break;
      }
    }
  } catch {
    /* keep GR */
  }
  const matches = countries.filter((c) => c.properties.iso2 === iso2).sort((a, b) => b.properties.area - a.properties.area);
  return matches[0]?.properties.id ?? 'GRC';
}

/** Great-circle ("as the crow flies") distance in km. */
export function distanceKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLon = (b.lon - a.lon) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Capital of the country (largest if several), else its largest city. */
export function homeCity(countryId: string, cities: City[]): City | undefined {
  const own = cities.filter((c) => c.a3 === countryId);
  return own.find((c) => c.cap) ?? own[0]; // cities are sorted by population
}

/**
 * A city pair whose distance is close to `km` (within 10%), starting from the
 * home city. Prefers cities in the same country, then bigger (better-known) cities.
 */
export function cityPairForDistance(km: number, from: City, cities: City[]): { to: City; d: number } | null {
  if (km < 30) return null; // too small for a city-to-city comparison
  let best: { to: City; d: number; score: number } | null = null;
  for (const c of cities) {
    if (c === from) continue;
    const same = c.a3 === from.a3;
    if (!same && c.pop < 500_000) continue;
    const d = distanceKm(from, c);
    const err = Math.abs(d - km) / km;
    if (err > 0.1) continue;
    const score = (same ? 2 : 0) + Math.log10(Math.max(c.pop, 1)) / 10 - err * 5;
    if (!best || score > best.score) best = { to: c, d, score };
  }
  return best && { to: best.to, d: best.d };
}

/** Accent- and case-insensitive key for searching names (Greek tonos removed). */
export function searchKey(s: string): string {
  return s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/ς/g, 'σ');
}
