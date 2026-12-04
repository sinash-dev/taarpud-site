import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Contrast of every colour token pair in both themes and on the dark islands (.stage, .figure); values are read from the CSS, not copied.
const css = readFileSync(join(__dirname, '../../styles/01-tokens.css'), 'utf8');
const block = (start: string) => {
  const i = css.indexOf(start);
  expect(i, start).toBeGreaterThanOrEqual(0);
  return css.slice(i, css.indexOf('\n}', i));
};
const read = (b: string) => Object.fromEntries([...b.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\b/g)].map((m) => [m[1], m[2].toLowerCase()]));
const darkOnly = read(block(':root {'));
const lightOnly = read(block(":root[data-theme='light'] {"));
const islandOnly = read(block('.stage, .figure {'));
const themes: Record<string, Record<string, string>> = {
  dark: darkOnly,
  light: { ...darkOnly, ...lightOnly },
  island: { ...darkOnly, ...islandOnly },
};

const lum = (hex: string) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

// text 4.5:1; borders that carry meaning 3:1
const TEXT = ['ink', 'ink2', 'muted', 'dim', 'accent', 'focus', 'rubric', 'accent-hover', 'good', 'bad'];
const PAIRS: [string, string][] = [
  ['on-accent', 'accent'],
  ['status-now-ink', 'status-now-bg'], ['status-next-ink', 'status-next-bg'], ['status-check-ink', 'status-check-bg'], ['status-none-ink', 'status-none-bg'], ['draft-ink', 'draft-bg'],
  ['ink', 'status-now-bg'], ['ink', 'status-next-bg'], ['ink', 'status-check-bg'], ['ink', 'draft-bg'],
];

describe('colour tokens (spec 4.1)', () => {
  for (const [name, t] of Object.entries(themes)) {
    describe(name, () => {
      for (const surface of ['bg', 'paper']) {
        for (const fg of TEXT) it(`${fg} on ${surface} is at least 4.5:1`, () => expect(ratio(t[fg], t[surface]), `${t[fg]} on ${t[surface]}`).toBeGreaterThanOrEqual(4.5));
        it(`line-strong on ${surface} is at least 3:1`, () => expect(ratio(t['line-strong'], t[surface])).toBeGreaterThanOrEqual(3));
      }
      for (const [fg, bg] of PAIRS) it(`${fg} on ${bg} is at least 4.5:1`, () => expect(ratio(t[fg], t[bg]), `${t[fg]} on ${t[bg]}`).toBeGreaterThanOrEqual(4.5));
    });
  }

  it('a stage keeps the dark palette and a line-strong border that stands out from the page in both themes', () => {
    expect(ratio(themes.island['line-strong'], themes.light.bg)).toBeGreaterThanOrEqual(3);
    expect(ratio(themes.island['line-strong'], themes.dark.bg)).toBeGreaterThanOrEqual(3);
    for (const n of ['bg', 'paper', 'paper2', 'ink', 'ink2', 'muted', 'dim', 'line-strong', 'accent', 'rubric']) expect(themes.island[n], n).toBe(themes.dark[n]);
  });
  it('matches the values computed in the spec', () => {
    expect(ratio(themes.light.ink, themes.light.bg)).toBeCloseTo(16.14, 1);
    expect(ratio(themes.dark.muted, themes.dark.bg)).toBeCloseTo(7.95, 1);
    expect(ratio(themes.light.rubric, themes.light.bg)).toBeCloseTo(6.37, 1);
    expect(ratio(themes.dark['status-next-ink'], themes.dark['status-next-bg'])).toBeCloseTo(7.31, 1);
  });
  it('every new token is set in the dark theme, the light theme and on the islands', () => {
    for (const n of ['line-strong', 'focus', 'rubric', 'status-now-ink', 'status-now-bg', 'status-next-ink', 'status-next-bg', 'status-check-ink', 'status-check-bg', 'status-none-ink', 'status-none-bg', 'draft-ink', 'draft-bg']) {
      expect(darkOnly[n], `dark ${n}`).toBeTruthy();
      expect(lightOnly[n], `light ${n}`).toBeTruthy();
      expect(islandOnly[n], `island ${n}`).toBeTruthy();
    }
  });
});
