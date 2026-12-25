/** What must hold at every scroll position of every page: no two texts on each other, and never a screen without text. */
import { expect, test } from '@playwright/test';
import { ROUTES } from './routes';
import { settle, visibleTexts } from './texts';

test.use({ launchOptions: { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } });
test.describe.configure({ mode: 'parallel', timeout: 600_000 });

const SIZES = [[1440, 900], [1280, 720], [768, 1024], [375, 812]] as const;

for (const route of ROUTES) {
  for (const [width, height] of SIZES) {
    test(`${route || 'home'} ${width}x${height}: no texts overlap and no screen is without text`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(route);
      await settle(page, 1500);
      const wrong: string[] = [];
      for (let y = 0; ; y += 110) {
        const end = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
        const at = Math.min(y, end);
        await page.evaluate((at) => scrollTo({ top: at, behavior: 'instant' }), at);
        await settle(page, 320); // labels fade in 250 ms
        const { lines, clashes } = await visibleTexts(page);
        if (lines === 0) wrong.push(`${at}: no text`);
        for (const c of clashes) wrong.push(`${at}: ${c}`);
        if (at === end) break;
      }
      expect(wrong.slice(0, 12)).toEqual([]);
    });
  }
}

/** every page starts at one x: the top bar, the texts of the scenes and the white sections */
for (const route of [...ROUTES, '404.html']) {
  test(`${route || 'home'}: bar, scene texts and white sections start at the same x`, async ({ page }) => {
    for (const [width, height] of SIZES) {
      await page.setViewportSize({ width, height });
      await page.goto(route);
      await settle(page, 700);
      const lefts = await page.evaluate(() => {
        const first = [
          '.bp-nav-home', '.bp-lead-head h1', '.bp-lead-text', '.chapter-text > h1', '.chapter-text > h2', '.chapter-text > h3',
          '.bp-split > h2', '.bp-aside > h2', '.bp-sample-h', '.hub-head h2', '#bp-pricing', '.bp-head h1', '.guide-toc', '.legal-head', '.bp-lost h1',
        ];
        return first.flatMap((s) => [...document.querySelectorAll(s)].filter((e) => e.getClientRects().length && getComputedStyle(e).textAlign !== 'center')
          .map((e) => [`${s} ${(e.textContent ?? '').trim().slice(0, 24)}`, e.getBoundingClientRect().left] as const));
      });
      expect(lefts.length, `${width}`).toBeGreaterThan(1);
      const bar = lefts.find(([s]) => s.startsWith('.bp-nav-home'))![1];
      expect(lefts.filter(([, x]) => Math.abs(x - bar) > 1).map(([s, x]) => `${s}: ${x}, bar ${bar}`), `${width}`).toEqual([]);
    }
  });
}

/** white carries reading, the dark scenes carry the story and the price: white never runs on for more than two screens */
for (const route of [...ROUTES, '404.html'].filter((r) => !/(guide|legal)\//.test(r))) {
  test(`${route || 'home'}: never more than two screens of white in a row`, async ({ page }) => {
    await page.goto(route);
    await settle(page, 700);
    const longest = await page.evaluate(() => {
      const light = (rgb: string) => {
        const [r, g, b, a = '1'] = rgb.match(/[\d.]+/g)!;
        // clear: the white of the page shows through
        return Number(a) < 0.5 || (Number(r) + Number(g) + Number(b)) / 3 > 200;
      };
      const white = (e: Element) => {
        const s = getComputedStyle(e);
        if (s.backgroundImage === 'none') return light(s.backgroundColor);
        return (s.backgroundImage.match(/rgba?\([^)]*\)/g) ?? []).every(light);
      };
      const parts = [...document.querySelectorAll('main > *, footer')]
        .map((e) => ({ white: white(e), ...e.getBoundingClientRect().toJSON() as DOMRect }))
        .filter((p) => p.height > 0).sort((a, b) => a.top - b.top);
      let run = 0, longest = 0, end = 0;
      for (const p of parts) {
        // what lies between two sections is the page itself, which is white
        run += Math.max(0, p.top - end);
        longest = Math.max(longest, run);
        run = p.white ? run + p.height : 0;
        longest = Math.max(longest, run);
        end = p.bottom;
      }
      return longest;
    });
    expect(longest).toBeLessThanOrEqual(2 * 900);
  });
}
