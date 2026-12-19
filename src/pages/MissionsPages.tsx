// Style "D · nature magazine": big photo inside a yellow frame, bold serif headline.
import { Link, useParams } from 'react-router-dom';
import { useI18n } from '../i18n/I18nProvider';
import { missionBySlug, missions, type MissionSummary } from '../lib/missions';
import { themeVars, PLANET_THEME } from '../lib/planetTheme';
import { NotFoundPage } from './NotFoundPage';

const photoUrl = (file: string) => `${import.meta.env.BASE_URL}${file}`;

function Cover({ m }: { m: MissionSummary }) {
  const { t } = useI18n();
  const photo = m.photos[0];
  return (
    <Link to={`/mission/${m.slug}`} className="mag-frame group block aspect-[4/5]">
      {photo ? (
        <img src={photoUrl(photo.file)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-80 transition-transform duration-500 group-hover:scale-105" />
      ) : (
        <span aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,#1d2026,#000_70%)]" />
      )}
      <span className="absolute inset-0 bg-[linear-gradient(0deg,#000_5%,transparent_60%)]" />
      <span className="absolute inset-x-5 bottom-5 block">
        <span className="mag-kicker block">{[m.agency, ...m.kinds.map((k) => t(`missions.kind.${k}`))].filter(Boolean).join(' · ')}</span>
        <span className="mag-title mt-2 block text-3xl">{m.name}</span>
        <span className="mt-1 block text-xs text-ink/80">{t('missionPage.moonsCount', { count: m.visits.length })}</span>
      </span>
    </Link>
  );
}

export function MissionsPage() {
  const { t } = useI18n();
  return (
    <>
      <header className="max-w-2xl pt-4">
        <p className="mag-kicker">{t('missionPage.issue')}</p>
        <h1 className="mag-title mt-3 text-5xl sm:text-7xl">{t('missions.title')}</h1>
        <p className="mt-5 text-lg font-light leading-relaxed text-ink/85">{t('missionPage.intro')}</p>
      </header>
      <ul className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {missions.map((m) => (
          <li key={m.slug}><Cover m={m} /></li>
        ))}
      </ul>
    </>
  );
}

/** Schematic: the planets whose moons the mission studied, outward from the Sun. Not to scale, not a trajectory. */
function RouteStrip({ m }: { m: MissionSummary }) {
  const { t } = useI18n();
  if (m.planets.length === 0) return null;
  const n = m.planets.length;
  return (
    <figure className="mt-4">
      <svg viewBox="0 0 600 90" className="w-full" role="img" aria-label={t('missionPage.routeAlt', { list: m.planets.map((p) => t(`planets.${p}`)).join(', ') })}>
        <circle cx="16" cy="45" r="9" fill="#ffd27a" />
        <text x="16" y="78" textAnchor="middle" fontSize="11" fill="#a8acb3">{t('missionPage.sun')}</text>
        <line x1="30" y1="45" x2="590" y2="45" stroke="var(--color-frame)" strokeWidth="1.5" strokeDasharray="2 5" />
        {m.planets.map((p, i) => {
          const x = n === 1 ? 330 : 120 + (i * 440) / (n - 1);
          return (
            <g key={p}>
              <circle cx={x} cy="45" r="11" fill={PLANET_THEME[p].base} />
              <text x={x} y="78" textAnchor="middle" fontSize="12" fill="#f3f2ef">{t(`planets.${p}`)}</text>
            </g>
          );
        })}
      </svg>
      <figcaption className="text-xs text-ink-muted">{t('missionPage.routeNote')}</figcaption>
    </figure>
  );
}

export function MissionPage() {
  const { slug = '' } = useParams();
  const { t, lang } = useI18n();
  const m = missionBySlug(slug);
  if (!m) return <NotFoundPage />;
  const cover = m.photos[0];
  const kicker = [m.agency, ...m.kinds.map((k) => t(`missions.kind.${k}`))].filter(Boolean).join(' · ');

  return (
    <article>
      <Link to="/missions" className="text-sm text-ink-muted hover:text-ink">← {t('missionPage.back')}</Link>
      <header className="mag-frame mt-5 min-h-[56vh]">
        {cover && <img src={photoUrl(cover.file.replace(/\.jpg$/, '-hd.jpg'))} alt={cover.alt[lang]} className="absolute inset-0 h-full w-full object-cover opacity-85" />}
        <div className="absolute inset-0 bg-[linear-gradient(0deg,#000_8%,rgb(0_0_0/0.4)_45%,transparent_75%)]" />
        <div className="absolute inset-x-6 bottom-8 max-w-2xl sm:inset-x-10">
          <p className="mag-kicker">{kicker}</p>
          <h1 className="mag-title mt-3 text-5xl sm:text-7xl">{m.name}</h1>
          <p className="mt-4 text-lg font-light text-ink/90">{t('missionPage.lede', { count: m.visits.length, planets: m.planets.map((p) => t(`planets.${p}`)).join(', ') })}</p>
        </div>
        {cover && <p className="absolute right-4 top-4 max-w-56 text-right text-[0.7rem] text-ink/80">{t(`moons.${cover.moon}`)} · {cover.credit}</p>}
      </header>

      <section aria-labelledby="route-h" className="panel mt-8" style={{ '--sec': 'var(--color-frame)' } as React.CSSProperties}>
        <h2 id="route-h" className="panel-title">{t('missionPage.routeTitle')}</h2>
        <RouteStrip m={m} />
      </section>

      <section aria-labelledby="visits-h" className="panel mt-6" style={{ '--sec': 'var(--color-frame)' } as React.CSSProperties}>
        <h2 id="visits-h" className="panel-title">{t('missionPage.visitsTitle')}</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {m.visits.map((v) => (
            <li key={v.moonId} style={themeVars(v.planet)}>
              <Link to={`/moon/${v.moonId}`} className="block h-full border-l-2 py-1 pl-3 hover:bg-white/5" style={{ borderColor: 'var(--p-base)' }}>
                <span className="font-serif text-lg">{t(`moons.${v.moonId}`)}</span>
                <span className="block text-xs text-ink-muted">
                  {t(`planets.${v.planet}`)} · {t(`missions.kind.${v.entry.kind}`)}
                  {v.entry.years && <span className="num"> · {v.entry.years}</span>}
                </span>
                {v.entry.note && <span className="mt-1 block text-sm text-ink/85">{v.entry.note[lang]}</span>}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {m.photos.length > 0 && (
        <section aria-labelledby="photos-h" className="mt-10">
          <p className="mag-kicker">{t('missionPage.photosKicker')}</p>
          <h2 id="photos-h" className="mag-title mt-2 text-3xl">{t('missionPage.photosTitle', { name: m.name })}</h2>
          <ul className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {m.photos.map((p) => (
              <li key={p.id}>
                <Link to={`/moon/${p.moon}`} className="mag-frame block aspect-square">
                  <img src={photoUrl(p.file)} alt={p.alt[lang]} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                </Link>
                <p className="mt-2 text-sm">{t(`moons.${p.moon}`)}</p>
                <p className="text-[0.7rem] text-ink-muted">{p.credit} · <a href={p.pageUrl} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">{p.id}</a></p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-10 border-t border-white/10 pt-4 text-xs text-ink-muted">
        <p>{t('missionPage.soon')}</p>
        <p className="mt-2">{t('missionPage.sources')}</p>
        <ul className="mt-1 space-y-0.5">
          {m.sources.map((s) => (
            <li key={s}><a href={s} target="_blank" rel="noopener noreferrer" className="break-all text-accent hover:underline">{s}</a></li>
          ))}
        </ul>
      </section>
    </article>
  );
}
