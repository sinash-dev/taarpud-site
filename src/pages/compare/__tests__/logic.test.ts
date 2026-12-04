import { describe, expect, it } from 'vitest';
import { TOPICS } from '../../../data/compare';
import { GAP_MIN, gapParts, gapText, pairRows, rowWords } from '../logic';
import { gaps } from '../../../lib/compareTools';

describe('pairRows', () => {
  it('has one row per topic (11)', () => {
    expect(pairRows('nist', 'eu')).toHaveLength(TOPICS.length);
    expect(TOPICS).toHaveLength(11);
  });
  it('puts rows with a gap first, and agrees with gaps()', () => {
    const rows = pairRows('nist', 'eu');
    const n = rows.filter((r) => r.gap).length;
    expect(n).toBe(gaps('eu', 'nist').length);
    expect(rows.slice(0, n).every((r) => r.gap)).toBe(true);
    expect(rows.slice(n).every((r) => !r.gap)).toBe(true);
    expect(rows.slice(0, n).every((r) => r.diff >= GAP_MIN)).toBe(true);
  });
  it('orders gaps by size and keeps topic order otherwise', () => {
    const rows = pairRows('nist', 'eu');
    const g = rows.filter((r) => r.gap);
    for (let i = 1; i < g.length; i++) expect(g[i - 1].diff).toBeGreaterThanOrEqual(g[i].diff);
    const rest = rows.filter((r) => !r.gap).map((r) => TOPICS.findIndex((t) => t.id === r.id));
    expect(rest).toEqual([...rest].sort((x, y) => x - y));
  });
  it('has no gap when a framework is compared with itself', () => {
    expect(pairRows('eu', 'eu').some((r) => r.gap)).toBe(false);
    expect(gapText('eu', 'eu')).toBe('No topic where EU AI Act is two or more levels firmer than EU AI Act.');
  });
});

describe('words', () => {
  it('writes both levels on every row', () => {
    expect(rowWords(1, 3)).toBe('A: guidance only. B: detailed binding rule.');
    expect(rowWords(0, 2)).toBe('A: not addressed. B: required in some cases.');
  });
  it('keeps every gap sentence', () => {
    const rows = pairRows('nist', 'eu').filter((r) => r.gap);
    const text = gapText('nist', 'eu');
    for (const r of rows) {
      const p = gapParts(r, 'nist', 'eu');
      expect(p.ask).toContain(r.b[1]);
      expect(text).toContain(r.label);
    }
  });
});
