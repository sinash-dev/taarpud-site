import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const BASE = process.env.E2E_BASE ?? '/ai-risk-observatory/';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('tour-done', '1'));
  await page.route(/gc\.zgo\.at|goatcounter\.com/, (r) => r.abort());
});

test('six entries; Check my AI label opens the register, the caret opens the menu', async ({ page }, info) => {
  test.skip(info.project.name === 'mobile', 'menus are in the sheet on small screens');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(BASE);
  const nav = page.getByRole('navigation', { name: 'Main' });
  await expect(nav.getByRole('link', { name: 'Start here' })).toBeVisible();
  await expect(nav.getByRole('link', { name: 'Check my AI', exact: true })).toHaveAttribute('href', BASE + 'register/');
  for (const n of ['Check my AI menu', 'Rules & standards', 'Examples', 'Learn', 'For companies']) await expect(nav.getByRole('button', { name: n })).toBeVisible();
  const caret = nav.getByRole('button', { name: 'Check my AI menu' });
  await caret.click();
  await expect(caret).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('.menu-pop a')).toHaveCount(3);
});

test('a menu closes when focus leaves it (A-14)', async ({ page }, info) => {
  test.skip(info.project.name === 'mobile', 'menus are in the sheet on small screens');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(BASE);
  const btn = page.getByRole('button', { name: 'Learn', exact: true });
  await btn.click();
  await expect(btn).toHaveAttribute('aria-expanded', 'true');
  await page.locator('.menu-pop a').last().focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(btn).toHaveAttribute('aria-expanded', 'false');
});

test('mobile menu: search first, accordions, current group open, all groups visible', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(BASE + 'sectors/');
  await page.getByRole('button', { name: 'Open menu' }).click();
  const sheet = page.getByRole('dialog', { name: 'Site menu' });
  const buttons = sheet.getByRole('button');
  await expect(buttons.nth(1)).toHaveText(/Search the site/);
  const rules = sheet.getByRole('button', { name: 'Rules & standards' });
  await expect(rules).toHaveAttribute('aria-expanded', 'true');
  await expect(sheet.getByRole('button', { name: 'Learn' })).toHaveAttribute('aria-expanded', 'false');
  await rules.click();
  for (const n of ['Check my AI', 'Rules & standards', 'Examples', 'Learn', 'For companies']) {
    const box = await sheet.getByRole('button', { name: n }).boundingBox();
    expect(box!.y + box!.height, n).toBeLessThanOrEqual(844);
  }
  await sheet.getByRole('button', { name: 'Learn' }).click();
  await expect(sheet.getByRole('link', { name: 'Quizzes' })).toBeVisible();
  expect(await new AxeBuilder({ page }).analyze().then((r) => r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => v.id))).toEqual([]);
});

test('breadcrumb group equals the menu group', async ({ page }) => {
  for (const [path, group] of [['register/', 'Check my AI'], ['sectors/', 'Rules & standards'], ['quiz/', 'Learn'], ['cases/', 'Examples'], ['pricing/', 'For companies']]) {
    await page.goto(BASE + path);
    await expect(page.locator('.crumbs li').nth(1)).toHaveText(group);
  }
});

test('contents is a disclosure with the count below 1200 px and a rail above', async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 900 });
  await page.goto(BASE + 'rules/eu/');
  const sum = page.locator('.toc summary');
  await expect(sum).toHaveText(/On this page \(\d+\)/);
  await expect(page.locator('.toc a').first()).toBeHidden();
  await sum.click();
  await expect(page.locator('.toc a').first()).toBeVisible();
  await page.setViewportSize({ width: 1366, height: 900 });
  await expect(page.locator('.toc a').first()).toBeVisible();
  await expect(page.locator('.toc')).toHaveCSS('position', 'sticky');
});

test('search: count is announced, results box is a named scroll region, extra sources load', async ({ page }) => {
  await page.goto(BASE);
  await page.keyboard.press('Control+k');
  const box = page.getByRole('combobox', { name: 'Search' });
  await box.fill('NDA');
  await expect(page.getByRole('status').filter({ hasText: /\d+ results?/ })).toBeVisible();
  await expect(box).toHaveAttribute('aria-controls', 'search-results');
  await expect(page.getByRole('region', { name: 'Search results' })).toHaveAttribute('tabindex', '0');
  await box.fill('Annex IV');
  await expect(page.getByRole('listbox', { name: 'Results' }).getByRole('option').first()).toContainText(/Annex IV/);
});

test('footer: six groups; one row on tool pages with the same links in a disclosure', async ({ page }) => {
  await page.goto(BASE);
  await expect(page.locator('footer nav')).toHaveCount(6);
  await page.goto(BASE + 'register/');
  const more = page.locator('footer details.footer-more');
  await expect(more).toHaveCount(1);
  await expect(page.locator('footer')).toContainText('They are not legal advice');
  await more.locator('summary').click();
  await expect(page.locator('footer nav')).toHaveCount(6);
});

test('the full menu shows from 1301 px up, also on wide screens and with the lens', async ({ page }, info) => {
  test.skip(info.project.name === 'mobile', 'widths are set explicitly; one project is enough');
  test.setTimeout(180_000); // 32 page loads
  for (const width of [1301, 1366, 1440, 1599, 1600, 1700, 1920, 2560]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ['', 'rules/eu/', 'model/cv/', 'register/']) {
      await page.goto(BASE + path);
      await page.locator('main h1').waitFor();
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(200);
      await expect(page.getByRole('navigation', { name: 'Main' }), width + ' /' + path).toBeVisible();
    }
  }
});
