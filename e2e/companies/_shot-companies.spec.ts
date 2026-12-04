/**
 * Screenshots of the five "For companies" pages for the PR. Runs only when SHOTS is set:
 *   SHOTS=1 npx playwright test e2e/companies/_shot-companies.spec.ts --project=desktop
 * Writes JPEG (quality 70) into docs/screenshots/for-companies/. A page taller than 12000 px is split
 * into part-1, part-2 and so on. Each file must stay under 1.2 MB; the test fails otherwise.
 */
import { test, type Page } from '@playwright/test';
import { mkdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { COMPANY_PAGES, gotoPage } from './helpers';

const OUT = join(process.cwd(), 'docs', 'screenshots', 'for-companies');
const MAX_HEIGHT = 12000;
const MAX_BYTES = 1.2 * 1024 * 1024;

async function shoot(page: Page, name: string) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  const width = await page.evaluate(() => document.documentElement.clientWidth);
  const parts = height > MAX_HEIGHT ? Math.ceil(height / MAX_HEIGHT) : 1;
  const chunk = Math.ceil(height / parts);
  const files: string[] = [];
  for (let i = 0; i < parts; i++) {
    const y = i * chunk;
    const h = Math.min(chunk, height - y);
    const base = parts > 1 ? `${name}-part-${i + 1}` : name;
    const file = join(OUT, `${base}.jpg`);
    await page.screenshot({ path: file, type: 'jpeg', quality: 70, fullPage: true, clip: { x: 0, y, width, height: h } });
    const size = statSync(file).size;
    if (size > MAX_BYTES) throw new Error(`${file} is ${size} bytes, over the 1.2 MB limit`);
    files.push(`${file} (${Math.round(size / 1024)} KB)`);
  }
  return files;
}

test('company page screenshots', async ({ page }) => {
  test.skip(!process.env.SHOTS, 'set SHOTS=1');
  test.setTimeout(300_000);
  mkdirSync(OUT, { recursive: true });
  const written: string[] = [];
  for (const w of [1366, 390] as const) {
    const tag = w === 1366 ? 'desktop' : 'mobile';
    await page.setViewportSize({ width: w, height: 900 });
    for (const pg of COMPANY_PAGES) {
      await gotoPage(page, pg.path, 'light');
      await page.waitForTimeout(400);
      written.push(...(await shoot(page, `${pg.name}-${tag}`)));
    }
  }
  await page.setViewportSize({ width: 1366, height: 900 });
  await gotoPage(page, 'services/assessment/', 'dark');
  await page.waitForTimeout(400);
  written.push(...(await shoot(page, 'assessment-desktop-dark')));
  console.log(written.join('\n'));
});
