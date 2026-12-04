/** Pure helpers of the Team training page (no DOM: the node test environment runs them). */
import { QUIZ_BY_ID } from '../../data/quizzes';
import { TRACK_BY_ID } from '../../data/tracks';
import type { LearnerRecord, TeamPlan } from '../../lib/team';

/** Minutes of one track: the sum of the minutes of its steps, as the track cards state them. */
export const trackMinutes = (id: string) => TRACK_BY_ID[id].steps.reduce((a, s) => a + s.min, 0);

/** The page's own estimate for a plan: the track minutes plus 4 minutes for each quiz. */
export const planMinutes = (p: Pick<TeamPlan, 'tracks' | 'quizzes'>) => p.tracks.reduce((a, id) => a + trackMinutes(id), 0) + p.quizzes.length * 4;

/** What a plan holds, for the live summary beside the pickers. */
export function planSummary(p: Pick<TeamPlan, 'tracks' | 'quizzes'>) {
  return { tracks: p.tracks.length, quizzes: p.quizzes.length, minutes: planMinutes(p) };
}

/** "1 track", "2 tracks". */
export const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/* ---------------------------------------------------------------- completion grid */

export type CellState = 'full' | 'part' | 'zero' | 'none';
export interface HeatCol { kind: 'track' | 'quiz'; id: string; title: string }
export interface HeatCell { state: CellState; /** the words shown in the cell: always present, colour is never alone */ text: string }

/** The records of one plan, in the order they were given. Records of different plans never share a grid. */
export function groupByPlan(records: readonly LearnerRecord[]) {
  const m = new Map<string, LearnerRecord[]>();
  for (const r of records) m.set(r.planId, [...(m.get(r.planId) ?? []), r]);
  return [...m.entries()].map(([planId, rs]) => ({ planId, plan: rs[0].plan, records: rs }));
}

/** Columns of one plan's grid: its tracks, then its quizzes, titled as in the plan pickers. */
export function heatColumns(plan: Pick<TeamPlan, 'tracks' | 'quizzes'>): HeatCol[] {
  return [
    ...plan.tracks.filter((id) => TRACK_BY_ID[id]).map((id): HeatCol => ({ kind: 'track', id, title: TRACK_BY_ID[id].title })),
    ...plan.quizzes.filter((id) => QUIZ_BY_ID[id]).map((id): HeatCol => ({ kind: 'quiz', id, title: QUIZ_BY_ID[id].title })),
  ];
}

/** One cell: only what the record itself holds. A track shows steps done of steps; a quiz shows Passed, Best n/n or Not taken. */
export function heatCell(r: LearnerRecord, col: HeatCol): HeatCell {
  if (col.kind === 'track') {
    const t = r.tracks.find((x) => x.id === col.id);
    if (!t) return { state: 'none', text: '-' };
    return { state: t.total > 0 && t.done >= t.total ? 'full' : t.done > 0 ? 'part' : 'zero', text: `${t.done}/${t.total}` };
  }
  const q = r.quizzes.find((x) => x.id === col.id);
  if (!q) return { state: 'none', text: '-' };
  if (q.passed) return { state: 'full', text: 'Passed' };
  return q.at ? { state: 'part', text: `Best ${q.score}/${q.total}` } : { state: 'zero', text: 'Not taken' };
}

/** Screen-reader sentence for a cell, so the state is spoken as words. */
export const CELL_WORD: Record<CellState, string> = { full: 'Complete', part: 'Started', zero: 'Not started', none: 'Not in this plan' };
