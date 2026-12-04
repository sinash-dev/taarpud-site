import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdirSync } from 'node:fs';

const ROUTES = ['', 'de-scoping-sprint/', 'deal-unblocker/', 'crash-test/', 'shadow-ai/', 'legal/'];
const ORIGIN = 'http://localhost:4173';
const BASE = '/taarpud-site/';
const SHOTS = 'e2e/screenshots';
const slug = (r: string) => r.replace(/\/$/, '') || 'home';

// internal links already verified in this worker (dedupe across the run)
const checked = new Set<string>();

for (const route of ROUTES) {
  {
    test(`${slug(route)}`, async ({ page, request }, info) => {
      const project = info.project.name;
      const errors: string[] = [];
      const origins = new Set<string>();
      // no console error is ignored: a clean console is part of the contract
      page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
      page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
      page.on('request', (r) => { if (/^https?:/.test(r.url())) origins.add(new URL(r.url()).origin); });

      await page.goto(route);
      await page.waitForLoadState('networkidle');

      // structure
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('main#main')).toHaveCount(1);

      // no horizontal overflow, top and bottom
      const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(await overflow(), 'overflow at top').toBeLessThanOrEqual(0);
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await page.waitForTimeout(300);
      expect(await overflow(), 'overflow at bottom').toBeLessThanOrEqual(0);

      // images
      const broken = await page.evaluate(() =>
        Array.from(document.images).filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.currentSrc || i.src));
      const pending = await page.evaluate(() => Array.from(document.images).filter((i) => !i.complete).length);
      expect(broken, 'broken images').toEqual([]);
      expect(pending, 'images still loading').toBe(0);

      // links
      const hrefs = await page.$$eval('a[href]', (as) => as.map((a) => (a as HTMLAnchorElement).getAttribute('href') ?? ''));
      for (const h of hrefs) expect(h.trim(), 'empty href').not.toBe('');
      const internal = await page.$$eval('a[href]', (as) => as.map((a) => (a as HTMLAnchorElement).href));
      for (const abs of new Set(internal)) {
        const u = new URL(abs);
        if (u.origin !== ORIGIN || !u.pathname.startsWith(BASE)) {
          if (u.protocol === 'mailto:') expect(u.pathname).toContain('@');
          else expect(['https:', 'http:']).toContain(u.protocol);
          continue;
        }
        const key = u.origin + u.pathname;
        if (checked.has(key)) continue;
        checked.add(key);
        const res = await request.get(key);
        expect(res.status(), `GET ${key}`).toBe(200);
      }

      // accessibility
      const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      const bad = axe.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
      expect(
        bad.map((v) => `${v.id} (${v.impact}): ${v.help}\n` + v.nodes.slice(0, 5).map((n) => `   ${n.target.join(' ')}\n   ${n.failureSummary?.replace(/\n/g, ' | ')}`).join('\n')),
        'axe critical/serious',
      ).toEqual([]);

      // screenshots
      mkdirSync(SHOTS, { recursive: true });
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: `${SHOTS}/${project}-${slug(route)}.png`, fullPage: true });
      if (project === 'mobile') {
        const sections = page.locator('main section, main > header');
        const n = await sections.count();
        for (let i = 0; i < n; i++) {
          const s = sections.nth(i);
          await s.scrollIntoViewIfNeeded();
          await s.screenshot({ path: `${SHOTS}/${project}-${slug(route)}-s${i}.png` });
        }
      }

      expect(errors, 'console errors').toEqual([]);
      expect([...origins], 'third-party requests').toEqual([ORIGIN]);
    });
  }
}

test.describe('prerendered HTML (no JavaScript)', () => {
  for (const route of ROUTES) {
    test(`h1 is in the static HTML: ${slug(route)}`, async ({ page, request }) => {
      await page.goto(route);
      const h1 = ((await page.locator('h1').textContent()) ?? '').replace(/\s+/g, ' ').trim();
      const res = await request.get(route);
      expect(res.status()).toBe(200);
      const html = await res.text();
      const m = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
      expect(m, 'h1 in raw HTML').not.toBeNull();
      const raw = m![1].replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
      expect(raw).toBe(h1);
      expect(h1.length).toBeGreaterThan(5);
    });
  }
});

test.describe('axe with motion allowed', () => {
  for (const route of ROUTES) {
    test(`no serious axe issues with animations on: ${slug(route)}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.goto(route);
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1200); // entrance animations settle
      const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      const bad = axe.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
      expect(bad.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
    });
  }
});

test('built index.html does not modulepreload the 3D vendor chunk', async ({ request }) => {
  const res = await request.get('');
  const html = await res.text();
  const pre = [...html.matchAll(/<link[^>]+rel="modulepreload"[^>]*>/g)].map((m) => m[0]);
  expect(pre.length).toBeGreaterThan(0);
  expect(pre.filter((l) => /vendor-3d|engine/.test(l))).toEqual([]);
});
