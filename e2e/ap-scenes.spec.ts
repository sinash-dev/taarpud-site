import { expect, test } from '@playwright/test';

const BASE = process.env.E2E_BASE ?? '/ai-risk-observatory/';

test.describe('A-05 pause motion (motion allowed, desktop)', () => {
  test.use({ reducedMotion: 'no-preference', viewport: { width: 1440, height: 900 } });

  test('home map: the button comes before the scene, is 44 px, and Pause freezes the canvas', async ({ page }) => {
    await page.goto(BASE);
    const btn = page.locator('.hero-map .scene-pause');
    await expect(btn).toBeVisible({ timeout: 15000 });
    await expect(page.locator('.universe canvas')).toBeVisible();
    await expect(btn).toHaveAttribute('aria-pressed', 'false');
    const box = await btn.boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(44);
    expect(box!.width).toBeGreaterThanOrEqual(44);
    // tab order: the button precedes the canvas
    const before = await page.evaluate(() => {
      const b = document.querySelector('.hero-map .scene-pause')!;
      const c = document.querySelector('.hero-map canvas')!;
      return !!(b.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_FOLLOWING);
    });
    expect(before).toBe(true);
    await btn.click();
    await expect(btn).toHaveAttribute('aria-pressed', 'true');
    const canvas = page.locator('.universe canvas');
    await canvas.screenshot(); // the map sits lower on the page and its parallax follows the scroll: let the screenshot scroll it into place first, then settle
    await page.mouse.move(5, 5);
    await page.waitForTimeout(1500); // let damping settle
    const a = await canvas.screenshot();
    await page.waitForTimeout(6000);
    const b = await canvas.screenshot();
    expect(Buffer.compare(a, b)).toBe(0);
  });

  test('the choice is kept for the session', async ({ page }) => {
    await page.goto(BASE);
    const btn = page.locator('.hero-map .scene-pause');
    await expect(btn).toBeVisible({ timeout: 15000 });
    await btn.click();
    await page.goto(`${BASE}rules/`);
    await expect(page.locator('.scene-pause').first()).toHaveAttribute('aria-pressed', 'true', { timeout: 15000 });
  });
});

test.describe('A-13 data tables', () => {
  test('the frameworks table and the basics table have a caption, scoped headers and a labelled region', async ({ page }) => {
    for (const path of ['rules/', 'basics/']) {
      await page.goto(`${BASE}${path}`);
      const tables = page.locator('main table');
      // on a phone the Basics stage table is replaced by stacked cards (the table stays in the page, hidden): check its structure either way
      await tables.first().waitFor({ state: 'attached' });
      const n = await tables.count();
      expect(n).toBeGreaterThan(0);
      for (let i = 0; i < n; i++) {
        const t = tables.nth(i);
        await expect(t.locator('caption.sr-only')).toHaveCount(1);
        expect(await t.locator('th:not([scope])').count()).toBe(0);
        const region = t.locator('xpath=ancestor::*[@role="region"][1]');
        await expect(region).toHaveAttribute('tabindex', '0');
        await expect(region).toHaveAttribute('aria-label', /.+/);
      }
    }
  });
});

test.describe('T-15 guide contents', () => {
  test('the EU guide lists at most 10 untruncated items', async ({ page }) => {
    await page.goto(`${BASE}rules/eu/`);
    const links = page.locator('nav.toc a');
    await links.first().waitFor({ state: 'attached' });
    const n = await links.count();
    expect(n).toBeGreaterThan(0);
    expect(n).toBeLessThanOrEqual(10);
    for (const t of await links.allTextContents()) expect(t).not.toContain('…');
    for (const id of ['more-0', 'more-1', 'more-2', 'more-3']) await expect(page.locator(`#${id}`)).toHaveCount(1);
  });
});
