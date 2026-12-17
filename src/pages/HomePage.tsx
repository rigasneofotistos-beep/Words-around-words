import { Link } from 'react-router-dom';
import { planets } from '../data';
import type { Planet } from '../data/types';
import { useI18n } from '../i18n/I18nProvider';
import { PlanetDisc } from '../components/planet/PlanetDisc';
import { formatDate } from '../lib/format';
import { themeVars } from '../lib/planetTheme';
import { Icon } from '../components/ui/Icon';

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
        className={`group flex h-full flex-col items-center rounded-2xl border px-4 pb-5 pt-6 text-center transition-colors ${
          hasMoons
            ? 'border-white/10 bg-[color-mix(in_oklab,var(--p-tint)_80%,transparent)] hover:border-[var(--p-base)]'
            : 'border-dashed border-white/15 bg-white/[0.03] hover:border-[var(--p-base)]'
        }`}
      >
        <span className="transition-transform duration-300 group-hover:scale-105">
          <PlanetDisc id={p.id} size={104} />
        </span>
        <h2 className="mt-4 text-xl" style={{ color: 'var(--p-text)' }}>{name}</h2>
        {hasMoons ? (
          <>
            <p className="mt-1 text-sm text-ink">{t('planet.knownMoons', { count: n })}</p>
            <p className="mt-0.5 text-xs text-ink-muted">{t('planet.asOf', { date: formatDate(p.moonCount.asOf, locale) })}</p>
          </>
        ) : (
          <>
            <p className="mt-1 text-sm text-ink-muted">{t('planet.noMoons')}</p>
            <p className="mt-0.5 text-xs text-ink-muted">{t('home.explorePlanet')}</p>
          </>
        )}
        <span className="mt-3 inline-flex items-center gap-1 text-xs text-ink-muted opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
          {t('home.open')} <Icon name="arrowRight" size={14} />
        </span>
      </Link>
    </li>
  );
}

export function HomePage() {
  const { t, tl } = useI18n();
  return (
    <>
      <section className="mx-auto max-w-3xl pt-4 text-center sm:pt-10">
        <p className="eyebrow">{t('app.tagline')}</p>
        <h1 className="mt-3 text-4xl sm:text-5xl">{t('home.title')}</h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-ink-muted">{tl('home.intro')}</p>
      </section>
      <ol aria-label={t('home.planetList')} className="mt-12 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
        {planets.map((p) => (
          <PlanetCard key={p.id} p={p} />
        ))}
      </ol>
      <p className="mt-8 text-center text-xs text-ink-muted">{t('home.notToScale')}</p>
    </>
  );
}
