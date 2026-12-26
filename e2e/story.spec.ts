/** The home page's scene: scroll drives five states of 42 blocks; without motion it is a page with still pictures. */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { SAMPLE_APPS, countSample } from '../src/data/sample';
import { GERMAN, LONGEST, shown } from './routes';

const SAMPLE = 'Sample data';
const HEADINGS = [
  'There is more AI in your company than your AI register shows.', 'Start with the inventory you already have',
  'Your EU AI Act exposure, red flags first', 'Attested by those who own the process', 'An AI register you can defend',
];
test.use({ launchOptions: { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } });
// software rendering is slow
test.describe.configure({ timeout: 180_000 });

const story = (page: Page) => page.locator('.story-home');
/** the labels in the picture that are shown right now */
const LABELS = '.story-tags > div[data-on="true"]';

/** scroll to the place where a state (or a point between two) is settled */
const toState = (page: Page, state: number) =>
  page.evaluate((state) => {
    const chapters = [...document.querySelectorAll('.story-home .chapter')];
    const stage = document.querySelector<HTMLElement>('.story-stage')!;
    const section = document.querySelector<HTMLElement>('.story-home')!;
    const at = (i: number) => {
      // wide: text and picture are pinned, one equal step of scrolling per state
      if (innerWidth >= 900) return section.offsetTop + (i * (section.offsetHeight - stage.offsetHeight)) / 4;
      return i === 0 ? 0 : chapters[i].getBoundingClientRect().top + scrollY - stage.offsetHeight - parseFloat(getComputedStyle(stage).top);
    };
    const i = Math.floor(state);
    scrollTo({ top: at(i) + (state > i ? (at(i + 1) - at(i)) * (state - i) : 0), behavior: 'instant' });
  }, state);
const goTo = async (page: Page, state: number) => {
  await toState(page, state);
  await expect(story(page)).toHaveAttribute('data-progress', state.toFixed(2), { timeout: 30_000 });
};
const live = async (page: Page, route = '') => {
  await page.goto(route);
  await expect(story(page)).toHaveAttribute('data-renderer', 'webgl', { timeout: 30_000 });
};

/** is there a line of real text on the screen, below the top bar and not behind the pinned picture? */
const textOnScreen = (page: Page) =>
  page.evaluate(() => {
    const stage = document.querySelector<HTMLElement>('.story-stage');
    const pinned = stage && innerWidth < 900 && getComputedStyle(stage).display !== 'none' ? stage.getBoundingClientRect() : null;
    const walk = document.createTreeWalker(document.querySelector('main')!.parentElement!, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const el = n.parentElement!;
      if (n.textContent!.trim().length < 3 || el.closest('.bp-nav, .sr-only, .skip, [aria-hidden="true"], script, style')) continue;
      if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      for (const r of range.getClientRects()) {
        if (r.width < 20 || r.top < 64 || r.bottom > innerHeight) continue;
        if (pinned && r.top < pinned.bottom && !el.closest('.story-stage, .story-foot')) continue;
        return true;
      }
    }
    return false;
  });

