/** Faults a review found: the short list on a phone, the guide's jumps, the dashboard's dead ends, the two scenes. */
import { expect, test, type Page } from '@playwright/test';
import { ROWS } from '../src/components/dashboard/data';
import { settle } from './texts';

test.use({ launchOptions: { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } });

const FLAG = ROWS.find((r) => r.cls === 'prohibited')!;
const OPEN_POINT = ROWS.find((r) => r.name === 'Procurement chat')!;
const rows = (page: Page) => page.locator('.dash-table tbody tr').filter({ visible: true });
const dialog = (page: Page) => page.getByRole('dialog');
const open = async (page: Page) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('');
  await expect(page.locator('.dash-screen[data-live]')).toBeAttached();
};

test.describe('a phone', () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test('the short list is as long with scripts as without, so nothing below it moves', async ({ browser, baseURL }) => {
    const height = async (javaScriptEnabled: boolean) => {
      const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 375, height: 812 }, reducedMotion: 'reduce' });
      const page = await context.newPage();
      await page.goto('');
      await settle(page, 600);
      const h = await page.locator('.dash-table tbody').evaluate((e) => e.getBoundingClientRect().height);
      const n = await rows(page).count();
      await context.close();
      return [n, h] as const;
    };
    const [still, live] = [await height(false), await height(true)];
    expect(live[0]).toBe(still[0]);
    // the live rows carry their buttons
    expect(Math.abs(live[1] - still[1])).toBeLessThan(150);
  });

  test('a link to a section below lands there even without scroll anchoring', async ({ page }) => {
    await page.addInitScript(() => document.addEventListener('DOMContentLoaded', () => {
      document.head.insertAdjacentHTML('beforeend', '<style>*{overflow-anchor:none!important}</style>');
    }));
    await page.goto('#why-it-matters');
    await settle(page, 2000);
    const top = await page.locator('#why-it-matters').evaluate((e) => e.getBoundingClientRect().top);
    expect(Math.abs(top - 84)).toBeLessThan(250);
  });

  test('the red flags lead the short list whatever the sorting, with one row to contact a BPO from', async ({ page }) => {
    await open(page);
    for (const sort of ['name', 'area', 'attestation', 'risk']) {
      await page.getByLabel('Sort by').selectOption(sort);
      await expect(rows(page)).toHaveCount(3);
      const classes = await rows(page).evaluateAll((trs) => trs.map((t) => t.getAttribute('data-cls')));
      expect(classes.slice(0, 2).sort(), sort).toEqual(['high', 'prohibited']);
      await expect(rows(page).getByRole('button', { name: /^Contact BPO/ }), sort).toHaveCount(1);
    }
  });

  test('the line about the export and the data stands on the first screen', async ({ page }) => {
    await page.goto('');
    await settle(page, 1500);
    await expect(page.locator('.story-home .story-under')).toBeInViewport({ ratio: 1 });
  });
});

test('a red flag is confirmed, not put to its BPO as a question; an open point is', async ({ page }) => {
  await open(page);
  await expect(page.getByRole('button', { name: `Contact BPO: ${FLAG.name}` })).toHaveCount(0);
  await expect(page.getByRole('button', { name: `Contact BPO: ${OPEN_POINT.name}` })).toBeVisible();
  await page.getByRole('button', { name: FLAG.name, exact: true }).click();
  await expect(dialog(page).getByRole('button', { name: 'Contact BPO' })).toHaveCount(0);
  await expect(dialog(page)).toContainText('BPO Sales enablement');
  await dialog(page).getByRole('button', { name: 'Confirm the red flag' }).click();
  await expect(dialog(page).getByRole('status')).toHaveText('Red flag confirmed.');
  await expect(dialog(page).locator('.dash-history')).toContainText('Red flag confirmed');
  await expect(dialog(page).getByRole('button', { name: 'Red flag confirmed' })).toHaveAttribute('aria-disabled', 'true');
});

test('a filter that leaves nothing says so, the count is announced, and clearing keeps the keyboard’s place', async ({ page }) => {
  await open(page);
  await page.getByLabel('Origin').selectOption('inhouse');
  await page.locator('[data-group="prohibited"] button').click();
  await expect(page.locator('.dash-table tbody tr')).toHaveCount(0);
  await expect(page.locator('.dash-empty')).toHaveText('No application matches this filter and origin.');
  await expect(page.locator('.dash-count')).toHaveAttribute('aria-live', 'polite');
  await page.getByRole('button', { name: 'Clear filter' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: /^Needs action/ })).toBeFocused();
});

