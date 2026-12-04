import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { LazyBoundary } from '../../components/LazyBoundary';
import GraphObligations from '../../components/GraphObligations';
import { EMPTY, type Answers } from '../classify';
import { graphBundle, graphMeta, instruments } from '../graph';
import type { GraphInstrument, GraphObligation } from '../graphCore';
import { applicableObligations, fromAnswers, groupByInstrument, uncoveredMarketNames, usStateLaws, warningText } from '../graphApplicability';

const TODAY = '2026-11-28';
const base = (o: Partial<Answers> = {}): Answers => ({ ...EMPTY, where: ['eu'], role: 'provider', area: 'employment', interact: ['chat'], personal: 'yes', ...o });
const run = (a: Answers, today = TODAY) => applicableObligations(fromAnswers(a).profile, today, graphBundle());
const ids = (r: ReturnType<typeof run>) => r.map((x) => x.obligation.id);
const status = (r: ReturnType<typeof run>, id: string) => r.find((x) => x.obligation.id === id)?.status;

describe('fromAnswers', () => {
  it('maps every field as the engine does', () => {
    const { profile, warnings } = fromAnswers(base({
      where: ['eu', 'uk', 'cn', 'kr', 'sg', 'other'], role: 'both', banned: ['social-scoring', 'ncii'], product: 'unsure', area: 'services', service: 'credit',
      narrow: 'yes', gpai: 'systemic', interact: ['chat', 'deepfake'], personal: 'yes', automated: 'yes', agent: 'yes',
    }));
    expect(profile).toEqual({
      markets: ['EU', 'UK', 'CN', 'KR', 'SG', 'other'], roles: ['provider', 'deployer'], prohibitedPractices: ['social-scoring', 'ncii'],
      safetyComponentOfRegulatedProduct: 'unsure', annexIIIArea: 'services', essentialService: 'credit', narrowProceduralTask: true, gpai: 'provides_systemic',
      interactions: ['chat', 'deepfake'], processesPersonalData: true, solelyAutomatedDecisions: true, agentic: true,
      consequentialDecisionDomains: [], aedtForHiringOrPromotion: false, frontierModelDeveloper: false,
    });
    expect(warnings).toEqual([]);
  });
  it('maps roles, gpai and booleans', () => {
    const r = (o: Partial<Answers>) => fromAnswers(base(o)).profile;
    expect(r({ role: 'provider' }).roles).toEqual(['provider']);
    expect(r({ role: 'deployer' }).roles).toEqual(['deployer']);
    expect(r({ role: 'distributor' }).roles).toEqual(['distributor']);
    expect(r({ gpai: 'no' }).gpai).toBe('none');
    expect(r({ gpai: 'yes' }).gpai).toBe('provides');
    expect(r({ narrow: 'no' }).narrowProceduralTask).toBe(false);
    expect('narrowProceduralTask' in r({})).toBe(false);
    expect('essentialService' in r({})).toBe(false);
    expect(r({ personal: 'no', automated: 'no', agent: 'no' })).toMatchObject({ processesPersonalData: false, solelyAutomatedDecisions: false, agentic: false });
  });
  it('maps us to US-other with the warning', () => {
    const { profile, warnings } = fromAnswers(base({ where: ['us', 'eu'] }));
    expect(profile.markets).toEqual(['US-other', 'EU']);
    expect(warnings).toEqual(['US state not specified; refine markets']);
    expect(warningText(warnings[0])).toMatch(/named state/);
  });
  it('warns on an empty market list', () => {
    const { profile, warnings } = fromAnswers(base({ where: [] }));
    expect(profile.markets).toEqual([]);
    expect(warnings).toEqual(['no market selected; no market-specific obligation will apply']);
    expect(warningText(warnings[0])).toMatch(/No place of use/);
  });
  it('deduplicates markets and banned practices, and drops unknown ones with a warning', () => {
    expect(fromAnswers(base({ where: ['eu', 'eu'] })).profile.markets).toEqual(['EU']);
    const { profile, warnings } = fromAnswers(base({ banned: ['ncii', 'ncii', 'bogus' as never] }));
    expect(profile.prohibitedPractices).toEqual(['ncii']);
    expect(warnings).toEqual(['unknown prohibited practice "bogus" ignored']);
  });
});

