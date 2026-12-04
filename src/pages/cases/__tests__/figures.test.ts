import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CASES } from '../../../data/cases';
import { RISKS } from '../../../data/risks';
import { FilterFigures } from '../FilterFigures';
import { Timeline } from '../Timeline';
import { applyFilters, barSize, bucketCounts, caseAnchor, casesWord, harmCounts, jurCounts, passes, yearBuckets, type CaseFilters, type FilterableCase } from '../logic';
import { stepIndex, tallestStack, yearColumns } from '../timelineLogic';

const MIN = Math.min(...CASES.map((c) => c.y));
const MAX = Math.max(...CASES.map((c) => c.y));
const open: CaseFilters = { harm: 'all', family: 'all', sector: 'all', jur: 'all', type: 'all', from: MIN, to: MAX };
const mk = (o: Partial<FilterableCase> = {}): FilterableCase => ({ harms: ['privacy'], family: 'genai', sector: 'Finance', jur: 'Italy', type: 'fine', y: 2023, ...o });

describe('passes and applyFilters', () => {
  it('lets everything through with no filter and keeps the year range inclusive', () => {
    expect(applyFilters(CASES, open)).toHaveLength(CASES.length);
    expect(passes(mk({ y: 2020 }), { ...open, from: 2020, to: 2020 })).toBe(true);
    expect(passes(mk({ y: 2019 }), { ...open, from: 2020, to: 2025 })).toBe(false);
  });
  it('matches a harm against any of the case harms', () => {
    expect(passes(mk({ harms: ['privacy', 'security'] }), { ...open, harm: 'security' })).toBe(true);
    expect(passes(mk(), { ...open, harm: 'safety' })).toBe(false);
  });
  it('reads every dimension and can leave one out', () => {
    const c = mk();
    expect(passes(c, { ...open, jur: 'Spain' })).toBe(false);
    expect(passes(c, { ...open, jur: 'Spain' }, 'jur')).toBe(true);
    expect(passes(c, { ...open, family: 'deep' })).toBe(false);
    expect(passes(c, { ...open, sector: 'Health' })).toBe(false);
    expect(passes(c, { ...open, type: 'law' })).toBe(false);
    expect(passes(c, { ...open, from: 2024 }, 'years')).toBe(true);
  });
});

describe('facet counts', () => {
  const harms = RISKS.map((r) => r.key);
  const jurs = Array.from(new Set(CASES.map((c) => c.jur)));
  it('count every case once per row when nothing is filtered', () => {
    expect(bucketCounts(CASES, open, yearBuckets(MIN, MAX)).reduce((a, b) => a + b, 0)).toBe(CASES.length);
    expect(jurCounts(CASES, open, jurs).reduce((a, b) => a + b, 0)).toBe(CASES.length);
    // a case can name several harms, so the harm bars add up to more than the cases
    expect(harmCounts(CASES, open, harms).reduce((a, b) => a + b, 0)).toBe(CASES.reduce((n, c) => n + c.harms.length, 0));
  });
  it('apply the other filters but not their own', () => {
    const f = { ...open, harm: 'privacy', jur: 'United States' };
    const hc = harmCounts(CASES, f, harms);
    const us = CASES.filter((c) => c.jur === 'United States');
    expect(hc[harms.indexOf('privacy')]).toBe(us.filter((c) => c.harms.includes('privacy')).length);
    expect(hc[harms.indexOf('safety')]).toBe(us.filter((c) => c.harms.includes('safety')).length);
    const jc = jurCounts(CASES, f, jurs);
    expect(jc[jurs.indexOf('Spain')]).toBe(CASES.filter((c) => c.jur === 'Spain' && c.harms.includes('privacy')).length);
  });
  it('count the years outside the slider too', () => {
    const f = { ...open, from: 2024, to: 2025 };
    const bc = bucketCounts(CASES, f, yearBuckets(MIN, MAX));
    expect(bc.reduce((a, c) => a + c, 0)).toBe(CASES.length);
    expect(applyFilters(CASES, f).length).toBe(CASES.filter((c) => c.y >= 2024).length);
  });
  it('agree with the list: the bar for a filter holds as many cases as the list shows', () => {
    const jc = jurCounts(CASES, { ...open, jur: 'Italy' }, jurs);
    expect(jc[jurs.indexOf('Italy')]).toBe(applyFilters(CASES, { ...open, jur: 'Italy' }).length);
  });
});

describe('yearBuckets', () => {
  it('cuts 2000 to 2025 into five spans and joins a lone last year to the span before', () => {
    const b = yearBuckets(2000, 2025);
    expect(b.map((x) => x.label)).toEqual(['2000–2004', '2005–2009', '2010–2014', '2015–2019', '2020–2025']);
    expect(b[0].from).toBe(2000);
    expect(b[4].to).toBe(2025);
  });
  it('leaves a last span of four years alone and covers every year exactly once', () => {
    const b = yearBuckets(2000, 2024);
    expect(b).toHaveLength(5);
    expect(b[4]).toMatchObject({ from: 2020, to: 2024 });
    const years = yearBuckets(2000, 2027).flatMap((x) => Array.from({ length: x.to - x.from + 1 }, (_, i) => x.from + i));
    expect(years).toEqual(Array.from({ length: 28 }, (_, i) => 2000 + i));
  });
  it('copes with a single year', () => {
    expect(yearBuckets(2020, 2020)).toEqual([{ from: 2020, to: 2020, label: '2020' }]);
  });
});

