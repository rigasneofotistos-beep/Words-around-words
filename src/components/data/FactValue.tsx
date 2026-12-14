import type { Quantity } from '../../data/types';
import { useI18n } from '../../i18n/I18nProvider';
import { numberFormatOptions } from '../../lib/format';

type Props = {
  q: Quantity;
  /** Optional transform, e.g. radius -> diameter. Applied to value and sigma. */
  scale?: number;
};

/**
 * Shows a measured value with its unit. Unknown values show "Data unavailable",
 * never 0. Scientist level also shows the 1σ uncertainty.
 */
export function FactValue({ q, scale = 1 }: Props) {
  const { t, tMaybe, locale, level } = useI18n();
  if (q.value == null) {
    return <span className="text-ink-muted italic">{t('fact.unavailable')}</span>;
  }
  const value = q.value * scale;
  const sigma = q.sigma != null ? q.sigma * scale : null;
  const nf = new Intl.NumberFormat(locale, numberFormatOptions(value, sigma, level));
  const unit = q.unit ? tMaybe(`units.${q.unit}`) ?? q.unit : '';
  return (
    <span className="num">
      {q.approximate && <span title={t('fact.approx')}>≈ </span>}
      {nf.format(value)}
      {level === 'scientist' && sigma != null && (
        <span className="text-ink-muted" title={t('fact.uncertainty', { sigma: nf.format(sigma) })}>
          {' '}± {nf.format(sigma)}
        </span>
      )}
      {unit && <span className="text-ink-muted"> {unit}</span>}
      {q.derived && level === 'scientist' && (
        <span className="ml-1 text-xs text-ink-muted" title={q.note}>
          *
        </span>
      )}
    </span>
  );
}
