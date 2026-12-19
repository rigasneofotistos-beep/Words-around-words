// Mission pages are built from the mission entries already in the moon content files
// (each one sourced there), plus the photos in images.json credited to that mission.
// Nothing here adds new facts.
import { allContent, images } from '../content';
import type { Mission } from '../content/types';
import type { ImageRecord } from '../content/types';
import type { PlanetId } from '../data/types';
import { moonById, planets } from '../data';

export type MissionVisit = { moonId: string; planet: PlanetId; entry: Mission };
export type MissionSummary = {
  slug: string;
  name: string;
  agency?: string;
  kinds: Mission['kind'][];
  visits: MissionVisit[];
  /** Planets whose moons it studied, in order of distance from the Sun. */
  planets: PlanetId[];
  photos: ImageRecord[];
  sources: string[];
};

// Not spacecraft missions, or too vague to have a page of their own.
const SKIP = new Set(['Voyager', 'Soviet flyby', 'Hale Telescope (Palomar)']);

export const missionSlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function build(): MissionSummary[] {
  const map = new Map<string, MissionSummary>();
  for (const c of allContent()) {
    const moon = moonById(c.id);
    if (!moon) continue;
    for (const m of c.missions) {
      if (SKIP.has(m.name)) continue;
      const slug = missionSlug(m.name);
      let s = map.get(slug);
      if (!s) {
        s = { slug, name: m.name, agency: m.agency, kinds: [], visits: [], planets: [], photos: [], sources: [] };
        map.set(slug, s);
      }
      s.agency ??= m.agency;
      if (!s.kinds.includes(m.kind)) s.kinds.push(m.kind);
      s.visits.push({ moonId: c.id, planet: moon.planet, entry: m });
      if (m.source && !s.sources.includes(m.source)) s.sources.push(m.source);
    }
  }
  const order = planets.map((p) => p.id);
  for (const s of map.values()) {
    s.planets = order.filter((p) => s.visits.some((v) => v.planet === p));
    s.visits.sort((a, b) => order.indexOf(a.planet) - order.indexOf(b.planet) || a.moonId.localeCompare(b.moonId));
    s.photos = images.filter((i) => i.mission === s.name);
  }
  // Missions with photos first, then by number of moons studied.
  return [...map.values()].sort((a, b) => b.photos.length - a.photos.length || b.visits.length - a.visits.length || a.name.localeCompare(b.name));
}

export const missions = build();
export const missionBySlug = (slug: string) => missions.find((m) => m.slug === slug);
