/** The closing hub with WebGL (software GL) and motion allowed: lazy 3D, the flight into a block, Back. */
import { expect, test, type Page } from '@playwright/test';

test.use({ launchOptions: { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } });
// software rendering is slow, and several canvases at once starve each other
test.describe.configure({ mode: 'serial', timeout: 120_000 });

const BASE = '/taarpud-site/';
const hub = (page: Page) => page.locator('.hub');
const labels = (page: Page) => page.locator('.hub-nav .hub-go');
const veils = (page: Page) =>
  page.evaluate(() => [...document.body.children].filter((el) => (el as HTMLElement).style?.zIndex === '1000').length);
const ready = async (page: Page) => {
  await page.locator('.hub-stage').scrollIntoViewIfNeeded();
  await expect(hub(page)).toHaveAttribute('data-renderer', 'webgl', { timeout: 30_000 });
};

test('the 3D engine is loaded after the page, never with it', async ({ page, request }) => {
  const html = await (await request.get('')).text();
  const first = [...html.matchAll(/(?:src|href)="([^"]+\.js)"/g)].map((m) => m[1]);
  expect(first.length).toBeGreaterThan(0);
  for (const file of first) {
    expect(file).not.toContain('engine-');
    expect(await (await request.get(new URL(file, 'http://127.0.0.1:' + new URL(test.info().project.use.baseURL!).port).href)).text()).not.toContain('WebGLRenderer');
  }
  const errors: string[] = [];
  const urls: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('request', (r) => urls.push(r.url()));
  await page.goto('');
  await expect(page.locator('.story-home')).toHaveAttribute('data-renderer', 'webgl', { timeout: 30_000 });
  await ready(page);
  await expect(page.locator('.story-home canvas')).toHaveCount(1);
  await expect(page.locator('.hub canvas')).toHaveCount(1);
  expect(urls.some((u) => /\/engine-[^/]+\.js$/.test(u))).toBe(true);
  // nothing from anywhere else, with the scene running
  expect([...new Set(urls.filter((u) => /^https?:/.test(u)).map((u) => new URL(u).origin))]).toEqual([new URL(page.url()).origin]);
  expect(errors).toEqual([]);
});

const PAGES = [
  ['Full service', 'shadow-ai/#pricing'],
  ['Deal Unblocker', 'deal-unblocker/'],
  ['Crash-Test', 'crash-test/'],
  ['De-scoping sprint', 'de-scoping-sprint/'],
] as const;

for (const [name, path] of PAGES) {
  test(`clicking the ${name} label flies in, lands on that page, and Back returns to the hub`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('');
    await ready(page);
    await page.evaluate(() => ((window as unknown as { mark: number }).mark = 1));
    await labels(page).filter({ hasText: name }).click();
    await expect(hub(page)).toHaveAttribute('data-flying', 'true');
    // the flight comes first: the address changes only after it
    expect(new URL(page.url()).pathname).toBe(BASE);
    await expect(page).toHaveURL(new RegExp(`${BASE}${path}$`), { timeout: 30_000 });
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('.bp-lead')).toHaveCSS('background-image', /rgb\(28, 57, 187\)/);
    await expect.poll(() => veils(page), { timeout: 10_000 }).toBe(0);
    await page.goBack();
    await expect(page).toHaveURL(new RegExp(`${BASE}$`));
    await ready(page);
    await expect(labels(page)).toHaveCount(4);
    await expect(labels(page).filter({ hasText: name })).toBeVisible();
    expect(await veils(page)).toBe(0);
    // all of it without a reload
    expect(await page.evaluate(() => (window as unknown as { mark?: number }).mark)).toBe(1);
    expect(errors).toEqual([]);
  });
}

test('German labels land on German pages', async ({ page }) => {
  test.skip(process.env.VITE_SHOW_GERMAN !== '1', 'German is hidden');
  await page.goto('de/');
  await ready(page);
  await labels(page).filter({ hasText: 'Crash-Test' }).click();
  await expect(page).toHaveURL(new RegExp(`${BASE}de/crash-test/$`), { timeout: 30_000 });
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
});

test('a label opened in a new tab goes there directly, the hub stays', async ({ page, context }) => {
  await page.goto('');
  await ready(page);
  const tab = context.waitForEvent('page');
  await labels(page).filter({ hasText: 'Deal Unblocker' }).click({ modifiers: ['ControlOrMeta'] });
  await expect(await tab).toHaveURL(/deal-unblocker\/$/);
  expect(new URL(page.url()).pathname).toBe(BASE);
  await expect(hub(page)).not.toHaveAttribute('data-flying', 'true');
});
