// Interactive scrolling for the whole site (no library):
//  1. Reveal: panels, cards and sections fade and rise into place as they enter the screen (staggered in grids).
//  2. Parallax: the page's background photo drifts slower than the page and fades; [data-parallax] items drift too.
//  3. Scrubbed: big page titles drift up and fade, eyebrows slide, home moons move at depth-dependent speeds.
//  4. Progress: a thin line under the header shows how far down the page you are.
// Everything is skipped when the user prefers reduced motion, and content is never hidden if this code does not run.
import { useEffect } from 'react';

const REVEAL = 'main .panel, main .exhibit, main .mag-frame, main [data-reveal], main > * > header, main li > a:not(.exhibit)';

export function useScrollFx(routeKey: string) {
  // Scroll position -> CSS variables (parallax + progress). Runs once.
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const root = document.documentElement;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const max = Math.max(1, root.scrollHeight - window.innerHeight);
      root.style.setProperty('--sy', String(Math.round(y)));
      root.style.setProperty('--sp', (y / max).toFixed(4));
      // Backup for the observer (e.g. very fast scrolls): reveal anything already on screen.
      const vh = window.innerHeight;
      document.querySelectorAll('.reveal:not(.is-in)').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < vh && r.bottom > 0) el.classList.add('is-in');
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    root.classList.add('fx');
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      root.classList.remove('fx');
    };
  }, []);

  // Reveal on enter. Re-scans on each route and when lazy content appears.
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    );
    const scan = () => {
      document.querySelectorAll<HTMLElement>(REVEAL).forEach((el) => {
        if (el.classList.contains('reveal')) return;
        // Stagger siblings in the same grid/list a little.
        const parent = el.parentElement?.closest('ul, ol, dl, .grid');
        const idx = parent ? Array.from(parent.children).findIndex((c) => c.contains(el)) : 0;
        el.style.setProperty('--rd', `${Math.min(Math.max(idx, 0), 8) * 60}ms`);
        // Already on screen at load: show at once (no flash).
        const r = el.getBoundingClientRect();
        el.classList.add('reveal');
        if (r.top < window.innerHeight * 0.9 && r.bottom > 0) el.classList.add('is-in');
        else io.observe(el);
      });
    };
    scan();
    const mo = new MutationObserver(() => scan());
    const main = document.querySelector('main');
    if (main) mo.observe(main, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [routeKey]);
}
