/** Names that must not come back, and code that nothing uses. */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const root = fileURLToPath(new URL('../..', import.meta.url));
const files = (dir: string): string[] => readdirSync(join(root, dir)).flatMap((n) => {
  const path = `${dir}/${n}`;
  return n === 'screenshots' ? [] : statSync(join(root, path)).isDirectory() ? files(path) : [path];
});
const text = (path: string) => readFileSync(join(root, path), 'utf8');

describe('tidy', () => {
  it('names no tool that a real company sells', () => {
    // written in two halves, so that this file does not hold the name
    const taken = new RegExp(['call', 'sense'].join('[ -]?'), 'i');
    expect([...files('src'), ...files('e2e')].filter((f) => taken.test(text(f)))).toEqual([]);
  });
  it('holds no code and no style that nothing uses', () => {
    expect(['src/site/FindingRows.tsx', 'src/content/finding.ts'].filter((f) => existsSync(join(root, f)))).toEqual([]);
    const css = files('src').filter((f) => f.endsWith('.css'));
    const dead = /\.(rows?|row-(app|source)|result|bp-point-list|bp-kicker|bp-ink|bp-actions|bp-narrow)(?![\w-])/;
    expect(css.filter((f) => dead.test(text(f).replace(/\/\*[\s\S]*?\*\//g, '')))).toEqual([]);
  });
});
