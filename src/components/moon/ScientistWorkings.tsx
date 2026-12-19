import type { Moon } from '../../data/types';
import { constants, planetById } from '../../data';
import { useI18n } from '../../i18n/I18nProvider';

/**
 * Scientist level: how values follow from the measured ones (JPL GM, radius, orbit), worked out step by step.
 * Explorer level: a short invitation to switch. Every number here is computed from data in src/data; nothing is typed in.
 */
export function ScientistWorkings({ moon }: { moon: Moon }) {
  const { t, level, setLevel, locale } = useI18n();
  const sec = { '--sec': '#b8c7ff' } as React.CSSProperties;

  if (level !== 'scientist') {
    return (
      <section className="panel mt-8 flex flex-wrap items-center justify-between gap-4" style={sec}>
        <p className="max-w-2xl text-sm text-ink/85">{t('workings.teaser')}</p>
        <button type="button" className="btn-ghost" onClick={() => setLevel('scientist')}>{t('workings.switch')}</button>
      </section>
    );
  }

  const n = (v: number, d = 3) => new Intl.NumberFormat(locale, { maximumSignificantDigits: d }).format(v);
  const e = (v: number, d = 3) => {
    const p = Math.floor(Math.log10(Math.abs(v)));
    return `${n(v / 10 ** p, d)} × 10${String(p).replace(/-/, '⁻').replace(/\d/g, (c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c])}`;
  };
  const G = constants.G.value!;
  const GM = moon.physical.gm.value; // km^3/s^2
  const R = moon.physical.meanRadius.value; // km
  const a = moon.orbit.semiMajorAxis.value; // km
  const Tjpl = moon.orbit.period.value; // days
  const GMp = planetById(moon.planet)?.gm.value ?? null;

  const rows: { title: string; formula: string; work: string; note?: string }[] = [];
  if (GM != null && R != null) {
    const g = (GM * 1e9) / (R * 1e3) ** 2;
    rows.push({ title: t('workings.gravity'), formula: 'g = GM / R²', work: `g = ${e(GM * 1e9)} m³/s² ÷ (${e(R * 1e3)} m)² = ${n(g)} m/s²` });
    const M = (GM * 1e9) / G;
    rows.push({ title: t('workings.mass'), formula: 'M = GM / G', work: `M = ${e(GM * 1e9)} ÷ ${e(G, 5)} = ${e(M)} kg` });
    const rho = M / ((4 / 3) * Math.PI * (R * 1e3) ** 3) / 1000;
    rows.push({ title: t('workings.density'), formula: 'ρ = M / (4/3 · π · R³)', work: `ρ = ${e(M)} kg ÷ ${e((4 / 3) * Math.PI * (R * 1e3) ** 3)} m³ = ${n(rho)} g/cm³`, note: t('workings.densityNote') });
    const v = Math.sqrt((2 * GM * 1e9) / (R * 1e3));
    rows.push({ title: t('workings.escape'), formula: 'v = √(2GM / R)', work: `v = √(2 × ${e(GM * 1e9)} ÷ ${e(R * 1e3)}) = ${n(v / 1000)} km/s`, note: t('workings.escapeNote') });
  }
  if (a != null && GMp != null) {
    const mu = (GMp + (GM ?? 0)) * 1e9;
    const T = (2 * Math.PI * Math.sqrt((a * 1e3) ** 3 / mu)) / 86400;
    const diff = Tjpl != null ? ((T - Tjpl) / Tjpl) * 100 : null;
    rows.push({
      title: t('workings.kepler'),
      formula: 'T = 2π · √(a³ / G(Mₚ + M))',
      work: `T = 2π · √((${e(a * 1e3)} m)³ ÷ ${e(mu)} m³/s²) = ${n(T, 4)} ${t('workings.days')}`,
      note: diff != null ? t('workings.keplerNote', { jpl: n(Tjpl!, 4), diff: n(Math.abs(diff), 2) }) : undefined,
    });
  }
  if (rows.length === 0) return null;

  return (
    <section aria-labelledby="work-h" className="panel mt-8" style={sec}>
      <h2 id="work-h" className="panel-title">{t('workings.title')}</h2>
      <p className="mt-1 max-w-3xl text-sm text-ink-muted">{t('workings.intro')}</p>
      <ol className="mt-5 grid gap-4 lg:grid-cols-2">
        {rows.map((r) => (
          <li key={r.title} className="border-l border-white/15 pl-4">
            <p className="text-[0.68rem] uppercase tracking-[0.2em] text-ink-muted">{r.title}</p>
            <p className="num mt-1 text-lg text-ink">{r.formula}</p>
            <p className="num mt-1 break-words text-sm text-ink/85">{r.work}</p>
            {r.note && <p className="mt-1 text-xs text-ink-muted">{r.note}</p>}
          </li>
        ))}
      </ol>
      <p className="mt-4 text-xs text-ink-muted">{t('workings.sources')}</p>
    </section>
  );
}
