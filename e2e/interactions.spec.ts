import { test, expect, type Page } from '@playwright/test';

const SALES = [
  { path: 'de-scoping-sprint/', title: 'De-Scoping Sprint' },
  { path: 'deal-unblocker/', title: 'Deal Unblocker' },
  { path: 'crash-test/', title: 'Crash Test' },
  { path: 'shadow-ai/', title: 'Shadow AI' },
];
const BASE = '/taarpud-site/';
const pathOf = (page: Page) => new URL(page.url()).pathname;

test.describe('hub', () => {
  test('/ is the hub only: one h1, four service links, no sales sections', async ({ page }) => {
    await page.goto('');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('#hub, .hub').first()).toBeVisible();
    const links = page.locator('nav[aria-label="Services"] a');
    await expect(links).toHaveCount(4);
    const hrefs = await links.evaluateAll((as) => as.map((a) => new URL((a as HTMLAnchorElement).href).pathname));
    expect(hrefs).toEqual(SALES.map((s) => BASE + s.path));
    await expect(page.locator('#sprint, .stage, .case-panel, .bp-nav, .bp-contact')).toHaveCount(0);
  });

  test('the old global header and footer are gone', async ({ page }) => {
    await page.goto('');
    await expect(page.locator('header.site-header, footer.site-footer')).toHaveCount(0);
  });

  test('reduced motion: hub links navigate without WebGL', async ({ page }) => {
    await page.goto('');
    await page.locator('nav[aria-label="Services"] a', { hasText: 'DEAL UNBLOCKER' }).click();
    await expect(page).toHaveURL(/deal-unblocker\/$/);
    await expect(page.locator('h1')).toHaveCount(1);
  });
});

test.describe('sales page template', () => {
  for (const [i, s] of SALES.entries()) {
    const next = SALES[(i + 1) % SALES.length];

    test(`${s.title}: PageNav Next goes to ${next.title}, Home goes to /`, async ({ page }) => {
      await page.goto(s.path);
      const nav = page.locator('header.bp-nav');
      await expect(nav).toBeVisible();
      await expect(nav.locator('.bp-nav-next')).toContainText(next.title);
      await nav.locator('.bp-nav-next').click();
      await expect(page).toHaveURL(new RegExp(`${next.path}$`));
      await expect(page.locator('h1')).toHaveCount(1);
      await page.goBack();
      await expect(page).toHaveURL(new RegExp(`${s.path}$`));
      await page.locator('header.bp-nav .bp-nav-home').click();
      await expect.poll(() => pathOf(page)).toBe(BASE);
    });

    test(`${s.title}: nav mark goes home, FAQ and cards are accordion rows`, async ({ page }) => {
      await page.goto(s.path);
      await page.locator('header.bp-nav .bp-nav-mark').click();
      await expect.poll(() => pathOf(page)).toBe(BASE);
      await page.goto(s.path);
      const rows = page.locator('details.bp-acc-row');
      const n = await rows.count();
      expect(n).toBeGreaterThan(2);
      const closed = page.locator('.bp-faq details.bp-acc-row').first();
      await closed.locator('summary').scrollIntoViewIfNeeded();
      await closed.locator('summary').click();
      await expect(closed).toHaveJSProperty('open', true);
      await closed.locator('summary').click();
      await expect(closed).toHaveJSProperty('open', false);
    });

    test(`${s.title}: opening has the blue background, one h1 and a pricing link`, async ({ page }) => {
      await page.goto(s.path);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('.bp-opening')).toHaveCSS('background-color', 'rgb(28, 57, 187)');
      await expect(page.locator('.bp-poster, .bp-open-panel')).toHaveCount(0);
      const cta = await page.locator('.bp-opening a.bp-btn-solid').getAttribute('href');
      expect(cta).toMatch(/^(#contact|mailto:|https?:\/\/)/);
      await page.locator('.bp-opening a.bp-btn-line').click();
      await expect.poll(async () => page.locator('#pricing').evaluate((el) => {
        const r = el.getBoundingClientRect();
        return r.top < window.innerHeight * 0.6 && r.bottom > 0;
      })).toBe(true);
    });

    test(`${s.title}: reduced motion shows every step at full strength`, async ({ page }, info) => {
      test.skip(info.project.name === 'desktop-gl', 'reduced motion only');
      await page.goto(s.path);
      const steps = page.locator('.bp-step');
      const n = await steps.count();
      expect(n).toBeGreaterThanOrEqual(4);
      for (let i = 0; i < n; i++) {
        const st = steps.nth(i);
        await st.scrollIntoViewIfNeeded();
        await expect(st).toBeVisible();
        for (const sel of ['.bp-step-title', '.bp-step-body']) {
          await expect(st.locator(sel)).toHaveCSS('color', 'rgb(255, 255, 255)');
          await expect(st.locator(sel)).toHaveCSS('opacity', '1');
        }
      }
    });

    test(`${s.title}: Copy email shows Copied, by mouse and keyboard`, async ({ page, context }) => {
      await context.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => undefined);
      await page.goto(s.path);
      const btn = page.locator('.bp-contact-cta button');
      await btn.scrollIntoViewIfNeeded();
      await expect(btn).toHaveText('Copy email');
      await btn.click();
      await expect(btn).toHaveText('Copied');
      await expect(btn).toHaveText('Copy email', { timeout: 4000 });
      await btn.focus();
      await page.keyboard.press('Enter');
      await expect(btn).toHaveText('Copied');
      await expect(btn).toBeFocused();
    });
  }

  test('Legal: Next goes to the Sprint, contact footer is present', async ({ page }) => {
    await page.goto('legal/');
    await expect(page.locator('.bp-nav-next')).toContainText('De-Scoping Sprint');
    await expect(page.locator('footer.bp-contact')).toHaveCount(1);
    await page.locator('.bp-nav-next').click();
    await expect(page).toHaveURL(/de-scoping-sprint\/$/);
  });

  test('footer Legal link, then Copy email on a simple page', async ({ page }) => {
    await page.goto('de-scoping-sprint/');
    await page.locator('.bp-contact').getByRole('link', { name: 'Legal' }).click();
    await expect(page).toHaveURL(/legal\/$/);
    const btn = page.locator('.bp-contact-cta button');
    await btn.scrollIntoViewIfNeeded();
    await btn.click();
    await expect(btn).toHaveText('Copied');
  });

  test('page links navigate client-side (no full reload)', async ({ page }) => {
    await page.goto('de-scoping-sprint/');
    await page.evaluate(() => { (window as unknown as { __m: number }).__m = 1; });
    for (const s of SALES.slice(1)) {
      await page.locator('.bp-nav-next').click();
      await expect(page).toHaveURL(new RegExp(`${s.path}$`));
      expect(await page.evaluate(() => (window as unknown as { __m?: number }).__m), 'full reload happened').toBe(1);
    }
  });
});

