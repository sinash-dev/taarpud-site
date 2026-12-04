import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { graphBundle } from '../graph';
import type { GraphBundle } from '../graphCore';
import { applicableObligations } from '../graphApplicability';
import {
  COMPANY_NAME,
  DEMO_SYSTEMS,
  PLACEHOLDER_NOTE,
  buildDemo,
  cellFor,
  compact,
  complyOnce,
  pickTableRows,
} from '../companiesDemo';
import type { Demo, DemoObligation } from '../companiesDemo';

const bundle = graphBundle();
const TODAY = '2026-11-30';
const live = buildDemo(bundle, TODAY);
const exact = it.runIf(bundle.graphVersion === '2026.11.0');

/** Walk a value and report any undefined or null. */
function emptyFields(v: unknown, path = '$'): string[] {
  if (v === undefined || v === null) return [path];
  if (Array.isArray(v)) return v.flatMap((x, i) => emptyFields(x, `${path}[${i}]`));
  if (typeof v === 'object') return Object.entries(v as object).flatMap(([k, x]) => emptyFields(x, `${path}.${k}`));
  return [];
}

const ob = (id: string, instrumentId: string, status: 'in_effect' | 'upcoming' = 'in_effect'): DemoObligation => ({
  id, instrumentId, instrumentShortName: instrumentId, jurisdiction: 'X', title: id, summary: '', provisionRefs: [], roles: ['provider'], market: 'EU', markets: ['EU'],
  status, effectiveFrom: '2026-01-01', sourceUrl: '', reviewStatus: 'machine_draft',
});