test.describe('the moving scene', () => {
  test.describe.configure({ mode: 'serial' });

  for (const [width, height] of [[1440, 900], [1280, 720], [375, 812]] as const) {
    test(`${width}x${height}: scrolling picks the state, forwards and backwards; each reads in one screen`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await live(page);
      for (const state of [0, 1, 2, 3, 4, 3, 2, 1, 0]) {
        await goTo(page, state);
        await expect(story(page)).toHaveAttribute('data-state', String(state));
        await expect(page.locator('.story-home .chapter').nth(state).locator('h1, h2')).toHaveText(HEADINGS[state]);
        await expect(page.locator('.story-home .chapter').nth(state).locator('h1, h2')).toBeInViewport({ ratio: 1 });
        if (width >= 900) {
          // the whole chapter text is on the screen
          await expect(page.locator('.story-home .chapter-text').nth(state)).toBeInViewport({ ratio: 0.99 });
        }
        const line = page.locator('.story-home .story-strip').getByText(SAMPLE);
        if (state >= 1) await expect(line, `state ${state}`).toBeInViewport({ ratio: 1 });
        else await expect(line).toBeHidden();
      }
    });
  }

  test('the sample tag stays all the way from state 1 to state 4', async ({ page }) => {
    await live(page);
    for (const state of [1, 1.5, 2, 2.5, 3, 3.5, 4]) {
      await toState(page, state);
      await expect(page.locator('.story-home .story-strip').getByText(SAMPLE)).toBeInViewport({ ratio: 1 });
    }
  });

  for (const [width, height] of [[1440, 900], [375, 812]] as const) {
    test(`${width} wide: no screen without text anywhere on the page, no sideways scrolling`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await live(page);
      const end = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      const empty: number[] = [];
      for (let y = 0; ; y = Math.min(end, y + 180)) {
        await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y);
        // one step's text gives way to the next within 200 ms
        await page.waitForTimeout(220);
        if (!(await textOnScreen(page))) empty.push(y);
        if (y === end) break;
      }
      expect(empty).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    });
  }

  test('320 and 768 wide: the live page does not scroll sideways', async ({ page }) => {
    for (const width of [320, 768]) {
      await page.setViewportSize({ width, height: 800 });
      await live(page, LONGEST);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${width}`).toBe(0);
    }
  });

  for (const route of ['', 'de/'].filter(shown)) {
    test(`${route || 'en'}: the labels of state 2 name both red flags and touch neither each other nor the text`, async ({ page }) => {
      for (const [width, height] of [[1440, 900], [1280, 720], [960, 700]] as const) {
        await page.setViewportSize({ width, height });
        await live(page, route);
        for (const state of [1, 2, 3, 4]) {
          await goTo(page, state);
          await page.waitForTimeout(600);
          const clashes = await page.evaluate((labels) => {
            const boxes = [...document.querySelectorAll<HTMLElement>(`${labels}, .chapter-text > :not(.story-listed):not(.story-said), .story-strip > *`)]
              .filter((e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && e.getBoundingClientRect().width > 2)
              .map((e) => ({ r: e.getBoundingClientRect(), t: e.textContent!.slice(0, 30), tag: e.closest('.story-tags') !== null }));
            const out: string[] = [];
            for (const a of boxes) for (const b of boxes) {
              if (a === b || !a.tag) continue;
              if (a.r.left < b.r.right && b.r.left < a.r.right && a.r.top < b.r.bottom && b.r.top < a.r.bottom) out.push(`${a.t} / ${b.t}`);
              const margin = Math.min(48, Math.max(20, innerWidth * 0.04));
              if (a.r.left < 0 || a.r.right > document.documentElement.clientWidth - margin + 1) out.push(`${a.t} crosses the page margin`);
            }
            return out;
          }, LABELS);
          expect(clashes, `${width}, state ${state}`).toEqual([]);
          // the check above must have had labels to look at: none is named before state 2
          if (state >= 2) expect(await page.locator(LABELS).count(), `${width}, state ${state}`).toBeGreaterThan(0);
          if (state === 2) {
            const flags = page.locator('.story-tag-flag');
            await expect(flags).toHaveCount(countSample().flag);
            for (const flag of await flags.all()) await expect(flag).toBeVisible();
          }
          if (state === 3) await expect(page.locator('.story-tag-ask[data-on="true"]')).toHaveCount(3);
        }
      }
    });
  }

  /** the chapters whose text can be seen at all, and whether that text is whole on the screen */
  const shownTexts = (page: Page) =>
    page.locator('.story-home .chapter').evaluateAll((all) =>
      all.flatMap((c, i) => {
        if (Number(getComputedStyle(c).opacity) < 0.02) return [];
        const r = c.querySelector('.chapter-text')!.getBoundingClientRect();
        return [{ i, opacity: Number(getComputedStyle(c).opacity), whole: r.top >= 64 && r.bottom <= innerHeight }];
      }),
    );

  for (const [route, width, height] of [['', 1440, 900], [LONGEST, 1280, 720], ['', 960, 620]] as const) {
    test(`${route || 'en'} ${width}x${height}: exactly one complete text at every scroll position of the scene`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await live(page, route);
      const pinned = await page.evaluate(() => document.querySelector<HTMLElement>('.story-home')!.offsetHeight - innerHeight);
      const wrong: string[] = [];
      for (let y = 0; ; y = Math.min(pinned, y + 110)) {
        await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y);
        await page.waitForTimeout(260); // the change takes 200 ms
        const texts = await shownTexts(page);
        if (texts.length !== 1 || texts[0].opacity < 0.99 || !texts[0].whole) wrong.push(`${y}: ${JSON.stringify(texts)}`);
        if (y === pinned) break;
      }
      expect(wrong).toEqual([]);
    });
  }

  test('all texts are in the page in reading order; a link of a text that is not shown takes no focus', async ({ page }) => {
    await live(page);
    await expect(page.locator('.story-home .chapter :is(h1, h2)')).toHaveText(HEADINGS);
    await goTo(page, 2);
    const reached: string[] = [];
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press('Tab');
      await page.waitForTimeout(100);
      // focusing something near the top scrolls there, which shows the opening again; what matters is focus on a hidden text
      reached.push(await page.evaluate(() => {
        const c = document.activeElement?.closest<HTMLElement>('.chapter');
        return c && c.dataset.shown !== 'true' ? document.activeElement!.textContent! : '';
      }));
    }
    expect(reached.filter(Boolean)).toEqual([]);
    await goTo(page, 2);
    await expect(page.locator('.chapter[data-ch="0"] a[tabindex="-1"]')).toHaveCount(2);
    await goTo(page, 0);
    await expect(page.locator('.chapter-text a[tabindex]')).toHaveCount(0);
  });

  for (const [width, height] of [[1440, 900], [375, 812], [375, 667]] as const) {
    test(`${width}x${height}: no text under 12px anywhere`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await live(page);
      for (const state of [0, 2, 3, 4]) {
        await goTo(page, state);
        const small = await page.evaluate(() =>
          [...document.querySelectorAll('body *')]
            .filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim()) && parseFloat(getComputedStyle(e).fontSize) < 12 && e.checkVisibility())
            .map((e) => `${e.tagName}.${e.getAttribute('class')} ${getComputedStyle(e).fontSize}`),
        );
        expect(small, `state ${state}`).toEqual([]);
      }
    });
  }

  for (const [width, height] of [[375, 812], [375, 667]] as const) {
    test(`${width}x${height}: the main button is whole on the first screen`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await live(page);
      await expect(page.locator('.story-main')).toBeInViewport({ ratio: 1 });
    });
  }

  const narrow = [['', 375, 812], ...(GERMAN ? [['de/', 375, 812] as const] : []), [LONGEST, 375, 667], [LONGEST, 320, 700]] as const;
  for (const [route, width, height] of narrow) {
    test(`${route || 'en'} ${width}x${height}: the blocks end above the lines on the picture on the picture`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await live(page, route);
      for (const state of [2, 3, 4]) {
        await goTo(page, state);
        await page.waitForTimeout(300);
        const lowest = Number(await story(page).getAttribute('data-lowest'));
        const lines = await page.locator('.story-home .story-strip').evaluate((e) => (e as HTMLElement).offsetTop);
        expect(lowest, `state ${state}`).toBeLessThanOrEqual(lines);
      }
    });
  }

  test('a screen too short to hold a text gets the normal page', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 560 });
    await page.goto('');
    await page.waitForTimeout(1000);
    await expect(page.locator('.story canvas')).toHaveCount(0);
    await expect(page.locator('.story-home .chapter-still').first()).toBeVisible();
  });

  test('every count is computed from the 42 apps', async ({ page }) => {
    await live(page);
    const n = countSample();
    await expect(page.locator('.story-home .chapter[data-ch="1"] .story-aside')).toContainText(String(SAMPLE_APPS.length));
    await expect(page.locator('.story-home .chapter[data-ch="2"] .story-aside')).toContainText(`AI in ${n.ai} of ${n.scanned}`);
    await expect(page.locator('.story-home .chapter[data-ch="3"] .story-aside')).toContainText(String(n.ask));
    const groups = (await page.locator('.story-group b').allTextContents()).map(Number);
    expect(groups.reduce((a, b) => a + b, 0)).toBe(SAMPLE_APPS.length);
  });

  test('the canvas stops drawing when nothing moves, and starts again on scroll', async ({ page }) => {
    await live(page);
    await goTo(page, 2);
    await page.waitForTimeout(1500);
    const frames = await story(page).getAttribute('data-frames');
    await page.waitForTimeout(1500);
    expect(await story(page).getAttribute('data-frames')).toBe(frames);
    await goTo(page, 3);
    expect(Number(await story(page).getAttribute('data-frames'))).toBeGreaterThan(Number(frames));
  });

  test('axe is clean in every state', async ({ page }) => {
    await live(page);
    for (const state of [0, 1, 2, 3, 4]) {
      await goTo(page, state);
      await page.waitForTimeout(500);
      const found = (await new AxeBuilder({ page }).analyze()).violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(', ')}`);
      expect(found, `state ${state}`).toEqual([]);
    }
  });
});

