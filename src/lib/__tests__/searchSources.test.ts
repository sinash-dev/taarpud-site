import { beforeAll, describe, expect, it } from 'vitest';
import { GROUP_ORDER, buildGroups, buildIndex, type SearchItem } from '../searchIndex';
import { loadSearchSources } from '../searchSources';
import { QUERIES } from './fixtures/auditQueries';

let items: SearchItem[];
let base: SearchItem[];
const rows = (q: string) => buildGroups(items, q).flatMap((g) => g.items);
const firstTwo = (q: string) => rows(q).slice(0, 2);

beforeAll(async () => {
  base = buildIndex();
  await loadSearchSources();
  items = buildIndex();
});

describe('search sources (N-04): loaded when the dialog first opens', () => {
  it('adds the larger sources on top of the first index', () => {
    expect(items.length).toBeGreaterThan(base.length + 100);
    for (const type of ['Offer', 'Question', 'Change', 'Template', 'Quiz'] as const) expect(items.some((i) => i.type === type), type).toBe(true);
    expect(items.some((i) => i.type === 'Sector' && i.to.includes('#sec-'))).toBe(true);
    expect(items.some((i) => i.type === 'Framework' && i.to.includes('#requirements'))).toBe(true);
  });

  it('loading twice does not add the sources twice', async () => {
    await loadSearchSources();
    expect(buildIndex().length).toBe(items.length);
  });

  it('every new result links to an anchor or a route', () => {
    for (const i of items.filter((x) => ['Offer', 'Question', 'Change', 'Template', 'Quiz'].includes(x.type))) {
      expect(i.to, i.title).toMatch(/^\/[a-z-]+(\/[a-z0-9-]+)*(#[A-Za-z0-9._-]+)?$/);
    }
  });

  it('the 27 audit queries still find their page in the first two rows', () => {
    for (const [q, ok] of QUERIES) {
      const first = firstTwo(q);
      expect(first.some(ok), `"${q}" got: ${first.map((r) => r.title).join(' | ')}`).toBe(true);
    }
  });

  it('"NDA", "omnibus", "employment" and "Annex IV" land on the right place', () => {
    expect(firstTwo('NDA').some((r) => r.to === '/for-companies')).toBe(true);
    expect(rows('NDA').some((r) => r.type === 'Question' || r.type === 'Offer')).toBe(true);
    expect(firstTwo('omnibus').some((r) => r.to === '/changes' || r.to === '/rules/eu')).toBe(true);
    expect(rows('omnibus').some((r) => r.type === 'Change')).toBe(true);
    expect(firstTwo('employment').some((r) => r.to === '/sectors/employment')).toBe(true);
    expect(firstTwo('Annex IV').some((r) => r.type === 'Template' && /Annex IV/.test(r.title))).toBe(true);
  });

  it('templates, quizzes, questions and rule changes are found by their own words', () => {
    expect(rows('deployer pack').some((r) => r.type === 'Template' && r.to === '/toolkit#packs')).toBe(true);
    expect(rows('quiz').some((r) => r.type === 'Quiz' && r.to.startsWith('/quiz/'))).toBe(true);
    expect(rows('founding prices').some((r) => r.to.startsWith('/pricing#'))).toBe(true);
  });

  it('keeps the fixed group order with the new kinds folded into it', () => {
    const order = ['Best match', ...GROUP_ORDER.map((g) => g.label)];
    for (const q of ['assessment', 'quiz', 'omnibus', 'template', 'risk', 'data']) {
      const labels = buildGroups(items, q).map((g) => g.label);
      expect(labels, q).toEqual(order.filter((l) => labels.includes(l)));
    }
  });
});

describe('search: old menu labels are aliases', () => {
  const find = (q: string, path: string) => () => {
    const first = (items ?? base) && buildGroups(buildIndex(), q).flatMap((g) => g.items).slice(0, 2);
    expect(first.some((r) => r.to === path), `"${q}" got: ${first.map((r) => `${r.title} -> ${r.to}`).join(' | ')}`).toBe(true);
  };
  it('Toolkit', find('toolkit', '/toolkit'));
  it('What changed', find('what changed', '/changes'));
  it('Classify your system', find('classify your system', '/classify'));
  it('Site updates', find('site updates', '/updates'));
  it('Overview (For companies)', find('overview', '/for-companies'));
  it('Basics', find('basics', '/basics'));
  it('Frameworks', find('frameworks', '/rules'));
  it('Examples', find('examples', '/#all-examples'));
  it('Learn menu pages by their new labels', () => {
    for (const [q, path] of [['templates', '/toolkit'], ['rule changes', '/changes'], ['site news', '/updates'], ['worked examples', '/#all-examples'], ['ai basics', '/basics'], ['which offer fits you', '/for-companies']] as const) find(q, path)();
  });
});
