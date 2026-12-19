import { useEffect, useRef } from 'react';

/**
 * Animated night sky behind every page (canvas, decorative, aria-hidden).
 * Style A ("cinematic documentary"): mostly black, so the real photos (see Scene.tsx) carry the colour.
 * Parallax stars that twinkle, a faint galaxy band, two very dim nebula glows, an occasional shooting star.
 * Runs at ~30 fps, pauses in hidden tabs, and draws one still frame when the user prefers reduced motion.
 */

type RGB = [number, number, number];
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const rgba = (c: RGB, a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;


// Seeded random so the picture is the same on every visit.
function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}
type Star = { x: number; y: number; r: number; tw: number; ph: number; layer: number };
function makeStars(w: number, h: number, r: () => number, density = 1): Star[] {
  const n = Math.round(((w * h) / 2600) * density);
  return Array.from({ length: n }, () => {
    const layer = r() < 0.6 ? 0 : r() < 0.75 ? 1 : 2;
    return { x: r() * w, y: r() * h, r: [0.5, 0.9, 1.4][layer] * (0.7 + r() * 0.6), tw: 0.5 + r() * 2, ph: r() * 6.3, layer };
  });
}

function drawStars(ctx: CanvasRenderingContext2D, stars: Star[], w: number, _h: number, t: number, drift: number, alpha = 1) {
  for (const s of stars) {
    const speed = [2, 5, 11][s.layer] * drift;
    const x = (((s.x - t * speed) % w) + w) % w;
    const a = alpha * (0.55 + 0.45 * Math.sin(t * s.tw + s.ph));
    ctx.fillStyle = `rgba(255,250,240,${a})`;
    ctx.beginPath();
    ctx.arc(x, s.y, s.r, 0, 6.283);
    ctx.fill();
    if (s.layer === 2 && a > 0.75) {
      // small cross glint on the brightest stars
      ctx.fillStyle = `rgba(255,250,240,${(a - 0.75) * 0.8})`;
      ctx.fillRect(x - s.r * 3, s.y - 0.4, s.r * 6, 0.8);
      ctx.fillRect(x - 0.4, s.y - s.r * 3, 0.8, s.r * 6);
    }
  }
}

/** Pre-rendered galaxy band: a tilted glowing strip filled with tiny stars. */
function galaxyLayer(w: number, h: number, r: () => number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  g.translate(w / 2, h / 2);
  g.rotate(-0.42);
  const L = Math.hypot(w, h);
  const band = g.createLinearGradient(0, -h * 0.22, 0, h * 0.22);
  band.addColorStop(0, 'rgba(120,110,170,0)');
  band.addColorStop(0.35, 'rgba(150,130,190,0.10)');
  band.addColorStop(0.5, 'rgba(235,215,200,0.16)');
  band.addColorStop(0.65, 'rgba(110,140,180,0.10)');
  band.addColorStop(1, 'rgba(120,110,170,0)');
  g.fillStyle = band;
  g.fillRect(-L / 2, -h * 0.22, L, h * 0.44);
  // dust lane
  const dust = g.createLinearGradient(0, -h * 0.03, 0, h * 0.05);
  dust.addColorStop(0, 'rgba(5,7,13,0)');
  dust.addColorStop(0.5, 'rgba(5,7,13,0.35)');
  dust.addColorStop(1, 'rgba(5,7,13,0)');
  g.fillStyle = dust;
  g.fillRect(-L / 2, -h * 0.03, L, h * 0.08);
  const n = Math.round((w * h) / 90);
  for (let i = 0; i < n; i++) {
    const y = (r() + r() + r() - 1.5) * h * 0.16; // concentrated near the band's centre
    g.fillStyle = `rgba(255,245,235,${0.15 + r() * 0.45})`;
    g.fillRect((r() - 0.5) * L, y, r() < 0.9 ? 0.7 : 1.3, r() < 0.9 ? 0.7 : 1.3);
  }
  return c;
}

/** A wide strip of horizontal cloud bands (Jupiter, Saturn, Uranus, Neptune). Drawn once, then scrolled. */

export function Backdrop() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    let raf = 0;
    let w = 0, h = 0;
    let scene: (t: number) => void = () => {};

    const build = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const r = rng(7);
      const stars = makeStars(w, h, r, 1.1);
      const galaxy = galaxyLayer(w, h, r);
      const glows = [
        { x: w * 0.12, y: h * 0.9, r: Math.max(w, h) * 0.45, c: hex('#1b4f66'), a: 0.16, ph: 0 },
        { x: w * 0.88, y: h * 0.12, r: Math.max(w, h) * 0.4, c: hex('#3b2a66'), a: 0.14, ph: 2 },
      ];
      let meteor: { x: number; y: number; vx: number; vy: number; life: number } | null = null;
      let nextMeteor = 4 + r() * 6;
      scene = (t: number) => {
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, w, h);
        ctx.globalCompositeOperation = 'lighter';
        for (const n of glows) {
          const x = n.x + Math.sin(t * 0.03 + n.ph) * 30, y = n.y + Math.cos(t * 0.025 + n.ph) * 20;
          const g = ctx.createRadialGradient(x, y, 0, x, y, n.r);
          g.addColorStop(0, rgba(n.c, n.a));
          g.addColorStop(1, rgba(n.c, 0));
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
        }
        ctx.globalAlpha = 0.55;
        ctx.drawImage(galaxy, 0, 0, w, h);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        drawStars(ctx, stars, w, h, t, 1, 0.85);
        if (still) return;
        if (!meteor && t > nextMeteor) {
          meteor = { x: w * (0.3 + r() * 0.7), y: h * r() * 0.4, vx: -(500 + r() * 300), vy: 160 + r() * 140, life: 0 };
          nextMeteor = t + 8 + r() * 10;
        }
        if (meteor) {
          meteor.life += 1 / 30;
          const x = meteor.x + meteor.vx * meteor.life, y = meteor.y + meteor.vy * meteor.life;
          const a = Math.max(0, 1 - meteor.life / 0.9);
          const g = ctx.createLinearGradient(x, y, x - meteor.vx * 0.18, y - meteor.vy * 0.18);
          g.addColorStop(0, `rgba(255,255,255,${0.8 * a})`);
          g.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.strokeStyle = g;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x - meteor.vx * 0.18, y - meteor.vy * 0.18);
          ctx.stroke();
          if (a <= 0) meteor = null;
        }
      };
    };

    build();
    const t0 = performance.now();
    let last = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 33) return;
      last = now;
      scene((now - t0) / 1000);
    };
    if (still) scene(12);
    else raf = requestAnimationFrame(loop);

    const onResize = () => {
      build();
      if (still) scene(12);
    };
    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !still) raf = requestAnimationFrame(loop);
    };
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 h-full w-full print:hidden" />;
}
