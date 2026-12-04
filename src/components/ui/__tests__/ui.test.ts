import { readFileSync } from 'node:fs';
import { createElement as h, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Disclosure, OpenAll } from '../Disclosure';
import { Entry, EntryList } from '../Entry';
import { FactStrip } from '../FactStrip';
import { FrameViewer } from '../FrameViewer';
import { MarginNote, WithMargin } from '../MarginNote';
import { PageHeader } from '../PageHeader';
import { Status, STATUS_ICON, type StatusTone } from '../Status';
import { countOf, hashId, holdsKeyFact, openAllLabel } from '../logic';
import { ReviewBadge } from '../../ReviewBadge';

const html = (el: ReactElement) => renderToStaticMarkup(el);
const text = (s: string) => s.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const facts = [{ label: 'Status', value: 'Available now' }, { label: 'Price', value: 'From EUR 3,000', note: 'per system' }];

const frames = [
  { id: 'f-one', title: 'Executive summary', labels: h('span', null, 'Example output'), body: h('p', null, 'Body one'), how: 'Read it so.' },
  { id: 'f-two', title: 'Dates that matter', labels: h('span', null, 'Illustrative example – fictional company'), body: h('p', null, 'Body two') },
];

const primitives: [string, () => ReactElement][] = [
  ['PageHeader', () => h(PageHeader, { trail: [{ label: 'For companies', to: '/for-companies' }, { label: 'Assessment' }], title: 'Title', lead: h('p', null, 'Lead'), facts, note: 'Price terms.', actions: h('a', { href: '#x' }, 'Go') })],
  ['FactStrip', () => h(FactStrip, { facts })],
  ['EntryList', () => h(EntryList, null, h(Entry, { reference: 'Art. 5', title: 'A duty', status: h(Status, { tone: 'draft', label: 'Draft – not yet reviewed' }) }, 'Text'))],
  ['Disclosure', () => h(Disclosure, { summary: 'Question', count: '1 question', id: 'faq-x' }, h('p', null, 'Answer'))],
  ['OpenAll', () => h(OpenAll)],
  ['Status', () => h(Status, { tone: 'now', label: 'Available now' })],
  ['MarginNote', () => h(WithMargin, { notes: h(MarginNote, { title: 'Not legal advice' }, 'General information.') }, h('p', null, 'Main'))],
  ['FrameViewer', () => h(FrameViewer, { frames })],
];

const MODES = [
  { name: 'light', theme: 'light', dir: 'ltr' },
  { name: 'dark', theme: 'dark', dir: 'ltr' },
  { name: 'rtl', theme: 'light', dir: 'rtl' },
] as const;

describe('primitives render in light, dark and rtl', () => {
  for (const [name, make] of primitives) {
    it(`${name}: same content in every mode, nothing theme-dependent in the markup`, () => {
      const out = MODES.map((m) => html(h('div', { 'data-theme': m.theme, dir: m.dir }, make())));
      for (const o of out) expect(text(o).length).toBeGreaterThan(0);
      const inner = (s: string) => s.replace(/^<div[^>]*>/, '').replace(/<\/div>$/, '');
      expect(inner(out[1])).toBe(inner(out[0]));
      expect(inner(out[2])).toBe(inner(out[0]));
      expect(out[2]).toContain('dir="rtl"');
      expect(out[1]).toContain('data-theme="dark"');
    });
  }
});

