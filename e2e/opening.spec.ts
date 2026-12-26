/** The opening's core line, the labels beside the blocks, and no wide empty dark around the dashboard. */
import { expect, test, type Page } from '@playwright/test';
import { settle } from './texts';

test.use({ launchOptions: { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } });

for (const [width, height] of [[1440, 900], [1280, 720]] as const) {
  test(`${width}x${height}: the core line is wholly on the first screen, clear of its lower edge`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('');
    await settle(page, 1500);
    const line = page.locator('.core-line');
    await expect(line).toHaveText('You cannot comply with the EU AI Act for AI you do not know you have.');
    await expect(line).toBeInViewport({ ratio: 1 });
    const box = (await line.boundingBox())!;
    expect(height - (box.y + box.height)).toBeGreaterThanOrEqual(12);
    expect(box.y).toBeGreaterThan(height * 0.7);
  });
}

/** scrolls the story to one of its settled states and returns the labels that lie on the rectangle around its blocks */
async function onTheField(page: Page, id: string, state: number) {
  await page.evaluate(([id, state]) => {
    const section = document.getElementById(id as string)!;
    const stage = section.querySelector<HTMLElement>('.story-stage')!;
    const states = section.querySelectorAll('.chapter').length;
    const step = (section.offsetHeight - stage.offsetHeight) / (states - 1);
    scrollTo({ top: section.getBoundingClientRect().top + scrollY + (state as number) * step, behavior: 'instant' });
  }, [id, state] as const);
  await expect(page.locator(`#${id}`)).toHaveAttribute('data-state', String(state));
  await settle(page, 900);
  return page.locator(`#${id}`).evaluate((section: HTMLElement) => {
    const [l, t, r, b] = section.dataset.field!.split(',').map(Number);
    const canvas = section.querySelector('.story-canvas')!.getBoundingClientRect();
    const tags = [...section.querySelectorAll<HTMLElement>('.story-tag[data-on="true"]')];
    return {
      count: tags.length,
      leaders: section.querySelectorAll('.story-leaders path[data-on="true"][d]').length,
      covering: tags.filter((e) => {
        const box = e.getBoundingClientRect();
        return box.left < canvas.left + r && box.right > canvas.left + l && box.top < canvas.top + b && box.bottom > canvas.top + t;
      }).map((e) => e.textContent),
      outside: tags.filter((e) => { const box = e.getBoundingClientRect(); return box.left < 0 || box.right > innerWidth || box.bottom > innerHeight; }).map((e) => e.textContent),
    };
  });
}

for (const [width, height] of [[1440, 900], [1280, 720]] as const) {
  for (const [route, id, state, labels] of [['', 'hub', 3, 3], ['crash-test/', 'process', 3, 4], ['crash-test/', 'process', 4, 3]] as const) {
    test(`${width}x${height} ${route || 'home'} state ${state}: the labels stand beside the blocks, each with its line`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(route);
      await settle(page, 1500);
      expect(await onTheField(page, id, state)).toEqual({ count: labels, leaders: labels, covering: [], outside: [] });
    });
  }
}

test('1440x900: no wide empty dark above or below the dashboard', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('');
  await settle(page, 1500);
  const gaps = await page.evaluate(async () => {
    const wait = () => new Promise((done) => setTimeout(done, 600));
    const at = (s: string) => document.querySelector(s)!.getBoundingClientRect();
    // the last step at rest, then the page one step further: the dashboard's heading has come up to the top
    scrollTo({ top: at('#dashboard').top + scrollY - 300, behavior: 'instant' });
    await wait();
    const words = [...document.querySelectorAll('#hub .chapter[data-ch="4"] .chapter-text > *')].map((e) => e.getBoundingClientRect()).filter((r) => r.height > 2);
    const above = at('.dash-h').top - Math.max(...words.map((r) => r.bottom));
    scrollTo({ top: at('.dash-after').bottom + scrollY - 200, behavior: 'instant' });
    await wait();
    const below = at('#stages h2').top - at('.dash-after').bottom;
    return { above, below };
  });
  expect(gaps.above).toBeLessThan(270);
  expect(gaps.below).toBeLessThan(200);
});
