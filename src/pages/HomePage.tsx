import { Link } from 'react-router-dom';
import { planets } from '../data';
import type { Planet } from '../data/types';
import { useI18n } from '../i18n/I18nProvider';
import { PlanetDisc } from '../components/planet/PlanetDisc';
import { formatDate } from '../lib/format';
import { ClaimTag } from '../components/data/ClaimTag';

function MoonCount({ p }: { p: Planet }) {
  const { t, locale } = useI18n();
  const n = p.moonCount.value;
  if (n == null) return <span className="text-ink-muted italic">{t('fact.unavailable')}</span>;
  return (
    <span>
      <span className="text-ink">{t('planet.knownMoons', { count: n })}</span>
      <span className="block text-xs text-ink-muted">{t('planet.asOf', { date: formatDate(p.moonCount.asOf, locale) })}</span>
    </span>
  );
}

function PlanetCard({ p }: { p: Planet }) {
  const { t } = useI18n();
  const name = t(`planets.${p.id}`);
  const hasMoons = (p.moonCount.value ?? 0) > 0;
  const inner = (
    <>
      <PlanetDisc id={p.id} size={76} />
      <div className="min-w-0 flex-1">
        <h2 className="text-lg font-semibold">{name}</h2>
        {hasMoons ? (
          <MoonCount p={p} />
        ) : (
          <>
            <p className="text-ink-muted">{t('planet.noMoons')}</p>
            <p className="mt-2 text-sm text-ink-muted">
              <ClaimTag kind="hypothesis" /> {t(`planet.noMoonsWhy.${p.id}`)}
            </p>
          </>
        )}
      </div>
    </>
  );
  const base = 'flex h-full items-start gap-4 rounded-xl border border-space-700 bg-space-900 p-4';
  return (
    <li>
      {hasMoons ? (
        <Link to={`/planet/${p.id}`} className={`${base} transition-colors hover:border-accent hover:bg-space-800`} aria-label={`${name}: ${t('planet.knownMoons', { count: p.moonCount.value! })}`}>
          {inner}
        </Link>
      ) : (
        <div className={base}>{inner}</div>
      )}
    </li>
  );
}

export function HomePage() {
  const { t, tl } = useI18n();
  return (
    <>
      <p className="text-sm uppercase tracking-widest text-accent">{t('app.tagline')}</p>
      <h1 className="mt-1 text-3xl font-bold sm:text-4xl">{t('home.title')}</h1>
      <p className="mt-3 max-w-2xl text-ink-muted">{tl('home.intro')}</p>
      <ol aria-label={t('home.planetList')} className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {planets.map((p) => (
          <PlanetCard key={p.id} p={p} />
        ))}
      </ol>
      <p className="mt-6 text-xs text-ink-muted">{t('home.notToScale')}</p>
    </>
  );
}
