// Style "D · nature magazine": big photo inside a yellow frame, bold serif headline.
import { Link, useParams } from 'react-router-dom';
import { useI18n } from '../i18n/I18nProvider';
import { missionBySlug, missions, visible, type MissionSummary } from '../lib/missions';
import { themeVars, PLANET_THEME } from '../lib/planetTheme';
import { contentFor } from '../content';
import type { MissionContent, Review } from '../content/types';
import type { PlanetId } from '../data/types';
import { ClaimTag } from '../components/data/ClaimTag';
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
        <span className="mag-kicker block">{(m.content
            ? [m.content.events.find((e) => e.kind === 'launch')?.date.slice(0, 4), m.content.agency.en]
            : [m.agency, ...m.kinds.map((k) => t(`missions.kind.${k}`))]
          ).filter(Boolean).join(' · ')}</span>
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

/** Formats "YYYY" / "YYYY-MM" / "YYYY-MM-DD" (UTC) at the precision the sources agree on. */
function fmtDate(d: string, lang: string) {
  const [y, mo, da] = d.split('-').map(Number);
  const loc = lang === 'el' ? 'el-GR' : 'en-GB';
  if (!mo) return String(y);
  const date = new Date(Date.UTC(y, mo - 1, da ?? 1));
  const opts: Intl.DateTimeFormatOptions = da ? { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' } : { month: 'long', year: 'numeric', timeZone: 'UTC' };
  return new Intl.DateTimeFormat(loc, opts).format(date);
}

const host = (u: string) => {
  try {
    return new URL(u).hostname.replace(/^www\./, '');
  } catch {
    return u;
  }
};

const bodyColour = (b: string) => (b in PLANET_THEME ? PLANET_THEME[b as PlanetId].base : b === 'pluto' ? '#b9a48f' : '#8a8f98');

/** Shown only in development, so the owner can see what still needs a second source. */
function Draft({ review }: { review: Review }) {
  const { t } = useI18n();
  if (!import.meta.env.DEV || review !== 'proposed') return null;
  return <span className="ml-2 rounded bg-amber/20 px-1.5 py-px text-[0.65rem] font-semibold text-amber">{t('missionPage.oneSource')}</span>;
}

function Sources({ c, keys }: { c: MissionContent; keys: string[] }) {
  const { t } = useI18n();
  return (
    <span className="text-[0.7rem] text-ink-muted">
      {t('missionPage.sourcesShort')}:{' '}
      {keys.map((k, i) => {
        const h = host(c.src[k]);
        // Two pages on the same site: add the last part of the path so they can be told apart.
        const dup = keys.filter((o) => host(c.src[o]) === h).length > 1;
        const label = dup ? `${h}/…/${c.src[k].replace(/\/$/, '').split('/').pop()}` : h;
        return (
          <span key={k}>
            {i > 0 && ' · '}
            <a href={c.src[k]} target="_blank" rel="noopener noreferrer" className="break-all text-accent hover:underline">{label}</a>
          </span>
        );
      })}
    </span>
  );
}

function AtAGlance({ c }: { c: MissionContent }) {
  const { t, lang } = useI18n();
  const launch = c.events.find((e) => e.kind === 'launch' && visible(e.review));
  const end = c.events.find((e) => e.kind === 'end' && visible(e.review));
  const rows: [string, React.ReactNode][] = [[t('missionPage.agency'), c.agency[lang]]];
  if (launch) rows.push([t('missionPage.launched'), <span key="l" className="num">{fmtDate(launch.date, lang)}</span>]);
  if (end) rows.push([t('missionPage.ended'), <span key="e" className="num">{fmtDate(end.date, lang)}</span>]);
  if (visible(c.status.review)) rows.push([t('missionPage.status'), <>{t(`missionPage.statusValue.${c.status.value}`)}<Draft review={c.status.review} /></>]);
  return (
    <section aria-labelledby="glance-h" className="panel mt-8" style={{ '--sec': 'var(--color-frame)' } as React.CSSProperties}>
      <h2 id="glance-h" className="panel-title">{t('missionPage.glanceTitle')}</h2>
      <dl className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
        {rows.map(([k, v]) => (
          <div key={k} className="border-l-2 border-frame pl-3">
            <dt className="mag-kicker text-[0.65rem]">{k}</dt>
            <dd className="mt-1 font-serif text-xl">{v}</dd>
          </div>
        ))}
      </dl>
      {visible(c.status.review) && c.status.note && <p className="mt-4 text-sm text-ink/85">{c.status.note[lang]} <Sources c={c} keys={c.status.src} /></p>}
      {visible(c.aims.review) && (
        <div className="mt-6">
          <h3 className="mag-kicker">{t('missionPage.aimsTitle')}</h3>
          <p className="mt-2 max-w-3xl text-lg font-light leading-relaxed">{c.aims.text[lang]}<Draft review={c.aims.review} /></p>
          <Sources c={c} keys={c.aims.src} />
        </div>
      )}
    </section>
  );
}

type Stop = { body: string; date: string; planned: boolean };

/** The places visited, in order. Equal spacing: not to scale and not the path through space. */
function RouteStrip({ c }: { c: MissionContent }) {
  const { t, lang } = useI18n();
  const stops: Stop[] = [];
  for (const e of c.events) {
    if (!visible(e.review) || e.body === 'other' || !['launch', 'flyby', 'orbit'].includes(e.kind)) continue;
    if (stops.at(-1)?.body === e.body) continue;
    stops.push({ body: e.body, date: e.date, planned: !!e.planned });
  }
  if (stops.length === 0) return null;
  const name = (b: string) => (b === 'pluto' ? t('missionPage.pluto') : t(`planets.${b}`));
  return (
    <figure className="mt-4">
      <ol className="flex flex-wrap items-start gap-y-5" aria-label={t('missionPage.routeAlt', { list: stops.map((s) => `${name(s.body)} (${fmtDate(s.date, lang)})`).join(', ') })}>
        {stops.map((s, i) => (
          <li key={i} className="flex items-start">
            {i > 0 && (
              <span aria-hidden="true" className={`mt-[11px] h-0 w-6 border-t-2 border-frame sm:w-14 ${s.planned ? 'border-dashed' : ''}`} />
            )}
            <span className="flex w-20 flex-col items-center text-center sm:w-24">
              <span aria-hidden="true" className="h-6 w-6 rounded-full border-[3px] border-black ring-1 ring-white/20" style={{ background: bodyColour(s.body), opacity: s.planned ? 0.5 : 1 }} />
              <span className="mt-2 text-sm leading-tight">{name(s.body)}</span>
              <span className="num text-xs text-ink-muted">{s.date.slice(0, 4)}{s.planned ? ' *' : ''}</span>
            </span>
          </li>
        ))}
      </ol>
      <figcaption className="mt-4 text-xs text-ink-muted">
        {t('missionPage.routeNote')}
        {stops.some((s) => s.planned) && <> {t('missionPage.plannedNote')}</>}
      </figcaption>
    </figure>
  );
}

function Timeline({ c }: { c: MissionContent }) {
  const { t, lang } = useI18n();
  const events = c.events.filter((e) => visible(e.review));
  return (
    <ol className="relative mt-6 border-l border-white/15 pl-6">
      {events.map((e) => (
        <li key={e.id} className="relative pb-6 last:pb-0">
          <span aria-hidden="true" className="absolute -left-[31px] top-1.5 h-3.5 w-3.5 rounded-full border-2 border-black" style={{ background: bodyColour(e.body), opacity: e.planned ? 0.5 : 1 }} />
          <p className="num text-sm font-semibold text-frame">
            {fmtDate(e.date, lang)}
            {e.planned && <span className="ml-2 rounded border border-frame/60 px-1.5 py-px text-[0.65rem] uppercase tracking-wide">{t('missionPage.planned')}</span>}
          </p>
          <p className="mt-0.5 font-serif text-lg leading-snug">{e.label[lang]}<Draft review={e.review} /></p>
          {e.note && <p className="mt-0.5 text-sm text-ink/75">{e.note[lang]}</p>}
          <Sources c={c} keys={e.src} />
        </li>
      ))}
    </ol>
  );
}

function Highlights({ c }: { c: MissionContent }) {
  const { t, lang, level } = useI18n();
  const items = c.highlights.flatMap((h, i) => {
    if ('claim' in h) {
      const cl = contentFor(h.moon)?.claims.find((x) => x.id === h.claim);
      if (!cl || cl.review !== 'approved') return [];
      return [
        <li key={i} className="border-t-4 border-frame bg-white/[0.03] p-4">
          <ClaimTag kind={cl.kind} />
          <p className="mt-2">{cl.text[lang][level]}</p>
          <Link to={`/moon/${h.moon}`} className="mt-2 inline-block text-sm text-accent hover:underline">{t(`moons.${h.moon}`)} →</Link>
        </li>,
      ];
    }
    if (!visible(h.review)) return [];
    return [
      <li key={i} className="border-t-4 border-frame bg-white/[0.03] p-4">
        <p>{h.text[lang]}<Draft review={h.review} /></p>
        <Sources c={c} keys={h.src} />
      </li>,
    ];
  });
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="hl-h" className="mt-10">
      <p className="mag-kicker">{t('missionPage.highlightsKicker')}</p>
      <h2 id="hl-h" className="mag-title mt-2 text-3xl">{t('missionPage.highlightsTitle')}</h2>
      <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{items}</ul>
    </section>
  );
}

