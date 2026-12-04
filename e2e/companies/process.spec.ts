import { expect, test, type Page } from '@playwright/test';
import { BASE, COMPANY_PAGES, expectInView, gotoPage, watchErrors } from './helpers';

const steps = (page: Page) => page.locator('li.fc-step');

for (const pg of COMPANY_PAGES.filter((p) => p.steps)) {
  test.describe(`process steps on /${pg.path}`, () => {
    test('every step shows who, duration and output while collapsed', async ({ page }) => {
      await gotoPage(page, pg.path);
      const n = await steps(page).count();
      expect(n, 'process steps').toBeGreaterThan(0);
      for (let i = 0; i < n; i++) {
        const li = steps(page).nth(i);
        await expect(li.locator('.fc-who')).toBeVisible();
        await expect(li.locator('.fc-dur')).toBeVisible();
        await expect(li.locator('.fc-out')).toBeVisible();
        expect((await li.locator('.fc-dur').innerText()).trim().length).toBeGreaterThan(0);
        // the details start closed unless the step holds a price, date, fine or caveat; the text is in the DOM either way
        const d = li.locator('details.fc-step-d');
        expect((await li.locator('.fc-step-dl').evaluate((el) => el.textContent ?? '')).trim().length).toBeGreaterThan(0);
        if (!(await d.evaluate((el) => (el as HTMLDetailsElement).open))) await expect(li.locator('.fc-step-dl')).toBeHidden();
      }
    });

    test('expanding a step shows what happens and what to prepare', async ({ page }) => {
      await gotoPage(page, pg.path);
      const li = steps(page).first();
      const d = li.locator('details.fc-step-d');
      if (!(await d.evaluate((el) => (el as HTMLDetailsElement).open))) await d.locator('> summary').click();
      await expect(d).toHaveAttribute('open', '');
      await expect(li.locator('dt', { hasText: 'What happens' })).toBeVisible();
      await expect(li.locator('dt', { hasText: 'What to prepare' })).toBeVisible();
      await expect(li.locator('dd').first()).not.toBeEmpty();
    });

    test('open all opens every step, and close all closes them', async ({ page }) => {
      await gotoPage(page, pg.path);
      const n = await steps(page).count();
      // Some pages hold two timelines (pricing), so each "Open all steps" is clicked in turn.
      const toggles = page.locator('button.fc-expand', { hasText: /steps/ });
      const clickAll = async (label: RegExp) => {
        for (let g = 0; g < 10 && (await toggles.filter({ hasText: label }).count()) > 0; g++) {
          await toggles.filter({ hasText: label }).first().click();
          await page.waitForTimeout(200); // the label follows the toggle events
        }
      };
      await clickAll(/^Open all steps/);
      for (let i = 0; i < n; i++) await expect(steps(page).nth(i).locator('details.fc-step-d')).toHaveAttribute('open', '');
      await clickAll(/^Close all steps/);
      for (let i = 0; i < n; i++) await expect(steps(page).nth(i).locator('details.fc-step-d')).not.toHaveAttribute('open', '');
    });

    test('a step anchor opens that step and scrolls to it', async ({ page }) => {
      const errors = watchErrors(page);
      await gotoPage(page, pg.path);
      const id = await steps(page).nth(Math.min(2, (await steps(page).count()) - 1)).getAttribute('id');
      expect(id).toBeTruthy();
      await page.goto(`${BASE}${pg.path}#${id}`);
      const li = page.locator(`li[id="${id}"]`);
      await expect(li.locator('details.fc-step-d')).toHaveAttribute('open', '');
      await expectInView(page, li);
      expect(errors).toEqual([]);
    });
  });
}

test('the hub has no process steps', async ({ page }) => {
  await gotoPage(page, 'for-companies/');
  await expect(page.locator('li.fc-step')).toHaveCount(0);
});
