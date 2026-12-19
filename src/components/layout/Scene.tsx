import type { SceneSpec } from '../../lib/scenes';

/**
 * The real photo behind the top of a page, faded into black on the left and bottom so text stays readable.
 * Decorative (aria-hidden); the credit is shown in the footer. A very slow zoom is switched off by
 * prefers-reduced-motion (global rule in index.css).
 */
export function Scene({ scene }: { scene: SceneSpec }) {
  const dim = scene.kind === 'page';
  return (
    <div aria-hidden="true" className="scene-layer grain pointer-events-none absolute inset-x-0 top-0 z-[1] h-[78vh] max-h-[980px] min-h-[520px] overflow-hidden print:hidden">
      <img
        key={scene.src}
        src={`${import.meta.env.BASE_URL}${scene.src}`}
        alt=""
        decoding="async"
        className={`scene-img absolute max-w-none object-contain ${dim ? 'opacity-60 sm:opacity-80' : 'opacity-75 sm:opacity-100'} -right-[30vw] top-[170px] h-[100vw] w-[100vw] sm:-right-[10vw] sm:top-1/2 sm:h-[min(108vh,1100px)] sm:w-[min(108vh,1100px)] sm:-translate-y-1/2`}
      />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,#000_0%,rgb(0_0_0/0.8)_25%,rgb(0_0_0/0.2)_50%,transparent_70%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(0deg,#000_0%,rgb(0_0_0/0.55)_18%,transparent_45%)]" />
      {dim && <div className="absolute inset-0 bg-black/45" />}
      <div className="absolute inset-x-0 top-0 h-28 bg-[linear-gradient(180deg,rgb(0_0_0/0.6),transparent)]" />
    </div>
  );
}
