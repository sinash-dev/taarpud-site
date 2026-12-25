/** Every page: one h1, no sideways scroll, axe clean, no third-party request, working links and anchors. */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { DIST, GERMAN, LONGEST, PAGES, ROUTES, shown, slug } from './routes';

const SHOTS = 'e2e/screenshots';
const violations = async (page: Page) =>
  (await new AxeBuilder({ page }).analyze()).violations.map(
    (v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(', ')}`,
  );

test.use({ contextOptions: { reducedMotion: 'reduce' } });

for (const route of [...ROUTES, '404.html']) {
  test(`${slug(route)}: structure, widths, axe`, async ({ page, baseURL }) => {
    const errors: string[] = [];
    const origins = new Set<string>();
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('request', (r) => /^https?:/.test(r.url()) && origins.add(new URL(r.url()).origin));
    await page.goto(route);
    await page.waitForLoadState('networkidle');

    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('main#main')).toHaveCount(1);
    for (const width of [320, 375, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      // page overflow, and anything that sticks out of the viewport without a scroll box of its own
      const out = await page.evaluate(() => {
        const limit = document.documentElement.clientWidth;
        const scrolls = (e: Element | null): boolean =>
          !!e && (/(auto|scroll|hidden)/.test(getComputedStyle(e).overflowX) || scrolls(e.parentElement));
        return {
          page: document.documentElement.scrollWidth - limit,
          elements: [...document.querySelectorAll('body *:not(svg *)')]
            .filter((e) => !e.matches('.sr-only, .skip'))
            .filter((e) => e.getBoundingClientRect().right > limit + 1 && !scrolls(e.parentElement))
            .slice(0, 5)
            .map((e) => `${e.tagName}.${e.className}`),
        };
      });
      expect(out, `overflow at ${width}`).toEqual({ page: 0, elements: [] });
    }
    expect(await violations(page), 'axe').toEqual([]);
    for (const width of [375, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await violations(page), `axe, ${width}`).toEqual([]);
      mkdirSync(SHOTS, { recursive: true });
      await page.screenshot({ path: `${SHOTS}/${slug(route)}-${width}.png`, fullPage: true });
    }
    expect(errors, 'console errors').toEqual([]);
    expect([...origins], 'third-party requests').toEqual([new URL(baseURL!).origin]);
  });
}

test('every internal link and anchor resolves', async ({ page, request }) => {
  const targets = new Set<string>();
  for (const route of ROUTES) {
    await page.goto(route);
    for (const href of await page.$$eval('a[href]', (as) => as.map((a) => (a as HTMLAnchorElement).href))) targets.add(href);
  }
  for (const href of targets) {
    const u = new URL(href);
    if (u.hostname !== '127.0.0.1') continue;
    // the scan is another app, and #example is a command to it, not an anchor. Without public/scan there is nothing to ask.
    if (u.pathname.endsWith('/taarpud-site/scan/')) {
      if (existsSync(`${DIST}/scan/index.html`)) expect(await (await request.get(u.pathname)).text(), href).toBe(readFileSync(`${DIST}/scan/index.html`, 'utf8'));
      continue;
    }
    expect((await request.get(u.origin + u.pathname)).status(), href).toBe(200);
    if (!u.hash) continue;
    await page.goto(href);
    await expect(page.locator(u.hash), href).toHaveCount(1);
  }
});

test('anchors that existed before are still there', async ({ page }) => {
  for (const [route, ids] of [
    ['shadow-ai/', ['pricing', 'process', 'example', 'contact']],
    ['de-scoping-sprint/', ['pricing', 'process', 'example', 'contact']],
    ['deal-unblocker/', ['pricing', 'process', 'example', 'contact']],
    ['crash-test/', ['pricing', 'process', 'example', 'contact']],
    ['legal/', ['impressum', 'privacy', 'not-legal-advice', 'contact']],
  ] as const) {
    await page.goto(route);
    for (const id of ids) await expect(page.locator(`#${id}`), `${route}#${id}`).toHaveCount(1);
  }
});

test.describe('axe with motion allowed', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' } });
  for (const route of ROUTES) {
    test(`${slug(route)}: clean with animations on`, async ({ page }) => {
      await page.goto(route);
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1200); // entrance animations settle
      expect(await violations(page)).toEqual([]);
    });
  }
});

