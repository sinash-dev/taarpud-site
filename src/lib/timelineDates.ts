/**
 * Dates on the timelines are written as "Dec 2026" (a month) or "2026" (a year).
 * A month-only event is past only once that month is over; during the month it is current.
 * A year-only event works the same way for its year. All functions take `now` so they can be tested with fixed clocks.
 */
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

export type EventStatus = 'past' | 'current' | 'upcoming';

/** "Aug 2024" | "2024" -> year and month (0 to 11, absent for a year-only date). An unreadable date counts as 2024. */
export function dateParts(d: string): { year: number; month?: number } {
  const m = d.trim().toLowerCase().match(/^([a-z]{3})?\s*(\d{4})$/);
  if (!m) return { year: 2024 };
  const mi = m[1] ? MONTHS.indexOf(m[1]) : -1;
  return mi >= 0 ? { year: +m[2], month: mi } : { year: +m[2] };
}

/** "Aug 2024" | "2024" -> fractional year, used to sort and place events (a year-only date sits mid-year) */
export function parseDate(d: string): number {
  const { year, month } = dateParts(d);
  return year + (month ?? 6) / 12;
}

/** the current date as a fractional year (the month is the start of the month) */
export function yearNow(now: Date): number { return now.getFullYear() + now.getMonth() / 12; }

export function eventStatus(d: string, now: Date): EventStatus {
  const { year, month } = dateParts(d);
  const a = month === undefined ? year : year * 12 + month;
  const b = month === undefined ? now.getFullYear() : now.getFullYear() * 12 + now.getMonth();
  return a < b ? 'past' : a === b ? 'current' : 'upcoming';
}

/** the words shown next to a date: "this month", "this year", "upcoming" or nothing for a past date */
export function statusWords(d: string, status: EventStatus): string {
  if (status === 'upcoming') return 'upcoming';
  if (status === 'current') return dateParts(d).month === undefined ? 'this year' : 'this month';
  return '';
}

const RANK: Record<EventStatus | 'today', number> = { past: 0, today: 1, current: 2, upcoming: 3 };
/** sort for the timelines: past, then the today marker, then current, then upcoming; by date within each group */
export function byTimeline(a: { y: number; status: EventStatus | 'today' }, b: { y: number; status: EventStatus | 'today' }): number {
  return RANK[a.status] - RANK[b.status] || a.y - b.y;
}

/** events with their position and status, in timeline order */
export function placeEvents<T extends { date: string }>(events: T[], now: Date): (T & { y: number; status: EventStatus })[] {
  return events.map((e) => ({ ...e, y: parseDate(e.date), status: eventStatus(e.date, now) })).sort(byTimeline);
}
