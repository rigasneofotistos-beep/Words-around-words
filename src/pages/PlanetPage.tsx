import { Link, useParams } from 'react-router-dom';
import { moonsOf, planetById } from '../data';
import { useI18n } from '../i18n/I18nProvider';
import { contentFor, imageById } from '../content';
import { FactValue } from '../components/data/FactValue';
import { ClaimTag } from '../components/data/ClaimTag';
import { formatDate } from '../lib/format';
import { themeVars } from '../lib/planetTheme';
import { NotFoundPage } from './NotFoundPage';
import { OrbitView } from '../components/planet/OrbitView';
import { GlossaryLink } from '../components/data/GlossaryLink';

export function PlanetPage() {
  const { planetId = '' } = useParams();
  const { t, locale } = useI18n();
  const planet = planetById(planetId);
  if (!planet) return <NotFoundPage />;
  const list = [...moonsOf(planet.id)].sort((a, b) => (a.orbit.semiMajorAxis.value ?? Infinity) - (b.orbit.semiMajorAxis.value ?? Infinity));
  const total = planet.moonCount.value ?? 0;

  const facts = [
    { term: 'diameter', label: t('fact.diameter'), node: <FactValue q={planet.meanRadius} scale={2} /> },
    { term: 'mass', label: t('planetFacts.mass'), node: <FactValue q={planet.mass} />, note: t('planetFacts.massUnit') },
    { term: 'rotation', label: t('planetFacts.rotation'), node: <FactValue q={planet.rotationPeriod} /> },
    { term: 'year', label: t('planetFacts.year'), node: <FactValue q={planet.orbitalPeriod} /> },
  ];

  return (
    <div style={themeVars(planet.id)}>
      <Link to="/" className="text-sm text-ink-muted hover:text-ink">← {t('planet.back')}</Link>

      <header className="flex min-h-[44vh] max-w-xl flex-col justify-center pb-4 pt-6 sm:min-h-[52vh]">
        <p className="eyebrow">{t('planetFacts.eyebrow')}</p>
        <h1 className="display mt-3 text-6xl sm:text-8xl">{t(`planets.${planet.id}`)}</h1>
        <p className="mt-5 text-xl font-light">{total > 0 ? t('planet.knownMoons', { count: total }) : t('planet.noMoons')}</p>
        <p className="mt-2 max-w-md text-xs text-ink-muted">{t('planet.countSource', { date: formatDate(planet.moonCount.asOf, locale) })}</p>
      </header>

      <section aria-labelledby="pf" className="mt-6 max-w-3xl">
        <h2 id="pf" className="sr-only">{t('planetFacts.title')}</h2>
        <dl className="grid grid-cols-2 border-t lg:grid-cols-4" style={{ borderColor: 'color-mix(in oklab, var(--p-text) 55%, transparent)' }}>
          {facts.map((f) => (
            <div key={f.term} className="py-4 pr-4">
              <dt className="text-[0.68rem] uppercase tracking-[0.22em] text-ink-muted"><GlossaryLink term={f.term}>{f.label}</GlossaryLink></dt>
              <dd className="mt-2 text-2xl font-extralight">{f.node}</dd>
              {f.note && <dd className="text-xs text-ink-muted">{f.note}</dd>}
            </div>
          ))}
        </dl>
        <p className="mt-1 text-xs text-ink-muted">{t('planetFacts.source')}</p>
      </section>

      {total === 0 && (
        <section aria-labelledby="nm" className="panel mt-6">
          <h2 id="nm" className="panel-title">{t('planetFacts.noMoonsTitle')}</h2>
          <p className="mt-3 max-w-3xl leading-relaxed"><ClaimTag kind="hypothesis" /> {t(`planet.noMoonsWhy.${planet.id}`)}</p>
        </section>
      )}

      {list.length > 0 && (
        <section aria-labelledby="mh" className="panel mt-10">
          <h2 id="mh" className="panel-title">{t('planet.moonsHere')}</h2>
          <p className="mt-1 text-sm text-ink-muted">{list.length < total ? t('planet.selection', { shown: list.length }) : t('planet.selectionAll')}</p>
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {list.map((m) => {
              const img = imageById(contentFor(m.id)?.image);
              return (
                <li key={m.id}>
                  <Link to={`/moon/${m.id}`} className="exhibit h-full">
                    {img ? (
                      <img src={`${import.meta.env.BASE_URL}${img.file}`} alt="" loading="lazy" className="object aspect-square w-24 rounded-full object-cover sm:w-28" />
                    ) : (
                      <span className="object grid aspect-square w-24 place-items-center rounded-full border border-dashed border-white/20 text-[0.65rem] text-ink-muted sm:w-28">{t('planet.noImage')}</span>
                    )}
                    <span className="plaque">
                      <span className="plaque-name block">{t(`moons.${m.id}`)}</span>
                      <span className="mt-1 grid grid-cols-2 gap-1 text-left text-[0.7rem] text-ink-muted">
                        <span>{t('fact.diameter')}<span className="block text-xs text-ink"><FactValue q={m.physical.meanRadius} scale={2} /></span></span>
                        <span>{t('fact.period')}<span className="block text-xs text-ink"><FactValue q={m.orbit.period} /></span></span>
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {list.length > 0 && (
        <section className="panel mt-6">
          <OrbitView planet={planet} moons={list} />
        </section>
      )}
    </div>
  );
}
