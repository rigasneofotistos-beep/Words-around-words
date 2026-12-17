import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../../i18n/I18nProvider';
import { Icon } from './Icon';

const MIN = 1;
const MAX = 8;
const clamp = (v: number) => Math.min(MAX, Math.max(MIN, v));

/**
 * Full-screen image viewer: buttons, mouse wheel, drag to pan, two-finger pinch.
 * Uses the native <dialog> (Esc closes, focus is trapped by the browser).
 */
export function ImageZoom({ src, alt, open, onClose }: { src: string; alt: string; open: boolean; onClose: () => void }) {
  const { t } = useI18n();
  const ref = useRef<HTMLDialogElement>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ d: number; z: number } | null>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      setZoom(1);
      setPan({ x: 0, y: 0 });
    } else if (!open && d.open) d.close();
  }, [open]);

  const setZ = (z: number) => {
    const nz = clamp(z);
    setZoom(nz);
    if (nz === 1) setPan({ x: 0, y: 0 });
  };

  const onPointerDown = (e: React.PointerEvent) => {
    (e.target as Element).setPointerCapture?.(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinch.current = { d: Math.hypot(a.x - b.x, a.y - b.y), z: zoom };
    }
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2 && pinch.current) {
      const [a, b] = [...pointers.current.values()];
      setZ((pinch.current.z * Math.hypot(a.x - b.x, a.y - b.y)) / pinch.current.d);
    } else if (pointers.current.size === 1 && zoom > 1) {
      setPan((p) => ({ x: p.x + (e.clientX - prev.x) / zoom, y: p.y + (e.clientY - prev.y) / zoom }));
    }
  };
  const onPointerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
  };

  const btn = 'flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white hover:bg-black/80';

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label={alt}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-black p-0 text-white backdrop:bg-black/90"
    >
      <div
        className="relative h-full w-full touch-none select-none overflow-hidden"
        onWheel={(e) => setZ(zoom * (e.deltaY < 0 ? 1.15 : 1 / 1.15))}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onDoubleClick={() => setZ(zoom > 1 ? 1 : 2.5)}
        style={{ cursor: zoom > 1 ? 'grab' : 'zoom-in' }}
      >
        <img
          src={src}
          alt={alt}
          draggable={false}
          className="absolute inset-0 m-auto max-h-full max-w-full object-contain"
          style={{ transform: `scale(${zoom}) translate(${pan.x}px, ${pan.y}px)`, transition: pinch.current ? 'none' : 'transform 80ms' }}
        />
      </div>
      <div className="absolute right-4 top-4 flex gap-2">
        <button type="button" className={btn} onClick={() => setZ(zoom * 1.5)} aria-label={t('zoom.in')}><Icon name="zoomIn" /></button>
        <button type="button" className={btn} onClick={() => setZ(zoom / 1.5)} aria-label={t('zoom.out')}><Icon name="zoomOut" /></button>
        <button type="button" className={btn} onClick={onClose} aria-label={t('zoom.close')} autoFocus><Icon name="x" /></button>
      </div>
      <p className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1 text-xs text-white/80">
        <span className="num">{Math.round(zoom * 100)}%</span> · {t('zoom.hint')}
      </p>
    </dialog>
  );
}
