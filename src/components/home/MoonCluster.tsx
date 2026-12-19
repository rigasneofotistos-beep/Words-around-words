import { Link } from 'react-router-dom';
import { contentFor, imageById } from '../../content';
import { useI18n } from '../../i18n/I18nProvider';

// Home composition: six well-known moons riding a tilted orbit, like an orrery seen at an angle. Moons in front are larger
// and sharp, moons behind are smaller, dimmer and soft (depth of field); on scroll, nearer moons drift faster (parallax).
// Positions and sizes are ARTISTIC, not to scale. Full-disc photos only (the app's Europa and Triton photos show part of the disc).
const MOONS: { id: string; deg: number }[] = [
  { id: 'ganymede', deg: 78 },
  { id: 'io', deg: 140 },
  { id: 'titan', deg: 200 },
  { id: 'callisto', deg: 262 },
  { id: 'enceladus', deg: 318 },
  { id: 'moon', deg: 18 },
];
const CX = 48, CY = 50, RX = 32, RY = 13, TILT = -16; // orbit ellipse in % of the box, tilted (degrees)

function place(deg: number) {
  const a = (deg * Math.PI) / 180, t = (TILT * Math.PI) / 180;
  const ex = RX * Math.cos(a), ey = RY * Math.sin(a);
  const depth = Math.sin(a); // +1 nearest the viewer, -1 farthest
  return { x: CX + ex * Math.cos(t) - ey * Math.sin(t), y: CY + ex * Math.sin(t) + ey * Math.cos(t), depth };
}

export function MoonCluster() {
  const { t } = useI18n();
  const items = MOONS.map((m) => ({ ...m, ...place(m.deg), img: imageById(contentFor(m.id)?.image) })).filter((m) => m.img);
  const credits = [...new Set(items.map((m) => m.img!.credit))].join(' · ');
  return (
    <figure className="relative">
      <div className="relative mx-auto aspect-square w-[88%] max-w-[560px]">
        <div aria-hidden="true" className="absolute inset-[18%] rounded-full bg-[radial-gradient(circle,rgb(201_168_106/0.16),transparent_65%)] blur-2xl" />
        <svg aria-hidden="true" viewBox="0 0 100 100" className="absolute inset-0 h-full w-full overflow-visible">
          <ellipse cx={CX} cy={CY} rx={RX} ry={RY} transform={`rotate(${TILT} ${CX} ${CY})`} fill="none" stroke="#f3f2ef" strokeOpacity="0.22" strokeWidth="0.18" />
          <ellipse cx={CX} cy={CY} rx={RX * 0.62} ry={RY * 0.62} transform={`rotate(${TILT + 9} ${CX} ${CY})`} fill="none" stroke="#c9a86a" strokeOpacity="0.18" strokeWidth="0.14" strokeDasharray="0.6 1.4" />
          <ellipse cx={CX} cy={CY} rx={RX * 1.12} ry={RY * 1.5} transform={`rotate(${TILT - 7} ${CX} ${CY})`} fill="none" stroke="#f3f2ef" strokeOpacity="0.08" strokeWidth="0.12" />
        </svg>
        {items.map((m, i) => {
          const near = (m.depth + 1) / 2; // 0 far … 1 near
          const d = 11 + near * 21; // diameter, % of box
          return (
            <div key={m.id} className="moon-depth absolute" style={{ left: `${m.x}%`, top: `${m.y}%`, width: `${d}%`, zIndex: Math.round(near * 10) + 1, '--depth': (0.04 + near * 0.3).toFixed(3) } as React.CSSProperties}>
              <Link
                to={`/moon/${m.id}`}
                className="moon-float group block -translate-x-1/2 -translate-y-1/2 rounded-full focus-visible:outline-offset-4"
                style={{ animationDuration: `${9 + i * 1.3}s`, animationDelay: `${-i * 1.7}s` }}
              >
                <img
                  src={`${import.meta.env.BASE_URL}${m.img!.file.replace(/\.jpg$/, '-scene.jpg')}`}
                  alt=""
                  loading="eager"
                  className="aspect-square w-full rounded-full object-cover transition-[transform,filter] duration-500 [mask-image:radial-gradient(circle_closest-side,#000_90%,transparent_93%)] group-hover:scale-[1.08] group-hover:filter-none group-focus-visible:scale-[1.08]"
                  style={{ filter: `brightness(${(0.55 + near * 0.45).toFixed(2)}) blur(${((1 - near) * 1.6).toFixed(1)}px)`, boxShadow: `0 0 ${20 + near * 60}px -12px rgb(255 255 255 / ${(0.08 + near * 0.18).toFixed(2)})` }}
                />
                <span className="pointer-events-none absolute left-1/2 -bottom-6 -translate-x-1/2 whitespace-nowrap text-center text-[0.64rem] uppercase tracking-[0.24em] text-ink/60 transition-colors group-hover:text-ink">
                  {t(`moons.${m.id}`)}
                </span>
              </Link>
            </div>
          );
        })}
      </div>
      <figcaption className="mt-6 text-center text-[0.68rem] text-ink-muted">{t('home.clusterNote', { credits })}</figcaption>
    </figure>
  );
}