describe('applicableObligations on the bundle', () => {
  const exact = it.runIf(graphMeta().graphVersion === '2026.11.0');
  exact('(a) EU deployer of an employment screening tool', () => {
    const r = run(base({ role: 'deployer', narrow: 'no', interact: [] }));
    expect(r).toHaveLength(17);
    expect(status(r, 'eu-ai-act.art-26.use-per-instructions')).toBe('upcoming');
    expect(status(r, 'eu-ai-act.art-27.fria')).toBe('upcoming');
    expect(r.find((x) => x.obligation.id === 'eu-ai-act.art-26.worker-information')?.obligation.effectiveFrom).toBe('2027-12-02');
    expect(status(r, 'eu-ai-act.art-4.ai-literacy')).toBe('in_effect');
    expect(status(r, 'eu-gdpr.art-35.data-protection-impact-assessment')).toBe('in_effect');
    expect(r.filter((x) => x.instrument.id === 'eu-gdpr')).toHaveLength(3);
    expect(ids(r)).not.toContain('eu-ai-act.art-53-1-c.copyright-policy');
  });
  exact('(b) EU provider of a general-purpose model with systemic risk, chat and generate', () => {
    const r = run(base({ gpai: 'systemic', interact: ['chat', 'generate'], area: 'none' }));
    expect(r).toHaveLength(15);
    expect(status(r, 'eu-ai-act.art-55-1-a.systemic-risk-model-evaluation')).toBe('in_effect');
    expect(status(r, 'eu-ai-act.art-53-1-c.copyright-policy')).toBe('in_effect');
    expect(status(r, 'eu-ai-act.art-50-1.disclose-ai-interaction')).toBe('in_effect');
    expect(status(r, 'eu-ai-act.art-50-2.mark-synthetic-content')).toBe('in_effect');
    expect(r.filter((x) => x.status === 'upcoming')).toHaveLength(0);
  });
  exact('(b) shows art. 50 as upcoming before 2026-08-02', () => {
    const r = run(base({ gpai: 'systemic', interact: ['chat', 'generate'], area: 'none' }), '2026-07-01');
    expect(status(r, 'eu-ai-act.art-50-1.disclose-ai-interaction')).toBe('upcoming');
  });
  exact('(c) US and China, a chatbot that generates content', () => {
    const a = base({ where: ['us', 'cn'], interact: ['chat', 'generate'], area: 'none', personal: 'no' });
    const r = run(a);
    expect(r).toHaveLength(9);
    expect(new Set(r.map((x) => x.instrument.id))).toEqual(new Set(['cn-ai-labelling', 'cn-genai-measures']));
    expect(status(r, 'cn-ai-labelling.art-4.explicit-labels')).toBe('in_effect');
    expect(status(r, 'cn-genai-measures.art-12.content-labelling')).toBe('in_effect');
    expect(r.some((x) => x.instrument.id.startsWith('us-'))).toBe(false);
    expect(fromAnswers(a).warnings).toEqual(['US state not specified; refine markets']);
  });
  it('never lists voluntary frameworks (ISO and NIST)', () => {
    const all = run(base({ where: ['eu', 'uk', 'us', 'cn', 'kr', 'sg', 'other'], role: 'both', gpai: 'systemic', interact: ['chat', 'generate', 'deepfake', 'emotion', 'biometric-cat'], automated: 'yes', agent: 'yes' }));
    expect(all.length).toBeGreaterThan(0);
    expect(all.some((x) => x.instrument.id === 'iso-42001' || x.instrument.id === 'nist-ai-rmf')).toBe(false);
    expect(all.some((x) => x.instrument.bindingness === 'voluntary')).toBe(false);
  });
  it('returns nothing without a market', () => {
    expect(run(base({ where: [] }))).toEqual([]);
  });
  it('sorts by instrument, then date, then id, with one item per obligation', () => {
    const r = run(base({ where: ['eu', 'cn'], role: 'both', gpai: 'systemic', interact: ['chat', 'generate'] }));
    const key = (x: (typeof r)[number]) => `${x.instrument.id}|${x.obligation.effectiveFrom}|${x.obligation.id}`;
    const keys = r.map(key);
    expect(keys).toEqual([...keys].sort());
    expect(new Set(ids(r)).size).toBe(r.length);
    const g = groupByInstrument(r);
    expect(g.reduce((n, x) => n + x.items.length, 0)).toBe(r.length);
    expect(g.every((x) => x.inEffect + x.upcoming === x.items.length)).toBe(true);
  });
});

