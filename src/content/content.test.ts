/** Drift guard: pages read their texts from copy/*.md, and those files are byte-equal to the approved ones. */
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { IN_COUNT, SAMPLE_APPS, countSample } from '../data/sample';
import { PRICES, exampleHref } from '../data/site';
import { LANGS, type Lang } from '../i18n';
import { copy, fill, file, missingGerman, parseCopy, price } from './copy';
import { headingIds, parseGuide } from './guideText';
import { guide, guideBody } from './guidePage';
import { product, sprint, words } from './pages';

const dir = new URL('./copy/', import.meta.url);
const manifest = readFileSync(new URL('./copy.sha256', import.meta.url), 'utf8').trim().split('\n').map((l) => l.split(/\s+\*?/));
const names = readdirSync(new URL('en/', dir)).map((f) => f.replace(/\.md$/, ''));

const read = (lang: Lang, name: string) => (name === 'guide-body' ? guideBody(lang) : file(lang, name));

describe('copy files', () => {
  it('are byte-equal to the approved files', () => {
    expect(manifest).toHaveLength(names.length * 2);
    for (const [hash, path] of manifest) {
      expect(createHash('sha256').update(readFileSync(new URL(path, dir))).digest('hex'), path).toBe(hash);
    }
  });

  it('list what the hidden German files lack, and read that from the English ones', async () => {
    // to bring German back: translate what this file lists (vitest -u after a change of the English keys)
    const lacking = missingGerman(names.filter((n) => n !== 'guide-body'));
    await expect(`${lacking.join('\n')}\n`).toMatchFileSnapshot('./german-missing.txt');
  });

  // the raw files: read through copy(), a German page always has every key, because English fills the gaps
  it('read every German word from the German file, and what it lacks is in the list', () => {
    const listed = new Set(readFileSync(new URL('./german-missing.txt', import.meta.url), 'utf8').split(/\r?\n/));
    for (const name of names.filter((n) => n !== 'guide-body')) {
      const own = parseCopy(file('de', name));
      for (const [section, entries] of parseCopy(file('en', name))) {
        const theirs = new Map(own.get(section));
        const shown = copy('de', name).entries(section);
        entries.forEach(([key, english], i) => {
          const where = `${name} / ${section} / ${key}`;
          expect(theirs.has(key) !== listed.has(where), `${where}: in the German file or in the list, one of the two`).toBe(true);
          expect(shown[i], where).toEqual([key, theirs.get(key) ?? english]);
        });
      }
    }
  });

  it('contain no HTML: pages print the text as it is, so a tag would reach the reader', () => {
    for (const lang of LANGS) for (const name of names) expect(read(lang, name), `${lang}/${name}`).not.toMatch(/<\/?[a-zA-Z][^>]*>/);
  });

  it('give every guide heading an id of its own, so an anchor finds it', () => {
    const ids = headingIds(guide('en').blocks);
    expect(ids.length).toBeGreaterThan(40);
    expect(new Set(ids).size).toBe(ids.length);
    const texts = guide('en').blocks.flatMap((b) => ('id' in b ? [b.text] : []));
    expect(new Set(texts).size).toBe(texts.length);
  });

  // a hidden language keeps the guide it had; once shown it must have the English sections, or its anchors are wrong
  it('de: the guide has as many headings as the English one, as soon as German is shown', async () => {
    // the tests switch German on; the question here is what the published site does
    vi.stubEnv('VITE_SHOW_GERMAN', '');
    vi.resetModules();
    const { SHOW_GERMAN: shown } = await import('../data/site');
    vi.unstubAllEnvs();
    if (!shown) return;
    expect(headingIds(parseGuide(guideBody('de')).blocks)).toHaveLength(headingIds(parseGuide(guideBody('en')).blocks).length);
  });

  it('type no price themselves: every euro amount is a placeholder', () => {
    for (const lang of LANGS) for (const name of names) expect(read(lang, name), `${lang}/${name}`).not.toMatch(/€\s?\d|\d\s?€/);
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
    it(`${lang}: every sample row and case on the site is an app of the shared list, with the same state`, () => {
      const rows = [
        ...product(lang).cases.items.map((c) => ({ app: c.application, state: c.state })),
        ...(['de-scoping-sprint', 'crash-test'] as const).flatMap((id) => sprint(lang, id).opening.rows),
      ];
      expect(rows.length).toBeGreaterThanOrEqual(5);
      // a row may say where the application comes from, after its name
      for (const row of rows) expect(app(row.app.replace(/, (built in-house|selbst entwickelt)$/, ''))?.state, row.app).toBe(row.state);
    });
    it(`${lang}: the red flags of the list are the two cases with a red status`, () => {
      const shown = product(lang).cases.items.filter((c) => c.state === 'flag').map((c) => c.application);
      expect(SAMPLE_APPS.filter((a) => a.state === 'flag').map((a) => a.name).sort()).toEqual(shown.sort());
    });
    it(`${lang}: the captions' counts come from the list`, () => {
      const { ai, scanned, ask } = countSample();
      expect(words(lang).classified.match(/\d+/g)).toEqual([String(ai), String(scanned)]);
      expect(words(lang).inventory).toContain(String(scanned));
      expect(words(lang).questions).toContain(String(ask));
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
      expect(`${full.price} ${watch.price}`).not.toMatch(/\d(?!0-day)/);
    }
  });
});
