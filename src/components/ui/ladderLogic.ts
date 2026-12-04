/** Pure logic of the date ladder (V-01). No DOM, no React, so the node test environment runs it. */
import { dateParts } from '../../lib/timelineDates';

/** The most marks drawn on one ladder (spec 2, row 1). */
export const LADDER_MAX = 4;

/** One dated mark. A month-only or year-only date carries `to`: it is a bracket, never a point. */
export interface LadderDate {
  /** ISO first day of the date (of the month or year for a bracket) */
  from: string;
  /** ISO last day of a month or year bracket */
  to?: string;
}

const DAY = 86400000;
const ms = (iso: string) => Date.parse(`${iso}T00:00:00Z`);

/** Whole days from `today` to an ISO date (both read as UTC midnight). */
export function daysBetween(today: string, iso: string): number {
  return Math.round((ms(iso) - ms(today)) / DAY);
}

const pad = (n: number) => String(n).padStart(2, '0');

/** "Dec 2026" -> the bracket of that month; "2027" -> the bracket of that year. */
export function bracketOf(printed: string): LadderDate {
  const { year, month } = dateParts(printed);
  if (month === undefined) return { from: `${year}-01-01`, to: `${year}-12-31` };
  const last = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return { from: `${year}-${pad(month + 1)}-01`, to: `${year}-${pad(month + 1)}-${pad(last)}` };
}

/** "tomorrow" or "in 366 days" for a day; for a bracket the span of days, or "this month" / "this year" while inside it. */
export function ladderAway(d: LadderDate, today: string): string {
  const a = daysBetween(today, d.from);
  if (!d.to) return a <= 0 ? 'today' : a === 1 ? 'tomorrow' : `in ${a} days`;
  const b = daysBetween(today, d.to);
  if (a <= 0 && b >= 0) return d.from.endsWith('-01-01') && d.to.endsWith('-12-31') ? 'this year' : 'this month';
  return a === b ? `in ${a} days` : `in ${a} to ${b} days`;
}

export interface LadderPos {
  /** 0 to 100, share of the axis from "Today" */
  at: number;
  /** end of a bracket, same scale */
  until?: number;
}

/**
 * Where each mark sits on the axis: linear in days from `today`. The axis ends at the last date (at least 30 days
 * out), so one month and fourteen months never look alike.
 */
export function ladderPositions(dates: LadderDate[], today: string): LadderPos[] {
  if (dates.length === 0) return [];
  const span = Math.max(30, ...dates.map((d) => daysBetween(today, d.to ?? d.from)));
  const pct = (iso: string) => Math.min(100, Math.max(0, (daysBetween(today, iso) / span) * 100));
  return dates.map((d) => ({ at: pct(d.from), until: d.to ? pct(d.to) : undefined }));
}

/** The marks to draw (the first `max`, nearest first) and how many are left out. */
export function pickMarks<T extends LadderDate>(marks: T[], max = LADDER_MAX): { shown: T[]; more: number } {
  const sorted = [...marks].sort((a, b) => (a.from < b.from ? -1 : a.from > b.from ? 1 : 0));
  const shown = sorted.slice(0, Math.min(max, LADDER_MAX));
  return { shown, more: sorted.length - shown.length };
}

/**
 * How far to push each mark sideways so marks that fall on (nearly) the same day do not sit on top of each other:
 * 0 for the first of a cluster, 1 for the next, and so on. `at` is the axis position in percent, in date order.
 * The mark keeps its own number, so it still matches its row in the list.
 */
export function ladderNudges(at: readonly number[], gap = 4): number[] {
  const out: number[] = [];
  at.forEach((a, i) => { out.push(i > 0 && a - at[i - 1] < gap ? out[i - 1] + 1 : 0); });
  return out;
}
