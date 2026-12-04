import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  AvailabilityBadge, ComparisonTable, CtaBand, DeliverablesList, FaqAccordion, GraphMissingNote, IllustrativeBadge, NotLegalAdvice,
  OfferHero, OfferPage, OfferSection, OnThisPage, PriceCard, PriceGrid, ProcessTimeline, RichText, SampleOutputFrame, SoundsLikeYou, StoryCard,
} from '../index';
import type { ComparisonContent, FaqItem, PriceCardContent, ProcessStep, StoryContent } from '../types';

const r = (el: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(el);

const steps: ProcessStep[] = [
  { id: 'ask', title: 'Request', who: 'you', what: 'You send a request.', prepare: 'A short description.', duration: '10 minutes', output: 'A **confirmed** request' },
  { id: 'call', title: 'Intro call', who: 'together', what: 'We talk.', prepare: 'Questions.', duration: '30 minutes', output: 'Scope and quote', details: 'Extra [detail](/pricing).' },
  { id: 'work', title: 'Analysis', who: 'us', what: 'We analyse.', prepare: 'Nothing.', duration: '1 week', output: 'A draft' },
];
const faq: FaqItem[] = [
  { id: 'a', q: 'Question A?', a: 'Answer A with [link](/pricing).', category: 'One' },
  { id: 'b', q: 'Question B?', a: 'Answer B.', category: 'Two' },
];

describe('RichText', () => {
  it('renders internal links through the site Link, external with noopener, drops unsafe ones', () => {
    const html = r(h(RichText, { text: '[in](/pricing) [out](https://example.org) [bad](javascript:x) **b** `c`\n\n- one\n- two' }));
    expect(html).toMatch(/<a href="[^"]*pricing\/">in<\/a>/);
    expect(html).toContain('href="https://example.org" target="_blank" rel="noopener noreferrer"');
    expect(html).not.toContain('javascript:');
    expect(html).toContain('<strong>b</strong>');
    expect(html).toContain('<code class="fc-code">c</code>');
    expect(html).toContain('<li>one</li>');
  });
  it('renders inline without paragraph elements and returns nothing for empty text', () => {
    expect(r(h(RichText, { text: 'x', inline: true }))).not.toContain('<p');
    expect(r(h(RichText, { text: '' }))).toBe('');
  });
});

describe('OfferPage and OfferSection', () => {
  it('emits breadcrumbs, a toc nav, a section with h2 and a lead', () => {
    const html = r(h(OfferPage, {
      trail: [{ label: 'For companies', to: '/for-companies' }, { label: 'Assessment' }], toc: [{ id: 'process', label: 'Process' }],
      children: h(OfferSection, { id: 'process', title: 'How it works', lead: 'Lead with [link](/pricing).', children: h('p', null, 'body') }),
    }));
    expect(html).toContain('with-rail');
    expect(html).toContain('aria-label="Breadcrumb"');
    expect(html).toContain('aria-label="On this page"');
    expect(html).toContain('<section id="process" class="fc-section" aria-labelledby="process-h">');
    expect(html).toContain('<h2 id="process-h">How it works</h2>');
    expect(html).toContain('fc-lead');
  });
  it('OnThisPage lists every entry as an anchor', () => {
    const html = r(h(OnThisPage, { items: [{ id: 'a', label: 'Alpha' }, { id: 'b', label: 'Beta' }] }));
    expect(html).toContain('href="#a"');
    expect(html).toContain('Beta');
  });
});

describe('OfferHero', () => {
  const base = { title: 'Assessment', promise: 'Know which rules apply.', secondary: { label: 'See the process', to: '#process' } };
  it('has one h1, a badge, and the in-page secondary button; hides the primary without a contact route', () => {
    const html = r(h(OfferHero, { ...base, availability: 'now', primary: { subject: 'Assessment request', label: 'Request', event: 'assessment-hero' } }));
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toContain('Available now');
    expect(html).toContain('<a href="#process" class="btn">See the process</a>');
    expect(html).not.toContain('btn-primary');
    expect(html).not.toContain('Request</a>');
  });
  it('shows Early access, and leaves out an empty action row', () => {
    expect(r(h(OfferHero, { title: 'T', promise: 'P', availability: 'early' }))).toContain('Early access');
    expect(r(h(OfferHero, { title: 'T', promise: 'P' }))).not.toContain('fc-hero-actions');
  });
  it('renders an internal secondary link through Link', () => {
    expect(r(h(OfferHero, { title: 'T', promise: 'P', secondary: { label: 'Pricing', to: '/pricing' } }))).toMatch(/<a href="[^"]*pricing\/" class="btn">Pricing<\/a>/);
  });
});

describe('contact route in hero and price card', () => {
  const primary = { subject: 'Assessment request', label: 'Request', event: 'x-hero' };
  it('hero primary uses the form, or mailto, or disappears', () => {
    expect(r(h(OfferHero, { title: 'T', promise: 'P', primary, contact: { form: 'https://f.example.org', email: '' } }))).toContain('href="https://f.example.org"');
    expect(r(h(OfferHero, { title: 'T', promise: 'P', primary, contact: { form: '', email: 'a@b.org' } }))).toContain('mailto:a@b.org?subject=Assessment%20request');
    const none = r(h(OfferHero, { title: 'T', promise: 'P', primary, contact: { form: '', email: '' } }));
    expect(none).not.toContain('btn-primary');
    expect(none).not.toContain('mailto');
  });
  it('price card CTA follows the same rule', () => {
    const card = { id: 'a', name: 'A', includes: ['x'], cta: { subject: 'S', label: 'Go', event: 'p-a' } };
    expect(r(h(PriceCard, { card, contact: { form: '', email: 'a@b.org' } }))).toContain('href="mailto:a@b.org?subject=S"');
    expect(r(h(PriceCard, { card, contact: { form: '', email: '' } }))).not.toContain('>Go<');
  });
});

describe('SoundsLikeYou and DeliverablesList', () => {
  it('renders each item with an aria-hidden icon', () => {
    const html = r(h(SoundsLikeYou, { items: [{ id: '1', title: 'Selling in many countries', body: 'Body one.' }, { id: '2', title: 'A customer asked', body: 'Body two.' }] }));
    expect(html).toContain('Selling in many countries');
    expect(html.match(/<svg[^>]*aria-hidden="true"/g)).toHaveLength(2);
  });
  it('renders deliverables', () => {
    const html = r(h(DeliverablesList, { items: [{ id: 'x', title: 'Executive summary', body: 'One page.' }] }));
    expect(html).toContain('Executive summary');
    expect(html).toContain('One page.');
  });
});

describe('StoryCard', () => {
  const story: StoryContent = {
    id: 'bp', title: 'A hiring-software vendor expands', company: 'Brightpath Talent AI', tagline: 'CV screening',
    facts: [{ label: 'Markets', value: 'Three' }], chapters: [{ id: 's', label: 'Situation', body: 'They sell in three markets.' }, { id: 'n', label: 'Next', body: 'They act.' }],
  };
  it('always shows the illustrative badge and the chapters in order', () => {
    const html = r(h(StoryCard, { story }));
    expect(html).toContain('Illustrative example – fictional company');
    expect(html.indexOf('Situation')).toBeLessThan(html.indexOf('Next'));
    expect(html).toContain('<h3');
    expect(html).toContain('Markets');
  });
});

describe('ProcessTimeline', () => {
  it('collapsed: native details without open, but title, who, duration and output still present', () => {
    const html = r(h(ProcessTimeline, { steps }));
    expect(html.match(/<details class="ui-disc fc-step-d"/g)).toHaveLength(3);
    expect(html).not.toMatch(/<details[^>]* open=""/);
    expect(html).toContain('Intro call');
    expect(html).toContain('Together');
    expect(html).toContain('30 minutes');
    expect(html).toContain('Scope and quote');
    expect(html).toContain('<strong>confirmed</strong>');
    // the text is in the DOM inside the closed details (find-in-page, copy, print)
    expect(html).toContain('We analyse.');
    expect(html).toContain('Open all steps');
  });
  it('defaultExpanded opens every step', () => {
    const html = r(h(ProcessTimeline, { steps, defaultExpanded: true }));
    expect(html.match(/<details[^>]* open=""/g)).toHaveLength(3);
  });
  it('a step that holds a price, date, fine or caveat starts open; the others stay closed', () => {
    const priced: ProcessStep[] = [
      { ...steps[0], id: 'p', what: 'The fee is EUR 3,000 per system.' },
      { ...steps[1], id: 'q' },
    ];
    const html = r(h(ProcessTimeline, { steps: priced }));
    expect(html.match(/<details[^>]* open=""/g)).toHaveLength(1);
    expect(html).toContain('EUR 3,000');
  });
  it('keeps the step anchors, shows an overview and uses h3', () => {
    const html = r(h(ProcessTimeline, { steps, idPrefix: 'proc' }));
    expect(html).toContain('id="proc-ask"');
    expect(html).toContain('href="#proc-call"');
    expect(html).toContain('aria-label="Process steps, overview"');
    expect(html.match(/<h3/g)).toHaveLength(3);
    expect(html).toContain('id="proc-work"');
  });
});

describe('SampleOutputFrame', () => {
  it('always carries the Example output ribbon and illustrative badge', () => {
    const html = r(h(SampleOutputFrame, { title: 'Applicability grid', children: h('p', null, 'content') }));
    expect(html).toContain('Example output');
    expect(html).toContain('fc-illustrative');
    expect(html).toContain('Illustrative example – fictional company');
    expect(html).not.toContain('Draft – not yet reviewed');
    expect(html).not.toContain('fc-howto');
  });
  it('adds the draft badge and the note slot', () => {
    const html = r(h(SampleOutputFrame, { title: 'Obligations', draft: true, note: h('p', null, 'Read rows left to right.'), children: h('p', null, 'x') }));
    expect(html).toContain('Draft – not yet reviewed');
    expect(html).toContain('How to read this');
    expect(html).toContain('Read rows left to right.');
    expect(html).toContain('has-note');
  });
});

describe('ComparisonTable', () => {
  const table: ComparisonContent = {
    caption: 'Compare the offers', columns: ['Assessment', 'Trust Kit'], highlightColumn: 0,
    rows: [{ label: 'Who it is for', cells: ['Teams selling AI', 'AI vendors'] }, { label: 'Price from', cells: ['One-off', 'Monthly'] }],
  };
  it('is a real table with scoped headers and each value once', () => {
    const html = r(h(ComparisonTable, { table }));
    expect(html).toContain('<table');
    expect(html).toContain('<caption>Compare the offers</caption>');
    expect(html.match(/scope="col"/g)).toHaveLength(3);
    expect(html.match(/scope="row"/g)).toHaveLength(2);
    expect(html.match(/Teams selling AI/g)).toHaveLength(1);
    expect(html).toContain('data-label="Trust Kit"');
    expect(html).toContain('role="region"');
    expect(html).not.toContain('tabindex');
    expect(html).toContain('class="hi"');
  });
});

describe('ComparisonTable guards', () => {
  const ragged: ComparisonContent = { caption: 'C', columns: ['A', 'B'], rows: [{ label: 'Short', cells: ['only a'] }, { label: 'Long', cells: ['a', 'b', 'extra'] }] };
  it('always renders one cell per column, never undefined', () => {
    const html = r(h(ComparisonTable, { table: ragged }));
    expect(html.match(/<td /g)).toHaveLength(4);
    expect(html).not.toContain('undefined');
    expect(html).not.toContain('extra');
    expect(html).toContain('data-label="B"');
    expect(html.match(/scope="col"/g)).toHaveLength(3);
  });
});

describe('PriceCard', () => {
  const card: PriceCardContent = {
    id: 'assessment', name: 'Assessment', price: '€3,000', pricePrefix: 'from', unit: 'one-off', availability: 'now',
    includes: ['A written report', 'A **60-minute** walkthrough'], delivery: 'Delivered as a PDF.', cta: { subject: 'Assessment request', label: 'Request', event: 'pricing-assessment' },
    secondary: { label: 'How it works', to: '/services/assessment' },
  };
  it('renders price, includes and secondary link; no primary CTA without a contact route', () => {
    const html = r(h(PriceCard, { card }));
    expect(html).toContain('€3,000');
    expect(html).toContain('from');
    expect(html).toContain('Available now');
    expect(html).toContain('<strong>60-minute</strong>');
    expect(html).toContain('How it works');
    expect(html).not.toContain('btn-primary');
    expect(html).not.toContain('>Request<');
  });
  it('shows "On request" without a price and marks the featured card', () => {
    const html = r(h(PriceCard, { card: { ...card, price: undefined, featured: true } }));
    expect(html).toContain('On request');
    expect(html).toContain('featured');
  });
  it('PriceGrid wraps its children', () => {
    expect(r(h(PriceGrid, null, h('i', null, 'x')))).toBe('<div class="fc-price-grid"><i>x</i></div>');
  });
});

describe('FaqAccordion', () => {
  it('renders each question as a native details with an h3 summary, closed, answers still in the DOM', () => {
    const html = r(h(FaqAccordion, { items: faq }));
    expect(html.match(/<summary class="ui-disc-sum"><h3/g)).toHaveLength(2);
    expect(html).not.toMatch(/<details[^>]* open=""/);
    expect(html).toContain('id="faq-a"');
    expect(html).toContain('id="faq-b"');
    expect(html).toContain('Answer B.');
    expect(html).toContain('class="fc-faq-a"');
    expect(html).toMatch(/<a href="[^"]*pricing\/">link<\/a>/);
  });
  it('has search, category buttons with aria-pressed, a live count and expand all', () => {
    const html = r(h(FaqAccordion, { items: faq }));
    expect(html).toContain('type="search"');
    expect(html).toContain('aria-pressed="true">All<');
    expect(html).toContain('aria-pressed="false">One<');
    expect(html).toContain('role="status" aria-live="polite">2 questions');
    expect(html).toContain('Open all');
    expect(html).not.toContain('Clear filters');
  });
  it('an answer with a price, date or fine starts open', () => {
    const html = r(h(FaqAccordion, { items: [faq[0], { id: 'c', q: 'Cost?', a: 'It costs EUR 3,000 per system, excluding VAT.', category: 'One' }] }));
    expect(html.match(/<details[^>]* open=""/g)).toHaveLength(1);
    expect(html).toMatch(/<details[^>]*id="faq-c"[^>]* open=""|<details[^>]* open=""[^>]*id="faq-c"/);
  });
  it('omits the category group for a single category', () => {
    expect(r(h(FaqAccordion, { items: [faq[0]] }))).not.toContain('Filter by topic');
  });
});

describe('CtaBand', () => {
  const base = { title: 'Request an assessment', body: 'Tell us about your systems.', subject: 'Assessment request', label: 'Request', event: 'assessment-band' };
  const fallback = [{ label: 'See pricing', to: '/pricing' }, { label: 'Learn the basics', to: '/basics' }];
  it('without a contact route shows the fallback links as plain buttons, never a dead or primary button', () => {
    const html = r(h(CtaBand, { ...base, fallback }));
    expect(html).toContain('data-contact="no"');
    expect(html).toContain('See pricing');
    expect(html).toContain('Learn the basics');
    expect(html).not.toContain('btn-primary');
    expect(html).not.toContain('mailto:');
    expect(html).not.toContain('Get in touch');
    expect(html).toContain('<h2 id="cta-h">Request an assessment</h2>');
  });
  it('with a form, shows a real primary link to the form and hides the fallbacks', () => {
    const html = r(h(CtaBand, { ...base, fallback, contact: { form: 'https://forms.example.org/x', email: '' } }));
    expect(html).toContain('data-contact="yes"');
    expect(html).toContain('href="https://forms.example.org/x"');
    expect(html).toContain('btn btn-primary');
    expect(html).not.toContain('See pricing');
  });
  it('with only an email, links to mailto with the encoded subject', () => {
    const html = r(h(CtaBand, { ...base, fallback, contact: { form: '', email: 'hi@example.org' } }));
    expect(html).toContain('href="mailto:hi@example.org?subject=Assessment%20request"');
  });
  it('with an explicit empty contact, shows fallbacks and no mailto or primary button', () => {
    const html = r(h(CtaBand, { ...base, fallback, contact: { form: '', email: '' } }));
    expect(html).toContain('See pricing');
    expect(html).not.toContain('mailto:');
    expect(html).not.toContain('btn-primary');
  });
  it('renders no empty action row when there is nothing to show', () => {
    const html = r(h(CtaBand, { ...base, as: 'h3' }));
    expect(html).not.toContain('co-actions');
    expect(html).toContain('<h3 id="cta-h">');
  });
});

describe('notes and badges', () => {
  it('IllustrativeBadge has the exact text and class', () => {
    const html = r(h(IllustrativeBadge));
    expect(html).toContain('fc-illustrative');
    expect(html).toContain('ui-status--none');
    expect(html).toContain('Illustrative example – fictional company');
  });
  it('GraphMissingNote has the exact text', () => {
    expect(r(h(GraphMissingNote))).toContain('Live data appears once the Obligation Graph snapshot is synced');
  });
  it('NotLegalAdvice has default and custom wording', () => {
    expect(r(h(NotLegalAdvice))).toContain('not legal advice');
    expect(r(h(NotLegalAdvice, null, 'Custom words.'))).toContain('Custom words.');
  });
  it('AvailabilityBadge states both modes in words', () => {
    expect(r(h(AvailabilityBadge, { availability: 'now' }))).toContain('Available now');
    expect(r(h(AvailabilityBadge, { availability: 'early' }))).toContain('Early access');
  });
});

describe('house rules', () => {
  it('no component output contains an exclamation mark or hard-coded colour', () => {
    const all = [
      r(h(OfferHero, { title: 'T', promise: 'P', availability: 'early' })), r(h(ProcessTimeline, { steps, defaultExpanded: true })), r(h(FaqAccordion, { items: faq })),
      r(h(NotLegalAdvice)), r(h(GraphMissingNote)), r(h(IllustrativeBadge)), r(h(SampleOutputFrame, { title: 'x', draft: true, children: h('p') })),
    ].join('');
    expect(all).not.toContain('!');
    expect(all).not.toMatch(/#[0-9a-fA-F]{6}/);
  });
});
