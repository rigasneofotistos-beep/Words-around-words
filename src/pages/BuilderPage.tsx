import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/I18nProvider';
import { constants } from '../data';
import type { PlanetId } from '../data/types';
import { MoonPreview } from '../components/builder/MoonPreview';
import { ROUND_RADIUS_KM, previewInfo } from '../lib/moonPreview';
import { Icon } from '../components/ui/Icon';
import { LookControls } from '../components/builder/LookControls';
import { defaultLook, type MoonLook } from '../lib/moonLook';
import {
  BUILDER_PLANETS, COMPOSITION_MOON, buildMoon, compositionDensity, deleteMoon, planetLimits, saveMoon, savedMoons,
  type BuildResult, type Composition, type SavedMoon,
} from '../lib/moonBuilder';

const STEPS = 1000;
const R_MIN = 5;
const R_MAX = 3000;
const logPos = (v: number, lo: number, hi: number) => Math.round((Math.log(v / lo) / Math.log(hi / lo)) * STEPS);
const logVal = (s: number, lo: number, hi: number) => lo * (hi / lo) ** (s / STEPS);

function distRange(planet: PlanetId) {
  const lim = planetLimits(planet)!;
  return { lo: lim.Rp * 1.05, hi: lim.hill * 0.9, Rp: lim.Rp, hill: lim.hill };
}