/** the page as a normal page: every text, and a still picture for each state */
const asPage = async (page: Page) => {
  await expect(page.locator('h1')).toHaveText(HEADINGS[0]);
  for (const [i, heading] of HEADINGS.entries()) {
    const chapter = page.locator('.story-home .chapter').nth(i);
    await expect(chapter.locator('h1, h2')).toHaveText(heading);
    await expect(chapter.locator('h1, h2')).toBeVisible();
    await expect(chapter.locator('.chapter-still > svg')).toBeVisible();
    expect(await chapter.locator('.chapter-still > svg polygon').count()).toBeGreaterThanOrEqual(SAMPLE_APPS.length * 3);
    if (i >= 1) {
      await expect(chapter.getByText(SAMPLE, { exact: true }).filter({ visible: true })).toBeVisible();
      await expect(chapter.locator('.story-invented')).toBeVisible();
    }
  }
  await expect(page.locator('.story canvas, .hub canvas')).toHaveCount(0);
  await expect(page.locator('.story-listed').first()).toContainText('Meetivar meeting analytics');
  await expect(page.locator('.story-register li')).toHaveCount(5);
  await expect(page.locator('.hub-still')).toBeVisible();
  await expect(page.locator('.hub-go')).toHaveCount(4);
  for (const link of await page.locator('.hub-go').all()) await expect(link).toBeVisible();
};

