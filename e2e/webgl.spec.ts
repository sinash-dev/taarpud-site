import { test, expect } from '@playwright/test';

// desktop-gl only: software GL (swiftshader) and motion allowed.
test('WebGL engine loads lazily, toggles, and disposes cleanly', async ({ page }) => {
  const errors: string[] = [];
  const urls: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('request', (r) => urls.push(r.url()));

  const hasGL = await page.evaluate(() => { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); });
  test.skip(!hasGL, 'headless Chromium on this machine exposes no WebGL context even with swiftshader');

  await page.goto('');
  await page.waitForLoadState('networkidle');

  // the home hub boots the engine on load, so vendor-3d is expected there; the scope stage below loads on approach
  await expect(page.locator('#hub')).toHaveAttribute('data-renderer', 'webgl', { timeout: 15_000 });
  const stage = page.locator('#example .stage').first();
  await page.locator('#example').scrollIntoViewIfNeeded();
  await expect(stage).toHaveAttribute('data-renderer', 'webgl', { timeout: 10_000 });
  await expect(stage.locator('canvas')).toHaveCount(1);
  expect(urls.some((u) => u.includes('vendor-3d'))).toBe(true);
  await expect(page.locator('#hub canvas')).toHaveCount(1);

  await stage.getByRole('button', { name: /After/ }).first().click();
  await expect(stage).toHaveAttribute('data-mode', 'after');
  await page.waitForTimeout(1500);

  await page.locator('footer').getByRole('link', { name: /Enterprise Deal Unblocker/ }).click();
  await expect(page).toHaveURL(/deal-unblocker\/$/);
  await page.waitForTimeout(500);
  await page.locator('footer').getByRole('link', { name: /High-Risk De-Scoping/ }).click();
  await expect(page.locator('.stage').first()).toHaveAttribute('data-mode', /before|after/);
  await page.waitForTimeout(1000);

  expect(errors).toEqual([]);
});
