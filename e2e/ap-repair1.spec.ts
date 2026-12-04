import { expect, test } from '@playwright/test';

const BASE = process.env.E2E_BASE ?? '/ai-risk-observatory/';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('tour-done', '1'));
  await page.route(/gc\.zgo\.at|goatcounter\.com/, (r) => r.abort());
});

test('contents rail sits on the inline start, 196 px wide, sticky, with full labels', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto(BASE + 'pricing/');
  const toc = page.locator('nav.toc');
  const main = page.locator('.rail-main');
  const t = (await toc.boundingBox())!;
  const m = (await main.boundingBox())!;
  expect(t.x).toBeLessThan(m.x);
  expect(Math.round(t.width)).toBe(196);
  await expect(toc).toHaveCSS('position', 'sticky');
  await expect(toc).toHaveCSS('top', '76px');
  for (const a of await page.locator('nav.toc a').all()) {
    expect(await a.evaluate((el) => el.scrollWidth <= el.clientWidth + 1), 'label not clipped').toBe(true);
  }
});

test('no menu group is marked active on the home page', async ({ page }, info) => {
  test.skip(info.project.name === 'mobile', 'the menu is a sheet on small screens');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(BASE);
  await expect(page.getByRole('navigation', { name: 'Main' }).locator('.active, [aria-current]')).toHaveCount(0);
});

test('footer action links are at least 24 px high', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto(BASE + 'about/');
  for (const el of await page.locator('.footer-actions a, .footer-actions button').all()) {
    expect((await el.boundingBox())!.height).toBeGreaterThanOrEqual(24);
  }
});

for (const path of ['trust-kit/', 'api/', 'pricing/']) {
  for (const width of [900, 1024]) {
    test(`/${path} has no sideways scroll at ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(BASE + path);
      await page.locator('h1').waitFor();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    });
  }
}