test.describe('without the moving scene', () => {
  test.describe('reduced motion', () => {
    test.use({ contextOptions: { reducedMotion: 'reduce' } });
    test('shows every text and still picture', async ({ page }) => {
      await page.goto('');
      await page.waitForTimeout(1000);
      await asPage(page);
    });
  });
  test.describe('no JavaScript', () => {
    test.use({ javaScriptEnabled: false });
    test('shows every text and still picture', async ({ page }) => {
      await page.goto('');
      await asPage(page);
    });
  });
  test.describe('no WebGL', () => {
    test('shows every text and still picture, and the labels are plain links', async ({ page }) => {
      await page.addInitScript(() => {
        const get = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
          return type.startsWith('webgl') ? null : (get as (...a: unknown[]) => unknown).call(this, type, ...rest);
        } as typeof get;
      });
      await page.goto('');
      await page.waitForTimeout(1000);
      await asPage(page);
      await page.locator('.hub-go').filter({ hasText: 'Deal Unblocker' }).click();
      await expect(page).toHaveURL(/deal-unblocker\/$/);
    });
  });
});

for (const [width, motion] of [[1440, 'no-preference'], [1440, 'reduce'], [375, 'reduce']] as const) {
  test(`hub, ${width} wide, ${motion}: each sprint stands in one place`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: motion });
    await page.setViewportSize({ width, height: 900 });
    for (const route of ['', 'de/'].filter(shown)) {
      await page.goto(route);
      const hub = page.locator('.hub');
      await expect(hub.locator('.hub-title')).toHaveCount(4);
      for (const item of await hub.locator('li').all()) {
        const name = (await item.locator('.hub-title').textContent())!.replace('→', '').trim();
        await expect(hub.locator('h3, .hub-title').filter({ hasText: name }), name).toHaveCount(1);
        await expect(item.locator('.hub-finding')).toBeVisible();
        await expect(item.locator('.hub-text')).toBeVisible();
        await expect(item.locator('.hub-more')).toBeVisible();
      }
      await expect(hub.locator('ul')).toHaveCount(1);
    }
  });
}

for (const route of ['', 'de/'].filter(shown)) {
  test(`${route || 'en'} 1280x720: all four sprints of the closing hub stand on one screen`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(route);
    await page.locator('#sprints').evaluate((e) => scrollTo({ top: e.getBoundingClientRect().top + scrollY, behavior: 'instant' }));
    await expect(page.locator('.hub h2')).toBeInViewport({ ratio: 1 });
    for (const part of await page.locator('.hub-finding, .hub-title, .hub-more').all()) await expect(part).toBeInViewport({ ratio: 1 });
  });
}

test('375x667: the pinned picture takes at least two fifths of the screen', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await live(page);
  expect((await page.locator('.story-home .story-stage').boundingBox())!.height).toBeGreaterThanOrEqual(0.4 * 667);
});

for (const route of ['', 'de-scoping-sprint/']) {
  test(`${route || 'home'}: the live layout is still there after the page's 8 second safety net`, async ({ page }) => {
    await page.goto(route);
    await page.waitForTimeout(9000);
    await expect(page.locator('html')).toHaveClass(/js-live/);
  });
}

test('three stages: one block moves along as the page scrolls, and each station has its words', async ({ page }) => {
  await live(page);
  const stages = page.locator('.story-stages');
  await expect(stages.locator('.chapter')).toHaveCount(3);
  for (const state of [0, 1, 2, 0]) {
    await stages.evaluate((s, state) => {
      const stage = s.querySelector<HTMLElement>('.story-stage')!;
      scrollTo({ top: s.getBoundingClientRect().top + scrollY + (state * ((s as HTMLElement).offsetHeight - stage.offsetHeight)) / 2, behavior: 'instant' });
    }, state);
    await expect(stages).toHaveAttribute('data-progress', state.toFixed(2), { timeout: 30_000 });
    await expect(stages).toHaveAttribute('data-renderer', 'webgl', { timeout: 30_000 });
    await expect(stages.locator('.chapter').nth(state).locator('h3')).toBeInViewport({ ratio: 1 });
  }
});

test.describe('three stages without movement', () => {
  test.use({ javaScriptEnabled: false });
  test('one connected picture over the three texts', async ({ page }) => {
    await page.goto('');
    await expect(page.locator('.stages-still')).toBeVisible();
    await expect(page.locator('.story-stages .chapter-still > svg').filter({ visible: true })).toHaveCount(0);
    await expect(page.locator('.story-stages h3')).toHaveCount(3);
  });
});
