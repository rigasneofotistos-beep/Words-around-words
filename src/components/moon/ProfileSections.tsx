import { useState } from 'react';
import { Link } from 'react-router-dom';
import { missionBySlug, missionSlug } from '../../lib/missions';
import { ImageZoom } from '../ui/ImageZoom';
import { Icon } from '../ui/Icon';
import type { ClaimKind } from '../../data/types';
import type { ImageRecord, Interior, MoonContent } from '../../content/types';
import { useI18n } from '../../i18n/I18nProvider';
import { ClaimTag } from '../data/ClaimTag';

const KINDS: ClaimKind[] = ['observed', 'inferred', 'hypothesis'];

function SourceLink({ url }: { url: string }) {
  const { t } = useI18n();
  let host = url;
  try {
    host = new URL(url).hostname.replace(/^www\./, '');
  } catch {
    /* keep raw */
  }
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="text-xs text-accent hover:underline">
      {t('fact.source')}: {host}
    </a>
  );
}

/** Shown only in development, so the owner can see what still awaits review. */
function DraftBadge({ review }: { review: string }) {
  const { t } = useI18n();
  if (!import.meta.env.DEV || review !== 'proposed') return null;
  return <span className="ml-2 rounded bg-amber/20 px-1.5 py-px text-[0.65rem] font-semibold text-amber">{t('review.proposed')}</span>;
}

export function Hero({ image, name }: { image: ImageRecord | undefined; name: string }) {
  const { t, lang } = useI18n();
  const [zoomed, setZoomed] = useState(false);
  if (!image) return null;
  const hd = `${import.meta.env.BASE_URL}${image.file.replace(/\.jpg$/, '-hd.jpg')}`;
  return (
    <figure className="overflow-hidden rounded-xl border border-white/10 bg-black">
      <button type="button" onClick={() => setZoomed(true)} className="group relative block w-full cursor-zoom-in" aria-label={t('zoom.open', { name })}>
      <img
        src={`${import.meta.env.BASE_URL}${image.file}`}
        alt={image.alt[lang]}
        className="mx-auto max-h-[60vh] w-auto object-contain"
        loading="eager"
        decoding="async"
      />
        <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-black/70 px-3 py-1.5 text-xs text-white opacity-80 group-hover:opacity-100">
          <Icon name="zoomIn" size={14} /> {t('zoom.label')}
        </span>
      </button>
      <ImageZoom src={hd} alt={image.alt[lang]} open={zoomed} onClose={() => setZoomed(false)} />
      <figcaption className="space-y-1 border-t border-space-700 bg-space-900 p-3 text-xs text-ink-muted">
        <p>
          <span className={`mr-2 inline-block rounded px-1.5 py-px font-semibold ${image.colour === 'true' || image.colour === 'approxTrue' ? 'bg-observed/15 text-observed' : 'bg-hypothesis/15 text-hypothesis'}`}>
            {t(`image.colour.${image.colour}`)}
          </span>
          {image.colourNote[lang]}
        </p>
        <p>
          {name} · {image.mission}
          {image.instrument ? ` (${image.instrument})` : ''} · {t('image.credit')}: {image.credit} ·{' '}
          <a href={image.pageUrl} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">{image.id}</a>
        </p>
      </figcaption>
    </figure>
  );
}

