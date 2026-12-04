import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { LABS } from '../../../data/labs';
import { TIERS, TIER_BY_ID } from '../../../data/risks';
import { SHORT_NAME } from '../../../data/shortNames';
import type { UniverseNode } from '../../../three/Universe';
import { CORE_WORD, FlatOrbit, RING_WORD } from '../FlatOrbit';
import { howNodes } from '../homeLogic';
import { apart, labelBox, placeLabels, type LabelItem } from '../../../three/labelLogic';
import { FLAT, clampLabelX, flatLayout } from '../orbitLogic';

const item = (id: string, x: number, y: number, d: number, w = 80, h = 16): LabelItem => ({ id, x, y, w, h, d });

describe('placeLabels', () => {
  it('places the nearest first; a later name that would overlap it moves to its other side, or drops when neither fits', () => {
    const shown = placeLabels([item('far', 100, 100, 9), item('near', 110, 102, 1)], { W: 400, H: 300, max: 5 });
    expect([...shown.entries()]).toEqual([['near', false], ['far', true]]);
    const tight = placeLabels([item('far', 100, 100, 9), item('near', 110, 102, 1), item('top', 110, 76, 0)], { W: 400, H: 300, max: 5 });
    expect(tight.has('far')).toBe(false);
  });
  it('always shows the hovered label, even over another', () => {
    const shown = placeLabels([item('a', 100, 100, 1), item('b', 105, 100, 9)], { W: 400, H: 300, max: 5, hover: 'b' });
    expect(shown.get('b')).toBe(false);
    expect(shown.get('a')).toBe(true); // a gives way to the other side
  });
  it('keeps clear of obstacles (the core word, the key, the Pause button) and of the frame edge', () => {
    const core = { x0: 150, x1: 250, y0: 140, y1: 160 };
    const shown = placeLabels([item('onCore', 200, 130, 1), item('clipped', 395, 50, 2), item('free', 60, 250, 3)], { W: 400, H: 300, max: 5, obstacles: [core] });
    expect([...shown.entries()]).toEqual([['onCore', true], ['free', false]]); // the name under the core word goes above its node
    expect(placeLabels([item('boxed', 200, 145, 1)], { W: 400, H: 300, max: 5, obstacles: [core, { x0: 150, x1: 250, y0: 100, y1: 140 }] }).size).toBe(0);
  });
  it('hangs a name past its own sphere: below it, or above it in the lower half', () => {
    expect(labelBox({ x: 100, y: 100, w: 60, h: 16, r: 10 }, 6)).toEqual({ x0: 70, x1: 130, y0: 116, y1: 132 });
    expect(labelBox({ x: 100, y: 100, w: 60, h: 16, r: 10, above: true }, 6)).toEqual({ x0: 70, x1: 130, y0: 68, y1: 84 });
  });
  it('drops a name that would sit on the sphere of another node, but not on its own', () => {
    const a = { ...item('a', 100, 100, 1), r: 10 };
    const b = { ...item('b', 100, 130, 2), r: 12 }; // right under a's name
    const shown = placeLabels([a, b], { W: 400, H: 300, max: 5 });
    expect(shown.get('a')).toBe(true); // below is taken by b's sphere, so a's name goes above
    expect(shown.get('b')).toBe(false);
    const boxed = { ...a, y: 20 }; // no room above either
    expect(placeLabels([boxed, { ...b, y: 50 }], { W: 400, H: 300, max: 5 }).has('a')).toBe(false);
    expect(placeLabels([a], { W: 400, H: 300, max: 5 }).has('a')).toBe(true);
  });
  it('shows at most `max` labels besides none overlapping', () => {
    const many = Array.from({ length: 12 }, (_, i) => item(`n${i}`, 40 + (i % 4) * 100, 30 + Math.floor(i / 4) * 80, i));
    const shown = placeLabels(many, { W: 420, H: 300, max: 7 });
    expect(shown.size).toBe(7);
    const boxes = many.filter((m) => shown.has(m.id)).map((m) => labelBox(m, 6));
    for (const a of boxes) for (const b of boxes) if (a !== b) expect(apart(a, b)).toBe(true);
  });
});

