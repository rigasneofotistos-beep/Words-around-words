import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import el from './el.json';
import en from './en.json';
import { load, save } from '../lib/storage';

export type Lang = 'el' | 'en';
export type Level = 'explorer' | 'scientist';

const dictionaries: Record<Lang, unknown> = { el, en };

/** Greek if the browser prefers Greek, English otherwise. */
function detectLang(): Lang {
  try {
    const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
    return langs.some((l) => l?.toLowerCase().startsWith('el')) ? 'el' : 'en';
  } catch {
    return 'el';
  }
}

function lookup(dict: unknown, key: string): unknown {
  return key.split('.').reduce<unknown>((o, k) => (o && typeof o === 'object' ? (o as Record<string, unknown>)[k] : undefined), dict);
}

type Vars = Record<string, string | number>;

type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  level: Level;
  setLevel: (l: Level) => void;
  /** Translate a key. Use {name} placeholders. If vars.count is set, picks key_one / key_other. */
  t: (key: string, vars?: Vars) => string;
  /** Like t, but returns undefined when the key is missing (for optional content). */
  tMaybe: (key: string, vars?: Vars) => string | undefined;
  /** Level-aware text: looks up key.scientist or key.explorer, falling back to the other. */
  tl: (key: string, vars?: Vars) => string;
  fmt: (n: number, digits?: number) => string;
  locale: string;
};

const I18nContext = createContext<Ctx | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => load<Lang | null>('lang', null) ?? detectLang());
  const [level, setLevelState] = useState<Level>(() => load<Level>('level', 'explorer'));

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    save('lang', l);
  }, []);
  const setLevel = useCallback((l: Level) => {
    setLevelState(l);
    save('level', l);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const value = useMemo<Ctx>(() => {
    const locale = lang === 'el' ? 'el-GR' : 'en-GB';
    const plural = new Intl.PluralRules(locale);

    const tMaybe = (key: string, vars?: Vars) => {
      const dict = dictionaries[lang];
      let raw: unknown;
      if (vars && typeof vars.count === 'number') {
        raw = lookup(dict, `${key}_${plural.select(vars.count)}`) ?? lookup(dict, `${key}_other`);
      }
      raw ??= lookup(dict, key);
      if (typeof raw !== 'string') return undefined;
      return vars ? raw.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`)) : raw;
    };
    const t = (key: string, vars?: Vars) => {
      const s = tMaybe(key, vars);
      if (s === undefined && import.meta.env.DEV) console.warn(`[i18n] missing ${lang}:${key}`);
      return s ?? key;
    };
    const other: Level = level === 'explorer' ? 'scientist' : 'explorer';
    const tl = (key: string, vars?: Vars) => tMaybe(`${key}.${level}`, vars) ?? t(`${key}.${other}`, vars);
    const fmt = (n: number, digits?: number) =>
      new Intl.NumberFormat(locale, digits == null ? { maximumSignificantDigits: 6 } : { maximumFractionDigits: digits, minimumFractionDigits: 0 }).format(n);

    return { lang, setLang, level, setLevel, t, tMaybe, tl, fmt, locale };
  }, [lang, level, setLang, setLevel]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useI18n(): Ctx {
  const c = useContext(I18nContext);
  if (!c) throw new Error('useI18n outside I18nProvider');
  return c;
}
