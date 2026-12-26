/** The pieces a visitor can operate: the sprint figures, the accordion, the closing screen. */
import { expect, test, type Page } from '@playwright/test';
import { GERMAN, PAGES, ROUTES } from './routes';

test.describe('figures and closing screen', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('worked-case selector switches the case', async ({ page }) => {
    await page.goto('de-scoping-sprint/');
    const panel = page.locator('.case-panel');
    await expect(panel.locator('h3')).toHaveText('Recruiting assistant');
    await page.getByRole('button', { name: 'Life and health insurance' }).click();
    await expect(panel.locator('h3')).toHaveText('Insurance pricing');
  });

  test('worked case: the two lists open on demand', async ({ page }) => {
    await page.goto('de-scoping-sprint/');
    const item = page.locator('.wc-lists li').filter({ hasText: 'Conformity assessment' });
    await expect(item).toBeHidden();
    await page.getByText('Show both lists, item by item').click();
    await expect(item).toBeVisible();
  });

  test('questionnaire matrix: state, detail and arrow keys', async ({ page }) => {
    await page.goto('deal-unblocker/');
    const fig = page.locator('.rm');
    await fig.getByRole('button', { name: 'Evidence pack after five days' }).click();
    await expect(fig.locator('.rm-counts')).toContainText('145 / 145');
    await fig.locator('.rm-cell[data-i="40"]').click();
    await expect(fig.locator('.rm-qid')).toHaveText('Q-041');
    await page.keyboard.press('ArrowRight');
    await expect(fig.locator('.rm-cell[data-i="41"]')).toBeFocused();
  });

  test('exploit replay: every trace in both states', async ({ page }) => {
    await page.goto('crash-test/');
    const fig = page.locator('.exploit-replay');
    for (const [label, id] of [['Hidden instructions in content', 'injection'], ['Search that crosses departments', 'rag'], ['Missing Art. 50 notice', 'disclosure']]) {
      await fig.getByRole('button', { name: label }).click();
      for (const [button, state] of [['With protection', 'guarded'], ['Failed run', 'broken']]) {
        await fig.getByRole('button', { name: button }).click();
        await expect(fig).toHaveAttribute('data-trace', id);
        await expect(fig).toHaveAttribute('data-state', state);
      }
    }
  });

  test('German figures speak German', async ({ page }) => {
    test.skip(!GERMAN, 'German is hidden');
    await page.goto('de/deal-unblocker/');
    await page.locator('.rm-cell[data-i="40"]').click();
    await expect(page.locator('.rm-qid')).toHaveText('Q-041');
    await page.goto('de/crash-test/');
    for (const tab of await page.locator('.er-controls .seg').first().locator('button').all()) await tab.click();
    await expect(page.locator('.exploit-replay')).toHaveAttribute('data-trace', 'disclosure');
  });

  test('accordion rows open and close', async ({ page }) => {
    await page.goto('crash-test/');
    const row = page.locator('.bp-faq details').first();
    await row.locator('summary').click();
    await expect(row).toHaveJSProperty('open', true);
    await row.locator('summary').click();
    await expect(row).toHaveJSProperty('open', false);
  });

  test('Copy email says so', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('shadow-ai/');
    const button = page.locator('#contact button');
    await button.click();
    await expect(button).toHaveText('Copied');
    await expect(button).toHaveText('Copy email address', { timeout: 4000 });
  });
});

test.describe('the scan is one click away', () => {
  for (const viewport of [{ width: 375, height: 812 }, { width: 1440, height: 900 }]) {
    test(`on every page without scrolling, ${viewport.width} wide`, async ({ page }) => {
      await page.setViewportSize(viewport);
      for (const route of [...ROUTES, '404.html']) {
        await page.goto(route);
        const name = route.startsWith('de/') ? 'App-Liste scannen' : 'Screen your inventory';
        const link = page.locator('.bp-nav-scan');
        await expect(link, route).toHaveText(new RegExp(name));
        await expect(link, route).toBeInViewport({ ratio: 1 });
        await expect(link).toHaveAttribute('href', '/taarpud-site/scan/');
      }
    });
  }

  test('and stays there while the page scrolls', async ({ page }) => {
    for (const route of PAGES) {
      await page.goto(route);
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight / 2));
      await expect(page.locator('.bp-nav-scan'), route).toBeInViewport();
    }
  });
});
