import { expect, test, type Page } from '@playwright/test';

/**
 * The other e2e specs prove the 3D scenes start, react and stop; none of them looks at pixels, and plain headless
 * Chromium has no GL, so a canvas can be blank without any test noticing. This runs in the `desktop-gl` project
 * (software GL, motion allowed) and checks that each canvas actually drew something.
 */
const BASE = process.env.E2E_BASE ?? '/ai-risk-observatory/';

/** Counts the distinct colours in a PNG screenshot of an element. A blank canvas has one or two. */
async function distinctColours(page: Page, png: Buffer): Promise<number> {
  return page.evaluate(async (b64) => {
    const blob = await (await fetch(`data:image/png;base64,${b64}`)).blob();
    const bmp = await createImageBitmap(blob);
    const c = document.createElement('canvas');
    c.width = Math.min(bmp.width, 400);
    c.height = Math.min(bmp.height, 400);
    const ctx = c.getContext('2d')!;
    ctx.drawImage(bmp, 0, 0, c.width, c.height);
    const d = ctx.getImageData(0, 0, c.width, c.height).data;
    const seen = new Set<number>();
    for (let i = 0; i < d.length; i += 4) seen.add(((d[i] >> 3) << 10) | ((d[i + 1] >> 3) << 5) | (d[i + 2] >> 3));
    return seen.size;
  }, png.toString('base64'));
}

test.describe('3D scenes draw pixels (software GL)', () => {
  test('the home map is not a blank canvas', async ({ page }) => {
    await page.goto(BASE);
    const canvas = page.locator('.universe canvas');
    await canvas.scrollIntoViewIfNeeded();
    await expect(canvas).toBeVisible();
    await page.waitForTimeout(1500);
    expect(await distinctColours(page, await canvas.screenshot())).toBeGreaterThan(40);
  });

  test('the globe is not a blank canvas', async ({ page }) => {
    await page.goto(`${BASE}rules/`);
    const canvas = page.locator('.globe-section canvas');
    await canvas.scrollIntoViewIfNeeded();
    await expect(canvas).toBeVisible();
    await page.waitForTimeout(1500);
    expect(await distinctColours(page, await canvas.screenshot())).toBeGreaterThan(40);
  });
});
