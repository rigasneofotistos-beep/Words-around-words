import { Link } from 'react-router-dom';
import { contentFor, imageById } from '../../content';
import { useI18n } from '../../i18n/I18nProvider';

// Six well-known moons (full-disc photos only: the app's Europa and Triton photos show part of the disc) for the home page composition. Positions/sizes are artistic (in % of the box), NOT to scale.
const MOONS: { id: string; x: number; y: number; d: number; float: number }[] = [
  { id: 'ganymede', x: 55, y: 4, d: 42, float: 11 },
  { id: 'io', x: 13, y: 7, d: 30, float: 9 },
  { id: 'titan', x: 3, y: 47, d: 34, float: 13 },
  { id: 'callisto', x: 41, y: 44, d: 18, float: 8 },
  { id: 'moon', x: 66, y: 56, d: 28, float: 12 },
  { id: 'enceladus', x: 39, y: 70, d: 16, float: 10 },
];

export function MoonCluster() {
  const { t } = useI18n();
  const items = MOONS.map((m) => ({ ...m, img: imageById(contentFor(m.id)?.image) })).filter((m) => m.img);
  const credits = [...new Set(items.map((m) => m.img!.credit))].join(' · ');
  return (
    <figure className="relative">
      <div className="relative mx-auto aspect-square w-full max-w-[560px]" data-parallax="0.12">
        {items.map((m, i) => (
          <Link
            key={m.id}
            to={`/moon/${m.id}`}
            className="moon-float group absolute block rounded-full focus-visible:outline-offset-4"
            style={{ left: `${m.x}%`, top: `${m.y}%`, width: `${m.d}%`, animationDuration: `${m.float}s`, animationDelay: `${-i * 1.7}s` }}
          >
            <img
              src={`${import.meta.env.BASE_URL}${m.img!.file.replace(/\.jpg$/, '-scene.jpg')}`}
              alt=""
              loading="eager"
              className="aspect-square w-full rounded-full object-cover shadow-[0_0_60px_-10px_rgb(255_255_255/0.18)] transition-transform duration-500 [mask-image:radial-gradient(circle_closest-side,#000_90%,transparent_93%)] group-hover:scale-[1.06] group-focus-visible:scale-[1.06]"
            />
            <span className="pointer-events-none absolute inset-x-0 -bottom-6 text-center text-[0.68rem] uppercase tracking-[0.22em] text-ink/70 transition-colors group-hover:text-ink">
              {t(`moons.${m.id}`)}
            </span>
          </Link>
        ))}
      </div>
      <figcaption className="mt-8 text-center text-[0.68rem] text-ink-muted">{t('home.clusterNote', { credits })}</figcaption>
    </figure>
  );
}
