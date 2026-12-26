/**
 * The guide as a reference work. What must hold: everything written in the text is on the page as what it is (a heading, a
 * table, a box to tick), a reader always sees where they are, and it works by keyboard, on a phone, on paper and without
 * scripts, without costing the other pages anything.
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const TEXT = readFileSync(new URL('../src/content/copy/en/guide-body.md', import.meta.url), 'utf8').split(/\r?\n/);
const count = (re: RegExp) => TEXT.filter((l) => re.test(l)).length;
/** runs of lines that match, as the text has them */
const runs = (re: RegExp) => TEXT.filter((l, i) => re.test(l) && !re.test(TEXT[i - 1] ?? '')).length;
/** what a copy button has to put on the clipboard: the quote without its signs and marks */
const quotes = (() => {
  const out: string[] = [];
  TEXT.forEach((l, i) => {
    if (!l.startsWith('>')) return;
    if (!TEXT[i - 1]?.startsWith('>')) out.push('');
    out[out.length - 1] += `${l.replace(/^> ?/, '').trim()}\n`;
  });
  return out.map((q) => q.trim().replace(/\n\n+/g, '\n\n'));
})();

const SIZES = [[1440, 900], [768, 1024], [375, 812], [320, 640]] as const;
const open = async (page: Page, hash = '') => {
  await page.goto(`guide/${hash}`);
  await expect(page.locator('.guide-toc[data-live]')).toBeVisible();
};
const current = (page: Page) => page.locator('.guide-toc a[aria-current="location"]');
const ids = (page: Page) => page.locator('.guide-body :is(h2, h3)').evaluateAll((hs) => hs.map((h) => h.id));

