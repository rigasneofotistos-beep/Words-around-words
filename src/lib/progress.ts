// Student progress (visited moons now; quiz results and badges in Phase 4).
// Stored only in this browser via storage.ts.
import { load, save } from './storage';

export function visitedMoons(): string[] {
  const v = load<unknown>('visited', []);
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
}

export function markVisited(moonId: string): void {
  const v = visitedMoons();
  if (!v.includes(moonId)) save('visited', [...v, moonId]);
}
