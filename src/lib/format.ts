export function formatDate(iso: string, locale: string): string {
  const d = new Date(iso + 'T12:00:00Z');
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d);
}

/**
 * Display precision.
 * Explorer: friendly rounding (whole numbers from 100 up, else 3 significant digits).
 * Scientist: decimals matching the 1σ uncertainty (1 significant digit of σ);
 *            with no σ, up to 6 significant digits, as the source gives it.
 */
export function numberFormatOptions(value: number, sigma: number | null, level: 'explorer' | 'scientist'): Intl.NumberFormatOptions {
  if (level === 'explorer') {
    return Math.abs(value) >= 100 ? { maximumFractionDigits: 0 } : { maximumSignificantDigits: 3 };
  }
  if (sigma != null && sigma > 0) {
    const d = Math.min(6, Math.max(0, -Math.floor(Math.log10(sigma))));
    return { minimumFractionDigits: d, maximumFractionDigits: d };
  }
  return { maximumSignificantDigits: 6 };
}

/** Upper-case the first letter (for sentences that start with an interpolated name). */
export function capitalize(s: string): string {
  return s.charAt(0).toLocaleUpperCase() + s.slice(1);
}
