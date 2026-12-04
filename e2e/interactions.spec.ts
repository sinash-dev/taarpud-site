import { test, expect, type Page } from '@playwright/test';

const header = (p: Page) => p.locator('header.site-header');

test.describe('home', () => {
  test('stage toggle changes mode and counter', async ({ page }) => {
    await page.goto('');
    const stage = page.locator('.stage').first();
    await expect(stage).toHaveAttribute('data-mode', 'before');
    await expect(stage.locator('.ss-count-n')).toHaveText('46');
    await stage.getByRole('button', { name: /After/ }).first().click();
    await expect(stage).toHaveAttribute('data-mode', 'after');
    await expect(stage.locator('.ss-count-n')).toHaveText('6', { timeout: 5000 });
    await stage.getByRole('button', { name: /Before/ }).first().click();
    await expect(stage).toHaveAttribute('data-mode', 'before');
    await expect(stage.locator('.ss-count-n')).toHaveText('46', { timeout: 5000 });
  });

  test('case selector switches the case panel', async ({ page }) => {
    await page.goto('');
    const panel = page.locator('.case-panel');
    await expect(panel.locator('h3')).toContainText(/CV|screening|recruit/i);
    const before = await panel.locator('h3').textContent();
    await page.getByRole('button', { name: 'Life & health insurance' }).click();
    await expect(page.getByRole('button', { name: 'Life & health insurance' })).toHaveAttribute('aria-pressed', 'true');
    await expect(panel.locator('h3')).not.toHaveText(before!);
    await expect(panel.locator('h3')).toContainText(/insurance/i);
    await page.getByRole('button', { name: 'CV screening' }).click();
    await expect(panel.locator('h3')).toHaveText(before!);
  });

  test('every FAQ item opens and closes', async ({ page }) => {
    await page.goto('');
    const items = page.locator('details.faq');
    const n = await items.count();
    expect(n).toBeGreaterThan(0);
    for (let i = 0; i < n; i++) {
      const d = items.nth(i);
      await d.locator('summary').scrollIntoViewIfNeeded();
      await d.locator('summary').click();
      await expect(d).toHaveJSProperty('open', true);
      await d.locator('summary').click();
      await expect(d).toHaveJSProperty('open', false);
    }
  });

  for (const id of ['example', 'process', 'pricing']) {
    test(`header anchor #${id} scrolls to its section`, async ({ page }) => {
      await page.goto('');
      const menu = header(page).locator('.menu-btn');
      if (await menu.isVisible()) {
        await menu.click();
        await header(page).locator('#site-drawer').getByRole('link', { name: new RegExp(`^${id}$`, 'i') }).click();
      } else {
        await header(page).locator('nav').getByRole('link', { name: new RegExp(`^${id}$`, 'i') }).click();
      }
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await expect.poll(async () => page.locator(`#${id}`).evaluate((el) => {
        const r = el.getBoundingClientRect();
        return r.top < window.innerHeight * 0.5 && r.bottom > 0;
      })).toBe(true);
    });
  }

  test('CTA points to #contact, a booking page or mailto', async ({ page }) => {
    await page.goto('');
    const href = await header(page).locator('a.btn').first().getAttribute('href');
    expect(href).toMatch(/^(#contact|mailto:|https?:\/\/)/);
    const hero = await page.locator('#sprint a.btn').first().getAttribute('href');
    expect(hero).toMatch(/^(#contact|mailto:|https?:\/\/)/);
  });

  test('one h1 and four service links with correct hrefs', async ({ page }) => {
    await page.goto('');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('#hub h1')).toHaveCount(1);
    const links = page.locator('#hub nav[aria-label="Services"] a');
    await expect(links).toHaveCount(4);
    const hrefs = await links.evaluateAll((as) => as.map((a) => new URL((a as HTMLAnchorElement).href).pathname));
    expect(hrefs).toEqual(['/taarpud-site/', '/taarpud-site/deal-unblocker/', '/taarpud-site/crash-test/', '/taarpud-site/shadow-ai/']);
    const raw = await links.first().getAttribute('href');
    expect(raw).toMatch(/\/taarpud-site\/#sprint$/);
  });

  test('header is transparent over the hub only at the very top', async ({ page }) => {
    await page.goto('');
    await expect(header(page)).toHaveAttribute('data-over-hero', 'true');
    await page.evaluate(() => window.scrollTo(0, 600));
    await expect(header(page)).toHaveAttribute('data-over-hero', 'false');
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(header(page)).toHaveAttribute('data-over-hero', 'true');
  });

  test('reduced motion: hub renders without WebGL and its links work', async ({ page }) => {
    await page.goto('');
    await expect(page.locator('#hub')).toBeVisible();
    await page.locator('#hub nav[aria-label="Services"] a', { hasText: 'DEAL UNBLOCKER' }).click();
    await expect(page).toHaveURL(/deal-unblocker\/$/);
  });

  test('reduced motion: the scope stage keeps the SVG renderer', async ({ page }) => {
    await page.goto('');
    await page.locator('#example').scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    await expect(page.locator('#example .stage').first()).toHaveAttribute('data-renderer', 'svg');
  });
});

test.describe('navigation', () => {
  test('mobile menu: opens, Escape closes and returns focus', async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile', 'drawer only exists on narrow screens');
    await page.goto('');
    const btn = header(page).locator('.menu-btn');
    await expect(btn).toHaveAttribute('aria-expanded', 'false');
    await btn.click();
    await expect(btn).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#site-drawer')).toHaveAttribute('data-open', 'true');
    await page.keyboard.press('Escape');
    await expect(btn).toHaveAttribute('aria-expanded', 'false');
    await expect(btn).toBeFocused();
  });

  test('footer sprint links navigate client-side and update the title', async ({ page }) => {
    await page.goto('');
    const t0 = await page.title();
    await page.evaluate(() => { (window as unknown as { __m: number }).__m = 1; });
    const targets: [string, RegExp][] = [
      ['Enterprise Deal Unblocker', /deal-unblocker\/$/],
      ['Crash-Test', /crash-test\/$/],
      ['Shadow AI', /shadow-ai\/$/],
    ];
    let last = t0;
    for (const [name, re] of targets) {
      await page.locator('footer').getByRole('link', { name: new RegExp(name) }).click();
      await expect(page).toHaveURL(re);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect.poll(() => page.title()).not.toBe(last);
      last = await page.title();
      expect(await page.evaluate(() => (window as unknown as { __m?: number }).__m), 'full reload happened').toBe(1);
    }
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
