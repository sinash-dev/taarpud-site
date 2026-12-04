import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { deadlineGroupsLite, firstDateLite, fwOfInstrument, nextDeadlineForFw, nextDeadlinesLite } from '../graphLite';
import { FW_INSTRUMENTS, NOT_IN_GRAPH } from '../graphMap';
import { coloradoDate, deadlines, longDate, parseLongDate, newSystem, hash, type RegSystem } from '../register';
import { EMPTY } from '../classify';
import { dutiesText } from '../graphText';

const iso = (d: string) => { const x = parseLongDate(d)!; return x.toISOString().slice(0, 10); };

describe('EU dates match the graph', () => {
  const src = readFileSync('src/lib/classify.ts', 'utf8');
  const found = [...new Set([...src.matchAll(/'(\d{1,2} (?:January|February|March|April|May|June|July|August|September|October|November|December) \d{4})'/g)].map((m) => m[1]))];
  it('finds the expected euFrom set in classify.ts', () => {
    expect(found.sort()).toEqual(['2 August 2025', '2 August 2026', '2 August 2028', '2 December 2026', '2 December 2027', '2 February 2025']);
  });
  it('has every one as an eu-ai-act deadline group', () => {
    const dates = deadlineGroupsLite('eu-ai-act').map((g) => g.date);
    for (const d of found) expect(dates, d).toContain(iso(d));
  });
});

describe('register Colorado date', () => {
  it('equals the graph date', () => {
    expect(coloradoDate()).toBe(firstDateLite('us-co-sb26-189'));
    const s: RegSystem = { ...newSystem(new Date('2026-11-07T12:00:00Z')), id: hash('x'), name: 'X', assessed: true, answers: { ...EMPTY, where: ['us'], area: 'employment' } };
    const co = deadlines([s], new Date('2026-11-07T12:00:00Z')).find((d) => /Colorado/.test(d.label))!;
    expect(co.date.toISOString().slice(0, 10)).toBe(firstDateLite('us-co-sb26-189'));
    expect(co.label).toContain(`from ${longDate(firstDateLite('us-co-sb26-189')!)}`);
  });
  it('formats long dates', () => { expect(longDate('2027-01-01')).toBe('1 January 2027'); });
});

describe('lite date helpers', () => {
  it('firstDateLite returns the earliest date, past or future', () => {
    expect(firstDateLite('eu-ai-act')).toBe('2025-02-02');
    expect(firstDateLite('nope')).toBeUndefined();
  });
  it('nextDeadlineForFw picks the first future date among a framework\'s instruments', () => {
    expect(nextDeadlineForFw('eu', '2026-11-28')?.date).toBe('2026-12-02');
    expect(nextDeadlineForFw('us', '2026-11-28')?.instrumentId).toBe('us-co-sb26-189');
    expect(nextDeadlineForFw('eu', '2030-01-01')).toBeUndefined();
    for (const fw of NOT_IN_GRAPH) expect(nextDeadlineForFw(fw, '2000-01-01')).toBeUndefined();
  });
  it('maps instruments back to guides', () => {
    expect(fwOfInstrument('us-ca-sb53')).toBe('us');
    expect(fwOfInstrument('unknown')).toBeUndefined();
    for (const d of nextDeadlinesLite(50, '2000-01-01')) expect(fwOfInstrument(d.instrumentId), d.instrumentId).toBeDefined();
    expect(FW_INSTRUMENTS.eu).toContain('eu-ai-act');
  });
  it('writes plain duty text', () => {
    expect(dutiesText(1)).toBe('1 duty starts to apply');
    expect(dutiesText(12)).toBe('12 duties start to apply');
  });
});
