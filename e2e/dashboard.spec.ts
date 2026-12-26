/** The home page's compliance dashboard: its figures are the sample's, and everything works by mouse and by keyboard. */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { ROWS, figures, worklist } from '../src/components/dashboard/data';
import { emailOf } from '../src/components/dashboard/records';
import { countSample } from '../src/data/sample';

const F = figures(ROWS);
const FLAG = ROWS.find((r) => r.cls === 'prohibited')!;
/** an open point: its BPO is asked */
const ASK = ROWS.find((r) => r.name === 'Procurement chat')!;
const dash = (page: Page) => page.locator('.dash');
const rows = (page: Page) => page.locator('.dash-table tbody tr');
const kpi = (page: Page, key: string) => page.locator(`[data-kpi="${key}"] b`);
const dialog = (page: Page) => page.getByRole('dialog');
const open = async (page: Page) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('');
  await expect(page.locator('.dash-screen[data-live]')).toBeAttached();
};
const axe = async (page: Page) =>
  (await new AxeBuilder({ page }).include('.dash').analyze()).violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(', ')}`);
/** Tab to it: whatever cannot be reached by keyboard fails here */
const tabTo = async (page: Page, name: string) => {
  const target = page.getByRole('button', { name, exact: true }).or(page.getByRole('link', { name, exact: true }));
  for (let i = 0; i < 200; i++) {
    if (await target.evaluate((e) => e === document.activeElement)) return;
    await page.keyboard.press('Tab');
  }
  throw new Error(`not reachable by Tab: ${name}`);
};

test('every figure is the sample’s, and the blocks are its applications', async ({ page }) => {
  await open(page);
  const n = countSample();
  await expect(kpi(page, 'screened')).toHaveText(String(n.scanned));
  await expect(kpi(page, 'uses')).toHaveText(String(n.ai));
  await expect(kpi(page, 'undeclared')).toHaveText(String(F.undeclared));
  await expect(page.locator('.dash-kpis li')).toHaveCount(5);
  const flags = await page.locator('.dash-groups li[data-flag] b').allTextContents();
  expect(flags.map(Number).reduce((a, b) => a + b, 0)).toBe(n.flag);
  await expect(kpi(page, 'attested')).toHaveText(String(F.attested));
  await expect(kpi(page, 'register')).toHaveText(`${F.share}%`);
  await expect(page.locator('.dash-head')).toContainText(`${F.assessed} of ${F.screened} applications assessed`);
  await expect(dash(page)).toContainText('Sample data');
  await expect(dash(page)).toContainText('Built to be signed off: every classification comes with its rule, its source and its evidence, ready for your counsel.');
  await expect(page.locator('.dash-ground')).toHaveAttribute('data-blocks', String(n.scanned));
  const groups = (await page.locator('.dash-groups b').allTextContents()).map(Number);
  expect(groups.reduce((a, b) => a + b, 0)).toBe(n.scanned);
});

test('mouse: filter by class, by area and by origin, sort, and show the rest', async ({ page }) => {
  await open(page);
  await expect(rows(page)).toHaveCount(8);
  await expect(rows(page).first()).toHaveAttribute('data-app', FLAG.name);
  await page.locator('[data-group="transparency"] button').click();
  await expect(rows(page)).toHaveCount(ROWS.filter((r) => r.cls === 'transparency').length);
  await page.getByRole('button', { name: 'Clear filter' }).click();
  await page.getByRole('button', { name: 'Business area' }).click();
  await page.locator('[data-group="hr"] button').click();
  await expect(rows(page)).toHaveCount(ROWS.filter((r) => r.area === 'hr').length);
  await page.getByRole('button', { name: 'Clear filter' }).click();
  await page.getByRole('button', { name: `Show all ${F.attention} applications` }).click();
  await expect(rows(page)).toHaveCount(F.attention);
  await page.getByRole('button', { name: `All ${F.screened}` }).click();
  await expect(rows(page)).toHaveCount(F.screened);
  await page.getByLabel('Origin').selectOption('inhouse');
  await expect(rows(page)).toHaveCount(ROWS.filter((r) => r.origin === 'inhouse').length);
  await expect(page.locator('.dash-table [data-origin="vendor"]')).toHaveCount(0);
  await page.getByLabel('Sort by').selectOption('name');
  const want = worklist(ROWS, null, true, 'name', 'inhouse').map((r) => r.name);
  expect(await rows(page).evaluateAll((trs) => trs.map((t) => t.getAttribute('data-app')))).toEqual(want);
});

test('mouse: a row opens its detail, the BPO email is ready, and sending marks it requested', async ({ page }) => {
  await open(page);
  await rows(page).first().locator('td').first().click();
  await expect(dialog(page)).toHaveAccessibleName(FLAG.name);
  for (const part of ['Art. 5(1)(f)', 'meetivar.example/features', '21 Dec 2026', 'Verified against the source', 'Not declared in the inventory']) {
    await expect(dialog(page)).toContainText(part);
  }
  await dialog(page).getByRole('button', { name: 'Close' }).click();
  await page.getByRole('button', { name: ASK.name, exact: true }).click();
  await dialog(page).getByRole('button', { name: 'Contact BPO' }).click();
  const mail = emailOf(ASK);
  const row = page.locator(`.dash-table tbody tr[data-app="${ASK.name}"]`);
  await expect(dialog(page)).toContainText(mail.to);
  await expect(dialog(page)).toContainText(mail.subject);
  await expect(dialog(page).locator('.dash-mail-body')).toHaveText(mail.body);
  const send = dialog(page).getByRole('link', { name: 'Open in email program' });
  await expect(send).toHaveAttribute('href', mail.href);
  await expect(row.locator('.dash-att')).toHaveText('Open');
  await send.click();
  await expect(dialog(page).getByRole('status')).toHaveText('Status set to Requested.');
  await dialog(page).getByRole('button', { name: 'Close' }).click();
  await expect(row.locator('.dash-att')).toHaveText('Requested');
  await expect(page.getByRole('button', { name: `Send reminder: ${ASK.name}` })).toBeVisible();
});

test('mouse: adding to the register grows the bar, and the update file carries the new rows with their ids', async ({ page }) => {
  await open(page);
  const bar = page.getByRole('progressbar', { name: 'AI register completeness' });
  const width = () => bar.locator('i').evaluate((e) => e.getBoundingClientRect().width / e.parentElement!.getBoundingClientRect().width);
  await expect(bar).toHaveAttribute('aria-valuenow', String(F.registered));
  const before = await width();
  await page.getByRole('button', { name: `Add to AI register: ${FLAG.name}` }).click();
  await expect(bar).toHaveAttribute('aria-valuenow', String(F.registered + 1));
  await expect(kpi(page, 'register')).toHaveText(`${Math.round((100 * (F.registered + 1)) / F.uses)}%`);
  expect(await width()).toBeGreaterThan(before);
  await expect(page.getByRole('button', { name: `In register: ${FLAG.name}` })).toHaveAttribute('aria-disabled', 'true');
  // a second click must not count twice
  await page.getByRole('button', { name: `In register: ${FLAG.name}` }).click({ force: true });
  await expect(bar).toHaveAttribute('aria-valuenow', String(F.registered + 1));
  await page.getByRole('button', { name: 'Export for LeanIX, ServiceNow, Archer, Excel' }).click();
  // the real file: two columns, the inventory's identifier and the classification with its date
  await expect(dialog(page).locator('.dash-rows thead th')).toHaveText(['Application ID', 'Taarpud classification (candidate)']);
  await expect(dialog(page).locator('.dash-rows tbody tr')).toHaveCount(3);
  await expect(dialog(page).locator('.dash-rows tbody tr').first().locator('td')).toHaveText([FLAG.id, 'Prohibited candidate, subject to counsel (Taarpud, 2026-12-21)']);
  await expect(dialog(page)).toContainText('classification sheet (Excel) and the red flag memo (Word)');
  await expect(dialog(page)).toContainText(`and ${F.registered + 1 - 3} more rows`);
});

test('an attested use that is in the register needs no action', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: /^Show all/ }).click();
  await expect(page.getByRole('button', { name: `Needs action ${F.attention}` })).toBeVisible();
  await expect(page.locator('.dash-table .dash-att[data-att="attested"]')).toHaveCount(0);
  await expect(page.locator('.dash-kpis [data-kpi="undeclared"]')).toContainText(`of ${F.uses} not declared`);
  await expect(page.locator('.dash-kpis [data-kpi="undeclared"]')).toContainText(`${F.undeclaredInHouse} of them in-house`);
  await expect(dash(page)).toContainText('Every entry carries its class, its owner and its evidence.');
});

test('keyboard alone: filter, detail, email, request, register, and the way back', async ({ page }) => {
  await open(page);
  await page.locator('[data-group="prohibited"] button').focus();
  await page.keyboard.press('Enter');
  await expect(rows(page)).toHaveCount(1);
  await tabTo(page, FLAG.name);
  await page.keyboard.press('Enter');
  await expect(dialog(page).getByRole('heading', { name: FLAG.name })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog(page)).toHaveCount(0);
  await expect(page.getByRole('button', { name: FLAG.name, exact: true })).toBeFocused();
  await page.getByRole('button', { name: 'Clear filter' }).focus();
  await page.keyboard.press('Enter');
  await tabTo(page, `Contact BPO: ${ASK.name}`);
  await page.keyboard.press('Enter');
  await tabTo(page, 'Open in email program');
  await page.keyboard.press('Enter');
  await expect(dialog(page).getByRole('status')).toHaveText('Status set to Requested.');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: `Send reminder: ${ASK.name}` })).toBeFocused();
  await tabTo(page, `Add to AI register: ${FLAG.name}`);
  await page.keyboard.press('Space');
  await expect(page.getByRole('button', { name: `In register: ${FLAG.name}` })).toBeFocused();
  await expect(page.locator('.dash-screen > [role="status"]')).toContainText(`${FLAG.name} added to the AI register.`);
});

for (const [width, height] of [[1440, 900], [375, 812]] as const) {
  test(`${width}x${height}: axe is clean at the start, filtered, with a row, an email and the file open`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await open(page);
    expect(await axe(page), 'start').toEqual([]);
    await page.getByRole('button', { name: 'Business area' }).click();
    await page.locator('[data-group="sales"] button').click();
    expect(await axe(page), 'filtered').toEqual([]);
    await page.getByRole('button', { name: FLAG.name, exact: true }).click();
    expect(await axe(page), 'row open').toEqual([]);
    await dialog(page).getByRole('button', { name: 'Confirm the red flag' }).click();
    expect(await axe(page), 'confirmed').toEqual([]);
    await dialog(page).getByRole('button', { name: 'Close' }).click();
    await page.getByRole('button', { name: 'Clear filter' }).click();
    await page.getByRole('button', { name: `Contact BPO: ${ASK.name}` }).click();
    expect(await axe(page), 'email').toEqual([]);
    await dialog(page).getByRole('button', { name: 'Close' }).click();
    await page.getByRole('button', { name: `Add to AI register: ${FLAG.name}` }).click();
    expect(await axe(page), 'registered').toEqual([]);
    await page.getByRole('button', { name: /^Export for/ }).click();
    expect(await axe(page), 'file').toEqual([]);
  });
}

test('no sideways scrolling from 320 to 1440, and no text under 13px, in the list and in the dialog', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: `All ${F.screened}` }).click();
  const check = async (state: string) => {
    for (const width of [320, 360, 375, 600, 768, 999, 1000, 1100, 1280, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      const wrong = await page.evaluate(() => {
        const out: string[] = [];
        if (document.documentElement.scrollWidth > innerWidth) out.push(`page scrolls sideways by ${document.documentElement.scrollWidth - innerWidth}`);
        for (const box of document.querySelectorAll('.dash-screen, .dash-dialog')) {
          if (box.scrollWidth > box.clientWidth + 1) out.push(`${box.className} is ${box.scrollWidth - box.clientWidth} too wide`);
        }
        for (const e of document.querySelectorAll('.dash *')) {
          const text = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim());
          if (text && e.checkVisibility() && parseFloat(getComputedStyle(e).fontSize) < 13) out.push(`${e.tagName}.${e.getAttribute('class')} under 13px`);
        }
        return out;
      });
      expect(wrong, `${state} at ${width}`).toEqual([]);
    }
  };
  await check('list');
  await page.getByRole('button', { name: `Contact BPO: ${ASK.name}` }).click();
  await check('email');
  await dialog(page).getByRole('button', { name: 'Close' }).click();
  await page.getByRole('button', { name: /^Export for/ }).click();
  await check('file');
});

test('nothing leaves the page', async ({ page, baseURL }) => {
  const outside: string[] = [];
  const sent: string[] = [];
  let watching = false;
  page.on('request', (r) => {
    // mailto: hands the text to the visitor's own email program; nothing goes over the network
    if (r.url().startsWith('mailto:')) return;
    if (!r.url().startsWith(new URL(baseURL!).origin) && !r.url().startsWith('data:')) outside.push(r.url());
    if (watching) sent.push(`${r.method()} ${r.url()}`);
  });
  await open(page);
  await dash(page).scrollIntoViewIfNeeded();
  await page.waitForLoadState('networkidle');
  watching = true;
  await page.getByRole('button', { name: `Contact BPO: ${ASK.name}` }).click();
  await dialog(page).getByRole('link', { name: 'Open in email program' }).click();
  await dialog(page).getByRole('button', { name: 'Close' }).click();
  await page.getByRole('button', { name: `Add to AI register: ${FLAG.name}` }).click();
  await page.getByRole('button', { name: /^Export for/ }).click();
  await page.waitForTimeout(500);
  expect(outside).toEqual([]);
  // no data goes anywhere: whatever loads now is a file of the site
  expect(sent.filter((s) => !/^GET [^?]+\.(js|css|woff2?|png|svg)$/.test(s))).toEqual([]);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('the first view stands: figures, blocks and the worklist with its red flags, and no dead control', async ({ page }) => {
    await page.goto('');
    await expect(kpi(page, 'uses')).toHaveText(String(F.uses));
    await expect(page.locator('.dash-ground')).toHaveAttribute('data-blocks', String(F.screened));
    await expect(page.locator('.dash-ground > svg polygon').first()).toBeAttached();
    await expect(rows(page)).toHaveCount(8);
    await expect(rows(page).first()).toContainText(FLAG.name);
    await expect(rows(page).first()).toContainText('Potentially prohibited');
    await expect(dash(page).locator('button, select')).toHaveCount(0);
  });
});

test('1440x900: with the dashboard at the top, the figures and three rows of the worklist are on the screen', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  // where a jump to it leaves it: under the header
  await dash(page).evaluate((e) => e.scrollIntoView({ behavior: 'instant' }));
  await expect(page.locator('.dash-kpis')).toBeInViewport({ ratio: 1 });
  for (const i of [0, 1, 2]) await expect(rows(page).nth(i)).toBeInViewport({ ratio: 1 });
});

for (const [width, perRow] of [[375, 3], [320, 2]] as const) {
  test(`${width} wide: the block groups are there, ${perRow} in a row, no label on another, and can be chosen`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    await open(page);
    await expect(page.locator('.dash-ground > svg')).toBeVisible();
    const boxes = await page.locator('.dash-group').evaluateAll((all) => all.map((g) => {
      const parts = [...g.children].map((c) => c.getBoundingClientRect());
      return { top: Math.round(g.getBoundingClientRect().top), left: Math.min(...parts.map((r) => r.left)), right: Math.max(...parts.map((r) => r.right)),
        from: Math.min(...parts.map((r) => r.top)), to: Math.max(...parts.map((r) => r.bottom)) };
    }));
    expect(boxes.filter((b) => b.top === boxes[0].top)).toHaveLength(perRow);
    const hit = boxes.flatMap((a, i) => boxes.slice(i + 1).filter((b) => a.left < b.right - 1 && b.left < a.right - 1 && a.from < b.to - 1 && b.from < a.to - 1));
    expect(hit).toEqual([]);
    // the words stand under the blocks, not on them
    const covered = await page.evaluate(() => {
      const faces = [...document.querySelectorAll('.dash-ground > svg polygon')].map((p) => p.getBoundingClientRect());
      return [...document.querySelectorAll('.dash-group > *')].filter((e) => {
        const r = e.getBoundingClientRect();
        return faces.some((f) => f.left < r.right - 2 && r.left < f.right - 2 && f.top < r.bottom - 2 && r.top < f.bottom - 2);
      }).map((e) => e.textContent);
    });
    expect(covered).toEqual([]);
    // and each label is nearer to its own blocks than to the next row's
    const gaps = await page.evaluate((perRow) => {
      const faces = [...document.querySelectorAll('.dash-ground > svg polygon')].map((p) => p.getBoundingClientRect());
      return [...document.querySelectorAll('.dash-group')].slice(0, -perRow).map((g) => {
        const words = [...g.children].map((c) => c.getBoundingClientRect());
        const [top, bottom, column] = [Math.min(...words.map((r) => r.top)), Math.max(...words.map((r) => r.bottom)), g.getBoundingClientRect()];
        const own = faces.filter((f) => f.right > column.left && f.left < column.right);
        const over = top - Math.max(...own.filter((f) => f.bottom <= top + 2).map((f) => f.bottom));
        const under = Math.min(...own.filter((f) => f.top >= bottom - 2).map((f) => f.top)) - bottom;
        return under - over;
      }).filter((d) => Number.isFinite(d) && d < 0);
    }, perRow);
    expect(gaps).toEqual([]);
    await page.locator('[data-group="high"] button').click();
    await expect(rows(page)).toHaveCount(1);
  });
}

test('a phone: figures two a row, the worklist starts with the red flags and shows the rest on request', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await open(page);
  const tops = await page.locator('.dash-kpis li').evaluateAll((lis) => lis.map((l) => Math.round(l.getBoundingClientRect().top)));
  expect(tops[0]).toBe(tops[1]);
  expect(tops[2]).toBeGreaterThan(tops[0]);
  await expect(rows(page).filter({ visible: true })).toHaveCount(countSample().flag + 1);
  await page.getByRole('button', { name: `Show all ${F.attention} applications` }).click();
  await expect(rows(page).filter({ visible: true })).toHaveCount(F.attention);
});
