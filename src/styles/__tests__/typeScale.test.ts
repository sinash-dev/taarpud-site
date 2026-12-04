import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

/**
 * Type-scale lint (T-02). Every literal `font-size` in px or rem in the site CSS must be a
 * type-scale token, unless it is listed in ALLOW below with a reason. Never-touch areas are
 * skipped: labs, viz and three folders, the token file itself, @media print blocks, figures,
 * stages, memos, certificates, workshop slides and SVG.
 */

const SRC = fileURLToPath(new URL('../..', import.meta.url));
const NEVER_DIRS = ['labs/', 'viz/', 'three/'];
const NEVER_FILES = ['styles/01-tokens.css'];
const NEVER_SELECTOR = /\.(figure|stage|memo|cert|slide|ws-)|svg|@media[^{]*print/;

/** Literal sizes left on purpose: file, selector (substring of the rule header) and reason. */
const ALLOW: { file: string; selector: string; reason: string }[] = [
  { file: 'styles/10-pages.css', selector: '.wt-year', reason: 'T-02 table: 64px decorative year, left as is' },
  { file: 'styles/06-blocks.css', selector: '.stat-v', reason: 'T-02: a number is never shrunk by more than 3px (22px to 18px)' },
  { file: 'styles/12-pages-company.css', selector: '.co-price', reason: 'T-02: a price is never shrunk by more than 3px (22px to 18px)' },
  { file: 'components/companies/companies.css', selector: '.fc-price .co-price', reason: 'T-02: a price is never shrunk by more than 3px (32px)' },
];

function cssFiles(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) cssFiles(p, out);
    else if (name.endsWith('.css')) out.push(p);
  }
  return out;
}

function literalDeclarations(text: string): { header: string; value: string }[] {
  const src = text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
  const found: { header: string; value: string }[] = [];
  const stack: string[] = [];
  let buf = '';
  const flush = () => {
    const m = /font-size\s*:\s*([^;}]+?)\s*$/.exec(buf);
    if (m && /\d(px|rem)\b/.test(m[1]) && !stack.some((h) => NEVER_SELECTOR.test(h))) {
      found.push({ header: stack[stack.length - 1] ?? '', value: m[1] });
    }
    buf = '';
  };
  for (const c of src) {
    if (c === '{') {
      stack.push(buf.trim().replace(/\s+/g, ' '));
      buf = '';
    } else if (c === '}') {
      flush();
      stack.pop();
    } else if (c === ';') {
      flush();
    } else {
      buf += c;
    }
  }
  return found;
}

describe('type scale (T-02)', () => {
  const files = cssFiles(SRC).filter((f) => {
    const rel = relative(SRC, f).split(sep).join('/');
    return !NEVER_DIRS.some((d) => rel.startsWith(d)) && !NEVER_FILES.includes(rel);
  });

  it('finds CSS files to check', () => {
    expect(files.length).toBeGreaterThan(20);
  });

  it('has no literal px or rem font-size outside the allow list', () => {
    const violations: string[] = [];
    for (const f of files) {
      const rel = relative(SRC, f).split(sep).join('/');
      for (const d of literalDeclarations(readFileSync(f, 'utf8'))) {
        const allowed = ALLOW.some((a) => a.file === rel && d.header.includes(a.selector));
        if (!allowed) violations.push(`${rel} | ${d.header} | font-size: ${d.value.trim()}`);
      }
    }
    expect(violations).toEqual([]);
  });
});
