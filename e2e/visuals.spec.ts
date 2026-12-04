import { expect, test } from '@playwright/test';

const BASE = process.env.E2E_BASE ?? '/ai-risk-observatory/';

test('EU risk ladder: four equal rows from most to least restricted, each a native disclosure with its dates and fine', async ({ page }) => {
  await page.goto(BASE + 'rules/eu/');
  const rows = page.locator('.rl-row');
  await expect(rows).toHaveCount(6);
  await expect(rows.nth(0)).toContainText('Banned');
  await expect(rows.nth(0).locator('details')).toContainText('Since 2 February 2025');
  await expect(rows.nth(1)).toContainText('High-risk');
  await expect(rows.nth(1).locator('details')).toContainText('From 2 December 2027');
  await expect(rows.nth(1).locator('details')).toContainText('Up to €15 million or 3%');
  // a row closes and opens again
  const first = rows.nth(0).locator('details');
  await first.locator('summary').click();
  await expect(first).not.toHaveAttribute('open', '');
  await first.locator('summary').click();
  await expect(first).toHaveAttribute('open', '');
  // equal widths: no row is narrower than another
  const widths = await rows.evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().width)));
  expect(new Set(widths).size).toBe(1);
});

test('classifier result shows where the system sits on the ladder', async ({ page }) => {
  await page.goto(BASE + 'register/');
  await page.getByRole('button', { name: 'Add your first system' }).click();
  await page.getByRole('tab', { name: '2. Questions' }).click();
  await page.getByRole('button', { name: 'Show all questions' }).click();
  await page.getByLabel(/Employment and management of workers/).check();
  await page.locator('fieldset', { hasText: 'narrow procedural' }).getByLabel('No', { exact: true }).check();
  await page.getByLabel('I have checked the pre-selected answers').check();
  await page.getByRole('button', { name: 'See what to do' }).click();
  await expect(page.locator('.reg-editor .pyr-mini')).toHaveAttribute('aria-label', 'EU AI Act risk level: High-risk');
  await expect(page.locator('.cat-bar')).toHaveAttribute('aria-label', 'High-risk: 1');
  await expect(page.locator('.rail-li')).not.toHaveCount(0);
});

test('toolkit map opens a template preview', async ({ page }) => {
  await page.goto(BASE + 'toolkit/');
  await expect(page.locator('.tk-stage')).toHaveCount(5);
  await page.locator('.tk-chip', { hasText: 'Post-market monitoring plan' }).click();
  await expect(page.getByRole('dialog')).toContainText('Art. 72');
});

test('sector matrix compares all sectors', async ({ page }) => {
  await page.goto(BASE + 'sectors/');
  await expect(page.locator('.sec-matrix tbody tr')).toHaveCount(6);
  await expect(page.locator('.sec-matrix')).toContainText('Life and health only, 5(c)');
});

test('workshop agenda jumps to an activity', async ({ page }) => {
  await page.goto(BASE + 'workshop/');
  await page.locator('.ws-agenda').getByRole('button', { name: /Hard case/ }).click();
  await expect(page.locator('.ws-title')).toContainText('When no safeguard works');
  await expect(page.locator('.ws-agenda li.on')).toContainText('Hard case');
});
