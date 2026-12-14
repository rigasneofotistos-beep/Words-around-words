import { useI18n, type Lang, type Level } from '../../i18n/I18nProvider';

function Segmented<T extends string>({ label, value, options, onChange }: {
  label: string;
  value: T;
  options: { value: T; label: string; lang?: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-lg border border-space-600 bg-space-900 p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          lang={o.lang}
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={`min-h-9 rounded-md px-2.5 text-sm font-medium transition-colors ${
            value === o.value ? 'bg-space-600 text-ink' : 'text-ink-muted hover:text-ink'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function LangToggle() {
  const { lang, setLang, t } = useI18n();
  return (
    <Segmented<Lang>
      label={t('settings.language')}
      value={lang}
      onChange={setLang}
      options={[
        { value: 'el', label: 'ΕΛ', lang: 'el' },
        { value: 'en', label: 'EN', lang: 'en' },
      ]}
    />
  );
}

export function LevelToggle() {
  const { level, setLevel, t } = useI18n();
  return (
    <Segmented<Level>
      label={t('settings.level')}
      value={level}
      onChange={setLevel}
      options={[
        { value: 'explorer', label: t('settings.explorer') },
        { value: 'scientist', label: t('settings.scientist') },
      ]}
    />
  );
}