/** Style A: the photo itself is the page's scene, so here we only show its zoom button, colour note and credit. */
export function PhotoNote({ image, name }: { image: ImageRecord | undefined; name: string }) {
  const { t, lang } = useI18n();
  const [zoomed, setZoomed] = useState(false);
  if (!image) return null;
  const hd = `${import.meta.env.BASE_URL}${image.file.replace(/\.jpg$/, '-hd.jpg')}`;
  const natural = image.colour === 'true' || image.colour === 'approxTrue';
  return (
    <figure className="space-y-2 text-xs text-ink-muted">
      <button type="button" onClick={() => setZoomed(true)} className="btn-ghost text-ink" aria-label={t('zoom.open', { name })}>
        <Icon name="zoomIn" size={16} /> {t('zoom.label')}
      </button>
      <ImageZoom src={hd} alt={image.alt[lang]} open={zoomed} onClose={() => setZoomed(false)} />
      <figcaption className="max-w-md space-y-1 pt-1">
        <p>
          <span className={`mr-2 inline-block rounded-full border px-2 py-px text-[0.65rem] uppercase tracking-[0.12em] ${natural ? 'border-observed/50 text-observed' : 'border-hypothesis/50 text-hypothesis'}`}>
            {t(`image.colour.${image.colour}`)}
          </span>
          {image.colourNote[lang]}
        </p>
        <p>
          {image.mission}
          {image.instrument ? ` (${image.instrument})` : ''} · {t('image.credit')}: {image.credit} ·{' '}
          <a href={image.pageUrl} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">{image.id}</a>
        </p>
      </figcaption>
    </figure>
  );
}

