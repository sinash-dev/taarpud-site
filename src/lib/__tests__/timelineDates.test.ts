import { describe, expect, it } from 'vitest';
import { byTimeline, dateParts, eventStatus, parseDate, placeEvents, statusWords } from '../timelineDates';

const at = (y: number, m: number, d: number) => new Date(y, m - 1, d, 12);

describe('month-only events', () => {
  it('Dec 2026 is upcoming on 30 Nov 2026', () => expect(eventStatus('Dec 2026', at(2026, 11, 30))).toBe('upcoming'));
  it('Dec 2026 is current on 1 Dec 2026, not past', () => expect(eventStatus('Dec 2026', at(2026, 12, 1))).toBe('current'));
  it('Dec 2026 is still current on 31 Dec 2026', () => expect(eventStatus('Dec 2026', at(2026, 12, 31))).toBe('current'));
  it('Dec 2026 is past on 1 Jan 2027', () => expect(eventStatus('Dec 2026', at(2027, 1, 1))).toBe('past'));
  it('Nov 2026 is current on 30 Nov and past on 1 Dec', () => {
    expect(eventStatus('Nov 2026', at(2026, 11, 30))).toBe('current');
    expect(eventStatus('Nov 2026', at(2026, 12, 1))).toBe('past');
  });
});

describe('year-only events', () => {
  it('are current for the whole year', () => {
    expect(eventStatus('2026', at(2026, 1, 1))).toBe('current');
    expect(eventStatus('2026', at(2026, 12, 31))).toBe('current');
  });
  it('are upcoming before and past after that year', () => {
    expect(eventStatus('2027', at(2026, 12, 31))).toBe('upcoming');
    expect(eventStatus('2026', at(2027, 1, 1))).toBe('past');
  });
});

describe('words and order', () => {
  it('says "this month", "this year" or "upcoming", and nothing for past', () => {
    expect(statusWords('Dec 2026', 'current')).toBe('this month');
    expect(statusWords('2026', 'current')).toBe('this year');
    expect(statusWords('Jan 2027', 'upcoming')).toBe('upcoming');
    expect(statusWords('Aug 2024', 'past')).toBe('');
  });
  it('keeps the date strings and the fractional year used for placing', () => {
    expect(dateParts('Aug 2024')).toEqual({ year: 2024, month: 7 });
    expect(parseDate('Aug 2024')).toBeCloseTo(2024 + 7 / 12);
    expect(parseDate('2025')).toBeCloseTo(2025.5);
    expect(parseDate('nonsense')).toBe(2024.5);
  });
  it('puts past events, the today marker, current events, then upcoming ones in that order', () => {
    const now = at(2026, 12, 1);
    const ev = placeEvents([{ date: 'Jan 2027', text: 'c' }, { date: '2026', text: 'year' }, { date: 'Dec 2026', text: 'month' }, { date: 'Oct 2026', text: 'past' }], now);
    expect(ev.map((e) => e.text)).toEqual(['past', 'year', 'month', 'c']);
    expect(ev.map((e) => e.status)).toEqual(['past', 'current', 'current', 'upcoming']);
    const withMarker = [...ev, { date: 'x', text: 'today', y: 2026.9, status: 'today' as const }].sort(byTimeline);
    expect(withMarker.map((e) => e.text)).toEqual(['past', 'today', 'year', 'month', 'c']);
  });
});