describe('barSize and casesWord', () => {
  it('is proportional to a fixed top, never invisible for a non-zero count, and zero for none', () => {
    expect(barSize(0, 20, 40)).toBe(0);
    expect(barSize(20, 20, 40)).toBe(40);
    expect(barSize(10, 20, 40)).toBe(20);
    expect(barSize(1, 400, 40)).toBe(3);
    expect(barSize(5, 0, 40)).toBe(0);
  });
  it('says one case and many cases', () => {
    expect(casesWord(1)).toBe('1 case');
    expect(casesWord(0)).toBe('0 cases');
    expect(casesWord(12)).toBe('12 cases');
  });
});

describe('timeline positions', () => {
  it('has a column for every year, in order, so spacing is in proportion', () => {
    const cols = yearColumns(CASES, MIN, MAX);
    expect(cols).toHaveLength(MAX - MIN + 1);
    expect(cols.map((c) => c.year)).toEqual(Array.from({ length: MAX - MIN + 1 }, (_, i) => MIN + i));
    expect(cols.some((c) => c.items.length === 0)).toBe(true);
    expect(cols.reduce((n, c) => n + c.items.length, 0)).toBe(CASES.length);
  });
  it('puts each case in its own year and finds the tallest stack', () => {
    for (const col of yearColumns(CASES, MIN, MAX)) for (const c of col.items) expect(c.y).toBe(col.year);
    expect(tallestStack([{ y: 2000 }, { y: 2001 }, { y: 2001 }, { y: 2002 }])).toBe(2);
    expect(tallestStack([])).toBe(0);
    expect(tallestStack(CASES)).toBe(Math.max(...yearColumns(CASES, MIN, MAX).map((c) => c.items.length)));
  });
  it('moves through the dots in time order with the arrow keys', () => {
    expect(stepIndex('ArrowRight', 0, 3)).toBe(1);
    expect(stepIndex('ArrowDown', 1, 3)).toBe(2);
    expect(stepIndex('ArrowRight', 2, 3)).toBeNull();
    expect(stepIndex('ArrowLeft', 0, 3)).toBeNull();
    expect(stepIndex('ArrowUp', 2, 3)).toBe(1);
    expect(stepIndex('Home', 2, 3)).toBe(0);
    expect(stepIndex('End', 0, 3)).toBe(2);
    expect(stepIndex('End', 0, 0)).toBeNull();
    expect(stepIndex('a', 0, 3)).toBeNull();
  });
});

describe('FilterFigures markup', () => {
  const noop = () => undefined;
  const props = { harms: RISKS.map((r) => r.key), jurs: ['Italy', 'Spain'], min: MIN, max: MAX, setHarm: noop, setJur: noop, setRange: noop };
  const html = renderToStaticMarkup(h(FilterFigures, { ...props, filters: open }));
  it('draws every bar as a button named by its label and count', () => {
    // the visible text (count, then label) starts the name and an sr-only word completes it, so no aria-label can disagree with what is shown
    const names = Array.from(html.replace(/<!-- -->/g, '').matchAll(/<button[^>]*csf-bar[^>]*><span class="csf-bar-n">(\d+)<\/span>.*?<span class="csf-bar-l">([^<]+)<\/span><span class="sr-only"> (cases?)<\/span>/g)).map((m) => `${m[2]}, ${m[1]} ${m[3]}`);
    expect(names).toHaveLength(5 + RISKS.length + 2);
    expect(names).toContain('2020–2025, 40 cases');
    expect(names).toContain('Italy, 1 case');
    expect((html.match(/<button/g) ?? []).length).toBe(names.length);
  });
  it('has the three figures, each with a scroll region, and no percent sign', () => {
    for (const t of ['Cases by year', 'Cases by harm', 'Cases by place']) expect(html).toContain(t);
    expect((html.match(/scrolls sideways/g) ?? []).length).toBe(3);
    expect(html).not.toContain('%');
  });
  it('marks the picked bar as pressed', () => {
    const picked = renderToStaticMarkup(h(FilterFigures, { ...props, filters: { ...open, harm: 'privacy' } }));
    expect(picked.match(/aria-pressed="true"/g)).toHaveLength(1);
  });
});

describe('Timeline markup', () => {
  const html = renderToStaticMarkup(h(Timeline, { shown: CASES, all: CASES, min: MIN, max: MAX, onOpen: () => undefined }));
  it('has one real button per case, named by title, year and family', () => {
    expect((html.match(/<button[^>]*class="tlx-dot/g) ?? []).length).toBe(CASES.length);
    // the name is real text in the button (read by screen readers, found by find-in-page), not only an attribute
    expect(html.replace(/<!-- -->/g, '')).toContain('<span class="sr-only">Moffatt v. Air Canada, 2024, Generative AI</span>');
    // only the first dot is a tab stop: the arrow keys move between the rest
    expect((html.match(/tabindex="0"/g) ?? []).length).toBe(1);
  });
  it('has a column for every year, and keeps the empty years away from a screen reader', () => {
    expect((html.match(/class="tlx-year/g) ?? []).length).toBe(MAX - MIN + 1);
    expect(html).toContain('is-empty" aria-hidden="true"');
  });
  it('carries the colour key and says that time runs left to right', () => {
    expect(html).toContain('Generative AI');
    expect(html).toContain('Time runs left to right');
    expect(html).toContain('AI families');
  });
  it('draws only the cases it is given and still keeps all the years', () => {
    const few = renderToStaticMarkup(h(Timeline, { shown: CASES.slice(0, 3), all: CASES, min: MIN, max: MAX, onOpen: () => undefined }));
    expect((few.match(/<button[^>]*class="tlx-dot/g) ?? []).length).toBe(3);
    expect((few.match(/class="tlx-year/g) ?? []).length).toBe(MAX - MIN + 1);
  });
  it('every dot can reach its list row: the anchors are unique', () => {
    expect(new Set(CASES.map((c) => caseAnchor(c.title))).size).toBe(CASES.length);
  });
});
