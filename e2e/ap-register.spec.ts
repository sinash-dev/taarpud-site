import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const BASE = process.env.E2E_BASE ?? '/ai-risk-observatory/';

test.beforeEach(async ({ page }) => {
  await page.route(/gc\.zgo\.at|goatcounter\.com/, (r) => r.abort());
});

const inView = async (page: Page, sel: string) => page.locator(sel).first().evaluate((el) => { const r = el.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; });

test.describe('register: several names, one export (R-03, R-04)', () => {
  test('three names and an export take two clicks, and the report lists them as not yet assessed', async ({ page }) => {
    await page.goto(BASE + 'register/');
    await page.locator('#reg-names').fill('Fictional CV sorter\nFictional help chatbot\n\nFictional spam filter');
    await page.getByRole('button', { name: 'Add to the list' }).click();
    await expect(page.locator('.reg-row')).toHaveCount(3);
    await expect(page.locator('#reg-add-msg')).toContainText('Added 3 systems');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Export a report for my manager' }).click()]);
    const md = readFileSync((await dl.path())!, 'utf8');
    expect(md).toContain('Not yet assessed: 3.');
    expect(md).toContain('| Fictional CV sorter |');
  });

  test('header facts count the systems; the one primary button is the export', async ({ page }) => {
    await page.goto(BASE + 'register/');
    await page.locator('#reg-names').fill('One\nTwo');
    await page.getByRole('button', { name: 'Add to the list' }).click();
    const facts = page.getByRole('term').first();
    await expect(facts).toBeVisible();
    await expect(page.locator('.ui-facts')).toContainText('2 not yet assessed');
    await expect(page.locator('main .btn-primary:visible')).toHaveCount(1);
  });
});

test.describe('register: open system beside the list (R-05) at 1366 px', () => {
  test.use({ viewport: { width: 1366, height: 768 } });
  test('opening a row focuses its heading, the list stays beside it, the advert comes after', async ({ page }) => {
    await page.goto(BASE + 'register/');
    await page.locator('#reg-names').fill('Fictional help chatbot\nFictional spam filter');
    await page.getByRole('button', { name: 'Add to the list' }).click();
    await page.locator('.reg-open').first().click();
    await expect(page.locator('.reg-ed-title')).toBeFocused();
    expect(await inView(page, '.reg-ed-title')).toBe(true);
    const list = await page.locator('.reg-left').boundingBox();
    const editor = await page.locator('#reg-editor').boundingBox();
    expect(editor!.x).toBeGreaterThan(list!.x + list!.width - 1);
    // the advert is below both, not between the list and the open system
    const cta = await page.getByRole('complementary', { name: 'Turn this register into a trust page' }).boundingBox();
    expect(cta!.y).toBeGreaterThan(editor!.y + editor!.height - 1);
  });
});

test.describe('register: open system as an own step at 390 px', () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test('the list is replaced by the system, "Back to the list" returns focus to the row', async ({ page }) => {
    await page.goto(BASE + 'register/');
    await page.locator('#reg-names').fill('Fictional help chatbot');
    await page.getByRole('button', { name: 'Add to the list' }).click();
    await page.locator('.reg-open').first().click();
    await expect(page.locator('.reg-ed-title')).toBeFocused();
    await expect(page.locator('.reg-left')).toBeHidden();
    await page.getByRole('button', { name: 'Back to the list' }).click();
    await expect(page.locator('.reg-open').first()).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  });
});

