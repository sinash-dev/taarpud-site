import { expect, test } from '@playwright/test';
import { BASE } from './companies/helpers';

test.use({ viewport: { width: 1366, height: 768 } });
test.beforeEach(async ({ page }) => {
  await page.route((u) => u.hostname === 'gc.zgo.at' || u.hostname.endsWith('goatcounter.com'), (r) => r.abort());
});

const pageBottom = (loc: import('@playwright/test').Locator) => loc.evaluate((el) => el.getBoundingClientRect().bottom + window.scrollY);

test('hub: three equal offer columns with status, price and inclusions end above 1000 px (the header now spans the wrap)', async ({ page }) => {
  await page.goto(BASE + 'for-companies/');
  const cols = page.locator('.fp-hub-col');
  await expect(cols).toHaveCount(3);
  const boxes = await cols.evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().width)));
  expect(Math.max(...boxes) - Math.min(...boxes)).toBeLessThanOrEqual(1);
  for (let i = 0; i < 3; i++) {
    const col = cols.nth(i);
    await expect(col.locator('.ui-status-word')).toBeVisible();
    await expect(col.locator('.co-price')).toBeVisible();
    expect(await pageBottom(col.locator('.ui-status-word'))).toBeLessThanOrEqual(900);
    expect(await pageBottom(col.locator('.co-price'))).toBeLessThanOrEqual(900);
    await expect(col.locator('.fp-hub-col-incl li')).toHaveCount(3);
    expect(await pageBottom(col.locator('.fp-hub-col-incl'))).toBeLessThanOrEqual(1000);
  }
});

test('hub: the chooser result names the price and links to the offer', async ({ page }) => {
  await page.goto(BASE + 'for-companies/');
  await page.locator('label.opt:has(input[name="hub-need"][value="rules"])').click();
  await page.locator('label.opt:has(input[name="hub-sellsB2B"][value="no"])').click();
  await page.locator('label.opt:has(input[name="hub-multi"][value="no"])').click();
  const res = page.locator('.fp-hub-live .fp-hub-res');
  await expect(res.locator('.fp-hub-res-price')).toContainText('€');
  await expect(res.locator('a.btn').first()).toHaveAttribute('href', /services\/assessment\//);
});

test('hub: "Common to all offers" links open the existing answers', async ({ page }) => {
  await page.goto(BASE + 'for-companies/');
  const links = page.locator('#common-to-all-offers a');
  await expect(links.first()).toBeVisible();
  expect(await links.count()).toBeGreaterThanOrEqual(4);
  await links.first().click();
  const target = await page.evaluate(() => location.hash.slice(1));
  await expect(page.locator(`#${target}`)).toHaveJSProperty('open', true);
  await expect(page.locator('#faq .fc-faq-item')).toHaveCount(14);
});

test('hub: every old anchor resolves', async ({ page }) => {
  await page.goto(BASE + 'for-companies/');
  for (const id of ['problem', 'journey', 'chooser', 'compare', 'how-we-work', 'faq', 'cta', 'offers', 'common-to-all-offers']) {
    await expect(page.locator(`#${id}`), id).toHaveCount(1);
  }
});

test('pricing: every price line is above 1000 px and the shared price facts are visible', async ({ page }) => {
  await page.goto(BASE + 'pricing/');
  const cards = page.locator('.fc-price');
  await expect(cards).toHaveCount(3);
  for (let i = 0; i < 3; i++) {
    expect(await pageBottom(cards.nth(i).locator('.fc-price-note')), `card ${i}`).toBeLessThanOrEqual(1000);
  }
  await expect(page.locator('.fp-pr-applies-h')).toHaveText('Applies to every price');
  await expect(page.locator('.fp-pr-applies .fc-deliv li')).toHaveCount(4);
  for (const id of ['founding', 'offers', 'compare', 'start', 'moves', 'quote', 'pilot', 'payment', 'faq']) {
    await expect(page.locator(`#${id}`), id).toHaveCount(1);
  }
});
