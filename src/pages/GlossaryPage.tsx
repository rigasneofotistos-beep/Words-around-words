import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useI18n } from '../i18n/I18nProvider';

/** Terms grouped by topic. Text lives in i18n under glossary.t.<key>.{name,def}. */
const GLOSSARY: Record<string, string[]> = {
  measure: ['diameter', 'radius', 'mass', 'gm', 'density', 'gravity', 'uncertainty'],
  orbit: ['period', 'distance', 'eccentricity', 'inclination', 'retrograde', 'rotation', 'year', 'tidalLocking', 'resonance', 'coOrbital', 'irregular', 'roche', 'hill'],
  inside: ['differentiation', 'core', 'mantle', 'crust', 'ocean', 'tidalHeating', 'magneticField', 'aurora', 'atmosphere', 'exosphere', 'plume', 'cryovolcanism', 'regolith', 'rubblePile', 'albedo', 'crater', 'kuiperBelt'],
  know: ['observed', 'inferred', 'hypothesis', 'colour', 'flyby', 'orbiter', 'lander'],
};

export function GlossaryPage() {
  const { t } = useI18n();
  const { hash } = useLocation();
  // HashRouter: the anchor is inside the route ("#/glossary#density"), so scroll to it ourselves.
  useEffect(() => {
    const id = window.location.hash.split('#')[2];
    if (id) document.getElementById(id)?.scrollIntoView({ block: 'center' });
  }, [hash]);

  return (
    <div className="mx-auto max-w-4xl">
      <header className="text-center">
        <p className="eyebrow">{t('glossary.eyebrow')}</p>
        <h1 className="mt-2 text-4xl">{t('glossary.title')}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-ink-muted">{t('glossary.intro')}</p>
      </header>
      <nav aria-label={t('glossary.sections')} className="mt-8 flex flex-wrap justify-center gap-2 text-sm">
        {Object.keys(GLOSSARY).map((g) => (
          <a key={g} href={`#/glossary#g-${g}`} onClick={(e) => { e.preventDefault(); document.getElementById(`g-${g}`)?.scrollIntoView(); }} className="rounded-full border border-white/15 px-3 py-1.5 text-ink-muted hover:text-ink">
            {t(`glossary.group.${g}`)}
          </a>
        ))}
      </nav>
      {Object.entries(GLOSSARY).map(([g, terms]) => (
        <section key={g} id={`g-${g}`} aria-labelledby={`h-${g}`} className="panel mt-8 scroll-mt-24">
          <h2 id={`h-${g}`} className="panel-title">{t(`glossary.group.${g}`)}</h2>
          <dl className="mt-4 divide-y divide-white/10">
            {terms.map((k) => (
              <div key={k} id={k} className="scroll-mt-28 py-4 target:bg-white/5 sm:grid sm:grid-cols-[14rem_1fr] sm:gap-6">
                <dt className="font-serif text-lg text-starlight">{t(`glossary.t.${k}.name`)}</dt>
                <dd className="mt-1 leading-relaxed sm:mt-0">{t(`glossary.t.${k}.def`)}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}
