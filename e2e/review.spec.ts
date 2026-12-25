/** Faults an independent review found (of bae2c36), each held by a test that failed before its fix. */
import { expect, test, type Page } from '@playwright/test';
import { shown } from './routes';
import { SPRINT_STATES } from './sprints';

const LEGAL = 'Best-effort engineering analysis — legal sign-off required';
const INVENTED = 'Invented example. These apps, vendors and sources do not exist.';
const BASE = '/taarpud-site/';
test.use({ launchOptions: { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } });
test.describe.configure({ mode: 'parallel', timeout: 180_000 });

const story = (page: Page) => page.locator('.story');
const live = async (page: Page, route = '') => {
  await page.goto(route);
  await expect(story(page)).toHaveAttribute('data-renderer', 'webgl', { timeout: 30_000 });
};

/* ---------- 1. Back during the flight into a block ---------- */
for (const motion of ['no-preference', 'reduce'] as const) {
  test(`Back during the flight stays where Back went (motion: ${motion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: motion });
    await page.goto('guide/');
    await page.locator('.bp-nav-home').click();
    await expect(page).toHaveURL(new RegExp(`${BASE}$`));
    await page.locator('.hub-stage').scrollIntoViewIfNeeded();
    if (motion === 'no-preference') await expect(page.locator('.hub')).toHaveAttribute('data-renderer', 'webgl', { timeout: 30_000 });
    await page.locator('.hub-go', { hasText: 'Deal Unblocker' }).evaluate((a: HTMLElement) => {
      a.click();
      setTimeout(() => history.back(), 60);
    });
    await expect(page).toHaveURL(/guide\/$/);
    await page.waitForTimeout(2000);
    await expect(page).toHaveURL(/guide\/$/);
    expect(await page.evaluate(() => [...document.body.children].filter((el) => (el as HTMLElement).style?.zIndex === '1000').length)).toBe(0);
  });
}

/* ---------- 2. a collapsing toolbar changes the height only ---------- */
/** where the heading of a state stands on the screen, scrolled so that the reader is at that state */
const readAt = async (page: Page, state: number) => {
  const heading = page.locator('.chapter').nth(state).locator('.chapter-text h3');
  await heading.evaluate((h) => scrollTo({ top: h.getBoundingClientRect().top + scrollY - innerHeight * 0.6, behavior: 'instant' }));
  await page.waitForTimeout(500);
  return heading;
};
const isLive = (page: Page) => page.evaluate(() => document.documentElement.classList.contains('js-live'));

for (const [from, to] of [[553, 647], [647, 553]] as const) {
  test(`375 wide, height ${from} to ${to}: the layout stays, the reader stays`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: from });
    await page.goto('');
    await page.waitForTimeout(1000);
    const before = await isLive(page);
    const heading = await readAt(page, 2);
    const y = await page.evaluate(() => scrollY);
    await page.setViewportSize({ width: 375, height: to });
    await page.waitForTimeout(1000);
    expect(await isLive(page)).toBe(before);
    expect(Math.abs((await page.evaluate(() => scrollY)) - y)).toBeLessThanOrEqual(2);
    await expect(heading).toBeInViewport();
  });
}

test('a new width may switch the layout, and the reader stays with the same step', async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 800 });
  await live(page);
  await page.evaluate(() => {
    const s = document.querySelector<HTMLElement>('.story')!;
    const stage = document.querySelector<HTMLElement>('.story-stage')!;
    scrollTo({ top: s.offsetTop + (3 * (s.offsetHeight - stage.offsetHeight)) / 4, behavior: 'instant' });
  });
  await expect(story(page)).toHaveAttribute('data-state', '3');
  await page.setViewportSize({ width: 960, height: 560 });
  await page.waitForTimeout(1000);
  expect(await isLive(page)).toBe(false);
  await expect(page.locator('.chapter').nth(3).locator('h3')).toBeInViewport();
});

/* ---------- 3. findings are never read without their legal line ---------- */
test('home: every chapter with sample findings says it is invented and needs sign-off, at the top of the page', async ({ page }) => {
  await live(page);
  for (const state of [2, 3, 4]) {
    const read = await page.locator(`.chapter[data-ch="${state}"]`).ariaSnapshot();
    expect(read, `state ${state}`).toContain(LEGAL);
    expect(read, `state ${state}`).toContain(INVENTED);
  }
});

for (const route of Object.keys(SPRINT_STATES).filter((r) => r !== 'shadow-ai/')) {
  test(`${route}: the lines under the picture are read after the section's heading, and the picture stays on top`, async ({ page }) => {
    for (const [width, height] of [[1440, 900], [375, 812]] as const) {
      await page.setViewportSize({ width, height });
      await page.goto(route);
      await expect(page.locator('html')).toHaveClass(/js-live/);
      expect(await page.evaluate(() =>
        document.querySelector('#bp-process')!.compareDocumentPosition(document.querySelector('.story-strip')!) & Node.DOCUMENT_POSITION_FOLLOWING), `${width}`).toBeTruthy();
      const [stage, chapter] = await page.evaluate(() => ['.story-stage', '.chapter'].map((s) => document.querySelector(s)!.getBoundingClientRect().top));
      // wide: both begin together; narrow: the picture stands above the first text
      expect(stage, `${width}`).toBeLessThanOrEqual(chapter);
    }
  });
}

