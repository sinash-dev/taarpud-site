/** Pure layout for the lane figure on "What changed" (V-04). No data imports; the page passes the changes in. */

export interface LaneChange {
  id: string;
  instrumentId: string;
  kind: string;
  /** ISO day, or a month ("2025-03") when only the month is known; empty when unknown */
  date: string;
  effectiveDate?: string;
}

const DAY = 86_400_000;
const FULL = /^\d{4}-\d{2}-\d{2}$/;
const MONTH = /^\d{4}-\d{2}$/;

export interface Span { from: number; to: number; month: boolean }

/** Days since the epoch for a day or a month. A month is a span (first day to last day), never a point. */
export function parseSpan(s: string | undefined): Span | null {
  if (!s) return null;
  if (FULL.test(s)) {
    const t = Date.parse(`${s}T00:00:00Z`);
    return Number.isNaN(t) ? null : { from: t / DAY, to: t / DAY, month: false };
  }
  if (MONTH.test(s)) {
    const [y, m] = s.split('-').map(Number);
    const a = Date.UTC(y, m - 1, 1);
    const b = Date.UTC(y, m, 0);
    return Number.isNaN(a) ? null : { from: a / DAY, to: b / DAY, month: true };
  }
  return null;
}

export const isoOf = (day: number) => new Date(day * DAY).toISOString().slice(0, 10);

/** The axis: whole years, from 1 January of the first year to 1 January after the last date (or that day itself). */
export function axisRange(dates: (string | undefined)[], today: string): { start: number; end: number; years: number[] } {
  const spans = [...dates, today].map(parseSpan).filter((s): s is Span => !!s);
  const lo = Math.min(...spans.map((s) => s.from));
  const hi = Math.max(...spans.map((s) => s.to));
  const y0 = new Date(lo * DAY).getUTCFullYear();
  const hiD = new Date(hi * DAY);
  const jan1 = hiD.getUTCMonth() === 0 && hiD.getUTCDate() === 1;
  const y1 = hiD.getUTCFullYear() + (jan1 ? 0 : 1);
  const start = Date.UTC(y0, 0, 1) / DAY;
  const end = Date.UTC(y1, 0, 1) / DAY;
  const years: number[] = [];
  for (let y = y0; y <= y1; y++) years.push(y);
  return { start, end, years };
}

export interface PlacedMark {
  id: string;
  kind: string;
  /** position of the mark, 0 to 1 on the axis (the start of the bracket for a month) */
  x: number;
  /** end of the bracket when only the month is known */
  x2?: number;
  /** where the line to the effective date ends (0 to 1), when it takes effect later than it was published */
  lineTo?: number;
  /** a month-only effective date is a bracket at the end of the line */
  effBracket?: [number, number];
  /** no effective date stated: a hollow mark */
  hollow: boolean;
  /** no publication date: the mark cannot be placed on the axis */
  placed: boolean;
  /** the effective date is the day it was published: no line */
  sameDay: boolean;
  /** label is written towards the inline end of the mark (near the end of the axis) */
  flip: boolean;
  row: number;
}

export interface Lane { instrumentId: string; marks: PlacedMark[]; rows: number }

/** Nominal figure width in px used to keep labels apart; wider figures only give more room. */
export const NOMINAL_PLOT = 560;
export const LABEL_PX = 112;
export const MARK_PX = 16;
const FLIP_AT = 0.78;

/**
 * One lane per law, in the order the law first appears on the axis. Marks sit at the publication date; a line runs to
 * the effective date. Labels never overlap: a mark whose label would hit its neighbour goes to the next row.
 */
export function buildLanes(items: readonly LaneChange[], axis: { start: number; end: number }): Lane[] {
  const span = axis.end - axis.start;
  const frac = (d: number) => Math.min(1, Math.max(0, (d - axis.start) / span));
  const byLaw = new Map<string, LaneChange[]>();
  for (const c of items) byLaw.set(c.instrumentId, [...(byLaw.get(c.instrumentId) ?? []), c]);
  const lanes: Lane[] = [];
  for (const [instrumentId, list] of byLaw) {
    const marks: PlacedMark[] = list.map((c) => {
      const p = parseSpan(c.date);
      const e = parseSpan(c.effectiveDate);
      const x = p ? frac(p.from) : 0;
      const hollow = !e;
      const sameDay = !!p && !!e && !p.month && !e.month && p.from === e.from;
      const later = !!p && !!e && e.from > p.from && !sameDay;
      return {
        id: c.id, kind: c.kind, x,
        x2: p?.month ? frac(p.to) : undefined,
        lineTo: later ? frac(e!.from) : undefined,
        effBracket: later && e!.month ? [frac(e!.from), frac(e!.to)] : undefined,
        hollow, placed: !!p, sameDay,
        flip: x > FLIP_AT, row: 0,
      };
    });
    const placed = marks.filter((m) => m.placed).sort((a, b) => a.x - b.x);
    const rowsUsed: [number, number][][] = [];
    for (const m of placed) {
      const px = m.x * NOMINAL_PLOT;
      const iv: [number, number] = m.flip ? [px + MARK_PX / 2 - LABEL_PX, px + MARK_PX / 2] : [px - MARK_PX / 2, px - MARK_PX / 2 + LABEL_PX];
      let r = 0;
      while ((rowsUsed[r] ?? []).some(([a, b]) => iv[0] < b && iv[1] > a)) r++;
      (rowsUsed[r] ??= []).push(iv);
      m.row = r;
    }
    // marks with no publication date are listed after the placed ones, on a row of their own
    const unplaced = marks.filter((m) => !m.placed);
    const rows = Math.max(1, rowsUsed.length) + (unplaced.length ? 1 : 0);
    unplaced.forEach((m) => { m.row = rows - 1; });
    lanes.push({ instrumentId, marks: [...placed, ...unplaced], rows });
  }
  // first appearance on the axis, earliest first
  const first = (l: Lane) => Math.min(...l.marks.filter((m) => m.placed).map((m) => m.x), 2);
  return lanes.sort((a, b) => first(a) - first(b));
}

/** On a narrow screen the figure is not drawn and the three newest entries lead the list. */
export const NEWEST = 3;
export function leadWithNewest<T>(items: readonly T[], n = NEWEST): { lead: T[]; rest: T[] } {
  return { lead: items.slice(0, n), rest: items.slice(n) };
}
