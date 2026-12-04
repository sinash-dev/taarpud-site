import { expect, test } from '@playwright/test';
import { gotoPage } from './helpers';

test('API tabs: arrows, Home and End move focus and selection, and each panel switches', async ({ page }) => {
  await gotoPage(page, 'api/');
  const tabs = page.locator('[role="tab"]');
  const count = await tabs.count();
  expect(count).toBeGreaterThanOrEqual(3);

  await tabs.first().focus();
  await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
  const visiblePanels = () => page.locator('[role="tabpanel"]:not([hidden])');

  for (let i = 1; i < count; i++) {
    await page.keyboard.press('ArrowRight');
    await expect(tabs.nth(i)).toHaveAttribute('aria-selected', 'true');
    await expect(tabs.nth(i)).toBeFocused();
    await expect(tabs.nth(i - 1)).toHaveAttribute('aria-selected', 'false');
    await expect(visiblePanels()).toHaveCount(1);
    const panelId = await visiblePanels().getAttribute('aria-labelledby');
    expect(panelId).toBe(await tabs.nth(i).getAttribute('id'));
  }

  // ArrowRight on the last tab wraps to the first.
  await page.keyboard.press('ArrowRight');
  await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
  await expect(tabs.first()).toBeFocused();

  await page.keyboard.press('End');
  await expect(tabs.nth(count - 1)).toHaveAttribute('aria-selected', 'true');
  await expect(tabs.nth(count - 1)).toBeFocused();
  await page.keyboard.press('Home');
  await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
  await expect(tabs.first()).toBeFocused();

  await page.keyboard.press('ArrowLeft');
  await expect(tabs.nth(count - 1)).toHaveAttribute('aria-selected', 'true');
  await expect(visiblePanels()).toHaveCount(1);
});