/* ---------- 4. reduced motion switched on while the page is open ---------- */
for (const route of ['', 'crash-test/']) {
  test(`${route || 'home'}: reduced motion switched on later stops the moving pictures`, async ({ page }) => {
    await page.goto(route);
    await page.locator('.story').scrollIntoViewIfNeeded();
    await expect(story(page)).toHaveAttribute('data-renderer', 'webgl', { timeout: 30_000 });
    if (!route) {
      await page.locator('.hub-stage').scrollIntoViewIfNeeded();
      await expect(page.locator('.hub')).toHaveAttribute('data-renderer', 'webgl', { timeout: 30_000 });
    }
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(page.locator('.story canvas, .hub canvas')).toHaveCount(0);
    expect(await isLive(page)).toBe(false);
    await expect(page.locator('.chapter-still > svg').first()).toBeAttached();
  });
}

/* ---------- 6. the detailed figures carry their legal line ---------- */
for (const [route, words] of [
  ['de-scoping-sprint/', ['Synthetic sample case.', LEGAL]], ['de/de-scoping-sprint/', ['Erfundener Beispielfall.', LEGAL]],
  ['crash-test/', [LEGAL]], ['de/crash-test/', [LEGAL]],
] as const) {
  if (!shown(route)) continue;
  test(`${route}: the detailed figure is marked`, async ({ page }) => {
    await page.goto(route);
    for (const w of words) await expect(page.locator('.bp-figure')).toContainText(w);
  });
}

/* ---------- 7. fonts that arrive after the scene stopped ---------- */
test('late fonts do not take the opening links out of the tab order once the scene stopped', async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((r) => { release = r; });
  await page.route('**/*.woff2', async (r) => { await held; await r.continue(); });
  await page.goto('', { waitUntil: 'domcontentloaded' });
  await expect(story(page)).toHaveAttribute('data-renderer', 'webgl', { timeout: 30_000 });
  // a new width on a short screen: the still pictures
  await page.setViewportSize({ width: 960, height: 500 });
  await page.waitForTimeout(500);
  expect(await isLive(page)).toBe(false);
  await page.evaluate(() => scrollTo({ top: document.querySelector('.chapter[data-ch="3"]')!.getBoundingClientRect().top + scrollY, behavior: 'instant' }));
  release();
  await page.evaluate(() => document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 500))));
  await expect(page.locator('.chapter[data-ch="0"] a')).toHaveCount(2);
  await expect(page.locator('.chapter a[tabindex]')).toHaveCount(0);
});

/* ---------- 8. small ones ---------- */
for (const [width, height] of [[1440, 900], [375, 812]] as const) {
  test(`${width} wide: /#how lands on that step of the live story`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await live(page, '#how');
    await expect(story(page)).toHaveAttribute('data-progress', '1.00', { timeout: 10_000 });
    await expect(page.locator('#how h3')).toBeInViewport({ ratio: 1 });
    // and again from elsewhere on the same page
    await page.evaluate(() => { history.replaceState(null, '', location.pathname); scrollTo(0, document.body.scrollHeight); });
    await page.evaluate(() => { location.hash = 'how'; });
    await expect(story(page)).toHaveAttribute('data-progress', '1.00', { timeout: 10_000 });
  });
}

test('the sprint menu closes when Tab leaves it', async ({ page }) => {
  await page.goto('guide/');
  const menu = page.locator('.bp-nav-wide details');
  await menu.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(menu).toHaveJSProperty('open', true);
  for (let i = 0; i < 3; i++) await page.keyboard.press('Tab');
  await expect(menu).toHaveJSProperty('open', true);
  await page.keyboard.press('Tab');
  await expect(menu).toHaveJSProperty('open', false);
});

test('shadow AI: if the scripts fail to load, the picture shows its lit state', async ({ page }) => {
  await page.route('**/*.js', (r) => r.abort());
  await page.goto('shadow-ai/');
  // index.html takes the live layout back after 8 seconds
  await expect(page.locator('.bp-lead-picture svg:visible polygon[fill="#ff5a4c"]').first()).toBeVisible({ timeout: 15_000 });
});
