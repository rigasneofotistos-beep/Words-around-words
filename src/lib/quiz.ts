// Quiz questions are GENERATED, never hand-written facts:
//  - numbers come from src/data (JPL), so answers always match the profiles;
//  - "evidence" questions use claims the owner has approved (review: "approved").
// Each question carries an explanation built from the same data.
import { moons, planetById } from '../data';
import type { Moon, PlanetId } from '../data/types';
import { allContent, contentFor, imageById } from '../content';
import type { Claim, MoonTag } from '../content/types';
import evidenceQuestions from '../content/evidenceQuestions.json';

const EVQ = evidenceQuestions as unknown as Record<string, { en: string; el: string }>;
/** Minimum length of every quiz (owner's rule, 2026-12-17). */
export const MIN_QUESTIONS = 10;

export type Choice = { id: string; label: Label };
/** A label is an i18n key + params, resolved in the UI (so questions work in both languages). */
export type Label = { key: string; params?: Record<string, string | number> };

export type Question =
  | { type: 'mc'; id: string; prompt: Label; choices: Choice[]; answer: string; explain: Label; imageId?: string }
  | { type: 'tf'; id: string; prompt: Label; answer: boolean; explain: Label }
  | { type: 'order'; id: string; prompt: Label; items: Choice[]; answer: string[]; explain: Label }
  | { type: 'slider'; id: string; prompt: Label; min: number; max: number; step: number; answer: number; tolerance: number; explain: Label };

export type Theme = 'ocean' | 'volcanic' | 'irregular' | 'evidence';
export const THEMES: { id: Theme; tag?: MoonTag; needVisits: number }[] = [
  { id: 'ocean', tag: 'ocean', needVisits: 3 },
  { id: 'irregular', tag: 'irregular', needVisits: 3 },
  { id: 'volcanic', tag: 'volcanic', needVisits: 1 },
  { id: 'evidence', needVisits: 5 },
];

// --- deterministic random (seeded), so a quiz can be retried with the same questions ---
function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}
const shuffle = <T,>(a: T[], r: () => number) => {
  const x = [...a];
  for (let i = x.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [x[i], x[j]] = [x[j], x[i]];
  }
  return x;
};
const R = (m: Moon) => m.physical.meanRadius.value;
const moonLabel = (id: string): Label => ({ key: `moons.${id}` });
const sized = moons.filter((m) => R(m) != null);
const approvedClaims = (m: Moon): Claim[] => (contentFor(m.id)?.claims ?? []).filter((c) => c.review === 'approved');
/** Claims usable in the evidence quiz: approved, not flagged for re-check, and with a neutral hand-written question. */
const quizClaims = (m: Moon): Claim[] => approvedClaims(m).filter((c) => !c.recheck && EVQ[c.id]);
const P = (m: Moon) => m.orbit.period.value;
const A = (m: Moon) => m.orbit.semiMajorAxis.value;
const G = (m: Moon) => m.physical.surfaceGravity.value;
const far = (x: number, y: number, k: number) => Math.abs(x - y) / Math.max(x, y) > k;

