import { expectDraftTextIn } from './drafts';
import { expect, test } from '@playwright/test';

const BASE = process.env.E2E_BASE ?? '/ai-risk-observatory/';
const SLOTS = ['Does it apply to me?', 'Which level am I in?', 'What must I do?', 'By when?', 'Who checks, and the fines', 'See it in an example', 'More detail'];
const OLD = ['overview', 'definitions', 'categories', 'requirements', 'timeline', 'roadmap', 'enforcement', 'myths', 'examples', 'more-0', 'more-1', 'more-2', 'more-3'];

test('G-01: the EU guide has seven numbered questions, the old anchors and at most 12 panels', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto(BASE + 'rules/eu/');
  const h2 = page.locator('main h2.g-h');
  await expect(h2).toHaveCount(7);
  for (let i = 0; i < SLOTS.length; i++) await expect(h2.nth(i)).toContainText(SLOTS[i]);
  for (const id of OLD) await expect(page.locator(`#${id}`), id).toHaveCount(1);
  expect(await page.locator('main details.ui-disc:not(.rl-disc)').count()).toBeLessThanOrEqual(12); // the rows of the risk ladder (G-04) are rows, not panels
  await expect(page.locator('nav.toc a')).toHaveCount(7);
  await expect(page.locator('main .btn-primary')).toHaveCount(1);
});

test('G-01: penalties, every duty and the next dates are visible without opening anything', async ({ page }) => {
  await page.goto(BASE + 'rules/eu/');
  await expect(page.locator('#enforcement')).toContainText('€');
  await expect(page.locator('#requirements .ui-entry:visible')).toHaveCount(17); // ten duties and seven roadmap steps
  await expect(page.locator('#timeline .g-dates li:visible')).not.toHaveCount(0);
  await expectDraftTextIn(page.locator('#timeline .g-dates li').first());
});

test('G-01: an old anchor inside a panel opens the panel', async ({ page }) => {
  await page.goto(BASE + 'rules/eu/#definitions');
  await expect(page.locator('#definitions')).toHaveAttribute('open', '');
});

test('G-01: the other guides use the same slots and drop an empty one', async ({ page }) => {
  for (const id of ['us', 'owasp', 'gdpr']) {
    await page.goto(BASE + `rules/${id}/`);
    await expect(page.locator('main h2.g-h').first()).toBeVisible();
    const n = await page.locator('main h2.g-h').count();
    expect(n, id).toBeGreaterThan(3);
    expect(n, id).toBeLessThanOrEqual(7);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), id).toBe(true);
  }
});

test('G-02: the next three dates are readable at 360 px with no sideways scroller', async ({ page }) => {
  // the date ladder counts from "today": pin it, so the number of upcoming EU dates does not change every time a deadline passes
  await page.clock.setFixedTime(new Date('2026-11-15T12:00:00Z'));
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto(BASE + 'rules/eu/');
  await expect(page.locator('#timeline .g-dates li')).toHaveCount(3);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.locator('#timeline [role=region][aria-label*="scrolls sideways"]')).toHaveCount(0);
});

test('G-05: /rules/ lists the regions first, with no primary button and the first five guides above the fold', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto(BASE + 'rules/');
  await expect(page.locator('main .btn-primary')).toHaveCount(0);
  const links = page.locator('.g-fw a.btn', { hasText: 'Open guide' });
  await expect(links).toHaveCount(10);
  for (let i = 0; i < 5; i++) {
    const box = (await links.nth(i).boundingBox())!;
    expect(box.y + box.height, `guide ${i}`).toBeLessThan(768);
  }
});

test('G-05: the at-a-glance table sorts', async ({ page }) => {
  await page.goto(BASE + 'rules/');
  const first = () => page.locator('.g-glance tbody tr').first().locator('th').innerText();
  await page.locator('.g-glance .th-btn', { hasText: 'Framework' }).click();
  const a = await first();
  await page.locator('.g-glance .th-btn', { hasText: 'Framework' }).click();
  expect(await first()).not.toBe(a);
});
