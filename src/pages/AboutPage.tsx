import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/I18nProvider';

const SECTIONS = ['what', 'data', 'claims', 'images', 'models', 'limits', 'privacy', 'review'] as const;

/** Methodology and limitations. Text lives in i18n under about.<section>.title / .body (paragraphs split by blank lines). */
export function AboutPage() {
  const { t } = useI18n();
  return (
    <article className="max-w-3xl">
      <h1 className="text-3xl font-bold">{t('about.title')}</h1>
      <p className="mt-3 text-ink-muted">{t('about.intro')}</p>
      {SECTIONS.map((s) => (
        <section key={s} className="mt-8" aria-labelledby={`about-${s}`}>
          <h2 id={`about-${s}`} className="text-xl font-semibold">{t(`about.${s}.title`)}</h2>
          {t(`about.${s}.body`).split('\n\n').map((p, i) => (
            <p key={i} className="mt-2 whitespace-pre-line leading-relaxed">{p}</p>
          ))}
        </section>
      ))}
      <p className="mt-8 text-sm">
        <Link to="/sources" className="text-accent hover:underline">{t('nav.sources')}</Link>
        {' · '}
        <Link to="/teachers" className="text-accent hover:underline">{t('nav.teachers')}</Link>
      </p>
    </article>
  );
}
