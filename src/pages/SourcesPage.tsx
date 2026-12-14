import { dataMeta, sources } from '../data';
import { useI18n } from '../i18n/I18nProvider';
import { formatDate } from '../lib/format';
import { ClaimTag } from '../components/data/ClaimTag';
import type { ClaimKind } from '../data/types';

export function SourcesPage() {
  const { t, locale } = useI18n();
  const nasa = dataMeta.nasaStatedTotal;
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
