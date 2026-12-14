import type { PlanetId } from '../../data/types';

// Purely illustrative colours (NOT data). Real imagery comes in a later phase.
const STYLE: Record<PlanetId, { a: string; b: string; ring?: boolean }> = {
  mercury: { a: '#b9b2a8', b: '#6e6862' },
  venus: { a: '#ecd9a8', b: '#a8885a' },
  earth: { a: '#7fb8e8', b: '#2f5f8f' },
  mars: { a: '#e0906a', b: '#8c4428' },
  jupiter: { a: '#e6caa0', b: '#a0704a' },
  saturn: { a: '#eedcae', b: '#b0925e', ring: true },
  uranus: { a: '#b8ecec', b: '#5fa8b4' },
  neptune: { a: '#7fa4ef', b: '#2f4ea0' },
};

export function PlanetDisc({ id, size = 72 }: { id: PlanetId; size?: number }) {
  const s = STYLE[id];
  const gid = `g-${id}`;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={gid} cx="35%" cy="35%" r="70%">
          <stop offset="0%" stopColor={s.a} />
          <stop offset="100%" stopColor={s.b} />
        </radialGradient>
      </defs>
      {s.ring && (
        <clipPath id={`${gid}-front`}>
          <rect x="0" y="50" width="100" height="50" />
        </clipPath>
      )}
      {s.ring && <ellipse cx="50" cy="50" rx="48" ry="12" fill="none" stroke={s.a} strokeOpacity="0.45" strokeWidth="5" transform="rotate(-18 50 50)" />}
      <circle cx="50" cy="50" r="30" fill={`url(#${gid})`} />
      {s.ring && (
        <g transform="rotate(-18 50 50)">
          <ellipse cx="50" cy="50" rx="48" ry="12" fill="none" stroke={s.a} strokeOpacity="0.9" strokeWidth="5" clipPath={`url(#${gid}-front)`} />
        </g>
      )}
    </svg>
  );
}
