import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { moons, planets } from '../../data';
import { useI18n } from '../../i18n/I18nProvider';
import { searchKey } from '../../lib/geo';
import el from '../../i18n/el.json';
import en from '../../i18n/en.json';

type Item = { kind: 'moon' | 'planet'; id: string; to: string; name: string; other: string; sub: string };

/**
 * Jump straight to any moon or planet by name, in Greek or English, ignoring
 * accents. Press "/" anywhere to focus it.
 */
export function GlobalSearch() {
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const other = lang === 'el' ? 'en' : 'el';

  // Names in both languages, so a Greek student can type "Europa" and vice versa.
  const items = useMemo<Item[]>(() => {
    const tOther = (k: string) => otherDict(other, k);
    return [
      ...moons.map((m) => ({
        kind: 'moon' as const,
        id: m.id,
        to: `/moon/${m.id}`,
        name: t(`moons.${m.id}`),
        other: tOther(`moons.${m.id}`),
        sub: t('search.moonOf', { planetOf: t(`planetsOf.${m.planet}`) }),
      })),
      ...planets
        .filter((p) => (p.moonCount.value ?? 0) > 0)
        .map((p) => ({ kind: 'planet' as const, id: p.id, to: `/planet/${p.id}`, name: t(`planets.${p.id}`), other: tOther(`planets.${p.id}`), sub: t('search.planet') })),
    ];
  }, [t, other]);

  const results = useMemo(() => {
    const q = searchKey(query.trim());
    if (!q) return [];
    return items
      .filter((i) => searchKey(i.name).includes(q) || searchKey(i.other).includes(q))
      .sort((a, b) => {
        const sa = searchKey(a.name).startsWith(q) || searchKey(a.other).startsWith(q) ? 0 : 1;
        const sb = searchKey(b.name).startsWith(q) || searchKey(b.other).startsWith(q) ? 0 : 1;
        return sa - sb || a.name.localeCompare(b.name);
      })
      .slice(0, 8);
  }, [items, query]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      const typing = el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);
      if (e.key === '/' && !typing) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const go = (i: Item) => {
    navigate(i.to);
    setQuery('');
    setOpen(false);
    inputRef.current?.blur();
  };

  const showList = open && query.trim() !== '';

  return (
    <div className="relative w-full sm:w-56" role="search">
      <label htmlFor={`${id}-q`} className="sr-only">{t('search.label')}</label>
      <svg aria-hidden="true" viewBox="0 0 20 20" className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted">
        <circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M13 13 L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <input
        ref={inputRef}
        id={`${id}-q`}
        type="search"
        role="combobox"
        autoComplete="off"
        aria-expanded={showList}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        aria-activedescendant={showList && results[active] ? `${id}-opt-${active}` : undefined}
        placeholder={t('search.placeholder')}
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
            setActive((a) => Math.min(a + 1, results.length - 1));
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActive((a) => Math.max(a - 1, 0));
          } else if (e.key === 'Enter' && results[active]) {
            e.preventDefault();
            go(results[active]);
          } else if (e.key === 'Escape') {
            setQuery('');
            setOpen(false);
          }
        }}
        className="min-h-9 w-full rounded-lg border border-space-600 bg-space-900 py-1.5 pl-8 pr-3 text-sm text-ink placeholder:text-ink-muted focus:border-accent"
      />
      {showList && (
        <ul id={`${id}-list`} role="listbox" aria-label={t('search.results')} className="absolute right-0 z-50 mt-1 max-h-80 w-full min-w-64 overflow-auto rounded-lg border border-space-600 bg-space-800 py-1 shadow-xl">
          {results.length === 0 && <li className="px-3 py-2 text-sm text-ink-muted">{t('search.none')}</li>}
          {results.map((r, i) => (
            <li
              key={`${r.kind}-${r.id}`}
              id={`${id}-opt-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => go(r)}
              onMouseEnter={() => setActive(i)}
              className={`cursor-pointer px-3 py-2 ${i === active ? 'bg-space-600' : ''}`}
            >
              <span className="block text-sm text-ink">{r.name}</span>
              <span className="block text-xs text-ink-muted">{r.sub}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** A name in the other language, for cross-language search. */
function otherDict(lang: 'el' | 'en', key: string): string {
  const d: unknown = lang === 'el' ? el : en;
  const v = key.split('.').reduce<unknown>((o, k) => (o && typeof o === 'object' ? (o as Record<string, unknown>)[k] : undefined), d);
  return typeof v === 'string' ? v : '';
}
