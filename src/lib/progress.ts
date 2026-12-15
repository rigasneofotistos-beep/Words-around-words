// Student progress: visited moons, quiz results, badges.
// Stored only in this browser via storage.ts (no accounts, nothing sent anywhere).
import { load, save, remove } from './storage';
import { moons } from '../data';
import { contentFor } from '../content';
import { THEMES, themeMoons, type Theme } from './quiz';

export function visitedMoons(): string[] {
  const v = load<unknown>('visited', []);
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
}

export function markVisited(moonId: string): void {
  const v = visitedMoons();
  if (!v.includes(moonId)) save('visited', [...v, moonId]);
}

/** Best result per quiz id ("moon:europa", "theme:ocean"). */
export type QuizResult = { best: number; total: number; date: string };
export function quizResults(): Record<string, QuizResult> {
  const r = load<unknown>('quiz', {});
  return r && typeof r === 'object' && !Array.isArray(r) ? (r as Record<string, QuizResult>) : {};
}
export function saveQuizResult(quizId: string, score: number, total: number): void {
  const all = quizResults();
  const prev = all[quizId];
  if (!prev || score > prev.best) all[quizId] = { best: score, total, date: new Date().toISOString().slice(0, 10) };
  save('quiz', all);
}

export function resetProgress(): void {
  remove('visited');
  remove('quiz');
  remove('created');
}

// --- unlocking ---
export const moonQuizUnlocked = (moonId: string, visited = visitedMoons()) => visited.includes(moonId);

export function themeProgress(theme: Theme, visited = visitedMoons()) {
  const def = THEMES.find((t) => t.id === theme)!;
  const pool = themeMoons(theme).map((m) => m.id);
  const have = pool.filter((id) => visited.includes(id)).length;
  const need = Math.min(def.needVisits, pool.length);
  return { have, need, unlocked: have >= need, pool };
}

// --- badges (computed from progress, never stored separately) ---
export type Badge = { id: string; earned: boolean; progress?: [number, number] };
export function badges(): Badge[] {
  const v = visitedMoons();
  const q = quizResults();
  const perfect = Object.values(q).filter((r) => r.best === r.total && r.total > 0).length;
  const planets = ['mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
  const planetDone = planets.filter((p) => moons.filter((m) => m.planet === p).every((m) => v.includes(m.id)));
  const withContent = moons.filter((m) => contentFor(m.id));
  return [
    { id: 'firstStep', earned: v.length >= 1, progress: [Math.min(v.length, 1), 1] },
    { id: 'explorer5', earned: v.length >= 5, progress: [Math.min(v.length, 5), 5] },
    { id: 'explorer15', earned: v.length >= 15, progress: [Math.min(v.length, 15), 15] },
    { id: 'allMoons', earned: v.length >= withContent.length, progress: [Math.min(v.length, withContent.length), withContent.length] },
    { id: 'planetTour', earned: planetDone.length >= 1, progress: [planetDone.length, planets.length] },
    { id: 'firstQuiz', earned: Object.keys(q).length >= 1 },
    { id: 'perfect', earned: perfect >= 1 },
    { id: 'evidenceDetective', earned: (q['theme:evidence']?.best ?? 0) >= Math.ceil((q['theme:evidence']?.total ?? 1) * 0.8) && !!q['theme:evidence'] },
    { id: 'oceanHunter', earned: !!q['theme:ocean'] },
  ];
}
