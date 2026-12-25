/** SHOW_GERMAN off (the default): nothing German is in what gets published, and nothing leads to it. */
import { expect, test } from '@playwright/test';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { DIST, GERMAN } from './routes';

test.skip(GERMAN, 'this build shows German');

/** the two apps published beside the site have their own builds */
const OTHERS = /^(scan|workbench)([\\/]|$)/;
const files = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)]));

/** also written by the code of an English page: a term on the legal page, and the name of a copy section */
const ENGLISH_PAGES_SAY = ['Datenschutzerklärung', 'Notice above the English legal text'];

/** the values of the German copy and of the German interface words that no English file has too */
function germanTexts(): string[] {
  const read = (lang: string) =>
    readdirSync(`src/content/copy/${lang}`).map((f) => readFileSync(`src/content/copy/${lang}/${f}`, 'utf8')).join('\n');
  const english = read('en');
  const values = read('de').split(/\r?\n/).map((l) => l.replace(/^(#+|\d+\.|- [^:]+:|-)\s+/, '').trim());
  const ui = readFileSync('src/content/ui.ts', 'utf8').split('const DE: Ui')[1].split('export const UI')[0];
  const words = [...ui.matchAll(/: '([^']+)'/g)].map((m) => m[1]);
  return [...new Set([...values, ...words])].filter((v) => v.length >= 12 && !english.includes(v) && !ENGLISH_PAGES_SAY.includes(v));
}

test('no German page or text is in the build', () => {
  expect(existsSync(join(DIST, 'de'))).toBe(false);
  const shipped = files(DIST).filter((f) => /\.(js|html|css|xml|txt|json)$/.test(f) && !OTHERS.test(relative(DIST, f)));
  expect(shipped.filter((f) => f.endsWith('.js')).length).toBeGreaterThan(0);
  const all = shipped.map((f) => readFileSync(f, 'utf8')).join('\n');
  const texts = germanTexts();
  expect(texts.length).toBeGreaterThan(300);
  expect(texts.filter((t) => all.includes(t)).slice(0, 10)).toEqual([]);
  expect(all).not.toMatch(/\/de\/(shadow-ai|de-scoping-sprint|deal-unblocker|crash-test|guide|legal)/);
  // in the markup only: the script has a selector for these links, which finds none
  for (const f of shipped.filter((f) => /\.(html|xml)$/.test(f))) expect(readFileSync(f, 'utf8'), f).not.toContain('hreflang=');
});

// the host answers an unknown address with 404.html; `vite preview` answers with index.html, and the app shows the same
for (const path of ['de/', 'de/crash-test/']) {
  test(`${path} shows the not-found page`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('.bp-lost h1')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('a[hreflang], link[hreflang]')).toHaveCount(0);
  });
}
