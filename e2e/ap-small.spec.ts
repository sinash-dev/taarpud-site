import { expect, test } from '@playwright/test';
import { BASE } from './companies/helpers';

test.beforeEach(async ({ page }) => {
  await page.route((u) => u.hostname === 'gc.zgo.at' || u.hostname.endsWith('goatcounter.com'), (r) => r.abort());
});

const NEEDS = ['rules', 'prove', 'data'] as const;
const YN = ['yes', 'no'] as const;

test('V-08: no outline before three answers; after them the stage named in the result is outlined', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto(BASE + 'for-companies/');
  const marked = page.locator('#journey .fcv-j-current');
  await expect(marked).toHaveCount(0);
  await expect(page.locator('#journey')).not.toContainText('Suggested for your answers');
  await page.locator('label.opt:has(input[name="hub-need"][value="prove"])').click();
  await page.locator('label.opt:has(input[name="hub-sellsB2B"][value="yes"])').click();
  await expect(marked).toHaveCount(0);
  await page.locator('label.opt:has(input[name="hub-multi"][value="no"])').click();
  await expect(marked).toHaveCount(1);
  await expect(marked).toContainText('Suggested for your answers');
  await expect(marked).toContainText('AI Trust Kit');
  await expect(page.locator('.fp-hub-live h3')).toHaveText('AI Trust Kit');
});

test('V-08: every answer combination outlines the offer the result names', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto(BASE + 'for-companies/');
  for (const need of NEEDS) for (const b of YN) for (const m of YN) {
    await page.locator(`label.opt:has(input[name="hub-need"][value="${need}"])`).click();
    await page.locator(`label.opt:has(input[name="hub-sellsB2B"][value="${b}"])`).click();
    await page.locator(`label.opt:has(input[name="hub-multi"][value="${m}"])`).click();
    const name = (await page.locator('.fp-hub-live h3').innerText()).trim();
    const marked = page.locator('#journey .fcv-j-current');
    await expect(marked, `${need}/${b}/${m}`).toHaveCount(1);
    const part = name.startsWith('Obligation Graph API') ? 'Obligation Graph API' : name.replace('Cross-market ', '');
    await expect(marked).toContainText(part);
  }
});

test('V-08: the comparison table shows status words with a mark', async ({ page }) => {
  await page.goto(BASE + 'for-companies/');
  const words = page.locator('#compare .fc-cmp .ui-status-word');
  await expect(words).toHaveText(['Available now', 'Early access', 'Early access']);
  await expect(page.locator('#compare .fc-cmp .ui-status-ico').first()).toBeVisible();
});

test('V-10: sector table has a caption, marks and words; rows become blocks at 360 px', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto(BASE + 'sectors/');
  await expect(page.locator('.sec-matrix caption')).toContainText('Sectors by EU AI Act rule');
  await expect(page.locator('.sec-matrix th[scope="col"]').first()).toBeVisible();
  const cells = page.locator('.sec-matrix tbody td');
  const n = await cells.count();
  expect(n).toBeGreaterThan(20);
  await expect(page.locator('.sec-matrix tbody td .sx-mark')).toHaveCount(n);
  for (const w of ['Applies', 'In some cases', 'Not usually']) await expect(page.locator('.sec-matrix .sx-word', { hasText: new RegExp(`^${w}$`) }).first()).toBeVisible();
  await page.setViewportSize({ width: 360, height: 800 });
  const display = await page.locator('.sec-matrix tbody tr').first().evaluate((el) => getComputedStyle(el).display);
  expect(display).toBe('block');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('E-03: eight rows with bar and tick, no gauges, one text line for value and trust; the risk fingerprint always carries the "indicative" caveat', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto(BASE + 'model/cv/');
  await expect(page.locator('.rr-row')).toHaveCount(8);
  await expect(page.locator('.rr-tick')).toHaveCount(8);
  await expect(page.locator('.radar, .gauge')).toHaveCount(0);
  const line = page.locator('.tradeoff-line');
  await expect(line).toContainText('Business value');
  await expect(line).toContainText('Trust');
  // the trade-off line, the risk fingerprint and the coverage matrix each carry the caveat; the fingerprint (approved in Phase 3) never shows an area, total or grade
  // the figures mount when they come near the viewport (LazyFigure): bring the risk rows into view first
  await page.locator('.rr-row').first().scrollIntoViewIfNeeded();
  expect(await page.getByText('Indicative, for teaching.').count()).toBeGreaterThanOrEqual(1);
  await expect(page.locator('.fp-note').first()).toHaveText('Indicative, for teaching.');
  await expect(page.getByText('An indicative score for teaching, not a formal assessment.')).toHaveCount(1);
  const before = await page.locator('.rr-row').first().innerText();
  await page.locator('.toggle.problem').first().click();
  await expect(page.locator('#simulation .sr-only[role="status"]')).toContainText('Problem “');
  await expect(page.getByTestId('result-line')).not.toContainText('No problems switched on.');
  expect(await page.locator('.rr-row').first().innerText()).not.toBe(before);
});
