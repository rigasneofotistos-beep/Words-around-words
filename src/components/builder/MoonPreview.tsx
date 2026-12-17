import { useId, useMemo } from 'react';
import type { PlanetId } from '../../data/types';
import type { BuildResult, Composition } from '../../lib/moonBuilder';
import { PLANET_THEME } from '../../lib/planetTheme';
import { ROUND_RADIUS_KM, previewInfo } from '../../lib/moonPreview';

/**
 * Artist's impression of the built moon. What follows the numbers (rules, not decoration):
 *  - SHAPE: small bodies are lumpy; above roughly 200 km (icy) to 300 km (rocky) radius their own gravity
 *    pulls them round (the "potato radius", Lineweaver & Norman 2010; approximate, real moons vary).
 *  - ROCHE: inside the rigid Roche limit the moon is drawn broken into pieces with a ring forming;
 *    between the rigid and fluid limits it is drawn stretched toward the planet.
 *  - PLANET IN THE SKY: drawn with its real angular size as seen from the moon, compared with the full Moon from Earth.
 * Colours, craters and cracks are illustrative, chosen by composition.
 */
const STYLE: Record<Composition, { light: string; mid: string; dark: string; craters: number; cracks: number; patches: number }> = {
  rocky: { light: '#c9b8a3', mid: '#8a7a68', dark: '#3b332b', craters: 26, cracks: 0, patches: 0 },
  mixed: { light: '#d7d4cc', mid: '#8f8c86', dark: '#3a3936', craters: 16, cracks: 3, patches: 6 },
  icy: { light: '#f4f8fb', mid: '#b9c8d6', dark: '#5c6f80', craters: 9, cracks: 7, patches: 0 },
};

function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}

/** Closed outline: radius 1 ± lumps (sum of a few seeded harmonics), optional stretch along x. */
function outline(cx: number, cy: number, R: number, lump: number, stretch: number, seed: number) {
  const r = rng(seed);
  const harm = [2, 3, 4, 6].map((k) => ({ k, a: (r() - 0.5) * (0.9 / k), p: r() * 6.283 }));
  const pts: string[] = [];
  for (let i = 0; i < 72; i++) {
    const th = (i / 72) * 6.283;
    const d = 1 + lump * harm.reduce((s, h) => s + h.a * Math.cos(h.k * th + h.p), 0);
    pts.push(`${(cx + Math.cos(th) * R * d * stretch).toFixed(1)},${(cy + Math.sin(th) * R * d).toFixed(1)}`);
  }
  return `M${pts.join('L')}Z`;
}

