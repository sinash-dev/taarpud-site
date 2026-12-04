import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { COMPARE, TOPICS } from '../../../data/compare';
import { FRAMEWORKS } from '../../../data/frameworks';
import { FirmnessProfile } from '../FirmnessProfile';
import { LEVEL, firmnessProfile } from '../logic';

describe('firmness profile', () => {
  it('has one cell per topic, in topic order, from the same table as the strength grid', () => {
    for (const f of FRAMEWORKS) {
      const cells = firmnessProfile(f.id);
      expect(cells.map((c) => c.id)).toEqual(TOPICS.map((t) => t.id));
      for (const c of cells) {
        expect(c.level).toBe(COMPARE[c.id][f.id][0]);
        expect(c.word).toBe(LEVEL[c.level]);
      }
    }
  });
  it('writes the rubric word and three bars in every cell, and adds nothing up', () => {
    const html = renderToStaticMarkup(h(FirmnessProfile, { initial: 'eu' }));
    const cells = html.match(/<li class="cmp-prof-cell"[\s\S]*?<\/li>/g) ?? [];
    expect(cells).toHaveLength(11);
    for (const c of cells) {
      expect(c.match(/class="cmp-bar( is-on)?"/g)).toHaveLength(3);
      expect(LEVEL.some((w) => c.includes(`>${w}<`))).toBe(true);
    }
    expect(html).not.toMatch(/\d+ ?(\/|of) ?(11|33)\b/);
    expect(html).toContain('<select');
    expect(html.match(/<option/g)).toHaveLength(FRAMEWORKS.length);
  });
});
