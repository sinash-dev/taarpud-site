import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { STATIC_PAGES } from '../../routes';
import { API_DISCLAIMER, buildDemo } from '../../../lib/companiesDemo';
import { getDemo } from '../../../components/companies/viz/useDemo';
import { parseRich } from '../../../components/companies';
import Api, { ApiCallsSection, ApiCoverageSection, ApiExampleTabs, ApiUpdatesSection, cleanJson, demoNotes, exampleFor, liveNotes, nextTab, prettyJson, requestText } from '../../../pages/company/Api';
import * as C from '../api';

const placeholder = buildDemo(null, '2030-01-01');
const live = getDemo();

const allText = (): string => JSON.stringify([C.HERO, C.SOUNDS, C.TERMS, C.DATA, C.STORY, C.CALLS, C.UPDATES, C.COVERAGE, C.FORMATS, C.ACCESS, C.STEPS, C.FAQ, C.BAND, C.NLA_NOTE]);

describe('api content', () => {
  it('has at least 15 FAQ items with unique short ids and answers of 2 to 6 sentences', () => {
    expect(C.FAQ.length).toBeGreaterThanOrEqual(15);
    const ids = C.FAQ.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const f of C.FAQ) {
      expect(f.id).toMatch(/^[a-z0-9-]{2,24}$/);
      const n = f.a.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').split(/(?<=[.?])\s+/).filter(Boolean).length;
      expect(n, f.id).toBeGreaterThanOrEqual(2);
      expect(n, f.id).toBeLessThanOrEqual(6);
    }
  });
  it('covers the topics the brief lists', () => {
    const q = C.FAQ.map((f) => f.q.toLowerCase()).join('\n');
    for (const w of ['format', 'updated', 'review status', 'historical', 'offline', 'credit', 'rate limits', 'jurisdictions', 'legal advice', 'support', 'evaluate', 'licence', 'commercial']) expect(q, w).toContain(w);
  });
  it('fills every process step completely', () => {
    expect(C.STEPS.map((s) => s.id)).toEqual(['request', 'call', 'pilot', 'integration', 'licence', 'production']);
    for (const s of C.STEPS) {
      for (const k of ['what', 'prepare', 'duration', 'output', 'details'] as const) expect((s[k] ?? '').trim().length, `${s.id}.${k}`).toBeGreaterThan(10);
      expect(['you', 'us', 'together']).toContain(s.who);
    }
  });
  it('resolves every internal link to a static page', () => {
    const text = allText();
    const found = new Set<string>();
    for (const m of text.matchAll(/\]\((\/[^)#\s]*)/g)) found.add(m[1]);
    for (const l of [...C.BAND.fallback.map((x) => x.to), ...C.OTHER_LINKS, C.HERO.secondary.to]) if (l.startsWith('/')) found.add(l);
    const known = new Set(STATIC_PAGES.map((p) => p.path));
    for (const p of found) expect(known.has(p) || p === '/', p).toBe(true);
  });
  it('has no exclamation marks, no years and no forbidden words', () => {
    const t = allText();
    expect(t).not.toContain('!');
    expect(t).not.toMatch(/\b(19|20)\d\d\b/);
    expect(t).not.toMatch(/\b(null|undefined|NaN)\b/);
    expect(t).not.toMatch(/webhooks? (are|is) (available|supported)|guarantee[sd]? /i);
  });
  it('uses the agreed terms, subject and event names', () => {
    expect(C.API_SUBJECT).toBe('Obligation Graph API access');
    expect(C.BAND.label).toBe('Ask about API access');
    expect(C.HERO.primary.event).toBe('api-hero');
    expect(C.BAND.event).toBe('api-band');
    expect(C.HERO.availability).toBe('early');
  });
  it('parses its rich text without leaving raw markers', () => {
    for (const f of C.FAQ) expect(JSON.stringify(parseRich(f.a))).not.toContain('**');
  });
});

describe('json helpers', () => {
  it('drops null and undefined and pretty prints with two spaces', () => {
    const v = { a: 1, b: null, c: undefined, d: [1, null, { e: undefined, f: 'x' }] };
    expect(cleanJson(v)).toEqual({ a: 1, d: [1, { f: 'x' }] });
    const s = prettyJson(v);
    expect(s).toContain('\n  "a": 1');
    expect(s).not.toMatch(/null|undefined/);
  });
  it('builds a request with headers and a body only when there is one', () => {
    const get = requestText({ method: 'GET', path: '/v1/x' }, C.CALLS.headers, C.CALLS.bodyHeader);
    expect(get.split('\n')[0]).toBe('GET /v1/x');
    expect(get).toContain('Authorization: Bearer');
    expect(get).not.toContain('Content-Type');
    const post = requestText({ method: 'POST', path: '/v1/y', body: { a: 1 } }, C.CALLS.headers, C.CALLS.bodyHeader);
    expect(post).toContain('Content-Type: application/json');
    expect(post).toContain('"a": 1');
  });
});

describe('tab keys', () => {
  it('moves with arrows, wraps, and jumps with Home and End', () => {
    expect(nextTab('ArrowRight', 0, 4)).toBe(1);
    expect(nextTab('ArrowRight', 3, 4)).toBe(0);
    expect(nextTab('ArrowLeft', 0, 4)).toBe(3);
    expect(nextTab('ArrowDown', 1, 4)).toBe(2);
    expect(nextTab('ArrowUp', 1, 4)).toBe(0);
    expect(nextTab('Home', 2, 4)).toBe(0);
    expect(nextTab('End', 1, 4)).toBe(3);
    expect(nextTab('a', 1, 4)).toBeNull();
    expect(nextTab('Home', 0, 0)).toBeNull();
  });
});

describe('placeholder demo', () => {
  it('has no examples and renders the notes without data', () => {
    expect(placeholder.apiExamples).toBeNull();
    const html = renderToStaticMarkup(h(ApiCallsSection, { demo: placeholder }));
    expect(html).toContain('Live data appears once the Obligation Graph snapshot is synced');
    expect(html).toContain(API_DISCLAIMER);
    expect(html).not.toContain('Authorization: Bearer');
    expect(html).not.toMatch(/\b(null|undefined|NaN)\b/);
  });
  it('renders the versions and coverage sections with a note', () => {
    for (const C2 of [ApiUpdatesSection, ApiCoverageSection]) {
      const html = renderToStaticMarkup(h(C2, { demo: placeholder }));
      expect(html).toContain('Live data appears once the Obligation Graph snapshot is synced');
      expect(html).not.toMatch(/\b(null|undefined|NaN)\b/);
    }
  });
});

describe('page with the snapshot', () => {
  const html = renderToStaticMarkup(h(Api));
  it('renders one h1 and a sound heading order', () => {
    expect(html.match(/<h1/g)).toHaveLength(1);
    const levels = [...html.matchAll(/<h([1-6])[ >]/g)].map((m) => Number(m[1]));
    for (let i = 1; i < levels.length; i++) expect(levels[i] - levels[i - 1]).toBeLessThanOrEqual(1);
  });
  it('has the tabs with roles, roving tabindex and a focusable pre', () => {
    expect(html).toContain('role="tablist"');
    expect(html.match(/role="tab"/g)).toHaveLength(4);
    expect(html.match(/role="tabpanel"/g)).toHaveLength(4);
    expect(html.match(/tabindex="-1"/g)?.length).toBeGreaterThanOrEqual(3);
    expect(html).toMatch(/<pre[^>]*tabindex="0"/);
  });
  it('has the disclaimer, the illustrative badge, the not legal advice note and no empty values', () => {
    expect(html).toContain(API_DISCLAIMER);
    expect(html).toContain('Illustrative example');
    expect(html).toContain('not legal advice');
    expect(html).toContain('What this response tells you');
    expect(html).not.toContain('!');
    expect(html).not.toMatch(/\b(null|undefined|NaN)\b/);
    expect(html).not.toContain('Get in touch');
    expect((html.match(/btn-primary/g) ?? []).length).toBeLessThanOrEqual(1);
    expect(html).not.toMatch(/<a href="(?:https?:|mailto:)[^"]*" class="btn btn-primary"/); // only the hero in-page link may be solid
    expect(html).not.toContain('mailto:');
  });
  it('does not claim webhooks', () => {
    expect(html).not.toMatch(/webhooks? (are|is) (available|supported)|supports webhooks/i);
  });
  it('shows the coverage table from the graph', () => {
    if (live.coverage.length === 0) return;
    expect(html).toContain('<table');
    expect(html).toContain(live.coverage[0].shortName);
  });
  it('builds responses from real ids and keeps the diff honest', () => {
    const ex = live.apiExamples;
    if (!ex) return;
    const text = prettyJson(ex.change.response);
    if (live.movedDate) expect(text).toContain(live.movedDate.changeId);
    const note = liveNotes('change', live, exampleFor(live, 'change')!);
    expect(note.join(' ')).not.toMatch(/previously|was moved from/);
    expect(demoNotes(ex.listObligations)).not.toContain(API_DISCLAIMER);
  });
  it('renders the tabs component for a demo', () => {
    expect(renderToStaticMarkup(h(ApiExampleTabs, { demo: live }))).toContain('aria-selected="true"');
  });
});
