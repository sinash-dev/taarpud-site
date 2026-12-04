import { describe, expect, it } from 'vitest';
import { groupChanges, groupOf } from '../logic';

const c = (kind: string, date: string, effectiveDate?: string) => ({ kind, date, effectiveDate });

describe('groupOf', () => {
  it('puts a future effective date under Upcoming, even for an older event', () => {
    expect(groupOf(c('replaced', '2026-05-14', '2027-01-01'), '2026-12-01')).toBe('upcoming');
  });
  it('puts a law that is in force under In force', () => {
    expect(groupOf(c('entered_into_force', '2026-01-01', '2026-01-01'), '2026-12-01')).toBe('in-force');
  });
  it('puts other past events under Earlier, and a missing effective date falls back to the event date', () => {
    expect(groupOf(c('adopted', '2024-05-17', '2024-05-17'), '2026-12-01')).toBe('earlier');
    expect(groupOf(c('standard_cited', '2026-10-14'), '2026-12-01')).toBe('earlier');
  });
  it('treats today as no longer upcoming', () => {
    expect(groupOf(c('entered_into_force', '2026-12-01', '2026-12-01'), '2026-12-01')).toBe('in-force');
  });
});

describe('groupChanges', () => {
  it('keeps every item once, in group order, and drops empty groups', () => {
    const items = [c('adopted', '2026-10-14'), c('replaced', '2026-05-14', '2027-01-01'), c('entered_into_force', '2026-01-01', '2026-01-01')];
    const g = groupChanges(items, '2026-12-01');
    expect(g.map((x) => x.label)).toEqual(['Upcoming', 'In force', 'Earlier']);
    expect(g.flatMap((x) => x.items)).toHaveLength(3);
    expect(groupChanges([items[0]], '2026-12-01').map((x) => x.id)).toEqual(['earlier']);
  });
});
