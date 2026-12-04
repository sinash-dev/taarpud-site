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

const themes = {
  light: block(":root,\n:root[data-theme='light']"),
  dark: block(":root[data-theme='dark']"),
};
const stage = block('.stage, .figure');
const INKS = ['ink', 'ink2', 'muted', 'accent', 'rubric', 'good', 'bad'];
const SURFACES = ['bg', 'paper', 'paper2'];

describe('WCAG AA contrast', () => {
  for (const [name, t] of Object.entries(themes)) {
    for (const ink of INKS) for (const s of SURFACES) {
      it(`${name}: ${ink} on ${s} >= 4.5`, () => expect(ratio(t[ink], t[s])).toBeGreaterThanOrEqual(4.5));
    }
    it(`${name}: button text on accent >= 4.5`, () => expect(ratio(t['on-accent'], t.accent)).toBeGreaterThanOrEqual(4.5));
    it(`${name}: button text on accent-hover >= 4.5`, () => expect(ratio(t['on-accent'], t['accent-hover'])).toBeGreaterThanOrEqual(4.5));
  }
  const void_ = css.match(/--stage-void:\s*(#[0-9a-f]{6})/i)![1];
  for (const ink of ['ink', 'ink2', 'muted', 'accent', 'good', 'bad', 'rubric']) {
    it(`stage: ${ink} on stage-void >= 4.5`, () => expect(ratio(stage[ink], void_)).toBeGreaterThanOrEqual(4.5));
  }
});
