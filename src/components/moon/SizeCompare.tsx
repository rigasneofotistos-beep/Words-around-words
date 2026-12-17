import { useEffect, useMemo, useState } from 'react';
import { geoAzimuthalEqualArea, geoPath } from 'd3-geo';
import type { Moon } from '../../data/types';
import { moonById, planetById } from '../../data';
import { useI18n } from '../../i18n/I18nProvider';
import { save } from '../../lib/storage';
import { cityPairForDistance, defaultCountryId, homeCity, loadGeo, EARTH_RADIUS_KM, type City, type Country } from '../../lib/geo';
import { CountryPicker } from './CountryPicker';
import { capitalize } from '../../lib/format';

const W = 340;
const H = 220;

/** A tiny body drawn at true scale can be < 1 px: then we circle it so it can be found. */
function Disc({ cx, cy, r, fill, label }: { cx: number; cy: number; r: number; fill: string; label: string }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={Math.max(r, 0.6)} fill={fill} />
      {r < 4 && <circle cx={cx} cy={cy} r={10} fill="none" stroke="var(--color-amber)" strokeDasharray="3 3" />}
      <text x={cx} y={H - 6} textAnchor="middle" className="fill-ink-muted text-[11px]">{label}</text>
    </g>
  );
}

function MoonVsReference({ moon }: { moon: Moon }) {
  const { t, fmt } = useI18n();
  // Compare with our Moon; for the Moon itself, compare with Earth.
  const isMoon = moon.id === 'moon';
  const refR = isMoon ? planetById('earth')!.meanRadius.value! : moonById('moon')!.physical.meanRadius.value!;
  const refKey = isMoon ? 'earth' : 'moon';
  const R = moon.physical.meanRadius.value!;
  const maxR = Math.max(R, refR);
  const s = (H * 0.38) / maxR; // px per km
  const ratio = R / refR;

  const refName = isMoon ? t('planets.earth') : t('moons.moon');
  const sentence = capitalize(
    ratio >= 1
      ? t('size.timesRef', { of: t(`moonsOf.${moon.id}`), n: fmt(ratio, ratio < 10 ? 1 : 0), refOf: t(`moonsOf.${refKey}`) })
      : t('size.pctRef', { of: t(`moonsOf.${moon.id}`), pct: fmt(ratio * 100, ratio < 0.1 ? 1 : 0), refOf: t(`moonsOf.${refKey}`) }),
  );

  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-md" role="img" aria-label={sentence}>
        <Disc cx={W * 0.3} cy={H * 0.45} r={R * s} fill="var(--color-accent)" label={t(`moons.${moon.id}`)} />
        <Disc cx={W * 0.72} cy={H * 0.45} r={refR * s} fill="#8a93a3" label={refName} />
      </svg>
      <figcaption className="mt-1 text-sm">{sentence}</figcaption>
    </figure>
  );
}

