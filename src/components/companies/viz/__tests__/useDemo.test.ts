import { describe, expect, it } from 'vitest';
import { buildDemo } from '../../../../lib/companiesDemo';
import { graphBundle } from '../../../../lib/graph';
import { getDemo } from '../useDemo';

describe('getDemo', () => {
  it('gives the live demo for a given day, and the same object again', () => {
    const d = getDemo('2026-11-30');
    expect(d.isPlaceholder).toBe(false);
    expect(d.today).toBe('2026-11-30');
    expect(d.graphVersion).toBe(graphBundle().graphVersion);
    expect(getDemo('2026-11-30')).toBe(d);
  });
  it('matches buildDemo on the same bundle', () => {
    expect(getDemo('2027-03-01')).toEqual(buildDemo(graphBundle(), '2027-03-01'));
  });
  it('defaults to today in UTC', () => {
    expect(getDemo().today).toBe(new Date().toISOString().slice(0, 10));
  });
});
