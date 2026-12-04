import { expectDraftLabel } from './drafts';
import { expect, test, type Page } from '@playwright/test';

const BASE = process.env.E2E_BASE ?? '/ai-risk-observatory/';
const TODAY = new Date('2026-12-01T10:00:00Z');

test.beforeEach(async ({ page }) => {
  await page.route(/gc\.zgo\.at|goatcounter\.com/, (r) => r.abort());
  await page.clock.setFixedTime(TODAY);
});

const noSideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

test.describe('V-01 the date ladder', () => {
  for (const path of ['', 'rules/', 'rules/eu/', 'rules/us/']) {
    test(`/${path}: a Today rule, at most four dates, days away and a review label on each`, async ({ page }) => {
      await page.setViewportSize({ width: 1366, height: 900 });
      await page.goto(BASE + path);
      const ladder = page.locator('.ldr').first();
      await expect(ladder.locator('.ldr-today')).toContainText('Today, 1 Dec 2026');
      const items = ladder.locator('li.ldr-li');
      const n = await items.count();
      expect(n).toBeGreaterThan(0);
      expect(n).toBeLessThanOrEqual(4);
      for (let i = 0; i < n; i++) {
        await expect(items.nth(i).locator('.ldr-away')).toHaveText(/tomorrow|in \d+ days?|this (month|year)/);
        await expectDraftLabel(items.nth(i).locator('.pill.draft'));
      }
      await expect(ladder.locator('.ldr-axis')).toBeVisible();
    });
  }

  test('a law with no date ahead (GDPR) has no ladder', async ({ page }) => {
    await page.goto(BASE + 'rules/gdpr/');
    await page.locator('#timeline').waitFor({ state: 'attached' });
    await expect(page.locator('.ldr')).toHaveCount(0);
  });

  test('on 1 December the next date is written "tomorrow", and the marks sit in proportion to days', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto(BASE + 'rules/eu/');
    const ladder = page.locator('#timeline .ldr');
    await expect(ladder.locator('li.ldr-li').first().locator('.ldr-away')).toHaveText('tomorrow');
    const at = await ladder.locator('.ldr-mk').evaluateAll((els) => els.map((e) => parseFloat((e as HTMLElement).style.insetInlineStart)));
    expect(at).toHaveLength(3);
    // 2 Dec 2026, 2 Dec 2027, 2 Aug 2028: 1, 366 and 610 days
    expect(at[0]).toBeCloseTo(100 / 610, 1);
    expect(at[1]).toBeCloseTo((366 / 610) * 100, 0);
    expect(at[2]).toBeCloseTo(100, 0);
  });

  test('at 360 px there is no axis, only the list, and nothing scrolls sideways', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    for (const path of ['', 'rules/', 'rules/eu/']) {
      await page.goto(BASE + path);
      await expect(page.locator('.ldr li.ldr-li').first()).toBeVisible();
      await expect(page.locator('.ldr-axis').first()).toBeHidden();
      expect(await noSideways(page), path).toBe(true);
    }
  });

  test('the list and the line carry the same dates', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto(BASE + 'rules/');
    const ladder = page.locator('.ldr').first();
    await ladder.locator('.ldr-mk').first().waitFor({ state: 'attached' });
    expect(await ladder.locator('.ldr-mk').count()).toBe(await ladder.locator('li.ldr-li').count());
  });
});

test.describe('G-04 the EU risk ladder', () => {
  test('one ladder replaces the pyramid, the tabs, the bar and the cards', async ({ page }) => {
    await page.goto(BASE + 'rules/eu/');
    await expect(page.locator('#categories .rl-row')).toHaveCount(6);
    await expect(page.locator('#categories .pyr, #categories .pyr-tabs, #categories .g-bar, #categories canvas')).toHaveCount(0);
    for (const id of ['prohibited', 'high', 'gpai', 'limited', 'minimal', 'depends']) await expect(page.locator(`#level-${id}`)).toHaveCount(1);
  });
  test('each level shows its date status and its fine without opening anything', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto(BASE + 'rules/eu/');
    const high = page.locator('#level-high');
    await expect(high).toHaveAttribute('open', '');
    await expect(high.locator('.ui-disc-sum')).toContainText('Upcoming: 2 Dec 2027');
    await expect(high).toContainText('Up to €15 million or 3% of worldwide annual turnover');
    await expect(page.locator('#level-prohibited .ui-disc-sum')).toContainText('In effect');
    await expect(page.locator('#level-prohibited .ui-disc-sum')).toContainText('Next: 2 Dec 2026');
  });
  test('example links are in the rows: 1, 8, 3 and 9, and outside the levels 1 and 3', async ({ page }) => {
    await page.goto(BASE + 'rules/eu/');
    await page.locator('#level-prohibited .rl-ex a').first().waitFor({ state: 'attached' });
    const n = async (id: string) => page.locator(`#level-${id} .rl-ex a`).count();
    expect([await n('prohibited'), await n('high'), await n('limited'), await n('minimal'), await n('gpai'), await n('depends')]).toEqual([1, 8, 3, 9, 1, 3]);
  });
  test('rows stack at 360 px with no sideways scroll', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(BASE + 'rules/eu/');
    expect(await noSideways(page)).toBe(true);
  });
  test('the old 3D pyramid is gone: no canvas in the categories', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(BASE + 'rules/eu/');
    await page.locator('#categories').scrollIntoViewIfNeeded();
    await expect(page.locator('#categories canvas')).toHaveCount(0);
  });
});

test.describe('V-09 six equal steps', () => {
  test('9, 19, 23, 25, 71 and 110 "graph entries (draft)" with the review label', async ({ page }) => {
    await page.goto(BASE + 'rules/eu/');
    const steps = page.locator('.g-phase .g-step');
    await expect(steps).toHaveCount(6);
    const totals = await steps.locator('.g-step-n').allTextContents();
    expect(totals).toEqual(['9', '19', '23', '25', '71', '110']);
    await expect(steps.first().locator('.g-step-u')).toHaveText('graph entries (draft)');
    await expectDraftLabel(page.locator('.g-phase figcaption .pill.draft'));
    const h = await steps.evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().height)));
    expect(new Set(h).size).toBe(1);
  });
  test('the table gives date, new and total', async ({ page }) => {
    await page.goto(BASE + 'rules/eu/');
    await page.locator('.g-phase summary').click();
    await expect(page.locator('.g-phase tbody tr')).toHaveCount(6);
  });
});