test('every heading, table, list, box to tick and template of the text is on the page', async ({ page }) => {
  await open(page);
  const body = page.locator('.guide-body');
  await expect(body.locator('h2')).toHaveCount(count(/^## /));
  await expect(body.locator('h3')).toHaveCount(count(/^### /));
  await expect(body.locator('table')).toHaveCount(runs(/^\|/));
  await expect(body.locator('table tr')).toHaveCount(count(/^\|/) - count(/^\|[-| :]+\|$/));
  await expect(body.locator('input[type="checkbox"]')).toHaveCount(count(/^- \[ \] /));
  await expect(body.locator('ul:not(.g-check) > li')).toHaveCount(count(/^- (?!\[ \])/));
  await expect(body.locator('ol > li')).toHaveCount(count(/^\d+\. /));
  await expect(body.locator('blockquote')).toHaveCount(quotes.length);
  await expect(body.locator('dt')).toHaveCount(TEXT.filter((l, i) => /^\*\*[^*]+\*\*$/.test(l) && /^[^#>|*-]/.test(TEXT[i + 1] ?? '')).length);
  await expect(page.locator('.guide-toc .g-list a')).toHaveCount(count(/^###? /));
  await expect(page.locator('.g-row a')).toHaveCount(count(/^## /));
  await expect(body.getByRole('link', { name: 'Screen your inventory' }).first()).toHaveAttribute('href', '/taarpud-site/scan/');
  await expect(body.getByRole('link', { name: 'Shadow AI' })).toHaveAttribute('href', '/taarpud-site/shadow-ai/');
});

test('no Markdown mark is visible, no heading is written twice, and no year is named', async ({ page }) => {
  await open(page);
  const text = await page.locator('main').innerText();
  for (const mark of [/\*\*/, /\]\(/, /\|/, /- \[ \]/, /^\s*#{2,} /m, /^> /m, /(^|\s)\*\S/]) expect(text).not.toMatch(mark);
  // the duties are a standing matter: the text names no date of a law
  expect(text).not.toMatch(/\b20[2-9]\d\b/);
  const headings = await page.locator('h1, h2, h3').allInnerTexts();
  expect(new Set(headings).size).toBe(headings.length);
  const all = await page.locator('[id]').evaluateAll((es) => es.map((e) => e.id));
  expect(new Set(all).size).toBe(all.length);
});

test('each copy button puts its own text on the clipboard', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await open(page);
  const buttons = page.locator('.guide-body figure .copy-btn');
  await expect(buttons).toHaveCount(quotes.length);
  for (const [i, want] of quotes.entries()) {
    await buttons.nth(i).click();
    const got = await page.evaluate(() => navigator.clipboard.readText());
    expect(got.replace(/\r/g, ''), `quote ${i + 1}`).toBe(want);
    await expect(buttons.nth(i)).toHaveText('Copied');
  }
});

for (const [width, height] of [[1440, 900], [375, 812]] as const) {
  test(`${width} wide: while scrolling, the section being read is the one marked`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await open(page);
    // on a phone the parts are folded until opened
    const folded = page.locator('.g-part button[aria-expanded="false"]');
    while (await folded.count()) await folded.first().click();
    for (const id of await ids(page)) {
      // where a jump to the section leaves it
      await page.evaluate((id) => document.getElementById(id)!.scrollIntoView({ behavior: 'instant' }), id);
      await expect(current(page), id).toHaveAttribute('href', `#${id}`);
      // only the part being read shows its sections
      expect(await page.locator('.guide-toc li[data-here]').count(), id).toBe(1);
    }
  });

  test(`${width} wide: axe is clean, the contents list open`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await open(page);
    if (width < 960) await page.locator('.guide-toc summary').click();
    const found = (await new AxeBuilder({ page }).analyze()).violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(', ')}`);
    expect(found).toEqual([]);
  });
}

test('by keyboard: the contents list, a section link, the link to copy and a box to tick', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await open(page);
  const part = page.locator('.g-list > li > a').nth(2);
  await part.focus();
  await page.keyboard.press('Enter');
  const id = (await part.getAttribute('href'))!.slice(1);
  await expect(page).toHaveURL(new RegExp(`#${id}$`));
  await expect(page.locator(`#${id}`)).toBeInViewport();
  await expect(current(page)).toHaveAttribute('href', `#${id}`);
  const anchor = page.getByRole('link', { name: /^Copy link to Responsibility matrix$/ });
  await anchor.focus();
  await expect(anchor).toHaveCSS('opacity', '1');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status').filter({ hasText: 'Link copied' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/\/guide\/#responsibility-matrix$/);
  const box = page.locator('.guide-body input[type="checkbox"]').first();
  await box.focus();
  await page.keyboard.press('Space');
  await expect(box).toBeChecked();
});

test('on a phone the contents are a bar that opens, closes on a choice and on Escape', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await open(page);
  const bar = page.locator('.guide-toc summary');
  const list = page.locator('.g-list');
  await expect(list).toBeHidden();
  await bar.focus();
  await page.keyboard.press('Enter');
  await expect(list).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(list).toBeHidden();
  await expect(bar).toBeFocused();
  await bar.click();
  await list.getByRole('link', { name: 'Part 4. Screen' }).click();
  await expect(list).toBeHidden();
  await expect(page.locator('#part-4-screen')).toBeInViewport();
  await expect(bar).toContainText('Part 4. Screen');
  await expect(bar).toBeInViewport();
});

test('an address with a section opens there', async ({ page }) => {
  await open(page, '#part-8-act-on-potentially-prohibited-and-high-risk-uses');
  await expect(page.locator('#part-8-act-on-potentially-prohibited-and-high-risk-uses')).toBeInViewport();
  await expect(current(page)).toHaveText('Part 8. Act on potentially prohibited and high-risk uses');
});

for (const [width, height] of SIZES) {
  test(`${width} wide: nothing scrolls sideways and no text is under 12px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await open(page);
    const wrong = await page.evaluate(() => {
      const out: string[] = [];
      if (document.documentElement.scrollWidth > innerWidth) out.push(`page is ${document.documentElement.scrollWidth} wide`);
      for (const e of document.querySelectorAll<HTMLElement>('body *')) {
        if (!e.checkVisibility() || e.closest('.sr-only, thead, .skip')) continue;
        const name = `${e.tagName}.${e.getAttribute('class')} ${(e.textContent ?? '').trim().slice(0, 30)}`;
        if ([...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim()) && parseFloat(getComputedStyle(e).fontSize) < 12) out.push(`small: ${name}`);
        if (e.closest('.guide-body') && e.getBoundingClientRect().right > innerWidth + 0.5) out.push(`wider than the screen: ${name}`);
      }
      return out.slice(0, 8);
    });
    expect(wrong).toEqual([]);
  });
}

test('the reading column holds about 68 characters to a line', async ({ page }) => {
  await open(page);
  const perLine = await page.locator('.guide-body .g-sec > p').evaluateAll((ps) => {
    const long = ps.filter((p) => p.textContent!.length > 300);
    return long.reduce((n, p) => n + p.textContent!.length / Math.round(p.getBoundingClientRect().height / parseFloat(getComputedStyle(p).lineHeight)), 0) / long.length;
  });
  expect(perLine).toBeGreaterThan(58);
  expect(perLine).toBeLessThan(75);
});

test('on paper: the whole text without the controls, and the checklist on one page of its own', async ({ page }) => {
  // the printable width of A4 with 14 mm margins
  await page.setViewportSize({ width: 688, height: 1017 });
  await open(page);
  await page.emulateMedia({ media: 'print' });
  for (const gone of ['.bp-nav', '.bp-contact', '.guide-toc', '.copy-btn', '.g-blocks']) await expect(page.locator(gone).first(), gone).toBeHidden();
  await expect(page.locator('.guide-body h2')).toHaveCount(count(/^## /));
  const sheet = page.locator('.g-sheet');
  await expect(sheet).toHaveCSS('break-before', 'page');
  expect((await sheet.boundingBox())!.height).toBeLessThan(1017);
  await expect(sheet.locator('input[type="checkbox"]').first()).toBeVisible();
  // tables stay tables on paper
  await expect(page.locator('.g-stack').first()).toHaveCSS('display', 'table');
});

test('the text of the guide is loaded by the guide alone', async ({ page }) => {
  const scripts: Promise<string>[] = [];
  page.on('response', (r) => { if (r.url().endsWith('.js')) scripts.push(r.text()); });
  const loaded = async () => (await Promise.all(scripts)).some((s) => s.includes('Halvern Pumps screens its inventory'));
  await page.goto('legal/');
  await page.waitForLoadState('networkidle');
  expect(await loaded()).toBe(false);
  // and a click inside the site brings it
  await page.locator('.bp-contact').getByRole('link', { name: 'Read the AI register guide' }).click();
  await expect(page.locator('.guide-toc[data-live]')).toBeVisible();
  await expect(page.locator('.guide-body h2')).toHaveCount(count(/^## /));
  expect(await loaded()).toBe(true);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('the text is there, styled, with every section in the contents list', async ({ page }) => {
    await page.goto('guide/');
    await expect(page.locator('.g-lead')).toBeVisible();
    await expect(page.locator('.guide-body h2')).toHaveCount(count(/^## /));
    await expect(page.locator('.guide-toc').getByRole('link', { name: 'The checklist on one page' })).toBeVisible();
    await expect(page.locator('.g-h h2').first()).toHaveCSS('scroll-margin-top', '56px');
  });
});
