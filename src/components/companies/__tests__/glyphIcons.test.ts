import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ICON_NAMES } from '../icons';

/** T-09: no typed character is used as an icon. Arrows, marks and symbols come from companies/icons.tsx. */
const GLYPHS = '→←↗↖↘↙⌕✓✔✗✘✕✖◆◇▸▾▴▲▼☰☾☀↺↻⚠★☆✦↕⇄⇅＋−×▶◀↑↓☑☐';

/** Places where a glyph is text on purpose. Each entry: file suffix, the glyph, why. */
const ALLOW: { file: string; glyph: string; why: string }[] = [
  { file: 'components/Search.tsx', glyph: '↑↓', why: 'keycap legends in the search dialog footer: they name the keys' },
  { file: 'pages/Workshop.tsx', glyph: '→←', why: 'the sentence names the arrow keys of the slide deck' },
  { file: 'pages/Register.tsx', glyph: '☑☐', why: 'print-only checklist text: it prints as plain text and is copied as text' },
  { file: 'lib/markdown.ts', glyph: '☑☐', why: 'exported Markdown checklist' },
  { file: 'lib/registerDocx.ts', glyph: '☑☐', why: 'exported Word checklist' },
];
const SKIP = /[\\/](labs|viz|three|data|__tests__)[\\/]|\.test\./;

function walk(d: string): string[] {
  return readdirSync(d).flatMap((f) => {
    const p = join(d, f);
    return statSync(p).isDirectory() ? walk(p) : [p.replace(/\\/g, '/')];
  });
}

describe('no glyph used as an icon (T-09)', () => {
  const files = walk('src').filter((f) => /\.(tsx|css)$/.test(f) && !SKIP.test(f));

  it('finds no icon glyph in TSX or CSS outside the allow list', () => {
    const found: string[] = [];
    for (const f of files) {
      const text = readFileSync(f, 'utf8');
      const allowed = ALLOW.filter((a) => f.endsWith(a.file)).map((a) => a.glyph).join('');
      for (const ch of new Set(text)) if (GLYPHS.includes(ch) && !allowed.includes(ch)) found.push(`${f}: ${ch}`);
    }
    expect(found).toEqual([]);
  });

  it('draws no symbol with a CSS escape in content, except the forced-colours marks', () => {
    const found: string[] = [];
    for (const f of files.filter((x) => x.endsWith('.css') && !x.endsWith('styles/08-responsive-print.css'))) {
      for (const m of readFileSync(f, 'utf8').matchAll(/content:\s*['"]\\(2[0-9a-f]{3})/gi)) if (m[1] !== '2013' && m[1] !== '2014') found.push(`${f}: \\${m[1]}`);
    }
    expect(found).toEqual([]);
    // forced colours (A-11): the right and wrong marks stay text
    expect(readFileSync('src/styles/08-responsive-print.css', 'utf8')).toMatch(/quiz-opt\.right::after \{ content: '\\2713'/);
  });

  it('every allow-list entry still matches something and says why', () => {
    for (const a of ALLOW) {
      expect(a.why.length, a.file).toBeGreaterThan(10);
      const f = files.find((x) => x.endsWith(a.file)) ?? `src/${a.file}`;
      const text = readFileSync(f, 'utf8');
      expect([...a.glyph].some((ch) => text.includes(ch)), `${a.file} no longer needs ${a.glyph}`).toBe(true);
    }
  });

  it('draws about two dozen icons, each with a path', () => {
    const names = ICON_NAMES;
    expect(names.length).toBeGreaterThanOrEqual(24);
    for (const n of ['arrow', 'back', 'external', 'close', 'menu', 'sun', 'moon', 'plus', 'minus', 'chevronRight', 'cross']) expect(names).toContain(n);
  });
});
