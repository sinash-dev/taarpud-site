/**
 * Pure helpers for the timeline view. They live apart from `logic.ts` on purpose: the timeline is loaded on demand, and a
 * module that both it and the list page import would be bundled into the page chunk, which would then tie the two chunks
 * together (the build cannot name the page chunk for the first-paint preload any more).
 */

export interface YearColumn<T> { year: number; items: T[] }

/** One column for every year from `min` to `max`, including years without a case, so the axis is proportional. Items keep their order. */
export function yearColumns<T extends { y: number }>(cases: readonly T[], min: number, max: number): YearColumn<T>[] {
  const out: YearColumn<T>[] = [];
  for (let y = min; y <= max; y++) out.push({ year: y, items: cases.filter((c) => c.y === y) });
  return out;
}

/** The tallest stack of dots in any year; the plot is as tall as this against the full set, so it does not change height when filters change. */
export function tallestStack(cases: readonly { y: number }[]): number {
  const n = new Map<number, number>();
  for (const c of cases) n.set(c.y, (n.get(c.y) ?? 0) + 1);
  return Math.max(0, ...n.values());
}

/** Next dot for an arrow key in a flat list in time order: right and down go on, left and up go back, Home and End jump. Null when the key does nothing. */
export function stepIndex(key: string, i: number, n: number): number | null {
  switch (key) {
    case 'ArrowRight': case 'ArrowDown': return i < n - 1 ? i + 1 : null;
    case 'ArrowLeft': case 'ArrowUp': return i > 0 ? i - 1 : null;
    case 'Home': return n > 0 ? 0 : null;
    case 'End': return n > 0 ? n - 1 : null;
    default: return null;
  }
}
