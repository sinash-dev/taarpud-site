import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { buildDemo } from '../../../lib/companiesDemo';
import { getDemo } from '../../../components/companies/viz/useDemo';
import Assessment, { ASSESSMENT_STEPS, CoverageSection, CustomerDutiesFrame, ObligationsFrame, SampleReport, customerMarkets, dateText } from '../../../pages/company/Assessment';
import { STATIC_PAGES } from '../../routes';
import * as content from '../assessment';
import { CTA_FALLBACK, FAQ, HERO, INTAKE, STEPS, TOC, priceCard } from '../assessment';

const everyString = (v: unknown, out: string[] = []): string[] => {
  if (typeof v === 'string') out.push(v);
  else if (Array.isArray(v)) v.forEach((x) => everyString(x, out));
  else if (v && typeof v === 'object') Object.values(v).forEach((x) => everyString(x, out));
  return out;
};
const allText = everyString({ ...content }).join('\n');
const render = (el: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(el);
const TODAY = '2026-11-30';

describe('assessment content', () => {
  it('has a comprehensive FAQ with unique short ids', () => {
    expect(FAQ.length).toBeGreaterThanOrEqual(15);
    const ids = FAQ.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const f of FAQ) {
      expect(f.id).toMatch(/^[a-z][a-z0-9-]{1,24}$/);
      const sentences = f.a.split(/(?<=[.?])\s+/).filter(Boolean).length;
      expect(sentences).toBeGreaterThanOrEqual(2);
      expect(sentences).toBeLessThanOrEqual(6);
    }
  });
  it('answers the required questions', () => {
    const qs = FAQ.map((f) => f.q.toLowerCase()).join('\n');
    for (const needle of ['legal advice', 'reviews', 'role', 'jurisdictions', 'current', 'law changes', 'nda', 'how long', 'share', 'implement', 'law firm', 'many ai systems', 'language', 'pay', 'start small']) expect(qs).toContain(needle);
    expect(FAQ.find((f) => f.id === 'jurisdictions')?.a).toContain('(#coverage)');
  });
  it('has seven complete process steps', () => {
    expect(STEPS).toHaveLength(7);
    for (const s of STEPS) {
      for (const k of ['title', 'what', 'prepare', 'duration', 'output', 'details'] as const) expect((s[k] ?? '').length).toBeGreaterThan(5);
      expect(['you', 'us', 'together']).toContain(s.who);
    }
    expect(new Set(STEPS.map((s) => s.id)).size).toBe(7);
    expect(ASSESSMENT_STEPS).toHaveLength(7);
  });
  it('lists the eight intake topics, each with a reason', () => {
    expect(INTAKE.map((q) => q.topic)).toEqual(['Purpose', 'Users', 'Markets', 'Role', 'Models and vendors', 'Data types', 'Decisions made', 'Human oversight']);
    for (const q of INTAKE) { expect(q.asks.length).toBeGreaterThan(20); expect(q.why.length).toBeGreaterThan(20); expect(q.why.split('.').filter(Boolean).length).toBeLessThanOrEqual(2); }
  });
  it('resolves every internal link to a static page', () => {
    const paths = new Set(STATIC_PAGES.map((p) => p.path));
    const links = [...allText.matchAll(/\]\((\/[^)\s#]*)(#[^)\s]*)?\)/g)].map((m) => m[1]);
    links.push(...CTA_FALLBACK.map((l) => l.to), '/services/assessment');
    expect(links.length).toBeGreaterThan(3);
    for (const l of links) expect(paths.has(l.replace(/\/$/, '') || '/')).toBe(true);
    const anchors = [...allText.matchAll(/\]\((#[^)\s]*)\)/g)].map((m) => m[1].slice(1));
    const ids = new Set(TOC.map((t) => t.id));
    for (const a of anchors) expect(ids.has(a)).toBe(true);
    expect(ids.has(HERO.secondary?.to.slice(1) ?? '')).toBe(true);
  });
  it('has no exclamation marks, no years, no banned words and no typed rule facts', () => {
    expect(allText).not.toContain('!');
    expect(allText).not.toMatch(/\b(19|20)\d\d\b/);
    expect(allText).not.toMatch(/guarantee|accredit|we examine|partner law firm|gap list/i);
    expect(allText).not.toMatch(/\bArticle\s+\d|\bArt\.\s*\d|\bAnnex\s+[IVX]+\b/);
  });
  it('keeps CTA events as page-purpose names', () => {
    for (const e of [HERO.primary?.event, priceCard().cta?.event, content.CTA_BAND.event]) expect(e).toMatch(/^assessment-[a-z]+$/);
    expect(HERO.primary?.label).toBe('Request an assessment');
    expect(HERO.primary?.subject).toBe('Assessment request');
  });
  it('reads the price from the site settings', () => {
    expect(priceCard().price).toBe('€3,000');
  });
});

describe('assessment page', () => {
  const html = render(h(Assessment));
  it('renders one h1, the required phrases and no dead buttons', () => {
    expect(html.match(/<h1/g)).toHaveLength(1);
    for (const t of ['not legal advice', 'qualified lawyer', 'not a legal opinion', 'gaps to close', 'comply once control plan']) expect(html).toContain(t);
    expect((html.match(/btn-primary/g) ?? []).length).toBeLessThanOrEqual(1);
    expect(html).not.toMatch(/<a href="(?:https?:|mailto:)[^"]*" class="btn btn-primary"/); // only the hero in-page link may be solid
    expect(html).not.toContain('!');
    expect(html).not.toMatch(/\b(null|undefined|NaN)\b/);
  });
  it('has no heading level skips', () => {
    const levels = [...html.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
    for (let i = 1; i < levels.length; i++) expect(levels[i] - levels[i - 1]).toBeLessThanOrEqual(1);
  });
  it('puts the illustrative badge on the story and on every sample frame', () => {
    const frames = (html.match(/class="ui-fv-frame"/g) ?? []).length;
    expect(frames).toBeGreaterThanOrEqual(9);
    const badges = (html.match(/Illustrative example – fictional company/g) ?? []).length;
    expect(badges).toBeGreaterThanOrEqual(frames + 1);
  });
  it('shows every FAQ answer and links the coverage list', () => {
    expect(html).toContain('id="coverage"');
    expect(html).toContain('href="#coverage"');
    for (const f of FAQ) expect(html).toContain(f.q.replace(/&/g, '&amp;'));
  });
});

describe('graph sections with live data', () => {
  const demo = getDemo(TODAY);
  it('shows "until <date>" wherever a duty has an end date, and external links with noopener', () => {
    const ended = demo.tableRows.filter((o) => o.effectiveUntil);
    expect(ended.length).toBeGreaterThan(0);
    const out = render(h(ObligationsFrame, { demo }));
    for (const o of ended) expect(dateText(o).until).toMatch(/^until \d/);
    expect(out).toMatch(/until \d{1,2} \w{3} \d{4}/);
    const anchors = out.match(/<a [^>]*href="https?:[^>]*>/g) ?? [];
    expect(anchors.length).toBeGreaterThan(5);
    for (const a of anchors) expect(a).toContain('rel="noopener noreferrer"');
    expect(out).toContain('Draft – not yet reviewed');
  });
  it('keeps New York City duties in a separate customer table with its own note', () => {
    expect(customerMarkets(demo)).toContain('US-NYC');
    const own = render(h(ObligationsFrame, { demo }));
    const cust = render(h(CustomerDutiesFrame, { demo }));
    expect(own).not.toContain('New York City');
    expect(cust).toContain('New York City');
    expect(cust).toContain('lists no provider duty for this profile');
  });
  it('lists every instrument from the coverage data', () => {
    const out = render(h(CoverageSection, { demo }));
    for (const c of demo.coverage) expect(out).toContain(c.shortName.replace(/&/g, '&amp;'));
    expect(demo.coverage.length).toBeGreaterThan(0);
  });
});

describe('placeholder demo', () => {
  const demo = buildDemo(null, TODAY);
  it('renders every graph section without dates, law names or errors', () => {
    expect(demo.isPlaceholder).toBe(true);
    const out = render(h('div', null, h(SampleReport, { demo }), h(CoverageSection, { demo })));
    expect(out).toContain('Live data appears once the Obligation Graph snapshot is synced');
    expect(out).not.toContain('Draft – not yet reviewed');
    expect(out).not.toMatch(/\b(null|undefined|NaN)\b/);
    expect(out).not.toContain('!');
    expect(out).not.toMatch(/\b(19|20)\d\d\b/);
  });
});
