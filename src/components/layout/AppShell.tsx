import { NavLink, Outlet, Link, useLocation } from 'react-router-dom';
import { useEffect, useRef } from 'react';
import { useI18n } from '../../i18n/I18nProvider';
import { LangToggle, LevelToggle } from './Toggles';
import { GlobalSearch } from './GlobalSearch';
import { dataMeta } from '../../data';
import { Backdrop } from './Backdrop';
import { Scene } from './Scene';
import { sceneFor } from '../../lib/scenes';
import { useScrollFx } from '../../lib/useScrollFx';
import { formatDate } from '../../lib/format';

export function AppShell() {
  const { t, locale, level } = useI18n();
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  // Background: a quiet night sky everywhere, plus the page's real photo as a scene at the top.
  const scene = sceneFor(pathname);
  useScrollFx(pathname);

  // On route change: scroll to top and move focus to <main> for screen readers.
  useEffect(() => {
    window.scrollTo(0, 0);
    mainRef.current?.focus({ preventScroll: true });
  }, [pathname]);

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `whitespace-nowrap rounded-md px-2 py-1.5 text-sm ${isActive ? 'text-ink underline decoration-ink decoration-1 underline-offset-8' : 'text-ink-muted hover:text-ink'}`;

  return (
    <div className="relative isolate flex min-h-dvh flex-col">
      <Backdrop />
      {scene && <Scene scene={scene} />}
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-amber focus:px-3 focus:py-2 focus:text-space-950">
        {t('nav.skip')}
      </a>
      <header className="print:hidden relative z-40 border-b border-white/10 bg-black/45 backdrop-blur-md sm:sticky sm:top-0">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
          <Link to="/" className="mr-auto flex min-w-0 items-center gap-2 font-semibold tracking-tight">
            <img src="./favicon.svg" alt="" width={28} height={28} />
            <span className="text-base font-semibold tracking-wide">{t('app.name')}</span>
          </Link>
          <nav aria-label={t('nav.menu')} className="order-last -mx-2 flex w-[calc(100%+1rem)] gap-x-1 overflow-x-auto [scrollbar-width:none] sm:flex-wrap sm:overflow-visible">
            <NavLink to="/" end className={navClass}>{t('nav.home')}</NavLink>
            <NavLink to="/moons" className={navClass}>{t('nav.moons')}</NavLink>
            <NavLink to="/missions" className={navClass}>{t('nav.missions')}</NavLink>
            <NavLink to="/compare" className={navClass}>{t('nav.compare')}</NavLink>
            <NavLink to="/glossary" className={navClass}>{t('nav.glossary')}</NavLink>
            <NavLink to="/quiz" className={navClass}>{t('nav.quiz')}</NavLink>
            <NavLink to="/build" className={navClass}>{t('nav.build')}</NavLink>
            <NavLink to="/log" className={navClass}>{t('nav.log')}</NavLink>
            <NavLink to="/sources" className={navClass}>{t('nav.sources')}</NavLink>
          </nav>
          <div className="order-[90] w-full sm:order-none sm:w-auto">
            <GlobalSearch />
          </div>
          <div className="flex flex-wrap gap-2">
            <LevelToggle />
            <LangToggle />
          </div>
        </div>
        <span aria-hidden="true" className="scroll-progress absolute inset-x-0 bottom-0 h-px bg-ink/70" />
        {level === 'scientist' && (
          <p className="border-t border-white/10 bg-white/[0.04] px-4 py-1.5 text-center text-xs text-ink-muted">
            <span className="mr-2 rounded-full border border-white/30 px-2 py-px text-[0.65rem] uppercase tracking-[0.14em] text-ink">{t('settings.scientist')}</span>
            {t('settings.scientistBanner')}
          </p>
        )}
      </header>

      <main id="main" ref={mainRef} tabIndex={-1} className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 py-6 outline-none sm:py-10">
        <Outlet />
      </main>

      <footer className="print:hidden relative z-10 border-t border-white/10 bg-black text-xs text-ink-muted">
        <div className="mx-auto max-w-6xl space-y-1 px-4 py-5">
          <p>{t('footer.independent')}</p>
          <p>{t('footer.privacy')}</p>
          {scene && <p>{t('footer.scene', { subject: t(`${scene.subjectKey}.${scene.subjectId}`), credit: scene.credit })}</p>}
          <p>{t('footer.checked', { date: formatDate(dataMeta.generated, locale) })}</p>
          <p className="flex gap-4 pt-1"><Link to="/about" className="text-accent hover:underline">{t('nav.about')}</Link><Link to="/teachers" className="text-accent hover:underline">{t('nav.teachers')}</Link></p>
        </div>
      </footer>
    </div>
  );
}
