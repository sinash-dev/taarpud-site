import { expect, test } from '@playwright/test';
import { BASE, COMPANY_PAGES, SIZES, axeSerious, expandAll, expectInView, gotoPage, watchErrors } from './helpers';

for (const pg of COMPANY_PAGES) {
  test.describe(`/${pg.path}`, () => {
    test('no console or page errors, exactly one h1, every "On this page" link lands in view', async ({ page }) => {
      const errors = watchErrors(page);
      await gotoPage(page, pg.path);
      await expect(page.locator('h1')).toHaveCount(1);
      // below 1200 px the contents are a closed disclosure ("On this page (n)"); from 1200 px it is an open rail
      const tocBox = page.locator('nav.toc details');
      if (!(await tocBox.evaluate((d) => (d as HTMLDetailsElement).open))) await page.locator('nav.toc summary').click();
      const links = page.locator('nav.toc a:visible');
      const n = await links.count();
      expect(n, 'On this page links').toBeGreaterThan(0);
      for (let i = 0; i < n; i++) {
        const href = (await links.nth(i).getAttribute('href')) ?? '';
        expect(href.startsWith('#'), `toc href ${href}`).toBe(true);
        const id = href.slice(1);
        await expect(page.locator(`[id="${id}"]`), `toc target #${id}`).toHaveCount(1);
        await links.nth(i).click();
        await expectInView(page, page.locator(`[id="${id}"]`));
      }
      expect(errors).toEqual([]);
    });

    test('every story card and sample frame carries the illustrative badge; "not legal advice" is shown', async ({ page }) => {
      await gotoPage(page, pg.path);
      const frames = page.locator('main .fc-frame, main .ui-fv-frame');
      const stories = page.locator('main .fc-story');
      const nFrames = await frames.count();
      const nStories = await stories.count();
      if (pg.samples) expect(nFrames, 'sample frames').toBeGreaterThan(0);
      for (let i = 0; i < nFrames; i++) await expect(frames.nth(i).locator('.fc-illustrative'), `frame ${i}`).toHaveCount(1);
      for (let i = 0; i < nStories; i++) await expect(stories.nth(i).locator('.fc-illustrative'), `story ${i}`).toHaveCount(1);
      const mainText = await page.locator('main').innerText();
      const count = (mainText.match(/not legal advice/gi) ?? []).length;
      expect(count, '"not legal advice" occurrences in visible main text').toBeGreaterThanOrEqual(pg.samples ? 2 : 1);
    });

    test('no horizontal scroll at 360, 768 and 1280 px', async ({ page }) => {
      for (const w of SIZES) {
        await page.setViewportSize({ width: w, height: 800 });
        await gotoPage(page, pg.path);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow, `page overflows by ${overflow}px at ${w}px`).toBeLessThanOrEqual(0);
      }
    });

    test('light and dark themes both render with their own background', async ({ page }) => {
      await gotoPage(page, pg.path, 'light');
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
      const light = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      await gotoPage(page, pg.path, 'dark');
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
      const dark = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      expect(light).not.toBe('');
      expect(dark).not.toBe('');
      expect(dark).not.toBe(light);
    });

    test('axe: no serious or critical violations in both themes', async ({ page }, info) => {
      test.skip(info.project.name !== 'desktop' && pg.name !== 'hub', 'one width per page is enough here');
      for (const scheme of ['light', 'dark'] as const) {
        await gotoPage(page, pg.path, scheme);
        await page.waitForTimeout(400);
        expect(await axeSerious(page), `${scheme} theme`).toEqual([]);
      }
    });

    test('axe: no serious or critical violations with everything expanded', async ({ page }) => {
      await gotoPage(page, pg.path, 'light');
      await expandAll(page);
      await page.waitForTimeout(300);
      expect(await axeSerious(page)).toEqual([]);
    });

    test('reduced motion: no running animations after load', async ({ page }) => {
      await gotoPage(page, pg.path);
      await page.waitForTimeout(600);
      const reduce = await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
      expect(reduce).toBe(true);
      const running = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length);
      expect(running).toBe(0);
    });
  });
}

test('header menu lists the five company pages', async ({ page }, info) => {
  await page.goto(BASE);
  await page.locator('.search-btn').waitFor();
  let scope;
  if (info.project.name === 'mobile') {
    await page.getByRole('button', { name: 'Open menu' }).click();
    scope = page.getByRole('dialog', { name: 'Site menu' }).getByRole('navigation', { name: 'For companies' });
    await scope.getByRole('button', { name: 'For companies' }).click(); // accordion, closed unless the page is in the group
  } else {
    const btn = page.getByRole('button', { name: /For companies/ });
    await btn.click();
    await expect(btn).toHaveAttribute('aria-expanded', 'true');
    scope = page.locator('#menu-for-companies');
  }
  for (const [name, href] of [['Which offer fits you', 'for-companies/'], ['Cross-market assessment', 'services/assessment/'], ['AI Trust Kit', 'trust-kit/'], ['Obligation Graph API', 'api/'], ['Pricing', 'pricing/']] as const) {
    await expect(scope.getByRole('link', { name: new RegExp(name) })).toHaveAttribute('href', BASE + href);
  }
  await expect(scope.getByRole('link')).toHaveCount(5);
});

test('footer lists the five company pages', async ({ page }) => {
  await page.goto(BASE);
  const nav = page.locator('footer').getByRole('navigation', { name: 'For companies' });
  await expect(nav.getByRole('link')).toHaveCount(5);
  for (const href of ['for-companies/', 'services/assessment/', 'trust-kit/', 'api/', 'pricing/']) {
    await expect(nav.locator(`a[href="${BASE}${href}"]`)).toHaveCount(1);
  }
});