// --- generators ---
function qPlanet(m: Moon, r: () => number): Question {
  const others = shuffle((['mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'earth'] as PlanetId[]).filter((p) => p !== m.planet), r).slice(0, 3);
  return {
    type: 'mc', id: `planet-${m.id}`, prompt: { key: 'quiz.q.planet', params: { moon: `@moons.${m.id}` } },
    choices: shuffle([m.planet, ...others], r).map((p) => ({ id: p, label: { key: `planets.${p}` } })),
    answer: m.planet, explain: { key: 'quiz.e.planet', params: { moon: `@moons.${m.id}`, planet: `@planets.${m.planet}` } },
  };
}

function qBigger(m: Moon, r: () => number): Question | null {
  if (R(m) == null) return null;
  const pool = sized.filter((o) => o.id !== m.id && Math.abs(R(o)! - R(m)!) / R(m)! > 0.1);
  if (!pool.length) return null;
  const o = pool[Math.floor(r() * pool.length)];
  const bigger = R(m)! > R(o)!;
  return {
    type: 'tf', id: `bigger-${m.id}-${o.id}`, prompt: { key: 'quiz.q.bigger', params: { a: `@moons.${m.id}`, b: `@moons.${o.id}` } }, answer: bigger,
    explain: { key: 'quiz.e.bigger', params: { a: `@moons.${m.id}`, b: `@moons.${o.id}`, da: Math.round(2 * R(m)!), db: Math.round(2 * R(o)!) } },
  };
}

function qOrder(pool: Moon[], r: () => number, id: string): Question | null {
  const cand = shuffle(pool.filter((m) => R(m) != null), r);
  const pick: Moon[] = [];
  for (const m of cand) if (pick.length < 4 && pick.every((p) => Math.abs(R(p)! - R(m)!) / Math.max(R(p)!, R(m)!) > 0.08)) pick.push(m);
  if (pick.length < 3) return null;
  const answer = [...pick].sort((a, b) => R(b)! - R(a)!).map((m) => m.id);
  return {
    type: 'order', id, prompt: { key: 'quiz.q.order' }, items: pick.map((m) => ({ id: m.id, label: moonLabel(m.id) })), answer,
    explain: { key: 'quiz.e.order', params: { list: answer.map((x) => `@moons.${x}|${Math.round(2 * R(moons.find((m) => m.id === x)!)!)}`).join(';') } },
  };
}

function qImage(m: Moon, r: () => number): Question | null {
  const img = imageById(contentFor(m.id)?.image);
  if (!img) return null;
  const others = shuffle(moons.filter((o) => o.id !== m.id && imageById(contentFor(o.id)?.image)), r).slice(0, 2);
  return {
    type: 'mc', id: `image-${m.id}`, prompt: { key: 'quiz.q.image' }, imageId: img.id,
    choices: shuffle([m, ...others], r).map((o) => ({ id: o.id, label: moonLabel(o.id) })), answer: m.id,
    explain: { key: 'quiz.e.image', params: { moon: `@moons.${m.id}`, mission: img.mission } },
  };
}

/** "How many <moon>s fit across <planet>?" — answer = planet diameter / moon diameter. */
function qSlider(m: Moon): Question | null {
  const p = planetById(m.planet);
  const rp = p?.meanRadius.value;
  if (!rp || R(m) == null) return null;
  const ratio = rp / R(m)!;
  if (ratio > 200) return null;
  const max = ratio < 10 ? 10 : ratio < 50 ? 50 : 200;
  return {
    type: 'slider', id: `fit-${m.id}`, prompt: { key: 'quiz.q.fit', params: { moon: `@moons.${m.id}`, planet: `@planets.${m.planet}` } },
    min: 1, max, step: max <= 10 ? 0.5 : 1, answer: Math.round(ratio * 10) / 10, tolerance: Math.max(0.5, ratio * 0.15),
    explain: { key: 'quiz.e.fit', params: { moon: `@moons.${m.id}`, planet: `@planets.${m.planet}`, dp: Math.round(2 * rp), dm: Math.round(2 * R(m)!), n: Math.round(ratio * 10) / 10 } },
  };
}

/** Evidence question. The prompt is a NEUTRAL hand-written question (evidenceQuestions.json), never the claim text,
 *  so the wording cannot give the answer away. The claim text is shown only in the explanation. */
function qEvidence(m: Moon, r: () => number, skip: Set<string>): Question | null {
  const cl = quizClaims(m).filter((c) => !skip.has(`evidence-${c.id}`));
  return cl.length ? qClaim(m, cl[Math.floor(r() * cl.length)]) : null;
}
function qClaim(m: Moon, c: Claim): Question {
  return {
    type: 'mc', id: `evidence-${c.id}`, prompt: { key: 'quiz.q.evidence', params: { moon: `@moons.${m.id}`, question: `?${c.id}` } },
    choices: (['observed', 'inferred', 'hypothesis'] as const).map((k) => ({ id: k, label: { key: `quiz.know.${k}` } })), answer: c.kind,
    explain: { key: `quiz.e.evidence_${c.kind}`, params: { claim: `#${m.id}#${c.id}` } },
  };
}

/** "How long does <moon> take to go once around <planet>?" Wrong options are other moons' periods. */
function qPeriod(m: Moon, r: () => number): Question | null {
  const p = P(m);
  if (p == null) return null;
  const opts: number[] = [p];
  for (const o of shuffle(moons, r)) {
    const q = P(o);
    if (opts.length < 4 && q != null && opts.every((x) => far(x, q, 0.35))) opts.push(q);
  }
  if (opts.length < 4) return null;
  const lbl = (d: number) => ({ key: d < 2 ? 'quiz.c.hours' : 'quiz.c.days', params: { n: d < 2 ? Math.round(d * 24 * 10) / 10 : Math.round(d * 10) / 10 } });
  return {
    type: 'mc', id: `period-${m.id}`, prompt: { key: 'quiz.q.period', params: { moon: `@moons.${m.id}`, moonOf: `@moonsOf.${m.id}`, planet: `@planets.${m.planet}`, planetOf: `@planetsOf.${m.planet}` } },
    choices: shuffle(opts, r).map((d) => ({ id: String(d), label: lbl(d) })), answer: String(p),
    explain: { key: 'quiz.e.period', params: { moon: `@moons.${m.id}`, d: Math.round(p * 100) / 100 } },
  };
}

/** True/false: <a> is closer to its planet than <b> (same planet). */
function qCloser(m: Moon, r: () => number): Question | null {
  if (A(m) == null) return null;
  const pool = moons.filter((o) => o.planet === m.planet && o.id !== m.id && A(o) != null && far(A(o)!, A(m)!, 0.15));
  if (!pool.length) return null;
  const o = pool[Math.floor(r() * pool.length)];
  return {
    type: 'tf', id: `closer-${m.id}-${o.id}`, prompt: { key: 'quiz.q.closer', params: { a: `@moons.${m.id}`, b: `@moons.${o.id}`, planet: `@planets.${m.planet}`, planetTo: `@planetsTo.${m.planet}` } },
    answer: A(m)! < A(o)!,
    explain: { key: 'quiz.e.closer', params: { a: `@moons.${m.id}`, b: `@moons.${o.id}`, da: Math.round(A(m)!), db: Math.round(A(o)!) } },
  };
}

/** True/false: you would weigh less on <a> than on <b>. Uses surface gravity (data), never invented. */
function qGravity(m: Moon, r: () => number): Question | null {
  if (G(m) == null) return null;
  const pool = moons.filter((o) => o.id !== m.id && G(o) != null && far(G(o)!, G(m)!, 0.25));
  if (!pool.length) return null;
  const o = pool[Math.floor(r() * pool.length)];
  return {
    type: 'tf', id: `gravity-${m.id}-${o.id}`, prompt: { key: 'quiz.q.gravity', params: { a: `@moons.${m.id}`, b: `@moons.${o.id}`, aOn: `@moonsOn.${m.id}`, bOn: `@moonsOn.${o.id}` } },
    answer: G(m)! < G(o)!,
    explain: { key: 'quiz.e.gravity', params: { a: `@moons.${m.id}`, b: `@moons.${o.id}`, ga: Math.round(G(m)! * 100) / 100, gb: Math.round(G(o)! * 100) / 100 } },
  };
}

/** "When was <moon> discovered?" Wrong options are other moons' discovery years, at least 15 years apart. */
function qDiscovery(m: Moon, r: () => number): Question | null {
  const y = m.discovery.year;
  if (y == null) return null;
  const opts: number[] = [y];
  for (const o of shuffle(moons, r)) {
    const q = o.discovery.year;
    if (opts.length < 4 && q != null && opts.every((x) => Math.abs(x - q) >= 15)) opts.push(q);
  }
  if (opts.length < 4) return null;
  return {
    type: 'mc', id: `discovery-${m.id}`, prompt: { key: 'quiz.q.discovery', params: { moon: `@moons.${m.id}`, moonOf: `@moonsOf.${m.id}` } },
    choices: shuffle(opts, r).map((x) => ({ id: String(x), label: { key: 'quiz.c.year', params: { n: String(x) } } })), answer: String(y),
    explain: { key: 'quiz.e.discovery', params: { moon: `@moons.${m.id}`, year: m.discovery.yearText ?? String(y), who: m.discovery.discoverer ?? '' } },
  };
}

const dedupe = (qs: (Question | null)[], max = 12): Question[] => {
  const seen = new Set<string>();
  return qs.filter((q): q is Question => !!q && !seen.has(q.id) && !!seen.add(q.id)).slice(0, max);
};

// --- quizzes ---
export function moonQuiz(moonId: string, seed = 1): Question[] {
  const m = moons.find((x) => x.id === moonId);
  if (!m) return [];
  const r = rng(seed + moonId.length * 97);
  const same = moons.filter((x) => x.planet === m.planet);
  const used = new Set<string>();
  const ev = () => { const q = qEvidence(m, r, used); if (q) used.add(q.id); return q; };
  const core = [qPlanet(m, r), qImage(m, r), qBigger(m, r), qPeriod(m, r), qCloser(m, r), qSlider(m), qGravity(m, r), qDiscovery(m, r), ev(), ev(), ev(),
    same.length >= 3 ? qOrder(same, r, `order-${m.planet}`) : qOrder(sized, r, `order-any-${m.id}`)];
  let qs = dedupe(core);
  // Top up to the minimum with more comparisons and evidence questions from the same planet's moons.
  for (let i = 0; qs.length < MIN_QUESTIONS && i < 40; i++) {
    const o = same[Math.floor(r() * same.length)];
    const extra = [qBigger(m, r), qGravity(m, r), qCloser(m, r), o.id !== m.id ? qEvidence(o, r, used) : null][i % 4];
    if (extra?.type === 'mc' && extra.id.startsWith('evidence-')) used.add(extra.id);
    qs = dedupe([...qs, extra]);
  }
  return qs;
}

export function themeMoons(theme: Theme): Moon[] {
  const def = THEMES.find((t) => t.id === theme)!;
  if (!def.tag) return moons.filter((m) => quizClaims(m).length > 0);
  return moons.filter((m) => contentFor(m.id)?.tags.includes(def.tag!));
}

export function themeQuiz(theme: Theme, seed = 1): Question[] {
  const r = rng(seed * 31 + theme.length);
  const pool = themeMoons(theme);
  // Candidates from every moon in the theme; small themes (e.g. volcanoes = Io) still get a full quiz.
  const cand: (Question | null)[] = [];
  for (const m of pool) {
    for (const c of quizClaims(m)) cand.push(qClaim(m, c));
    if (theme !== 'evidence') cand.push(qImage(m, r), qPlanet(m, r), qSlider(m), qPeriod(m, r), qGravity(m, r), qDiscovery(m, r), qBigger(m, r));
  }
  const qs = shuffle(cand.filter((q): q is Question => !!q), r).slice(0, 11);
  const ord = theme !== 'evidence' ? qOrder(pool.length >= 3 ? pool : sized, r, `order-theme-${theme}`) : null;
  if (ord) qs.push(ord);
  const seen = new Set<string>();
  return qs.filter((q) => !seen.has(q.id) && !!seen.add(q.id));
}

export function isCorrect(q: Question, given: unknown): boolean {
  switch (q.type) {
    case 'mc': return given === q.answer;
    case 'tf': return given === q.answer;
    case 'order': return Array.isArray(given) && given.join() === q.answer.join();
    case 'slider': return typeof given === 'number' && Math.abs(given - q.answer) <= q.tolerance;
  }
}

/** Resolve a claim reference "#moonId#claimId" to the claim (for evidence prompts). */
export function claimRef(ref: string): Claim | undefined {
  const [, moonId, claimId] = ref.split('#');
  return allContent().find((c) => c.id === moonId)?.claims.find((c) => c.id === claimId);
}