describe('ui.css', () => {
  const css = readFileSync(new URL('../ui.css', import.meta.url), 'utf8');
  const code = css.replace(/\/\*[\s\S]*?\*\//g, '');
  it('uses logical properties only (right-to-left follows by itself)', () => {
    expect(code).not.toMatch(/(?:margin|padding|border)-(?:left|right)\b/);
    expect(code).not.toMatch(/(?:^|[;{\s])(?:left|right)\s*:/);
    expect(code).not.toMatch(/text-align\s*:\s*(?:left|right)/);
    expect(code).not.toMatch(/(?:^|[;{\s])(?:width|height)\s*:/);
  });
  it('has no literal colours: tokens only', () => {
    expect(code).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(code).not.toMatch(/\brgba?\(/);
  });
  it('sets focus-visible on the disclosure summary and has a print rule for hidden frames', () => {
    expect(code).toMatch(/\.ui-disc-sum:focus-visible/);
    expect(code).toMatch(/@media print[\s\S]*\.ui-fv-frame\[hidden\]/);
  });
});

describe('FactStrip', () => {
  it('is a dl with dt and dd, two to four facts', () => {
    const o = html(h(FactStrip, { facts }));
    expect(o).toContain('<dl class="ui-facts"');
    expect(o).toContain('<dt>Price</dt>');
    expect(o).toContain('per system');
    expect(html(h(FactStrip, { facts: [facts[0]] }))).toBe('');
    expect(html(h(FactStrip, {}))).toBe('');
    const five = Array.from({ length: 5 }, (_, i) => ({ label: `L${i}`, value: `V${i}` }));
    expect(html(h(FactStrip, { facts: five })).match(/<dt>/g)).toHaveLength(4);
  });
});

describe('PageHeader', () => {
  it('has crumbs, one h1, a lead, the facts, a note and the actions', () => {
    const o = html(primitives[0][1]());
    expect(o.match(/<h1/g)).toHaveLength(1);
    expect(o).toContain('aria-label="Breadcrumb"');
    expect(o).toContain('ui-facts');
    expect(o).toContain('Price terms.');
    expect(o).toContain('class="ui-ph-actions"');
    expect(o.indexOf('Breadcrumb')).toBeLessThan(o.indexOf('<h1'));
  });
});

describe('Entry', () => {
  it('is a list item with the reference, the title, the text and the status', () => {
    const o = html(primitives[2][1]());
    expect(o).toMatch(/^<ul class="ui-entries"/);
    expect(o).toContain('class="ui-entry-ref">Art. 5<');
    expect(o).toContain('Draft – not yet reviewed');
    expect(html(h(EntryList, { ordered: true }, h(Entry, { title: 'x' })))).toMatch(/^<ol/);
    expect(html(h(Entry, { reference: '2 Aug 2026', date: true, title: 'x' }))).toContain('ui-entry-ref--date');
  });
});

describe('Disclosure', () => {
  it('is a native details: closed by default, all text in the DOM, open on request', () => {
    const o = html(h(Disclosure, { summary: 'Q', id: 'faq-a' }, h('p', null, 'The answer')));
    expect(o).toMatch(/^<details[^>]* id="faq-a"/);
    expect(o).not.toContain(' open=""');
    expect(o).toContain('The answer');
    expect(o).not.toContain('hidden');
    expect(html(h(Disclosure, { summary: 'Q', open: true }, 'x'))).toContain(' open=""');
  });
  it('the summary holds the heading and the count', () => {
    const o = html(h(Disclosure, { summary: 'Q', count: '3 items' }, 'x'));
    expect(o).toMatch(/<summary class="ui-disc-sum"><h3 class="ui-disc-title">Q<\/h3><span class="ui-disc-count">3 items<\/span>/);
  });
  it('OpenAll starts with its open label', () => {
    expect(html(h(OpenAll))).toContain('>Open all<');
  });
});

describe('Status', () => {
  const tones: StatusTone[] = ['now', 'next', 'check', 'none', 'draft'];
  it('keeps the exact words, with an icon and a tone class, for every tone', () => {
    for (const t of tones) {
      const o = html(h(Status, { tone: t, label: 'Exact words' }));
      expect(o).toContain('>Exact words<');
      expect(o).toContain(`ui-status--${t}`);
      expect(o).toContain('<svg');
    }
    expect(new Set(tones.map((t) => STATUS_ICON[t])).size).toBe(tones.length);
  });
  it('ReviewBadge keeps its label and the older pill draft classes', () => {
    const o = html(h(ReviewBadge, { status: 'machine_draft' }));
    expect(o).toContain('Draft – not yet reviewed');
    expect(o).toContain('pill draft');
    expect(o).toContain('ui-status--draft');
    expect(html(h(ReviewBadge, { status: 'human_reviewed' }))).toBe('');
  });
});

describe('MarginNote', () => {
  it('puts the notes before the content, so a caveat is never moved behind it', () => {
    const o = html(primitives[6][1]());
    expect(o.indexOf('Not legal advice')).toBeLessThan(o.indexOf('Main'));
    expect(o).toContain('<aside class="ui-note">');
  });
});

describe('FrameViewer', () => {
  it('keeps every frame in the DOM with its own labels, one visible, and a contents list with deep links', () => {
    const o = html(h(FrameViewer, { frames }));
    expect(o.match(/<section/g)).toHaveLength(2);
    expect(o).toContain('Example output');
    expect(o).toContain('Illustrative example – fictional company');
    expect(o).toContain('Body one');
    expect(o).toContain('Body two');
    expect(o).toContain('id="f-one"');
    expect(o).toContain('href="#f-two"');
    expect(o.match(/ hidden=""/g)).toHaveLength(1);
    expect(o).toContain('Show all');
    expect(o).toContain('How to read this: Executive summary');
  });
});

describe('logic', () => {
  it('holdsKeyFact finds prices, dates, fines, duty references and the caveat', () => {
    for (const t of ['From €3,000 per system', 'about EUR 3000', 'Applies from 2 August 2026.', 'Fines of up to 7%', 'See Article 50.', 'This is not legal advice.', 'Prices exclude VAT.', 'due on 2 Dec']) {
      expect(holdsKeyFact(t), t).toBe(true);
    }
    for (const t of ['We analyse.', 'Send a short description.', 'We talk about scope.']) expect(holdsKeyFact(t), t).toBe(false);
    expect(holdsKeyFact(undefined, '', 'We analyse.')).toBe(false);
    expect(holdsKeyFact('x', 'costs $5')).toBe(true);
  });
  it('hashId decodes and rejects empty or malformed fragments', () => {
    expect(hashId('#faq-a')).toBe('faq-a');
    expect(hashId('#a%20b')).toBe('a b');
    expect(hashId('')).toBeUndefined();
    expect(hashId('#')).toBeUndefined();
    expect(hashId('#%E0%A4%A')).toBeUndefined();
  });
  it('labels', () => {
    expect(openAllLabel(false)).toBe('Open all');
    expect(openAllLabel(true)).toBe('Close all');
    expect(openAllLabel(true, 'Open all steps', 'Close all steps')).toBe('Close all steps');
    expect(countOf(1, 'step', 'steps')).toBe('1 step');
    expect(countOf(3, 'step', 'steps')).toBe('3 steps');
  });
});
