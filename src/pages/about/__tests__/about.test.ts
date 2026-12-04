import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { FactTiles, type Tile } from '../AboutTiles';
import { EvidenceChain } from '../EvidenceChain';

const html = (el: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(el);
const text = (s: string) => s.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

const TILES: Tile[] = [
  { id: 'a', icon: 'lock', head: 'Local only', text: 'Nothing is sent anywhere.' },
  { id: 'b', icon: 'table', text: 'All data is synthetic.' },
];

describe('FactTiles', () => {
  const out = html(h(FactTiles, { tiles: TILES, label: 'Privacy', cols: 2 }));
  it('is a list with one item per tile, named', () => {
    expect(out).toContain('<ul class="about-tiles about-tiles--2" aria-label="Privacy">');
    expect(out.match(/<li /g)).toHaveLength(2);
  });
  it('keeps each text word for word and shows a head only where there is one', () => {
    expect(text(out)).toContain('Nothing is sent anywhere.');
    expect(text(out)).toContain('All data is synthetic.');
    expect(out.match(/about-tile-head/g)).toHaveLength(1);
  });
  it('hides the icons from assistive technology', () => {
    expect(out.match(/aria-hidden="true"/g)!.length).toBeGreaterThanOrEqual(2);
  });
});

describe('EvidenceChain', () => {
  const out = html(h(EvidenceChain));
  it('runs from the official source to the site, in order, as a list', () => {
    const t = text(out);
    expect(out).toContain('<ol class="chain"');
    const at = ['Official source', 'Graph item', 'Review', 'This site'].map((w) => t.indexOf(w));
    expect(at.every((n) => n >= 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
  });
  it('shows the three review levels with their texts and marks none as current', () => {
    const t = text(out);
    for (const w of ['Draft', 'Human reviewed', 'Expert verified']) expect(t).toContain(w);
    expect(t).not.toContain('current level');
    expect(out).not.toContain('rvl-li--now');
  });
  it('does not use the Draft label with its words', () => {
    expect(text(out)).not.toContain('not yet reviewed');
  });
});