describe('source rules', () => {
  const src = readFileSync(new URL('../companiesDemo.ts', import.meta.url), 'utf8');
  it('does not import the graph adapter or the bundle JSON', () => {
    expect(src).not.toMatch(/from '\.\/graph'/);
    expect(src).not.toMatch(/\.json'/);
    expect(src).not.toContain(['graph', 'bundle'].join('-'));
  });
});

describe('placeholder', () => {
  const nameOf = (i: { shortName: string }) => i.shortName;
  const variants: [string, Demo][] = [
    ['null bundle', buildDemo(null, TODAY)],
    ['empty bundle', buildDemo({ ...bundle, instruments: [], obligations: [] } as GraphBundle, TODAY)],
  ];
  for (const [label, d] of variants) {
    it(`${label}: typed, flagged, with the exact note`, () => {
      expect(d.isPlaceholder).toBe(true);
      expect(d.placeholderNote).toBe('Live data appears once the Obligation Graph snapshot is synced');
      expect(d.placeholderNote).toBe(PLACEHOLDER_NOTE);
      expect(d.apiExamples).toBeNull();
      expect(d.obligations.length).toBeGreaterThan(0);
      expect(d.complyOnce.controls.length).toBeGreaterThan(0);
      expect(d.grid.length).toBeGreaterThan(0);
    });
    it(`${label}: has no dates and no real law names`, () => {
      const text = JSON.stringify(d);
      expect(text).not.toMatch(/\b(19|20)\d{2}\b/);
      expect(text).not.toMatch(/\d{4}-\d{2}-\d{2}/);
      for (const i of bundle.instruments.map(nameOf)) expect(text).not.toContain(i);
      expect(d.deadlines).toEqual([]);
      expect(d.changes).toEqual([]);
      expect(d.versions).toEqual([]);
    });
  }
});

describe('profile and engine reuse', () => {
  it('Brightpath Screen carries the specified profile', () => {
    const p = DEMO_SYSTEMS[0].profile;
    expect(COMPANY_NAME).toBe('Brightpath Talent AI');
    expect(p).toMatchObject({
      markets: ['EU', 'US-NYC', 'US-CO'], roles: ['provider'], annexIIIArea: 'employment', gpai: 'uses', processesPersonalData: true,
      aedtForHiringOrPromotion: true, consequentialDecisionDomains: ['employment'], prohibitedPractices: [], solelyAutomatedDecisions: false, agentic: false,
      frontierModelDeveloper: false, interactions: [],
    });
    expect(DEMO_SYSTEMS).toHaveLength(3);
  });
  it('returns exactly what the engine returns', () => {
    const items = applicableObligations(DEMO_SYSTEMS[0].profile, TODAY, bundle);
    expect(live.obligations.map((o) => o.id)).toEqual(items.map((x) => x.obligation.id));
    expect(live.inEffectCount + live.upcomingCount).toBe(items.length);
    expect(live.groups.reduce((n, g) => n + g.obligations.length, 0)).toBe(items.length);
  });
  it('each obligation row carries the fields the pages show', () => {
    for (const o of live.obligations) {
      expect(o.title).toBeTruthy();
      expect(o.summary).toBeTruthy();
      expect(o.sourceUrl).toMatch(/^https?:\/\//);
      expect(o.roles.length).toBeGreaterThan(0);
      expect(o.provisionRefs).toBeInstanceOf(Array);
      expect(o.reviewStatus).toBeTruthy();
      expect(['in_effect', 'upcoming']).toContain(o.status);
      expect(o.status === 'in_effect' ? o.effectiveFrom <= TODAY : o.effectiveFrom > TODAY).toBe(true);
    }
  });
  exact('matches the facts checked on the 2026.11.0 snapshot for 2026-11-30', () => {
    const by = (id: string) => live.groups.find((g) => g.instrumentId === id);
    expect([by('eu-ai-act')?.inEffect, by('eu-ai-act')?.upcoming]).toEqual([1, 25]);
    expect([by('eu-gdpr')?.inEffect, by('eu-gdpr')?.upcoming]).toEqual([3, 0]);
    expect([by('us-co-sb24-205')?.inEffect, by('us-co-sb24-205')?.upcoming]).toEqual([3, 0]);
    expect([by('us-co-sb26-189')?.inEffect, by('us-co-sb26-189')?.upcoming]).toEqual([0, 3]);
    expect(by('us-nyc-ll144')).toBeUndefined();
    expect(by('us-co-sb24-205')?.obligations.every((o) => o.effectiveUntil !== undefined)).toBe(true);
  });
});

describe('customer run (deployer)', () => {
  it('is separate and uses the deployer role', () => {
    expect(live.customerObligations.length).toBeGreaterThan(0);
    for (const o of live.customerObligations) expect(o.roles).toEqual(['deployer']);
    for (const o of live.obligations) expect(o.roles).toEqual(['provider']);
  });
  exact('holds the New York City duties the provider does not have', () => {
    expect(live.customerGroups.find((g) => g.instrumentId === 'us-nyc-ll144')?.inEffect).toBe(4);
    expect(live.obligations.some((o) => o.instrumentId === 'us-nyc-ll144')).toBe(false);
  });
});

describe('applicability grid', () => {
  it('has three provider rows and one customer row, over EU, NYC and Colorado', () => {
    expect(live.markets).toEqual(['EU', 'US-NYC', 'US-CO']);
    expect(live.grid.map((r) => r.role)).toEqual(['provider', 'provider', 'provider', 'deployer']);
    for (const r of live.grid) expect(r.cells.map((c) => c.market)).toEqual(live.markets);
  });
  it('derives every status from counts, never by hand', () => {
    for (const r of live.grid) {
      for (const c of r.cells) {
        if (c.status === 'now') expect(c.inEffect).toBeGreaterThan(0);
        if (c.status === 'upcoming') { expect(c.inEffect).toBe(0); expect(c.upcoming).toBeGreaterThan(0); }
        if (c.status === 'check') { expect(c.inEffect + c.upcoming).toBe(0); expect(c.customerDuties).toBeGreaterThan(0); expect(r.role).toBe('provider'); }
        if (c.status === 'none') { expect(c.inEffect + c.upcoming + c.customerDuties).toBe(0); }
      }
    }
  });
  it('cellFor follows the documented rule on synthetic input', () => {
    const item = (market: string, status: 'in_effect' | 'upcoming', until?: string) => ({
      obligation: { id: 'x', effectiveFrom: '2027-01-01', ...(until ? { effectiveUntil: until } : {}) },
      status, contexts: [{ market, role: 'provider' }], instrument: { id: 'i' },
    }) as never;
    expect(cellFor('EU', [item('EU', 'in_effect', '2027-01-01'), item('EU', 'upcoming')], []).status).toBe('now');
    expect(cellFor('EU', [item('EU', 'in_effect', '2027-01-01')], []).until).toBe('2027-01-01');
    expect(cellFor('EU', [item('EU', 'upcoming')], []).status).toBe('upcoming');
    expect(cellFor('EU', [], [item('EU', 'in_effect')])).toMatchObject({ status: 'check', customerDuties: 1 });
    expect(cellFor('EU', [item('US', 'in_effect')], [item('US', 'in_effect')]).status).toBe('none');
  });
  exact('shows New York City as needs check for the provider and Colorado with its end date', () => {
    const row = live.grid[0];
    expect(row.cells[1]).toMatchObject({ market: 'US-NYC', status: 'check', customerDuties: 4 });
    expect(row.cells[2]).toMatchObject({ market: 'US-CO', status: 'now', inEffect: 3, upcoming: 3, until: '2027-01-01', nextDate: '2027-01-01' });
    expect(live.grid[3].cells[1].status).toBe('now');
  });
});

describe('Colorado switch, with today injected', () => {
  const ends = bundle.obligations.map((o) => o.effectiveUntil).filter((d): d is string => d !== undefined).sort();
  const first = ends[0];
  const last = ends[ends.length - 1];
  const day = (iso: string, n: number) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  it('before the end date, ending duties show with their end date', () => {
    const d = buildDemo(bundle, day(first, -10));
    const withEnd = d.obligations.filter((o) => o.effectiveUntil !== undefined);
    for (const o of withEnd) expect(o.effectiveUntil && o.effectiveUntil > d.today).toBe(true);
    const endDeadlines = d.deadlines.filter((x) => x.kind === 'ends');
    for (const e of endDeadlines) expect(e.date > d.today).toBe(true);
  });
  it('after the last end date, no ending duty remains and no "ends" deadline is listed', () => {
    const d = buildDemo(bundle, day(last, 1));
    for (const o of [...d.obligations, ...d.customerObligations]) expect(o.effectiveUntil === undefined || o.effectiveUntil > d.today).toBe(true);
    expect(d.deadlines.some((x) => x.kind === 'ends')).toBe(false);
    for (const r of d.grid) for (const c of r.cells) expect(c.until === undefined || c.until > d.today).toBe(true);
  });
  exact('the old law is in effect before 2027-01-01 and gone after, the new law takes over', () => {
    const before = buildDemo(bundle, '2026-12-31');
    const after = buildDemo(bundle, '2027-01-02');
    const co = (d: Demo, id: string) => d.groups.find((g) => g.instrumentId === id);
    expect(co(before, 'us-co-sb24-205')?.inEffect).toBe(3);
    expect(co(before, 'us-co-sb26-189')?.upcoming).toBe(3);
    expect(co(after, 'us-co-sb24-205')).toBeUndefined();
    expect(co(after, 'us-co-sb26-189')?.inEffect).toBe(3);
    expect(before.grid[0].cells[2].until).toBe('2027-01-01');
    expect(after.grid[0].cells[2].until).toBeUndefined();
  });
});

describe('boundary dates (never skipped)', () => {
  const froms = [...new Set(bundle.obligations.map((o) => o.effectiveFrom))].sort();
  const untils = [...new Set(bundle.obligations.map((o) => o.effectiveUntil).filter((d): d is string => d !== undefined))].sort();
  it('on an effectiveFrom date the duty is in effect and has no "starts" deadline', () => {
    for (const from of froms.slice(0, 40)) {
      const d = buildDemo(bundle, from);
      for (const o of d.obligations.filter((x) => x.effectiveFrom === from)) expect(o.status).toBe('in_effect');
      expect(d.deadlines.some((x) => x.kind === 'starts' && x.date === from)).toBe(false);
      expect(d.deadlines.every((x) => x.date > from)).toBe(true);
    }
    expect(froms.length).toBeGreaterThan(0);
  });
  it('on an effectiveUntil date the duty is gone and has no "ends" deadline', () => {
    expect(untils.length).toBeGreaterThan(0);
    for (const until of untils) {
      const d = buildDemo(bundle, until);
      expect(d.obligations.some((o) => o.effectiveUntil === until)).toBe(false);
      expect(d.customerObligations.some((o) => o.effectiveUntil === until)).toBe(false);
      expect(d.deadlines.some((x) => x.kind === 'ends' && x.date === until)).toBe(false);
    }
  });
  it('the day before an effectiveUntil date the duty still applies and an "ends" deadline exists when it applies', () => {
    for (const until of untils) {
      const before = new Date(`${until}T12:00:00Z`); before.setUTCDate(before.getUTCDate() - 1);
      const d = buildDemo(bundle, before.toISOString().slice(0, 10));
      for (const o of d.obligations.filter((x) => x.effectiveUntil === until)) expect(o.status).toBe('in_effect');
      const n = d.obligations.filter((x) => x.effectiveUntil === until && x.status === 'in_effect').length;
      expect(d.deadlines.filter((x) => x.kind === 'ends' && x.date === until).reduce((a, x) => a + x.count, 0)).toBe(n);
    }
  });
});

describe('comply once', () => {
  const co = live.complyOnce;
  it('counts add up and the headline states them', () => {
    expect(co.coveredCount).toBe(co.fullyCovered + co.partlyCovered);
    expect(co.coveredCount + co.unmapped).toBe(co.obligationCount);
    expect(co.obligationCount).toBe(live.obligations.length);
    expect(new Set(co.controls.flatMap((c) => c.obligationIds)).size).toBe(co.coveredCount);
    const tail = co.fullyCovered === co.coveredCount ? '' : `, ${co.fullyCovered} of them fully`;
    expect(co.headline).toBe(`${co.controls.length} controls cover ${co.coveredCount} obligations across ${co.coveredInstrumentCount} instruments${tail}`.replace(/^1 controls/, '1 control'));
    expect(co.honesty).toBe(`${co.fullyCovered} fully covered, ${co.partlyCovered} partly covered, ${co.unmapped} with no mapped control.`);
    expect(co.coveredInstrumentCount).toBeLessThanOrEqual(co.instrumentCount);
  });
  it('every control and link refers to real graph items', () => {
    const controlIds = new Set(bundle.controls.map((c) => c.id));
    const obIds = new Set(live.obligations.map((o) => o.id));
    for (const c of co.controls) expect(controlIds.has(c.id)).toBe(true);
    for (const l of co.links) { expect(obIds.has(l.obligationId)).toBe(true); expect(controlIds.has(l.controlId)).toBe(true); }
    for (const l of co.links) {
      const m = bundle.controlMappings.find((x) => x.controlId === l.controlId && x.obligationId === l.obligationId);
      expect(m).toBeDefined();
    }
  });
  it('is greedy, prefers full cover, and reports unmapped duties (synthetic)', () => {
    const obligations = ['A', 'B', 'C', 'D', 'E', 'F'].map((id, i) => ob(id, i < 3 ? 'law1' : 'law2'));
    const small = {
      controls: ['c1', 'c2', 'c3', 'c4'].map((id) => ({ id, name: id, description: '', category: 'x' })),
      controlMappings: [
        { controlId: 'c1', obligationId: 'A', coverage: 'full' as const }, { controlId: 'c1', obligationId: 'B', coverage: 'full' as const }, { controlId: 'c1', obligationId: 'C', coverage: 'full' as const },
        { controlId: 'c2', obligationId: 'C', coverage: 'full' as const }, { controlId: 'c2', obligationId: 'D', coverage: 'full' as const }, { controlId: 'c2', obligationId: 'A', coverage: 'partial' as const },
        { controlId: 'c3', obligationId: 'F', coverage: 'partial' as const },
        { controlId: 'c4', obligationId: 'D', coverage: 'partial' as const },
      ],
    };
    const r = complyOnce(obligations, small);
    expect(r.controls.map((c) => c.id)).toEqual(['c1', 'c2', 'c3']);
    expect(r).toMatchObject({ obligationCount: 6, coveredCount: 5, fullyCovered: 4, partlyCovered: 1, unmapped: 1, unmappedIds: ['E'], instrumentCount: 2, coveredInstrumentCount: 2 });
    expect(r.headline).toBe('3 controls cover 5 obligations across 2 instruments, 4 of them fully');
    expect(r.controls[0]).toMatchObject({ full: 3, partial: 0 });
  });
  it('ignores mappings to obligations that do not apply', () => {
    const r = complyOnce([ob('A', 'law1')], { controls: [{ id: 'c', name: 'c', description: '', category: 'x' }], controlMappings: [{ controlId: 'c', obligationId: 'Z', coverage: 'full' }] });
    expect(r.controls).toEqual([]);
    expect(r.unmapped).toBe(1);
  });
});

describe('deadlines, changes, table, gaps, roadmap, readiness', () => {
  it('lists upcoming starts and ends in date order', () => {
    const ds = live.deadlines;
    expect([...ds].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0)).map((d) => d.date)).toEqual(ds.map((d) => d.date));
    for (const d of ds) { expect(d.date > TODAY).toBe(true); expect(d.daysAway).toBeGreaterThan(0); expect(d.count).toBe(d.obligationIds.length); }
    const starts = ds.filter((d) => d.kind === 'starts').reduce((n, d) => n + d.count, 0);
    expect(starts).toBe(live.upcomingCount);
  });
  exact('lists the Colorado switch and the EU start', () => {
    expect(live.deadlines.map((d) => `${d.kind}:${d.shortName}:${d.date}`)).toEqual([
      'starts:Colorado ADMT law (SB 26-189):2027-01-01', 'ends:Colorado AI Act (SB 24-205):2027-01-01', 'starts:EU AI Act:2027-12-02',
    ]);
  });
  it('keeps only changes that touch an applicable duty or instrument, and flags date movers', () => {
    const inst = new Set(live.obligations.map((o) => o.instrumentId));
    const ids = new Set(live.obligations.map((o) => o.id));
    expect(live.changes.length).toBeGreaterThan(0);
    for (const c of live.changes) {
      const raw = bundle.changes.find((x) => x.id === c.id);
      expect(raw).toBeDefined();
      expect(inst.has(c.instrumentId) || (raw?.affects ?? []).some((a) => ids.has(a))).toBe(true);
      expect(c.movesDate).toBe((c.kind === 'delayed' || c.kind === 'amended') && c.effectiveDate !== undefined);
      expect(c.date <= TODAY).toBe(true);
    }
    expect(live.changes.some((c) => c.movesDate)).toBe(true);
    expect(live.changes.map((c) => c.date)).toEqual([...live.changes.map((c) => c.date)].sort().reverse());
  });
  it('takes the moved date from a delayed or amended event, with its own text', () => {
    const m = live.movedDate;
    expect(m).not.toBeNull();
    const raw = bundle.changes.find((c) => c.id === m?.changeId);
    expect(raw && ['delayed', 'amended']).toContain(raw?.kind);
    expect(m?.title).toBe(raw?.title);
    expect(m?.date).toBe(raw?.date);
    expect(m?.effectiveDate).toBe(raw?.effectiveDate);
    expect(m?.summary).toBe(raw?.summary);
  });
  it('selects 10 to 15 obligations spread over instruments', () => {
    expect(live.tableRows.length).toBeGreaterThanOrEqual(10);
    expect(live.tableRows.length).toBeLessThanOrEqual(15);
    const spread = new Set(live.tableRows.map((r) => r.instrumentId)).size;
    expect(spread).toBe(live.groups.length);
    expect(new Set(live.tableRows.map((r) => r.id)).size).toBe(live.tableRows.length);
  });
  it('pickTableRows round-robins over groups (synthetic)', () => {
    const mk = (id: string, n: number) => ({ instrumentId: id, shortName: id, name: id, jurisdiction: 'X', bindingness: 'binding', markets: ['EU'], inEffect: n, upcoming: 0, reviewStatus: 'machine_draft', obligations: Array.from({ length: n }, (_, i) => ob(`${id}.${i}`, id)) });
    const rows = pickTableRows([mk('a', 20), mk('b', 1), mk('c', 20)], 12);
    expect(rows).toHaveLength(12);
    expect(rows.filter((r) => r.instrumentId === 'b')).toHaveLength(1);
  });
  it('gives five gaps with evidence types and a priority from the earliest date', () => {
    expect(live.gaps.length).toBeLessThanOrEqual(5);
    expect(live.gaps.length).toBeGreaterThan(0);
    const ev = new Set((bundle.evidenceTypes ?? []).map((e) => e.id));
    for (const g of live.gaps) {
      expect(g.evidence.length).toBeGreaterThan(0);
      for (const e of g.evidence) expect(ev.has(e.id)).toBe(true);
      const days = Math.round((Date.parse(`${g.earliestDate}T12:00:00Z`) - Date.parse(`${TODAY}T12:00:00Z`)) / 86400000);
      expect(g.priority).toBe(days <= 90 ? 'high' : days <= 365 ? 'medium' : 'low');
      expect(g.coversCount).toBeGreaterThan(0);
      expect(live.complyOnce.controls.some((c) => c.id === g.controlId)).toBe(true);
    }
  });
  it('buckets the roadmap by date', () => {
    expect(live.roadmap.map((b) => b.id)).toEqual(['now', 'next', 'before']);
    expect(live.roadmap.reduce((n, b) => n + b.count, 0)).toBe(live.obligations.length);
    const now = live.roadmap[0];
    expect(now.count).toBe(live.inEffectCount);
    for (const i of now.items) expect(i.date <= TODAY).toBe(true);
    for (const i of live.roadmap[2].items) expect(i.date > TODAY).toBe(true);
    for (const b of live.roadmap) expect(b.items.length + b.moreCount).toBe(b.count);
  });
  it('flags the readiness sample as illustrative and adds up', () => {
    const r = live.readiness;
    expect(r.illustrative).toBe(true);
    expect(r.covered + r.partial + r.missing).toBe(r.total);
    expect(r.total).toBe(live.complyOnce.controls.length);
    expect(r.score).toBe(Math.round((r.covered / r.total) * 100));
    expect(r.score).toBeGreaterThanOrEqual(0);
    expect(r.score).toBeLessThanOrEqual(100);
  });
});

