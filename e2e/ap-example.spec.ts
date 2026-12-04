import { expect, test } from '@playwright/test';
import { LABS } from '../src/data/labs';
import { FRAMEWORKS } from '../src/data/frameworks';

const BASE = process.env.E2E_BASE ?? '/ai-risk-observatory/';

test('header: use as title, model type, In short and four classifications', async ({ page }) => {
  await page.goto(BASE + 'model/cv/');
  await expect(page.locator('h1')).toHaveText('CV screening');
  await expect(page.locator('.ui-ph')).toContainText('NLP Text Classifier');
  await expect(page.locator('.ui-ph .m-short')).toContainText('In short.');
  await expect(page.locator('.ui-ph dl.ui-facts .ui-fact')).toHaveCount(4);
  await expect(page.locator('.ui-ph dl.ui-facts')).toContainText('EU AI Act');
  // the full list stays in the page
  await expect(page.locator('#fw-rows .fw-row')).toHaveCount(4);
  await page.getByRole('button', { name: /Show all \d+ frameworks/ }).click();
  await expect(page.locator('#fw-rows .fw-row')).toHaveCount(FRAMEWORKS.length);
  await expect(page.locator('main, body').first()).not.toContainText('cV screening');
});

test('contents: at most ten items, a rail from 1200 px, a disclosure below', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto(BASE + 'model/cv/');
  await expect(page.locator('nav.toc li').first()).toBeAttached();
  const n = await page.locator('nav.toc li').count();
  expect(n).toBeGreaterThan(0);
  expect(n).toBeLessThanOrEqual(10);
  const rail = await page.locator('nav.toc').boundingBox();
  const stage = await page.locator('.m-try .figure').boundingBox();
  expect(rail!.width).toBeLessThan(260);
  expect(stage!.width).toBeGreaterThanOrEqual(380);
  const controls = await page.locator('.m-try .stack').first().boundingBox();
  expect(controls!.width).toBeGreaterThanOrEqual(380);
  await page.setViewportSize({ width: 1100, height: 900 });
  await expect(page.locator('nav.toc summary')).toBeVisible();
});

test('result line: same text in the live region, beside the controls at 1366', async ({ page }, info) => {
  test.skip(info.project.name === 'mobile', 'width is set explicitly');
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto(BASE + 'model/cv/');
  const line = page.getByTestId('result-line');
  await expect(line).toContainText('No problems switched on.');
  await page.locator('.toggle.problem').first().click();
  const live = page.locator('#simulation .sr-only[role="status"]');
  // the live region ends with the result text, after the sentence about what was switched
  const lineText = (await line.innerText()).replace(/\s+/g, ' ').trim();
  await expect(live).toContainText('Problem “');
  expect(((await live.textContent()) ?? '').endsWith(lineText)).toBe(true);
  await page.locator('.toggle.fix').last().scrollIntoViewIfNeeded();
  const box = await line.boundingBox();
  expect(box!.y).toBeGreaterThanOrEqual(0);
  expect(box!.y + box!.height).toBeLessThanOrEqual(768);
  expect(box!.height).toBeLessThanOrEqual(768 * 0.2 + 1);
});

test('phone: after any toggle the changed figure is on screen without scrolling', async ({ page }, info) => {
  test.skip(info.project.name === 'mobile', 'width is set explicitly');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(BASE + 'model/cv/');
  const line = page.getByTestId('result-line');
  const onScreen = async () => {
    const b = (await line.boundingBox())!;
    expect(b.y).toBeGreaterThanOrEqual(0);
    expect(b.y + b.height).toBeLessThanOrEqual(844);
    expect(b.height).toBeLessThanOrEqual(844 * 0.2 + 1);
  };
  const problem = page.locator('.toggle.problem').first();
  await problem.scrollIntoViewIfNeeded();
  await problem.click();
  await onScreen();
  await expect(line).toContainText('1 problem on');
  await expect(line).toContainText('was');
  const fix = page.locator('.toggle.fix').last();
  await fix.scrollIntoViewIfNeeded();
  await fix.click();
  await onScreen();
  await expect(line).toContainText(/Trust \d+/);
});

test('rules: duties as entries with the article in the margin, every panel in the page', async ({ page }) => {
  await page.goto(BASE + 'model/credit/');
  const panels = page.locator('#rules [role="tabpanel"]');
  await expect(panels).toHaveCount(FRAMEWORKS.length);
  await expect(page.locator('#rules [role="tabpanel"]:not([hidden]) .ui-entry-ref').first()).toBeVisible();
  const second = page.getByRole('tab').nth(1);
  await second.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab').nth(2)).toHaveAttribute('aria-selected', 'true');
  // the text of a hidden panel is in the document
  expect(await page.locator('#rules').evaluate((el) => (el.textContent ?? '').includes('What it asks of you'))).toBe(true);
});

test('deep link keeps the setup and the result line shows it', async ({ page }) => {
  await page.goto(BASE + 'model/credit/?p=zip,drift&s=dropzip');
  await expect(page.getByTestId('result-line')).toContainText('2 problems on');
  await expect(page.locator('.toggle.fix', { hasText: 'Proxy test & remove proxies' })).toHaveAttribute('aria-pressed', 'true');
});

for (const w of [320, 360, 1366]) {
  test(`all examples: no sideways scroll at ${w} px`, async ({ page }, info) => {
    test.skip(info.project.name === 'mobile', 'width is set explicitly');
    test.setTimeout(240_000);
    await page.setViewportSize({ width: w, height: w > 600 ? 900 : 800 });
    const bad: string[] = [];
    for (const lab of LABS) {
      await page.goto(BASE + `model/${lab.id}/?p=${lab.stressors.map((x) => x.id).join(',')}&s=${lab.mitigations.map((x) => x.id).join(',')}`);
      await page.getByTestId('result-line').waitFor();
      await page.waitForTimeout(200);
      const o = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (o > 0) bad.push(`${lab.id}: ${o}px`);
    }
    expect(bad).toEqual([]);
  });
}
