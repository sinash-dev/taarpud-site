/** Drift guard: pages read their texts from copy/*.md, and those files are byte-equal to the approved ones. */
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { IN_COUNT, SAMPLE_APPS, countSample } from '../data/sample';
import { PRICES, exampleHref } from '../data/site';
import { LANGS } from '../i18n';
import { copy, fill, file, price } from './copy';
import { guide, home, product, sprint } from './pages';

const dir = new URL('./copy/', import.meta.url);
const manifest = readFileSync(new URL('./copy.sha256', import.meta.url), 'utf8').trim().split('\n').map((l) => l.split(/\s+\*?/));
const names = readdirSync(new URL('en/', dir)).map((f) => f.replace(/\.md$/, ''));

describe('copy files', () => {
  it('are byte-equal to the approved files', () => {
    expect(manifest).toHaveLength(names.length * 2);
    for (const [hash, path] of manifest) {
      expect(createHash('sha256').update(readFileSync(new URL(path, dir))).digest('hex'), path).toBe(hash);
    }
  });

  it('have the same sections and keys in German as in English', () => {
    // the only extra German entry: the notice above the English legal text
    const extra = 'Notice above the English legal text';
    for (const name of names.filter((n) => n !== 'guide-body')) {
      const shape = (lang: 'en' | 'de') =>
        [...copy(lang, name).sections].filter(([s]) => s !== extra).map(([s, e]) => [s, e.map(([k]) => k)]);
      expect(shape('de'), name).toEqual(shape('en'));
    }
    const headings = (lang: 'en' | 'de') => file(lang, 'guide-body').match(/^#+ /gm);
    expect(headings('de')).toEqual(headings('en'));
  });

  it('contain no HTML: pages print the text as it is, so a tag would reach the reader', () => {
    for (const lang of LANGS) for (const name of names) expect(file(lang, name), `${lang}/${name}`).not.toMatch(/<\/?[a-zA-Z][^>]*>/);
  });

  it('give each German guide heading the id of the English one, so an anchor survives the language switch', () => {
    const ids = (lang: 'en' | 'de') => guide(lang).blocks.flatMap((b) => ('id' in b ? [b.id] : []));
    expect(ids('de')).toEqual(ids('en'));
    expect(new Set(ids('en')).size).toBe(ids('en').length);
  });

  it('type no price themselves: every euro amount is a placeholder', () => {
    for (const lang of LANGS) for (const name of names) expect(file(lang, name), `${lang}/${name}`).not.toMatch(/€\s?\d|\d\s?€/);
  });

  it('fill prices from PRICES in each language, and refuse unknown placeholders', () => {
    // whatever the number in PRICES is, the page shows that number in the language's own form
    expect(fill('{{price:dealPack}}', 'en').replace(/,/g, '')).toBe(`€${PRICES.dealPack}`);
    expect(fill('{{price:dealPack}}', 'de').replace(/\./g, '')).toBe(`${PRICES.dealPack}\u00a0€`);
    expect([price(1234567, 'en'), price(1234567, 'de')]).toEqual(['€1,234,567', '1.234.567\u00a0€']);
    expect(() => fill('{{price:nothing}}', 'en')).toThrow();
    expect(() => fill('{missing}', 'en')).toThrow();
  });
});

describe('one sample', () => {
  const app = (name: string) => SAMPLE_APPS.find((a) => a.name === name);
  for (const lang of LANGS) {
    it(`${lang}: every sample row on the site is an app of the shared list, with the same state`, () => {
      const rows = [...home(lang).sample.rows, ...product(lang).result.rows, ...(['de-scoping-sprint', 'crash-test'] as const).map((id) => sprint(lang, id).opening.row!)];
      for (const row of rows) expect(app(row.app)?.state, row.app).toBe(row.state);
    });
    it(`${lang}: the red flags of the list are the ones shown in rows`, () => {
      const shown = home(lang).sample.rows.filter((r) => r.state === 'flag').map((r) => r.app);
      expect(SAMPLE_APPS.filter((a) => a.state === 'flag').map((a) => a.name).sort()).toEqual(shown.sort());
    });
    it(`${lang}: the heading counts come from the list`, () => {
      const { ai, scanned } = countSample();
      expect(home(lang).sample.heading.match(/\d+/g)).toEqual([String(ai), String(scanned)]);
    });
    it(`${lang}: the radar's counts and the heading are one computation over one list`, () => {
      expect(home(lang).sample.counts).toEqual(countSample(SAMPLE_APPS));
    });
  }
  it('counts from the list it is given, so a typed number would show up', () => {
    const list = SAMPLE_APPS.filter((a) => a.state !== 'flag');
    const all = countSample();
    expect(countSample(list)).toEqual({ scanned: all.scanned - all.flag, ai: all.ai - all.flag, flag: 0, ask: all.ask });
    for (const c of ['scanned', 'ai', 'flag', 'ask'] as const) expect(all[c]).toBe(SAMPLE_APPS.filter((a) => IN_COUNT[c](a.state)).length);
  });
  it('the example link opens the example of the scan published with the site', () => {
    expect(exampleHref()).toBe('/scan/#example');
  });
  it('paid scan offers carry no number', () => {
    for (const lang of LANGS) {
      const { full, watch } = product(lang).offers;
      expect(`${full.price} ${watch.price}`).not.toMatch(/\d/);
    }
  });
});
