import { describe, expect, it } from 'vitest';
import { SHOW_ALL_KEY, hiddenSummary, initialShown, readShowAll, showAllLabel, writeShowAll } from '../logic';
import type { XCell } from '../../../lib/crosswalkGraph';

const mem = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
};
const blocked = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); } };

describe('remembered choice', () => {
  it('defaults to the four columns and remembers "Show all"', () => {
    const s = mem();
    expect(readShowAll(s)).toBe(false);
    writeShowAll(true, s);
    expect(s.getItem(SHOW_ALL_KEY)).toBe('1');
    expect(readShowAll(s)).toBe(true);
    writeShowAll(false, s);
    expect(readShowAll(s)).toBe(false);
  });
  it('survives blocked or missing storage', () => {
    expect(readShowAll(blocked)).toBe(false);
    expect(() => writeShowAll(true, blocked)).not.toThrow();
    expect(readShowAll(null)).toBe(false);
  });
});

describe('initialShown', () => {
  const ids = ['eu', 'us', 'nist', 'iso', 'owasp', 'gdpr'];
  it('opens with EU AI Act, GDPR, NIST and ISO, in table order', () => {
    expect(initialShown(ids, false)).toEqual(['eu', 'nist', 'iso', 'gdpr']);
  });
  it('shows every id when asked, and never returns an empty list', () => {
    expect(initialShown(ids, true)).toEqual(ids);
    expect(initialShown(['us', 'owasp'], false)).toEqual(['us', 'owasp']);
  });
});

describe('labels and row summary', () => {
  it('names the toggle', () => {
    expect(showAllLabel(10, false, 4)).toBe('Show all 10');
    expect(showAllLabel(10, true, 4)).toBe('Show only 4');
  });
  it('writes every hidden cell as text', () => {
    const cells: Record<string, XCell> = { owasp: { kind: 'site', ref: 'LLM06', strength: 2 }, uk: null };
    const t = hiddenSummary(cells, [{ id: 'owasp', short: 'OWASP' }, { id: 'uk', short: 'UK' }]);
    expect(t).toContain('OWASP: LLM06 (site-checked)');
    expect(t).toContain('UK: no mapping');
    expect(hiddenSummary(cells, [])).toBe('');
  });
});
