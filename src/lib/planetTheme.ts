// Colour themes per planet. Based on how each planet appears in spacecraft and telescope images
// (owner's reference: https://www.skyatnightmagazine.com/space-science/colours-solar-system-planets).
// These are DESIGN colours, not data.
import type { CSSProperties } from 'react';
import type { PlanetId } from '../data/types';

export type PlanetTheme = {
  /** Main hue, used for discs, borders and highlights. */
  base: string;
  /** Lighter tone, readable as text on the dark background (>= 4.5:1). */
  text: string;
  /** Dark tint for page/section backgrounds. */
  tint: string;
  /** Second colour for gradients (bands, rings, land). */
  second: string;
};

export const PLANET_THEME: Record<PlanetId, PlanetTheme> = {
  mercury: { base: '#8f8b87', text: '#c9c5bf', tint: '#16161a', second: '#5f5b57' }, // slate grey
  venus: { base: '#d9b978', text: '#ead3a0', tint: '#1d1912', second: '#a8885a' }, // cream / golden
  earth: { base: '#3d7fc4', text: '#8ec0ef', tint: '#0c1624', second: '#5f9a5a' }, // ocean blue, green land
  mars: { base: '#c1583a', text: '#eb9a7c', tint: '#1e1210', second: '#8c3f28' }, // rust red
  jupiter: { base: '#c99d6e', text: '#e7c7a2', tint: '#1c1610', second: '#a4553a' }, // cream, beige, rust bands
  saturn: { base: '#d8c28a', text: '#eadbb0', tint: '#1b1912', second: '#9d9a8f' }, // pale gold, grey rings
  uranus: { base: '#8fd3d6', text: '#b4e6e8', tint: '#0e1c1e', second: '#5fa8b4' }, // pale cyan
  neptune: { base: '#3f63d6', text: '#9fb4f2', tint: '#0d1226', second: '#2a3f99' }, // deep blue
};

/** CSS variables for a planet-themed area: use var(--p-base) etc. in classes. */
export function themeVars(id: PlanetId): CSSProperties {
  const t = PLANET_THEME[id];
  return { '--p-base': t.base, '--p-text': t.text, '--p-tint': t.tint, '--p-second': t.second } as CSSProperties;
}
