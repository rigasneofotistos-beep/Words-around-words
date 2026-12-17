import { NavLink, Outlet, Link, useLocation } from 'react-router-dom';
import { useEffect, useRef } from 'react';
import { useI18n } from '../../i18n/I18nProvider';
import { LangToggle, LevelToggle } from './Toggles';
import { GlobalSearch } from './GlobalSearch';
import { dataMeta, moonById, planetById } from '../../data';
import { Backdrop, type BackdropKind } from './Backdrop';
import { formatDate } from '../../lib/format';

export function AppShell() {
  const { t, locale } = useI18n();
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  // Background: deep space on the home page; the planet's own texture on planet and moon pages.
  const [, section, id] = pathname.split('/');
  const backdrop: BackdropKind | null =
    pathname === '/' ? 'space' : section === 'planet' ? planetById(id ?? '')?.id ?? null : section === 'moon' ? moonById(id ?? '')?.planet ?? null : null;

  // On route change: scroll to top and move focus to <main> for screen readers.
  useEffect(() => {
    window.scrollTo(0, 0);
    mainRef.current?.focus({ preventScroll: true });
  }, [pathname]);

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `whitespace-nowrap rounded-md px-2 py-1.5 text-sm ${isActive ? 'text-ink underline decoration-starlight decoration-2 underline-offset-8' : 'text-ink-muted hover:text-ink'}`;

  return (
    <div className="relative isolate flex min-h-dvh flex-col">
      {backdrop && <Backdrop kind={backdrop} />}
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-amber focus:px-3 focus:py-2 focus:text-space-950">
        {t('nav.skip')}
      </a>
      <header className="print:hidden border-b border-space-700 bg-night/70 backdrop-blur-md sm:sticky sm:top-0 sm:z-40">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
          <Link to="/" className="mr-auto flex items-center gap-2 font-semibold tracking-tight">
            <img src="./favicon.svg" alt="" width={28} height={28} />
            <span className="font-serif text-lg font-semibold tracking-tight">{t('app.name')}</span>
          </Link>
          <nav aria-label={t('nav.menu')} className="flex w-full flex-wrap gap-1 lg:w-auto">
            <NavLink to="/" end className={navClass}>{t('nav.home')}</NavLink>
            <NavLink to="/moons" className={navClass}>{t('nav.moons')}</NavLink>
            <NavLink to="/compare" className={navClass}>{t('nav.compare')}</NavLink>
            <NavLink to="/glossary" className={navClass}>{t('nav.glossary')}</NavLink>
            <NavLink to="/quiz" className={navClass}>{t('nav.quiz')}</NavLink>
            <NavLink to="/build" className={navClass}>{t('nav.build')}</NavLink>
            <NavLink to="/log" className={navClass}>{t('nav.log')}</NavLink>
            <NavLink to="/sources" className={navClass}>{t('nav.sources')}</NavLink>
          </nav>
          <div className="order-last w-full sm:order-none sm:w-auto">
            <GlobalSearch />
          </div>
          <div className="flex gap-2">
            <LevelToggle />
            <LangToggle />
          </div>
        </div>
      </header>

      <main id="main" ref={mainRef} tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 outline-none sm:py-10">
        <Outlet />
      </main>

      <footer className="print:hidden border-t border-space-700 text-xs text-ink-muted">
        <div className="mx-auto max-w-6xl space-y-1 px-4 py-5">
          <p>{t('footer.independent')}</p>
          <p>{t('footer.privacy')}</p>
          <p>{t('footer.checked', { date: formatDate(dataMeta.generated, locale) })}</p>
          <p className="flex gap-4 pt-1"><Link to="/about" className="text-accent hover:underline">{t('nav.about')}</Link><Link to="/teachers" className="text-accent hover:underline">{t('nav.teachers')}</Link></p>
        </div>
      </footer>
    </div>
  );
}
