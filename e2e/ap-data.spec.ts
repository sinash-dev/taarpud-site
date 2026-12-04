import { SHOW_DRAFT_LABELS } from './drafts';
import { expect, test } from '@playwright/test';

const BASE = process.env.E2E_BASE ?? '/ai-risk-observatory/';

test.use({ viewport: { width: 1366, height: 768 } });
test.beforeEach(async ({ page }) => {
  await page.route((u) => u.hostname === 'gc.zgo.at' || u.hostname.endsWith('goatcounter.com'), (r) => r.abort());
});

test('changes: three groups hold all entries, each with a review label, date and duty count', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-01T10:00:00Z'));
  await page.goto(BASE + 'changes/');
  await expect(page.getByRole('heading', { level: 2, name: /^Upcoming/ })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: /^In force/ })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: /^Earlier/ })).toBeVisible();
  const entries = page.locator('ol.chg > li');
  await expect(entries.first()).toBeVisible();
  const n = await entries.count();
  expect(n).toBe(14);
  await expect(page.locator('ol.chg > li .pill.draft')).toHaveCount(SHOW_DRAFT_LABELS ? n : 0);
  await expect(page.locator('ol.chg > li time')).toHaveCount(n);
  await expect(page.locator('.chg-mean')).toHaveCount(n);
  await expect(page.getByRole('link', { name: 'operator' })).toHaveAttribute('href', /about/);
});

test('changes: a closed duties list opens for its own link and for "Open all"', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-01T10:00:00Z'));
  await page.goto(BASE + 'changes/');
  const det = page.locator('details.chg-det').first();
  await expect(det).not.toHaveAttribute('open', '');
  await page.getByRole('button', { name: /Open all affected obligations/ }).click();
  await expect(det).toHaveAttribute('open', '');
  const anchor = await det.locator('li[id*="__"]').first().getAttribute('id');
  await page.goto(`${BASE}changes/#${anchor}`);
  await expect(page.locator(`[id="${anchor}"]`)).toBeVisible();
});

test('crosswalk: four columns by default, no sideways scroll, "Show all" is remembered', async ({ page }) => {
  await page.goto(BASE + 'crosswalk/');
  await page.locator('table.xw').waitFor();
  await page.locator('.xw thead th:visible').first().waitFor();
  expect(await page.locator('.xw thead th:visible').count()).toBe(5);
  const wrap = page.locator('.xw-wrap');
  expect(await wrap.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  // every cell of the hidden columns is still in the DOM, and each row carries a summary of them
  expect(await page.locator('.xw tbody tr:has(td) >> nth=0').locator('td').count()).toBe(10);
  await expect(page.locator('.xw-row .sr-only').first()).toContainText('not shown as columns');
  await page.getByRole('button', { name: 'Show all 10' }).click();
  expect(await page.locator('.xw thead th:visible').count()).toBe(11);
  await page.reload();
  await page.locator('table.xw').waitFor();
  expect(await page.locator('.xw thead th:visible').count()).toBe(11);
  await page.getByRole('button', { name: /^Show only/ }).click();
  expect(await page.locator('.xw thead th:visible').count()).toBe(5);
});

test('crosswalk: cell text is at least 13 px', async ({ page }) => {
  await page.goto(BASE + 'crosswalk/');
  await page.locator('table.xw').waitFor();
  const sizes = await page.locator('.xw td:visible .xw-ref').evaluateAll((els) => els.map((e) => parseFloat(getComputedStyle(e).fontSize)));
  expect(sizes.length).toBeGreaterThan(20);
  expect(Math.min(...sizes)).toBeGreaterThanOrEqual(13);
});

test('cases: 51 rows with summaries in the DOM, an outcome word each, fines visible', async ({ page }) => {
  await page.goto(BASE + 'cases/');
  const rows = page.locator('ul.cs-list > li');
  await expect(rows).toHaveCount(51);
  await expect(page.locator('.cs-outcome:visible')).toHaveCount(51);
  await expect(page.locator('.cs-list .ui-disc-body > p')).toHaveCount(51);
  const fine = rows.filter({ hasText: 'Italy fines OpenAI' });
  await expect(fine.locator('.ui-disc-body > p')).toBeVisible();
});

test('cases: filters still narrow the list and a case link opens its row', async ({ page }) => {
  await page.goto(BASE + 'cases/');
  await page.locator('.chips', { hasText: 'Outcome' }).getByRole('button', { name: 'Fine or settlement' }).click();
  await expect(page.locator('ul.cs-list > li')).toHaveCount(5);
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await page.goto(`${BASE}cases/#case-moffatt-v-air-canada`);
  await expect(page.locator('#case-moffatt-v-air-canada .ui-disc-body > p')).toBeVisible();
});
