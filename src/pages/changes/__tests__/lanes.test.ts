import { describe, expect, it } from 'vitest';
import { axisRange, buildLanes, isoOf, leadWithNewest, parseSpan } from '../lanesLogic';
import bundle from '../../../data/graph/graph-bundle.json';

const ch = (id: string, instrumentId: string, date: string, effectiveDate?: string, kind = 'adopted') => ({ id, instrumentId, kind, date, effectiveDate });

describe('parseSpan', () => {
  it('reads a day as a point and a month as a span', () => {
    const d = parseSpan('2026-07-27')!;
    expect(d.from).toBe(d.to);
    const m = parseSpan('2026-02')!;
    expect(m.month).toBe(true);
    expect(isoOf(m.from)).toBe('2026-02-01');
    expect(isoOf(m.to)).toBe('2026-02-28');
  });
  it('returns null for nothing or rubbish', () => {
    expect(parseSpan(undefined)).toBeNull();
    expect(parseSpan('soon')).toBeNull();
  });
});

describe('axisRange', () => {
  it('runs in whole years and ends on 1 January when the last date is that day', () => {
    const a = axisRange(['2023-01-01', '2027-01-01'], '2026-12-01');
    expect(isoOf(a.start)).toBe('2023-01-01');
    expect(isoOf(a.end)).toBe('2027-01-01');
    expect(a.years).toEqual([2023, 2024, 2025, 2026, 2027]);
  });
  it('goes to the next 1 January otherwise and includes today', () => {
    const a = axisRange(['2024-05-17'], '2026-12-01');
    expect(isoOf(a.end)).toBe('2027-01-01');
  });
});

describe('buildLanes', () => {
  const axis = { start: parseSpan('2023-01-01')!.from, end: parseSpan('2027-01-01')!.from };
  it('makes one lane per law and one mark per change, linear in time', () => {
    const lanes = buildLanes([ch('a', 'x', '2025-01-01', '2025-01-01'), ch('b', 'y', '2025-01-01', '2025-01-01'), ch('c', 'x', '2026-01-01', '2026-01-01')], axis);
    expect(lanes).toHaveLength(2);
    expect(lanes.flatMap((l) => l.marks)).toHaveLength(3);
    expect(lanes[0].marks[0].x).toBeCloseTo(731 / 1461, 3);
  });
  it('draws a line only when the effective date is later; same day has none', () => {
    const [l] = buildLanes([ch('a', 'x', '2025-08-28', '2026-06-30'), ch('b', 'x', '2024-01-01', '2024-01-01')], axis);
    const a = l.marks.find((m) => m.id === 'a')!;
    const b = l.marks.find((m) => m.id === 'b')!;
    expect(a.lineTo).toBeGreaterThan(a.x);
    expect(b.lineTo).toBeUndefined();
    expect(b.sameDay).toBe(true);
  });
  it('gives an entry without an effective date a hollow mark and no line', () => {
    const [l] = buildLanes([ch('a', 'x', '2026-10-14')], axis);
    expect(l.marks[0].hollow).toBe(true);
    expect(l.marks[0].lineTo).toBeUndefined();
  });
  it('draws a month-only date as a bracket over the month, not a point', () => {
    const [l] = buildLanes([ch('a', 'x', '2025-03', '2025-09')], axis);
    const m = l.marks[0];
    expect(m.x2).toBeGreaterThan(m.x);
    expect(m.effBracket![1]).toBeGreaterThan(m.effBracket![0]);
  });
  it('puts crowded labels on another row and keeps far ones on the first', () => {
    const [l] = buildLanes([ch('a', 'x', '2025-03-14', '2025-09-01'), ch('b', 'x', '2025-09-01', '2025-09-01'), ch('c', 'x', '2023-02-01', '2023-02-01')], axis);
    const row = (id: string) => l.marks.find((m) => m.id === id)!.row;
    expect(row('a')).toBe(0);
    expect(row('b')).toBe(1);
    expect(row('c')).toBe(0);
    expect(l.rows).toBe(2);
  });
  it('lists a change with no publication date after the placed ones, never on the axis', () => {
    const [l] = buildLanes([ch('a', 'x', '', undefined), ch('b', 'x', '2025-01-01', '2025-01-01')], axis);
    const a = l.marks.find((m) => m.id === 'a')!;
    expect(a.placed).toBe(false);
    expect(a.hollow).toBe(true);
    expect(a.row).toBe(l.rows - 1);
  });
});

describe('the real data', () => {
  const items = (bundle as unknown as { changes: { id: string; instrumentId: string; kind: string; date: string; effectiveDate?: string }[] }).changes;
  const axis = axisRange(items.flatMap((c) => [c.date, c.effectiveDate]), '2026-12-01');
  const lanes = buildLanes(items, axis);
  it('has 9 lanes and 14 marks', () => {
    expect(lanes).toHaveLength(9);
    expect(lanes.flatMap((l) => l.marks)).toHaveLength(14);
  });
  it('ends the Omnibus line at 27 July 2026, not at the moved deadlines', () => {
    const m = lanes.flatMap((l) => l.marks).find((x) => x.id.includes('digital-omnibus'))!;
    const end = axis.start + m.lineTo! * (axis.end - axis.start);
    expect(isoOf(Math.round(end))).toBe('2026-07-27');
  });
  it('gives the one entry without an effective date a hollow mark', () => {
    expect(lanes.flatMap((l) => l.marks).filter((m) => m.hollow).map((m) => m.id)).toEqual(['eu-ai-act.2026-10-14.en-18286-cited']);
  });
});

describe('leadWithNewest', () => {
  it('takes the first three, the rest follow', () => {
    const r = leadWithNewest([1, 2, 3, 4, 5]);
    expect(r.lead).toEqual([1, 2, 3]);
    expect(r.rest).toEqual([4, 5]);
  });
});
