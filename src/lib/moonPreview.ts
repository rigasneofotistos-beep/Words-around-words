// Rules behind the moon builder's picture (see components/builder/MoonPreview.tsx).
import type { Composition } from './moonBuilder';

/** Approximate radius above which a body's own gravity pulls it round ("potato radius",
 *  Lineweaver & Norman 2010: about 200 km for icy bodies, about 300 km for rocky ones). Real moons vary. */
export const ROUND_RADIUS_KM: Record<Composition, number> = { icy: 200, mixed: 250, rocky: 300 };

export type PreviewInfo = { round: boolean; skyRatio: number };

export function previewInfo(radiusKm: number, comp: Composition, planetRadiusKm: number, distanceKm: number): PreviewInfo {
  const alpha = Math.asin(Math.min(1, planetRadiusKm / distanceKm)); // angular radius of the planet in the moon's sky
  const fullMoon = Math.atan(1737.4 / 384400); // angular radius of the full Moon from Earth
  return { round: radiusKm >= ROUND_RADIUS_KM[comp], skyRatio: alpha / fullMoon };
}
