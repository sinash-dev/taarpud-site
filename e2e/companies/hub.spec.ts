import { expect, test, type Page } from '@playwright/test';
import { BASE, gotoPage, manifestPaths, normalisePath } from './helpers';

const NEEDS = ['rules', 'prove', 'data'];
const YES_NO = ['yes', 'no'];
const chooser = (page: Page) => page.locator('.fp-hub-chooser');
const result = (page: Page) => page.locator('.fp-hub-live .fp-hub-res');

test('the chooser gives a recommendation with a working link and a reason for all 12 answer combinations', async ({ page }) => {
  const routes = manifestPaths();
  let combos = 0;
  for (const need of NEEDS) {
    for (const b2b of YES_NO) {
      for (const multi of YES_NO) {
        await gotoPage(page, 'for-companies/');
        await chooser(page).scrollIntoViewIfNeeded();
        await page.locator(`label.opt:has(input[name="hub-need"][value="${need}"])`).click();
        await page.locator(`label.opt:has(input[name="hub-sellsB2B"][value="${b2b}"])`).click();
        await page.locator(`label.opt:has(input[name="hub-multi"][value="${multi}"])`).click();
        const combo = `${need}/${b2b}/${multi}`;
        await expect(result(page), `result for ${combo}`).toBeVisible();
        await expect(result(page).locator('h3'), combo).not.toBeEmpty();
        const reason = (await result(page).locator('p.fp-hub-res-av ~ p').first().innerText()).trim();
        expect(reason.length, `reason for ${combo}`).toBeGreaterThan(20);
        const link = result(page).locator('a.btn').first();
        const href = (await link.getAttribute('href')) ?? '';
        expect(href.startsWith(BASE) || href.startsWith('/'), `${combo} link ${href}`).toBe(true);
        expect(routes.has(normalisePath(href)), `${combo} link ${href} is a built route`).toBe(true);
        combos++;
      }
    }
  }
  expect(combos).toBe(12);
});

test('keyboard only: arrows move within a question and check the option, Space checks, and the result follows', async ({ page }) => {
  await gotoPage(page, 'for-companies/');
  const needRules = page.locator('input[name="hub-need"][value="rules"]');
  const needProve = page.locator('input[name="hub-need"][value="prove"]');
  await needRules.focus();
  await page.keyboard.press('Space');
  await expect(needRules).toBeChecked();
  await expect(result(page)).toHaveCount(0);

  // Arrow keys move the selection inside the group.
  await page.keyboard.press('ArrowDown');
  await expect(needProve).toBeChecked();
  await expect(needProve).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(needRules).toBeChecked();

  // Space checks a focused, unchecked option.
  await page.locator('input[name="hub-sellsB2B"][value="no"]').focus();
  await page.keyboard.press('Space');
  await expect(page.locator('input[name="hub-sellsB2B"][value="no"]')).toBeChecked();
  await page.locator('input[name="hub-multi"][value="no"]').focus();
  await page.keyboard.press('Space');
  await expect(result(page)).toBeVisible();
  const before = (await result(page).locator('p.fp-hub-res-av ~ p').first().innerText()).trim();

  // Changing one answer by keyboard changes the result.
  await page.locator('input[name="hub-multi"][value="no"]').focus();
  await page.keyboard.press('ArrowUp');
  await expect(page.locator('input[name="hub-multi"][value="yes"]')).toBeChecked();
  await expect(result(page).locator('p.fp-hub-res-av ~ p').first()).not.toHaveText(before);
});