export function BuilderPage() {
  const { t, locale } = useI18n();
  const [planet, setPlanet] = useState<PlanetId>('jupiter');
  const [dist, setDist] = useState(() => distRange('jupiter').Rp * 10);
  const [radius, setRadius] = useState(800);
  const [comp, setComp] = useState<Composition>('mixed');
  const [look, setLook] = useState<MoonLook>(() => defaultLook('mixed', 1 + Math.floor(Math.random() * 9999)));
  const pickComp = (c: Composition) => {
    setComp(c);
    setLook((l) => defaultLook(c, l.seed));
  };
  const [name, setName] = useState('');
  const [saved, setSaved] = useState<SavedMoon[]>(savedMoons);
  const [cardUrl, setCardUrl] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const range = distRange(planet);
  const res = buildMoon({ planet, distanceKm: dist, radiusKm: radius, composition: comp });
  const n3 = (x: number) => new Intl.NumberFormat(locale, { maximumSignificantDigits: 3 }).format(x);
  const km = (x: number) => `${n3(x)} km`;
  const pName = t(`planets.${planet}`);
  const displayName = name.trim() || t('builder.unnamed');

  const changePlanet = (p: PlanetId) => {
    setPlanet(p);
    setDist(distRange(p).Rp * 10);
    setCardUrl(null);
  };

  const makeCard = async () => {
    const c = canvasRef.current;
    if (!c || !res) return null;
    drawCard(c, { name: displayName, planet: pName, dist: km(dist), radius: km(radius), comp: t(`builder.comp.${comp}`), res, n3, t });
    await drawPreviewOnCard(c);
    const url = c.toDataURL('image/png');
    setCardUrl(url);
    return url;
  };
  const download = async () => {
    const url = await makeCard();
    if (!url) return;
    const a = document.createElement('a');
    a.href = url;
    a.download = `${displayName.replace(/[^\p{L}\p{N}]+/gu, '-').toLowerCase() || 'moon'}-card.png`;
    a.click();
  };
  const print = async () => {
    if (await makeCard()) setTimeout(() => window.print(), 50);
  };
  const store = () => {
    saveMoon({ name: displayName, planet, distanceKm: dist, radiusKm: radius, composition: comp, look, date: new Date().toISOString().slice(0, 10) });
    setSaved(savedMoons());
  };

  return (
    <>
      <div className="print:hidden">
        <p className="eyebrow">{t('builder.eyebrow')}</p>
        <h1 className="display mt-3 text-5xl sm:text-6xl">{t('builder.title')}</h1>
        <p className="mt-4 max-w-2xl text-lg font-light text-ink/85">{t('builder.intro')}</p>
        <p className="mt-2 inline-block rounded border border-amber px-2 py-0.5 text-xs text-amber">{t('builder.simplified')}</p>

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          <div className="sticky top-0 z-20 order-first -mx-4 self-start bg-black/85 px-4 py-2 backdrop-blur lg:order-last lg:top-56 lg:mx-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
            {res && !res.insidePlanet && (
              <figure>
                <div className="overflow-hidden rounded-xl border border-white/10">
                  <MoonPreview svgId="moon-preview" radiusKm={radius} comp={comp} res={res} planet={planet} planetRadiusKm={range.Rp} distanceKm={dist} look={look} label={t('builder.preview.alt', { name: displayName })} />
                </div>
                <figcaption className="mt-3 hidden gap-1 text-sm lg:grid">
                  {(() => {
                    const info = previewInfo(radius, comp, range.Rp, dist);
                    return (
                      <>
                        <p>{res.roche === 'inside' ? t('builder.preview.broken', { planet: pName }) : res.roche === 'maybe' ? t('builder.preview.stretched') : info.round ? t('builder.preview.round', { km: km(ROUND_RADIUS_KM[comp]) }) : t('builder.preview.lumpy', { km: km(ROUND_RADIUS_KM[comp]) })}</p>
                        <p>{t('builder.preview.sky', { planet: pName, n: n3(info.skyRatio) })}</p>
                        <p className="text-xs text-ink-muted">{t('builder.preview.note')}</p>
                      </>
                    );
                  })()}
                </figcaption>
              </figure>
            )}
          </div>
          <section aria-labelledby="b-in" className="space-y-5">
            <h2 id="b-in" className="sr-only">{t('builder.inputs')}</h2>
            <label className="flex flex-col gap-1 text-sm">
              {t('builder.name')}
              <input value={name} maxLength={30} onChange={(e) => setName(e.target.value)} placeholder={t('builder.namePlaceholder')} className="min-h-11 rounded-lg border border-space-600 bg-space-900 px-3" />
            </label>
            <label className="flex flex-col gap-1 text-sm">
              {t('builder.planet')}
              <select value={planet} onChange={(e) => changePlanet(e.target.value as PlanetId)} className="min-h-11 rounded-lg border border-space-600 bg-space-900 px-2">
                {BUILDER_PLANETS.map((p) => <option key={p} value={p}>{t(`planets.${p}`)}</option>)}
              </select>
            </label>
            <label className="block text-sm">
              <span className="flex justify-between"><span>{t('builder.distance')}</span><span className="num">{km(dist)} <span className="text-ink-muted">({t('builder.planetRadii', { n: n3(dist / range.Rp) })})</span></span></span>
              <input type="range" min={0} max={STEPS} value={logPos(dist, range.lo, range.hi)} onChange={(e) => setDist(logVal(Number(e.target.value), range.lo, range.hi))} className="mt-2 w-full accent-[var(--color-accent)]" />
            </label>
            <label className="block text-sm">
              <span className="flex justify-between"><span>{t('builder.radius')}</span><span className="num">{km(radius)}</span></span>
              <input type="range" min={0} max={STEPS} value={logPos(radius, R_MIN, R_MAX)} onChange={(e) => setRadius(logVal(Number(e.target.value), R_MIN, R_MAX))} className="mt-2 w-full accent-[var(--color-accent)]" />
            </label>
            <fieldset>
              <legend className="text-sm">{t('builder.composition')}</legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-3">
                {(['rocky', 'mixed', 'icy'] as Composition[]).map((c) => (
                  <label key={c} className={`flex min-h-11 cursor-pointer flex-col rounded-lg border px-3 py-2 text-sm ${comp === c ? 'border-accent bg-space-700' : 'border-space-600'}`}>
                    <span className="flex items-center gap-2"><input type="radio" name="comp" checked={comp === c} onChange={() => pickComp(c)} />{t(`builder.comp.${c}`)}</span>
                    <span className="text-xs text-ink-muted">{t('builder.compLike', { moon: t(`moons.${COMPOSITION_MOON[c]}`), rho: n3(compositionDensity(c) ?? 0) })}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <ZoneBar range={range} res={res} dist={dist} t={t} />
            <LookControls look={look} onChange={setLook} onShuffle={() => setLook((l) => ({ ...l, seed: 1 + Math.floor(Math.random() * 9999) }))} onReset={() => setLook((l) => defaultLook(comp, l.seed))} />
            {res && <Results res={res} pName={pName} km={km} n3={n3} />}
          </section>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <button type="button" onClick={download} className="min-h-11 rounded-lg bg-accent px-5 font-medium text-space-950">{t('builder.download')}</button>
          <button type="button" onClick={print} className="min-h-11 rounded-lg border border-space-600 px-4 text-sm hover:border-accent">{t('builder.print')}</button>
          <button type="button" onClick={store} className="min-h-11 rounded-lg border border-space-600 px-4 text-sm hover:border-accent">{t('builder.save')}</button>
        </div>

        {saved.length > 0 && (
          <section className="mt-8">
            <h2 className="text-xl font-semibold">{t('builder.yourMoons')}</h2>
            <ul className="mt-2 grid gap-2 sm:grid-cols-2">
              {saved.map((m) => (
                <li key={m.name} className="flex items-center justify-between gap-2 rounded-lg border border-space-700 bg-space-900 px-3 py-2 text-sm">
                  <button type="button" className="text-left text-accent hover:underline" onClick={() => { setPlanet(m.planet); setDist(m.distanceKm); setRadius(m.radiusKm); setComp(m.composition); setLook(m.look ?? defaultLook(m.composition)); setName(m.name); }}>
                    {m.name} <span className="text-ink-muted">· {t(`planets.${m.planet}`)}</span>
                  </button>
                  <button type="button" aria-label={t('builder.delete', { name: m.name })} onClick={() => { deleteMoon(m.name); setSaved(savedMoons()); }} className="grid min-h-10 min-w-10 place-items-center rounded border border-space-600"><Icon name="x" size={16} /></button>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-ink-muted">{t('log.privacy')}</p>
          </section>
        )}
        <p className="mt-6 text-xs text-ink-muted">{t('builder.sources')} <Link to="/sources" className="text-accent hover:underline">{t('nav.sources')}</Link></p>
      </div>

      <canvas ref={canvasRef} width={1000} height={800} className="hidden" />
      {cardUrl && <img src={cardUrl} alt={t('builder.cardAlt', { name: displayName })} className="mt-6 hidden w-full max-w-[700px] print:block" />}
    </>
  );
}

type T = (k: string, v?: Record<string, string | number>) => string;

function ZoneBar({ range, res, dist, t }: { range: ReturnType<typeof distRange>; res: BuildResult | null; dist: number; t: T }) {
  if (!res) return null;
  const W = 600;
  const x = (d: number) => Math.min(W, Math.max(0, (Math.log(d / range.Rp) / Math.log(range.hill / range.Rp)) * W));
  return (
    <figure>
      <svg viewBox={`0 0 ${W} 70`} className="w-full" role="img" aria-label={t('builder.zonesAlt')}>
        <rect x={0} y={20} width={x(res.rocheRigid)} height={20} className="fill-hypothesis/60" />
        <rect x={x(res.rocheRigid)} y={20} width={Math.max(0, x(res.rocheFluid) - x(res.rocheRigid))} height={20} className="fill-amber/40" />
        <rect x={x(res.rocheFluid)} y={20} width={Math.max(0, x(range.hill / 2) - x(res.rocheFluid))} height={20} className="fill-observed/40" />
        <rect x={x(range.hill / 2)} y={20} width={W - x(range.hill / 2)} height={20} className="fill-space-600" />
        <line x1={x(dist)} x2={x(dist)} y1={10} y2={50} stroke="currentColor" strokeWidth={3} className="text-ink" />
        <text x={2} y={66} className="fill-ink-muted text-[13px]">{t('builder.zoneSurface')}</text>
        <text x={W - 2} y={66} textAnchor="end" className="fill-ink-muted text-[13px]">{t('builder.zoneHill')}</text>
      </svg>
      <figcaption className="text-xs text-ink-muted">{t('builder.zonesCaption')}</figcaption>
    </figure>
  );
}

function Results({ res, pName, km, n3 }: { res: BuildResult; pName: string; km: (x: number) => string; n3: (x: number) => string }) {
  const { t } = useI18n();
  const P = res.periodDays;
  const period = P < 1 ? t('builder.hours', { n: n3(P * 24) }) : P > 365.25 ? t('builder.years', { n: n3(P / 365.25) }) : t('builder.days', { n: n3(P) });
  const status = (tone: 'good' | 'warn' | 'bad', text: string) => (
    <span className={tone === 'good' ? 'text-observed' : tone === 'warn' ? 'text-amber' : 'text-hypothesis'}><Icon name={tone === 'good' ? 'check' : 'warn'} size={16} className="mr-1.5 inline align-[-3px]" />{text}</span>
  );
  const how = (key: string, vars?: Record<string, string | number>) => (
    <details className="mt-1 text-xs text-ink-muted">
      <summary className="cursor-pointer text-accent">{t('builder.how')}</summary>
      <p className="mt-1 whitespace-pre-line">{t(`builder.formula.${key}`, vars)}</p>
    </details>
  );
  const G = constants.G.value!;
  return (
    <section aria-labelledby="b-out" className="rounded-xl border border-space-700 bg-space-900 p-4" aria-live="polite">
      <h2 id="b-out" className="text-lg font-semibold">{t('builder.results')}</h2>
      {res.insidePlanet ? <p className="mt-3 text-hypothesis">{t('builder.insidePlanet', { planet: pName })}</p> : (
        <dl className="mt-3 space-y-4 text-sm">
          <div><dt className="text-ink-muted">{t('builder.r.period')}</dt><dd className="num text-lg">{period}</dd>{how('period', { planet: pName })}</div>
          <div><dt className="text-ink-muted">{t('builder.r.density')}</dt><dd className="num text-lg">{n3(res.density)} g/cm³</dd>{how('density')}</div>
          <div><dt className="text-ink-muted">{t('builder.r.gravity')}</dt><dd className="num text-lg">{n3(res.gravity)} m/s² <span className="text-sm text-ink-muted">({t('builder.vsEarth', { pct: n3(res.gravityVsEarth * 100) })})</span></dd>{how('gravity', { G: G.toExponential(5) })}</div>
          <div><dt className="text-ink-muted">{t('builder.r.roche')}</dt><dd>{res.roche === 'inside' ? status('bad', t('builder.rocheInside')) : res.roche === 'maybe' ? status('warn', t('builder.rocheMaybe')) : status('good', t('builder.rocheSafe'))}</dd>
            <dd className="text-xs text-ink-muted">{t('builder.rocheValues', { rigid: km(res.rocheRigid), fluid: km(res.rocheFluid) })}</dd>{how('roche')}</div>
          <div><dt className="text-ink-muted">{t('builder.r.hill')}</dt><dd>{res.escapes ? status('bad', t('builder.hillOut', { planet: pName })) : status('good', t('builder.hillIn', { planet: pName }))}</dd>
            <dd className="text-xs text-ink-muted">{t('builder.hillValue', { half: km(res.hill / 2) })}</dd>{how('hill')}</div>
          <div><dt className="text-ink-muted">{t('builder.r.locked')}</dt><dd>{res.locked === 'likely' ? status('good', t('builder.lockedLikely', { moon: t(`moons.${res.lockedExample}`) })) : status('warn', t('builder.lockedUnsure'))}</dd>{how('locked')}</div>
        </dl>
      )}
    </section>
  );
}

/** Draws the preview picture onto the card (the planet photo is left out: images inside a serialised SVG cannot be drawn). */
async function drawPreviewOnCard(c: HTMLCanvasElement) {
  const svg = document.getElementById('moon-preview');
  if (!svg) return;
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.querySelectorAll('image').forEach((n) => n.remove());
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('width', '640');
  clone.setAttribute('height', '400');
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)], { type: 'image/svg+xml' }));
  try {
    const img = new Image();
    await new Promise<void>((ok, fail) => { img.onload = () => ok(); img.onerror = () => fail(new Error('svg')); img.src = url; });
    c.getContext('2d')!.drawImage(img, 560, 170, 400, 250);
  } catch {
    /* keep the card without the picture */
  } finally {
    URL.revokeObjectURL(url);
  }
}

function drawCard(c: HTMLCanvasElement, d: { name: string; planet: string; dist: string; radius: string; comp: string; res: BuildResult; n3: (x: number) => string; t: T }) {
  const g = c.getContext('2d')!;
  const { t, res, n3 } = d;
  g.fillStyle = '#0b0f17';
  g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = '#7fb8d9';
  g.lineWidth = 4;
  g.strokeRect(12, 12, c.width - 24, c.height - 24);
  g.fillStyle = '#e9eef5';
  g.font = 'bold 54px system-ui, sans-serif';
  g.fillText(d.name, 50, 95, 900);
  g.font = '26px system-ui, sans-serif';
  g.fillStyle = '#a7b1c2';
  g.fillText(t('builder.cardMoonOf', { planet: d.planet }), 50, 140);
  const P = res.periodDays;
  const period = P < 1 ? t('builder.hours', { n: n3(P * 24) }) : P > 365.25 ? t('builder.years', { n: n3(P / 365.25) }) : t('builder.days', { n: n3(P) });
  const rows: [string, string][] = [
    [t('builder.distance'), d.dist],
    [t('builder.radius'), d.radius],
    [t('builder.composition'), d.comp],
    [t('builder.r.period'), period],
    [t('builder.r.gravity'), `${n3(res.gravity)} m/s² (${t('builder.vsEarth', { pct: n3(res.gravityVsEarth * 100) })})`],
    [t('builder.r.roche'), res.roche === 'inside' ? t('builder.cardRocheInside') : res.roche === 'maybe' ? t('builder.cardRocheMaybe') : t('builder.cardRocheSafe')],
    [t('builder.r.hill'), res.escapes ? t('builder.cardHillOut') : t('builder.cardHillIn')],
    [t('builder.r.locked'), res.locked === 'likely' ? t('builder.cardLockedLikely') : t('builder.cardLockedUnsure')],
  ];
  rows.forEach(([k, v], i) => {
    const y = 195 + i * 66;
    g.font = '19px system-ui, sans-serif';
    g.fillStyle = '#a7b1c2';
    g.fillText(k, 50, y, 660);
    g.fillStyle = '#e9eef5';
    g.font = '25px system-ui, sans-serif';
    g.fillText(v, 50, y + 30, 660);
  });
  g.font = '18px system-ui, sans-serif';
  g.fillStyle = '#e8c27a';
  g.fillText(t('builder.cardFooter'), 50, c.height - 40);
}