function MoonVsCountry({ moon }: { moon: Moon }) {
  const { t, fmt, lang } = useI18n();
  const [geo, setGeo] = useState<{ countries: Country[]; cities: City[] } | null>(null);
  const [error, setError] = useState(false);
  const [countryId, setCountryId] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    loadGeo()
      .then((g) => {
        if (!alive) return;
        setGeo(g);
        setCountryId((id) => id ?? defaultCountryId(g.countries));
      })
      .catch(() => alive && setError(true));
    return () => {
      alive = false;
    };
  }, []);

  const country = geo?.countries.find((c) => c.properties.id === countryId);
  const R = moon.physical.meanRadius.value!;
  const D = 2 * R;

  const drawing = useMemo(() => {
    if (!country) return null;
    const { cx, cy } = country.properties;
    // Equal-area projection centred on the country: areas are true, so the comparison is fair.
    const unit = geoAzimuthalEqualArea().rotate([-cx, -cy]).scale(EARTH_RADIUS_KM).translate([0, 0]); // 1 unit = 1 km near the centre
    const [[x0, y0], [x1, y1]] = geoPath(unit).bounds(country);
    const extent = Math.max(x1 - x0, y1 - y0, D);
    const pxPerKm = Math.min((W / 2) * 0.88, H * 0.8) / extent;
    const proj = geoAzimuthalEqualArea()
      .rotate([-cx, -cy])
      .scale(EARTH_RADIUS_KM * pxPerKm)
      .translate([0, 0]);
    const ox = W * 0.75 - ((x0 + x1) / 2) * pxPerKm;
    const oy = H * 0.45 - ((y0 + y1) / 2) * pxPerKm;
    return { d: geoPath(proj)(country) ?? '', ox, oy, pxPerKm };
  }, [country, D]);

  const facts = useMemo(() => {
    if (!geo || !country) return null;
    const moonArea = 4 * Math.PI * R * R;
    const ratio = moonArea / country.properties.area;
    const from = homeCity(country.properties.id, geo.cities);
    const pair = from ? cityPairForDistance(D, from, geo.cities) : null;
    return { ratio, from, pair };
  }, [geo, country, R, D]);

  if (error) return <p className="text-sm text-ink-muted">{t('size.loadError')}</p>;
  if (!geo || !country || !drawing || !facts) return <p className="text-sm text-ink-muted" aria-live="polite">{t('size.loading')}</p>;

  const cname = country.properties[lang];
  const of = t(`moonsOf.${moon.id}`);
  const areaSentence = capitalize(
    facts.ratio >= 1
      ? t('size.areaTimes', { of, n: fmt(facts.ratio, facts.ratio < 10 ? 1 : 0), country: cname })
      : t('size.areaFraction', { of, n: fmt(1 / facts.ratio, 1 / facts.ratio < 10 ? 1 : 0), country: cname }),
  );

  return (
    <div>
      <div className="max-w-sm">
        <CountryPicker
          countries={geo.countries}
          value={country.properties.id}
          onChange={(id) => {
            setCountryId(id);
            save('country', id);
          }}
        />
      </div>
      <figure className="mt-4">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-md" role="img" aria-label={t('size.mapAlt', { moon: t(`moons.${moon.id}`), country: cname })}>
          <Disc cx={W * 0.25} cy={H * 0.45} r={R * drawing.pxPerKm} fill="var(--color-accent)" label={t(`moons.${moon.id}`)} />
          <g transform={`translate(${drawing.ox},${drawing.oy})`}>
            <path d={drawing.d} fill="var(--color-amber)" fillOpacity={0.85} stroke="var(--color-amber)" strokeWidth={0.5} />
          </g>
          <text x={W * 0.75} y={H - 6} textAnchor="middle" className="fill-ink-muted text-[11px]">{cname}</text>
        </svg>
        <figcaption className="mt-2 space-y-1 text-sm">
          <p>{areaSentence}</p>
          {facts.pair && facts.from && (
            <p>
              {capitalize(t('size.diameterDistance', {
                of,
                d: fmt(D, 0),
                a: facts.from[lang],
                b: facts.pair.to[lang],
                dist: fmt(facts.pair.d, 0),
              }))}
            </p>
          )}
        </figcaption>
      </figure>
      <details className="mt-3 text-xs text-ink-muted">
        <summary className="cursor-pointer text-accent">{t('size.howTitle')}</summary>
        <p className="mt-2 max-w-2xl">{t('size.howText')}</p>
      </details>
    </div>
  );
}

export function SizeCompare({ moon }: { moon: Moon }) {
  const { t } = useI18n();
  if (moon.physical.meanRadius.value == null) return null;
  return (
    <section aria-labelledby="size-h" className="panel mt-8" style={{ '--sec': '#8fd3d6' } as React.CSSProperties}>
      <h2 id="size-h" className="panel-title">{t('size.title')}</h2>
      {moon.physical.meanRadius.approximate && <p className="mt-1 text-xs text-ink-muted">{t('size.approxNote')}</p>}
      <div className="mt-4 grid gap-8 lg:grid-cols-2">
        <MoonVsReference moon={moon} />
        <MoonVsCountry moon={moon} />
      </div>
    </section>
  );
}
