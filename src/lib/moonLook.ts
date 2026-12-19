// Appearance choices for a made-up moon in the builder. These are ILLUSTRATIVE (an artist's impression):
// they do not change any computed number. Each choice names a real moon that shows the feature, as a hint.
import type { Composition } from './moonBuilder';

export const PALETTES = {
  grey: { light: '#d4d2cd', mid: '#8e8b85', dark: '#2f2e2b', like: 'moon' },
  tan: { light: '#d9c4a3', mid: '#9a8363', dark: '#3a2f22', like: 'ganymede' },
  rust: { light: '#e0a27c', mid: '#a5583a', dark: '#3d1d12', like: 'phobos' },
  cream: { light: '#f1e6cf', mid: '#c2ad86', dark: '#4d4231', like: 'dione' },
  ice: { light: '#f7fbfd', mid: '#c6d3dd', dark: '#5f7180', like: 'enceladus' },
  blueice: { light: '#e2f0fb', mid: '#8fb2cf', dark: '#2b4560', like: 'triton' },
  sulfur: { light: '#f3e7a0', mid: '#c9a64a', dark: '#4e3c12', like: 'io' },
  carbon: { light: '#8b8580', mid: '#4b4743', dark: '#141312', like: 'phoebe' },
  haze: { light: '#f0c27a', mid: '#c48a3c', dark: '#4a2c0d', like: 'titan' },
} as const;
export type PaletteId = keyof typeof PALETTES;

export type Level = 0 | 1 | 2 | 3;
export type MoonLook = {
  palette: PaletteId;
  craters: Level; // none / few / many / covered
  rays: boolean; // bright young craters with rays
  cracks: Level; // none / some / many / web
  crackColor: 'rust' | 'dark' | 'blue';
  maria: Level; // dark plains
  bands: boolean; // bright grooved bands
  twoTone: boolean; // one dark hemisphere
  caps: 0 | 1 | 2; // polar frost: none / north / both
  volcanoes: Level;
  plumes: boolean; // geysers or volcanic plumes at the limb
  haze: Level; // atmosphere: none / thin / thick / very thick
  hazeColor: 'orange' | 'blue';
  seed: number; // where features sit; "shuffle" changes it so every moon is different
};

/** Which real moon shows each feature (used as hints in the UI). */
export const FEATURE_LIKE: Record<string, string> = {
  craters: 'callisto', rays: 'moon', cracks: 'europa', maria: 'moon', bands: 'ganymede', twoTone: 'iapetus',
  caps: 'ganymede', volcanoes: 'io', plumes: 'enceladus', haze: 'titan',
};

export function defaultLook(comp: Composition, seed = 7): MoonLook {
  const base: MoonLook = { palette: 'grey', craters: 2, rays: false, cracks: 0, crackColor: 'rust', maria: 0, bands: false, twoTone: false, caps: 0, volcanoes: 0, plumes: false, haze: 0, hazeColor: 'orange', seed };
  if (comp === 'rocky') return { ...base, palette: 'grey', craters: 2, maria: 1 };
  if (comp === 'icy') return { ...base, palette: 'ice', craters: 1, cracks: 1 };
  return { ...base, palette: 'tan', craters: 2, bands: true };
}