describe('flat layout', () => {
  const nodes = LABS.map((l) => ({ id: l.id, ring: TIER_BY_ID[l.tier].ring - 1 }));
  const pts = flatLayout(nodes);
  it('places every example inside the 4:3 drawing with room for its dot', () => {
    expect(pts).toHaveLength(LABS.length);
    for (const p of pts) {
      expect(p.x - FLAT.DOT * 1.4).toBeGreaterThan(0);
      expect(p.x + FLAT.DOT * 1.4).toBeLessThan(FLAT.W);
      expect(p.y - FLAT.DOT * 1.4).toBeGreaterThan(0);
      expect(p.y + FLAT.DOT * 1.4).toBeLessThan(FLAT.H);
    }
  });
  it('keeps the dots of one ring apart', () => {
    for (const r of [0, 1, 2, 3]) {
      const ring = pts.filter((p) => p.ring === r);
      for (const a of ring) for (const b of ring) if (a !== b) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(FLAT.DOT * 2);
    }
  });
  it('keeps the core word clear of the inner dots', () => {
    const w = CORE_WORD.length * 13; // 24-unit type
    const word = { x0: FLAT.CX - w / 2, x1: FLAT.CX + w / 2, y0: FLAT.CY + 34, y1: FLAT.CY + 60 };
    for (const p of pts) expect(apart(word, { x0: p.x - FLAT.DOT, x1: p.x + FLAT.DOT, y0: p.y - FLAT.DOT, y1: p.y + FLAT.DOT })).toBe(true);
  });
  it('clamps a label inside the drawing', () => {
    expect(clampLabelX(5, 200)).toBe(108);
    expect(clampLabelX(FLAT.W - 5, 200)).toBe(FLAT.W - 108);
    expect(clampLabelX(400, 200)).toBe(400);
  });
});

describe('FlatOrbit markup', () => {
  const nodes: UniverseNode[] = LABS.map((l) => ({ id: l.id, ring: TIER_BY_ID[l.tier].ring - 1, glyph: l.glyph, title: l.model, app: l.app, short: SHORT_NAME[l.id], color: '#6fb59d', status: TIER_BY_ID[l.tier].label, tierColor: '#6fb59d', explored: false }));
  const html = renderToStaticMarkup(h(FlatOrbit, { nodes, rings: ['#111111', '#222222', '#333333', '#444444'] }));
  it('is one labelled picture with every example drawn and no canvas', () => {
    expect(html).toContain('role="img"');
    expect(html).toContain('aria-label="All models orbiting from classical machine learning in the centre to AI agents at the edge"');
    expect(html.match(/class="hf-node /g)).toHaveLength(LABS.length);
    expect(html).not.toContain('<canvas');
    expect(html).toContain(CORE_WORD);
  });
  it('has one button per family that carries its ring, so its name differs from the list filter', () => {
    const buttons = [...html.matchAll(/<button[^>]*class="hf-fam"[^>]*>(.*?)<\/button>/g)].map((m) => m[1].replace(/<[^>]*>/g, '').trim());
    expect(buttons).toEqual(TIERS.map((t, i) => `${RING_WORD[i]} ${t.label}`));
    expect(html).toContain('aria-pressed="false"');
  });
  it('shows no example card until one is picked', () => {
    expect(html).not.toContain('hf-card"');
    expect(html).toContain('aria-live="polite"');
  });
});

describe('howNodes', () => {
  it('keeps the step words and links as they are', () => {
    const steps = [{ t: 'List', d: 'Add each tool.', to: '/register' }];
    expect(howNodes(steps)).toEqual([{ id: '/register', label: 'List', to: '/register', meta: 'Add each tool.' }]);
  });
});
