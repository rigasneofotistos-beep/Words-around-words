import { Link, useParams } from 'react-router-dom';
import { moonById } from '../data';
import { useI18n } from '../i18n/I18nProvider';
import { FactValue } from '../components/data/FactValue';
import { NotFoundPage } from './NotFoundPage';
import type { Quantity } from '../data/types';

// Phase 1: minimal fact sheet, to check the data end to end. Full profile = Phase 2.
export function MoonPage() {
  const { moonId = '' } = useParams();
  const { t } = useI18n();
  const moon = moonById(moonId);
  if (!moon) return <NotFoundPage />;
  const planetName = t(`planets.${moon.planet}`);

  const row = (label: string, q: Quantity, scale?: number) => (
    <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 border-b border-space-700 py-2.5">
      <dt className="text-ink-muted">{label}</dt>
      <dd><FactValue q={q} scale={scale} /></dd>
    </div>
  );

  return (
    <>
      <Link to={`/planet/${moon.planet}`} className="text-sm text-accent hover:underline">← {t('moon.backTo', { planet: planetName })}</Link>
      <h1 className="mt-4 text-3xl font-bold">{t(`moons.${moon.id}`)}</h1>
      <p className="text-ink-muted">{t('moon.of', { planet: planetName })}</p>

      <h2 className="mt-6 text-lg font-semibold">{t('moon.facts')}</h2>
      <dl className="mt-2 max-w-xl">
        {row(t('fact.meanRadius'), moon.physical.meanRadius)}
        {row(t('fact.diameter'), moon.physical.meanRadius, 2)}
        {row(t('fact.density'), moon.physical.density)}
        {row(t('fact.surfaceGravity'), moon.physical.surfaceGravity)}
        {row(t('fact.period'), moon.orbit.period)}
        {row(t('fact.distance'), moon.orbit.semiMajorAxis)}
        <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 border-b border-space-700 py-2.5">
          <dt className="text-ink-muted">{t('fact.discovered')}</dt>
          <dd className="text-right">
            {moon.discovery.year != null ? (
              <>
                <span className="num">{moon.discovery.yearText}</span>
                <span className="block text-sm text-ink-muted">{moon.discovery.discoverer}</span>
              </>
            ) : moon.discovery.knownSinceAntiquity ? (
              <span>{t('fact.knownSinceAntiquity')}</span>
            ) : (
              <span className="text-ink-muted italic">{t('fact.unavailable')}</span>
            )}
          </dd>
        </div>
      </dl>
      <p className="mt-6 text-sm text-ink-muted">{t('moon.profileSoon')}</p>
    </>
  );
}
