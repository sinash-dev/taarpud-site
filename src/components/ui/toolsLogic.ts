/** Small pure helpers and one hook shared by the tool pages (Classify, Quiz, Register, Model, Compare). */
import { useCallback, useEffect, useRef } from 'react';

/** lower-cases the first letter of a use ("Salary setting" becomes "salary setting"), but leaves acronyms alone ("CV screening") */
export const lowerFirst = (s: string) => (/^[A-Z][A-Z]/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));

export interface Fig { label: string; before: number; after: number }

/** The changed figures as one sentence per figure, from the simulation values: "Fairness 38, was 16. Trust 62, was 91." Empty when nothing moved. */
export function describeChange(figs: Fig[]): string {
  return figs
    .map((f) => ({ label: f.label, a: Math.round(f.after), b: Math.round(f.before) }))
    .filter((f) => f.a !== f.b)
    .map((f) => `${f.label} ${f.a}, was ${f.b}.`)
    .join(' ');
}

/**
 * Callback ref that moves keyboard focus to an element when it mounts, but not on the first load of the page
 * (so a deep link does not steal focus). The callback is stable, so it runs only when the element mounts.
 * Use it on a heading with tabIndex={-1}; unlike an effect it also works when AnimatePresence keeps the old step on screen first.
 */
export function useFocusOnMount<T extends HTMLElement>() {
  const first = useRef(true);
  useEffect(() => { first.current = false; }, []);
  return useCallback((el: T | null) => { if (el && !first.current) el.focus({ preventScroll: true }); }, []);
}