test.describe('De-Scoping Sprint figures', () => {
  test('stage toggle changes mode and counter', async ({ page }) => {
    await page.goto('de-scoping-sprint/');
    const stage = page.locator('.stage').first();
    await stage.scrollIntoViewIfNeeded();
    await expect(stage).toHaveAttribute('data-mode', 'before');
    await expect(stage.locator('.ss-count-n')).toHaveText('78');
    await stage.getByRole('button', { name: /After/ }).first().click();
    await expect(stage).toHaveAttribute('data-mode', 'after');
    await expect(stage.locator('.ss-count-n')).toHaveText('52', { timeout: 5000 });
    await stage.getByRole('button', { name: /Before/ }).first().click();
    await expect(stage).toHaveAttribute('data-mode', 'before');
    await expect(stage.locator('.ss-count-n')).toHaveText('78', { timeout: 5000 });
  });

  test('reduced motion: the scope stage keeps the SVG renderer', async ({ page }) => {
    await page.goto('de-scoping-sprint/');
    await page.locator('.stage').first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    await expect(page.locator('.stage').first()).toHaveAttribute('data-renderer', 'svg');
  });

  test('worked-case selector switches the case panel', async ({ page }) => {
    await page.goto('de-scoping-sprint/');
    const panel = page.locator('.case-panel');
    await panel.scrollIntoViewIfNeeded();
    await expect(panel.locator('h3')).toContainText(/CV|screening|recruit/i);
    const before = await panel.locator('h3').textContent();
    await page.getByRole('button', { name: 'Life & health insurance' }).click();
    await expect(page.getByRole('button', { name: 'Life & health insurance' })).toHaveAttribute('aria-pressed', 'true');
    await expect(panel.locator('h3')).not.toHaveText(before!);
    await expect(panel.locator('h3')).toContainText(/insurance/i);
    await page.getByRole('button', { name: 'CV screening' }).click();
    await expect(panel.locator('h3')).toHaveText(before!);
  });

  test('pricing section has a price and the free-offer CTA', async ({ page }) => {
    await page.goto('de-scoping-sprint/');
    await expect(page.locator('#pricing')).toBeVisible();
    await expect(page.locator('#pricing')).toContainText('€');
    const href = await page.locator('#pricing a.bp-btn').first().getAttribute('href');
    expect(href).toMatch(/^(#contact|mailto:|https?:\/\/)/);
  });
});

test.describe('Deal Unblocker', () => {
  test('toggle, counters, matrix detail and arrow keys', async ({ page }) => {
    await page.goto('deal-unblocker/');
    const fig = page.locator('.rm');
    await expect(fig).toHaveAttribute('data-state', 'before');
    await fig.getByRole('button', { name: 'Taarpud 5-day evidence pack' }).click();
    await expect(fig).toHaveAttribute('data-state', 'after');
    await expect(fig.locator('.rm-counts')).toContainText('145 / 145');
    await fig.getByRole('button', { name: 'Unanswered spreadsheet' }).click();
    await expect(fig).toHaveAttribute('data-state', 'before');
    await expect(fig.locator('.rm-counts')).not.toContainText('145 / 145');

    // clicking a cell updates the detail panel
    const qid = fig.locator('.rm-qid');
    await expect(qid).toHaveText('Q-001');
    const target = fig.locator('.rm-cell[data-i="40"]');
    await target.scrollIntoViewIfNeeded();
    await target.click();
    await expect(qid).toHaveText('Q-041');
    await expect(target).toHaveAttribute('aria-pressed', 'true');

    // arrow keys move focus
    await target.focus();
    await page.keyboard.press('ArrowRight');
    await expect(fig.locator('.rm-cell[data-i="41"]')).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect(fig.locator('.rm-cell[data-i="40"]')).toBeFocused();
    await page.keyboard.press('ArrowDown');
    const idx = await page.evaluate(() => Number((document.activeElement as HTMLElement).dataset.i));
    expect(idx).toBeGreaterThan(40);
    await page.keyboard.press('Home');
    await expect(fig.locator('.rm-cell[data-i="0"]')).toBeFocused();
  });

  test('AI-BOM code box stays inside its box', async ({ page }) => {
    await page.goto('deal-unblocker/');
    const box = page.locator('.rm-bom');
    await box.scrollIntoViewIfNeeded();
    await page.getByRole('button', { name: 'Taarpud 5-day evidence pack' }).click();
    const m = await page.evaluate(() => {
      const pre = document.querySelector('.rm-code') as HTMLElement;
      const box = (document.querySelector('.rm-bom') as HTMLElement).getBoundingClientRect();
      const last = Array.from(pre.querySelectorAll('.rm-line')).reduce((mx, l) => Math.max(mx, ...Array.from(l.getClientRects()).map((r) => r.right)), 0);
      return { sw: pre.scrollWidth, cw: pre.clientWidth, right: last, boxRight: box.right };
    });
    expect(m.sw).toBeLessThanOrEqual(m.cw + 1);
    expect(m.right).toBeLessThanOrEqual(m.boxRight + 1);
  });
});

test.describe('Crash-Test', () => {
  test('every trace x state sets the data attributes; replay works', async ({ page }) => {
    await page.goto('crash-test/');
    const fig = page.locator('.exploit-replay');
    const traces: [string, string][] = [
      ['Indirect prompt injection', 'injection'],
      ['Cross-unit RAG leak', 'rag'],
      ['Missing Art. 50 disclosure', 'disclosure'],
    ];
    for (const [label, id] of traces) {
      await fig.getByRole('button', { name: label }).click();
      for (const [btn, st] of [['With guardrail', 'guarded'], ['Broken trace', 'broken']] as const) {
        await fig.getByRole('button', { name: btn }).click();
        await expect(fig).toHaveAttribute('data-trace', id);
        await expect(fig).toHaveAttribute('data-state', st);
      }
    }
    const replay = fig.getByRole('button', { name: /Replay/ });
    await expect(replay).toBeVisible();
    await replay.click();
    await expect(fig.locator('.er-outcome')).toHaveAttribute('data-shown', 'true');
    await expect(fig.locator('.er-step[data-shown="true"]').first()).toBeVisible();
  });
});

test.describe('Shadow AI', () => {
  test('filters set data-filter and row counts match', async ({ page }) => {
    await page.goto('shadow-ai/');
    const fig = page.locator('.shadow-radar');
    const rows = fig.locator('tbody tr');
    const cases: [string, string, number][] = [
      ['Declared', 'declared', 5],
      ['High-risk', 'high', 3],
      ['Prohibited', 'prohibited', 1],
      ['Flagged', 'flagged', 38],
    ];
    for (const [label, key, n] of cases) {
      await fig.getByRole('button', { name: new RegExp(`^${label}`) }).click();
      await expect(fig).toHaveAttribute('data-filter', key);
      await expect(rows).toHaveCount(n);
      await expect(fig.locator('.sr-count-line')).toContainText(`${n} ${n === 1 ? 'application' : 'applications'} listed`);
    }
    await fig.getByRole('button', { name: /^All/ }).click();
    await expect(fig).toHaveAttribute('data-filter', 'all');
    expect(await rows.count()).toBeGreaterThan(38);
  });
});
