import { expectDraftLabel } from './drafts';
import { expect, test, type Page } from '@playwright/test';

const BASE = process.env.E2E_BASE ?? '/ai-risk-observatory/';

test.beforeEach(async ({ page }) => {
  await page.route((u) => u.hostname === 'gc.zgo.at' || u.hostname.endsWith('goatcounter.com'), (r) => r.abort());
});

const CV = { where: ['eu'], role: 'deployer', banned: [], product: 'no', area: 'employment', narrow: 'no', gpai: 'no', interact: [], personal: 'yes', automated: 'no', agent: 'no' };
const QUESTIONS = ['where', 'role', 'banned', 'product', 'area', 'service', 'narrow', 'gpai', 'interact', 'personal', 'automated', 'agent'];

/** A saved register: three CV tools, one not yet assessed. Written before the page loads. */
async function seed(page: Page, names: string[], unassessed = 'Fictional new tool') {
  const one = (name: string, assessed: boolean) => ({ id: `id-${name.replace(/\W/g, '')}`, name, owner: '', purpose: '', vendor: '', status: 'live', answers: CV, assessed, touched: assessed ? QUESTIONS : [], done: {}, notes: '', created: '2026-12-01', updated: '2026-12-01', nextReview: '' });
  const data = { org: 'Fictional Org', systems: [...names.map((n) => one(n, true)), one(unassessed, false)] };
  await page.addInitScript((d) => { try { if (!localStorage.getItem('are-register-v1')) localStorage.setItem('are-register-v1', JSON.stringify(d)); } catch { /* ignore */ } }, data);
}

test.describe('classify: verdict strip (V-03)', () => {
  const a = Buffer.from(JSON.stringify(CV)).toString('base64').replace(/=+$/, '');
  test('sentence first, counts equal the list below, caption and labels visible, pips not focusable', async ({ page }) => {
    await page.goto(BASE + `classify/?a=${a}&r=1`);
    const strip = page.locator('.q-band .vs');
    await expect(strip).toBeVisible();
    // the sentence is the first thing in the strip
    expect(await strip.evaluate((el) => (el.firstElementChild as HTMLElement).className)).toBe('vs-sentence');
    const sentence = (await strip.locator('.vs-sentence').textContent()) ?? '';
    const m = sentence.match(/(\d+) obligations? in (\d+) laws?: (\d+) in effect, (\d+) upcoming\./);
    expect(m, sentence).not.toBeNull();
    // the same numbers as the list's own group summaries
    const list = page.locator('section.graph-obl details.graph-grp summary');
    await expect(list.first()).toBeVisible();
    const rows = await list.allTextContents();
    const nums = rows.map((t) => t.match(/(\d+) obligations?: (\d+) in effect, (\d+) upcoming/)!.slice(1).map(Number));
    expect(nums.length).toBe(Number(m![2]));
    expect(nums.reduce((s, r) => s + r[0], 0)).toBe(Number(m![1]));
    expect(nums.reduce((s, r) => s + r[1], 0)).toBe(Number(m![3]));
    expect(nums.reduce((s, r) => s + r[2], 0)).toBe(Number(m![4]));
    // one pip per entry, in each law's row
    const pips = await strip.locator('.vs-law').evaluateAll((els) => els.map((e) => e.querySelectorAll('.pip').length));
    expect(pips).toEqual(nums.map((r) => r[0]));
    // labels and caption
    await expect(strip).toContainText('One pip is one entry in the Obligation Graph');
    await expectDraftLabel(strip.locator('.pill.draft').first());
    await expect(page.locator('.q-band')).toContainText('Indicative, not legal advice.');
    await expect(strip.locator('.vs-chip').first()).toContainText('2 December 2027');
    await expect(strip.locator('.vs-chips')).toContainText('Role: Deployer');
    // pips are not focusable and not announced
    expect(await strip.locator('.pips').first().getAttribute('aria-hidden')).toBe('true');
    expect(await strip.evaluate((el) => el.querySelectorAll('a, button, [tabindex]:not([tabindex="-1"])').length)).toBe(0);
    // the full list stays
    await expect(page.locator('section.graph-obl')).toContainText('Obligations and dates (from the Obligation Graph)');
  });

  test('hatched and solid pips differ by more than colour (greyscale, forced colours)', async ({ page }) => {
    await page.goto(BASE + `classify/?a=${a}&r=1`);
    await expect(page.locator('.vs .pip--hatch').first()).toBeVisible();
    await expect(page.locator('.vs .pip--solid').first()).toBeVisible();
    await expect(page.locator('.vs .pip--hatch .pip-hatch').first()).toHaveCount(1);
    await page.emulateMedia({ forcedColors: 'active' });
    const fills = await page.evaluate(() => {
      const s = getComputedStyle(document.querySelector('.vs .pip--solid .pip-box')!).fill;
      const o = getComputedStyle(document.querySelector('.vs .pip--hatch .pip-box')!).fill;
      return { solid: s, hatch: o };
    });
    expect(fills.solid).not.toBe(fills.hatch);
  });
});

