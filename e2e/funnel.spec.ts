import { expectDraftLabel } from './drafts';
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { routes } from './routes';

const BASE = process.env.E2E_BASE ?? '/ai-risk-observatory/';
const COMPANY = ['for-companies/', 'services/assessment/', 'trust-kit/', 'api/', 'pricing/'];

type Gc = { path: string; title?: string; event?: boolean };

/** Stub GoatCounter before the page loads and keep the network out of it. */
async function stubGoatcounter(page: Page) {
  await page.route(/gc\.zgo\.at|goatcounter\.com/, (r) => r.abort());
  await page.addInitScript(() => {
    const calls: unknown[] = [];
    (window as unknown as { __gc: unknown[] }).__gc = calls;
    (window as unknown as { goatcounter: object }).goatcounter = { count: (o: unknown) => { calls.push(o); } };
  });
}
const gcCalls = (page: Page) => page.evaluate(() => (window as unknown as { __gc: Gc[] }).__gc);

const answers = (over: Record<string, unknown> = {}) => {
  const a = { where: ['eu'], role: 'deployer', banned: [], product: 'no', area: 'employment', narrow: 'no', gpai: 'no', interact: [], personal: 'yes', automated: 'no', agent: 'no', ...over };
  return Buffer.from(JSON.stringify(a)).toString('base64').replace(/=+$/, '');
};
const classifyUrl = (over?: Record<string, unknown>) => `${BASE}classify/?a=${answers(over)}&r=1`;

const cookieCheck = async (page: Page) => expect(await page.context().cookies()).toEqual([]);

test.describe('For companies pages', () => {
  for (const p of COMPANY) {
    test(`${p} has an h1, no empty CTA, the brand line, no placeholder text`, async ({ page }) => {
      await page.goto(BASE + p);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('h1')).toBeVisible();
      // no contact is set: no enquiry button (a button without text). The brand line names the operator.
      for (const el of await page.locator('main a.btn, main button.btn').all()) {
        expect(((await el.innerText()).trim()).length, 'a button with no text').toBeGreaterThan(0);
      }
      await expect(page.locator('.brand-by')).toHaveCount(2);
      for (const b of await page.locator('.brand-by').all()) await expect(b).toHaveText('by Tarpud');
      await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
      await expect(page.locator('body')).not.toContainText('Enquiries open soon');
      await expect(page.getByRole('heading', { name: 'Get in touch' })).toHaveCount(0);
      await cookieCheck(page);
    });
  }

  test('header menu lists the five pages', async ({ page }, info) => {
    await page.goto(BASE);
    await page.locator('.search-btn').waitFor();
    let scope;
    if (info.project.name === 'mobile') {
      await page.getByRole('button', { name: 'Open menu' }).click();
      scope = page.getByRole('dialog', { name: 'Site menu' }).getByRole('navigation', { name: 'For companies' });
      await scope.getByRole('button', { name: 'For companies' }).click(); // the sheet groups are accordions, closed unless current
    } else {
      const btn = page.getByRole('button', { name: /For companies/ });
      await btn.click();
      await expect(btn).toHaveAttribute('aria-expanded', 'true');
      scope = page.locator('#menu-for-companies');
    }
    for (const [name, href] of [['Which offer fits you', 'for-companies/'], ['Cross-market assessment', 'services/assessment/'], ['AI Trust Kit', 'trust-kit/'], ['Obligation Graph API', 'api/'], ['Pricing', 'pricing/']]) {
      await expect(scope.getByRole('link', { name: new RegExp(name) })).toHaveAttribute('href', BASE + href);
    }
    await expect(scope.getByRole('link')).toHaveCount(5);
  });

  test('the footer lists the five pages too', async ({ page }) => {
    await page.goto(BASE);
    const nav = page.locator('footer').getByRole('navigation', { name: 'For companies' });
    await expect(nav.getByRole('link')).toHaveCount(5);
  });

  test('pricing shows the founding prices in a captioned table', async ({ page }) => {
    await page.goto(BASE + 'pricing/');
    const table = page.locator('table.co-table');
    await expect(table.locator('caption')).toHaveText('Founding prices in euro');
    await expect(table).toContainText('€3,000');
    await expect(table).toContainText('€1,500');
    await expect(table).toContainText('€199');
    await expect(table).toContainText('On request');
    await expect(table.locator('tbody tr')).toHaveCount(4);
    await expect(table.locator('th[scope=col]')).toHaveCount(3);
  });

  test('/services/ with no sub-path shows the not-found page', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(BASE + 'services/');
    await expect(page.locator('h1').first()).toContainText(/not found|doesn.t exist|no page/i);
    await page.goto(BASE + 'services/nothing/');
    await expect(page.locator('h1').first()).toContainText(/not found|doesn.t exist|no page/i);
    expect(errors).toEqual([]);
  });
});

