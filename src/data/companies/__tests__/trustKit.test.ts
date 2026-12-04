import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import * as content from '../trustKit';
import { BAND, FAQ, HERO, PLANS, STEPS, TOC } from '../trustKit';
import { STATIC_PAGES } from '../../routes';
import { buildDemo } from '../../../lib/companiesDemo';
import TrustKit, { ChangeAlertSample, ReadinessSample } from '../../../pages/company/TrustKit';
import { ILLUSTRATIVE_TEXT } from '../../../components/companies';

const allText = JSON.stringify(content);
const paths = new Set(STATIC_PAGES.map((p) => p.path));
const page = renderToStaticMarkup(h(TrustKit));
const placeholder = buildDemo(null, '2026-01-01');

describe('trust-kit content', () => {
  it('has at least 18 FAQ items with unique ids and 2 to 6 sentences each', () => {
    expect(FAQ.length).toBeGreaterThanOrEqual(18);
    expect(new Set(FAQ.map((f) => f.id)).size).toBe(FAQ.length);
    for (const f of FAQ) {
      expect(f.q.endsWith('?')).toBe(true);
      const sentences = f.a.split(/(?<=[.?])\s+(?=[A-Z"\[`])/).length;
      expect(sentences, f.id).toBeGreaterThanOrEqual(2);
      expect(sentences, f.id).toBeLessThanOrEqual(6);
    }
  });

  it('has nine complete steps with unique ids', () => {
    expect(STEPS).toHaveLength(9);
    expect(new Set(STEPS.map((s) => s.id)).size).toBe(9);
    for (const s of STEPS) {
      for (const k of ['title', 'what', 'prepare', 'duration', 'output', 'details'] as const) expect((s[k] ?? '').length, `${s.id}.${k}`).toBeGreaterThan(10);
      expect(['you', 'us', 'together']).toContain(s.who);
    }
  });

  it('links only to pages that exist', () => {
    const targets = [...allText.matchAll(/\]\((\/[^)\s#]*)/g)].map((m) => m[1]);
    for (const b of [...BAND.fallback, HERO.secondary!]) if (b.to.startsWith('/')) targets.push(b.to.split('#')[0]);
    expect(targets.length).toBeGreaterThan(3);
    for (const t of targets) expect(paths.has(t), t).toBe(true);
  });

  it('keeps toc ids matching the sections of the page', () => {
    for (const t of TOC) expect(page, t.id).toContain(`id="${t.id}"`);
  });

  it('has no exclamation marks, no years and no placeholder words', () => {
    expect(allText).not.toContain('!');
    expect(allText).not.toMatch(/\b(19|20)\d\d\b/);
    expect(allText).not.toMatch(/\b(null|undefined|NaN)\b/);
  });

  it('uses the shared CTA terms and event names', () => {
    expect(HERO.primary?.subject).toBe('AI Trust Kit early access');
    expect(HERO.primary?.label).toBe('Join early access');
    expect(BAND.event).toBe('trust-kit-band');
    expect(PLANS.readiness.cta?.event).toBe('trust-kit-plan-readiness');
  });
});

describe('TrustKit page', () => {
  it('renders one h1, planned features, the import file and no dead controls', () => {
    expect(page.match(/<h1/g)).toHaveLength(1);
    expect(page).toContain('planned');
    expect(page).toContain('trust-kit-import.json');
    expect(page).toContain('not legal advice');
    expect((page.match(/btn-primary/g) ?? []).length).toBeLessThanOrEqual(1);
    expect(page).not.toMatch(/<a href="(?:https?:|mailto:)[^"]*" class="btn btn-primary"/); // only the hero in-page link may be solid
    expect(page).not.toContain('Get in touch');
    expect(page).not.toContain('Enquiries');
    expect(page).not.toContain('!');
    expect(page).not.toMatch(/<a[^>]*>\s*<\/a>/);
  });

  it('keeps heading levels in order (no h4 and no skips)', () => {
    const levels = [...page.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
    for (let i = 1; i < levels.length; i += 1) expect(levels[i] - levels[i - 1], `heading ${i}`).toBeLessThanOrEqual(1);
  });

  it('shows the illustrative badge on the story and every sample', () => {
    const n = page.split(ILLUSTRATIVE_TEXT).length - 1;
    expect(n).toBeGreaterThanOrEqual(6);
  });

  it('draws the request access button as a non-interactive picture', () => {
    expect(page).toContain('fp-trustkit-fakebtn');
    expect(page).not.toMatch(/<button[^>]*>[^<]*Request access/);
    expect(page).not.toMatch(/<a[^>]*>[^<]*Request access/);
    expect(page).toContain('Self-assessed by Lumen Chat – not a certification');
    expect(page).toContain('is a drawn shape and does nothing when clicked');
  });

  it('includes the sample questionnaire rows with citations and a Needs input row', () => {
    expect(page).toContain('AI Policy v2, §3');
    expect(page).toContain('Model card, Evaluation');
    expect(page).toContain('Needs input');
    expect(page).toContain('CycloneDX');
  });

  it('never claims compliance in the samples', () => {
    expect(allText).not.toMatch(/\b(we are|is|are) (fully )?compliant\b|\bcertified\b|guarantee/i);
  });
});

describe('graph sections with the placeholder demo', () => {
  it('render the readiness figure and the change alert without data', () => {
    const r = renderToStaticMarkup(h(ReadinessSample, { demo: placeholder }));
    const c = renderToStaticMarkup(h(ChangeAlertSample, { demo: placeholder }));
    expect(r).toContain('Live data appears once the Obligation Graph snapshot is synced');
    expect(c).toContain('Live data appears once the Obligation Graph snapshot is synced');
    expect(r).toContain(ILLUSTRATIVE_TEXT);
    expect(c).toContain(ILLUSTRATIVE_TEXT);
    expect(r).not.toContain('Draft – not yet reviewed');
    expect(c).not.toContain('Draft – not yet reviewed');
  });
});
