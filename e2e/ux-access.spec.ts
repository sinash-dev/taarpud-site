import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const BASE = process.env.E2E_BASE ?? '/ai-risk-observatory/';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('tour-done', '1'));
  await page.route(/gc\.zgo\.at|goatcounter\.com/, (r) => r.abort());
});

// WCAG 1.4.10 Reflow: at 320px (400% zoom) nothing makes the page scroll sideways.
for (const path of ['', 'start/', 'rules/eu/', 'rules/uk/', 'glossary/', 'pricing/', 'model/browser-agent/', 'model/salary/']) {
  test(`no sideways scroll at 320px: /${path}`, async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile', 'width is set explicitly; one project is enough');
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(BASE + path);
    await page.waitForTimeout(400);
    const w = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
    expect(w.sw).toBeLessThanOrEqual(w.cw);
  });
}

test('at 320px the theme button is in the menu sheet and still works', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile', 'width is set explicitly; one project is enough');
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(BASE);
  await expect(page.locator('.header-right .theme-btn')).toBeHidden();
  await page.getByRole('button', { name: 'Open menu' }).click();
  const btn = page.getByRole('dialog', { name: 'Site menu' }).getByRole('button', { name: /^Switch to (dark|light) theme$/ });
  await expect(btn).toBeVisible();
  const before = await page.locator('html').getAttribute('data-theme');
  await btn.click();
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', before ?? '');
});

// WCAG 1.4.12 Text spacing: with the user's spacing applied the header folds into the burger instead of widening the page.
test('no sideways scroll at 1366px with WCAG text spacing', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'width is set explicitly; one project is enough');
  await page.setViewportSize({ width: 1366, height: 900 });
  for (const path of ['rules/eu/', 'model/cv/']) {
    await page.goto(BASE + path);
    await page.addStyleTag({ content: '*{line-height:1.5 !important;letter-spacing:.12em !important;word-spacing:.16em !important}' });
    await page.waitForTimeout(400);
    const w = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, hdr: (() => { const h = document.querySelector('.header-in')!; return h.scrollWidth - h.clientWidth; })() }));
    expect(w.sw).toBeLessThanOrEqual(w.cw);
    expect(w.hdr).toBeLessThanOrEqual(0);
  }
});

// WCAG 2.4.11 Focus Not Obscured: walking backwards with Shift+Tab never leaves the focused item completely behind a sticky bar.
for (const path of ['rules/', 'glossary/']) {
  test(`Shift+Tab never hides focus behind the sticky bars: /${path}`, async ({ page }, info) => {
    test.setTimeout(90_000);
    await page.goto(BASE + path);
    await page.waitForTimeout(500);
    await page.evaluate(() => {
      const f = [...document.querySelectorAll<HTMLElement>('a[href],button,input,select,textarea,[tabindex]')].filter((e) => e.tabIndex >= 0 && e.offsetParent !== null);
      f[f.length - 1].focus();
    });
    const hidden: string[] = [];
    for (let i = 0; i < 300; i++) {
      await page.keyboard.press('Shift+Tab');
      const r = await page.evaluate(() => {
        const e = document.activeElement as HTMLElement | null;
        if (!e || e === document.body) return null;
        const bars = [...document.querySelectorAll('.header, .toc, .gl-tools')];
        if (bars.some((b) => b.contains(e)) || e.classList.contains('skip')) return { skip: true, d: '' };
        const rc = e.getBoundingClientRect();
        let seen = 0, covered = 0;
        for (const fx of [0.1, 0.5, 0.9]) for (const fy of [0.1, 0.5, 0.9]) {
          const x = rc.left + rc.width * fx, y = rc.top + rc.height * fy;
          if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue;
          seen++;
          const t = document.elementFromPoint(x, y);
          if (t && !e.contains(t) && !t.contains(e) && bars.some((b) => b.contains(t))) covered++;
        }
        return { skip: false, d: `${e.tagName}.${e.className} ${e.textContent?.trim().slice(0, 30)}`, hidden: seen === 0 || covered === seen };
      });
      if (!r) break;
      if (!r.skip && r.hidden) hidden.push(r.d);
    }
    expect(hidden).toEqual([]);
  });
}

// WCAG 1.4.1 Use of colour: links inside running text are marked by more than colour (axe: link-in-text-block).
for (const theme of ['light', 'dark'] as const) {
  test.describe(`${theme} theme`, () => {
    test.use({ colorScheme: theme });
    for (const path of ['', 'rules/eu/', 'about/', 'services/assessment/']) {
      test(`links in text are underlined: /${path}`, async ({ page }, info) => {
        test.skip(info.project.name !== 'desktop', 'one width is enough');
        await page.goto(BASE + path);
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        await page.waitForTimeout(700);
        const axe = await new AxeBuilder({ page }).withRules(['link-in-text-block']).analyze();
        expect(axe.violations.flatMap((v) => v.nodes.map((n) => `${n.target.join(' ')} ${n.html.slice(0, 80)}`))).toEqual([]);
      });
    }
  });
}
