import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync(new URL('../../styles/tokens.css', import.meta.url), 'utf8');

/** token map for one rule block, found by its selector text */
function block(selector: string): Record<string, string> {
  const i = css.indexOf(selector + ' {');
  if (i < 0) throw new Error('selector not found: ' + selector);
  const body = css.slice(css.indexOf('{', i) + 1, css.indexOf('}', i));
  const out: Record<string, string> = {};
  for (const m of body.matchAll(/--([a-z0-9-]+):\s*([^;]+);/g)) out[m[1]] = m[2].trim();
  return out;
}
const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

/** resolve `var(--x)` aliases against the same block */
function resolve(map: Record<string, string>) {
  const out = { ...map };
  for (const k of Object.keys(out)) {
    const m = out[k].match(/^var\(--([a-z0-9-]+)\)$/);
    if (m) out[k] = map[m[1]];
  }
  return out;
}
const root = resolve(block(':root'));
const stage = resolve(block('.stage, .figure'));
const stageVoid = css.match(/--stage-void:\s*(#[0-9a-f]{6})/i)![1];
const TEXT = ['ink', 'ink2', 'muted', 'blue', 'blue-hover', 'accent', 'rubric', 'good', 'bad', 'amber'];
const SURFACES = ['bg', 'paper', 'paper2'];

describe('light palette: WCAG contrast', () => {
  it('page background is pure white', () => {
    expect(root.bg).toBe('#ffffff');
    expect(root.paper).toBe('#ffffff');
  });
  it('uses the blueprint tokens', () => {
    expect(root.blue).toBe('#1C39BB');
    expect(root.accent).toBe('#1C39BB');
    expect(root['hub-top']).toBe('#1C39BB');
    expect(root['hub-bottom']).toBe('#000000');
  });
  it('has no dark theme or colour-scheme media rules', () => {
    expect(css).not.toMatch(/data-theme/);
    expect(css).not.toMatch(/prefers-color-scheme/);
  });
  for (const ink of TEXT) {
    for (const s of SURFACES) {
      it(`${ink} on ${s} >= 4.5`, () => expect(ratio(root[ink], root[s])).toBeGreaterThanOrEqual(4.5));
    }
    it(`stage: ${ink} on stage-void >= 4.5`, () => expect(ratio(stage[ink], stageVoid)).toBeGreaterThanOrEqual(4.5));
  }
  for (const ink of ['ink', 'ink2', 'muted']) {
    it(`${ink} on white >= 7`, () => expect(ratio(root[ink], '#ffffff')).toBeGreaterThanOrEqual(7));
    it(`stage: ${ink} on stage-void >= 7`, () => expect(ratio(stage[ink], stageVoid)).toBeGreaterThanOrEqual(7));
  }
  it('ink2 on white >= 12', () => expect(ratio(root.ink2, '#ffffff')).toBeGreaterThanOrEqual(12));
  it('button text on accent >= 4.5', () => expect(ratio(root['on-accent'], root.accent)).toBeGreaterThanOrEqual(4.5));
  it('button text on accent-hover >= 4.5', () => expect(ratio(root['on-accent'], root['accent-hover'])).toBeGreaterThanOrEqual(4.5));
});

describe('home hub (white text on the Persian-blue to black gradient)', () => {
  const BLUE = root['hub-top'];
  /** composite white at `alpha` over a hex background */
  const over = (alpha: number, bg: string) => {
    const n = parseInt(bg.slice(1), 16);
    const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(255 * alpha + v * (1 - alpha)));
    return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
  };
  it('white on #1C39BB >= 7 (hub-top, the lightest point of the gradient)', () => expect(ratio('#ffffff', BLUE)).toBeGreaterThanOrEqual(7));
  it('white on hub-bottom >= 7', () => expect(ratio('#ffffff', root['hub-bottom'])).toBeGreaterThanOrEqual(7));
  // 24px bold counts as large text (3:1); the muted second sentence is white at 0.62
  it('white at 0.62 on #1C39BB, 24px bold, >= 3', () => expect(ratio(over(0.62, BLUE), BLUE)).toBeGreaterThanOrEqual(3));
  it('white at 0.62 on hub-bottom, 24px bold, >= 3', () => expect(ratio(over(0.62, root['hub-bottom']), root['hub-bottom'])).toBeGreaterThanOrEqual(3));
  // small hub text: label lines (13px) are white at 0.78, so they need the normal 4.5:1 threshold
  it('white at 0.78 on #1C39BB (13px labels) >= 4.5', () => expect(ratio(over(0.78, BLUE), BLUE)).toBeGreaterThanOrEqual(4.5));
  it('white on dark Persian blue #12267F (hub/steps mid stop) >= 7', () => expect(ratio('#ffffff', '#12267F')).toBeGreaterThanOrEqual(7));
  it('#1C39BB on white (headings, links) >= 7', () => expect(ratio('#1C39BB', '#ffffff')).toBeGreaterThanOrEqual(7));
  // Steps: inactive title (32px bold, large) white 0.55, inactive body white 0.72, both on the lightest point #1C39BB
  it('inactive step title white at 0.55 on #1C39BB, 32px bold, >= 3', () => expect(ratio(over(0.55, BLUE), BLUE)).toBeGreaterThanOrEqual(3));
  it('inactive step body white at 0.72 on #1C39BB >= 4.5', () => expect(ratio(over(0.72, BLUE), BLUE)).toBeGreaterThanOrEqual(4.5));
  // white-page header over the hero: outlined CTA text is full white
  it('over-hero header text (white) on #1C39BB >= 4.5', () => expect(ratio('#ffffff', BLUE)).toBeGreaterThanOrEqual(4.5));
});
