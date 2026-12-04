import { expect, test, type Page } from '@playwright/test';

const BASE = process.env.E2E_BASE ?? '/ai-risk-observatory/';

test.beforeEach(async ({ page }) => {
  await page.route(/gc\.zgo\.at|goatcounter\.com/, (r) => r.abort());
});

const noSideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

test.describe('V-07 compare: paired marks', () => {
  test('11 rows, rows with a gap first, words on every row, no total anywhere', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto(BASE + 'compare/');
    const rows = page.locator('.cmp-row');
    await expect(rows).toHaveCount(11);
    const flags = await rows.evaluateAll((els) => els.map((e) => e.classList.contains('is-gap')));
    const firstNon = flags.indexOf(false);
    expect(flags.slice(firstNon < 0 ? flags.length : firstNon).every((g) => !g)).toBe(true);
    expect(flags.filter(Boolean).length).toBeGreaterThan(0);
    for (let i = 0; i < 11; i++) await expect(rows.nth(i).locator('.cmp-words')).toHaveText(/^A: .+\. B: .+\.$/);
    // each row has one A mark and one B mark, told apart by letter
    for (let i = 0; i < 11; i++) {
      await expect(rows.nth(i).locator('.cmp-mk--a')).toHaveText('A');
      await expect(rows.nth(i).locator('.cmp-mk--b')).toHaveText('B');
    }
    const text = await page.locator('main').innerText();
    expect(text).not.toMatch(/\b\d+ ?(\/|of) ?33\b/);
    expect(text).not.toContain('Overlay frameworks');
    await expect(page.locator('svg.viz-svg, .radar-grid')).toHaveCount(0);
  });

  test('every gap sentence is in the DOM and the table is the equivalent', async ({ page }) => {
    await page.goto(BASE + 'compare/');
    const gapRows = page.locator('.cmp-row.is-gap');
    const n = await gapRows.count();
    for (let i = 0; i < n; i++) await expect(gapRows.nth(i).locator('.cmp-disc')).toContainText(/Under .+ you must: /);
    await page.getByText('View as a table', { exact: true }).click();
    const table = page.locator('.cmp-eq');
    await expect(table.locator('tbody tr')).toHaveCount(11);
    await expect(table.locator('thead')).toContainText('A:');
  });

  test('pickers change the pair and the rubric and editorial caption stay', async ({ page }) => {
    await page.goto(BASE + 'compare/');
    const gap = page.locator('.gap');
    await gap.locator('select').first().selectOption('gdpr');
    await gap.locator('select').nth(1).selectOption('gdpr');
    await expect(gap.locator('.cmp-status')).toContainText('No topic where');
    await expect(gap.locator('.cmp-row.is-gap')).toHaveCount(0);
    await expect(page.locator('.rubric')).toContainText('How the scores work');
    await expect(page.locator('main')).toContainText('editorial judgement');
  });

  test('360 px: no sideways scroll, words on every row, marks have size', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(BASE + 'compare/');
    expect(await noSideways(page)).toBe(true);
    const words = page.locator('.cmp-row .cmp-words');
    await expect(words).toHaveCount(11);
    await expect(words.first()).toBeVisible();
    const box = await page.locator('.cmp-mk--a').first().boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(24);
  });

  test('the strength grid and its reading panel work by keyboard', async ({ page }) => {
    await page.goto(BASE + 'compare/');
    const first = page.locator('.cmp-table .row-label').first();
    await first.focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('.cmp-side')).toContainText('on');
    await page.keyboard.press('Enter');
    await expect(page.locator('.cmp-side.is-open')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('.cmp-side.is-open')).toHaveCount(0);
  });

  test('deep links: /compare/<id>/ and ?topic=', async ({ page }) => {
    await page.goto(BASE + 'compare/gdpr/');
    await expect(page.locator('.gap select').nth(1)).toHaveValue('gdpr');
    await page.goto(BASE + 'compare/?topic=enforcement');
    await expect(page.locator('#topic h2')).toHaveText('Enforcement');
    await expect(page.locator('#topic')).toContainText('€35m');
  });

  test('CSV and PNG still download', async ({ page }) => {
    await page.goto(BASE + 'compare/');
    const [csv] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download CSV' }).click()]);
    expect(csv.suggestedFilename()).toBe('ai-risk-explorer-compare.csv');
    const [png] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download PNG' }).click()]);
    expect(png.suggestedFilename()).toBe('ai-risk-explorer-compare.png');
  });
});
