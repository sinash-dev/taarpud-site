/** The other pages in the language of the home page: first screen, the five days as a picture, length, fallbacks. */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { shown } from './routes';
import { SPRINT_STATES } from './sprints';

/** one quiet "Sample data" marks every example */
const SAMPLE = /sample data/i;
const SPRINTS = ['de-scoping-sprint/', 'deal-unblocker/', 'crash-test/'] as const;
const BOTH = [...SPRINTS, ...SPRINTS.map((s) => `de/${s}`)].filter(shown);
/** every page with a pinned picture */
const STORIES = [...BOTH, ...['shadow-ai/', 'de/shadow-ai/'].filter(shown)];
test.use({ launchOptions: { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } });
test.describe.configure({ mode: 'parallel', timeout: 240_000 });

const story = (page: Page) => page.locator('.story');
const toState = async (page: Page, state: number) => {
  await page.evaluate((state) => {
    const chapters = [...document.querySelectorAll('.chapter')];
    const stage = document.querySelector<HTMLElement>('.story-stage')!;
    const section = document.querySelector<HTMLElement>('.story')!;
    const top = section.getBoundingClientRect().top + scrollY;
    const y = innerWidth >= 900
      ? top + (state * (section.offsetHeight - stage.offsetHeight)) / (chapters.length - 1)
      : chapters[state].getBoundingClientRect().top + scrollY - stage.offsetHeight - parseFloat(getComputedStyle(stage).top);
    scrollTo({ top: y, behavior: 'instant' });
  }, state);
  await expect(story(page)).toHaveAttribute('data-progress', state.toFixed(2), { timeout: 30_000 });
  await expect(story(page)).toHaveAttribute('data-renderer', 'webgl', { timeout: 30_000 });
};

for (const [width, height] of [[1440, 900], [1280, 720], [375, 812]] as const) {
  for (const route of BOTH) {
    test(`${route} ${width}x${height}: the first screen shows the headline, the main button and what leads here`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(route);
      await expect(page.locator('h1')).toBeInViewport({ ratio: 1 });
      await expect(page.locator('.bp-lead .bp-btn-solid')).toBeInViewport({ ratio: 1 });
      await expect(page.locator('.bp-lead-find .bp-finding-label')).toBeInViewport({ ratio: 1 });
      for (const item of await page.locator('.bp-lead-find .row-found, .bp-lead-find .bp-asked li').all()) await expect(item).toBeInViewport({ ratio: 1 });
      await expect(page.locator('.bp-lead-find .bp-finding-label')).toContainText(SAMPLE);
      await expect(page.locator('.bp-lead .bp-open-cta a[href="#example"]')).toHaveCount(1);
      await expect(page.locator('body')).not.toContainText(/sign-off required/i);
    });
  }
}

for (const [width, height, screens] of [[1440, 900, 9], [375, 812, 12]] as const) {
  // the sprint pages carry the problem, why us and every question since the sales texts: about ten screens
  const sprintScreens = width >= 900 ? 11 : 15;
  for (const route of STORIES) {
    // the spec gives the limit for the sprint pages; a German line is longer, and gets a tenth on top
    // Shadow AI shows its cases and offers as large blocks
    const own = route.includes('shadow-ai') ? (width < 900 ? 14 : 10) : sprintScreens;
    const limit = route.startsWith('de/') ? own * 1.1 : own;
    test(`${route} ${width} wide: at most ${limit.toFixed(1)} screens long`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(route);
      await page.waitForTimeout(800);
      expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(limit * height);
    });
  }
}

