import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import Crosswalk from '../../Crosswalk';
import { HEAT_SHAPE, XW_VIEWS, stepCell } from '../logic';

describe('crosswalk heat view: arrow keys', () => {
  // r0: buttons at 0,1,3   r1: 0 only   r2: 1,2
  const grid = [[true, true, false, true], [true, false, false, false], [false, true, true, false]];
  it('moves along a row and skips cells without a button', () => {
    expect(stepCell('ArrowRight', grid, 0, 1)).toEqual([0, 3]);
    expect(stepCell('ArrowLeft', grid, 0, 3)).toEqual([0, 1]);
    expect(stepCell('ArrowRight', grid, 0, 3)).toBeNull();
    expect(stepCell('ArrowLeft', grid, 0, 0)).toBeNull();
  });
  it('swaps left and right in a right-to-left page', () => {
    expect(stepCell('ArrowLeft', grid, 0, 1, false, true)).toEqual([0, 3]);
    expect(stepCell('ArrowRight', grid, 0, 3, false, true)).toEqual([0, 1]);
  });
  it('moves down and up the same column, skipping rows that have no button there', () => {
    expect(stepCell('ArrowDown', grid, 0, 1)).toEqual([2, 1]);
    expect(stepCell('ArrowUp', grid, 2, 1)).toEqual([0, 1]);
    expect(stepCell('ArrowDown', grid, 2, 1)).toBeNull();
    expect(stepCell('ArrowUp', grid, 0, 0)).toBeNull();
  });
  it('Home and End go to the ends of the row, with ctrl of the grid', () => {
    expect(stepCell('Home', grid, 0, 3)).toEqual([0, 0]);
    expect(stepCell('End', grid, 0, 0)).toEqual([0, 3]);
    expect(stepCell('Home', grid, 2, 2, true)).toEqual([0, 0]);
    expect(stepCell('End', grid, 0, 0, true)).toEqual([2, 2]);
    expect(stepCell('a', grid, 0, 0)).toBeNull();
  });
});

describe('crosswalk heat view: the page', () => {
  const html = renderToStaticMarkup(h(Crosswalk));
  it('starts as the table and offers the two looks as radios', () => {
    expect(XW_VIEWS.map((v) => v.label)).toEqual(['Table', 'Heat']);
    expect(html).toContain('role="radiogroup"');
    expect(html).toContain('<input type="radio" name="xw-view" checked="" value="table"/>');
    expect(html).toContain('<input type="radio" name="xw-view" value="heat"/>');
    expect(html).toContain('<table class="xw" data-view="table"');
    expect(html).not.toContain('xw-read');
  });
  it('keeps the legend as it was: four strength words and one "site" tag, with the number badges', () => {
    const legend = /<ul class="xw-legend"[\s\S]*?<\/ul>/.exec(html)![0];
    expect(legend.match(/<li>/g)).toHaveLength(5);
    expect(legend.match(/class="xw-tag"/g)).toHaveLength(1);
    expect(legend).toContain('At least one full mapping to a binding rule');
    expect(legend).not.toContain('xw-sw');
  });
  it('gives every mapped cell a mark that the CSS only shows in the heat view, and the strength word to screen readers', () => {
    const buttons = html.match(/<button class="xw-cell"[\s\S]*?<\/button>/g) ?? [];
    expect(buttons.length).toBeGreaterThan(60);
    const graph = buttons.filter((b) => b.includes('data-s="'));
    expect(graph.length).toBeGreaterThan(40);
    for (const b of graph) {
      expect(b).toMatch(/<span class="xw-hm" data-s="[123]" aria-hidden="true">/);
      expect(b).toMatch(/class="sr-only">, .+ under .+, (No|Mapped|Only|At least)/);
    }
    expect(HEAT_SHAPE).toEqual(['dash', 'ring', 'half', 'full']);
  });
});