test.describe('register: coming up and action pips (V-05)', () => {
  test('every date and the days away are text; three systems share one entry; the table shows "0 of N" with N pips', async ({ page }) => {
    await seed(page, ['Fictional CV sorter A', 'Fictional CV sorter B', 'Fictional CV sorter C']);
    await page.goto(BASE + 'register/');
    const card = page.locator('.reg-dl');
    await expect(card.locator('.cu-today')).toContainText('Today,');
    const item = card.locator('.rail-li').filter({ hasText: '2 December 2027' });
    await expect(item).toHaveCount(1);
    await expect(item.locator('.cu-away')).toHaveText(/^in \d+ days$/);
    await expect(item.locator('.cu-e')).toHaveCount(3);
    // no hover target, no focusable mark: the old chart is gone
    await expect(card.locator('svg')).toHaveCount(0);
    const rows = page.locator('.reg-row');
    const first = rows.filter({ hasText: 'Fictional CV sorter A' });
    const text = (await first.locator('.rp-text').textContent()) ?? '';
    const n = Number(text.match(/^0 of (\d+)$/)![1]);
    expect(n).toBeGreaterThan(2);
    await expect(first.locator('.rp .pip')).toHaveCount(n);
    await expect(first.locator('.rp .pip--solid')).toHaveCount(0);
    expect(await first.locator('.rp .pips').getAttribute('aria-hidden')).toBe('true');
  });

  test('at 360 px every date is readable and nothing scrolls sideways', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await seed(page, ['Fictional CV sorter A', 'Fictional CV sorter B']);
    await page.goto(BASE + 'register/');
    await expect(page.locator('.reg-dl .rail-date').first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
});

test.describe('register: one printed page (V-06)', () => {
  test('the sheet shows the header, not yet assessed first, the bar legend with counts and the next dates', async ({ page }) => {
    await seed(page, ['Fictional CV sorter A', 'Fictional CV sorter B']);
    await page.goto(BASE + 'register/');
    await expect(page.locator('.reg-sheet')).toBeHidden();
    await page.emulateMedia({ media: 'print' });
    const sheet = page.locator('.reg-sheet');
    await expect(sheet).toBeVisible();
    await expect(sheet.locator('.rs-banner')).toHaveText('Indicative self-assessment for internal use; not legal advice');
    const names = await sheet.locator('.rs-table tbody th').allTextContents();
    expect(names[0]).toBe('Fictional new tool');
    await expect(sheet.locator('.rs-legend')).toContainText('Not yet assessed 1');
    await expect(sheet.locator('.rs-legend')).toContainText('High-risk 2');
    await expect(sheet.locator('.rs-dates')).toContainText('2 December 2027');
    await expect(sheet).toContainText('Actions done 0 of');
  });
});
