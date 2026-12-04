import { test, expect } from '@playwright/test';

// desktop-gl only: software GL (swiftshader) and motion allowed.
test.describe('hub with WebGL', () => {
  test.beforeEach(async ({ page }) => {
    const hasGL = await page.evaluate(() => { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); });
    test.skip(!hasGL, 'headless Chromium on this machine exposes no WebGL context even with swiftshader');
  });

  test('engine loads lazily and the hub has one canvas', async ({ page }) => {
    const errors: string[] = [];
    const urls: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
    page.on('request', (r) => urls.push(r.url()));
    await page.goto('');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('.hub')).toHaveAttribute('data-renderer', 'webgl', { timeout: 15_000 });
    await expect(page.locator('.hub canvas')).toHaveCount(1);
    expect(urls.some((u) => u.includes('vendor-3d'))).toBe(true);
    expect(errors).toEqual([]);
  });

  const LABELS: [string, RegExp][] = [
    ['DE-SCOPING', /de-scoping-sprint\/$/],
    ['DEAL UNBLOCKER', /deal-unblocker\/$/],
    ['CRASH', /crash-test\/$/],
    ['SHADOW', /shadow-ai\/$/],
  ];
  for (const [text, re] of LABELS) {
    test(`clicking the ${text} label flies in and lands on the blue opening, veil gone`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto('');
      await expect(page.locator('.hub')).toHaveAttribute('data-renderer', 'webgl', { timeout: 15_000 });
      await expect(page.locator('.hub')).toHaveAttribute('data-assembled', /.*/, { timeout: 15_000 });
      await page.locator('nav[aria-label="Services"] a', { hasText: new RegExp(text, 'i') }).first().click();
      await expect(page).toHaveURL(re, { timeout: 10_000 });
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('.bp-opening')).toHaveCSS('background-color', 'rgb(28, 57, 187)');
      // the veil is a body-level fixed full-screen blue div; it must fade out and be removed
      await expect.poll(() => page.evaluate(() =>
        Array.from(document.body.children).filter((el) => {
          const s = (el as HTMLElement).style;
          return s.position === 'fixed' && s.zIndex === '1000';
        }).length), { timeout: 5000 }).toBe(0);
      expect(errors).toEqual([]);
    });
  }

  test('back to the hub re-assembles it', async ({ page }) => {
    await page.goto('');
    await expect(page.locator('.hub')).toHaveAttribute('data-renderer', 'webgl', { timeout: 15_000 });
    await page.locator('nav[aria-label="Services"] a', { hasText: /DEAL UNBLOCKER/i }).first().click();
    await expect(page).toHaveURL(/deal-unblocker\/$/);
    await page.locator('.bp-nav-home').click();
    await expect(page.locator('.hub')).toHaveAttribute('data-renderer', 'webgl', { timeout: 15_000 });
    await expect(page.locator('h1')).toHaveCount(1);
  });
});
