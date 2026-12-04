import { expect, test, type Locator, type Page } from '@playwright/test';
import { BASE, COMPANY_PAGES, expectInView, gotoPage, watchErrors } from './helpers';

const items = (page: Page) => page.locator('li.fc-faq-item');
// each question is a native <details id="faq-<id>"> with an <summary>; `open` is the state
const disc = (page: Page) => page.locator('li.fc-faq-item > details');
const sums = (page: Page) => page.locator('li.fc-faq-item > details > summary');
const isOpen = (d: Locator) => d.evaluate((el) => (el as HTMLDetailsElement).open);
const status = (page: Page) => page.locator('.fc-faq-tools [role=status]');

/** Ids of every FAQ item, read from a page with no filter or hash. */
async function faqIds(page: Page, path: string): Promise<string[]> {
  await gotoPage(page, path);
  return page.locator('li.fc-faq-item > details').evaluateAll((els) => els.map((e) => e.id.replace(/^faq-/, '')));
}

for (const pg of COMPANY_PAGES) {
  test.describe(`FAQ on /${pg.path}`, () => {
    test(`has at least ${pg.faqMin} questions and no empty answers`, async ({ page }) => {
      await gotoPage(page, pg.path);
      const n = await items(page).count();
      expect(n).toBeGreaterThanOrEqual(pg.faqMin);
      for (let i = 0; i < n; i++) expect((await items(page).nth(i).locator('.fc-faq-a').textContent())!.trim().length).toBeGreaterThan(0);
    });

    test('one item opens and closes (details open state and visibility)', async ({ page }) => {
      await gotoPage(page, pg.path);
      // an answer that holds a price, date, fine or caveat starts open; test the first one that starts closed
      const n = await disc(page).count();
      let k = -1;
      for (let i = 0; i < n; i++) if (!(await isOpen(disc(page).nth(i)))) { k = i; break; }
      expect(k, 'at least one answer starts closed').toBeGreaterThanOrEqual(0);
      const d = disc(page).nth(k);
      const panel = d.locator('.fc-faq-a');
      await expect(panel).toBeHidden();
      await d.locator('> summary').click();
      expect(await isOpen(d)).toBe(true);
      await expect(panel).toBeVisible();
      await d.locator('> summary').click();
      expect(await isOpen(d)).toBe(false);
      await expect(panel).toBeHidden();
    });

    test('open all opens every shown item, then close all closes them', async ({ page }) => {
      await gotoPage(page, pg.path);
      const total = await disc(page).count();
      await page.getByRole('button', { name: 'Open all', exact: true }).click();
      for (let i = 0; i < total; i++) await expect(disc(page).nth(i)).toHaveAttribute('open', '');
      await page.getByRole('button', { name: 'Close all', exact: true }).click();
      for (let i = 0; i < total; i++) await expect(disc(page).nth(i)).not.toHaveAttribute('open', '');
    });

    test('every answer is in the DOM while closed (find-in-page, copy)', async ({ page }) => {
      await gotoPage(page, pg.path);
      const n = await disc(page).count();
      for (let i = 0; i < n; i++) expect((await disc(page).nth(i).locator('.fc-faq-a').evaluate((el) => el.textContent ?? '')).trim().length).toBeGreaterThan(0);
    });

    test('search filters, shows a live count and a no-result state, and clears', async ({ page }) => {
      await gotoPage(page, pg.path);
      const total = await items(page).count();
      await expect(status(page)).toContainText(String(total));
      await page.getByRole('searchbox').fill('zzqxjwv');
      await expect(items(page)).toHaveCount(0);
      await expect(status(page)).toContainText('No questions match');
      await expect(page.getByText('No question matches your search')).toBeVisible();
      await page.getByRole('searchbox').fill('');
      await expect(items(page)).toHaveCount(total);
      await expect(status(page)).toContainText(String(total));
    });

    test('category filter narrows the list, and All restores it', async ({ page }) => {
      await gotoPage(page, pg.path);
      const total = await items(page).count();
      const chips = page.locator('.fc-chip');
      const cats = await chips.count();
      expect(cats).toBeGreaterThan(1);
      await chips.nth(1).click();
      await expect(chips.nth(1)).toHaveAttribute('aria-pressed', 'true');
      const narrowed = await items(page).count();
      expect(narrowed).toBeGreaterThan(0);
      expect(narrowed).toBeLessThan(total);
      await chips.nth(0).click();
      await expect(items(page)).toHaveCount(total);
    });

    test('deep link #faq-<id> on first load opens, scrolls into view and focuses the item', async ({ page }) => {
      const ids = await faqIds(page, pg.path);
      const id = ids[Math.floor(ids.length * 0.6)];
      await page.goto(`${BASE}${pg.path}#faq-${id}`);
      const li = page.locator(`details#faq-${id}`);
      await expect(li).toHaveCount(1);
      await expect(li).toHaveAttribute('open', '');
      await expectInView(page, li);
      await expect(li.locator('> summary')).toBeFocused();
    });

    test('hash change to an item hidden by a filter clears the filter, opens and focuses it', async ({ page }) => {
      const ids = await faqIds(page, pg.path);
      const id = ids[Math.floor(ids.length * 0.6)];
      await gotoPage(page, pg.path);
      await page.getByRole('searchbox').fill('zzqxjwv');
      await expect(items(page)).toHaveCount(0);
      await page.evaluate((h) => { location.hash = h; }, `#faq-${id}`);
      const li = page.locator(`details#faq-${id}`);
      await expect(li).toHaveCount(1);
      await expect(li).toHaveAttribute('open', '');
      await expectInView(page, li);
      await expect(li.locator('> summary')).toBeFocused();
    });
  });
}

test('an in-app link to the assessment FAQ anchor (pushState + routechange) opens the item', async ({ page }) => {
  const ids = await faqIds(page, 'services/assessment/');
  const id = ids[Math.floor(ids.length * 0.6)];
  const errors = watchErrors(page);
  await gotoPage(page, 'for-companies/');
  await page.evaluate((target) => {
    window.history.pushState(null, '', target);
    window.dispatchEvent(new Event('routechange'));
  }, `${BASE}services/assessment/#faq-${id}`);
  await expect(page).toHaveURL(new RegExp(`services/assessment/#faq-${id}$`));
  const li = page.locator(`details#faq-${id}`);
  await expect(li).toHaveCount(1);
  await expect(li).toHaveAttribute('open', '');
  await expectInView(page, li);
  await expect(li.locator('> summary')).toBeFocused();
  expect(errors).toEqual([]);
});