test.describe('prerendered HTML', () => {
  for (const route of ROUTES) {
    test(`${slug(route)}: h1 and language are in the static HTML`, async ({ page, request }) => {
      await page.goto(route);
      const h1 = ((await page.locator('h1').textContent()) ?? '').trim();
      const html = await (await request.get(route)).text();
      const raw = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1].replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#x27;/g, "'");
      expect(raw).toBe(h1);
      const lang = route.startsWith('de/') ? 'de' : 'en';
      expect(html).toContain(`<html lang="${lang}">`);
      expect(html).toMatch(/<link rel="canonical" href="[^"]*" \/>/);
      expect(html.match(/<link rel="alternate" hreflang="(en|de|x-default)"/g) ?? []).toHaveLength(GERMAN ? 3 : 0);
      const canonical = html.match(/rel="canonical" href="([^"]*)"/)![1];
      expect(canonical.endsWith(route ? `/${route}` : '/taarpud-site/')).toBe(true);
    });
  }
});

test.describe('keyboard', () => {
  const press = async (page: Page) => {
    await page.keyboard.press('Tab');
    return page.evaluate(() => (document.activeElement as HTMLElement).innerText.trim() || document.activeElement!.getAttribute('aria-label'));
  };

  const BAR = ['Shadow AI Scan', 'Expert sprints', 'Read the guide', ...(GERMAN ? ['Deutsch'] : []), 'Scan your app list'];

  test('home: skip link, the top bar, then the two buttons of the first screen', async ({ page }) => {
    await page.goto('');
    expect(await press(page)).toBe('Skip to the content');
    expect(await press(page)).toBe('Taarpud');
    for (const name of BAR) expect(await press(page)).toBe(name);
    expect(await press(page)).toBe('Scan your app list');
    expect(await press(page)).toBe('Open an example in the scan');
  });

  test('top bar: the sprint menu opens with the keyboard, Escape closes it and returns to it', async ({ page }) => {
    await page.goto('shadow-ai/');
    for (let i = 0; i < 4; i++) await press(page);
    await page.keyboard.press('Enter');
    const items = page.locator('.bp-nav-wide details a');
    await expect(items).toHaveCount(3);
    await expect(items.first()).toBeVisible();
    expect(await press(page)).toBe('De-scoping sprint');
    await page.keyboard.press('Escape');
    await expect(items.first()).toBeHidden();
    await expect(page.locator('.bp-nav-wide summary')).toBeFocused();
  });

  test('phone: logo, button and one menu with every link', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('');
    const bar = page.locator('.bp-nav');
    await expect(bar.locator(':is(a, summary):visible')).toHaveCount(3);
    await bar.locator('summary:visible').click();
    for (const name of ['Shadow AI Scan', 'De-scoping sprint', 'Deal Unblocker', 'Crash-Test', 'Read the guide', ...(GERMAN ? ['Deutsch'] : [])]) {
      await expect(bar.getByRole('link', { name })).toBeVisible();
    }
    expect(await violations(page)).toEqual([]);
    await bar.getByRole('link', { name: 'Deal Unblocker' }).click();
    await expect(page).toHaveURL(/deal-unblocker\/$/);
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });
    test('the menus still open', async ({ page }) => {
      await page.goto('');
      await page.locator('.bp-nav-wide summary').click();
      await expect(page.locator('.bp-nav-wide').getByRole('link', { name: 'Crash-Test' })).toBeVisible();
    });
  });

  test('every focusable element shows a focus ring and is reachable', async ({ page }) => {
    for (const route of PAGES) {
      await page.goto(route);
      // roving buttons (tabindex -1) are reached with the arrow keys, see interactions.spec.ts
      const total = await page.locator(':is(a[href], button, summary, [tabindex="0"]):not([tabindex="-1"]):visible').count();
      const seen = new Set<number>();
      for (let i = 0; i < total + 2; i++) {
        await page.keyboard.press('Tab');
        const hit = await page.evaluate(() => {
          const e = document.activeElement as HTMLElement;
          return { i: [...document.querySelectorAll('*')].indexOf(e), ring: getComputedStyle(e).outlineStyle, tag: e.tagName };
        });
        if (hit.tag === 'BODY') break;
        expect(hit.ring, `${route}: ${hit.tag}`).not.toBe('none');
        seen.add(hit.i);
      }
      expect(seen.size, route).toBe(total);
    }
  });
});

test('nothing is stored in the browser', async ({ page }) => {
  await page.goto('');
  await page.getByRole('link', { name: 'Shadow AI Scan', exact: false }).first().click();
  await expect(page).toHaveURL(/shadow-ai\/$/);
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length + document.cookie.length)).toBe(0);
});

