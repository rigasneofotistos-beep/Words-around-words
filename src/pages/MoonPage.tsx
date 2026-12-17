import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { moonById } from '../data';
import { contentFor, imageById } from '../content';
import { useI18n } from '../i18n/I18nProvider';
import { FactValue } from '../components/data/FactValue';
import { SizeCompare } from '../components/moon/SizeCompare';
import { WeightCalculator } from '../components/moon/WeightCalculator';
import { ClaimsPanel, DidYouKnow, Hero, InteriorSchematic, Missions } from '../components/moon/ProfileSections';
import { markVisited } from '../lib/progress';
import { NotFoundPage } from './NotFoundPage';
import type { Quantity } from '../data/types';
import { themeVars } from '../lib/planetTheme';
import { GlossaryLink } from '../components/data/GlossaryLink';

export function MoonPage() {
  const { moonId = '' } = useParams();
  const { t, lang, level } = useI18n();
  const moon = moonById(moonId);

  useEffect(() => {
    if (moon) markVisited(moon.id);
  }, [moon]);

  if (!moon) return <NotFoundPage />;
  const content = contentFor(moon.id);
  const name = t(`moons.${moon.id}`);

  const row = (term: string, label: string, q: Quantity, scale?: number) => (
    <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 border-b border-white/10 py-2.5">
      <dt className="text-ink-muted"><GlossaryLink term={term}>{label}</GlossaryLink></dt>
      <dd className="text-right"><FactValue q={q} scale={scale} /></dd>
    </div>
  );

  return (
    <article style={themeVars(moon.planet)} className="mx-auto max-w-5xl">
      <Link to={`/planet/${moon.planet}`} className="text-sm text-ink-muted hover:text-ink">
        ← {t('moon.backTo', { planetTo: t(`planetsTo.${moon.planet}`) })}
      </Link>
      <header className="mt-6 text-center">
        <p className="eyebrow">{t('moon.of', { planetOf: t(`planetsOf.${moon.planet}`) })}</p>
        <h1 className="mt-1 text-4xl sm:text-5xl">{name}</h1>
      </header>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div>
          <Hero image={imageById(content?.image)} name={name} />
          {content && <p className="mt-4 text-lg leading-relaxed">{content.summary[lang][level]}</p>}
          {!content && <p className="mt-4 text-sm text-ink-muted">{t('moon.profileSoon')}</p>}
        </div>

        <section aria-labelledby="facts-h" className="panel">
          <h2 id="facts-h" className="panel-title">{t('moon.facts')}</h2>
          <dl className="mt-2">
            {row('diameter', t('fact.diameter'), moon.physical.meanRadius, 2)}
            {row('radius', t('fact.meanRadius'), moon.physical.meanRadius)}
            {row('density', t('fact.density'), moon.physical.density)}
            {row('gravity', t('fact.surfaceGravity'), moon.physical.surfaceGravity)}
            {row('period', t('fact.period'), moon.orbit.period)}
            {row('distance', t('fact.distance'), moon.orbit.semiMajorAxis)}
            <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-2.5">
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
                  <span className="italic text-ink-muted">{t('fact.unavailable')}</span>
                )}
              </dd>
            </div>
          </dl>
          <p className="mt-2 text-xs text-ink-muted">
            {t('moon.factsSource')}
            {level === 'scientist' && ` ${t('moon.factsScientistNote')}`}
          </p>
          {moon.physical.meanRadius.approximate && <p className="mt-1 text-xs text-ink-muted">{t('moon.approxRadius')}</p>}
        </section>
      </div>

      <SizeCompare moon={moon} />
      <WeightCalculator moon={moon} irregular={content?.tags.includes('irregular') ?? false} />
      {content && <ClaimsPanel content={content} />}
      {content?.interior && <InteriorSchematic interior={content.interior} of={t(`moonsOf.${moon.id}`)} />}
      {content && <DidYouKnow content={content} />}
      {content && <Missions content={content} />}
      <div className="mt-10 text-center">
        <Link to={`/quiz/moon/${moon.id}`} className="inline-flex min-h-11 items-center rounded-full px-6 font-medium text-space-950" style={{ background: 'var(--p-text)' }}>{t('quiz.takeMoon', { moon: t(`moons.${moon.id}`) })}</Link>
      </div>
    </article>
  );
}
