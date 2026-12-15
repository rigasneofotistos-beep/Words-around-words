import { Link, useParams } from 'react-router-dom';
import { moonsOf, planetById } from '../data';
import { useI18n } from '../i18n/I18nProvider';
import { PlanetDisc } from '../components/planet/PlanetDisc';
import { FactValue } from '../components/data/FactValue';
import { formatDate } from '../lib/format';
import { NotFoundPage } from './NotFoundPage';
import { OrbitView } from '../components/planet/OrbitView';

export function PlanetPage() {
  const { planetId = '' } = useParams();
  const { t, locale } = useI18n();
  const planet = planetById(planetId);
  if (!planet) return <NotFoundPage />;
  const list = [...moonsOf(planet.id)].sort((a, b) => (a.orbit.semiMajorAxis.value ?? Infinity) - (b.orbit.semiMajorAxis.value ?? Infinity));
  const total = planet.moonCount.value;

  return (
    <>
      <Link to="/" className="text-sm text-accent hover:underline">← {t('planet.back')}</Link>
      <div className="mt-4 flex items-center gap-4">
        <PlanetDisc id={planet.id} size={88} />
        <div>
          <h1 className="text-3xl font-bold">{t(`planets.${planet.id}`)}</h1>
          {total != null && (
            <p className="text-lg">{t('planet.knownMoons', { count: total })}</p>
          )}
        </div>
      </div>
      <p className="mt-3 max-w-2xl text-xs text-ink-muted">
        {t('planet.countSource', { date: formatDate(planet.moonCount.asOf, locale) })}
      </p>

      <h2 className="mt-8 text-xl font-semibold">{t('planet.moonsHere')}</h2>
      <p className="mt-1 text-sm text-ink-muted">
        {total != null && list.length < total ? t('planet.selection', { shown: list.length }) : t('planet.selectionAll')}
      </p>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {list.map((m) => (
          <li key={m.id}>
            <Link to={`/moon/${m.id}`} className="flex items-baseline justify-between gap-3 rounded-lg border border-space-700 bg-space-900 px-4 py-3 hover:border-accent">
              <span className="font-medium">{t(`moons.${m.id}`)}</span>
              <span className="text-sm text-ink-muted">
                {t('fact.meanRadius')}: <FactValue q={m.physical.meanRadius} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {list.length > 0 && <OrbitView planet={planet} moons={list} />}
    </>
  );
}
