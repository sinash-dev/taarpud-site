/**
 * Screenshots for the graph-and-funnel PR. Runs only when SHOTS is set (see playwright.config.ts):
 *   SHOTS=1 npx playwright test e2e/_shot-funnel.spec.ts --project=desktop
 * Files go to docs/screenshots/graph-funnel/ (PNG; JPEG when a PNG would be over 400 KB).
 */
import { test, type Page } from '@playwright/test';
import { mkdirSync, statSync, unlinkSync } from 'node:fs';

const BASE = '/ai-risk-observatory/';
const OUT = process.env.SHOT_DIR ?? 'docs/screenshots/graph-funnel';
const LIMIT = 400 * 1024;

const a = Buffer.from(JSON.stringify({ where: ['eu'], role: 'deployer', banned: [], product: 'no', area: 'employment', narrow: 'no', gpai: 'no', interact: [], personal: 'yes', automated: 'no', agent: 'no' })).toString('base64').replace(/=+$/, '');

async function shoot(page: Page, name: string, opts: { full?: boolean; clip?: { x: number; y: number; width: number; height: number } } = {}) {
  mkdirSync(OUT, { recursive: true });
  const base = { fullPage: !!opts.full, clip: opts.clip };
  const png = `${OUT}/${name}.png`;
  await page.screenshot({ path: png, ...base });
  if (statSync(png).size > LIMIT) {
    unlinkSync(png);
    await page.screenshot({ path: `${OUT}/${name}.jpg`, type: 'jpeg', quality: 72, ...base });
  }
}

async function settle(page: Page) { await page.waitForTimeout(1500); }

test.describe('graph-funnel screenshots', () => {
  test.skip(!process.env.SHOTS, 'set SHOTS=1');
  test.use({ viewport: { width: 1366, height: 860 } });

  test('home ticker', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop');
    await page.goto(BASE); await settle(page);
    await page.getByRole('region', { name: 'Upcoming deadlines' }).scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    await shoot(page, 'home-ticker');
  });

  test('guide summary card', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop');
    await page.goto(BASE + 'rules/eu/'); await settle(page);
    await page.locator('.ui-facts').first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    await shoot(page, 'rules-eu-summary-card');
  });

  test('crosswalk', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop');
    await page.goto(BASE + 'crosswalk/'); await settle(page);
    await shoot(page, 'crosswalk');
  });

  for (const scheme of ['light', 'dark'] as const) {
    test(`classify result with the graph section (${scheme})`, async ({ page }, info) => {
      test.skip(info.project.name !== 'desktop');
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(`${BASE}classify/?a=${a}&r=1`); await settle(page);
      const s = page.locator('section.graph-obl');
      await s.locator('details.graph-grp summary').first().click();
      await s.scrollIntoViewIfNeeded();
      await page.waitForTimeout(500);
      await shoot(page, `classify-graph-${scheme}`);
    });

    test(`what changed (${scheme})`, async ({ page }, info) => {
      test.skip(info.project.name !== 'desktop');
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(BASE + 'changes/'); await settle(page);
      await shoot(page, `changes-${scheme}`);
    });
  }

  for (const [name, path] of [['services-assessment', 'services/assessment/'], ['pricing', 'pricing/'], ['trust-kit', 'trust-kit/'], ['about', 'about/']] as const) {
    test(name, async ({ page }, info) => {
      test.skip(info.project.name !== 'desktop');
      await page.goto(BASE + path); await settle(page);
      await shoot(page, name, { full: true });
    });
  }

  test('pricing on a phone', async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(BASE + 'pricing/'); await settle(page);
    await shoot(page, 'pricing-mobile', { full: true });
  });
});
