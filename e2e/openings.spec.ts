/** The first screen of every subpage with a picture: the strongest state, large, on the home page's depth of blue. */
import { expect, test, type Page } from '@playwright/test';
import { shown } from './routes';

/** the state each opening shows */
const STRONGEST: [route: string, state: number][] = [
  ['de-scoping-sprint/', 2], ['deal-unblocker/', 0], ['crash-test/', 2], ['shadow-ai/', 2],
];
const shapes = (page: Page, svg: string) =>
  page.locator(svg).first().evaluate((s) => [...s.querySelectorAll('polygon')].map((p) => `${p.getAttribute('points')} ${p.getAttribute('fill')}`));

for (const [route, state] of STRONGEST) {
  test(`${route}: the opening shows state ${state}, with no legend beside it`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(route);
    const picture = '.bp-lead-picture svg:visible';
    await expect(page.locator('.bp-lead-picture ul')).toHaveCount(0);
    expect(await shapes(page, picture)).toEqual(await shapes(page, `.chapter[data-ch="${state}"] .chapter-still > svg`));
  });

  for (const [width, height] of [[1440, 900], [1280, 720]] as const) {
    test(`${route} ${width}x${height}: the picture fills the right half`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(route);
      const drawn = await page.locator('.bp-lead-picture svg:visible').first().evaluate((s) => {
        const boxes = [...s.querySelectorAll('polygon')].map((p) => p.getBoundingClientRect()).filter((r) => r.width > 0);
        const [left, right] = [Math.min(...boxes.map((r) => r.left)), Math.max(...boxes.map((r) => r.right))];
        const [top, bottom] = [Math.min(...boxes.map((r) => r.top)), Math.max(...boxes.map((r) => r.bottom))];
        return { left, width: right - left, height: bottom - top };
      });
      expect(drawn.left).toBeGreaterThan(width * 0.45);
      // large in one of its directions, whatever the picture's shape
      expect(Math.max(drawn.width / (width / 2), drawn.height / height)).toBeGreaterThan(0.6);
    });
  }

  test(`${route}: the opening has the home page's depth, down to near black`, async ({ page }) => {
    await page.goto(route);
    const stops = await page.locator('.bp-lead').evaluate((e) => getComputedStyle(e).backgroundImage.match(/rgb\([^)]*\)/g));
    expect(stops![0]).toBe('rgb(28, 57, 187)');
    expect(stops!.at(-1)).toBe('rgb(3, 5, 15)');
  });
}

for (const route of ['shadow-ai/', 'de/shadow-ai/'].filter(shown)) {
  for (const [width, height] of [[1440, 900], [1280, 720]] as const) {
    test(`${route} ${width}x${height}: the first screen shows the headline, the button, both red flags and the legal line`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(route);
      await expect(page.locator('h1')).toBeInViewport({ ratio: 1 });
      await expect(page.locator('.bp-lead .bp-btn-solid')).toBeInViewport({ ratio: 1 });
      await expect(page.locator('.bp-lead-find .row-found')).toHaveCount(2);
      for (const row of await page.locator('.bp-lead-find .row-found').all()) await expect(row).toBeInViewport({ ratio: 1 });
      await expect(page.locator('.bp-lead-find').getByText('Best-effort engineering analysis — legal sign-off required')).toBeInViewport({ ratio: 1 });
    });
  }
}

for (const [width, height] of [[1440, 900], [1280, 720], [768, 1024], [375, 812]] as const) {
  test(`404 ${width}x${height}: the whole first screen is dark, with the logo large on it`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('404.html');
    const dark = await page.locator('.bp-lost').evaluate((e) => {
      const r = e.getBoundingClientRect();
      const stops = getComputedStyle(e).backgroundImage.match(/rgb\([^)]*\)/g) ?? [];
      const light = stops.filter((c) => c.match(/\d+/g)!.map(Number).reduce((a, b) => a + b) / 3 > 100);
      return { top: r.top, bottom: r.bottom, stops: stops.length, light };
    });
    expect(dark.top).toBeLessThanOrEqual(0);
    expect(dark.bottom).toBeGreaterThanOrEqual(height);
    expect(dark.stops).toBeGreaterThan(1);
    expect(dark.light).toEqual([]);
    const logo = (await page.locator('.bp-lost-logo svg').boundingBox())!;
    expect(Math.max(logo.width / width, logo.height / height)).toBeGreaterThan(0.45);
    for (const item of ['h1', '.bp-lost-logo', '.bp-lost-cta']) await expect(page.locator(item)).toBeInViewport({ ratio: 1 });
  });
}

for (const route of ['', 'de/'].filter(shown)) {
  for (const [width, height] of [[1440, 900], [1280, 720]] as const) {
    test(`${route || 'home'} ${width}x${height}: little empty blue under the closing hub's lower labels`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(route);
      const under = await page.locator('.hub').evaluate((hub) => {
        const last = Math.max(...[...hub.querySelectorAll('.hub-more')].map((a) => a.getBoundingClientRect().bottom));
        return hub.getBoundingClientRect().bottom - last;
      });
      expect(under).toBeGreaterThanOrEqual(32);
      expect(under).toBeLessThanOrEqual(120);
    });
  }
}
