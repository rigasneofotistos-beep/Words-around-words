import { Link, useParams } from 'react-router-dom';
import { moonsOf, planetById } from '../data';
import { useI18n } from '../i18n/I18nProvider';
import { PlanetDisc } from '../components/planet/PlanetDisc';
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

      <header className="mt-6 flex flex-col items-center text-center">
        <PlanetDisc id={planet.id} size={150} />
        <p className="eyebrow mt-5">{t('planetFacts.eyebrow')}</p>
        <h1 className="mt-1 text-4xl sm:text-5xl" style={{ color: 'var(--p-text)' }}>{t(`planets.${planet.id}`)}</h1>
        <p className="mt-2 text-lg">{total > 0 ? t('planet.knownMoons', { count: total }) : t('planet.noMoons')}</p>
        <p className="mt-1 max-w-2xl text-xs text-ink-muted">{t('planet.countSource', { date: formatDate(planet.moonCount.asOf, locale) })}</p>
      </header>

      <section aria-labelledby="pf" className="panel mt-10">
        <h2 id="pf" className="panel-title">{t('planetFacts.title')}</h2>
        <dl className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {facts.map((f) => (
            <div key={f.term} className="rounded-lg bg-black/20 p-3">
              <dt className="text-xs text-ink-muted"><GlossaryLink term={f.term}>{f.label}</GlossaryLink></dt>
              <dd className="mt-1 text-lg">{f.node}</dd>
              {f.note && <dd className="text-xs text-ink-muted">{f.note}</dd>}
            </div>
          ))}
        </dl>
        <p className="mt-3 text-xs text-ink-muted">{t('planetFacts.source')}</p>
      </section>

      {total === 0 && (
        <section aria-labelledby="nm" className="panel mt-6">
          <h2 id="nm" className="panel-title">{t('planetFacts.noMoonsTitle')}</h2>
          <p className="mt-3 max-w-3xl leading-relaxed"><ClaimTag kind="hypothesis" /> {t(`planet.noMoonsWhy.${planet.id}`)}</p>
        </section>
      )}

      {list.length > 0 && (
        <section aria-labelledby="mh" className="panel mt-6">
          <h2 id="mh" className="panel-title">{t('planet.moonsHere')}</h2>
          <p className="mt-1 text-sm text-ink-muted">{list.length < total ? t('planet.selection', { shown: list.length }) : t('planet.selectionAll')}</p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((m) => (
              <li key={m.id}>
                <Link to={`/moon/${m.id}`} className="block h-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 transition-colors hover:border-[var(--p-base)]">
                  <span className="font-serif text-lg">{t(`moons.${m.id}`)}</span>
                  <span className="mt-2 grid grid-cols-2 gap-2 text-xs text-ink-muted">
                    <span>{t('fact.diameter')}<span className="block text-sm text-ink"><FactValue q={m.physical.meanRadius} scale={2} /></span></span>
                    <span>{t('fact.period')}<span className="block text-sm text-ink"><FactValue q={m.orbit.period} /></span></span>
                  </span>
                </Link>
              </li>
            ))}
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