describe('API examples', () => {
  const api = live.apiExamples;
  it('exist and have no undefined or null field', () => {
    expect(api).not.toBeNull();
    expect(api?.disclaimer).toBe('Example – early-access API; final endpoints confirmed during onboarding');
    for (const k of ['listObligations', 'applicability', 'change', 'changeFeed'] as const) expect(api?.[k].notes).toContain(api?.disclaimer);
    expect(api?.changeFeed.notes.join(' ')).toMatch(/planned/);
    expect(emptyFields(api)).toEqual([]);
    expect(JSON.parse(JSON.stringify(api))).toEqual(api);
  });
  it('carry the graph version and date in meta', () => {
    for (const k of ['listObligations', 'applicability', 'change', 'changeFeed'] as const) {
      const meta = (api?.[k].response as { meta: unknown }).meta;
      expect(meta).toEqual({ graphVersion: bundle.graphVersion, asOf: bundle.asOf });
    }
  });
  it('lists two EU AI Act obligations for the provider role', () => {
    const r = api?.listObligations.response as { data: { id: string; instrumentId: string; roles: string[] }[]; page: { limit: number; total: number } };
    expect(api?.listObligations.path).toContain('eu-ai-act');
    expect(r.data).toHaveLength(2);
    for (const d of r.data) { expect(d.instrumentId).toBe('eu-ai-act'); expect(bundle.obligations.some((o) => o.id === d.id)).toBe(true); expect(d.roles.some((x) => x === 'provider' || x === 'any')).toBe(true); }
    expect(r.page.total).toBeGreaterThanOrEqual(2);
  });
  it('answers applicability with three items and their reasons', () => {
    const r = api?.applicability.response as { data: { obligationId: string; reasons: { market: string; role: string; status: string }[] }[]; summary: { applicable: number } };
    expect(api?.applicability.method).toBe('POST');
    expect(r.data).toHaveLength(3);
    for (const d of r.data) {
      expect(d.reasons.length).toBeGreaterThan(0);
      for (const x of d.reasons) { expect(x.market).toBeTruthy(); expect(x.role).toBe('provider'); expect(['in_effect', 'upcoming']).toContain(x.status); }
    }
    expect(r.summary.applicable).toBe(live.obligations.length);
  });
  it('shows the moved date using the event text, with no invented earlier value', () => {
    const r = api?.change.response as { data: { id: string; title: string; date: string; effectiveDate: string; summary: string } };
    const raw = bundle.changes.find((c) => c.id === r.data.id);
    expect(r.data.title).toBe(raw?.title);
    expect(r.data.date).toBe(raw?.date);
    expect(r.data.effectiveDate).toBe(raw?.effectiveDate);
    expect(r.data.summary).toBe(raw?.summary);
    expect(Object.keys(r.data).filter((k) => /previous|old|before|from/i.test(k))).toEqual([]);
  });
  it('gives a feed of three, newest first', () => {
    const r = api?.changeFeed.response as { data: { date: string }[] };
    expect(r.data).toHaveLength(3);
    expect(r.data.map((d) => d.date)).toEqual([...r.data.map((d) => d.date)].sort().reverse());
  });
});

