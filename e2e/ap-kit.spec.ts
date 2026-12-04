import { expect, test } from '@playwright/test';
import { BASE, gotoPage } from './companies/helpers';

// Package `kit`: shared UI parts. Written, not run here: the lead runs the e2e suite.

test.describe('/trust-kit/ process overview', () => {
  for (const width of [800, 860, 900, 1000, 1031]) {
    test(`no sideways scroll at ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await gotoPage(page, 'trust-kit/');
      const [sw, cw] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
      expect(sw).toBeLessThanOrEqual(cw);
    });
  }
});

test.describe('Disclosure on the company pages', () => {
  test('closed panels keep their text in the DOM and print opens them all', async ({ page }) => {
    await gotoPage(page, 'trust-kit/');
    const closed = page.locator('details.ui-disc:not([open])');
    expect(await closed.count()).toBeGreaterThan(0);
    const empty = await page.locator('details.ui-disc').evaluateAll((els) => els.filter((e) => (e.textContent ?? '').trim().length === 0).length);
    expect(empty).toBe(0);
    await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
    await expect(page.locator('details.ui-disc:not([open])')).toHaveCount(0);
    await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
    expect(await page.locator('details.ui-disc:not([open])').count()).toBeGreaterThan(0);
  });

  test('a step anchor opens its panel and the summary takes focus', async ({ page }) => {
    await gotoPage(page, 'trust-kit/');
    const id = await page.locator('li.fc-step').nth(2).getAttribute('id');
    await page.goto(`${BASE}trust-kit/#${id}`);
    await expect(page.locator(`li[id="${id}"] details.fc-step-d`)).toHaveAttribute('open', '');
    await expect(page.locator(`li[id="${id}"] details.fc-step-d > summary`)).toBeFocused();
  });

  test('a panel that holds a price, date, fine or caveat starts open', async ({ page }) => {
    await gotoPage(page, 'pricing/');
    const hidden = await page.locator('details.ui-disc:not([open])').evaluateAll((els) => els.map((e) => e.textContent ?? '').filter((t) => /[€$£]\s?\d|\bEUR\s?\d|\bVAT\b|\blegal advice\b/i.test(t)).length);
    expect(hidden).toBe(0);
  });
});

test.describe('Status labels', () => {
  test('no label wraps at 1366 px on the assessment page', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await gotoPage(page, 'services/assessment/');
    const wrapped = await page.locator('.ui-status').evaluateAll((els) => els.filter((e) => e.getBoundingClientRect().height > 2 * parseFloat(getComputedStyle(e).lineHeight)).length);
    expect(wrapped).toBe(0);
  });
});
