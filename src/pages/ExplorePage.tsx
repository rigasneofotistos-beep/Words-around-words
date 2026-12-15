import { Link, useSearchParams } from 'react-router-dom';
import { moons } from '../data';
import type { Moon, PlanetId } from '../data/types';
import { contentFor } from '../content';
import type { MoonTag } from '../content/types';
import { useI18n } from '../i18n/I18nProvider';
import { FactValue } from '../components/data/FactValue';
import { searchKey } from '../lib/geo';

const PLANETS: PlanetId[] = ['earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
const TAGS: MoonTag[] = ['rocky', 'icy', 'ocean', 'volcanic', 'atmosphere', 'irregular'];
const SORTS = ['size', 'distance', 'discovered', 'name'] as const;
type Sort = (typeof SORTS)[number];

const radius = (m: Moon) => m.physical.meanRadius.value ?? -1;

/** All moons in the app, with filters. Filter state is kept in the URL. */
export function ExplorePage() {
  const { t } = useI18n();
  const [params, setParams] = useSearchParams();
  const planet = params.get('planet') ?? '';
  const tags = (params.get('tags') ?? '').split(',').filter(Boolean) as MoonTag[];
  const minR = Number(params.get('min') ?? 0);
  const sort = (params.get('sort') as Sort) || 'size';
  const q = params.get('q') ?? '';

  const update = (k: string, v: string) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v);
    else next.delete(k);
    setParams(next, { replace: true });
  };
  const toggleTag = (tag: MoonTag) => update('tags', (tags.includes(tag) ? tags.filter((x) => x !== tag) : [...tags, tag]).join(','));

  const list = (() => {
    const key = searchKey(q.trim());
    const out = moons.filter((m) => {
      if (planet && m.planet !== planet) return false;
      if (minR && radius(m) < minR) return false;
      const mt = contentFor(m.id)?.tags ?? [];
      if (tags.some((tag) => !mt.includes(tag))) return false;
      if (key && !searchKey(t(`moons.${m.id}`)).includes(key)) return false;
      return true;
    });
    const by: Record<Sort, (a: Moon, b: Moon) => number> = {
      size: (a, b) => radius(b) - radius(a),
      distance: (a, b) => (a.orbit.semiMajorAxis.value ?? Infinity) - (b.orbit.semiMajorAxis.value ?? Infinity),
      discovered: (a, b) => (a.discovery.knownSinceAntiquity ? -Infinity : (a.discovery.year ?? Infinity)) - (b.discovery.knownSinceAntiquity ? -Infinity : (b.discovery.year ?? Infinity)),
      name: (a, b) => t(`moons.${a.id}`).localeCompare(t(`moons.${b.id}`)),
    };
    return out.sort(by[sort]);
  })();

  const chip = (on: boolean) => `min-h-10 rounded-full border px-3 text-sm ${on ? 'border-accent bg-space-700 text-ink' : 'border-space-600 text-ink-muted hover:border-accent'}`;

  return (
    <>
      <h1 className="text-3xl font-bold">{t('explore.title')}</h1>
      <p className="mt-2 max-w-2xl text-ink-muted">{t('explore.intro')}</p>

      <div className="mt-5 grid gap-3 sm:grid-cols-4">
        <label className="flex flex-col gap-1 text-sm">
          {t('explore.name')}
          <input type="search" value={q} onChange={(e) => update('q', e.target.value)} className="min-h-11 rounded-lg border border-space-600 bg-space-900 px-3" />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          {t('explore.planet')}
          <select value={planet} onChange={(e) => update('planet', e.target.value)} className="min-h-11 rounded-lg border border-space-600 bg-space-900 px-2">
            <option value="">{t('explore.all')}</option>
            {PLANETS.map((p) => <option key={p} value={p}>{t(`planets.${p}`)}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          {t('explore.minSize')}
          <select value={minR} onChange={(e) => update('min', e.target.value === '0' ? '' : e.target.value)} className="min-h-11 rounded-lg border border-space-600 bg-space-900 px-2">
            {[0, 100, 500, 1000].map((r) => <option key={r} value={r}>{r === 0 ? t('explore.any') : t('explore.radiusAtLeast', { km: r })}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          {t('explore.sort')}
          <select value={sort} onChange={(e) => update('sort', e.target.value === 'size' ? '' : e.target.value)} className="min-h-11 rounded-lg border border-space-600 bg-space-900 px-2">
            {SORTS.map((s) => <option key={s} value={s}>{t(`explore.sort_${s}`)}</option>)}
          </select>
        </label>
      </div>

      <fieldset className="mt-4">
        <legend className="text-sm">{t('explore.features')}</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {TAGS.map((tag) => (
            <button key={tag} type="button" aria-pressed={tags.includes(tag)} onClick={() => toggleTag(tag)} className={chip(tags.includes(tag))}>
              {t(`explore.tag.${tag}`)}
            </button>
          ))}
        </div>
      </fieldset>

      <p className="mt-5 text-sm text-ink-muted" aria-live="polite">{t('explore.count', { count: list.length })}</p>
      <ul className="mt-2 grid gap-2 sm:grid-cols-2">
        {list.map((m) => (
          <li key={m.id}>
            <Link to={`/moon/${m.id}`} className="block rounded-lg border border-space-700 bg-space-900 px-4 py-3 hover:border-accent">
              <span className="flex items-baseline justify-between gap-3">
                <span className="font-medium">{t(`moons.${m.id}`)}</span>
                <span className="text-sm text-ink-muted">{t('fact.diameter')}: <FactValue q={m.physical.meanRadius} scale={2} /></span>
              </span>
              <span className="mt-1 block text-xs text-ink-muted">
                {t(`planets.${m.planet}`)}
                {(contentFor(m.id)?.tags ?? []).map((tag) => ` · ${t(`explore.tag.${tag}`)}`).join('')}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {list.length === 0 && (
        <button type="button" onClick={() => setParams(new URLSearchParams(), { replace: true })} className="mt-3 text-sm text-accent hover:underline">{t('explore.reset')}</button>
      )}
      <p className="mt-6 text-xs text-ink-muted">{t('explore.tagsNote')}</p>
    </>
  );
}
