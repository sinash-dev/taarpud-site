import { describe, expect, it } from 'vitest';
import { classifyHref, parseRich, stripRich } from '../rich';
import { applyFaqDeepLink, idsKey, needsScrollStop, normaliseCells, resolveAnchor, scrollBehaviorFor, ALL_CATEGORIES, allOpen, faqAnchor, faqCategories, faqCountLabel, faqFromHash, filterFaq, slugify, stepAnchor, toggleAll, toggleId } from '../logic';
import type { FaqItem } from '../types';

const items: FaqItem[] = [
  { id: 'legal-advice', q: 'Is this legal advice?', a: 'No. See [pricing](/pricing) for **scope**.', category: 'Basics' },
  { id: 'who-reviews', q: 'Who reviews the report?', a: 'A person reviews every report.\n\n- Step one\n- Step two', category: 'Process' },
  { id: 'price', q: 'What does it cost?', a: 'It depends on the number of systems.', category: 'Price' },
  { id: 'nda', q: 'Can we sign an NDA?', a: 'Yes, before you share details.', category: 'Process' },
];

describe('rich text parser', () => {
  it('splits paragraphs and lists', () => {
    const b = parseRich('One line\nsame paragraph\n\n- a\n- b\n\nLast');
    expect(b.map((x) => x.k)).toEqual(['p', 'ul', 'p']);
    expect(b[0]).toMatchObject({ k: 'p', inlines: [{ k: 'text', v: 'One line same paragraph' }] });
    expect(b[1]).toMatchObject({ k: 'ul' });
  });
  it('parses links, bold and code', () => {
    const [p] = parseRich('Read [the guide](/basics) and **note** `x`.');
    expect(p.k).toBe('p');
    const kinds = (p as { inlines: { k: string }[] }).inlines.map((i) => i.k);
    expect(kinds).toEqual(['text', 'a', 'text', 'b', 'text', 'code', 'text']);
  });
  it('allows a link inside bold', () => {
    const [p] = parseRich('**[x](/y)**');
    expect(JSON.stringify(p)).toContain('"k":"a"');
  });
  it('classifies hrefs and rejects unsafe ones', () => {
    expect(classifyHref('/pricing')).toBe('internal');
    expect(classifyHref('#faq-x')).toBe('anchor');
    expect(classifyHref('https://example.org/a')).toBe('external');
    for (const bad of ['javascript:alert(1)', '//evil.example', 'mailto:a@b.c', 'ftp://x']) expect(classifyHref(bad)).toBe('invalid');
  });
  it('keeps the label of an unsafe link as plain text', () => {
    expect(stripRich('[click](javascript:x)')).toBe('click');
  });
  it('strips markup for search', () => {
    expect(stripRich(items[0].a)).toBe('No. See pricing for scope.');
    expect(stripRich(items[1].a)).toContain('Step two');
  });
});

describe('faq logic', () => {
  it('slugifies and builds anchors', () => {
    expect(slugify('Is it  legal advice?')).toBe('is-it-legal-advice');
    expect(faqAnchor('Who Reviews')).toBe('faq-who-reviews');
  });
  it('lists categories in order of first appearance', () => {
    expect(faqCategories(items)).toEqual(['Basics', 'Process', 'Price']);
  });
  it('returns everything with no filter', () => {
    expect(filterFaq(items, {})).toHaveLength(4);
    expect(filterFaq(items, { query: '  ', category: ALL_CATEGORIES })).toHaveLength(4);
  });
  it('filters by category', () => {
    expect(filterFaq(items, { category: 'Process' }).map((i) => i.id)).toEqual(['who-reviews', 'nda']);
  });
  it('searches question, answer text (markup ignored) and category, all words required', () => {
    expect(filterFaq(items, { query: 'legal' }).map((i) => i.id)).toEqual(['legal-advice']);
    expect(filterFaq(items, { query: 'scope' }).map((i) => i.id)).toEqual(['legal-advice']);
    expect(filterFaq(items, { query: 'step TWO' }).map((i) => i.id)).toEqual(['who-reviews']);
    expect(filterFaq(items, { query: 'person price' })).toHaveLength(0);
    expect(filterFaq(items, { query: 'process', category: 'Process' })).toHaveLength(2);
  });
  it('combines query and category', () => {
    expect(filterFaq(items, { query: 'nda', category: 'Price' })).toHaveLength(0);
    expect(filterFaq(items, { query: 'nda', category: 'Process' }).map((i) => i.id)).toEqual(['nda']);
  });
  it('resolves a deep link even when the item would be filtered out', () => {
    expect(faqFromHash('#faq-price', items)?.id).toBe('price');
    expect(faqFromHash('faq-nda', items)?.id).toBe('nda');
    expect(faqFromHash('#faq-nope', items)).toBeUndefined();
    expect(faqFromHash('#other', items)).toBeUndefined();
    expect(faqFromHash('#faq-%E0%A4%A', items)).toBeUndefined();
    // the item exists regardless of the active filter, so a link can always clear the filter and open it
    expect(filterFaq(items, { query: 'zzz' })).toHaveLength(0);
    expect(faqFromHash('#faq-price', items)).toBeDefined();
  });
  it('labels the count', () => {
    expect(faqCountLabel(4, 4)).toBe('4 questions');
    expect(faqCountLabel(1, 1)).toBe('1 question');
    expect(faqCountLabel(2, 4)).toBe('2 of 4 questions');
    expect(faqCountLabel(0, 4)).toBe('No questions match');
  });
});

