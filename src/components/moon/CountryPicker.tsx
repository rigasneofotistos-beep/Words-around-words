import { useId, useMemo, useRef, useState } from 'react';
import type { Country } from '../../lib/geo';
import { searchKey } from '../../lib/geo';
import { useI18n } from '../../i18n/I18nProvider';

/** Searchable country picker (ARIA combobox). Matches Greek and English names, ignoring accents. */
export function CountryPicker({ countries, value, onChange }: { countries: Country[]; value: string; onChange: (id: string) => void }) {
  const { t, lang, locale } = useI18n();
  const id = useId();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const selected = countries.find((c) => c.properties.id === value);
  const name = (c: Country) => c.properties[lang];

  const results = useMemo(() => {
    const q = searchKey(query.trim());
    const list = countries
      .filter((c) => !q || searchKey(c.properties.el).includes(q) || searchKey(c.properties.en).includes(q))
      .sort((a, b) => {
        // names that START with the query first, then alphabetical
        const sa = searchKey(a.properties[lang]).startsWith(q) ? 0 : 1;
        const sb = searchKey(b.properties[lang]).startsWith(q) ? 0 : 1;
        return sa - sb || a.properties[lang].localeCompare(b.properties[lang], locale);
      });
    return list.slice(0, 8);
  }, [countries, query, lang, locale]);

  const choose = (c: Country) => {
    onChange(c.properties.id);
    setQuery('');
    setOpen(false);
  };

  return (
    <div className="relative">
      <label htmlFor={`${id}-input`} className="block text-sm text-ink-muted">
        {t('size.yourCountry')}
      </label>
      <input
        ref={inputRef}
        id={`${id}-input`}
        type="text"
        role="combobox"
        autoComplete="off"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        aria-activedescendant={open && results[active] ? `${id}-opt-${active}` : undefined}
        placeholder={selected ? name(selected) : t('size.searchCountry')}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
          setActive(0);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setOpen(true);
            setActive((a) => Math.min(a + 1, results.length - 1));
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActive((a) => Math.max(a - 1, 0));
          } else if (e.key === 'Enter' && open && results[active]) {
            e.preventDefault();
            choose(results[active]);
          } else if (e.key === 'Escape') {
            setOpen(false);
            setQuery('');
          }
        }}
        className="mt-1 w-full rounded-lg border border-space-600 bg-space-900 px-3 py-2 text-ink placeholder:text-ink focus:border-accent"
      />
      {open && (
        <ul id={`${id}-list`} role="listbox" aria-label={t('size.yourCountry')} className="absolute z-20 mt-1 max-h-72 w-full overflow-auto rounded-lg border border-space-600 bg-space-800 py-1 shadow-xl">
          {results.length === 0 && <li className="px-3 py-2 text-sm text-ink-muted">{t('size.noMatch')}</li>}
          {results.map((c, i) => (
            <li
              key={c.properties.id}
              id={`${id}-opt-${i}`}
              role="option"
              aria-selected={c.properties.id === value}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(c)}
              onMouseEnter={() => setActive(i)}
              className={`cursor-pointer px-3 py-2 text-sm ${i === active ? 'bg-space-600 text-ink' : 'text-ink'}`}
            >
              {name(c)}
              {lang === 'el' && c.properties.el !== c.properties.en && <span className="ml-2 text-xs text-ink-muted" lang="en">{c.properties.en}</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
