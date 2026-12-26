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

/* ---------- the dark sections the pages really show: their colours are read from the shipped styles ---------- */
const sheet = (file: string) =>
  [...readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .map(([, selector, body]) => ({ selector: selector.trim(), body }));
/** the declaration of the first rule with exactly this selector that has one; a renamed rule fails the test */
function declared(file: string, selector: string, property: string): string {
  for (const r of sheet(file)) {
    const m = r.selector === selector && r.body.match(new RegExp(`(?:^|;)\\s*${property}:\\s*([^;]+)`));
    if (m) return m[1];
  }
  throw new Error(`${file}: no ${property} for ${selector}`);
}
type Rgba = [number, number, number, number];
const colours = (value: string): Rgba[] =>
  (value.match(/#[0-9a-f]{3,6}\b|rgba?\([^)]*\)/gi) ?? []).map((c) => {
    if (!c.startsWith('#')) {
      const [r, g, b, a = 1] = c.match(/[\d.]+/g)!.map(Number);
      return [r, g, b, a];
    }
    const h = c.length === 4 ? [...c.slice(1)].map((x) => x + x).join('') : c.slice(1);
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).concat(1) as Rgba;
  });
const hex = (c: number[]) => '#' + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

const PAGE = 'components/page/page.css';
const SPRINT = 'components/page/sprint.css';
const SCENE = 'components/scene/scene.css';
const HUB = 'components/logo-hub/logo-hub.css';
const SALES = 'components/page/sales.css';
/** [the section, where its background is declared, the selectors of the small texts on it] */
const DARK: [name: string, file: string, background: string, texts: [file: string, selector: string][]][] = [
  ['price', PAGE, '.bp-pricing', [
    [PAGE, '.bp-pricing'], [PAGE, '.bp-pricing :is(.bp-price-label, .bp-scope-h)'], [PAGE, '.bp-pricing .bp-scope-list.bp-scope-out li'],
    [PAGE, '.bp-pricing :is(.bp-price-terms, .bp-disclaimer, .bp-intro, .bp-scope-out li)'],
    [SALES, '.volumes > li'], [SALES, '.volumes .volume-limit'], [SALES, ".volumes [data-offer='watch']"],
  ]],
  ['scene', SCENE, '.story', [[SCENE, '.chapter-text > p'], [SCENE, '.story .story-under'], [SCENE, '.chapter-text > p.story-aside']]],
  ['subpage opening', SPRINT, '.bp-lead', [[SPRINT, '.bp-lead-text'], [SPRINT, '.bp-h1-muted'], [SPRINT, '.bp-block']]],
  ['404', PAGE, '.bp-lost', [[PAGE, '.bp-lost-text']]],
  ['hub', HUB, '.hub', [[HUB, '.hub-finding'], [HUB, '.hub-text'], [HUB, '.hub-head p']]],
  ['closing', PAGE, '.bp-contact', [[PAGE, '.bp-contact-body'], [PAGE, '.bp-contact-base']]],
];

describe('text on the dark sections: every stop of the gradient, >= 4.5', () => {
  for (const [name, file, background, texts] of DARK) {
    const stops = colours(declared(file, background, 'background'));
    for (const [from, selector] of texts) {
      it(`${name}: ${selector}`, () => {
        const [r, g, b, a] = colours(declared(from, selector, 'color'))[0];
        expect(stops.length).toBeGreaterThan(0);
        for (const stop of stops) {
          const over = hex([r, g, b].map((v, i) => v * a + stop[i] * (1 - a)));
          expect(ratio(over, hex(stop)), `on ${hex(stop)}`).toBeGreaterThanOrEqual(4.5);
        }
      });
    }
  }
});
