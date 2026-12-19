// Mission pages combine (1) the mission entries already in the moon content files,
// (2) the photos in images.json credited to that mission, and (3) the sourced mission
// story in src/content/missions.json (dates, aims, status, highlights; two sources per fact).
import { allContent, images } from '../content';
import missionsJson from '../content/missions.json';
import type { Mission, MissionContent, Review } from '../content/types';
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
  content?: MissionContent;
};

export const missionContent = missionsJson as unknown as MissionContent[];
/** One-source facts are shown only in dev mode (with a draft badge) until a second source is found. */
export const visible = (review: Review) => review === 'approved' || import.meta.env.DEV;

const contentByName = new Map<string, MissionContent>();
for (const c of missionContent) for (const n of c.names) contentByName.set(n, c);

// Not spacecraft missions, or too vague to have a page of their own.
const SKIP = new Set(['Voyager', 'Soviet flyby', 'Hale Telescope (Palomar)']);

export const missionSlug = (name: string) =>
  contentByName.get(name)?.slug ?? name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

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
        const content = contentByName.get(m.name);
        s = { slug, name: content?.title ?? m.name, agency: m.agency, kinds: [], visits: [], planets: [], photos: [], sources: [], content };
        map.set(slug, s);
      }
      s.agency ??= m.agency;
      if (!s.kinds.includes(m.kind)) s.kinds.push(m.kind);
      if (!s.visits.some((v) => v.moonId === c.id)) s.visits.push({ moonId: c.id, planet: moon.planet, entry: m });
      if (m.source && !s.sources.includes(m.source)) s.sources.push(m.source);
    }
  }
  const order = planets.map((p) => p.id);
  for (const s of map.values()) {
    s.planets = order.filter((p) => s.visits.some((v) => v.planet === p));
    s.visits.sort((a, b) => order.indexOf(a.planet) - order.indexOf(b.planet) || a.moonId.localeCompare(b.moonId));
    const names = s.content?.names ?? [s.name];
    s.photos = images.filter((i) => names.includes(i.mission));
  }
  // Missions with a full sourced page first (in the order of missions.json), then
  // the rest: with photos first, then by number of moons studied.
  const rank = (m: MissionSummary) => (m.content ? missionContent.indexOf(m.content) : 999);
  return [...map.values()].sort(
    (a, b) => rank(a) - rank(b) || b.photos.length - a.photos.length || b.visits.length - a.visits.length || a.name.localeCompare(b.name),
  );
}

export const missions = build();
export const missionBySlug = (slug: string) => missions.find((m) => m.slug === slug);
