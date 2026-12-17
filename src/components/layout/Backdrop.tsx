import { useEffect, useRef } from 'react';
import type { PlanetId } from '../../data/types';

/**
 * Full-screen animated background, drawn on a <canvas> behind the page.
 *  - kind "space": three parallax star layers that twinkle, drifting nebulae, a faint galaxy band, shooting stars.
 *  - kind = a planet id: a procedural texture in that planet's colours (bands, dust, clouds, craters …), moving slowly.
 * Decorative only: aria-hidden, no pointer events. Textures are ARTISTIC impressions, not maps.
 * With prefers-reduced-motion it draws a single still frame. It pauses while the tab is hidden.
 */
export type BackdropKind = 'space' | PlanetId;

type RGB = [number, number, number];
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const rgba = (c: RGB, a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// Seeded random so the picture is the same on every visit.
function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}
// 1-D smooth value noise, periodic with the given period (so scrolled strips tile without a seam).
function noise1(seed: number, period: number) {
  const r = rng(seed);
  const v = Array.from({ length: period }, r);
  return (x: number) => {
    const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
    const m = (k: number) => v[((k % period) + period) % period];
    return m(i) * (1 - u) + m(i + 1) * u;
  };
}

type Star = { x: number; y: number; r: number; tw: number; ph: number; layer: number };
type Blob = { x: number; y: number; r: number; vx: number; vy: number; c: RGB; a: number; ph: number };

/** Palettes per planet (base, light, dark, accent). Based on how each planet looks in spacecraft images. */
const PAL: Record<PlanetId, string[]> = {
  mercury: ['#3a3836', '#8f8b87', '#1c1b1a', '#5f5b57'],
  venus: ['#7a6038', '#e8d3a0', '#3a2c18', '#c9a465'],
  earth: ['#0f3560', '#8ec0ef', '#06172b', '#3f7a46'],
  mars: ['#6e2a18', '#d9835e', '#2c0f08', '#a4462a'],
  jupiter: ['#6e5236', '#ecd6b4', '#2e2014', '#a4553a'],
  saturn: ['#6b5c38', '#eadbb0', '#2a2416', '#9d9a8f'],
  uranus: ['#2e6f74', '#b4e6e8', '#0f2a2c', '#5fa8b4'],
  neptune: ['#16276e', '#9fb4f2', '#070d2e', '#3f63d6'],
};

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
function bandsLayer(w: number, h: number, colours: RGB[], seed: number, wobble: number, spot?: { y: number; c: RGB }) {
  const W = w * 2;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = h;
  const g = c.getContext('2d')!;
  const r = rng(seed);
  const lo = noise1(seed, 10);
  const hi = noise1(seed + 1, 40);
  const nz = (x: number) => 0.75 * lo(x / 4) + 0.25 * hi(x); // x in 0..40 over the strip
  // band boundaries
  const edges: number[] = [0];
  while (edges[edges.length - 1] < h) edges.push(edges[edges.length - 1] + h * (0.03 + r() * 0.09));
  const cols = edges.map(() => colours[Math.floor(r() * colours.length)]);
  const step = 2;
  for (let x = 0; x < W; x += step) {
    // periodic in x so the strip tiles seamlessly
    const px = (x / W) * 40;
    for (let i = 0; i < edges.length - 1; i++) {
      const off = (nz(px + i * 13) - 0.5) * wobble;
      const off2 = (nz(px + (i + 1) * 13) - 0.5) * wobble;
      const y0 = edges[i] + off, y1 = edges[i + 1] + off2;
      g.fillStyle = rgba(mix(cols[i], cols[i + 1] ?? cols[i], lo(px / 4 + i * 3) * 0.3), 1);
      g.fillRect(x, y0, step, y1 - y0 + 1);
    }
  }
  // soft blur look: smear by drawing scaled copies
  // soften: blurred copy on top (wrap-around copies keep the edges seamless)
  const copy = document.createElement('canvas');
  copy.width = W;
  copy.height = h;
  copy.getContext('2d')!.drawImage(c, 0, 0);
  g.filter = 'blur(9px)';
  for (const dx of [-W, 0, W]) g.drawImage(copy, dx, 0);
  g.filter = 'none';
  if (spot) {
    for (const k of [0, 1]) {
      const x = W * (0.3 + k * 0.5);
      const grd = g.createRadialGradient(x, spot.y, 2, x, spot.y, h * 0.09);
      grd.addColorStop(0, rgba(spot.c, 0.95));
      grd.addColorStop(0.6, rgba(spot.c, 0.55));
      grd.addColorStop(1, rgba(spot.c, 0));
      g.save();
      g.translate(x, spot.y);
      g.scale(1.9, 1);
      g.translate(-x, -spot.y);
      g.fillStyle = grd;
      g.beginPath();
      g.arc(x, spot.y, h * 0.09, 0, 6.283);
      g.fill();
      g.restore();
    }
  }
  return c;
}

