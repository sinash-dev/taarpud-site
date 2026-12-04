import { expect, test } from '@playwright/test';

const BASE = process.env.E2E_BASE ?? '/ai-risk-observatory/';

// The desktop header (logo, nav with the For companies menu, search, lens, theme) must fit without overlap
// from 1301px, where the full nav appears, upwards; scrolled or not.
for (const w of [1280, 1300, 1301, 1320, 1366, 1440, 1599, 1600, 1920]) {
  test(`header fits at ${w}px`, async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'width is set explicitly; one project is enough');
    await page.setViewportSize({ width: w, height: 900 });
    await page.goto(BASE + 'rules/eu/');
    for (const scroll of [0, 900]) {
      await page.evaluate((y) => window.scrollTo(0, y), scroll);
      await page.waitForTimeout(300);
      const r = await page.evaluate(() => {
        const box = (el: Element | null) => (el ? el.getBoundingClientRect() : null);
        const brand = box(document.querySelector('.brand'));
        const navItems = [...document.querySelectorAll('.nav > a, .nav > * > .nav-btn, .nav .nav-btn')].map((e) => box(e)!).filter((b) => b.width > 0);
        const right = [...document.querySelectorAll('.header-in > *')].map((e) => box(e)!);
        const firstNav = navItems.sort((a, b) => a.left - b.left)[0];
        const lastNav = navItems.sort((a, b) => b.right - a.right)[0];
        return { brandRight: brand?.right, firstNavLeft: firstNav?.left, lastNavRight: lastNav?.right, kids: right.map((b) => [Math.round(b.left), Math.round(b.right)]), sw: document.documentElement.scrollWidth, hdr: (() => { const h = document.querySelector('.header-in')!; return h.scrollWidth - h.clientWidth; })(), cw: document.documentElement.clientWidth, navVisible: navItems.length };
      });
      if (r.navVisible > 0) expect(r.brandRight!).toBeLessThanOrEqual(r.firstNavLeft! + 0.5);
      expect(r.sw).toBeLessThanOrEqual(r.cw);
      expect(r.hdr).toBeLessThanOrEqual(0);
    }
  });
}