describe('open-state helpers', () => {
  it('toggles one id without mutating', () => {
    const a = new Set(['x']);
    const b = toggleId(a, 'y');
    expect([...a]).toEqual(['x']);
    expect([...b].sort()).toEqual(['x', 'y']);
    expect([...toggleId(b, 'x')]).toEqual(['y']);
  });
  it('expands all, then collapses all, leaving other ids alone', () => {
    const opened = toggleAll(new Set(['other']), ['a', 'b']);
    expect([...opened].sort()).toEqual(['a', 'b', 'other']);
    expect(allOpen(opened, ['a', 'b'])).toBe(true);
    const closed = toggleAll(opened, ['a', 'b']);
    expect([...closed]).toEqual(['other']);
    expect(allOpen(closed, [])).toBe(false);
  });
  it('builds step anchors', () => {
    expect(stepAnchor('step', 'Intro Call')).toBe('step-intro-call');
  });
});

describe('rich edge cases', () => {
  it('drops unsafe or empty link targets but keeps the label', () => {
    expect(stripRich('[a](javascript:x)')).toBe('a');
    expect(stripRich('[a](//e.com)')).toBe('a');
    expect(parseRich('[a](javascript:x)')[0]).toMatchObject({ inlines: [{ k: 'text', v: 'a' }] });
  });
  it('leaves an empty target and an unclosed bold literal', () => {
    expect(stripRich('[a]()')).toBe('[a]()');
    expect(stripRich('x **open')).toBe('x **open');
    expect(stripRich('x `open')).toBe('x `open');
  });
});

describe('deep link logic', () => {
  const entries = [{ id: 'a', anchor: 'faq-a' }, { id: 'b', anchor: 'faq-b' }];
  it('resolves hashes to ids', () => {
    expect(resolveAnchor('#faq-b', entries)).toBe('b');
    expect(resolveAnchor('faq-a', entries)).toBe('a');
    expect(resolveAnchor('', entries)).toBeUndefined();
    expect(resolveAnchor('#nope', entries)).toBeUndefined();
  });
  it('clears filters, keeps other open items and opens the target', () => {
    const next = applyFaqDeepLink({ query: 'zzz', category: 'Price', open: new Set(['x']) }, 'a');
    expect(next.query).toBe('');
    expect(next.category).toBe(ALL_CATEGORIES);
    expect([...next.open].sort()).toEqual(['a', 'x']);
  });
  it('the target is listed once filters are cleared', () => {
    const next = applyFaqDeepLink({ query: 'zzz', category: 'Price', open: new Set() }, 'nda');
    expect(filterFaq(items, { query: next.query, category: next.category }).some((i) => i.id === 'nda')).toBe(true);
  });
  it('picks scroll behaviour from reduced motion', () => {
    expect(scrollBehaviorFor(true)).toBe('auto');
    expect(scrollBehaviorFor(false)).toBe('smooth');
  });
  it('keys by ids, not array identity', () => {
    expect(idsKey(['a', 'b'])).toBe(idsKey(['a', 'b']));
    expect(idsKey(['a', 'b'])).not.toBe(idsKey(['ab']));
  });
  it('normalises ragged cell lists', () => {
    expect(normaliseCells(['x'], 3)).toEqual(['x', '–', '–']);
    expect(normaliseCells(['x', 'y', 'z'], 2)).toEqual(['x', 'y']);
    expect(normaliseCells(['', 'y'], 2)).toEqual(['–', 'y']);
  });
  it('needs a scroll stop only when wider', () => {
    expect(needsScrollStop(500, 400)).toBe(true);
    expect(needsScrollStop(400, 400)).toBe(false);
  });
});
