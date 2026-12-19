import { useId, useMemo } from 'react';
import type { PlanetId } from '../../data/types';
import type { BuildResult, Composition } from '../../lib/moonBuilder';
import { ROUND_RADIUS_KM, previewInfo } from '../../lib/moonPreview';
import { PALETTES, type MoonLook } from '../../lib/moonLook';
import planetImages from '../../content/planetImages.json';

/**
 * Artist's impression of the built moon, seen from space with its planet behind it.
 * Rules that follow the numbers (not decoration):
 *  - SHAPE: small bodies are lumpy; above roughly 200 km (icy) to 300 km (rocky) radius their own gravity pulls them round
 *    ("potato radius", Lineweaver & Norman 2010; approximate; pending a two-source check, see docs/FINAL_CHECKLIST.md).
 *  - ROCHE: inside the rigid Roche limit the moon is drawn broken, with a ring forming; between the rigid and fluid limits, stretched.
 *  - PLANET: the real spacecraft photo, drawn at its true angular size as seen from the moon (full Moon from Earth = 9 px).
 *    Saturn is drawn (pale bands) because its photo shows tilted rings crossing the globe; from its moons, which orbit
 *    close to the ring plane, the rings look nearly edge-on, so they are drawn as a thin line.
 *  - LIGHT: the Sun is to the upper left for both bodies.
 * Colours and surface features are the student's choices (MoonLook) and are illustrative only.
 */
type PlanetImage = { planet: PlanetId; file: string };
const IMAGES = planetImages as PlanetImage[];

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

const CRACK = { rust: '#9a4f2f', dark: '#2b2622', blue: '#5d86a8' };
const HAZE = { orange: '#e39a45', blue: '#8fb8e6' };

