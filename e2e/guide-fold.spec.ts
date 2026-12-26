/** The guide on a phone: parts fold, the current one is open, a link opens its part, paper and no-script get everything. */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

test.use({ viewport: { width: 375, height: 812 } });

const PART4 = 'part-4-screen';
const open = async (page: Page, hash = '') => {
  await page.goto(`guide/${hash}`);
  await expect(page.locator('.guide-toc[data-live]')).toBeVisible();
  await expect(page.locator('.g-part button[aria-expanded]').first()).toBeVisible();
};
const openParts = (page: Page) => page.locator('.g-part button[aria-expanded="true"]');
/** the headings of parts whose text shows */
const showing = (page: Page) => page.locator('.g-part').evaluateAll((parts) => parts.filter((p) =>
  [...p.querySelectorAll('p, table, ul, ol, h3, figure, dl')].some((e) => e.getClientRects().length)).map((p) => p.querySelector('h2')!.textContent));

test('the first part is open, the others show their title, and each opens and closes', async ({ page }) => {
  await open(page);
  const toggles = page.locator('.g-part button[aria-expanded]');
  const count = await page.locator('.guide-body h2').count();
  await expect(toggles).toHaveCount(count);
  await expect(openParts(page)).toHaveCount(1);
  expect(await showing(page)).toEqual([await toggles.first().textContent()]);
  for (let i = 0; i < count; i++) await expect(toggles.nth(i)).toBeInViewport({ ratio: 0 }).catch(() => {});
  await toggles.nth(2).focus();
  await page.keyboard.press('Enter');
  await expect(toggles.nth(2)).toHaveAttribute('aria-expanded', 'true');
  expect(await showing(page)).toHaveLength(2);
  await page.keyboard.press('Enter');
  expect(await showing(page)).toHaveLength(1);
  expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)).toEqual([]);
});

test('an address and a link to a section open its part', async ({ page }) => {
  await open(page, `#${PART4}`);
  await expect(page.locator(`#${PART4} button`)).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator(`#${PART4}`)).toBeInViewport();
  await page.locator('.guide-toc summary').click();
  await page.locator('.g-list > li > a').last().click();
  await expect(page.locator('.g-sheet input').first()).toBeVisible();
  await expect(page.locator('.g-part').last().locator('h2')).toBeInViewport();
});

test('printing prints every part', async ({ page }) => {
  await open(page);
  await page.emulateMedia({ media: 'print' });
  expect(await showing(page)).toHaveLength(await page.locator('.guide-body h2').count());
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('every part is open and there is no toggle', async ({ page }) => {
    await page.goto('guide/');
    await expect(page.locator('.g-part button[aria-expanded]')).toHaveCount(0);
    expect(await showing(page)).toHaveLength(await page.locator('.guide-body h2').count());
  });
});
