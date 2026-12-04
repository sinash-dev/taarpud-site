import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SECTORS } from '../../../data/sectors';
import Sectors from '../../Sectors';
import { COLS, LEVEL } from '../Matrix';
import { SectorMarks } from '../Strip';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');

describe('sector marks', () => {
  it('shows the four rules of a sector with the matrix row data: a mark, its word, and the rule name', () => {
    for (const s of SECTORS) {
      const html = renderToStaticMarkup(h(SectorMarks, { sector: s, compact: true }));
      expect(html.match(/<li /g)).toHaveLength(COLS.length);
      for (const c of COLS) {
        expect(html).toContain(esc(c.label));
        expect(html).toContain(`<b class="sx-mi-word">${LEVEL[s.matrix[c.k].level]}</b>`);
      }
      expect(html.match(/<svg class="sx-mark sx-mark-(yes|some|no)"/g)).toHaveLength(COLS.length);
      expect(html).not.toContain('sx-mi-note');
    }
  });
  it('adds the matrix notes in the full row at the top of a sector page', () => {
    const s = SECTORS[0];
    const html = renderToStaticMarkup(h(SectorMarks, { sector: s, label: 'x' }));
    for (const c of COLS) expect(html).toContain(esc(s.matrix[c.k].note));
    expect(html).toContain('aria-label="x"');
  });
});

describe('sector pages', () => {
  it('the index has the four marks on each of the six cards, and the matrix table is unchanged', () => {
    const html = renderToStaticMarkup(h(Sectors, { param: undefined } as never));
    expect(html.match(/class="card card-pad lift sec-card"/g)).toHaveLength(SECTORS.length);
    expect(html.match(/<ul class="sx-strip sx-strip--compact"/g)).toHaveLength(SECTORS.length);
    expect(html.match(/<table class="sec-matrix"/g)).toHaveLength(1);
  });
  it('every sector page shows its marks at the top, and "Where to start" is a sequence list with the same sentences', () => {
    for (const s of SECTORS) {
      const html = renderToStaticMarkup(h(Sectors, { param: s.id } as never));
      expect(html.indexOf('class="sx-strip"')).toBeGreaterThan(0);
      expect(html.indexOf('class="sx-strip"')).toBeLessThan(html.indexOf('id="sec-eu"'));
      const list = /<ol class="pth pth--seq sec-path"[\s\S]*?<\/ol>/.exec(html)![0];
      expect(list).toContain('aria-label="Where to start"');
      expect(list.match(/<li /g)).toHaveLength(s.steps.length);
      for (const t of s.steps) expect(list).toContain(esc(t));
      expect(html).not.toContain('sec-steps');
    }
  });
});