test.describe('contextual calls to action', () => {
  const cases: [string, string, string, string, string][] = [
    ['classifier result', classifyUrl(), 'Selling this to enterprises?', 'trust-kit/', 'cta-trust-kit-classifier'],
    ['example page', 'model/credit/', 'Is your product like this?', 'services/assessment/', 'cta-assessment-example'],
    ['framework guide', 'rules/eu/', 'Need a cross-market view?', 'services/assessment/', 'cta-assessment-guide'],
  ];
  for (const [name, path, title, to, event] of cases) {
    test(`${name}: "${title}" links onward and is counted`, async ({ page }) => {
      await stubGoatcounter(page);
      await page.goto(path.startsWith(BASE) ? path : BASE + path);
      const cta = page.getByRole('complementary', { name: title });
      await cta.scrollIntoViewIfNeeded();
      await expect(cta).toBeVisible();
      const link = cta.getByRole('link');
      await expect(link).toHaveAttribute('href', BASE + to);
      await link.click();
      await expect(page).toHaveURL(new RegExp(BASE + to));
      const calls = (await gcCalls(page)).filter((c) => c.path.startsWith('event-cta-'));
      expect(calls.map((c) => c.path)).toEqual(['event-' + event]);
      await cookieCheck(page);
    });
  }

  test('register: after adding a system the trust-page CTA shows, and is counted', async ({ page }) => {
    await stubGoatcounter(page);
    await page.goto(BASE + 'register/');
    await expect(page.getByRole('complementary', { name: 'Turn this register into a trust page' })).toHaveCount(0);
    await page.getByRole('button', { name: 'Add your first system' }).click();
    await page.getByLabel('Name of the system').fill('Chat assistant');
    const cta = page.getByRole('complementary', { name: 'Turn this register into a trust page' });
    await cta.scrollIntoViewIfNeeded();
    await expect(cta).toBeVisible();
    await expect(cta.getByRole('link')).toHaveAttribute('href', BASE + 'trust-kit/');
    await cta.getByRole('link').click();
    await expect(page).toHaveURL(/\/trust-kit\/$/);
    expect((await gcCalls(page)).filter((c) => c.path.startsWith('event-cta-')).map((c) => c.path)).toEqual(['event-cta-trust-kit-register']);
    await cookieCheck(page);
  });
});

test('register: "Export for AI Trust Kit" downloads trust-kit-import.json', async ({ page }) => {
  await stubGoatcounter(page);
  await page.goto(BASE + 'register/');
  await page.getByRole('button', { name: 'Add your first system' }).click();
  await page.getByLabel('Name of the system').fill('Chat assistant');
  await page.waitForTimeout(200);
  await page.getByRole('button', { name: 'More', exact: true }).click();
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Export for AI Trust Kit' }).click()]);
  expect(dl.suggestedFilename()).toBe('trust-kit-import.json');
  const json = JSON.parse(readFileSync((await dl.path())!, 'utf8'));
  expect(Array.isArray(json.systems)).toBe(true);
  expect(json.systems).toHaveLength(1);
  expect(json.systems[0].name).toBe('Chat assistant');
  expect(typeof json.systems[0].assessed).toBe('boolean');
  expect(json.systems[0].assessed).toBe(false); // not classified yet
  expect((await gcCalls(page)).map((c) => c.path)).toContain('event-register-export-trust-kit');
});