export function MoonPreview({ radiusKm, comp, res, planet, planetRadiusKm, distanceKm, label }: {
  radiusKm: number; comp: Composition; res: BuildResult; planet: PlanetId; planetRadiusKm: number; distanceKm: number; label: string;
}) {
  const S = 320;
  const st = STYLE[comp];
  const pt = PLANET_THEME[planet];
  const seed = { rocky: 11, mixed: 23, icy: 37 }[comp];
  const T = ROUND_RADIUS_KM[comp];
  // Lumpiness fades out as the radius approaches the "round" size.
  const lump = radiusKm >= T ? 0.04 : Math.min(1, 0.3 + 0.9 * (1 - radiusKm / T));
  const broken = res.roche === 'inside';
  const stretched = res.roche === 'maybe';
  const R = 92;
  const cx = S * 0.58, cy = S * 0.5;
  const info = previewInfo(radiusKm, comp, planetRadiusKm, distanceKm);
  // Planet disc: angular size → pixels (full Moon from Earth = 9 px), drawn behind, bottom-left.
  const planetPx = Math.min(420, Math.max(2.5, info.skyRatio * 9));

  const body = useMemo(() => outline(cx, cy, R, lump, stretched ? 1.18 : 1, seed), [cx, cy, lump, stretched, seed]);
  const marks = useMemo(() => {
    const r = rng(seed * 7);
    const craters = Array.from({ length: st.craters }, () => {
      const a = r() * 6.283, d = Math.sqrt(r()) * R * 0.85;
      return { x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, r: 3 + Math.pow(r(), 2.2) * 16 };
    });
    const cracks = Array.from({ length: st.cracks }, () => {
      const x0 = cx + (r() - 0.5) * R * 1.8, y0 = cy + (r() - 0.5) * R * 1.8;
      return `M${x0},${y0} q${(r() - 0.5) * 120},${(r() - 0.5) * 60} ${(r() - 0.5) * 200},${(r() - 0.5) * 140}`;
    });
    const patches = Array.from({ length: st.patches }, () => ({ x: cx + (r() - 0.5) * R * 1.5, y: cy + (r() - 0.5) * R * 1.5, r: 10 + r() * 22 }));
    // pieces spread all around the orbit: bigger ones still near where the moon was, dust everywhere
    const shards = Array.from({ length: 16 }, (_, i) => {
      const a = (i / 16) * 6.283 + (r() - 0.5) * 0.3;
      const near = Math.cos(a) > 0.5;
      return { x: cx - 30 + Math.cos(a) * (R + 10) * 1.2, y: cy + Math.sin(a) * (R + 10) * 0.55, s: near ? 10 + r() * 14 : 3 + r() * 6, seed: 100 + i };
    });
    return { craters, cracks, patches, shards };
  }, [seed, st, cx, cy]);

  const id = `mp${useId().replace(/:/g, '')}`; // stable id: changing gradient ids confuses some browsers
  return (
    <svg viewBox={`0 0 ${S} ${S}`} className="w-full max-w-[320px]" role="img" aria-label={label}>
      <defs>
        <radialGradient id={`${id}-shade`} cx="32%" cy="30%" r="80%">
          <stop offset="0%" stopColor={st.light} />
          <stop offset="55%" stopColor={st.mid} />
          <stop offset="100%" stopColor={st.dark} />
        </radialGradient>
        <radialGradient id={`${id}-planet`} cx="65%" cy="30%" r="80%">
          <stop offset="0%" stopColor={pt.text} />
          <stop offset="55%" stopColor={pt.base} />
          <stop offset="100%" stopColor={pt.second} />
        </radialGradient>
        <clipPath id={`${id}-clip`}><path d={body} /></clipPath>
      </defs>
      <rect width={S} height={S} rx={16} fill="#05070d" />
      {[[30, 40], [280, 30], [250, 290], [60, 280], [150, 20], [300, 160], [20, 150]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 3 ? 0.8 : 1.2} fill="#fff" opacity={0.7} />
      ))}
      {/* the planet, at its true size in the moon's sky */}
      <circle cx={S * 0.16} cy={S * 0.8} r={planetPx} fill={`url(#${id}-planet)`} opacity={0.95} />
      {broken ? (
        <g>
          {/* ring of debris forming along the orbit */}
          <ellipse cx={cx - 30} cy={cy} rx={(R + 10) * 1.2} ry={(R + 10) * 0.55} fill="none" stroke={st.mid} strokeOpacity={0.35} strokeWidth={10} />
          {marks.shards.map((s) => (
            <path key={s.seed} d={outline(s.x, s.y, s.s, 1.2, 1, s.seed)} fill={`url(#${id}-shade)`} />
          ))}
        </g>
      ) : (
        <g>
          <path d={body} fill={`url(#${id}-shade)`} />
          <g clipPath={`url(#${id}-clip)`}>
            {marks.patches.map((p, i) => <circle key={`p${i}`} cx={p.x} cy={p.y} r={p.r} fill="#f4f8fb" opacity={0.35} />)}
            {marks.cracks.map((d, i) => <path key={`k${i}`} d={d} fill="none" stroke={comp === 'icy' ? '#a8704f' : '#5c6f80'} strokeOpacity={0.55} strokeWidth={1.6} />)}
            {marks.craters.map((c, i) => (
              <g key={`c${i}`}>
                <circle cx={c.x} cy={c.y} r={c.r} fill="#000" opacity={0.22} />
                <circle cx={c.x - c.r * 0.15} cy={c.y - c.r * 0.15} r={c.r * 0.8} fill="none" stroke="#fff" strokeOpacity={0.25} strokeWidth={1} />
              </g>
            ))}
            {/* night side */}
            <circle cx={cx + R * 0.9} cy={cy + R * 0.7} r={R * 1.3} fill="#000" opacity={0.35} />
          </g>
        </g>
      )}
    </svg>
  );
}
