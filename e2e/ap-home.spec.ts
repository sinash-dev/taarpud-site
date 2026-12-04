import { expectDraftLabel } from './drafts';
import { expect, test } from '@playwright/test';

const BASE = process.env.E2E_BASE ?? '/ai-risk-observatory/';

test.describe('home (H-01)', () => {
  test('first screen at 1366x768: promise, primary action and the next two dates with their review label', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto(BASE);
    await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
    const primary = page.getByRole('main').getByRole('link', { name: 'Check your first AI system' });
    await expect(primary).toBeInViewport();
    const next = page.getByRole('region', { name: 'Upcoming deadlines' });
    await expect(next.getByRole('heading', { name: 'What starts next' })).toBeInViewport();
    const items = next.locator('li');
    for (const i of [0, 1]) {
      await expect(items.nth(i)).toBeInViewport({ ratio: 1 });
      await expectDraftLabel(items.nth(i).locator('.pill.draft'));
    }
    // one filled primary action on the first screen
    await expect(page.locator('main .btn-primary')).toHaveCount(1);
  });

  test('order: steps, doors, then the map with the open list; nothing fades in on the first screen', async ({ page }) => {
    await page.goto(BASE);
    const y = (sel: string) => page.locator(sel).first().evaluate((el) => el.getBoundingClientRect().top + scrollY);
    const steps = await y('#how-h');
    const doors = await y('.home-doors');
    const map = await y('[data-tour="orbit"]');
    expect(steps).toBeLessThan(doors);
    // the map is now the co-hero beside the promise, above the steps and the doors
    expect(map).toBeLessThan(steps);
    await expect(page.locator('.home-doors > a')).toHaveCount(4);
    await expect(page.locator('details.ui-disc').first()).toHaveAttribute('open', '');
    const opacity = await page.locator('.home-hero-text, .hero-text').first().evaluate((el) => getComputedStyle(el).opacity);
    expect(opacity).toBe('1');
  });

  test('/#all-examples opens at the list; the family filter narrows it and "All" restores it', async ({ page }) => {
    await page.goto(BASE + '#all-examples');
    await expect(page.locator('#all-examples')).toBeInViewport();
    const rows = page.locator('#all-examples .home-row');
    const all = await rows.count();
    expect(all).toBeGreaterThan(4);
    await page.getByRole('button', { name: 'Deep learning', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Deep learning', exact: true })).toHaveAttribute('aria-pressed', 'true');
    const some = await rows.count();
    expect(some).toBeGreaterThan(0);
    expect(some).toBeLessThan(all);
    await page.getByRole('button', { name: 'All', exact: true }).click();
    await expect(rows).toHaveCount(all);
  });

  // the 3D map, and with it the Pause button, exists only when motion is allowed; under reduced motion the 2D map shows
  test.describe('with motion allowed', () => {
    test.use({ reducedMotion: 'no-preference', viewport: { width: 1440, height: 900 } });
    test('the map keeps its Pause button and its reserved height (no layout shift)', async ({ page }) => {
      await page.goto(BASE);
      await expect(page.locator('.hero-map .scene-pause')).toBeAttached();
      const shift = await page.evaluate(() => new Promise<number>((resolve) => {
        let total = 0;
        new PerformanceObserver((l) => { for (const e of l.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) if (!e.hadRecentInput) total += e.value; }).observe({ type: 'layout-shift', buffered: true });
        setTimeout(() => resolve(total), 2500);
      }));
      expect(shift).toBeLessThan(0.01);
    });
  });

  test('no sideways scroll at 320 and 1920 px', async ({ page }) => {
    for (const w of [320, 1920]) {
      await page.setViewportSize({ width: w, height: 800 });
      await page.goto(BASE);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  });
});

test.describe('start (H-02)', () => {
  test('step 3 is "Find your law" and the first step reads "Next step" with an empty register', async ({ page }) => {
    await page.goto(BASE + 'start/');
    const rows = page.locator('.start-main .start-steps > li');
    await expect(rows).toHaveCount(5);
    await expect(rows.nth(2)).toContainText('Find your law');
    await expect(rows.nth(0)).toContainText('Next step');
    await expect(page.getByText(/0 of 5/)).toHaveCount(0);
  });

  test('with one assessed system the first two steps show done and step 3 is next', async ({ page }) => {
    await page.addInitScript(() => {
      const sys = { id: 's1', name: 'CV screening', owner: '', purpose: '', vendor: '', status: 'live', answers: { where: ['eu'] }, assessed: true, done: {}, notes: '', created: '2026-12-01', updated: '2026-12-01', nextReview: '' };
      localStorage.setItem('are-register-v1', JSON.stringify({ org: '', systems: [sys] }));
    });
    await page.goto(BASE + 'start/');
    const rows = page.locator('.start-main .start-steps > li');
    await expect(rows.nth(0)).toContainText('Done');
    await expect(rows.nth(1)).toContainText('Done');
    await expect(rows.nth(2)).toContainText('Next step');
  });

  test('nothing breaks with storage blocked', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });
    });
    await page.goto(BASE + 'start/');
    await expect(page.locator('.start-main .start-steps > li')).toHaveCount(5);
  });

  test('old role links still open their card', async ({ page }) => {
    await page.goto(BASE + 'start/#builders');
    await expect(page.locator('details#builders')).toHaveAttribute('open', '');
  });
});