describe('applicableObligations on fixtures', () => {
  const inst = (id: string, markets: string[]): GraphInstrument => ({ id, name: id, shortName: id, jurisdiction: 'X', bindingness: 'binding', status: 'in_force', markets, officialUrl: 'https://example.org', lastVerified: '2026-01-01', review: { status: 'machine_draft' } });
  const obl = (id: string, o: Partial<GraphObligation> = {}): GraphObligation => ({ id, instrumentId: 'i1', kind: 'duty', title: id, summary: '', provisionRefs: [], roles: ['provider'], appliesWhen: true, effectiveFrom: '2026-01-01', tags: [], sourceUrl: 'https://example.org', review: { status: 'machine_draft' }, ...o });
  const profile = fromAnswers(base()).profile;
  const src = (obligations: GraphObligation[], markets = ['EU']) => ({ instruments: [inst('i1', markets)], obligations });

  it('drops an obligation when effectiveUntil is on or before today', () => {
    const s = src([obl('past', { effectiveUntil: '2026-11-27' }), obl('same', { effectiveUntil: TODAY }), obl('future', { effectiveUntil: '2026-11-29' }), obl('open')]);
    expect(applicableObligations(profile, TODAY, s).map((x) => x.obligation.id).sort()).toEqual(['future', 'open']);
  });
  it('matches the role "any"', () => {
    const s = src([obl('anyone', { roles: ['any'] }), obl('deployer-only', { roles: ['deployer'] })]);
    expect(applicableObligations(profile, TODAY, s).map((x) => x.obligation.id)).toEqual(['anyone']);
  });
  it('sets upcoming and in_effect by effectiveFrom, including the same day', () => {
    const s = src([obl('a', { effectiveFrom: TODAY }), obl('b', { effectiveFrom: '2026-11-29' })]);
    expect(applicableObligations(profile, TODAY, s).map((x) => x.status)).toEqual(['in_effect', 'upcoming']);
  });
  it('lists every matching context once', () => {
    const p = fromAnswers(base({ where: ['eu', 'uk'], role: 'both' })).profile;
    const s = { instruments: [inst('i1', ['EU', 'UK'])], obligations: [obl('o', { roles: ['any'] })] };
    const r = applicableObligations(p, TODAY, s);
    expect(r).toHaveLength(1);
    expect(r[0].contexts).toHaveLength(4);
  });
  it('evaluates the rule with { s, market, role }', () => {
    const rule = { and: [{ '==': [{ var: 's.annexIIIArea' }, 'employment'] }, { '==': [{ var: 'market' }, 'EU'] }, { '==': [{ var: 'role' }, 'provider'] }] };
    expect(applicableObligations(profile, TODAY, src([obl('r', { appliesWhen: rule })]))).toHaveLength(1);
    expect(applicableObligations(fromAnswers(base({ area: 'law' })).profile, TODAY, src([obl('r', { appliesWhen: rule })]))).toHaveLength(0);
  });
  it('never matches a "*" instrument', () => {
    expect(applicableObligations(profile, TODAY, src([obl('o')], ['*']))).toEqual([]);
  });
});

describe('GraphObligations section', () => {
  const html = (a: Answers) => renderToStaticMarkup(createElement(GraphObligations, { answers: a, today: TODAY }));
  it.runIf(graphMeta().graphVersion === '2026.11.0')('groups, dates, links and counts', () => {
    const h = html(base({ role: 'deployer', narrow: 'no', interact: [] }));
    expect(h).toContain('Obligations and dates (from the Obligation Graph)');
    expect(h).toContain('<details');
    expect(h).toContain('14 obligations: 1 in effect, 13 upcoming');
    expect(h).toContain('Applies from 2 Dec 2027');
    expect(h).toContain('In effect since 2 Feb 2025');
    expect(h).toContain('opens in a new tab');
    expect(h).toContain('target="_blank"');
    expect(h).toContain('Draft');
    expect(h).toContain('Graph version 2026.11.0');
    expect(h).not.toContain('US: refine');
  });
  it('shows the US note and a clear message when nothing applies', () => {
    expect(html(base({ where: ['us', 'cn'], interact: ['chat', 'generate'], area: 'none', personal: 'no' }))).toContain('US: refine the state for state laws');
    const none = html(base({ where: ['us'] }));
    expect(none).toContain('No obligations in the graph apply');
    expect(none).toContain('California SB 53');
  });
  it('explains an empty market list', () => {
    expect(html(base({ where: [] }))).toContain('No place of use was chosen');
  });
  it('always shows the indicative line, and names markets the graph does not cover', () => {
    const h = html(base({ where: ['uk', 'sg'] }));
    expect(h).toContain('indicative');
    expect(h).toContain('not legal advice');
    expect(h).toContain('does not cover the UK or Singapore yet');
    expect(h).not.toContain('<details');
    expect(html(base({ where: ['uk', 'eu'] }))).toContain('does not cover the UK yet');
  });
  it('derives coverage and the US state list from the instruments', () => {
    expect(uncoveredMarketNames(['UK', 'SG', 'other', 'EU', 'US-other'], instruments())).toEqual(['the UK', 'Singapore', 'other places']);
    expect(usStateLaws(instruments()).length).toBeGreaterThan(0);
    expect(usStateLaws(instruments()).every((n) => instruments().find((i) => i.shortName === n)?.markets.some((m) => m.startsWith('US-')))).toBe(true);
    expect(html(base({ where: ['us'] }))).toContain(usStateLaws(instruments())[0]);
  });
  it('throws on an obligation whose instrument is missing', () => {
    const o = graphBundle().obligations[0];
    expect(() => applicableObligations(fromAnswers(base()).profile, TODAY, { instruments: [], obligations: [o] })).toThrow(/unknown instrument/);
  });
  it('shows a reload line when the lazy chunk fails', () => {
    const b = new LazyBoundary({ children: null });
    expect(LazyBoundary.getDerivedStateFromError()).toEqual({ failed: true });
    b.state = { failed: true };
    expect(renderToStaticMarkup(b.render() as never)).toContain('Reload the page');
  });
});