export function MissionPage() {
  const { slug = '' } = useParams();
  const { t, lang } = useI18n();
  const m = missionBySlug(slug);
  if (!m) return <NotFoundPage />;
  const cover = m.photos[0];
  const c = m.content;
  const kicker = [c ? c.agency[lang] : m.agency, ...m.kinds.map((k) => t(`missions.kind.${k}`))].filter(Boolean).join(' · ');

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

      {c && <AtAGlance c={c} />}

      {c && (
        <section aria-labelledby="route-h" className="panel mt-6" style={{ '--sec': 'var(--color-frame)' } as React.CSSProperties}>
          <h2 id="route-h" className="panel-title">{t('missionPage.routeTitle')}</h2>
          <RouteStrip c={c} />
          <h3 className="mag-kicker mt-8">{t('missionPage.timelineTitle')}</h3>
          <Timeline c={c} />
        </section>
      )}

      {c && <Highlights c={c} />}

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
        {!c && <p>{t('missionPage.soon')}</p>}
        {c && (
          <>
            <p>{t('missionPage.storySources')}</p>
            <ul className="mt-1 space-y-0.5">
              {[...new Set(Object.values(c.src))].map((u) => (
                <li key={u}><a href={u} target="_blank" rel="noopener noreferrer" className="break-all text-accent hover:underline">{u}</a></li>
              ))}
            </ul>
          </>
        )}
        {import.meta.env.DEV && c?.ownerNotes && (
          <div className="mt-4 border border-amber/40 p-3 text-amber">
            <p className="font-semibold">{t('missionPage.ownerNotes')}</p>
            <ul className="mt-1 list-disc pl-5">{c.ownerNotes.map((n) => <li key={n}>{n}</li>)}</ul>
          </div>
        )}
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
