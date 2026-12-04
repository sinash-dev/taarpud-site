import { describe, expect, it } from 'vitest';
import { FRAMEWORKS } from '../../data/frameworks';
import { frameworkToc } from '../Frameworks';

describe('guide contents (T-15, G-01)', () => {
  it('has at most 7 items and no truncated label for every guide', () => {
    for (const f of FRAMEWORKS) {
      const toc = frameworkToc(f);
      expect(toc.length, f.id).toBeGreaterThan(0);
      expect(toc.length, f.id).toBeLessThanOrEqual(7);
      for (const t of toc) expect(t.label, f.id).not.toMatch(/…|\.\.\./);
    }
  });
  it('lists the seven questions in order for the EU guide', () => {
    const eu = FRAMEWORKS.find((x) => x.id === 'eu')!;
    expect(frameworkToc(eu).map((t) => t.label)).toEqual([
      'Does it apply to me?', 'Which level am I in?', 'What must I do?', 'By when?', 'Who checks, and the fines', 'See it in an example', 'More detail',
    ]);
  });
  it('every item has its own anchor id', () => {
    for (const f of FRAMEWORKS) {
      const ids = frameworkToc(f).map((t) => t.id);
      expect(new Set(ids).size, f.id).toBe(ids.length);
    }
  });
});
