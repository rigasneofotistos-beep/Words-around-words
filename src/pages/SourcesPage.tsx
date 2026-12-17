import { dataMeta, sources } from '../data';
import { useI18n } from '../i18n/I18nProvider';
import { formatDate } from '../lib/format';
import { ClaimTag } from '../components/data/ClaimTag';
import type { ClaimKind } from '../data/types';
import { allContent, images } from '../content';
import planetImages from '../content/planetImages.json';

export function SourcesPage() {
  const { t, locale, lang } = useI18n();
  const nasa = dataMeta.nasaStatedTotal;
  const contentUrls = [...new Set(allContent().flatMap((c) => [...c.claims.map((x) => x.source), ...c.didYouKnow.map((x) => x.source), ...c.missions.map((x) => x.source), ...(c.interior ? [c.interior.source, ...(c.interior.extraSources ?? [])] : [])]))].sort();
  return (
    <>
      <h1 className="text-3xl font-bold">{t('sources.title')}</h1>
      <p className="mt-3 max-w-2xl text-ink-muted">{t('sources.intro')}</p>

      <ul className="mt-6 space-y-3">
        {sources.map((s) => (
          <li key={s.id} className="rounded-lg border border-space-700 bg-space-900 p-4">
            <a href={s.url} className="font-medium text-accent hover:underline" rel="noopener noreferrer" target="_blank">{s.title}</a>
            <p className="mt-1 break-all text-xs text-ink-muted">{s.url}</p>
            {s.retrieved && <p className="mt-1 text-xs text-ink-muted">{t('sources.retrieved', { date: formatDate(s.retrieved, locale) })}</p>}
          </li>
        ))}
      </ul>

      <h2 className="mt-8 text-xl font-semibold">{t('sources.imagesTitle')}</h2>
      <p className="mt-2 max-w-2xl text-sm text-ink-muted">{t('sources.imagesIntro')}</p>
      <ul className="mt-3 space-y-2 text-sm">
        {images.map((img) => (
          <li key={img.id} className="rounded-lg border border-space-700 bg-space-900 p-3">
            <a href={img.pageUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-accent hover:underline">{img.id}: {img.title}</a>
            <p className="text-xs text-ink-muted">
              {t(`moons.${img.moon}`)} · {img.mission}{img.instrument ? ` (${img.instrument})` : ''} · {t('image.credit')}: {img.credit} · {t(`image.colour.${img.colour}`)}
            </p>
            <p className="text-xs text-ink-muted">{img.colourNote[lang]}</p>
          </li>
        ))}
      </ul>

      <h2 className="mt-8 text-xl font-semibold">{t('sources.planetImagesTitle')}</h2>
      <ul className="mt-3 space-y-2 text-sm">
        {planetImages.map((img) => (
          <li key={img.id} className="rounded-lg border border-space-700 bg-space-900 p-3">
            <a href={img.pageUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-accent hover:underline">{img.id}: {t(`planets.${img.planet}`)}</a>
            <p className="text-xs text-ink-muted">{img.mission} · {t('image.credit')}: {img.credit} · {t(`image.colour.${img.colour}`)}</p>
          </li>
        ))}
      </ul>

      <h2 className="mt-8 text-xl font-semibold">{t('sources.contentTitle')}</h2>
      <p className="mt-2 max-w-2xl text-sm text-ink-muted">{t('sources.contentIntro')}</p>
      <ul className="mt-3 space-y-1 text-xs">
        {contentUrls.map((u) => (
          <li key={u}><a href={u} target="_blank" rel="noopener noreferrer" className="break-all text-accent hover:underline">{u}</a></li>
        ))}
      </ul>

      <h2 className="mt-8 text-xl font-semibold">{t('sources.countsTitle')}</h2>
      {nasa && dataMeta.jplSatelliteTotal != null && (
        <p className="mt-2 max-w-2xl text-sm text-ink-muted">
          {t('sources.countsNote', { jpl: dataMeta.jplSatelliteTotal, nasa: nasa.value, asOf: nasa.asOf })}
        </p>
      )}

      <h2 className="mt-8 text-xl font-semibold">{t('claims.title')}</h2>
      <ul className="mt-2 space-y-1 text-sm">
        {(['observed', 'inferred', 'hypothesis'] as ClaimKind[]).map((k) => (
          <li key={k}><ClaimTag kind={k} /> <span className="text-ink-muted">{t(`claims.legend.${k}`)}</span></li>
        ))}
      </ul>

      <p className="mt-8 max-w-2xl text-sm text-ink-muted">{t('sources.disclaimer')}</p>
    </>
  );
}