test.describe('register: one question per screen (R-02)', () => {
  test.use({ viewport: { width: 1366, height: 768 } });
  test('Next moves focus to the new question, the answers stay, "Show all questions" keeps the long form', async ({ page }) => {
    await page.goto(BASE + 'register/');
    await page.locator('#reg-names').fill('Fictional CV sorter');
    await page.getByRole('button', { name: 'Add to the list' }).click();
    await page.getByRole('button', { name: 'Answer the questions' }).click();
    await page.getByRole('tab', { name: '2. Questions' }).click();
    await expect(page.locator('.q-count')).toHaveText('Question 1 of up to 10');
    await expect(page.locator('.wiz-step')).toHaveCount(1);
    await page.getByRole('button', { name: 'Next' }).click();
    await expect(page.locator('.wiz-q')).toBeFocused();
    await expect(page.locator('.q-count')).toHaveText('Question 2 of up to 10');
    expect(await inView(page, '.q-nav .btn-primary')).toBe(true);
    await page.getByRole('button', { name: 'Back' }).click();
    await expect(page.locator('.q-count')).toHaveText('Question 1 of up to 10');
    // the long form is still there, with its own wording and the same answers
    await page.getByRole('button', { name: 'Show all questions' }).click();
    await expect(page.locator('fieldset', { hasText: 'practices the EU AI Act bans' })).toBeVisible();
    await expect(page.getByLabel('I have checked the pre-selected answers')).toBeVisible();
  });

  test('walking through every question with the keyboard assesses the system', async ({ page }) => {
    await page.goto(BASE + 'register/');
    await page.locator('#reg-names').fill('Fictional help chatbot');
    await page.getByRole('button', { name: 'Add to the list' }).click();
    await page.getByRole('button', { name: 'Answer the questions' }).click();
    await page.getByRole('tab', { name: '2. Questions' }).click();
    for (let i = 0; i < 9; i++) {
      const go = page.locator('.q-nav .btn-primary');
      await go.focus();
      await page.keyboard.press('Enter');
      // the next question slides in after the old one has left; wait for it before pressing again
      if (i < 8) {
        await expect(page.locator('.q-count')).toHaveText(`Question ${i + 2} of up to 10`);
        await expect(page.locator('.wiz-q')).toBeFocused();
      }
    }
    await expect(page.locator('.reg-editor')).toContainText('EU AI Act: Minimal risk');
    await expect(page.getByRole('heading', { name: 'Actions', level: 3 })).toBeFocused();
  });

  test('a question that needs an answer keeps Next disabled until one is chosen', async ({ page }) => {
    await page.goto(BASE + 'register/');
    await page.locator('#reg-names').fill('Fictional CV sorter');
    await page.getByRole('button', { name: 'Add to the list' }).click();
    await page.getByRole('button', { name: 'Answer the questions' }).click();
    await page.getByRole('tab', { name: '2. Questions' }).click();
    for (let i = 0; i < 4; i++) {
      await page.locator('.q-nav .btn-primary').click();
      await expect(page.locator('.q-count')).toHaveText(`Question ${i + 2} of up to 10`);
      await expect(page.locator('.wiz-q')).toBeFocused();
    }
    await page.getByLabel(/Employment and management of workers/).check();
    await page.locator('.q-nav .btn-primary').click();
    await expect(page.locator('.q-count')).toHaveText('Question 6 of up to 10');
    await expect(page.locator('.q-nav .btn-primary')).toBeDisabled();
    await expect(page.locator('.wiz-hint')).toContainText('Please choose an answer to continue.');
    await page.getByLabel('No', { exact: true }).check();
    await expect(page.locator('.q-nav .btn-primary')).toBeEnabled();
  });
});

for (const [w, h] of [[1366, 768], [390, 844]] as const) {
  test.describe(`classify: compact header and verdict band at ${w}x${h} (R-06, R-07)`, () => {
    test.use({ viewport: { width: w, height: h } });
    test('the count says "of up to 10", Next is on screen from question 2, the lead stays in the page', async ({ page }) => {
      await page.goto(BASE + 'classify/');
      await expect(page.locator('.q-count')).toHaveText('Question 1 of up to 10');
      await page.getByLabel('EU or EEA').check();
      await page.getByRole('button', { name: 'Next' }).click();
      await expect(page.locator('.q-count')).toHaveText('Question 2 of up to 10');
      expect(await inView(page, '.q-nav .btn-primary')).toBe(true);
      // the lead is folded into a closed note, not removed
      await expect(page.locator('.q-about')).toContainText('Answer a few questions about one AI system.');
      await expect(page.locator('.classify-note')).toContainText('not legal advice');
      // the "Not sure" help line sits under the product question
      await page.getByRole('button', { name: 'Next' }).click();
      await page.getByRole('button', { name: 'Next' }).click();
      await expect(page.locator('.q-help')).toContainText('Not sure');
    });

    test('verdict band comes first with the existing words, the date and "Indicative, not legal advice."', async ({ page }) => {
      const answers = { where: ['eu'], role: 'deployer', banned: [], product: 'no', area: 'employment', narrow: 'no', gpai: 'no', interact: [], personal: 'yes', automated: 'no', agent: 'no' };
      const a = Buffer.from(JSON.stringify(answers)).toString('base64').replace(/=+$/, '');
      await page.goto(BASE + `classify/?a=${a}&r=1`);
      const band = page.locator('.q-band');
      await expect(band).toContainText('High-risk from 2 December 2027');
      await expect(band).toContainText('Indicative, not legal advice.');
      expect(await inView(page, '.q-verdict')).toBe(true);
      // V-03: the strip (sentence first) now sits between the verdict and the reasons, so the second reasons column starts below the first screen; the sentence must be on it
      expect(await inView(page, '.vs-sentence')).toBe(true);
      // the first action is on the first screen at 1366x768 (the strip uses the right third of the band)
      if (w === 1366) expect(await inView(page, '.q-actions .btn-primary')).toBe(true);
      // one primary button; the other actions are in "More"
      await expect(page.locator('.q-actions .btn-primary')).toHaveText('Add to my register');
      await page.getByRole('button', { name: 'More', exact: true }).click();
      for (const name of ['Change answers', 'Copy as Markdown', 'Copy link', 'Print result', 'Start again']) await expect(page.getByRole('button', { name })).toBeVisible();
    });
  });
}