describe('coverage table', () => {
  it('has one row per instrument and counts every obligation once', () => {
    expect(live.coverage).toHaveLength(bundle.instruments.length);
    expect(live.coverage.reduce((n, r) => n + r.obligationCount, 0)).toBe(bundle.obligations.length);
    for (const r of live.coverage) {
      expect(r.reviewSplit.reduce((n, s) => n + s.count, 0)).toBe(r.obligationCount);
      expect(['binding', 'voluntary']).toContain(r.bindingness);
      expect(r.jurisdiction).toBeTruthy();
    }
  });
});

describe('general', () => {
  it('is deterministic', () => {
    expect(buildDemo(bundle, TODAY)).toEqual(buildDemo(bundle, TODAY));
  });
  it('names the graph version and date', () => {
    expect(live.graphVersion).toBe(bundle.graphVersion);
    expect(live.asOf).toBe(bundle.asOf);
    expect(live.today).toBe(TODAY);
    expect(live.isPlaceholder).toBe(false);
    expect(live.versions).toEqual([{ version: bundle.graphVersion, asOf: bundle.asOf }]);
  });
  it('compact removes undefined and null', () => {
    expect(compact({ a: 1, b: undefined, c: null, d: [1, undefined, { e: null, f: 2 }] })).toEqual({ a: 1, d: [1, { f: 2 }] });
  });
});
