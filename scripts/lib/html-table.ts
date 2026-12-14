// Minimal HTML table reader for the JPL SSD pages (they leave <td> unclosed,
// so we split on the opening tags instead of using a strict parser).

const ENTITIES: Record<string, string> = {
  '&nbsp;': ' ',
  '&plusmn;': '±',
  '&amp;': '&',
  '&times;': '×',
  '&omega;': 'ω',
  '&lt;': '<',
  '&gt;': '>',
};

export function stripTags(s: string): string {
  return s
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z]+;/g, (e) => ENTITIES[e] ?? ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tables(html: string): string[] {
  return [...html.matchAll(/<table[\s\S]*?<\/table>/g)].map((m) => m[0]);
}

export function rows(html: string): string[][] {
  return [...html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map((m) =>
    m[1]
      .split(/<t[dh][^>]*>/)
      .slice(1)
      .map(stripTags),
  );
}

/** Parse a number; returns null for blanks, "n/a", "-" etc. */
export function num(s: string | undefined): number | null {
  if (s == null) return null;
  const t = s.replace(/,/g, '').trim();
  if (t === '' || /^(n\/a|-+|—)$/i.test(t)) return null;
  const v = Number(t.replace(/\.$/, ''));
  return Number.isFinite(v) ? v : null;
}

/** JPL planet table cells look like "2440.53 [D] ±0.04" */
export function valueRefSigma(s: string): { value: number | null; ref: string | null; sigma: number | null } {
  const m = s.match(/^\s*([-+]?[\d.]+)\s*(?:\[([^\]]+)\])?\s*(?:±\s*([\d.]+))?/);
  if (!m) return { value: null, ref: null, sigma: null };
  return { value: num(m[1]), ref: m[2] ?? null, sigma: num(m[3]) };
}
