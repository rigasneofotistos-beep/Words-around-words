import type { PlanetId } from '../../data/types';
import { PLANET_THEME } from '../../lib/planetTheme';
import planetImages from '../../content/planetImages.json';

type PlanetImage = { planet: PlanetId; file: string; credit: string; pageUrl: string };
const IMAGES = planetImages as PlanetImage[];
const planetImage = (id: PlanetId) => IMAGES.find((i) => i.planet === id);

/** A planet icon: the real spacecraft image when we have one, otherwise a drawn disc in the planet's colours. */
export function PlanetDisc({ id, size = 72 }: { id: PlanetId; size?: number }) {
  const img = planetImage(id);
  if (img) {
    return (
      <img
        src={`${import.meta.env.BASE_URL}${img.file}`}
        alt=""
        width={size}
        height={size}
        loading="lazy"
        className={`shrink-0 object-contain ${id === 'saturn' ? 'mix-blend-screen' : '[mask-image:radial-gradient(circle_closest-side,#000_95%,transparent_100%)]'}`}
        style={{ width: size, height: size }}
      />
    );
  }
  const s = PLANET_THEME[id];
  const gid = `g-${id}`;
  const ring = id === 'saturn';
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" focusable="false" className="shrink-0">
      <defs>
        <radialGradient id={gid} cx="35%" cy="32%" r="75%">
          <stop offset="0%" stopColor={s.text} />
          <stop offset="55%" stopColor={s.base} />
          <stop offset="100%" stopColor={s.second} />
        </radialGradient>
        <clipPath id={`${gid}-front`}><rect x="0" y="50" width="100" height="50" /></clipPath>
      </defs>
      {ring && <ellipse cx="50" cy="50" rx="48" ry="12" fill="none" stroke={s.second} strokeOpacity="0.6" strokeWidth="5" transform="rotate(-18 50 50)" />}
      <circle cx="50" cy="50" r={ring ? 30 : 44} fill={`url(#${gid})`} />
      {ring && (
        <g transform="rotate(-18 50 50)">
          <ellipse cx="50" cy="50" rx="48" ry="12" fill="none" stroke={s.text} strokeOpacity="0.85" strokeWidth="5" clipPath={`url(#${gid}-front)`} />
        </g>
      )}
    </svg>
  );
}