test('a reminder is a further entry of the history, and the first request stays', async ({ page }) => {
  await open(page);
  const waiting = ROWS.find((r) => r.attestation === 'requested')!;
  await page.getByRole('button', { name: `Send reminder: ${waiting.name}` }).click();
  await dialog(page).getByRole('link', { name: 'Open in email program' }).click();
  await dialog(page).getByRole('button', { name: 'Back to details' }).click();
  const history = dialog(page).locator('.dash-history li');
  await expect(history.filter({ hasText: 'Attestation requested from' })).toContainText('23 Dec 2026');
  await expect(history.filter({ hasText: 'Reminder sent to' })).toContainText('Today');
});

test.describe('the guide does not throw its reader back', () => {
  const PART = '#part-4-screen';
  /** the reader scrolls up to near the top, by wheel: the browser takes that for the reader's own movement */
  const away = async (page: Page) => {
    await page.mouse.wheel(0, -100_000);
    await page.waitForTimeout(400);
    await page.mouse.wheel(0, 200);
    await page.waitForTimeout(600);
  };
  const where = (page: Page) => page.evaluate(() => scrollY);

  test('when the script comes late', async ({ page }) => {
    let release = () => {};
    const held = new Promise<void>((r) => { release = r; });
    // the guide's own chunk: the page has loaded and the browser has made its jump, then the script takes over
    await page.route('**/Guide-*.js', async (route) => { await held; await route.continue(); });
    await page.goto(`guide/${PART}`, { waitUntil: 'commit' });
    await expect(page.locator(PART)).toBeAttached();
    await page.waitForTimeout(800);
    await away(page);
    release();
    await expect(page.locator('.guide-toc[data-live]')).toBeAttached();
    await page.waitForTimeout(600);
    expect(await where(page)).toBeLessThan(400);
  });

  // where the browser itself puts a reader after these is its own affair (under load it may take the fragment again); the
  // property here is that the page's script does not move them
  test('on reload and on Back', async ({ page }) => {
    await page.addInitScript(() => {
      const jump = Element.prototype.scrollIntoView;
      Element.prototype.scrollIntoView = function (...args) {
        document.documentElement.dataset.jumped = this.id;
        return jump.apply(this, args);
      };
    });
    const jumped = async () => {
      await expect(page.locator('.guide-toc[data-live]')).toBeVisible();
      await page.waitForTimeout(800);
      return page.evaluate(() => document.documentElement.dataset.jumped);
    };
    await page.goto(`guide/${PART}`);
    await expect(page.locator('.guide-toc[data-live]')).toBeVisible();
    await away(page);
    await page.reload();
    expect(await jumped()).toBeUndefined();
    await page.goto('legal/');
    await page.goBack();
    expect(await jumped()).toBeUndefined();
  });
});

test('a lost picture leaves the other scene pinned, and stops drawing', async ({ page }) => {
  await page.goto('');
  await expect(page.locator('#hub')).toHaveAttribute('data-renderer', 'webgl');
  await page.locator('#hub canvas').evaluate((c: HTMLCanvasElement) => (c.getContext('webgl2') ?? c.getContext('webgl'))!.getExtension('WEBGL_lose_context')!.loseContext());
  await expect(page.locator('#hub canvas')).toHaveCount(0);
  await expect(page.locator('html')).toHaveClass(/js-live/);
  await expect(page.locator('#hub .chapter-still').first()).toBeVisible();
  await page.locator('#stages').scrollIntoViewIfNeeded();
  await expect(page.locator('#stages')).toHaveAttribute('data-renderer', 'webgl');
  await expect(page.locator('#stages .story-stage')).toBeVisible();
  const frames = await page.locator('#hub').getAttribute('data-frames');
  await page.waitForTimeout(500);
  expect(await page.locator('#hub').getAttribute('data-frames')).toBe(frames);
});

test('motion off and on again keeps the reader at the same stage', async ({ page }) => {
  await page.goto('');
  await expect(page.locator('#hub')).toHaveAttribute('data-renderer', 'webgl');
  await page.evaluate(() => {
    const s = document.getElementById('stages')!;
    const step = (s.offsetHeight - s.querySelector<HTMLElement>('.story-stage')!.offsetHeight) / 2;
    scrollTo({ top: s.getBoundingClientRect().top + scrollY + step, behavior: 'instant' });
  });
  await expect(page.locator('#stages')).toHaveAttribute('data-state', '1');
  await settle(page, 600);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await settle(page, 600);
  await expect(page.locator('#stages .chapter[data-ch="1"] h3')).toBeInViewport();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(page.locator('#stages')).toHaveAttribute('data-state', '1');
});
