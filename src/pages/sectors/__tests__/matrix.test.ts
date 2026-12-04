import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SECTORS } from '../../../data/sectors';
import { COLS, LEVEL, MATRIX_CAPTION, SectorMatrix } from '../Matrix';

const html = renderToStaticMarkup(h(SectorMatrix));
const rows = html.split('<tr>').slice(2); // header row first

describe('V-10: sector matrix', () => {
  it('has a caption, column and row scope, and one row per sector', () => {
    expect(html).toContain(`<caption class="sx-cap">${MATRIX_CAPTION}</caption>`);
    expect(html.match(/<th scope="col"/g)).toHaveLength(COLS.length + 1);
    expect(html.match(/<th scope="row"/g)).toHaveLength(SECTORS.length);
    expect(rows).toHaveLength(SECTORS.length);
  });
  it('keeps the three cell words and every note, now visible', () => {
    expect(LEVEL).toEqual({ yes: 'Applies', some: 'In some cases', no: 'Not usually' });
    for (const [i, s] of SECTORS.entries()) {
      for (const c of COLS) {
        const cell = s.matrix[c.k];
        expect(rows[i]).toContain(`<b class="sx-word">${LEVEL[cell.level]}</b>`);
        expect(rows[i]).toContain(cell.note.replace(/&/g, '&amp;'));
      }
    }
    expect(html).not.toContain('sr-only');
  });
  it('gives every cell a mark whose shape differs by level (readable in greyscale) and a column label for the block layout', () => {
    const cells = html.match(/<td [^>]*>[\s\S]*?<\/td>/g) ?? [];
    expect(cells).toHaveLength(SECTORS.length * COLS.length);
    for (const c of cells) {
      expect(c).toMatch(/<svg class="sx-mark sx-mark-(yes|some|no)"/);
      expect(c).toMatch(/data-label="[^"]+"/);
    }
    const shape = (l: string) => /<svg class="sx-mark sx-mark-yes"[\s\S]*?<\/svg>/.exec(html)![0] && html.match(new RegExp(`<svg class="sx-mark sx-mark-${l}"[\\s\\S]*?</svg>`))![0];
    expect(new Set(['yes', 'some', 'no'].map(shape)).size).toBe(3);
  });
  it('uses all three levels in the data', () => {
    const levels = new Set(SECTORS.flatMap((s) => COLS.map((c) => s.matrix[c.k].level)));
    expect(levels).toEqual(new Set(['yes', 'some', 'no']));
  });
});
