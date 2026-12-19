import { Link } from 'react-router-dom';
import { planets } from '../data';
import type { Planet } from '../data/types';
import { useI18n } from '../i18n/I18nProvider';
import { PlanetDisc } from '../components/planet/PlanetDisc';
import { formatDate } from '../lib/format';
import { themeVars } from '../lib/planetTheme';
import { Icon } from '../components/ui/Icon';
import { MoonCluster } from '../components/home/MoonCluster';

function PlanetCard({ p }: { p: Planet }) {
  const { t, locale } = useI18n();
  const name = t(`planets.${p.id}`);
  const n = p.moonCount.value ?? 0;
  const hasMoons = n > 0;
  return (
    <li style={themeVars(p.id)}>
      <Link
        to={`/planet/${p.id}`}
        aria-label={hasMoons ? `${name}: ${t('planet.knownMoons', { count: n })}` : `${name}: ${t('planet.noMoons')}`}
        className="exhibit group h-full"
      >
        <span className="object">
          <PlanetDisc id={p.id} size={112} />
        </span>
        <span className="plaque">
          <span className="plaque-name block">{name}</span>
          <span className="plaque-meta block">{hasMoons ? t('planet.knownMoons', { count: n }) : t('planet.noMoons')}</span>
          {hasMoons && <span className="mt-1 block text-[0.68rem] text-ink-muted">{t('planet.asOf', { date: formatDate(p.moonCount.asOf, locale) })}</span>}
        </span>
        <span className="mt-2 inline-flex items-center gap-1 text-xs text-ink-muted opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
          {hasMoons ? t('home.open') : t('home.explorePlanet')} <Icon name="arrowRight" size={14} />
        </span>
      </Link>
    </li>
  );
}

export function HomePage() {
  const { t, tl } = useI18n();
  return (
    <>
      <section className="grid items-center gap-10 pb-6 pt-4 lg:min-h-[70vh] lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:pt-8">
        <div className="max-w-xl" data-reveal>
          <p className="eyebrow">{t('app.tagline')}</p>
          <h1 className="display mt-5 text-5xl sm:text-7xl">{t('home.title')}</h1>
          <p className="mt-6 max-w-lg text-lg font-light leading-relaxed text-ink/85">{tl('home.intro')}</p>
        </div>
        <MoonCluster />
      </section>
      <ol aria-label={t('home.planetList')} className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {planets.map((p) => (
          <PlanetCard key={p.id} p={p} />
        ))}
      </ol>
      <p className="mt-6 text-center text-xs text-ink-muted">{t('home.notToScale')}</p>
    </>
  );
}