for (const route of STORIES) {
  for (const [width, height] of [[1440, 900], [375, 812]] as const) {
    test(`${route} ${width}x${height}: each step is one state of the picture, forwards and back`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(route);
      const states = SPRINT_STATES[route.replace(/^de\//, '')];
      await expect(page.locator('.chapter')).toHaveCount(states);
      for (const state of [...Array(states).keys(), states - 2, 0]) {
        await toState(page, state);
        await expect(story(page)).toHaveAttribute('data-state', String(state));
        if (width >= 900) await expect(page.locator('.chapter-text').nth(state)).toBeInViewport({ ratio: 0.99 });
        else await expect(page.locator('.chapter').nth(state).locator('.chapter-text :is(h2, h3)').last()).toBeInViewport({ ratio: 1 });
        await expect(page.locator('.story-strip').getByText(SAMPLE), `state ${state}`).toBeInViewport({ ratio: 1 });
        // what a reader who only skims takes from the step
        if (width >= 900 && !route.includes('shadow-ai')) await expect(page.locator('.story-hand-what').nth(state)).toBeInViewport({ ratio: 1 });
      }
    });
  }

  test(`${route}: exactly one complete text at every scroll position of the pinned part; labels stay in the picture`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(route);
    await toState(page, 0);
    const [from, to] = await story(page).evaluate((s) => [s.getBoundingClientRect().top + scrollY, s.getBoundingClientRect().top + scrollY + (s as HTMLElement).offsetHeight - innerHeight]);
    const wrong: string[] = [];
    for (let y = from; ; y = Math.min(to, y + 110)) {
      await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y);
      await page.waitForTimeout(300);
      const bad = await page.evaluate(() => {
        const shown = [...document.querySelectorAll('.chapter')].filter((c) => Number(getComputedStyle(c).opacity) > 0.02);
        const r = shown[0]?.querySelector('.chapter-text')!.getBoundingClientRect();
        const out: string[] = shown.length === 1 && r!.top >= 64 && r!.bottom <= innerHeight ? [] : [`${shown.length} texts, ${r?.top}..${r?.bottom}`];
        const canvas = document.querySelector('.story-canvas')!.getBoundingClientRect();
        for (const tag of document.querySelectorAll<HTMLElement>('.story-tags [data-on="true"]')) {
          const t = tag.getBoundingClientRect();
          if (t.left < canvas.left - 1 || t.right > innerWidth - 16) out.push(`label outside: ${tag.textContent}`);
        }
        return out;
      });
      wrong.push(...bad.map((b) => `${Math.round(y)}: ${b}`));
      if (y === to) break;
    }
    expect(wrong).toEqual([]);
  });

  test(`${route}: every label of every state is shown, none dropped for lack of room`, async ({ page }) => {
    for (const [width, height] of [[1440, 900], [1280, 720], [960, 700]] as const) {
      await page.setViewportSize({ width, height });
      await page.goto(route);
      const states = SPRINT_STATES[route.replace(/^de\//, '')];
      for (let state = 0; state < states; state++) {
        await toState(page, state);
        await page.waitForTimeout(400);
        const listed = await page.locator('.chapter').nth(state).locator('.story-marks li').count();
        if (unlabelled(route, state)) expect(listed, `state ${state}`).toBe(0);
        else expect(listed, `state ${state}`).toBeGreaterThan(0);
        await expect(page.locator('.story-tag[data-on="true"]'), `${width}, state ${state}`).toHaveCount(listed);
      }
    }
  });

  test(`${route}: axe is clean in every state, and no text is under 12px`, async ({ page }) => {
    await page.goto(route);
    const states = SPRINT_STATES[route.replace(/^de\//, '')];
    for (let state = 0; state < states; state++) {
      await toState(page, state);
      await page.waitForTimeout(500);
      // the attack replay types itself out, each line fading in: contrast is judged on the finished lines
      await expect(page.locator('.er-step[data-shown="false"]')).toHaveCount(0);
      await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished)));
      const found = (await new AxeBuilder({ page }).analyze()).violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(', ')}`);
      expect(found, `state ${state}`).toEqual([]);
    }
    for (const width of [1440, 375]) {
      await page.setViewportSize({ width, height: 812 });
      await page.waitForTimeout(600);
      const small = await page.evaluate(() =>
        [...document.querySelectorAll('body *')]
          .filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim()) && parseFloat(getComputedStyle(e).fontSize) < 12 && e.checkVisibility())
          .map((e) => `${e.tagName}.${e.getAttribute('class')} ${getComputedStyle(e).fontSize}`),
      );
      expect(small, `${width}`).toEqual([]);
    }
  });
}

/** the free triage: no labels on the blocks, the count table with its block icons says what they are */
const unlabelled = (route: string, state: number) => route.endsWith('deal-unblocker/') && state === 0;

/** every step as a normal page: its text, a still picture, its labels as a list, the sample mark */
const asPage = async (page: Page, route: string) => {
  const states = SPRINT_STATES[route];
  await expect(page.locator('.chapter')).toHaveCount(states);
  for (let state = 0; state < states; state++) {
    const chapter = page.locator('.chapter').nth(state);
    await expect(chapter.locator('.chapter-text :is(h2, h3)').last()).toBeVisible();
    await expect(chapter.locator('.chapter-still > svg')).toBeVisible();
    expect(await chapter.locator('.chapter-still > svg polygon').count()).toBeGreaterThan(0);
    if (!unlabelled(route, state)) await expect(chapter.locator('.story-marks li').first()).toBeVisible();
    else {
      await expect(chapter.locator('.story-marks li')).toHaveCount(0);
      await expect(chapter.locator('.story-statuses .story-key svg')).toHaveCount(5);
    }
    await expect(chapter.getByText(SAMPLE).filter({ visible: true }).first()).toBeVisible();
  }
  await expect(page.locator('.story canvas')).toHaveCount(0);
};

for (const route of [...SPRINTS, 'shadow-ai/']) {
  test.describe(`${route} without the moving picture`, () => {
    test.describe('reduced motion', () => {
      test.use({ contextOptions: { reducedMotion: 'reduce' } });
      test('is a normal page', async ({ page }) => {
        await page.goto(route);
        await page.waitForTimeout(800);
        await asPage(page, route);
      });
    });
    test.describe('no JavaScript', () => {
      test.use({ javaScriptEnabled: false });
      test('is a normal page', async ({ page }) => {
        await page.goto(route);
        await asPage(page, route);
      });
    });
  });
}

test('de-scoping: 78 obligations, then 52, the rest subject to counsel; in both languages', async ({ page }) => {
  for (const [route, unit, words] of [['de-scoping-sprint/', 'obligations', '26 can fall away with this design, subject to counsel.'], ['de/de-scoping-sprint/', 'Pflichten', '26 entfallen, vorbehaltlich der Prüfung durch die Rechtsberatung.']] as const) {
    if (!shown(route)) continue;
    await page.goto(route);
    const chapter = (n: number) => page.locator('.chapter').nth(n);
    await expect(chapter(2).locator('[data-count="standing"]')).toHaveText(`78 ${unit}`);
    for (const n of [3, 4, 5]) {
      await expect(chapter(n).locator('[data-count="standing"]')).toHaveText(`52 ${unit}`);
      await expect(chapter(n).locator('.story-total')).toContainText(words);
    }
    for (const n of [0, 1, 2]) await expect(chapter(n)).not.toContainText(words);
  }
});

test('de-scoping: day 3 strikes the old count through beside the new one, and only day 3', async ({ page }) => {
  await page.goto('de-scoping-sprint/');
  await expect(page.locator('.chapter').nth(3).locator('.story-total s')).toHaveText('78');
  await expect(page.locator('.story-total s')).toHaveCount(1);
});

for (const route of SPRINTS) {
  test(`${route}: five questions are shown, the others open behind one line`, async ({ page }) => {
    await page.goto(route);
    await expect(page.locator('.bp-faq .bp-acc-row').filter({ visible: true })).toHaveCount(5);
    await page.getByText('More questions').click();
    await expect.poll(() => page.locator('.bp-faq .bp-acc-row').filter({ visible: true }).count()).toBeGreaterThan(5);
  });
}

test('deal unblocker: the counts of every step add up to the 145 questions', async ({ page }) => {
  await page.goto('deal-unblocker/');
  for (let n = 0; n < SPRINT_STATES['deal-unblocker/']; n++) {
    const counts = (await page.locator('.chapter').nth(n).locator('.story-statuses b').allTextContents()).map(Number);
    expect(counts.reduce((a, b) => a + b, 0), `state ${n}`).toBe(145);
  }
});

test('shadow AI: the story has three states, and the last one names the three cases with their status', async ({ page }) => {
  for (const route of ['shadow-ai/', 'de/shadow-ai/'].filter(shown)) {
    await page.goto(route);
    await expect(page.locator('.chapter')).toHaveCount(3);
    const cases = await page.locator('.cases > li').evaluateAll((items) =>
      items.map((c) => ({ app: c.querySelector('.case-line span')!.textContent!, status: c.querySelector('.case-line strong')!.textContent! })));
    expect(cases).toHaveLength(3);
    for (const state of [0, 1, 2]) {
      await toState(page, state);
      await page.waitForTimeout(500);
      await expect(page.locator('.story-tag-flag[data-on="true"]')).toHaveCount(state === 2 ? 2 : 0);
      if (state < 2) continue;
      for (const { app, status } of cases) {
        const tag = page.locator('.story-tag[data-on="true"]').filter({ hasText: app });
        await expect(tag.locator('strong')).toBeInViewport({ ratio: 1 });
        await expect(tag).toContainText(status);
      }
    }
  }
});

test('shadow AI: the three case blocks lie dark until they are reached; without motion they stand', async ({ page }) => {
  await page.goto('shadow-ai/');
  await expect(page.locator('.case-block').first()).toHaveAttribute('data-up', '0.00');
  for (const block of await page.locator('.case-block').all()) {
    await block.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await expect(block).toHaveAttribute('data-up', '1.00', { timeout: 10_000 });
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  for (const block of await page.locator('.case-block').all()) await expect(block).toHaveAttribute('data-up', '1.00');
});

test('shadow AI: the AI among the bought apps lights up once; without motion it is lit from the start', async ({ page }) => {
  await page.goto('shadow-ai/');
  const lit = () => page.locator('.reg-live polygon[fill="#ff5a4c"]').count();
  await expect(page.locator('.reg-live')).toHaveAttribute('data-progress', '2.00', { timeout: 20_000 });
  expect(await lit()).toBeGreaterThan(0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await expect(page.locator('.reg-live')).toHaveAttribute('data-progress', '2.00', { timeout: 2000 });
});

test.describe('shadow AI and 404 without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('the pictures show their end', async ({ page }) => {
    await page.goto('shadow-ai/');
    await expect(page.locator('.reg-live')).toBeVisible();
    expect(await page.locator('.bp-lead-picture svg:visible polygon[fill="#ff5a4c"]').count()).toBeGreaterThan(0);
    await page.goto('404.html');
    await expect(page.locator('.bp-lost-logo svg')).toBeVisible();
  });
});

test('404: the logo misses exactly one block', async ({ page }) => {
  await page.goto('404.html');
  await expect(page.locator('.bp-lost-logo svg g')).toHaveCount(41);
});
