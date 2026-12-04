import { describe, expect, it } from 'vitest';
import { jurisdictionOptions, kindLabel, longDate, matchesJurisdiction, whatThisMeans } from '../changeText';
import { changes, instruments } from '../graph';

const TODAY = '2026-11-28';
const c = (kind: string, effectiveDate: string | undefined, n: number) => ({ kind, date: '2026-05-14', effectiveDate, affects: Array.from({ length: n }, (_, i) => `o${i}`) });

describe('whatThisMeans', () => {
  it('says From for future dates and Since for past ones', () => {
    expect(whatThisMeans(c('entered_into_force', '2027-01-01', 7), TODAY)).toBe('From 1 January 2027, 7 duties in this law apply.');
    expect(whatThisMeans(c('entered_into_force', '2023-01-01', 4), TODAY)).toBe('Since 1 January 2023, 4 duties in this law apply.');
  });
  it('treats today as already in effect', () => {
    expect(whatThisMeans(c('entered_into_force', TODAY, 1), TODAY)).toBe('Since 28 November 2026, 1 duty in this law applies.');
  });
  it('handles zero obligations without inventing duties', () => {
    expect(whatThisMeans(c('entered_into_force', '2023-01-01', 0), TODAY)).toBe('Since 1 January 2023, this law applies.');
    expect(whatThisMeans(c('amended', undefined, 0), TODAY)).toContain('No duties are linked');
  });
  it('has text for every change in the data, with no undefined or NaN', () => {
    for (const ch of changes()) {
      const t = whatThisMeans(ch, TODAY);
      expect(t.length).toBeGreaterThan(10);
      expect(t).not.toMatch(/undefined|NaN|\bnull\b/);
    }
  });
  it('copes with an unknown kind', () => {
    expect(whatThisMeans(c('something_new', '2027-01-01', 2), TODAY)).toBe('2 duties are linked to this change. From 1 January 2027.');
  });
});

describe('labels and dates', () => {
  it('gives plain kind labels', () => {
    expect(kindLabel('entered_into_force')).toBe('Entered into force');
    expect(kindLabel('some_new_kind')).toBe('Some new kind');
  });
  it('formats long dates', () => {
    expect(longDate('2027-01-01')).toBe('1 January 2027');
    expect(longDate('bad')).toBe('bad');
  });
});

describe('jurisdiction filter', () => {
  const present = [...new Set(instruments().map((i) => i.jurisdiction))];
  const opts = jurisdictionOptions(present);
  it('starts with All and puts United States before its sub-jurisdictions', () => {
    expect(opts[0].value).toBe('all');
    const us = opts.findIndex((o) => o.value === 'US');
    expect(us).toBeGreaterThan(0);
    expect(opts.filter((o) => o.indent).map((o) => o.value)).toEqual(['US-CA', 'US-CO', 'US-NYC', 'US-TX']);
    expect(opts.findIndex((o) => o.value === 'US-CA')).toBeGreaterThan(us);
  });
  it('matches the group and the exact sub-jurisdiction', () => {
    expect(matchesJurisdiction('US-CO', 'US')).toBe(true);
    expect(matchesJurisdiction('US', 'US')).toBe(true);
    expect(matchesJurisdiction('US-CO', 'US-CA')).toBe(false);
    expect(matchesJurisdiction('EU', 'US')).toBe(false);
    expect(matchesJurisdiction('EU', 'all')).toBe(true);
  });
  it('every change is reachable through some option', () => {
    const j = new Map(instruments().map((i) => [i.id, i.jurisdiction]));
    for (const ch of changes()) expect(opts.some((o) => o.value !== 'all' && matchesJurisdiction(j.get(ch.instrumentId)!, o.value))).toBe(true);
  });
});
