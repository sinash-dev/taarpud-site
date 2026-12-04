import { describe, expect, it } from 'vitest';
import { FRAMEWORKS } from '../../data/frameworks';
import { byYear, worldEvents } from '../worldTimelineModel';

const NOW = new Date('2026-12-01T10:00:00Z');

describe('worldwide timeline model', () => {
  it('keeps every date of every framework', () => {
    const all = worldEvents(FRAMEWORKS, 'all', NOW);
    expect(all.length).toBe(FRAMEWORKS.reduce((n, f) => n + f.timeline.length, 0));
    expect(byYear(all).reduce((n, y) => n + y.events.length, 0)).toBe(all.length);
  });
  it('filters by framework', () => {
    const eu = worldEvents(FRAMEWORKS, 'eu', NOW);
    expect(eu.every((e) => e.id === 'eu')).toBe(true);
    expect(eu.length).toBe(FRAMEWORKS.find((f) => f.id === 'eu')!.timeline.length);
  });
  it('groups by year in ascending order', () => {
    const years = byYear(worldEvents(FRAMEWORKS, 'all', NOW)).map((y) => y.year);
    expect([...years].sort((a, b) => a - b)).toEqual(years);
    expect(new Set(years).size).toBe(years.length);
  });
});