export function ClaimsPanel({ content }: { content: MoonContent }) {
  const { t, lang, level } = useI18n();
  if (content.claims.length === 0) return null;
  return (
    <section aria-labelledby="claims-h" className="panel mt-8" style={{ '--sec': '#7fd3a0' } as React.CSSProperties}>
      <h2 id="claims-h" className="panel-title">{t('claims.panelTitle')}</h2>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted" aria-label={t('claims.legendLabel')}>
        {KINDS.map((k) => (
          <li key={k}><ClaimTag kind={k} /> {t(`claims.legend.${k}`)}</li>
        ))}
      </ul>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {KINDS.map((k) => {
          const list = content.claims.filter((c) => c.kind === k);
          if (list.length === 0) return null;
          return (
            <div key={k} className={`rounded-xl border-t-4 bg-space-900 p-4 ${k === 'observed' ? 'border-observed' : k === 'inferred' ? 'border-inferred' : 'border-hypothesis'}`}>
              <h3 className="mb-2"><ClaimTag kind={k} /></h3>
              <ul className="space-y-3">
                {list.map((c) => (
                  <li key={c.id} className="text-sm">
                    <p>{c.text[lang][level]}<DraftBadge review={c.review} /></p>
                    <SourceLink url={c.source} />
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-ink-muted">{t('claims.noLife')}</p>
    </section>
  );
}

const LAYER_FILL: Record<string, string> = {
  innerCore: '#d98c4a',
  outerCore: '#c06a3a',
  ironCore: '#c0703f',
  rockyCore: '#8d6e58',
  rockyMantle: '#7a5f4d',
  mantle: '#8a6a52',
  highPressureIce: '#9fb3c8',
  ocean: '#2f6fb0',
  iceShell: '#dce8f2',
  crust: '#a39a90',
};

/** Qualitative cut-away. Always labelled "schematic, not to scale". */
export function InteriorSchematic({ interior, of }: { interior: Interior; of: string }) {
  const { t } = useI18n();
  const R = 110;
  const cx = 120;
  const cy = 125;
  const layers = [...interior.layers].reverse(); // draw outer first
  // Labels on the right, one per layer, connected by leader lines.
  const labelY = (i: number) => 30 + i * (200 / Math.max(interior.layers.length, 1));
  return (
    <section aria-labelledby="interior-h" className="panel mt-8" style={{ '--sec': '#b39ddb' } as React.CSSProperties}>
      <h2 id="interior-h" className="panel-title">
        {t('interior.title')}
        <DraftBadge review={interior.review} />
      </h2>
      <figure className="mt-3">
        <svg viewBox="0 0 420 250" className="w-full max-w-lg" role="img" aria-label={t('interior.alt', { of, layers: interior.layers.map((l) => t(`interior.layer.${l.key}`)).join(', ') })}>
          {/* the uncut 3/4 of the body shows its outer layer */}
          <path
            d={`M ${cx} ${cy} L ${cx} ${cy - R} A ${R} ${R} 0 1 0 ${cx + R} ${cy} Z`}
            fill={LAYER_FILL[interior.layers[interior.layers.length - 1].key]}
            fillOpacity={0.75}
          />
          {/* the cut-away quarter shows every layer, outermost first */}
          {layers.map((l) => (
            <path
              key={l.key}
              d={`M ${cx} ${cy} L ${cx} ${cy - R * l.r} A ${R * l.r} ${R * l.r} 0 0 1 ${cx + R * l.r} ${cy} Z`}
              fill={LAYER_FILL[l.key]}
              stroke="#0b0f17"
              strokeWidth={1}
            />
          ))}
          {[...interior.layers].map((l, i) => {
            const inner = i === 0 ? 0 : interior.layers[i - 1].r;
            const mid = ((inner + l.r) / 2) * R;
            const ax = cx + mid * Math.cos(-Math.PI / 4);
            const ay = cy + mid * Math.sin(-Math.PI / 4);
            const ly = labelY(interior.layers.length - 1 - i);
            return (
              <g key={l.key}>
                <circle cx={ax} cy={ay} r={2.5} fill="#e9eef5" />
                <polyline points={`${ax},${ay} 255,${ly} 262,${ly}`} fill="none" stroke="#a7b1c2" strokeWidth={0.8} />
                <text x={266} y={ly + 4} className="fill-ink text-[14px]">{t(`interior.layer.${l.key}`)}</text>
              </g>
            );
          })}
          <text x={10} y={244} className="fill-amber text-[11px] font-semibold uppercase tracking-wider">{t('interior.schematic')}</text>
        </svg>
        <figcaption className="mt-2 max-w-2xl text-xs text-ink-muted">
          {t('interior.caption')} <SourceLink url={interior.source} />
        </figcaption>
      </figure>
    </section>
  );
}

export function DidYouKnow({ content }: { content: MoonContent }) {
  const { t, lang } = useI18n();
  if (content.didYouKnow.length === 0) return null;
  return (
    <section aria-labelledby="dyk-h" className="panel mt-8" style={{ '--sec': '#e6c46a' } as React.CSSProperties}>
      <h2 id="dyk-h" className="panel-title">{t('dyk.title')}</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {content.didYouKnow.map((d, i) => (
          <li key={i} className="flex flex-col justify-between gap-2 rounded-xl border border-space-700 bg-gradient-to-br from-space-800 to-space-900 p-4">
            <p>{d.text[lang]}</p>
            <SourceLink url={d.source} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Missions({ content }: { content: MoonContent }) {
  const { t, lang } = useI18n();
  if (content.missions.length === 0) return null;
  return (
    <section aria-labelledby="missions-h" className="panel mt-8" style={{ '--sec': '#7fb8d9' } as React.CSSProperties}>
      <h2 id="missions-h" className="panel-title">{t('missions.title')}</h2>
      <ol className="mt-4 space-y-2 border-l border-space-600 pl-4">
        {content.missions.map((m) => (
          <li key={m.name} className="relative">
            <span className="absolute -left-[21px] top-2 h-2.5 w-2.5 rounded-full bg-accent" aria-hidden="true" />
            <p>
              {missionBySlug(missionSlug(m.name)) ? (
                <Link to={`/mission/${missionSlug(m.name)}`} className="font-medium underline decoration-white/30 underline-offset-4 hover:decoration-white">{m.name}</Link>
              ) : (
                <span className="font-medium">{m.name}</span>
              )}
              {m.years && <span className="num ml-2 text-sm text-ink-muted">{m.years}</span>}
              <span className="ml-2 rounded bg-space-700 px-1.5 py-px text-xs text-ink-muted">{t(`missions.kind.${m.kind}`)}</span>
              {m.agency && <span className="ml-2 text-xs text-ink-muted">{m.agency}</span>}
            </p>
            {m.note && <p className="text-sm text-ink-muted">{m.note[lang]}</p>}
          </li>
        ))}
      </ol>
    </section>
  );
}

export type { Interior };
