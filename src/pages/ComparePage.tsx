import { Link, useSearchParams } from 'react-router-dom';
import { moonById, moons, planetById } from '../data';
import type { Moon, Quantity } from '../data/types';
import { useI18n } from '../i18n/I18nProvider';
import { FactValue } from '../components/data/FactValue';

const SLOTS = ['a', 'b', 'c'] as const;
const DEFAULTS: Record<(typeof SLOTS)[number], string> = { a: 'moon', b: 'titan', c: '' };

type Row = { key: string; get: (m: Moon) => Quantity; scale?: number };
const ROWS: Row[] = [
  { key: 'fact.diameter', get: (m) => m.physical.meanRadius, scale: 2 },
  { key: 'fact.density', get: (m) => m.physical.density },
  { key: 'fact.surfaceGravity', get: (m) => m.physical.surfaceGravity },
  { key: 'fact.period', get: (m) => m.orbit.period },
  { key: 'fact.distance', get: (m) => m.orbit.semiMajorAxis },
];

/** Compare up to three moons side by side. Selection lives in the URL, so a comparison can be shared. */
export function ComparePage() {
  const { t } = useI18n();
  const [params, setParams] = useSearchParams();
  const ids = SLOTS.map((s) => params.get(s) ?? DEFAULTS[s]);
  const chosen = ids.map((id) => (id ? moonById(id) : undefined));
  const picked = chosen.filter((m): m is Moon => !!m);
  const rMax = Math.max(...picked.map((m) => m.physical.meanRadius.value ?? 0), 1);
  const sorted = [...moons].sort((x, y) => t(`moons.${x.id}`).localeCompare(t(`moons.${y.id}`)));

  const set = (slot: string, id: string) => {
    const next = new URLSearchParams(params);
    SLOTS.forEach((s, i) => next.set(s, ids[i]));
    next.set(slot, id);
    setParams(next, { replace: true });
  };

  return (
    <>
      <h1 className="text-3xl font-bold">{t('compare.title')}</h1>
      <p className="mt-2 max-w-2xl text-ink-muted">{t('compare.intro')}</p>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {SLOTS.map((slot, i) => (
          <label key={slot} className="flex flex-col gap-1 text-sm">
            {t('compare.slot', { n: i + 1 })}
            <select value={ids[i]} onChange={(e) => set(slot, e.target.value)} className="min-h-11 rounded-lg border border-space-600 bg-space-900 px-2">
              {i === 2 && <option value="">{t('compare.none')}</option>}
              {sorted.map((m) => (
                <option key={m.id} value={m.id}>{t(`moons.${m.id}`)} ({t(`planets.${m.planet}`)})</option>
              ))}
            </select>
          </label>
        ))}
      </div>

      <h2 className="mt-8 text-xl font-semibold">{t('compare.sizeTitle')}</h2>
      <figure className="mt-3">
        <svg viewBox="0 0 600 220" className="w-full max-w-[600px] rounded-xl border border-space-700 bg-space-950" role="img" aria-label={t('compare.sizeAlt')}>
          {picked.map((m, i) => {
            const r = ((m.physical.meanRadius.value ?? 0) / rMax) * 90;
            const cx = (600 / (picked.length + 1)) * (i + 1);
            return (
              <g key={m.id}>
                <circle cx={cx} cy={105} r={Math.max(r, 0.8)} className="fill-ink/80" />
                {r < 3 && <circle cx={cx} cy={105} r={6} fill="none" stroke="currentColor" strokeDasharray="2 2" className="text-amber" />}
                <text x={cx} y={212} textAnchor="middle" className="fill-ink text-[14px]">{t(`moons.${m.id}`)}</text>
              </g>
            );
          })}
        </svg>
        <figcaption className="mt-2 text-xs text-ink-muted">{t('compare.sizeCaption')}</figcaption>
      </figure>

      <div className="mt-8 overflow-x-auto">
        <table className="w-full min-w-[480px] text-sm">
          <caption className="sr-only">{t('compare.tableCaption')}</caption>
          <thead>
            <tr className="border-b border-space-700 text-left">
              <th scope="col" className="py-2 pr-3 font-medium text-ink-muted">{t('compare.property')}</th>
              {picked.map((m) => (
                <th key={m.id} scope="col" className="py-2 pr-3">
                  <Link to={`/moon/${m.id}`} className="text-accent hover:underline">{t(`moons.${m.id}`)}</Link>
                  <span className="block text-xs font-normal text-ink-muted">{t(`planets.${planetById(m.planet)?.id ?? m.planet}`)}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row.key} className="border-b border-space-800">
                <th scope="row" className="py-2 pr-3 text-left font-normal text-ink-muted">{t(row.key)}</th>
                {picked.map((m) => (
                  <td key={m.id} className="py-2 pr-3"><FactValue q={row.get(m)} scale={row.scale} /></td>
                ))}
              </tr>
            ))}
            <tr>
              <th scope="row" className="py-2 pr-3 text-left font-normal text-ink-muted">{t('compare.direction')}</th>
              {picked.map((m) => (
                <td key={m.id} className="py-2 pr-3">
                  {m.orbit.inclination.value == null ? <span className="italic text-ink-muted">{t('fact.unavailable')}</span> : t(m.orbit.inclination.value > 90 ? 'compare.retrograde' : 'compare.prograde')}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-ink-muted">{t('moon.factsSource')}</p>
    </>
  );
}
