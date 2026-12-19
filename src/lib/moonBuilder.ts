// "Build your own moon": a SIMPLIFIED model. Every input number comes from src/data
// (JPL planet GM, radius and orbital period; JPL moon densities; NIST G). The only
// other numbers are mathematical (2, 2.44, 1/2 of the Hill radius), each explained in the UI.
import { constants, moonById, planetById } from '../data';
import type { PlanetId } from '../data/types';
import type { MoonLook } from './moonLook';
import { load, save } from './storage';

export type Composition = 'rocky' | 'mixed' | 'icy';
/** Density presets are REAL moons' measured densities (JPL), not made-up values. */
export const COMPOSITION_MOON: Record<Composition, string> = { rocky: 'io', mixed: 'ganymede', icy: 'tethys' };
export const BUILDER_PLANETS: PlanetId[] = ['earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];

/** Regular moons known to be tidally locked (always the same face to the planet).
 *  Hyperion (chaotic spin), Phoebe, Himalia, Sycorax and Nereid are NOT locked. */
const LOCKED_REFERENCE: Record<string, string[]> = {
  earth: ['moon'],
  mars: ['phobos', 'deimos'],
  jupiter: ['io', 'europa', 'ganymede', 'callisto'],
  saturn: ['mimas', 'enceladus', 'tethys', 'dione', 'rhea', 'titan', 'iapetus'],
  uranus: ['miranda', 'ariel', 'umbriel', 'titania', 'oberon'],
  neptune: ['proteus', 'triton'],
};

export const SECONDS_PER_DAY = 86400;
const SECONDS_PER_YEAR = 365.25 * SECONDS_PER_DAY; // Julian year

export function compositionDensity(c: Composition): number | null {
  return moonById(COMPOSITION_MOON[c])?.physical.density.value ?? null; // g/cm^3
}

export function planetLimits(planetId: PlanetId) {
  const p = planetById(planetId);
  const GM = p?.gm.value; // km^3/s^2
  const Rp = p?.meanRadius.value; // km
  const Tp = p?.orbitalPeriod.value; // years
  const G = constants.G.value!;
  if (!p || GM == null || Rp == null || Tp == null) return null;
  // Planet density: rho = M / V, with M = GM / G (convert km^3 -> m^3).
  const massKg = (GM * 1e9) / G;
  const rhoPlanet = massKg / ((4 / 3) * Math.PI * (Rp * 1000) ** 3) / 1000; // g/cm^3
  // Hill radius from GM and orbital period (Kepler's 3rd law removes the Sun's mass):
  // r_H = a (m / 3M)^(1/3) = (GM_p T^2 / (12 pi^2))^(1/3)
  const T = Tp * SECONDS_PER_YEAR;
  const hill = Math.cbrt((GM * T * T) / (12 * Math.PI ** 2)); // km
  return { GM, Rp, rhoPlanet, hill, massKg };
}

export type BuildInput = { planet: PlanetId; distanceKm: number; radiusKm: number; composition: Composition };

export type BuildResult = {
  periodDays: number;
  density: number; // g/cm^3
  gravity: number; // m/s^2
  gravityVsEarth: number;
  massKg: number;
  rocheRigid: number; // km
  rocheFluid: number; // km
  hill: number; // km
  roche: 'inside' | 'maybe' | 'safe';
  escapes: boolean; // beyond ~half the Hill radius
  locked: 'likely' | 'unsure';
  lockedExample: string | null; // farthest real locked moon of this planet
  insidePlanet: boolean;
};

export function buildMoon(inp: BuildInput): BuildResult | null {
  const lim = planetLimits(inp.planet);
  const density = compositionDensity(inp.composition);
  const G = constants.G.value!;
  if (!lim || density == null) return null;
  const a = inp.distanceKm;
  // Kepler's third law: T = 2 pi sqrt(a^3 / GM)
  const periodDays = (2 * Math.PI * Math.sqrt(a ** 3 / lim.GM)) / SECONDS_PER_DAY;
  const R = inp.radiusKm * 1000; // m
  const rho = density * 1000; // kg/m^3
  const massKg = rho * (4 / 3) * Math.PI * R ** 3;
  const gravity = (G * massKg) / R ** 2; // = (4/3) pi G rho R
  // Roche limit: rigid d = R_p (2 rho_p / rho_m)^(1/3); fluid d ≈ 2.44 R_p (rho_p / rho_m)^(1/3)
  const rocheRigid = lim.Rp * Math.cbrt((2 * lim.rhoPlanet) / density);
  const rocheFluid = 2.44 * lim.Rp * Math.cbrt(lim.rhoPlanet / density);
  const ref = (LOCKED_REFERENCE[inp.planet] ?? [])
    .map((id) => moonById(id))
    .filter((m) => m?.orbit.semiMajorAxis.value != null)
    .sort((x, y) => y!.orbit.semiMajorAxis.value! - x!.orbit.semiMajorAxis.value!)[0];
  const lockLimit = ref?.orbit.semiMajorAxis.value ?? 0;
  return {
    periodDays,
    density,
    gravity,
    gravityVsEarth: gravity / constants.standardGravity.value!,
    massKg,
    rocheRigid,
    rocheFluid,
    hill: lim.hill,
    roche: a < rocheRigid ? 'inside' : a < rocheFluid ? 'maybe' : 'safe',
    escapes: a > lim.hill / 2,
    locked: a <= lockLimit ? 'likely' : 'unsure',
    lockedExample: ref?.id ?? null,
    insidePlanet: a <= lim.Rp + inp.radiusKm,
  };
}

// --- saved moons (this device only) ---
export type SavedMoon = BuildInput & { name: string; date: string; look?: MoonLook };
export function savedMoons(): SavedMoon[] {
  const v = load<unknown>('created', []);
  return Array.isArray(v) ? (v as SavedMoon[]) : [];
}
export function saveMoon(m: SavedMoon) {
  save('created', [...savedMoons().filter((x) => x.name !== m.name), m].slice(-20));
}
export function deleteMoon(name: string) {
  save('created', savedMoons().filter((x) => x.name !== name));
}
