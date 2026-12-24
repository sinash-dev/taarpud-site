import { test, expect, type Page } from '@playwright/test';

/** A browser with WebGL 1 only, as Firefox is on software graphics. three cannot run there. */
const withoutWebGL2 = (page: Page) => page.addInitScript(() => {
  const orig = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
    return type === 'webgl2' ? null : (orig as (...a: unknown[]) => unknown).call(this, type, ...rest);
  } as typeof orig;
});

/** Share of the canvas pixels, within the middle third of its width, that something was drawn on. */
const inkInTheMiddle = (page: Page) => page.locator('.hub canvas').evaluate((el) => {
  const c = el as HTMLCanvasElement;
  const x = Math.floor(c.width / 3);
  const d = c.getContext('2d')!.getImageData(x, 0, x, c.height).data;
  let n = 0;
  for (let i = 3; i < d.length; i += 4) if (d[i] > 0) n++;
  return n / (d.length / 4);
});

test.describe('hub without WebGL 2', () => {
  test('still draws the mark, without errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(e.message));
    await withoutWebGL2(page);
    await page.goto('');
    await expect(page.locator('.hub')).toHaveAttribute('data-renderer', 'canvas2d', { timeout: 15_000 });
    await expect(page.locator('.hub')).toHaveAttribute('data-assembled', 'true', { timeout: 15_000 });
    expect(await inkInTheMiddle(page)).toBeGreaterThan(0.1);
    expect(errors).toEqual([]);
  });

  test('labels still navigate', async ({ page }) => {
    await withoutWebGL2(page);
    await page.goto('');
    await expect(page.locator('.hub')).toHaveAttribute('data-assembled', 'true', { timeout: 15_000 });
    await page.locator('nav[aria-label="Services"] a', { hasText: 'DEAL UNBLOCKER' }).click();
    await expect(page).toHaveURL(/deal-unblocker\/$/);
    await expect(page.locator('h1')).toHaveCount(1);
  });
});
