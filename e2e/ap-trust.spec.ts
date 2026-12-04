import { expectDraftTextIn } from './drafts';
import { expect, test } from '@playwright/test';
import { gotoPage } from './companies/helpers';

// Package `trust` (O-10): the "How we know" block on six pages. Written, not run here: the lead runs the e2e suite.

const PAGES = ['services/assessment/', 'trust-kit/', 'api/', 'for-companies/', 'pricing/', 'about/'];

for (const path of PAGES) {
  test.describe(`/${path}`, () => {
    test('has one How we know block with Source, Review and Version', async ({ page }) => {
      await gotoPage(page, path);
      const block = page.locator('#how-we-know');
      await expect(block).toHaveCount(1);
      await expect(block.getByRole('heading', { name: 'How we know', level: 2 })).toBeVisible();
      for (const name of ['Source', 'Review', 'Version']) await expect(block.getByRole('heading', { name, level: 3 })).toBeVisible();
      await expectDraftTextIn(block);
      await expect(block).toContainText(/Graph version \S+, as of /);
    });

    test('no anchor id is used twice and there is no sideways scroll', async ({ page }) => {
      await gotoPage(page, path);
      const dup = await page.evaluate(() => {
        const seen = new Map<string, number>();
        document.querySelectorAll('[id]').forEach((e) => seen.set(e.id, (seen.get(e.id) ?? 0) + 1));
        return [...seen].filter(([, n]) => n > 1).map(([id]) => id);
      });
      expect(dup).toEqual([]);
      for (const width of [320, 1366]) {
        await page.setViewportSize({ width, height: 900 });
        // media queries are re-evaluated at the next rendering update, so measure after two frames (a stale "from 1200 px" rule would still apply to the figure break-out)
        await page.evaluate(() => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
        const [sw, cw] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
        expect(sw).toBeLessThanOrEqual(cw);
      }
    });
  });
}

test('the contents list links to How we know and stays at ten items or fewer', async ({ page }) => {
  for (const path of PAGES.slice(0, 5)) {
    await gotoPage(page, path);
    await page.setViewportSize({ width: 1366, height: 900 });
    const toc = page.locator('.toc a');
    expect(await toc.count()).toBeLessThanOrEqual(10);
    await expect(page.locator('.toc a[href$="#how-we-know"]')).toHaveCount(1);
  }
});

test('the hub keeps its own How we work section complete', async ({ page }) => {
  await gotoPage(page, 'for-companies/');
  const work = page.locator('#how-we-work');
  for (const t of ['We start from the official texts', 'We label how far each item is checked', 'What "not legal advice" means here', 'How we handle what you tell us']) {
    await expect(work).toContainText(t);
  }
});