test('language switch goes between a route and its /de/ twin', async ({ page }) => {
  test.skip(!GERMAN, 'German is hidden');
  await page.goto('crash-test/');
  await page.getByRole('link', { name: 'Deutsch' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  await expect(page).toHaveURL(/\/de\/crash-test\/$/);
  await expect(page.locator('h1')).toHaveCount(1);
  await page.getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL(/taarpud-site\/crash-test\/$/);
});

test('client-side navigation: the top bar walks the pages without a reload, focus moves to the new content', async ({ page }) => {
  await page.goto('shadow-ai/');
  await page.evaluate(() => ((window as unknown as { mark: number }).mark = 1));
  for (const [name, path] of [['De-scoping sprint', 'de-scoping-sprint'], ['Deal Unblocker', 'deal-unblocker'], ['Crash-Test', 'crash-test']]) {
    await page.locator('.bp-nav-wide summary').click();
    await page.locator('.bp-nav-wide').getByRole('link', { name }).click();
    await expect(page).toHaveURL(new RegExp(`${path}/$`));
    await expect(page.locator('#main')).toBeFocused();
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('.bp-nav-wide details')).not.toHaveAttribute('open', /.*/);
  }
  await page.locator('.bp-nav-home').click();
  await expect(page).toHaveURL(/taarpud-site\/$/);
  expect(await page.evaluate(() => (window as unknown as { mark?: number }).mark)).toBe(1);
});

test('Manrope and IBM Plex Mono come from this site', async ({ page }) => {
  await page.goto('');
  const loaded = await page.evaluate(async () => {
    await document.fonts.load('700 24px "Manrope Variable"');
    await document.fonts.load('400 14px "IBM Plex Mono"');
    return [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, ''));
  });
  expect(loaded).toEqual(expect.arrayContaining(['Manrope Variable', 'IBM Plex Mono']));
});

test('the scan and example buttons open the scan published with the site, in the same tab', async ({ page }) => {
  await page.goto('');
  for (const [name, want] of [['Scan your app list', '/taarpud-site/scan/'], ['Open an example in the scan', '/taarpud-site/scan/#example']] as const) {
    const links = await page.getByRole('link', { name }).evaluateAll((as) => as.map((a) => [a.getAttribute('href'), a.getAttribute('target')]));
    expect(links.length, name).toBeGreaterThan(0);
    for (const link of links) expect(link, name).toEqual([want, null]);
  }
});

