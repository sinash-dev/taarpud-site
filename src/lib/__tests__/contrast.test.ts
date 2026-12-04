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

const root = block(':root');
const stage = block('.stage, .figure');
const stageVoid = css.match(/--stage-void:\s*(#[0-9a-f]{6})/i)![1];
const TEXT = ['ink', 'ink2', 'muted', 'accent', 'rubric', 'good', 'bad', 'amber'];
const SURFACES = ['bg', 'paper', 'paper2'];

describe('light palette: WCAG contrast', () => {
  it('page background is pure white', () => {
    expect(root.bg).toBe('#ffffff');
    expect(root.paper).toBe('#ffffff');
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
