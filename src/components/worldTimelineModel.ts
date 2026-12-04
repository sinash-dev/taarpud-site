/** Pure grouping for the worldwide timeline: events by year, in timeline order. */
import { byTimeline, dateParts, eventStatus, parseDate, type EventStatus } from '../lib/timelineDates';
import { axisRange, parseSpan } from '../pages/changes/lanesLogic';

export interface WorldEvent { date: string; text: string; f: string; id: string; y: number; status: EventStatus }

/** All events of the chosen frameworks (or all), placed and sorted. */
export function worldEvents(frameworks: { id: string; short: string; timeline: { date: string; text: string }[] }[], filter: string, now: Date): WorldEvent[] {
  return frameworks
    .filter((f) => filter === 'all' || f.id === filter)
    .flatMap((f) => f.timeline.map((t): WorldEvent => ({ ...t, f: f.short, id: f.id, y: parseDate(t.date), status: eventStatus(t.date, now) })))
    .sort(byTimeline);
}

/** Years in ascending order, each with its events. The list keeps the order of `events`. */
export function byYear(events: WorldEvent[]): { year: number; events: WorldEvent[] }[] {
  const years = Array.from(new Set(events.map((e) => Math.floor(e.y)))).sort((a, b) => a - b);
  return years.map((year) => ({ year, events: events.filter((e) => Math.floor(e.y) === year) }));
}

/* ---------- the lane figure: one lane per framework, time to scale ---------- */
const pad2 = (n: number) => String(n + 1).padStart(2, '0');

/** First and last month of a date written "Dec 2026" ("2026-12", "2026-12") or "2026" ("2026-01", "2026-12"): a year is a span, never a point. */
export function monthRange(date: string): [string, string] {
  const { year, month } = dateParts(date);
  return month === undefined ? [`${year}-01`, `${year}-12`] : [`${year}-${pad2(month)}`, `${year}-${pad2(month)}`];
}

export interface WorldMark {
  /** the first month of the mark, "2026-12" */
  month: string;
  /** position of the start and the end of the span on the axis, 0 to 1 */
  x: number;
  x2: number;
  /** only the year is known: drawn as a bracket */
  year: boolean;
  /** the dates of this mark as written ("Dec 2026"); every one is also in the list */
  dates: string[];
  /** how many dates fall on this mark */
  count: number;
  /** at least one of them has not passed */
  open: boolean;
  /** the year of the first date: where the list has it */
  listYear: number;
}
export interface WorldLane { id: string; short: string; marks: WorldMark[] }
export interface WorldLanes { lanes: WorldLane[]; axis: { start: number; end: number; years: number[] }; todayX: number }

/**
 * One lane per framework (in the order given), a mark per month in which it has a date. Dates of the same month share a
 * mark (the count is a number, never a size). The axis comes from `axisEvents` so it does not move with the filter.
 */
export function worldLanes(events: WorldEvent[], axisEvents: WorldEvent[], order: { id: string }[], today: string): WorldLanes {
  const range = (e: WorldEvent) => monthRange(e.date);
  const axis = axisRange(axisEvents.flatMap((e) => range(e)), today);
  const span = axis.end - axis.start;
  const frac = (d: number) => Math.min(1, Math.max(0, (d - axis.start) / span));
  const lanes: WorldLane[] = [];
  for (const f of order) {
    const mine = events.filter((e) => e.id === f.id);
    if (mine.length === 0) continue;
    const byKey = new Map<string, WorldMark>();
    for (const e of mine) {
      const [a, b] = range(e);
      const key = `${a}/${b}`;
      const sa = parseSpan(a)!;
      const sb = parseSpan(b)!;
      const m = byKey.get(key) ?? { month: a, x: frac(sa.from), x2: frac(sb.to), year: a !== b, dates: [], count: 0, open: false, listYear: Math.floor(e.y) };
      m.dates.push(e.date);
      m.count += 1;
      m.open = m.open || e.status !== 'past';
      byKey.set(key, m);
    }
    lanes.push({ id: f.id, short: mine[0].f, marks: [...byKey.values()].sort((p, q) => p.x - q.x) });
  }
  const todayX = frac(Date.parse(`${today}T00:00:00Z`) / 86_400_000);
  return { lanes, axis, todayX };
}
