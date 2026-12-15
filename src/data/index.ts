import moonsJson from './moons.json';
import planetsJson from './planets.json';
import sourcesJson from './sources.json';
import constantsJson from './constants.json';
import type { Moon, Planet, PlanetId, Quantity, SourceEntry } from './types';

export const moons = moonsJson as Moon[];
export const planets = planetsJson as Planet[];
export const sources = sourcesJson.sources as SourceEntry[];
export const constants = constantsJson as Record<'standardGravity' | 'G', Quantity>;
export const dataMeta = sourcesJson.meta as {
  generated: string;
  jplSatelliteTotal: number | null;
  nasaStatedTotal: { value: number; asOf: string; source: { url: string; retrieved: string } } | null;
};

export const planetById = (id: string) => planets.find((p) => p.id === id);
export const moonById = (id: string) => moons.find((m) => m.id === id);
export const moonsOf = (planet: PlanetId) => moons.filter((m) => m.planet === planet);
