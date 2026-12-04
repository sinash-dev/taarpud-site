import { SHOW_DRAFT_LABELS, expectDraftLabel } from './drafts';
import { expect, test } from '@playwright/test';

const BASE = process.env.E2E_BASE ?? '/ai-risk-observatory/';
const TODAY = new Date('2026-12-01T10:00:00Z');

test.beforeEach(async ({ page }) => {
  await page.route(/gc\.zgo\.at|goatcounter\.com/, (r) => r.abort());
  await page.clock.setFixedTime(TODAY);
});

test.describe('V-04 the lane figure on /changes/', () => {
  test('9 lanes, 14 marks, each a link to its entry; labels of 12 px or more', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto(BASE + 'changes/');
    const fig = page.locator('.chl-fig');
    await expect(fig.locator('.chl-lane')).toHaveCount(9);
    const marks = fig.locator('a.chl-mk');
    await expect(marks).toHaveCount(14);
    for (let i = 0; i < 14; i++) {
      const href = await marks.nth(i).getAttribute('href');
      expect(href).toMatch(/^#.+/);
      await expect(page.locator(`[id="${href!.slice(1)}"]`)).toHaveCount(1);
    }
    const sizes = await fig.locator('.chl-d, .chl-e, .chl-name, .chl-year, .chl-today-label').evaluateAll((els) => els.map((e) => parseFloat(getComputedStyle(e).fontSize)));
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(12);
    await expect(fig.locator('.chl-today-label')).toHaveText('Today, 1 Dec 2026');
    await expect(fig.locator('.chl-shape--hollow')).toHaveCount(1 + 1); // one mark and one legend item
    await expect(fig.getByText('Hollow mark: no effective date stated')).toBeVisible();
    await expectDraftLabel(fig.locator('figcaption .pill.draft'));
  });

  test('a mark opens its entry; the table lists the same 14 changes with a review label', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto(BASE + 'changes/');
    const fig = page.locator('.chl-fig');
    await fig.locator('summary', { hasText: 'View as a table' }).click();
    const rows = fig.locator('table tbody tr');
    await expect(rows).toHaveCount(14);
    if (SHOW_DRAFT_LABELS) await expect(fig.locator('table .pill.draft')).toHaveCount(14);
    else await expect(fig.locator('table .pill.draft')).toHaveCount(0);
    await expect(rows.filter({ hasText: 'Not stated' })).toHaveCount(1);
    const first = fig.locator('a.chl-mk').first();
    const href = await first.getAttribute('href');
    await first.click();
    await expect(page).toHaveURL(new RegExp(`${href!.replace(/[.]/g, '\\.')}$`));
  });

  test('the Omnibus line ends at 27 July 2026', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto(BASE + 'changes/');
    const mark = page.locator('a.chl-mk[href$="digital-omnibus"]');
    await expect(mark.locator('.chl-e')).toHaveText('27 Jul 2026');
  });

  test('the filter narrows the figure and the list together', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto(BASE + 'changes/');
    await page.locator('#chg-j').selectOption({ label: 'European Union' });
    await expect(page.locator('a.chl-mk')).toHaveCount(await page.locator('ol.chg > li').count());
    await expect(page.locator('.chl-lane')).toHaveCount(1);
  });

  test('below 640 px the figure is hidden, the three newest entries lead the list, no sideways scroll', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(BASE + 'changes/');
    await expect(page.locator('.chl-wrap')).toBeHidden();
    const first = page.locator('section.chg-group').first();
    await expect(first.getByRole('heading', { level: 2 })).toHaveText(/^Newest\s*\(3\)/);
    await expect(first.locator('ol.chg > li')).toHaveCount(3);
    await expect(page.locator('ol.chg > li')).toHaveCount(14);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });

  test('layout shift 0 and no sideways scroll at 1366 and 700 px', async ({ page }) => {
    for (const w of [1366, 700]) {
      await page.setViewportSize({ width: w, height: 900 });
      await page.addInitScript(() => {
        (window as unknown as { __cls: number }).__cls = 0;
        new PerformanceObserver((l) => { for (const e of l.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) if (!e.hadRecentInput) (window as unknown as { __cls: number }).__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
      });
      await page.goto(BASE + 'changes/');
      await page.locator('.chl-fig').waitFor();
      await page.waitForTimeout(500);
      expect(await page.evaluate(() => (window as unknown as { __cls: number }).__cls)).toBeLessThan(0.001);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  });

  test('forced colours and print keep the marks and the words', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.emulateMedia({ forcedColors: 'active' });
    await page.goto(BASE + 'changes/');
    await expect(page.locator('a.chl-mk .chl-d').first()).toBeVisible();
    await page.emulateMedia({ forcedColors: 'none', media: 'print' });
    await expect(page.locator('.chl-fig')).toBeVisible();
    await expect(page.locator('.chl-key')).toBeVisible();
  });
});
