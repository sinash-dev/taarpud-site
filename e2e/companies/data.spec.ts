import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { gotoPage } from './helpers';

interface Bundle {
  instruments: { id: string; shortName: string }[];
  obligations: { id: string; title: string; instrumentId: string; effectiveFrom?: string }[];
  changes: { id: string; effectiveDate?: string; affects: string[] }[];
}
const bundle = JSON.parse(readFileSync('src/data/graph/graph-bundle.json', 'utf8')) as Bundle;

const MONTHS: Record<string, string> = { Jan: '01', Feb: '02', Mar: '03', Apr: '04', May: '05', Jun: '06', Jul: '07', Aug: '08', Sep: '09', Oct: '10', Nov: '11', Dec: '12' };

/** "2 Aug 2026" (or "2 Sept 2026") to "2026-08-02". Null when the text has no such date. */
export function isoFromText(text: string): string | null {
  const m = text.match(/(\d{1,2}) ([A-Za-z]{3})[a-z]* (\d{4})/);
  if (!m || !MONTHS[m[2]]) return null;
  return `${m[3]}-${MONTHS[m[2]]}-${m[1].padStart(2, '0')}`;
}

const instrumentIds = new Set(bundle.instruments.map((i) => i.id));
const bundleIds = new Set<string>([
  ...bundle.obligations.map((o) => o.id),
  ...bundle.changes.map((c) => c.id),
  ...instrumentIds,
]);

test('sample obligations table: at least 10 rows, and each row date matches the graph bundle', async ({ page }) => {
  await gotoPage(page, 'services/assessment/');
  // the frames of the sample report show one at a time: "Show all" makes this one visible
  await page.getByRole('button', { name: 'Show all' }).click();
  const frame = page.locator('section#frame-obligations');
  await expect(frame).toHaveCount(1);
  const rows = frame.locator('table tbody tr');
  const n = await rows.count();
  expect(n, 'obligation rows').toBeGreaterThanOrEqual(10);
  let matched = 0;
  for (let i = 0; i < n; i++) {
    const cells = await rows.nth(i).locator('td, th').allInnerTexts();
    const instrument = (cells[0] ?? '').split('\n')[0].trim();
    const title = (cells[1] ?? '').trim();
    const iso = isoFromText(cells.join(' '));
    const inst = bundle.instruments.find((x) => x.shortName === instrument);
    const ob = bundle.obligations.find((o) => o.title === title && (!inst || o.instrumentId === inst.id));
    expect(ob, `row "${title}" (${instrument}) is in the bundle`).toBeTruthy();
    expect(iso, `row "${title}" shows a date`).toBeTruthy();
    if (!ob || !iso) continue;
    matched++;
    const candidates = new Set<string>([
      ...(ob.effectiveFrom ? [ob.effectiveFrom] : []),
    ]);
    expect(candidates.has(iso), `row "${title}" shows ${iso}; bundle dates: ${[...candidates].join(', ')}`).toBe(true);
  }
  expect(matched, 'rows matched to a bundle obligation by title and instrument').toBeGreaterThanOrEqual(10);
});

test('assessment coverage table has one row per instrument in the bundle', async ({ page }) => {
  await gotoPage(page, 'services/assessment/');
  const table = page.locator('section#coverage table');
  await expect(table).toHaveCount(1);
  await expect(table.locator('tbody tr')).toHaveCount(bundle.instruments.length);
});

test('API coverage table has one row per instrument in the bundle', async ({ page }) => {
  await gotoPage(page, 'api/');
  const table = page.locator('section#coverage table.fc-itable');
  await expect(table).toHaveCount(1);
  await expect(table.locator('tbody tr')).toHaveCount(bundle.instruments.length);
});

test('API response blocks parse as JSON and their ids exist in the graph bundle', async ({ page }) => {
  await gotoPage(page, 'api/');
  // Hidden tab panels are read through textContent, so all four responses are checked.
  const blocks = page.locator('pre.fp-api-code');
  const n = await blocks.count();
  const responses: unknown[] = [];
  for (let i = 0; i < n; i++) {
    const label = (await blocks.nth(i).getAttribute('aria-label')) ?? '';
    if (!label.endsWith(': Response')) continue;
    responses.push(JSON.parse((await blocks.nth(i).textContent()) ?? ''));
  }
  expect(responses.length, 'response blocks, all tabs').toBe(4);
  const seen: string[] = [];
  const walk = (v: unknown, key: string) => {
    if (Array.isArray(v)) v.forEach((x) => walk(x, key));
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, k);
    else if (typeof v === 'string' && /^(id|obligationId|instrumentId)$/.test(key)) seen.push(v);
  };
  responses.forEach((r) => walk(r, ''));
  expect(seen.length, 'ids found in responses').toBeGreaterThan(0);
  for (const id of seen) expect(bundleIds.has(id), `response id ${id} is not in the bundle`).toBe(true);
});