for (const link of ['.bp-nav-scan', '.bp-contact-cta a[href$="#example"]']) {
  test(`${link}: the way into the scan is a full page load, not the site's router`, async ({ page }) => {
    await page.goto('guide/');
    await page.evaluate(() => ((window as unknown as { mark: number }).mark = 1));
    await page.locator(link).click();
    await expect(page).toHaveURL(/\/taarpud-site\/scan\/(#example)?$/);
    await expect.poll(() => page.evaluate(() => (window as unknown as { mark?: number }).mark)).toBeUndefined();
  });
}

test('every sample result carries the best-effort line, English inside German pages', async ({ page }) => {
  // home: the pictures of states 2 to 4 and the table; shadow AI: the opening picture, the rows and the still picture of
  // each state of its story; a sprint: what leads there, the still picture of every step and the detailed figure
  // (without WebGL, as here, the stills are what shows)
  for (const [route, results] of [['', 4], ['de/', 4], ['shadow-ai/', 5], ['de/shadow-ai/', 5], ['de-scoping-sprint/', 8], ['de/de-scoping-sprint/', 8], ['deal-unblocker/', 8], ['crash-test/', 7]] as const) {
    if (!shown(route)) continue;
    await page.goto(route);
    const lines = page.getByText('Best-effort engineering analysis — legal sign-off required', { exact: false }).filter({ visible: true });
    await expect(lines, route).toHaveCount(results);
    for (const line of await lines.all()) expect(await line.evaluate((e) => e.closest('[lang]')!.getAttribute('lang')), route).toBe('en');
  }
});

test('the dropped design is not in the built bundle', async () => {
  const bundle = readdirSync(`${DIST}/assets`)
    .filter((f) => /\.(js|css)$/.test(f))
    .map((f) => readFileSync(`${DIST}/assets/${f}`, 'utf8'))
    .join('');
  for (const mark of ['Archivo', 'cloth-counts', 'data-theme', 'menu-button']) expect(bundle.includes(mark), mark).toBe(false);
});

test('the language switch keeps the anchor the page was opened with', async ({ page }) => {
  test.skip(!GERMAN, 'German is hidden');
  await page.goto('de-scoping-sprint/#pricing');
  await expect(page.getByRole('link', { name: 'Deutsch' })).toHaveAttribute('href', /\/de\/de-scoping-sprint\/#pricing$/);
});

test('the guide keeps the section when the language is switched', async ({ page }) => {
  test.skip(!GERMAN, 'German is hidden');
  await page.goto('guide/');
  const ids = await page.locator('.guide-body :is(h2, h3)').evaluateAll((hs) => hs.map((h) => h.id));
  const id = ids[ids.length - 2];
  await page.goto(`guide/#${id}`);
  await page.getByRole('link', { name: 'Deutsch' }).click();
  await expect(page).toHaveURL(new RegExp(`/de/guide/#${id}$`));
  await expect(page.locator(`#${id}`)).toBeInViewport();
  await page.getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL(new RegExp(`taarpud-site/guide/#${id}$`));
  await expect(page.locator(`#${id}`)).toBeInViewport();
});

test('the German guide shows no markup, and marks the English best-effort line', async ({ page }) => {
  test.skip(!GERMAN, 'German is hidden');
  await page.goto('de/guide/');
  await expect(page.locator('main')).not.toContainText('<span');
  await expect(page.locator('.guide-body span[lang="en"]').filter({ hasText: 'Best-effort engineering analysis' })).toHaveCount(1);
});

test('headings keep their words whole; they hyphenate only below 360 px', async ({ page }) => {
  for (const route of ROUTES) {
    await page.goto(route);
    for (const width of [360, 375, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const split = await page.evaluate(async () => {
        await document.fonts.ready;
        const out: string[] = [];
        for (const h of document.querySelectorAll('h1, h2, h3, h4')) {
          if (getComputedStyle(h).hyphens === 'auto') out.push(`hyphens: auto on ${h.tagName}`);
          const walk = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
          for (let node = walk.nextNode(); node; node = walk.nextNode()) {
            if (node.parentElement!.closest('.sr-only')) continue;
            // a break after a written hyphen or a slash is an ordinary one
            for (const m of node.textContent!.matchAll(/[^\s\-\/]+/g)) {
              const range = document.createRange();
              range.setStart(node, m.index);
              range.setEnd(node, m.index + m[0].length);
              const lines = new Set([...range.getClientRects()].filter((r) => r.width > 0).map((r) => Math.round(r.top)));
              if (lines.size > 1) out.push(m[0]);
            }
          }
        }
        return out;
      });
      expect.soft(split, `${route} at ${width}`).toEqual([]);
    }
  }
  await page.goto('');
  await page.setViewportSize({ width: 320, height: 700 });
  await expect(page.locator('h1')).toHaveCSS('hyphens', 'auto');
});

test('phone: the replay button stays one line, a count label stays under its number', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(`${LONGEST}crash-test/`);
  expect((await page.locator('.er-replay').boundingBox())!.height).toBeLessThan(48);
  await page.goto(`${LONGEST}deal-unblocker/`);
  const gaps = await page.locator('.story-statuses li').first().evaluate((li) => li.querySelector('span:last-child')!.getBoundingClientRect().left - li.querySelector('b')!.getBoundingClientRect().right);
  expect(gaps).toBeLessThan(16);
});

test('anchors of the old site still land on their section', async ({ page }) => {
  for (const [route, ids] of [
    ['', ['hub', 'bp-contact-h']],
    ['shadow-ai/', ['bp-h1', 'bp-problem', 'bp-process', 'bp-example', 'bp-deliv', 'bp-pricing', 'bp-faq', 'bp-contact-h']],
    ...['de-scoping-sprint/', 'deal-unblocker/', 'crash-test/'].map(
      (r) => [r, ['bp-h1', 'bp-problem', 'bp-process', 'bp-example', 'bp-deliv', 'bp-pricing', 'bp-faq', 'bp-contact-h']] as const,
    ),
  ] as const) {
    await page.goto(route);
    for (const id of ids) await expect(page.locator(`#${id}`), `${route}#${id}`).toHaveCount(1);
  }
});

test('the privacy page names the one thing the older demo stores, and German lines are not marked English', async ({ page }) => {
  await page.goto(`${LONGEST}legal/`);
  await expect(page.locator('#privacy')).toContainText('session storage');
  await expect(page.locator('#privacy')).not.toContainText('Nothing is stored in your browser: no cookies');
  const lang = (text: string) => page.getByText(text, { exact: false }).first().evaluate((e) => e.closest('[lang]')!.getAttribute('lang'));
  for (const german of ['Angaben gemäß', 'Vertreten durch', 'Umsatzsteuer-Identifikationsnummer', 'Verantwortlich für den Inhalt']) {
    expect(await lang(german), german).toBe('de');
  }
});