export function MoonPreview({ radiusKm, comp, res, planet, planetRadiusKm, distanceKm, look, label, svgId }: {
  radiusKm: number; comp: Composition; res: BuildResult; planet: PlanetId; planetRadiusKm: number; distanceKm: number;
  look: MoonLook; label: string; svgId?: string;
}) {
  const W = 640, H = 400;
  const pal = PALETTES[look.palette];
  const T = ROUND_RADIUS_KM[comp];
  const lump = radiusKm >= T ? 0.04 : Math.min(1, 0.3 + 0.9 * (1 - radiusKm / T));
  const broken = res.roche === 'inside';
  const stretched = res.roche === 'maybe';
  const R = 118;
  const cx = W * 0.64, cy = H * 0.5;
  const info = previewInfo(radiusKm, comp, planetRadiusKm, distanceKm);
  const planetPx = Math.min(900, Math.max(2, info.skyRatio * 9));
  const pcx = W * 0.2, pcy = H * 0.74;
  const img = IMAGES.find((i) => i.planet === planet);
  const isSaturn = planet === 'saturn';
  const planetSrc = img ? `${import.meta.env.BASE_URL}${img.file.replace(/\.webp$/, '-hd.jpg')}` : null;
  // In the Saturn photo the globe is ~0.44 of the half-width (rings fill the frame); scale so the globe has radius planetPx.
  const imgHalf = planetPx * 1.04;

  const body = useMemo(() => outline(cx, cy, R, lump, stretched ? 1.18 : 1, 11), [cx, cy, lump, stretched]);
  const f = useMemo(() => {
    const r = rng(look.seed * 7919 + 1);
    const inDisc = (k = 0.85) => {
      const a = r() * 6.283, d = Math.sqrt(r()) * R * k;
      return { x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d };
    };
    const stars = Array.from({ length: 70 }, () => ({ x: r() * W, y: r() * H, r: r() < 0.85 ? 0.6 : 1.2, o: 0.3 + r() * 0.6 }));
    const craters = Array.from({ length: [0, 9, 22, 45][look.craters] }, () => ({ ...inDisc(), r: 2.5 + Math.pow(r(), 2.4) * 17 }));
    const rays = look.rays ? Array.from({ length: 3 }, () => ({ ...inDisc(0.7), r: 4 + r() * 5, n: 10 + Math.floor(r() * 6), len: 35 + r() * 45, rot: r() * 6.283 })) : [];
    const cracks = Array.from({ length: [0, 4, 9, 18][look.cracks] }, () => {
      const a = inDisc(1);
      return `M${a.x.toFixed(1)},${a.y.toFixed(1)} q${((r() - 0.5) * 140).toFixed(1)},${((r() - 0.5) * 70).toFixed(1)} ${((r() - 0.5) * 240).toFixed(1)},${((r() - 0.5) * 160).toFixed(1)}`;
    });
    const maria = Array.from({ length: [0, 2, 4, 7][look.maria] }, (_, i) => ({ ...inDisc(0.7), s: 18 + r() * 30, seed: 300 + i + look.seed }));
    const bands = look.bands ? Array.from({ length: 5 }, () => ({ y: cy + (r() - 0.5) * R * 1.6, w: 6 + r() * 14, tilt: (r() - 0.5) * 50, bend: (r() - 0.5) * 60 })) : [];
    const volcanoes = Array.from({ length: [0, 3, 7, 13][look.volcanoes] }, () => ({ ...inDisc(0.8), r: 2 + r() * 4, halo: 8 + r() * 14, warm: r() < 0.5 }));
    const shards = Array.from({ length: 18 }, (_, i) => {
      const a = (i / 18) * 6.283 + (r() - 0.5) * 0.3;
      const near = Math.cos(a) > 0.5;
      return { x: cx - 30 + Math.cos(a) * (R + 10) * 1.25, y: cy + Math.sin(a) * (R + 10) * 0.5, s: near ? 10 + r() * 14 : 3 + r() * 6, seed: 100 + i };
    });
    return { stars, craters, rays, cracks, maria, bands, volcanoes, shards };
  }, [look.seed, look.craters, look.rays, look.cracks, look.maria, look.bands, look.volcanoes, cx, cy]);

  const id = `mp${useId().replace(/:/g, '')}`; // stable ids (changing gradient ids confuses some browsers)
  const hazeOpacity = [0, 0.18, 0.5, 0.82][look.haze];
  const plumeColor = look.volcanoes > 0 ? '#f3dc8a' : '#e8f3ff';

  return (
    <svg id={svgId} viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={label}>
      <defs>
        <radialGradient id={`${id}-shade`} cx="30%" cy="28%" r="85%">
          <stop offset="0%" stopColor={pal.light} />
          <stop offset="55%" stopColor={pal.mid} />
          <stop offset="100%" stopColor={pal.dark} />
        </radialGradient>
        <radialGradient id={`${id}-night`} cx="26%" cy="24%" r="100%">
          <stop offset="42%" stopColor="#000" stopOpacity="0" />
          <stop offset="80%" stopColor="#000" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.95" />
        </radialGradient>
        <linearGradient id={`${id}-pnight`} x1="0.15" y1="0.1" x2="0.9" y2="0.95">
          <stop offset="0.45" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.88" />
        </linearGradient>
        <radialGradient id={`${id}-haze`} cx="50%" cy="50%" r="50%">
          <stop offset="86%" stopColor={HAZE[look.hazeColor]} stopOpacity="0" />
          <stop offset="93%" stopColor={HAZE[look.hazeColor]} stopOpacity={Math.min(0.9, hazeOpacity + 0.25)} />
          <stop offset="100%" stopColor={HAZE[look.hazeColor]} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-plume`} cx="50%" cy="100%" r="100%">
          <stop offset="0%" stopColor={plumeColor} stopOpacity="0.75" />
          <stop offset="100%" stopColor={plumeColor} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-sat`} x1="0" y1="0" x2="0" y2="1">
          {[['0', '#c9b98a'], ['0.18', '#e6d6a6'], ['0.3', '#d4bf8a'], ['0.42', '#efe1b5'], ['0.55', '#d9c28d'], ['0.68', '#e9d9aa'], ['0.82', '#c8b282'], ['1', '#a99872']].map(([o, c]) => <stop key={o} offset={o} stopColor={c} />)}
        </linearGradient>
        <filter id={`${id}-plumeblur`}><feGaussianBlur stdDeviation="7" /></filter>
        <filter id={`${id}-soft`}><feGaussianBlur stdDeviation="3" /></filter>
        <clipPath id={`${id}-clip`}><path d={body} /></clipPath>
        <clipPath id={`${id}-pclip`}><circle cx={pcx} cy={pcy} r={planetPx} /></clipPath>
      </defs>
      <rect width={W} height={H} rx={14} fill="#000" />
      {f.stars.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity={s.o} />)}

      {/* the planet: real photo at true angular size, with its night side */}
      {planetPx < 4 || !planetSrc ? (
        <circle cx={pcx} cy={pcy} r={planetPx} fill="#e8dcc0" />
      ) : isSaturn ? (
        <g>
          <g clipPath={`url(#${id}-pclip)`}>
            <rect x={pcx - planetPx} y={pcy - planetPx} width={planetPx * 2} height={planetPx * 2} fill={`url(#${id}-sat)`} />
            <circle cx={pcx} cy={pcy} r={planetPx} fill={`url(#${id}-pnight)`} />
          </g>
          <ellipse cx={pcx} cy={pcy} rx={planetPx * 2.27} ry={Math.max(0.8, planetPx * 0.03)} fill="#d9c9a0" opacity={0.85} />
          <rect x={pcx - planetPx} y={pcy + planetPx * 0.03} width={planetPx * 2} height={Math.max(1, planetPx * 0.06)} fill="#000" opacity={0.4} clipPath={`url(#${id}-pclip)`} />
        </g>
      ) : (
        <g>
          <g clipPath={`url(#${id}-pclip)`}>
            <image href={planetSrc} x={pcx - imgHalf} y={pcy - imgHalf} width={imgHalf * 2} height={imgHalf * 2} preserveAspectRatio="xMidYMid slice" />
            <circle cx={pcx} cy={pcy} r={planetPx} fill={`url(#${id}-pnight)`} />
          </g>
        </g>
      )}

      {broken ? (
        <g>
          <ellipse cx={cx - 30} cy={cy} rx={(R + 10) * 1.25} ry={(R + 10) * 0.5} fill="none" stroke={pal.mid} strokeOpacity={0.35} strokeWidth={10} />
          {f.shards.map((s) => <path key={s.seed} d={outline(s.x, s.y, s.s, 1.2, 1, s.seed)} fill={`url(#${id}-shade)`} />)}
        </g>
      ) : (
        <g>
          {look.plumes && (
            <path d={`M${cx - 30},${cy + R * 0.9} L${cx - 75},${cy + R * 1.6} L${cx + 20},${cy + R * 1.6} L${cx - 8},${cy + R * 0.9} Z`} fill={`url(#${id}-plume)`} opacity={0.6} filter={`url(#${id}-plumeblur)`} />
          )}
          <path d={body} fill={`url(#${id}-shade)`} />
          <g clipPath={`url(#${id}-clip)`}>
            {look.twoTone && <ellipse cx={cx - R * 0.55} cy={cy} rx={R * 0.85} ry={R * 1.2} fill={PALETTES.carbon.dark} opacity={0.75} filter={`url(#${id}-soft)`} />}
            {f.maria.map((m) => <path key={m.seed} d={outline(m.x, m.y, m.s, 0.9, 1.3, m.seed)} fill={pal.dark} opacity={0.4} filter={`url(#${id}-soft)`} />)}
            {f.bands.map((b, i) => (
              <path key={`b${i}`} d={`M${cx - R * 1.2},${b.y} q${R * 1.2},${b.bend} ${R * 2.4},${b.tilt}`} fill="none" stroke={pal.light} strokeOpacity={0.4} strokeWidth={b.w} />
            ))}
            {f.cracks.map((d, i) => <path key={`k${i}`} d={d} fill="none" stroke={CRACK[look.crackColor]} strokeOpacity={0.7} strokeWidth={1.7} />)}
            {f.volcanoes.map((v, i) => (
              <g key={`v${i}`}>
                <circle cx={v.x} cy={v.y} r={v.halo} fill={v.warm ? '#e07a2e' : '#f0dc7a'} opacity={0.35} filter={`url(#${id}-soft)`} />
                <circle cx={v.x} cy={v.y} r={v.r} fill="#1a120c" />
              </g>
            ))}
            {f.craters.map((c, i) => (
              <g key={`c${i}`}>
                <circle cx={c.x} cy={c.y} r={c.r} fill="#000" opacity={0.25} />
                <circle cx={c.x - c.r * 0.15} cy={c.y - c.r * 0.15} r={c.r * 0.8} fill="none" stroke="#fff" strokeOpacity={0.28} strokeWidth={1} />
              </g>
            ))}
            {f.rays.map((ry, i) => (
              <g key={`r${i}`} opacity={0.55}>
                {Array.from({ length: ry.n }, (_, k) => {
                  const a = ry.rot + (k / ry.n) * 6.283;
                  return <line key={k} x1={ry.x} y1={ry.y} x2={ry.x + Math.cos(a) * ry.len} y2={ry.y + Math.sin(a) * ry.len} stroke="#fff" strokeWidth={1.4} strokeOpacity={0.6} />;
                })}
                <circle cx={ry.x} cy={ry.y} r={ry.r} fill="#fff" />
              </g>
            ))}
            {look.caps >= 1 && <ellipse cx={cx} cy={cy - R * 0.98} rx={R * 0.75} ry={R * 0.32} fill="#fff" opacity={0.75} filter={`url(#${id}-soft)`} />}
            {look.caps >= 2 && <ellipse cx={cx} cy={cy + R * 0.98} rx={R * 0.7} ry={R * 0.3} fill="#fff" opacity={0.7} filter={`url(#${id}-soft)`} />}
            {look.haze > 0 && <rect x={cx - R * 1.4} y={cy - R * 1.4} width={R * 2.8} height={R * 2.8} fill={HAZE[look.hazeColor]} opacity={hazeOpacity} />}
            <rect x={cx - R * 1.4} y={cy - R * 1.4} width={R * 2.8} height={R * 2.8} fill={`url(#${id}-night)`} />
          </g>
          {look.haze > 0 && <circle cx={cx} cy={cy} r={R * 1.16} fill={`url(#${id}-haze)`} />}
        </g>
      )}
    </svg>
  );
}
