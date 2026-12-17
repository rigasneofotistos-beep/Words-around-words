import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../../i18n/I18nProvider';

/** A label that opens its glossary entry. Dotted underline so students learn it is explained somewhere. */
export function GlossaryLink({ term, children }: { term: string; children: ReactNode }) {
  const { t } = useI18n();
  return (
    <Link
      to={`/glossary#${term}`}
      title={t('glossary.linkTitle')}
      className="underline decoration-dotted decoration-1 underline-offset-4 hover:text-ink"
    >
      {children}
    </Link>
  );
}
