import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Moon, Planet } from '../../data/types';
import { useI18n } from '../../i18n/I18nProvider';
import { PLANET_THEME } from '../../lib/planetTheme';
import { Icon } from '../ui/Icon';

/** fit = squeezed distances, symbolic sizes; dist = true distances; size = true sizes (planet and moons to one scale),
 *  squeezed distances; both = true distances and true sizes. */
type Scale = 'fit' | 'dist' | 'size' | 'both';
const SCALES: Scale[] = ['fit', 'dist', 'size', 'both'];

const SIZE = 600; // SVG viewBox is SIZE x SIZE, planet at the centre
const R_MAX = SIZE / 2 - 24;
const SPEEDS = [1, 10, 100, 1000]; // simulated days per real second

/** Solve Kepler's equation M = E - e sin E for E (Newton's method). */
function eccentricAnomaly(M: number, e: number): number {
  let E = e < 0.8 ? M : Math.PI;
  for (let i = 0; i < 12; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  return E;
}

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Top-down 2D view of a planet's moons. Orbits are ellipses with the planet at one focus
 * (JPL semi-major axis + eccentricity). Inclination is not drawn; retrograde moons
 * (inclination > 90°) move clockwise. Starting positions are illustrative, not today's.
 */
export function OrbitView({ planet, moons }: { planet: Planet; moons: Moon[] }) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [scale, setScale] = useState<Scale>('fit');
  const [playing, setPlaying] = useState(() => !prefersReducedMotion());
  const [speed, setSpeed] = useState(10);
  const [days, setDays] = useState(0);
  const last = useRef<number | null>(null);

  const usable = useMemo(() => moons.filter((m) => m.orbit.semiMajorAxis.value != null && m.orbit.period.value != null), [moons]);
  const Rp = planet.meanRadius.value ?? 1;
  const aMax = Math.max(...usable.map((m) => (m.orbit.semiMajorAxis.value ?? 0) * (1 + (m.orbit.eccentricity.value ?? 0))));

  const trueDist = scale === 'dist' || scale === 'both';
  // Planet radius in px: symbolic (fit), large so moons are visible (size), or to the distance scale.
  const planetR = scale === 'fit' ? 18 : scale === 'size' ? 54 : (Rp / aMax) * R_MAX;
  // Map a distance from the planet centre (km) to SVG radius.
  const rOf = useMemo(() => {
    if (trueDist) return (km: number) => (km / aMax) * R_MAX;
    const hi = Math.log10(aMax / Rp);
    return (km: number) => planetR + (Math.log10(Math.max(km / Rp, 1)) / hi) * (R_MAX - planetR);
  }, [trueDist, aMax, Rp, planetR]);
  // Moon dot radius: symbolic, or true size on the same scale as the planet.
  const kmPx = scale === 'size' ? planetR / Rp : scale === 'both' ? R_MAX / aMax : 0;
  const theme = PLANET_THEME[planet.id];

  useEffect(() => {
    if (!playing) {
      last.current = null;
      return;
    }
    let raf = 0;
    const tick = (now: number) => {
      if (last.current != null) setDays((d) => d + ((now - last.current!) / 1000) * speed);
      last.current = now;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed]);

  const c = SIZE / 2;
  const tooSmall = planetR < 2;

  return (
    <section aria-labelledby="orbit-title">
      <h2 id="orbit-title" className="panel-title">{t('orbit.title')}</h2>
      <p className="mt-1 max-w-2xl text-sm text-ink-muted">{t('orbit.intro')}</p>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          aria-pressed={playing}
          className="min-h-11 rounded-lg border border-space-600 bg-space-800 px-4 text-sm hover:border-accent"
        >
          <span className="inline-flex items-center gap-2"><Icon name={playing ? 'pause' : 'play'} size={16} />{playing ? t('orbit.pause') : t('orbit.play')}</span>
        </button>
        <label className="flex items-center gap-2 text-sm">
          {t('orbit.speed')}
          <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="min-h-11 rounded-lg border border-space-600 bg-space-900 px-2">
            {SPEEDS.map((s) => (
              <option key={s} value={s}>{t('orbit.speedOpt', { count: s })}</option>
            ))}
          </select>
        </label>
        <div role="radiogroup" aria-label={t('orbit.scale')} className="flex flex-wrap rounded-lg border border-space-600 p-0.5 text-sm">
          {SCALES.map((s) => (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={scale === s}
              onClick={() => setScale(s)}
              className={`min-h-10 rounded-md px-3 ${scale === s ? 'bg-space-600 text-ink' : 'text-ink-muted'}`}
            >
              {t(`orbit.scale_${s}`)}
            </button>
          ))}
        </div>
        <span className="num text-sm text-ink-muted" aria-live="off">{t('orbit.elapsed', { days: Math.floor(days) })}</span>
        <button type="button" onClick={() => setDays(0)} disabled={days === 0} className="min-h-11 rounded-lg border border-space-600 px-3 text-sm hover:border-accent disabled:opacity-40">
          <span className="inline-flex items-center gap-1.5"><Icon name="retro" size={15} />{t('orbit.reset')}</span>
        </button>
      </div>

      <figure className="mt-3">
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="w-full max-w-[600px] rounded-xl border border-space-700 bg-space-950" role="img" aria-label={t('orbit.alt', { count: usable.length })}>
          {usable.map((m) => {
            const a = m.orbit.semiMajorAxis.value!;
            const e = m.orbit.eccentricity.value ?? 0;
            // Ellipse with the planet at a focus: centre offset by a*e (scaled separately for log).
            const rPeri = rOf(a * (1 - e));
            const rApo = rOf(a * (1 + e));
            const rx = (rPeri + rApo) / 2;
            const ry = trueDist ? rx * Math.sqrt(1 - e * e) : Math.sqrt(rPeri * rApo);
            const cx = c - (rApo - rPeri) / 2;
            return <ellipse key={`o-${m.id}`} cx={cx} cy={c} rx={rx} ry={ry} fill="none" stroke={theme.base} strokeOpacity={0.35} strokeWidth={1} />;
          })}
          <defs>
            <radialGradient id="orbit-planet" cx="35%" cy="32%" r="75%">
              <stop offset="0%" stopColor={theme.text} />
              <stop offset="60%" stopColor={theme.base} />
              <stop offset="100%" stopColor={theme.second} />
            </radialGradient>
          </defs>
          <circle cx={c} cy={c} r={Math.max(planetR, 0.8)} fill="url(#orbit-planet)" />
          <text x={c} y={c + Math.max(planetR, tooSmall ? 6 : 0) + 22} textAnchor="middle" className="text-[18px] font-semibold" fill={theme.text}>{t(`planets.${planet.id}`)}</text>
          {tooSmall && <circle cx={c} cy={c} r={6} fill="none" stroke="currentColor" strokeDasharray="2 2" className="text-amber" />}
          {usable.map((m, i) => {
            const a = m.orbit.semiMajorAxis.value!;
            const e = m.orbit.eccentricity.value ?? 0;
            const P = m.orbit.period.value!;
            const retro = (m.orbit.inclination.value ?? 0) > 90;
            const phase0 = (i * 2.399) % (2 * Math.PI); // golden-angle spread, illustrative only
            const M = ((2 * Math.PI * days) / P + phase0) % (2 * Math.PI);
            const E = eccentricAnomaly(M, e);
            const nu = 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(E / 2), Math.sqrt(1 - e) * Math.cos(E / 2));
            const r = a * (1 - e * Math.cos(E));
            const rr = rOf(r);
            const ang = retro ? -nu : nu;
            const x = c + rr * Math.cos(ang);
            const y = c - rr * Math.sin(ang);
            const name = t(`moons.${m.id}`);
            return (
              <g
                key={m.id}
                tabIndex={0}
                role="link"
                aria-label={name}
                onClick={() => navigate(`/moon/${m.id}`)}
                onKeyDown={(ev) => (ev.key === 'Enter' || ev.key === ' ') && navigate(`/moon/${m.id}`)}
                className="cursor-pointer focus:outline-none [&:focus>circle]:stroke-accent"
              >
                <circle cx={x} cy={y} r={16} fill="transparent" stroke="transparent" strokeWidth={2} />
                {kmPx > 0 ? (
                  <>
                    <circle cx={x} cy={y} r={Math.max((m.physical.meanRadius.value ?? 0) * kmPx, 0.6)} className="fill-ink" />
                    {(m.physical.meanRadius.value ?? 0) * kmPx < 3 && <circle cx={x} cy={y} r={6} fill="none" stroke="currentColor" strokeOpacity={0.5} className="text-ink" />}
                  </>
                ) : (
                  <circle cx={x} cy={y} r={6} className="fill-ink" />
                )}
                {(!trueDist || rOf(a) >= 40) && <text x={x > SIZE - 130 ? x - 9 : x + 9} y={y - 8} textAnchor={x > SIZE - 130 ? "end" : "start"} className="fill-ink text-[20px]">{name}{retro ? ' ↻' : ''}</text>}
              </g>
            );
          })}
        </svg>
        <figcaption className="mt-2 max-w-2xl text-xs text-ink-muted">
          {t(`orbit.caption_${scale}`)} {t('orbit.captionCommon')}
        </figcaption>
      </figure>
    </section>
  );
}
