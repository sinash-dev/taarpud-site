import type { PipKind } from './Pip';

/** One pip per action: the first `done` are solid, the rest open. Same numbers as `progressOf()` in lib/register.ts. */
export function actionPips(p: { done: number; total: number }): PipKind[] {
  return Array.from({ length: p.total }, (_, i) => (i < p.done ? 'solid' : 'open'));
}

/** "0 of 4": the count written out, so the pips never carry it alone. */
export function actionsText(p: { done: number; total: number }): string {
  return `${p.done} of ${p.total}`;
}