/** Grey cratered ground for Mercury. */
function cratersLayer(w: number, h: number, seed: number) {
  const c = document.createElement('canvas');
  c.width = w * 2;
  c.height = h;
  const g = c.getContext('2d')!;
  const r = rng(seed);
  g.fillStyle = '#2b2a29';
  g.fillRect(0, 0, c.width, h);
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${r() * 0.06})`;
    g.fillRect(r() * c.width, r() * h, 2 + r() * 6, 2 + r() * 6);
  }
  const n = Math.round((w * h) / 9000);
  for (let i = 0; i < n; i++) {
    const R = 4 + Math.pow(r(), 3) * 70;
    const x = r() * c.width, y = r() * h;
    const rim = g.createRadialGradient(x - R * 0.3, y - R * 0.3, R * 0.1, x, y, R);
    rim.addColorStop(0, 'rgba(0,0,0,0.35)');
    rim.addColorStop(0.75, 'rgba(0,0,0,0.15)');
    rim.addColorStop(0.9, 'rgba(210,205,200,0.22)');
    rim.addColorStop(1, 'rgba(210,205,200,0)');
    g.fillStyle = rim;
    g.beginPath();
    g.arc(x, y, R, 0, 6.283);
    g.fill();
  }
  return c;
}

export function Backdrop({ kind }: { kind: BackdropKind }) {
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
      const r = rng(kind.length * 977 + 7);
      scene = kind === 'space' ? spaceScene(r) : planetScene(kind, r);
    };

    // --- deep space (home page) ---
    const spaceScene = (r: () => number) => {
      const stars = makeStars(w, h, r, 1.3);
      const galaxy = galaxyLayer(w, h, r);
      const nebulae: Blob[] = [
        { x: w * 0.82, y: h * 0.18, r: Math.max(w, h) * 0.42, vx: 0, vy: 0, c: hex('#5b3a9a'), a: 0.42, ph: 0 },
        { x: w * 0.1, y: h * 0.85, r: Math.max(w, h) * 0.4, vx: 0, vy: 0, c: hex('#1b6f80'), a: 0.38, ph: 2 },
        { x: w * 0.45, y: h * 0.5, r: Math.max(w, h) * 0.3, vx: 0, vy: 0, c: hex('#a0446e'), a: 0.16, ph: 4 },
        { x: w * 0.7, y: h * 0.75, r: Math.max(w, h) * 0.22, vx: 0, vy: 0, c: hex('#2f4fb0'), a: 0.2, ph: 1 },
      ];
      let meteor: { x: number; y: number; vx: number; vy: number; life: number } | null = null;
      let nextMeteor = 3 + r() * 5;
      return (t: number) => {
        ctx.fillStyle = '#05070d';
        ctx.fillRect(0, 0, w, h);
        ctx.globalCompositeOperation = 'lighter';
        for (const n of nebulae) {
          const breathe = 1 + 0.08 * Math.sin(t * 0.15 + n.ph);
          const x = n.x + Math.sin(t * 0.03 + n.ph) * 40, y = n.y + Math.cos(t * 0.025 + n.ph) * 30;
          const g = ctx.createRadialGradient(x, y, 0, x, y, n.r * breathe);
          g.addColorStop(0, rgba(n.c, n.a));
          g.addColorStop(0.45, rgba(n.c, n.a * 0.4));
          g.addColorStop(1, rgba(n.c, 0));
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
        }
        ctx.globalAlpha = 0.9 + 0.1 * Math.sin(t * 0.2);
        ctx.drawImage(galaxy, 0, 0, w, h);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        drawStars(ctx, stars, w, h, t, 1);
        // shooting star
        if (!still) {
          if (!meteor && t > nextMeteor) {
            meteor = { x: w * (0.3 + r() * 0.7), y: h * r() * 0.4, vx: -(500 + r() * 300), vy: 160 + r() * 140, life: 0 };
            nextMeteor = t + 6 + r() * 8;
          }
          if (meteor) {
            meteor.life += 1 / 60;
            const x = meteor.x + meteor.vx * meteor.life, y = meteor.y + meteor.vy * meteor.life;
            const a = Math.max(0, 1 - meteor.life / 0.9);
            const g = ctx.createLinearGradient(x, y, x - meteor.vx * 0.18, y - meteor.vy * 0.18);
            g.addColorStop(0, `rgba(255,250,235,${a})`);
            g.addColorStop(1, 'rgba(255,250,235,0)');
            ctx.strokeStyle = g;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x - meteor.vx * 0.18, y - meteor.vy * 0.18);
            ctx.stroke();
            if (a <= 0) meteor = null;
          }
        }
      };
    };

    // --- planets (planet and moon pages) ---
    const planetScene = (id: PlanetId, r: () => number) => {
      const [base, light, dark, accent] = PAL[id].map(hex);
      const stars = makeStars(w, h, r, 0.6);
      let layer: HTMLCanvasElement | null = null;
      let speed = 6; // px per second for scrolled layers
      if (id === 'jupiter') {
        layer = bandsLayer(w, h, [light, base, mix(base, accent, 0.6), mix(light, base, 0.4), dark, accent], 51, h * 0.05, { y: h * 0.58, c: hex('#b4553a') });
        speed = 10;
      } else if (id === 'saturn') {
        layer = bandsLayer(w, h, [light, mix(light, base, 0.5), base, mix(base, accent, 0.5)], 77, h * 0.02);
        speed = 5;
      } else if (id === 'uranus') {
        layer = bandsLayer(w, h, [light, mix(light, base, 0.3), mix(light, base, 0.6), base], 19, h * 0.015);
        speed = 3;
      } else if (id === 'neptune') {
        layer = bandsLayer(w, h, [base, mix(base, dark, 0.5), accent, mix(base, accent, 0.5)], 29, h * 0.03, { y: h * 0.42, c: dark });
        speed = 14;
      } else if (id === 'mercury') {
        layer = cratersLayer(w, h, 3);
        speed = 4;
      }
      // Moving soft blobs: clouds (Earth, Venus, Neptune streaks) or dust (Mars).
      const blobs: Blob[] = [];
      const addBlobs = (n: number, cols: RGB[], rMin: number, rMax: number, vx: number, vy: number, a: number) => {
        for (let i = 0; i < n; i++)
          blobs.push({ x: r() * w, y: r() * h, r: rMin + r() * (rMax - rMin), vx: vx * (0.6 + r() * 0.8), vy: vy * (0.6 + r() * 0.8), c: cols[Math.floor(r() * cols.length)], a: a * (0.5 + r() * 0.5), ph: r() * 6.3 });
      };
      if (id === 'earth') {
        addBlobs(8, [accent, mix(accent, hex('#8a6a3c'), 0.5)], h * 0.12, h * 0.28, 4, 0, 0.6); // land
        addBlobs(30, [hex('#ffffff'), hex('#dfe9f5')], h * 0.04, h * 0.14, 14, 2, 0.7); // clouds
      } else if (id === 'venus') {
        addBlobs(34, [light, accent, mix(light, base, 0.5)], h * 0.08, h * 0.25, 9, 1, 0.6);
      } else if (id === 'mars') {
        addBlobs(12, [accent, dark, light], h * 0.12, h * 0.3, 3, 0, 0.55); // terrain
        addBlobs(120, [light, hex('#f0b08a')], 1, 3.5, 22, 5, 0.9); // drifting dust grains
      } else if (id === 'neptune') {
        addBlobs(14, [hex('#ffffff')], h * 0.01, h * 0.02, 40, 0, 0.55); // white cirrus streaks
      }
      return (t: number) => {
        ctx.fillStyle = rgba(dark, 1);
        ctx.fillRect(0, 0, w, h);
        if (id === 'earth' || id === 'venus' || id === 'mars') {
          const g = ctx.createLinearGradient(0, 0, 0, h);
          g.addColorStop(0, rgba(mix(base, light, 0.15), 1));
          g.addColorStop(1, rgba(mix(base, dark, 0.45), 1));
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
        }
        if (layer) {
          const W = layer.width;
          const off = (t * speed) % W;
          ctx.drawImage(layer, -off, 0);
          ctx.drawImage(layer, W - off, 0);
        }
        for (const b of blobs) {
          const x = (((b.x + t * b.vx) % (w + 2 * b.r)) + w + 2 * b.r) % (w + 2 * b.r) - b.r;
          const y = b.y + Math.sin(t * 0.2 + b.ph) * 6 + t * b.vy * 0.05;
          const yy = ((y % (h + 2 * b.r)) + h + 2 * b.r) % (h + 2 * b.r) - b.r;
          const streak = id === 'neptune' ? 6 : id === 'earth' || id === 'venus' ? 1.8 : 1;
          ctx.save();
          ctx.translate(x, yy);
          ctx.scale(streak, 1);
          const g = ctx.createRadialGradient(0, 0, 0, 0, 0, b.r);
          g.addColorStop(0, rgba(b.c, b.a));
          g.addColorStop(1, rgba(b.c, 0));
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(0, 0, b.r, 0, 6.283);
          ctx.fill();
          ctx.restore();
        }
        if (id === 'saturn') {
          // a great ring arc across the upper part of the view
          ctx.save();
          ctx.translate(w * 0.5, h * 1.15);
          ctx.rotate(-0.12);
          for (const [rr, lw, a] of [[1.05, 26, 0.45], [1.12, 10, 0.25], [1.2, 34, 0.4], [1.3, 6, 0.22]] as const) {
            ctx.strokeStyle = rgba(light, a);
            ctx.lineWidth = lw;
            ctx.beginPath();
            ctx.ellipse(0, 0, w * rr * 0.75, h * rr * 0.75, 0, Math.PI * 1.02, Math.PI * 1.98);
            ctx.stroke();
          }
          ctx.restore();
        }
        // Darken so text stays readable: lighter at the top, darkest behind the content.
        const shade = ctx.createLinearGradient(0, 0, 0, h);
        shade.addColorStop(0, 'rgba(5,7,13,0.2)');
        shade.addColorStop(0.45, 'rgba(5,7,13,0.5)');
        shade.addColorStop(1, 'rgba(5,7,13,0.74)');
        ctx.fillStyle = shade;
        ctx.fillRect(0, 0, w, h);
        // a few stars over the top edge, as if seen from orbit
        ctx.save();
        ctx.globalAlpha = 0.6;
        drawStars(ctx, stars.filter((s) => s.y < h * 0.25), w, h, t, 0.3, 0.7);
        ctx.restore();
      };
    };

    build();
    const t0 = performance.now();
    let last = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 33) return; // ~30 fps is plenty for slow motion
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
      if (!document.hidden && !still) {
        raf = requestAnimationFrame(loop);
      }
    };
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [kind]);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 h-full w-full print:hidden" />;
}