test.describe('classifier: obligations and dates', () => {
  test('EU deployer in employment: lazy section with groups, draft badge, indicative line and dates', async ({ page }) => {
    await page.goto(classifyUrl());
    const s = page.locator('section.graph-obl');
    await expect(s.getByRole('heading', { name: 'Obligations and dates (from the Obligation Graph)' })).toBeVisible();
    await expect(s).toContainText('This list is indicative.');
    await expect(s).toContainText('not legal advice');
    await expect(s.locator('details.graph-grp').first()).toBeVisible();
    await expect(s.locator('details.graph-grp summary').first()).toContainText(/\d+ obligations?: \d+ in effect, \d+ upcoming/);
    await expectDraftLabel(s.locator('.pill.draft').first());
    await expect(s.locator('p.small').filter({ hasText: /\d+ obligations? in \d+ instruments?/ })).toBeVisible();
    // open the first group: obligations carry a date and a source link
    await s.locator('details.graph-grp summary').first().click();
    const li = s.locator('details.graph-grp[open] li').first();
    await expect(li).toContainText(/In effect since|Applies from/);
    await expect(li.getByRole('link', { name: /Source/ })).toHaveAttribute('href', /^https?:\/\//);
    // no US note when the US is not chosen
    await expect(s).not.toContainText('US: refine the state');
  });

  test('the full graph data is fetched only when a result is shown', async ({ page }) => {
    const seen: string[] = [];
    page.on('request', (r) => { if (/GraphObligations/i.test(r.url())) seen.push(r.url()); });
    await page.goto(BASE + 'classify/');
    await expect(page.locator('.wiz-step')).toBeVisible();
    await page.waitForTimeout(500);
    expect(seen).toEqual([]);
    await page.goto(classifyUrl());
    await expect(page.locator('section.graph-obl')).toBeVisible();
  });

  test('US chosen: the note about refining the state shows', async ({ page }) => {
    await page.goto(classifyUrl({ where: ['us'] }));
    const s = page.locator('section.graph-obl');
    await expect(s).toBeVisible();
    await expect(s.getByRole('note').filter({ hasText: 'US: refine the state for state laws.' })).toBeVisible();
  });

  test('only the UK chosen: the "does not cover" note shows', async ({ page }) => {
    await page.goto(classifyUrl({ where: ['uk'] }));
    const s = page.locator('section.graph-obl');
    await expect(s).toBeVisible();
    await expect(s.getByRole('note').filter({ hasText: /does not cover .*UK.* yet\./ })).toBeVisible();
  });
});

test.describe('framework guide summary card', () => {
  test('/rules/eu/ takes its next date from the graph', async ({ page }) => {
    await page.goto(BASE + 'rules/eu/');
    const facts = page.locator('.ui-facts');
    await expect(facts.locator('dt', { hasText: 'Next date' })).toBeVisible();
    const sources = page.locator('.ui-note', { hasText: 'Sources' });
    await expect(sources).toBeVisible();
    await expect(sources).toContainText(/Last verified \d{1,2} \w{3} \d{4}/);
    await expectDraftLabel(sources.locator('.pill.draft').first());
    await expect(page.locator('#timeline .g-dates').first()).toBeVisible();
    await expect(page.locator('.ui-note', { hasText: 'Not yet in the Obligation Graph' })).toHaveCount(0);
  });

  test('/rules/owasp/ says it is not yet in the graph', async ({ page }) => {
    await page.goto(BASE + 'rules/owasp/');
    await expect(page.locator('.ui-note', { hasText: 'Not yet in the Obligation Graph' })).toBeVisible();
  });
});

test('home ticker: up to four upcoming items with badge, each linking to a guide', async ({ page }) => {
  await page.goto(BASE);
  const ticker = page.getByRole('region', { name: 'Upcoming deadlines' });
  await expect(ticker).toBeVisible();
  const items = ticker.locator('li');
  const n = await items.count();
  expect(n).toBeGreaterThan(0);
  expect(n).toBeLessThanOrEqual(4);
  for (let i = 0; i < n; i++) {
    const li = items.nth(i);
    await expect(li.locator('a')).toHaveAttribute('href', new RegExp(`^${BASE}rules/[a-z]+/$`));
    await expectDraftLabel(li.locator('.pill.draft'));
    await expect(li.locator('.ticker-d')).toContainText(/\d{4}/);
  }
  // every item fits inside the box (none is cut off at the edge)
  const box = (await ticker.boundingBox())!;
  for (let i = 0; i < n; i++) {
    const b = (await items.nth(i).boundingBox())!;
    expect(b.x + b.width, `item ${i} is cut off`).toBeLessThanOrEqual(box.x + box.width + 1);
  }
  const first = items.first().locator('a');
  const href = await first.getAttribute('href');
  await first.click();
  await expect(page).toHaveURL(new RegExp(href! + '$'));
});

test.describe('crosswalk', () => {
  test('caption, legends, a Least privilege row, and a detail popup', async ({ page }) => {
    await page.goto(BASE + 'crosswalk/');
    const table = page.locator('table.xw');
    await expect(table.locator('caption')).toContainText('Governance controls');
    const legend = page.getByRole('list', { name: 'Strength of mapping' });
    await expect(legend.locator('li')).toHaveCount(5);
    await expect(legend).toContainText('Checked by hand on this site');
    await expect(legend.locator('.xw-tag')).toHaveText('site');
    const row = table.locator('tr', { has: page.locator('th.xw-row', { hasText: 'Least privilege' }) });
    await expect(row).toHaveCount(1);

    const cell = row.locator('button.xw-cell').first();
    await cell.click();
    const dlg = page.getByRole('dialog');
    await expect(dlg).toBeVisible();
    await expect(dlg).toContainText('Least privilege');
    await page.keyboard.press('Escape');
    await expect(dlg).toHaveCount(0);
    await cell.click();
    await expect(dlg).toBeVisible();
    await dlg.getByRole('button', { name: 'Close' }).click();
    await expect(dlg).toHaveCount(0);
  });

  test('the table scrolls inside its box; the page itself does not scroll sideways', async ({ page }) => {
    await page.goto(BASE + 'crosswalk/');
    await page.locator('table.xw').waitFor();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });

  test('the CSV export downloads a file', async ({ page }) => {
    await page.goto(BASE + 'crosswalk/');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download CSV' }).click()]);
    expect(dl.suggestedFilename()).toBe('ai-risk-explorer-crosswalk.csv');
    const text = readFileSync((await dl.path())!, 'utf8');
    expect(text).toContain('Least privilege');
    expect(text.split('\n').length).toBeGreaterThan(5);
  });
});

test.describe('What changed', () => {
  const feed = JSON.parse(readFileSync('dist/changes.json', 'utf8')) as { items: { id: string }[] };

  test('the timeline lists events, with a "What this means" line each', async ({ page }) => {
    await page.goto(BASE + 'changes/');
    const events = page.locator('ol.chg > li');
    await expect(events).toHaveCount(feed.items.length);
    await expect(page.locator('.chg-mean')).toHaveCount(feed.items.length);
    await expect(page.locator('.chg-mean').first()).toContainText('What this means:');
    await expectDraftLabel(events.first().locator('.pill.draft'));
  });

  test('the jurisdiction filter narrows the list and the live status updates', async ({ page }) => {
    await page.goto(BASE + 'changes/');
    const status = page.getByRole('status').filter({ hasText: 'shown' });
    await expect(status).toHaveAttribute('aria-live', 'polite');
    await expect(page.locator('ol.chg > li').first()).toBeVisible();
    const all = await page.locator('ol.chg > li').count();
    await expect(status).toHaveText(`${all} changes shown.`);
    const sel = page.getByLabel('Jurisdiction');
    const values = await sel.locator('option').evaluateAll((os) => os.map((o) => (o as HTMLOptionElement).value));
    let narrowed = all;
    for (const v of values.filter((x) => x !== 'all')) {
      await sel.selectOption(v);
      narrowed = await page.locator('ol.chg > li').count();
      if (narrowed < all) break;
    }
    expect(narrowed).toBeLessThan(all);
    await expect(status).toHaveText(narrowed === 1 ? `1 change shown of ${all}.` : `${narrowed} changes shown of ${all}.`);
    await sel.selectOption('all');
    await expect(page.locator('ol.chg > li')).toHaveCount(all);
  });

  test('a #change-id link scrolls that event into view', async ({ page }) => {
    const id = feed.items[feed.items.length - 1].id; // the oldest, far down the page
    await page.goto(`${BASE}changes/#${id}`);
    const li = page.locator(`[id="${id}"]`);
    await expect(li).toBeVisible();
    await expect(li).toBeInViewport();
  });

  test('the feeds are served', async ({ page }) => {
    const j = await page.request.get(BASE + 'changes.json');
    expect(j.status()).toBe(200);
    const body = await j.json();
    expect(body.version).toBe('https://jsonfeed.org/version/1.1');
    expect(body.items).toHaveLength(feed.items.length);
    const x = await page.request.get(BASE + 'changes.xml');
    expect(x.status()).toBe(200);
    const xml = await x.text();
    expect(xml).toContain('<rss');
    expect((xml.match(/<item>/g) ?? []).length).toBe(feed.items.length);
  });

  test('"Changed since your last visit": shows for an old stored version, clears on /changes', async ({ page }, info) => {
    await page.addInitScript(() => {
      if (!sessionStorage.getItem('seeded')) { localStorage.setItem('are-graph-seen', '0.0.0-old'); sessionStorage.setItem('seeded', '1'); }
    });
    // "Rule changes" sits in the "Rules & standards" group; on the mobile sheet that group is an accordion
    const openToolsMenu = async () => {
      if (info.project.name === 'mobile') {
        await page.getByRole('button', { name: 'Open menu' }).click();
        await page.getByRole('dialog', { name: 'Site menu' }).getByRole('button', { name: /Rules & standards/ }).click();
      } else await page.getByRole('button', { name: /Rules & standards/ }).click();
    };
    await page.goto(BASE + 'about/');
    await page.locator('.search-btn').waitFor();
    if (info.project.name === 'desktop') await expect(page.locator('.nav-dot')).toHaveCount(1);
    await openToolsMenu();
    await expect(page.locator('.nav-new').filter({ hasText: 'Changed since your last visit' })).toHaveCount(1);
    await page.goto(BASE + 'changes/');
    await expect(page.locator('h1')).toHaveText('What changed');
    await expect(page.locator('.new-badge')).toHaveText('Changed since your last visit');
    await page.goto(BASE + 'about/');
    await page.locator('.search-btn').waitFor();
    await expect(page.locator('.nav-dot')).toHaveCount(0);
    await openToolsMenu();
    await expect(page.locator('.nav-new')).toHaveCount(0);
  });

  test('no badge on a first visit', async ({ page }, info) => {
    await page.goto(BASE + 'about/');
    await page.locator('.search-btn').waitFor();
    await expect(page.locator('.nav-dot')).toHaveCount(0);
    if (info.project.name === 'mobile') {
      await page.getByRole('button', { name: 'Open menu' }).click();
      await page.getByRole('dialog', { name: 'Site menu' }).getByRole('button', { name: /Rules & standards/ }).click();
    } else await page.getByRole('button', { name: /Rules & standards/ }).click();
    await expect(page.locator('.nav-new')).toHaveCount(0);
    await expect(page.locator('.new-badge')).toHaveCount(0);
    expect(await page.evaluate(() => localStorage.getItem('are-graph-seen'))).toBeTruthy(); // remembered silently
    await cookieCheck(page);
  });
});

test('Site news: footer link and the page', async ({ page }) => {
  await page.goto(BASE + 'updates/');
  await expect(page.locator('h1')).toHaveText('Site updates');
  await expect(page.locator('footer').getByRole('link', { name: 'Site news' })).toHaveAttribute('href', BASE + 'updates/');
  await expect(page.locator('footer').getByRole('link', { name: /^(Updates|Site updates)$/ })).toHaveCount(0);
});

test('no cookies after using the new pages', async ({ page }) => {
  for (const p of [...COMPANY, 'changes/', 'crosswalk/', 'rules/eu/', 'model/credit/']) {
    await page.goto(BASE + p);
    await page.waitForTimeout(300);
  }
  await page.goto(classifyUrl());
  await expect(page.locator('section.graph-obl')).toBeVisible();
  await page.locator('details.graph-grp summary').first().click();
  await page.goto(BASE + 'crosswalk/');
  await page.locator('button.xw-cell').first().click();
  await page.keyboard.press('Escape');
  await cookieCheck(page);
});

// smoke.spec.ts (axe, light) and theme.spec.ts (contrast, dark) iterate routes(); keep the new pages in that list
test('the new routes are covered by the axe and dark-theme route loops', () => {
  const paths = routes().map((r) => r.path);
  for (const p of ['/services/assessment/', '/trust-kit/', '/api/', '/pricing/', '/changes/']) expect(paths).toContain(p);
});
