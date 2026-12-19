import { useI18n } from '../../i18n/I18nProvider';
import { FEATURE_LIKE, PALETTES, type Level, type MoonLook, type PaletteId } from '../../lib/moonLook';
import { Icon } from '../ui/Icon';

/** Appearance choices: colour, surface features, atmosphere. Illustrative only (they change the picture, not the numbers). */
export function LookControls({ look, onChange, onShuffle, onReset }: { look: MoonLook; onChange: (l: MoonLook) => void; onShuffle: () => void; onReset: () => void }) {
  const { t } = useI18n();
  const set = <K extends keyof MoonLook>(k: K, v: MoonLook[K]) => onChange({ ...look, [k]: v });
  const like = (k: string) => t('look.like', { moon: t(`moons.${FEATURE_LIKE[k]}`) });

  const levels = (k: 'craters' | 'cracks' | 'maria' | 'volcanoes' | 'haze' | 'caps', n = 4) => (
    <div className="flex flex-wrap items-center justify-between gap-2 py-2">
      <span className="text-sm">{t(`look.${k}`)} <span className="block text-[0.7rem] text-ink-muted">{like(k)}</span></span>
      <div role="radiogroup" aria-label={t(`look.${k}`)} className="inline-flex rounded-full border border-white/15 p-0.5">
        {Array.from({ length: n }, (_, i) => (
          <button key={i} type="button" role="radio" aria-checked={look[k] === i} onClick={() => set(k, i as Level & 0)}
            className={`min-h-9 rounded-full px-3 text-xs ${look[k] === i ? 'bg-ink text-black' : 'text-ink-muted hover:text-ink'}`}>
            {t(`look.lv.${k === 'caps' ? 'caps' : k === 'haze' ? 'haze' : 'amount'}.${i}`)}
          </button>
        ))}
      </div>
    </div>
  );
  const toggle = (k: 'rays' | 'bands' | 'twoTone' | 'plumes') => (
    <label className="flex cursor-pointer items-center justify-between gap-3 py-2 text-sm">
      <span>{t(`look.${k}`)} <span className="block text-[0.7rem] text-ink-muted">{like(k)}</span></span>
      <input type="checkbox" checked={look[k]} onChange={(e) => set(k, e.target.checked)} className="h-5 w-5 accent-[var(--color-ink)]" />
    </label>
  );

  return (
    <section aria-labelledby="look-h" className="panel" style={{ '--sec': '#e8a27a' } as React.CSSProperties}>
      <h2 id="look-h" className="panel-title">{t('look.title')}</h2>
      <p className="mt-1 text-sm text-ink-muted">{t('look.intro')}</p>

      <fieldset className="mt-4">
        <legend className="text-sm">{t('look.palette')}</legend>
        <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
          {(Object.keys(PALETTES) as PaletteId[]).map((p) => (
            <label key={p} className={`flex cursor-pointer flex-col items-center gap-1 rounded-lg border p-2 text-center text-[0.7rem] ${look.palette === p ? 'border-ink' : 'border-white/10 hover:border-white/30'}`}>
              <input type="radio" name="palette" className="sr-only" checked={look.palette === p} onChange={() => set('palette', p)} />
              <span aria-hidden="true" className="h-8 w-8 rounded-full" style={{ background: `radial-gradient(circle at 32% 30%, ${PALETTES[p].light}, ${PALETTES[p].mid} 55%, ${PALETTES[p].dark})` }} />
              <span>{t(`look.pal.${p}`)}</span>
              <span className="text-ink-muted">{t('look.like', { moon: t(`moons.${PALETTES[p].like}`) })}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-4 divide-y divide-white/10">
        {levels('craters')}
        {toggle('rays')}
        {levels('maria')}
        {levels('cracks')}
        {look.cracks > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 py-2">
            <span className="text-sm">{t('look.crackColor')}</span>
            <div className="flex gap-2">
              {(['rust', 'dark', 'blue'] as const).map((c) => (
                <button key={c} type="button" aria-pressed={look.crackColor === c} onClick={() => set('crackColor', c)}
                  className={`min-h-9 rounded-full border px-3 text-xs ${look.crackColor === c ? 'border-ink text-ink' : 'border-white/15 text-ink-muted'}`}>{t(`look.cc.${c}`)}</button>
              ))}
            </div>
          </div>
        )}
        {toggle('bands')}
        {toggle('twoTone')}
        {levels('caps', 3)}
        {levels('volcanoes')}
        {toggle('plumes')}
        {levels('haze')}
        {look.haze > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 py-2">
            <span className="text-sm">{t('look.hazeColor')}</span>
            <div className="flex gap-2">
              {(['orange', 'blue'] as const).map((c) => (
                <button key={c} type="button" aria-pressed={look.hazeColor === c} onClick={() => set('hazeColor', c)}
                  className={`min-h-9 rounded-full border px-3 text-xs ${look.hazeColor === c ? 'border-ink text-ink' : 'border-white/15 text-ink-muted'}`}>{t(`look.hc.${c}`)}</button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="btn-ghost" onClick={onShuffle}><Icon name="retro" size={16} /> {t('look.shuffle')}</button>
        <button type="button" className="btn-ghost" onClick={onReset}>{t('look.reset')}</button>
      </div>
      <p className="mt-3 text-xs text-ink-muted">{t('look.note')}</p>
    </section>
  );
}
