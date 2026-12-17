import { useId, useState } from 'react';
import type { Moon } from '../../data/types';
import { constants } from '../../data';
import { useI18n } from '../../i18n/I18nProvider';
import { load, save } from '../../lib/storage';
import { capitalize } from '../../lib/format';

/**
 * Mass stays the same everywhere; weight (the pull of gravity, in newtons) changes.
 * W = m · g. A bathroom scale measures the push (weight) but is calibrated for
 * Earth, so on another world it would show m · g_moon / g_earth "kilograms".
 */
export function WeightCalculator({ moon, irregular }: { moon: Moon; irregular: boolean }) {
  const { t, tl, fmt } = useI18n();
  const id = useId();
  const [mass, setMass] = useState<string>(() => String(load<number>('mass', 40)));
  const g = moon.physical.surfaceGravity.value;
  const g0 = constants.standardGravity.value!;
  const on = t(`moonsOn.${moon.id}`);
  const of = t(`moonsOf.${moon.id}`);

  const m = Number(mass.replace(',', '.'));
  const valid = mass.trim() !== '' && Number.isFinite(m) && m > 0 && m <= 1000;

  return (
    <section aria-labelledby={`${id}-h`} className="panel mt-8" style={{ '--sec': '#e8a27a' } as React.CSSProperties}>
      <h2 id={`${id}-h`} className="panel-title">{t('weight.title', { on })}</h2>
      <div className="mt-4 rounded-xl border border-space-700 bg-space-900 p-4">
        <label htmlFor={`${id}-m`} className="block text-sm text-ink-muted">{t('weight.inputLabel')}</label>
        <div className="mt-1 flex items-center gap-2">
          <input
            id={`${id}-m`}
            type="text"
            inputMode="decimal"
            value={mass}
            onChange={(e) => {
              setMass(e.target.value);
              const v = Number(e.target.value.replace(',', '.'));
              if (Number.isFinite(v) && v > 0 && v <= 1000) save('mass', v);
            }}
            aria-invalid={!valid}
            aria-describedby={`${id}-help`}
            className="num w-28 rounded-lg border border-space-600 bg-space-950 px-3 py-2 text-lg"
          />
          <span className="text-ink-muted">kg</span>
        </div>
        <p id={`${id}-help`} className="mt-1 text-xs text-ink-muted">{valid ? t('weight.help') : t('weight.invalid')}</p>

        {g == null ? (
          <p className="mt-4 italic text-ink-muted">{capitalize(t('weight.noGravity', { of }))}</p>
        ) : (
          valid && (
            <dl className="mt-4 grid gap-3 sm:grid-cols-3" aria-live="polite">
              <div className="rounded-lg bg-space-800 p-3">
                <dt className="text-xs text-ink-muted">{t('weight.massLabel')}</dt>
                <dd className="num text-xl">{fmt(m, 1)} kg</dd>
                <dd className="text-xs text-ink-muted">{t('weight.massSame')}</dd>
              </div>
              <div className="rounded-lg bg-space-800 p-3">
                <dt className="text-xs text-ink-muted">{t('weight.weightEarth')}</dt>
                <dd className="num text-xl">{fmt(m * g0, 0)} N</dd>
              </div>
              <div className="rounded-lg bg-space-800 p-3">
                <dt className="text-xs text-ink-muted">{t('weight.weightHere', { on })}</dt>
                <dd className="num text-xl text-accent">{fmt(m * g, m * g < 10 ? 2 : 0)} N</dd>
                <dd className="text-xs text-ink-muted">{t('weight.scaleShows', { kg: fmt((m * g) / g0, (m * g) / g0 < 1 ? 2 : 1) })}</dd>
              </div>
            </dl>
          )
        )}
        {g != null && valid && (
          <p className="mt-3 text-sm">{t('weight.ratio', { pct: fmt((g / g0) * 100, g / g0 < 0.1 ? 2 : 0) })}</p>
        )}
      </div>
      <div className="mt-4 max-w-2xl space-y-2 text-sm text-ink-muted">
        <p>{tl('weight.explain')}</p>
        {irregular && <p>{t('weight.irregular')}</p>}
      </div>
    </section>
  );
}
