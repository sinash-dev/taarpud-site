import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { FactStrip, OfferHero } from '../index';
import type { HeroFact } from '../types';

const r = (el: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(el);
const facts: HeroFact[] = [{ label: 'Status', value: 'Available now' }, { label: 'Price', value: 'From X', note: 'per system' }];
const base = { title: 'T', promise: 'P', secondary: { label: 'See a sample report', to: '#sample' }, primary: { subject: 'S', label: 'Request', event: 'x-hero' } };

describe('FactStrip', () => {
  it('is a real dl with dt and dd', () => {
    const html = r(h(FactStrip, { facts }));
    expect(html).toContain('<dl class="ui-facts"');
    expect(html).toContain('<dt>Price</dt>');
    expect(html).toContain('<dd class="ui-fact-value">From X</dd>');
    expect(html).toContain('per system');
  });
  it('renders nothing without facts', () => {
    expect(r(h(FactStrip, {}))).toBe('');
    expect(r(h(FactStrip, { facts: [] }))).toBe('');
  });
});

describe('OfferHero with facts', () => {
  it('no facts: no strip, secondary stays plain', () => {
    const html = r(h(OfferHero, base));
    expect(html).not.toContain('ui-facts');
    expect(html).not.toContain('btn-primary');
  });
  it('facts without a contact route: the sample link is the only solid button, no contact CTA', () => {
    const html = r(h(OfferHero, { ...base, facts, factsNote: 'Founding note.', contact: { form: '', email: '' } }));
    expect(html).toContain('ui-facts');
    expect(html).toContain('Founding note.');
    expect(html).toContain('<a href="#sample" class="btn btn-primary">See a sample report</a>');
    expect(html).not.toContain('Request</a>');
    expect(html.match(/btn-primary/g)).toHaveLength(1);
  });
  it('facts with a contact route: contact is solid, the sample link is plain', () => {
    const html = r(h(OfferHero, { ...base, facts, contact: { form: 'https://f.example.org', email: '' } }));
    expect(html.match(/btn-primary/g)).toHaveLength(1);
    expect(html).toContain('<a href="#sample" class="btn">See a sample report</a>');
  });
});
