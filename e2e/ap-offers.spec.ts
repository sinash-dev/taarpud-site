import { DRAFT_TEXT, SHOW_DRAFT_LABELS } from './drafts';
import { expect, test } from '@playwright/test';
import { BASE, gotoPage } from './companies/helpers';

// Package `offers`: assessment, trust kit and API pages (spec 3.4 maps, layout 4). Written, not run here: the lead runs the e2e suite.

const OFFERS = ['services/assessment/', 'trust-kit/', 'api/'];
const FRAME_IDS = ['summary', 'grid', 'obligations', 'customer', 'deadlines', 'flow', 'gaps', 'roadmap', 'assumptions'].map((x) => `frame-${x}`);

test.describe('sample report viewer (O-03)', () => {
  test('all nine frames are in the DOM, one shows, "Show all" shows every one', async ({ page }) => {
    await gotoPage(page, 'services/assessment/');
    for (const id of FRAME_IDS) await expect(page.locator(`section#${id}`)).toHaveCount(1);
    await expect(page.locator('section.ui-fv-frame:not([hidden])')).toHaveCount(1);
    await page.getByRole('button', { name: 'Show all' }).click();
    await expect(page.locator('section.ui-fv-frame:not([hidden])')).toHaveCount(9);
  });

  test('every frame carries the illustrative label, and the draft label where it holds graph data', async ({ page }) => {
    await gotoPage(page, 'services/assessment/');
    for (const id of FRAME_IDS) {
      const f = page.locator(`section#${id}`);
      await expect(f.locator('.fc-illustrative')).toHaveCount(1);
      if (id !== 'frame-assumptions') await expect(f.getByText(DRAFT_TEXT).first()).toHaveCount(SHOW_DRAFT_LABELS ? 1 : 0);
    }
  });

  test('a hash link opens its frame, and a part of "What you get" links to a frame', async ({ page }) => {
    await page.goto(`${BASE}services/assessment/#frame-gaps`);
    await expect(page.locator('section#frame-gaps')).toBeVisible();
    await expect(page.locator('section#frame-summary')).toBeHidden();
    await gotoPage(page, 'services/assessment/');
    const link = page.locator('#deliverables a[href="#frame-roadmap"]');
    await expect(link).toHaveCount(1);
    await link.click();
    await expect(page.locator('section#frame-roadmap')).toBeVisible();
  });

  test('print shows all nine frames', async ({ page }) => {
    await gotoPage(page, 'services/assessment/');
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('section.ui-fv-frame')).toHaveCount(9);
    for (const id of FRAME_IDS) await expect(page.locator(`section#${id}`)).toBeVisible();
  });

  test('trust kit: five outputs in the viewer, the AI-BOM file behind "Show the file" with its note outside', async ({ page }) => {
    await gotoPage(page, 'trust-kit/');
    await expect(page.locator('#samples section.ui-fv-frame')).toHaveCount(5);
    const file = page.locator('#sample-aibom details.ui-disc');
    await expect(file).toHaveCount(1);
    await expect(file.locator('pre')).toHaveCount(1);
    await expect(page.locator('#sample-aibom .fp-trustkit-conf', { hasText: 'Exact fields may differ' })).toHaveCount(1);
    await expect(file.locator('.fp-trustkit-conf')).toHaveCount(0); // the note stays outside the folded file
  });
});

test.describe('order and layering', () => {
  test('trust kit: plans come before the sample outputs, nine steps in three groups', async ({ page }) => {
    await gotoPage(page, 'trust-kit/');
    const top = (id: string) => page.locator(`section#${id}`).evaluate((e) => e.getBoundingClientRect().top + scrollY);
    expect(await top('plans')).toBeLessThan(await top('samples'));
    await expect(page.locator('li.fc-step')).toHaveCount(9);
    await expect(page.locator('.fc-stepgroup')).toHaveCount(3);
    await expect(page.locator('.fc-stepgroup h3')).toHaveText(['Set up', 'Answer', 'Stay current']);
  });

  test('api: the example calls come before the data model, and all four panels print', async ({ page }) => {
    await gotoPage(page, 'api/');
    const top = (id: string) => page.locator(`section#${id}`).evaluate((e) => e.getBoundingClientRect().top + scrollY);
    expect(await top('calls')).toBeLessThan(await top('data'));
    await expect(page.locator('[role="tabpanel"]')).toHaveCount(4);
    await page.emulateMedia({ media: 'print' });
    for (const p of await page.locator('[role="tabpanel"]').all()) await expect(p).toBeVisible();
  });

  test('assessment and API use one instrument table: same columns, one row per instrument', async ({ page }) => {
    const heads: string[][] = [];
    for (const path of ['services/assessment/', 'api/']) {
      await gotoPage(page, path);
      heads.push(await page.locator('section#coverage table.fc-itable thead th').allInnerTexts());
    }
    expect(heads[0]).toEqual(heads[1]);
    expect(heads[0].length).toBeGreaterThanOrEqual(5);
  });

  test('instrument rows stack at 360 px, each cell with its label', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await gotoPage(page, 'api/');
    await page.locator('section#coverage details.ui-disc > summary').click();
    const td = page.locator('section#coverage table.fc-itable tbody tr').first().locator('td').first();
    expect(await td.evaluate((e) => getComputedStyle(e).display)).toBe('grid');
    expect(await td.getAttribute('data-label')).toBeTruthy();
  });
});

test.describe('shared lines on the three offer pages', () => {
  for (const path of OFFERS) {
    test(`/${path}: the link to the answers common to all offers, and the line that applies to every price`, async ({ page }) => {
      await gotoPage(page, path);
      await expect(page.locator('.fc-faq-common a[href$="for-companies/#common-to-all-offers"]')).toHaveCount(1);
      await expect(page.locator('.fc-applies')).toHaveCount(1);
      await expect(page.locator('.fc-applies')).toContainText('Prices exclude VAT');
    });

    test(`/${path}: the not-legal-advice note comes before section 1 on a phone`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 800 });
      await gotoPage(page, path);
      const note = page.locator('.fc-note-nla');
      const first = page.locator('main .fc-section').first();
      const [a, b] = await Promise.all([note.evaluate((e) => e.getBoundingClientRect().top), first.evaluate((e) => e.getBoundingClientRect().top)]);
      expect(a).toBeLessThan(b);
    });

    test(`/${path}: no sideways scroll from 320 to 1920 px`, async ({ page }) => {
      for (const w of [320, 360, 768, 860, 1024, 1199, 1280, 1920]) {
        await page.setViewportSize({ width: w, height: 800 });
        await gotoPage(page, path);
        const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(over, `${path} at ${w}px`).toBeLessThanOrEqual(0);
      }
    });
  }
});
