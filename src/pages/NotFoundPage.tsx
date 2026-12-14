import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/I18nProvider';

export function NotFoundPage() {
  const { t } = useI18n();
  return (
    <div className="py-10 text-center">
      <h1 className="text-3xl font-bold">{t('notFound.title')}</h1>
      <p className="mt-2 text-ink-muted">{t('notFound.text')}</p>
      <Link to="/" className="mt-6 inline-block text-accent hover:underline">{t('notFound.home')}</Link>
    </div>
  );
}
