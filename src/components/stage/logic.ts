/** Pure logic of the stage building blocks (Path, ReviewLadder, DateRail, Stage). No DOM, no React: the node test environment runs it. */
import { SHOW_DRAFT_LABELS } from '../../lib/draftLabels';

/* ------------------------------------------------------------------ Path */

export type PathState = 'done' | 'next' | 'todo';

/** The word for each state. It is always in the page (visible or screen-reader only), so no state is told by colour or shape alone. */
export const PATH_WORD: Record<PathState, string> = { done: 'Done', next: 'Next step', todo: 'To do' };

/** Every id in `done` is done, the first one that is not is next, the rest are still to do. */
export function pathStates(ids: readonly string[], done: ReadonlySet<string> | readonly string[]): PathState[] {
  const set = done instanceof Set ? done : new Set(done);
  let next = false;
  return ids.map((id) => {
    if (set.has(id)) return 'done';
    if (!next) { next = true; return 'next'; }
    return 'todo';
  });
}

export function pathProgress(states: readonly PathState[]): { done: number; total: number } {
  return { done: states.filter((s) => s === 'done').length, total: states.length };
}

/* ------------------------------------------------------------------ ReviewLadder */

export type ReviewLevel = 'draft' | 'human_reviewed' | 'expert_verified';

/** The three review levels, in the words "How we work" on the hub already uses. */
export const REVIEW_LEVELS: { id: ReviewLevel; label: string; text: string }[] = [
  { id: 'draft', label: 'Draft', text: 'Written with help from software and not yet checked by a person.' },
  { id: 'human_reviewed', label: 'Human reviewed', text: 'A person has checked the item against its source.' },
  { id: 'expert_verified', label: 'Expert verified', text: 'An expert has confirmed it as a further step.' },
];

/**
 * The level to mark as the current one. While the owner switch hides the "Draft – not yet reviewed" label
 * (`SHOW_DRAFT_LABELS`), the ladder must not bring it back by marking Draft as current, so it marks nothing.
 */
export function markedLevel(current: ReviewLevel | null | undefined, showDraft: boolean = SHOW_DRAFT_LABELS): ReviewLevel | null {
  if (!current) return null;
  return current === 'draft' && !showDraft ? null : current;
}

/** Graph review statuses are `draft`-like strings or `human_reviewed` / `expert_verified`; anything else counts as draft. */
export function levelOfStatus(status: string): ReviewLevel {
  return status === 'human_reviewed' || status === 'expert_verified' ? status : 'draft';
}

/* ------------------------------------------------------------------ DateRail */

const DAY = 86400000;
const ms = (iso: string) => Date.parse(`${iso}T00:00:00Z`);

export interface RailDate { from: string; to?: string }
export interface RailPos { at: number; until?: number }

/**
 * Where each date sits on an axis from `start` to `end` (ISO dates): linear in days, in percent, clamped to 0..100.
 * A month or year bracket carries `to` and gets an `until`.
 */
export function railPositions(dates: readonly RailDate[], start: string, end: string): RailPos[] {
  const span = Math.max(1, Math.round((ms(end) - ms(start)) / DAY));
  const pct = (iso: string) => Math.min(100, Math.max(0, (Math.round((ms(iso) - ms(start)) / DAY) / span) * 100));
  return dates.map((d) => ({ at: pct(d.from), until: d.to ? pct(d.to) : undefined }));
}

/** The span a set of dates (and an optional today) needs, widened to whole years so the year ticks sit on the axis. */
export function railSpan(dates: readonly RailDate[], today?: string): { start: string; end: string } {
  const all = [...dates.flatMap((d) => (d.to ? [d.from, d.to] : [d.from])), ...(today ? [today] : [])].sort();
  const first = all[0] ?? '2000-01-01';
  const last = all[all.length - 1] ?? first;
  const y0 = Number(first.slice(0, 4));
  const y1 = Number(last.slice(0, 4));
  return { start: `${y0}-01-01`, end: `${y1 + 1}-01-01` };
}

/** One tick per whole year inside the axis: the year and its position in percent. */
export function yearTicks(start: string, end: string): { year: number; at: number }[] {
  const y0 = Number(start.slice(0, 4));
  const y1 = Number(end.slice(0, 4));
  const out: { year: number; at: number }[] = [];
  for (let y = y0; y <= y1; y++) {
    const at = railPositions([{ from: `${y}-01-01` }], start, end)[0].at;
    if (y === y0 || at > 0) out.push({ year: y, at });
  }
  return out;
}

/**
 * Rows for marks that would sit on top of each other: a mark within `minGap` percent of the previous mark in its
 * row moves to the next row (0 is the row nearest the axis). Input order is kept; positions need not be sorted.
 */
export function assignRows(ats: readonly number[], minGap = 4, maxRows = 4): number[] {
  const order = ats.map((at, i) => ({ at, i })).sort((a, b) => a.at - b.at);
  const lastAt: number[] = [];
  const rows: number[] = new Array(ats.length).fill(0);
  for (const { at, i } of order) {
    let r = 0;
    while (r < maxRows - 1 && lastAt[r] !== undefined && at - lastAt[r] < minGap) r++;
    rows[i] = r;
    lastAt[r] = at;
  }
  return rows;
}

/* ------------------------------------------------------------------ Stage / motion */

/** Decorative motion runs only when the visitor has neither asked for reduced motion nor paused it. */
export const motionAllowed = (reduced: boolean, paused: boolean) => !reduced && !paused;
