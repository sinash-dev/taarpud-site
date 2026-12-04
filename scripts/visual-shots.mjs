/**
 * Full-page screenshots for visual review of a running site (dev server or `vite preview`).
 *
 *   node scripts/visual-shots.mjs <outDir> <route> [<route> ...] [--base=http://localhost:5179/ai-risk-observatory] [--theme=light|dark] [--dir=rtl]
 *
 * Routes are written WITHOUT a leading slash ("rules/eu"); "home" is the home page. (Git Bash turns a leading "/" into a
 * Windows path, which is why.) Each route is shot at 1440x900 and 375x812 in its own isolated browser context, in 1800 px
 * slices with no cap, and the script prints the page height, word count and any console error.
 *
 * Software GL is switched on (SwiftShader), so the 3D scenes draw real pixels in headless Chromium; without it a canvas
 * shows blank and a visual review judges the wrong thing. Motion is allowed (no reduced-motion emulation).
 */
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';

const args = process.argv.slice(2);
const opt = (name, fallback) => args.find((a) => a.startsWith(`--${name}=`))?.split('=')[1] ?? fallback;
const [outDir, ...routes] = args.filter((a) => !a.startsWith('--'));
if (!outDir || routes.length === 0) {
  console.error('usage: node scripts/visual-shots.mjs <outDir> <route> [<route> ...] [--base=URL] [--theme=light|dark] [--dir=rtl]');
  process.exit(1);
}
const base = opt('base', 'http://localhost:5179/ai-risk-observatory').replace(/\/$/, '');
const theme = opt('theme', '');
const dir = opt('dir', '');
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const [name, vp] of [['desktop', { width: 1440, height: 900 }], ['mobile', { width: 375, height: 812 }]]) {
  const ctx = await browser.newContext({ viewport: vp, isMobile: name === 'mobile', hasTouch: name === 'mobile' });
  for (const r of routes) {
    const route = r === 'home' ? '/' : `/${r.replace(/^\/+/, '')}`;
    const page = await ctx.newPage();
    const errs = [];
    page.on('console', (m) => m.type() === 'error' && errs.push(m.text().slice(0, 120)));
    page.on('pageerror', (e) => errs.push(String(e).slice(0, 120)));
    await page.goto(base + route, { waitUntil: 'networkidle' });
    if (theme || dir) await page.evaluate(([t, d]) => { if (t) document.documentElement.setAttribute('data-theme', t); if (d) document.documentElement.setAttribute('dir', d); }, [theme, dir]);
    // scroll once so figures that draw on view have drawn, then back to the top
    await page.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((res) => setTimeout(res, 80)); } window.scrollTo(0, 0); });
    await page.waitForTimeout(1200);
    const m = await page.evaluate(() => ({ h: document.documentElement.scrollHeight, words: (document.body.innerText.match(/\S+/g) || []).length }));
    const slug = (route === '/' ? 'home' : route.replace(/^\/|\/$/g, '').replace(/[/?=&]/g, '_')) + '-' + name;
    const slices = Math.ceil(m.h / 1800);
    for (let i = 0; i < slices; i++) {
      await page.screenshot({ path: `${outDir}/${slug}-${i + 1}.png`, fullPage: true, clip: { x: 0, y: i * 1800, width: vp.width, height: Math.min(1800, m.h - i * 1800) } });
    }
    console.log(`${name} ${route}: ${m.h}px, ${m.words} words, ${slices} slice(s)${errs.length ? ` ERR ${errs.join(' | ')}` : ''}`);
    await page.close();
  }
  await ctx.close();
}
await browser.close();
