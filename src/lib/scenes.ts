// Which real photo stands behind each page (style A, "cinematic documentary").
// Planet and moon pages show their own body; other sections each get one moon photo, always the same.
import type { PlanetId } from '../data/types';
import { moonById, planetById } from '../data';
import { contentFor, imageById } from '../content';
import planetImages from '../content/planetImages.json';
import sceneSizes from '../content/sceneSizes.json';

/** Moon photos smaller than this (px) look blurry as a background; the planet is shown instead. */
const MIN_SCENE_PX = 500;

export type SceneSpec = {
  /** Path under BASE_URL. */
  src: string;
  /** Who made the photo, for the footer credit line. */
  credit: string;
  /** What the photo shows (localised key + optional name), for the credit line. */
  subjectKey: string;
  subjectId: string;
  /** planet/moon scenes are bright; page scenes are dimmer so text stays the focus. */
  kind: 'planet' | 'moon' | 'page';
};

type PlanetImage = { planet: PlanetId; file: string; credit: string };
const PLANET_IMAGES = planetImages as PlanetImage[];

// Section -> image id from src/content/images.json
const PAGE_IMAGE: Record<string, string> = {
  '': 'PIA19048', // Europa
  moons: 'PIA00716', // Ganymede
  compare: 'PIA03456', // Callisto
  glossary: 'PIA07763', // Rhea
  quiz: 'PIA02308', // Io
  build: 'PIA01490', // Miranda
  log: 'PIA00317', // Triton
  sources: 'PIA00405', // the Moon
  about: 'PIA00405',
  teachers: 'PIA00405',
};

const hd = (file: string) => file.replace(/\.(jpg|webp)$/, '-hd.jpg');

export function planetScene(id: PlanetId): SceneSpec | null {
  const img = PLANET_IMAGES.find((i) => i.planet === id);
  return img ? { src: hd(img.file), credit: img.credit, subjectKey: 'planets', subjectId: id, kind: 'planet' } : null;
}

function imageScene(imageId: string | undefined | null, kind: SceneSpec['kind']): SceneSpec | null {
  const img = imageById(imageId);
  if (!img) return null;
  const src = img.file.replace(/\.jpg$/, '-scene.jpg');
  if (((sceneSizes as Record<string, number>)[src] ?? 0) < MIN_SCENE_PX) return null;
  return { src, credit: img.credit, subjectKey: 'moons', subjectId: img.moon, kind };
}

export function sceneFor(pathname: string): SceneSpec | null {
  const [, section = '', id = ''] = pathname.split('/');
  if (section === 'planet') {
    const p = planetById(id);
    return p ? planetScene(p.id) : null;
  }
  if (section === 'moon') {
    const m = moonById(id);
    if (!m) return null;
    return imageScene(contentFor(m.id)?.image, 'moon') ?? planetScene(m.planet);
  }
  if (section === '' || section === 'missions' || section === 'mission') return null; // home has its own moon composition; missions bring their own photos
  return imageScene(PAGE_IMAGE[section] ?? PAGE_IMAGE.sources, section === '' ? 'moon' : 'page');
}
