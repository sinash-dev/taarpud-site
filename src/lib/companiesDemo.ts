/**
 * Demo data for the For companies pages: a fictional company ("Brightpath Talent AI") run through the
 * Obligation Graph's own applicability engine. Pure. It never imports the graph JSON: callers pass the
 * bundle (or null, which gives a labelled placeholder with no dates and no law names).
 *
 * No rule logic lives here. Applicability comes from applicableObligations(); this file only groups,
 * counts and orders what the engine returns.
 */
import type { GraphBundle, GraphChange, GraphControl, GraphEvidenceType } from './graphCore';
import { REVIEWED } from './graphCore';
import { applicableObligations, groupByInstrument } from './graphApplicability';
import type { Applicable, SystemProfile } from './graphApplicability';

export const PLACEHOLDER_NOTE = 'Live data appears once the Obligation Graph snapshot is synced';
export const COMPANY_NAME = 'Brightpath Talent AI';

export type CellStatus = 'now' | 'upcoming' | 'none' | 'check';
export type DemoRole = 'provider' | 'deployer';
export type Priority = 'high' | 'medium' | 'low';

export const MARKET_LABELS: Record<string, string> = { EU: 'EU', 'US-NYC': 'New York City', 'US-CO': 'Colorado' };
export const marketLabel = (m: string): string => MARKET_LABELS[m] ?? m;

/** The EU, New York City and Colorado, in that column order. */
const DEMO_MARKETS = ['EU', 'US-NYC', 'US-CO'] as const;

export interface DemoSystem {
  id: string;
  name: string;
  description: string;
  profile: SystemProfile;
}

const BASE_PROFILE: SystemProfile = {
  markets: [...DEMO_MARKETS],
  roles: ['provider'],
  prohibitedPractices: [],
  safetyComponentOfRegulatedProduct: 'no',
  annexIIIArea: 'none',
  gpai: 'none',
  interactions: [],
  processesPersonalData: false,
  solelyAutomatedDecisions: false,
  agentic: false,
  consequentialDecisionDomains: [],
  aedtForHiringOrPromotion: false,
  frontierModelDeveloper: false,
};

/** The three fictional systems. Each has its own profile and is evaluated by the same engine. */
export const DEMO_SYSTEMS: readonly DemoSystem[] = [
  {
    id: 'screen',
    name: 'Brightpath Screen',
    description: 'CV-screening software sold to employers. Brightpath is the provider; it calls a general-purpose AI model by API.',
    profile: {
      ...BASE_PROFILE,
      annexIIIArea: 'employment',
      gpai: 'uses',
      processesPersonalData: true,
      consequentialDecisionDomains: ['employment'],
      aedtForHiringOrPromotion: true,
    },
  },
  {
    id: 'scheduler',
    name: 'Brightpath Scheduler',
    description: 'A chat assistant that books interviews with candidates. It makes no hiring decision.',
    profile: { ...BASE_PROFILE, gpai: 'uses', interactions: ['chat'], processesPersonalData: true },
  },
  {
    id: 'insights',
    name: 'Brightpath Insights',
    description: 'An internal analytics tool that charts recruiting volumes. It has no personal data and no external users.',
    profile: { ...BASE_PROFILE },
  },
];

export interface DemoObligation {
  id: string;
  instrumentId: string;
  instrumentShortName: string;
  jurisdiction: string;
  title: string;
  summary: string;
  provisionRefs: string[];
  /** The role the engine matched. */
  roles: string[];
  market: string;
  markets: string[];
  status: 'in_effect' | 'upcoming';
  effectiveFrom: string;
  effectiveUntil?: string;
  sourceUrl: string;
  reviewStatus: string;
}

export interface DemoInstrumentGroup {
  instrumentId: string;
  shortName: string;
  name: string;
  jurisdiction: string;
  bindingness: string;
  markets: string[];
  inEffect: number;
  upcoming: number;
  reviewStatus: string;
  obligations: DemoObligation[];
}

export interface GridCell {
  market: string;
  status: CellStatus;
  inEffect: number;
  upcoming: number;
  /** For "needs check": how many duties fall on the customer instead. */
  customerDuties: number;
  /** Earliest end date of an in-effect duty, if any. */
  until?: string;
  /** Earliest start date of an upcoming duty, if any. */
  nextDate?: string;
}

export interface GridRow {
  systemId: string;
  label: string;
  description: string;
  role: DemoRole;
  cells: GridCell[];
}

export interface ComplyControl {
  id: string;
  name: string;
  category: string;
  description: string;
  obligationIds: string[];
  full: number;
  partial: number;
  instrumentIds: string[];
  evidenceTypeIds: string[];
}

export interface ComplyLink { controlId: string; obligationId: string; coverage: 'full' | 'partial' }

export interface ComplyOnce {
  controls: ComplyControl[];
  links: ComplyLink[];
  obligationCount: number;
  coveredCount: number;
  fullyCovered: number;
  partlyCovered: number;
  unmapped: number;
  unmappedIds: string[];
  instrumentCount: number;
  coveredInstrumentCount: number;
  headline: string;
  honesty: string;
}

export interface DemoDeadline {
  kind: 'starts' | 'ends';
  date: string;
  instrumentId: string;
  shortName: string;
  count: number;
  obligationIds: string[];
  reviewStatus: string;
  daysAway: number;
}

export interface DemoChange {
  id: string;
  date: string;
  effectiveDate?: string;
  instrumentId: string;
  shortName: string;
  kind: string;
  title: string;
  summary: string;
  sourceUrl: string;
  reviewStatus: string;
  affectsCount: number;
  /** How many of the affected obligations apply to the profile. */
  relevantCount: number;
  /** True for a delayed or amended event that carries an effective date. */
  movesDate: boolean;
}

export interface DemoGap {
  controlId: string;
  name: string;
  why: string;
  coversCount: number;
  evidence: { id: string; name: string; description: string }[];
  earliestDate: string;
  earliestObligationId: string;
  priority: Priority;
  priorityReason: string;
}

export interface RoadmapItem { obligationId: string; title: string; shortName: string; date: string; until?: string }
export interface RoadmapBucket {
  id: 'now' | 'next' | 'before';
  label: string;
  rule: string;
  count: number;
  items: RoadmapItem[];
  moreCount: number;
}

export interface Readiness {
  illustrative: true;
  total: number;
  covered: number;
  partial: number;
  missing: number;
  score: number;
  items: { controlId: string; name: string; state: 'covered' | 'partial' | 'missing' }[];
}

export interface CoverageRow {
  instrumentId: string;
  shortName: string;
  name: string;
  jurisdiction: string;
  bindingness: string;
  obligationCount: number;
  reviewSplit: { status: string; count: number }[];
  officialUrl: string;
}

export interface MovedDate {
  changeId: string;
  title: string;
  date: string;
  effectiveDate: string;
  kind: string;
  summary: string;
  sourceUrl: string;
  instrumentId: string;
  shortName: string;
}

export type Json = string | number | boolean | Json[] | { [k: string]: Json };
export interface ApiExample { method: string; path: string; body?: Json; response: Json; notes: string[] }
export const API_DISCLAIMER = 'Example – early-access API; final endpoints confirmed during onboarding';
export interface ApiExamples {
  disclaimer: string;
  listObligations: ApiExample;
  applicability: ApiExample;
  change: ApiExample;
  changeFeed: ApiExample;
}

export interface Demo {
  isPlaceholder: boolean;
  placeholderNote: string;
  graphVersion: string;
  asOf: string;
  today: string;
  /** The review status to show beside the demo as a whole: the first draft status found, else a reviewed one. */
  reviewStatus: string;
  company: { name: string; summary: string; facts: string[] };
  systems: DemoSystem[];
  markets: string[];
  profile: SystemProfile;
  groups: DemoInstrumentGroup[];
  obligations: DemoObligation[];
  inEffectCount: number;
  upcomingCount: number;
  /** The same engine run for the customer, "the employer who uses the product". */
  customerObligations: DemoObligation[];
  customerGroups: DemoInstrumentGroup[];
  grid: GridRow[];
  complyOnce: ComplyOnce;
  deadlines: DemoDeadline[];
  changes: DemoChange[];
  movedDate: MovedDate | null;
  tableRows: DemoObligation[];
  gaps: DemoGap[];
  roadmap: RoadmapBucket[];
  readiness: Readiness;
  apiExamples: ApiExamples | null;
  coverage: CoverageRow[];
  /** Graph versions in the snapshot (one today). */
  versions: { version: string; asOf: string }[];
}

/* ------------------------------------------------------------------ helpers */

const cmp = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

function addDays(iso: string, n: number): string {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T12:00:00Z`) - Date.parse(`${from}T12:00:00Z`)) / 86400000);
}

function reviewOf(statuses: string[]): string {
  return statuses.find((s) => !REVIEWED.includes(s)) ?? statuses[0] ?? 'machine_draft';
}

function uniq<T>(xs: T[]): T[] {
  return [...new Set(xs)];
}

/** Remove undefined and null so the result is JSON-ready with no empty fields. */
export function compact<T>(v: T): T {
  if (Array.isArray(v)) return v.filter((x) => x !== undefined && x !== null).map((x) => compact(x)) as unknown as T;
  if (v && typeof v === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v as Record<string, unknown>)) {
      if (x === undefined || x === null) continue;
      out[k] = compact(x);
    }
    return out as T;
  }
  return v;
}

function toObligation(a: Applicable): DemoObligation {
  const o = a.obligation;
  const markets = uniq(a.contexts.map((c) => c.market));
  return {
    id: o.id,
    instrumentId: o.instrumentId,
    instrumentShortName: a.instrument.shortName,
    jurisdiction: a.instrument.jurisdiction,
    title: o.title,
    summary: o.summary,
    provisionRefs: [...o.provisionRefs],
    roles: uniq(a.contexts.map((c) => c.role)),
    market: markets[0] ?? '',
    markets,
    status: a.status,
    effectiveFrom: o.effectiveFrom,
    ...(o.effectiveUntil !== undefined ? { effectiveUntil: o.effectiveUntil } : {}),
    sourceUrl: o.sourceUrl,
    reviewStatus: o.review.status,
  };
}

function toGroups(items: Applicable[]): DemoInstrumentGroup[] {
  return groupByInstrument(items).map((g) => ({
    instrumentId: g.instrument.id,
    shortName: g.instrument.shortName,
    name: g.instrument.name,
    jurisdiction: g.instrument.jurisdiction,
    bindingness: g.instrument.bindingness,
    markets: [...g.instrument.markets],
    inEffect: g.inEffect,
    upcoming: g.upcoming,
    reviewStatus: g.instrument.review.status,
    obligations: g.items.map(toObligation),
  }));
}

/* ------------------------------------------------------------------- grid */

/**
 * One cell of the systems x markets grid.
 *  - applies now: at least one duty on the system's own role is in effect in that market
 *  - upcoming: none in effect, at least one starts later
 *  - needs check (derived, never hand-set): no duty on the system's own role, but the same engine run
 *    for the customer (the deployer) finds a duty there
 *  - not applicable: none of the above
 */
export function cellFor(market: string, own: Applicable[], customer: Applicable[]): GridCell {
  const inMarket = (xs: Applicable[]) => xs.filter((x) => x.contexts.some((c) => c.market === market));
  const mine = inMarket(own);
  const theirs = inMarket(customer);
  const nowItems = mine.filter((x) => x.status === 'in_effect');
  const nextItems = mine.filter((x) => x.status === 'upcoming');
  const ends = nowItems.map((x) => x.obligation.effectiveUntil).filter((d): d is string => d !== undefined).sort(cmp);
  const starts = nextItems.map((x) => x.obligation.effectiveFrom).sort(cmp);
  const status: CellStatus = nowItems.length > 0 ? 'now' : nextItems.length > 0 ? 'upcoming' : theirs.length > 0 ? 'check' : 'none';
  return {
    market,
    status,
    inEffect: nowItems.length,
    upcoming: nextItems.length,
    customerDuties: status === 'check' ? theirs.length : 0,
    ...(ends[0] !== undefined ? { until: ends[0] } : {}),
    ...(starts[0] !== undefined ? { nextDate: starts[0] } : {}),
  };
}

/* ------------------------------------------------------------- comply once */

interface ControlStats { control: GraphControl; full: Set<string>; partial: Set<string> }

/**
 * Greedy set cover over controlMappings. Pass 1 picks, one at a time, the control that newly covers the most
 * obligations with a full mapping. Pass 2 does the same with partial mappings for obligations no full mapping
 * reaches. Obligations with no mapping at all are reported as unmapped.
 */
export function complyOnce(
  obligations: readonly DemoObligation[],
  bundle: Pick<GraphBundle, 'controls' | 'controlMappings'>,
): ComplyOnce {
  const ids = new Set(obligations.map((o) => o.id));
  const instrumentOf = new Map(obligations.map((o) => [o.id, o.instrumentId]));
  const controlById = new Map(bundle.controls.map((c) => [c.id, c]));
  const stats = new Map<string, ControlStats>();
  const mapped = new Set<string>();
  for (const m of bundle.controlMappings) {
    if (!ids.has(m.obligationId)) continue;
    const c = controlById.get(m.controlId);
    if (!c) continue;
    let s = stats.get(c.id);
    if (!s) stats.set(c.id, (s = { control: c, full: new Set(), partial: new Set() }));
    (m.coverage === 'full' ? s.full : s.partial).add(m.obligationId);
    mapped.add(m.obligationId);
  }
  const chosen: string[] = [];
  const fullCovered = new Set<string>();
  const anyCovered = new Set<string>();
  const pick = (gain: (s: ControlStats) => number, tie: (s: ControlStats) => number): ControlStats | undefined => {
    let best: ControlStats | undefined;
    let bg = 0;
    let bt = -1;
    for (const s of [...stats.values()].sort((a, b) => cmp(a.control.id, b.control.id))) {
      if (chosen.includes(s.control.id)) continue;
      const g = gain(s);
      if (g === 0) continue;
      const t = tie(s);
      if (g > bg || (g === bg && t > bt)) { best = s; bg = g; bt = t; }
    }
    return best;
  };
  for (;;) {
    const s = pick((x) => [...x.full].filter((id) => !fullCovered.has(id)).length, (x) => x.full.size + x.partial.size);
    if (!s) break;
    chosen.push(s.control.id);
    for (const id of s.full) fullCovered.add(id);
    for (const id of [...s.full, ...s.partial]) anyCovered.add(id);
  }
  for (;;) {
    const s = pick((x) => [...x.partial].filter((id) => !anyCovered.has(id)).length, (x) => x.partial.size);
    if (!s) break;
    chosen.push(s.control.id);
    for (const id of [...s.full, ...s.partial]) anyCovered.add(id);
  }
  const controls: ComplyControl[] = chosen
    .map((id) => {
      const s = stats.get(id) as ControlStats;
      const all = [...new Set([...s.full, ...s.partial])].sort(cmp);
      return {
        id,
        name: s.control.name,
        category: s.control.category,
        description: s.control.description,
        obligationIds: all,
        full: s.full.size,
        partial: [...s.partial].filter((o) => !s.full.has(o)).length,
        instrumentIds: uniq(all.map((o) => instrumentOf.get(o) ?? '')).sort(cmp),
        evidenceTypeIds: [...(s.control.evidenceTypeIds ?? [])],
      };
    })
    .sort((a, b) => b.obligationIds.length - a.obligationIds.length || cmp(a.id, b.id));
  const links: ComplyLink[] = [];
  for (const c of controls) {
    const s = stats.get(c.id) as ControlStats;
    for (const o of c.obligationIds) links.push({ controlId: c.id, obligationId: o, coverage: s.full.has(o) ? 'full' : 'partial' });
  }
  const unmappedIds = obligations.filter((o) => !mapped.has(o.id)).map((o) => o.id);
  const coveredInstruments = uniq([...anyCovered].map((o) => instrumentOf.get(o) ?? '')).filter(Boolean);
  const instrumentCount = uniq(obligations.map((o) => o.instrumentId)).length;
  const fully = fullCovered.size;
  const partly = anyCovered.size - fully;
  const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;
  return {
    controls,
    links,
    obligationCount: obligations.length,
    coveredCount: anyCovered.size,
    fullyCovered: fully,
    partlyCovered: partly,
    unmapped: unmappedIds.length,
    unmappedIds,
    instrumentCount,
    coveredInstrumentCount: coveredInstruments.length,
    headline: `${plural(controls.length, 'control')} cover ${plural(anyCovered.size, 'obligation')} across ${plural(coveredInstruments.length, 'instrument')}${fully === anyCovered.size ? '' : `, ${fully} of them fully`}`,
    honesty: `${fully} fully covered, ${partly} partly covered, ${unmappedIds.length} with no mapped control.`,
  };
}

/* ---------------------------------------------------------------- the rest */

function buildDeadlines(applicable: Applicable[], today: string): DemoDeadline[] {
  const map = new Map<string, { kind: 'starts' | 'ends'; date: string; a: Applicable[] }>();
  for (const a of applicable) {
    const add = (kind: 'starts' | 'ends', date: string) => {
      const key = `${kind}|${a.instrument.id}|${date}`;
      const g = map.get(key) ?? { kind, date, a: [] };
      g.a.push(a);
      map.set(key, g);
    };
    if (a.status === 'upcoming') add('starts', a.obligation.effectiveFrom);
    if (a.status === 'in_effect' && a.obligation.effectiveUntil !== undefined && a.obligation.effectiveUntil > today) add('ends', a.obligation.effectiveUntil);
  }
  return [...map.values()]
    .map((g) => ({
      kind: g.kind,
      date: g.date,
      instrumentId: g.a[0].instrument.id,
      shortName: g.a[0].instrument.shortName,
      count: g.a.length,
      obligationIds: g.a.map((x) => x.obligation.id),
      reviewStatus: reviewOf(g.a.map((x) => x.obligation.review.status)),
      daysAway: daysBetween(today, g.date),
    }))
    .sort((x, y) => cmp(x.date, y.date) || cmp(x.shortName, y.shortName) || cmp(x.kind, y.kind));
}

function buildChanges(bundle: GraphBundle, applicable: Applicable[], today: string): DemoChange[] {
  const obligationIds = new Set(applicable.map((a) => a.obligation.id));
  const instrumentIds = new Set(applicable.map((a) => a.instrument.id));
  const short = new Map(bundle.instruments.map((i) => [i.id, i.shortName]));
  const out: DemoChange[] = [];
  for (const c of bundle.changes) {
    if (c.date > today) continue;
    const relevantCount = c.affects.filter((id) => obligationIds.has(id)).length;
    if (!instrumentIds.has(c.instrumentId) && relevantCount === 0) continue;
    out.push({
      id: c.id,
      date: c.date,
      ...(c.effectiveDate !== undefined ? { effectiveDate: c.effectiveDate } : {}),
      instrumentId: c.instrumentId,
      shortName: short.get(c.instrumentId) ?? c.instrumentId,
      kind: c.kind,
      title: c.title,
      summary: c.summary,
      sourceUrl: c.sourceUrl,
      reviewStatus: c.review.status,
      affectsCount: c.affects.length,
      relevantCount,
      movesDate: (c.kind === 'delayed' || c.kind === 'amended') && c.effectiveDate !== undefined,
    });
  }
  return out.sort((a, b) => cmp(b.date, a.date) || cmp(a.id, b.id));
}

/** Interleave in-effect and upcoming rows so a short selection shows both. */
function interleave(rows: DemoObligation[]): DemoObligation[] {
  const a = rows.filter((r) => r.status === 'in_effect');
  const b = rows.filter((r) => r.status === 'upcoming');
  const out: DemoObligation[] = [];
  while (a.length || b.length) {
    const x = a.shift();
    if (x) out.push(x);
    const y = b.shift();
    if (y) out.push(y);
  }
  return out;
}

/** 10 to 15 obligations spread across the instruments, round-robin. */
export function pickTableRows(groups: readonly DemoInstrumentGroup[], target = 12): DemoObligation[] {
  const queues = groups.map((g) => interleave(g.obligations));
  const picked = new Set<string>();
  let i = 0;
  while (picked.size < target && queues.some((q) => q.length > 0)) {
    const r = queues[i % queues.length].shift();
    if (r) picked.add(r.id);
    i++;
  }
  return groups.flatMap((g) => g.obligations.filter((o) => picked.has(o.id)).sort((a, b) => cmp(a.effectiveFrom, b.effectiveFrom) || cmp(a.id, b.id)));
}

function buildGaps(
  co: ComplyOnce,
  obligations: readonly DemoObligation[],
  evidence: readonly GraphEvidenceType[],
  today: string,
): DemoGap[] {
  const byId = new Map(obligations.map((o) => [o.id, o]));
  const ev = new Map(evidence.map((e) => [e.id, e]));
  const rows = co.controls
    .filter((c) => c.evidenceTypeIds.some((e) => ev.has(e)))
    .map((c) => {
      const obs = c.obligationIds.map((id) => byId.get(id)).filter((o): o is DemoObligation => o !== undefined);
      const first = [...obs].sort((a, b) => cmp(a.effectiveFrom, b.effectiveFrom) || cmp(a.id, b.id))[0];
      return { c, first };
    })
    .filter((r) => r.first !== undefined)
    .sort((a, b) => cmp(a.first.effectiveFrom, b.first.effectiveFrom) || b.c.obligationIds.length - a.c.obligationIds.length || cmp(a.c.id, b.c.id));
  // Three that matter now, then the nearest two that start later, so the sample shows more than one priority.
  const dueNow = rows.filter((r) => r.first.effectiveFrom <= today);
  const later = rows.filter((r) => r.first.effectiveFrom > today);
  const chosen = [...dueNow.slice(0, later.length >= 2 ? 3 : 5 - Math.min(later.length, 2)), ...later.slice(0, 2)];
  for (const r of rows) if (chosen.length < 5 && !chosen.includes(r)) chosen.push(r);
  return chosen.slice(0, 5).map(({ c, first }) => {
    const days = daysBetween(today, first.effectiveFrom);
    const priority: Priority = days <= 90 ? 'high' : days <= 365 ? 'medium' : 'low';
    return {
      controlId: c.id,
      name: c.name,
      why: `Supports "${first.title}"${c.obligationIds.length > 1 ? ` and ${c.obligationIds.length - 1} more` : ''}.`,
      coversCount: c.obligationIds.length,
      evidence: c.evidenceTypeIds.flatMap((e) => {
        const t = ev.get(e);
        return t ? [{ id: t.id, name: t.name, description: t.description }] : [];
      }),
      earliestDate: first.effectiveFrom,
      earliestObligationId: first.id,
      priority,
      priorityReason: days <= 0 ? 'A linked duty is already in effect.' : days <= 90 ? 'A linked duty starts within 90 days.' : days <= 365 ? 'A linked duty starts within a year.' : 'The earliest linked duty is more than a year away.',
    };
  });
}

function buildRoadmap(obligations: readonly DemoObligation[], today: string): RoadmapBucket[] {
  const horizon = addDays(today, 92);
  const item = (o: DemoObligation): RoadmapItem => ({ obligationId: o.id, title: o.title, shortName: o.instrumentShortName, date: o.effectiveFrom, ...(o.effectiveUntil !== undefined ? { until: o.effectiveUntil } : {}) });
  const sorted = [...obligations].sort((a, b) => cmp(a.effectiveFrom, b.effectiveFrom) || cmp(a.id, b.id));
  const defs: { id: RoadmapBucket['id']; label: string; rule: string; test: (o: DemoObligation) => boolean }[] = [
    { id: 'now', label: 'Now', rule: 'Duties already in effect', test: (o) => o.effectiveFrom <= today },
    { id: 'next', label: 'Next 3 months', rule: 'Duties that start within 92 days', test: (o) => o.effectiveFrom > today && o.effectiveFrom <= horizon },
    { id: 'before', label: 'Before deadline', rule: 'Duties that start later', test: (o) => o.effectiveFrom > horizon },
  ];
  return defs.map((d) => {
    const all = sorted.filter(d.test);
    // Spread the shown items over instruments rather than listing one law.
    const queues = new Map<string, DemoObligation[]>();
    for (const o of all) queues.set(o.instrumentId, [...(queues.get(o.instrumentId) ?? []), o]);
    const shown: DemoObligation[] = [];
    while (shown.length < 4 && [...queues.values()].some((q) => q.length)) for (const q of queues.values()) { const x = q.shift(); if (x && shown.length < 4) shown.push(x); }
    return { id: d.id, label: d.label, rule: d.rule, count: all.length, items: shown.map(item), moreCount: all.length - shown.length };
  });
}

function buildReadiness(co: ComplyOnce): Readiness {
  // Illustrative: a fixed pattern over the control set, not a measurement of any real company.
  const pattern: Readiness['items'][number]['state'][] = ['covered', 'covered', 'partial', 'missing', 'covered', 'partial'];
  const items = co.controls.map((c, i) => ({ controlId: c.id, name: c.name, state: pattern[i % pattern.length] }));
  const covered = items.filter((x) => x.state === 'covered').length;
  const partial = items.filter((x) => x.state === 'partial').length;
  const missing = items.length - covered - partial;
  // Covered means at least one approved evidence item. Partial (draft or expired evidence only) counts as nothing.
  const score = items.length === 0 ? 0 : Math.round((covered / items.length) * 100);
  return { illustrative: true, total: items.length, covered, partial, missing, score, items };
}

function buildCoverage(bundle: GraphBundle): CoverageRow[] {
  return bundle.instruments.map((i) => {
    const obs = bundle.obligations.filter((o) => o.instrumentId === i.id);
    const split = new Map<string, number>();
    for (const o of obs) split.set(o.review.status, (split.get(o.review.status) ?? 0) + 1);
    return {
      instrumentId: i.id,
      shortName: i.shortName,
      name: i.name,
      jurisdiction: i.jurisdiction,
      bindingness: i.bindingness,
      obligationCount: obs.length,
      reviewSplit: [...split.entries()].map(([status, count]) => ({ status, count })).sort((a, b) => cmp(a.status, b.status)),
      officialUrl: i.officialUrl,
    };
  }).sort((a, b) => cmp(a.jurisdiction, b.jurisdiction) || cmp(a.shortName, b.shortName));
}

/** A readable list of the profile's facts, built from the profile object. */
export function profileFacts(p: SystemProfile): string[] {
  const out: string[] = [];
  out.push(`Role: ${p.roles.join(' and ')}`);
  out.push(`Markets: ${p.markets.map(marketLabel).join(', ')}`);
  if (p.annexIIIArea !== 'none') out.push(`High-risk area: ${p.annexIIIArea}`);
  if (p.gpai === 'uses') out.push('Uses a general-purpose AI model');
  if (p.processesPersonalData) out.push('Processes personal data');
  if (p.aedtForHiringOrPromotion) out.push('Automated tool for hiring or promotion decisions');
  if (p.interactions.length > 0) out.push(`Interacts with people: ${p.interactions.join(', ')}`);
  return out;
}

/* ---------------------------------------------------------------- API examples */

const REASON_ROLE = (r: string) => (r === 'provider' ? 'provider' : r);

export function buildApiExamples(bundle: GraphBundle, demo: Pick<Demo, 'obligations' | 'profile' | 'inEffectCount' | 'upcomingCount' | 'movedDate' | 'today'>): ApiExamples {
  const meta = { graphVersion: bundle.graphVersion, asOf: bundle.asOf };
  const act = bundle.instruments.find((i) => i.id === 'eu-ai-act') ?? bundle.instruments[0];
  const providerAll = bundle.obligations.filter((o) => o.instrumentId === act.id && (o.roles.includes('provider') || o.roles.includes('any')));
  const first2 = [...providerAll].sort((a, b) => cmp(a.effectiveFrom, b.effectiveFrom) || cmp(a.id, b.id)).slice(0, 2);
  const listObligations: ApiExample = {
    method: 'GET',
    path: `/api/v1/obligations?instrument=${act.id}&role=provider&limit=2`,
    response: compact({
      data: first2.map((o) => ({
        id: o.id,
        instrumentId: o.instrumentId,
        title: o.title,
        summary: o.summary,
        roles: o.roles,
        provisionRefs: o.provisionRefs,
        effectiveFrom: o.effectiveFrom,
        effectiveUntil: o.effectiveUntil,
        sourceUrl: o.sourceUrl,
        review: { status: o.review.status },
      })),
      page: { limit: 2, returned: first2.length, total: providerAll.length },
      meta,
    }) as Json,
    notes: [API_DISCLAIMER, 
      'Each item carries its own source link, date and review status.',
      'The total counts every obligation that names the provider role, or any role.',
    ],
  };

  // Three items from different instruments, one reason per matched market and role.
  const seen = new Set<string>();
  const three: DemoObligation[] = [];
  for (const o of demo.obligations) {
    if (seen.has(o.instrumentId)) continue;
    seen.add(o.instrumentId);
    three.push(o);
    if (three.length === 3) break;
  }
  for (const o of demo.obligations) if (three.length < 3 && !three.includes(o)) three.push(o);
  const applicability: ApiExample = {
    method: 'POST',
    path: '/api/v1/applicability',
    body: compact({ asOf: demo.today, profile: demo.profile }) as unknown as Json,
    response: compact({
      data: three.map((o) => ({
        obligationId: o.id,
        instrumentId: o.instrumentId,
        title: o.title,
        status: o.status,
        effectiveFrom: o.effectiveFrom,
        effectiveUntil: o.effectiveUntil,
        reasons: o.markets.flatMap((m) => o.roles.map((r) => ({ market: m, role: REASON_ROLE(r), status: o.status }))),
        review: { status: o.reviewStatus },
      })),
      summary: { applicable: demo.obligations.length, inEffect: demo.inEffectCount, upcoming: demo.upcomingCount, shown: three.length },
      meta,
    }) as Json,
    notes: [API_DISCLAIMER, 
      'Each reason names the market and the role that matched, plus whether the duty is in effect or upcoming.',
      'The request profile is the fictional Brightpath Screen profile.',
    ],
  };

  const moved = demo.movedDate;
  const movedChange: GraphChange | undefined = moved ? bundle.changes.find((c) => c.id === moved.changeId) : undefined;
  const change: ApiExample = {
    method: 'GET',
    path: movedChange ? `/api/v1/changes?instrument=${movedChange.instrumentId}&since=${movedChange.date}` : '/api/v1/changes',
    response: compact(
      movedChange
        ? {
            data: [{
              id: movedChange.id,
              kind: movedChange.kind,
              title: movedChange.title,
              date: movedChange.date,
              effectiveDate: movedChange.effectiveDate,
              instrumentId: movedChange.instrumentId,
              summary: movedChange.summary,
              sourceUrl: movedChange.sourceUrl,
              affects: movedChange.affects.slice(0, 3),
              review: { status: movedChange.review.status },
            }],
            meta,
          }
        : { data: [], meta },
    ) as Json,
    notes: [API_DISCLAIMER, 
      'The event records when the change was published and the date it takes effect. The snapshot holds one graph version, so no earlier value is shown.',
      'The affects list (shortened here) names the obligations whose dates or wording the change touches.',
    ],
  };

  const newest = [...bundle.changes].filter((c) => c.date <= demo.today).sort((a, b) => cmp(b.date, a.date) || cmp(a.id, b.id)).slice(0, 3);
  const changeFeed: ApiExample = {
    method: 'GET',
    path: '/api/v1/changes',
    response: compact({
      data: newest.map((c) => ({
        id: c.id,
        date: c.date,
        effectiveDate: c.effectiveDate,
        instrumentId: c.instrumentId,
        kind: c.kind,
        title: c.title,
        summary: c.summary,
        sourceUrl: c.sourceUrl,
        review: { status: c.review.status },
      })),
      meta,
    }) as Json,
    notes: [API_DISCLAIMER, 'Newest first. A JSON feed and an RSS feed are planned for early access.'],
  };
  return { disclaimer: API_DISCLAIMER, listObligations, applicability, change, changeFeed };
}

/* -------------------------------------------------------------------- build */

function placeholderDemo(): Demo {
  const names = ['Example law A', 'Example law B', 'Example law C'];
  const obligations: DemoObligation[] = names.flatMap((n, gi) =>
    [1, 2, 3].map((k) => ({
      id: `placeholder.${gi}.${k}`,
      instrumentId: `placeholder-${gi}`,
      instrumentShortName: n,
      jurisdiction: '',
      title: `Example duty ${k}`,
      summary: 'A sample duty. The real wording appears once the snapshot is synced.',
      provisionRefs: [],
      roles: ['provider'],
      market: DEMO_MARKETS[gi],
      markets: [DEMO_MARKETS[gi]],
      status: (k === 1 ? 'in_effect' : 'upcoming') as DemoObligation['status'],
      effectiveFrom: '',
      sourceUrl: '',
      reviewStatus: 'machine_draft',
    })),
  );
  const groups: DemoInstrumentGroup[] = names.map((n, gi) => ({
    instrumentId: `placeholder-${gi}`,
    shortName: n,
    name: n,
    jurisdiction: '',
    bindingness: 'binding',
    markets: [DEMO_MARKETS[gi]],
    inEffect: 1,
    upcoming: 2,
    reviewStatus: 'machine_draft',
    obligations: obligations.filter((o) => o.instrumentId === `placeholder-${gi}`),
  }));
  const fixed: CellStatus[][] = [['now', 'check', 'upcoming'], ['now', 'none', 'upcoming'], ['now', 'none', 'none']];
  const grid: GridRow[] = DEMO_SYSTEMS.map((s, si) => ({
    systemId: s.id,
    label: s.name,
    description: s.description,
    role: 'provider' as const,
    cells: DEMO_MARKETS.map((m, mi) => ({ market: m, status: fixed[si][mi], inEffect: fixed[si][mi] === 'now' ? 1 : 0, upcoming: fixed[si][mi] === 'upcoming' ? 1 : 0, customerDuties: fixed[si][mi] === 'check' ? 1 : 0 })),
  }));
  const controls: ComplyControl[] = [1, 2, 3, 4].map((k) => ({
    id: `placeholder-control-${k}`,
    name: `Example control ${k}`,
    category: 'example',
    description: 'A sample control.',
    obligationIds: obligations.filter((_, i) => i % 4 === k - 1 || i % 3 === k - 1).map((o) => o.id),
    full: 2,
    partial: 1,
    instrumentIds: names.map((_, gi) => `placeholder-${gi}`),
    evidenceTypeIds: [],
  }));
  const links: ComplyLink[] = controls.flatMap((c) => c.obligationIds.map((o) => ({ controlId: c.id, obligationId: o, coverage: 'full' as const })));
  const co: ComplyOnce = {
    controls,
    links,
    obligationCount: obligations.length,
    coveredCount: obligations.length,
    fullyCovered: obligations.length,
    partlyCovered: 0,
    unmapped: 0,
    unmappedIds: [],
    instrumentCount: 3,
    coveredInstrumentCount: 3,
    headline: `${controls.length} controls cover ${obligations.length} obligations across 3 instruments`,
    honesty: 'Sample counts only.',
  };
  const buckets: RoadmapBucket[] = [
    { id: 'now', label: 'Now', rule: 'Duties already in effect', count: 3, items: obligations.filter((o) => o.status === 'in_effect').map((o) => ({ obligationId: o.id, title: o.title, shortName: o.instrumentShortName, date: '' })), moreCount: 0 },
    { id: 'next', label: 'Next 3 months', rule: 'Duties that start within 92 days', count: 3, items: obligations.filter((o) => o.status === 'upcoming').slice(0, 3).map((o) => ({ obligationId: o.id, title: o.title, shortName: o.instrumentShortName, date: '' })), moreCount: 0 },
    { id: 'before', label: 'Before deadline', rule: 'Duties that start later', count: 3, items: obligations.filter((o) => o.status === 'upcoming').slice(3, 6).map((o) => ({ obligationId: o.id, title: o.title, shortName: o.instrumentShortName, date: '' })), moreCount: 0 },
  ];
  return {
    isPlaceholder: true,
    placeholderNote: PLACEHOLDER_NOTE,
    graphVersion: '',
    asOf: '',
    today: '',
    reviewStatus: 'machine_draft',
    company: { name: COMPANY_NAME, summary: 'A fictional company that sells CV-screening software.', facts: [] },
    systems: [...DEMO_SYSTEMS],
    markets: [...DEMO_MARKETS],
    profile: DEMO_SYSTEMS[0].profile,
    groups,
    obligations,
    inEffectCount: obligations.filter((o) => o.status === 'in_effect').length,
    upcomingCount: obligations.filter((o) => o.status === 'upcoming').length,
    customerObligations: [],
    customerGroups: [],
    grid,
    complyOnce: co,
    deadlines: [],
    changes: [],
    movedDate: null,
    tableRows: obligations.slice(0, 10),
    gaps: [],
    roadmap: buckets,
    readiness: buildReadiness(co),
    apiExamples: null,
    coverage: [],
    versions: [],
  };
}

/** Build the demo. `bundle` null (or without instruments) gives the typed placeholder. */
export function buildDemo(bundle: GraphBundle | null, today: string): Demo {
  if (!bundle || bundle.instruments.length === 0 || bundle.obligations.length === 0) return placeholderDemo();
  const src = { instruments: bundle.instruments, obligations: bundle.obligations };
  const main = DEMO_SYSTEMS[0];
  const own = applicableObligations(main.profile, today, src);
  const customerProfile: SystemProfile = { ...main.profile, roles: ['deployer'] };
  const customer = applicableObligations(customerProfile, today, src);
  const obligations = own.map(toObligation);
  const groups = toGroups(own);
  const co = complyOnce(obligations, bundle);

  const grid: GridRow[] = [];
  for (const s of DEMO_SYSTEMS) {
    const mine = s.id === main.id ? own : applicableObligations(s.profile, today, src);
    const theirs = s.id === main.id ? customer : applicableObligations({ ...s.profile, roles: ['deployer'] }, today, src);
    grid.push({ systemId: s.id, label: s.name, description: s.description, role: 'provider', cells: DEMO_MARKETS.map((m) => cellFor(m, mine, theirs)) });
  }
  grid.push({
    systemId: main.id,
    label: `${main.name}, as used by the employer`,
    description: 'The customer: the employer who uses the product. The same engine, run with the deployer role.',
    role: 'deployer',
    cells: DEMO_MARKETS.map((m) => cellFor(m, customer, [])),
  });

  const changes = buildChanges(bundle, own, today);
  const mv = changes.find((c) => c.movesDate && c.effectiveDate !== undefined);
  const movedDate: MovedDate | null = mv && mv.effectiveDate !== undefined
    ? { changeId: mv.id, title: mv.title, date: mv.date, effectiveDate: mv.effectiveDate, kind: mv.kind, summary: mv.summary, sourceUrl: mv.sourceUrl, instrumentId: mv.instrumentId, shortName: mv.shortName }
    : null;

  const demo: Demo = {
    isPlaceholder: false,
    placeholderNote: PLACEHOLDER_NOTE,
    graphVersion: bundle.graphVersion,
    asOf: bundle.asOf,
    today,
    reviewStatus: reviewOf(obligations.map((o) => o.reviewStatus)),
    company: {
      name: COMPANY_NAME,
      summary: 'A fictional company that sells CV-screening software to employers.',
      facts: profileFacts(main.profile),
    },
    systems: [...DEMO_SYSTEMS],
    markets: [...DEMO_MARKETS],
    profile: main.profile,
    groups,
    obligations,
    inEffectCount: obligations.filter((o) => o.status === 'in_effect').length,
    upcomingCount: obligations.filter((o) => o.status === 'upcoming').length,
    customerObligations: customer.map(toObligation),
    customerGroups: toGroups(customer),
    grid,
    complyOnce: co,
    deadlines: buildDeadlines(own, today),
    changes,
    movedDate,
    tableRows: pickTableRows(groups),
    gaps: buildGaps(co, obligations, bundle.evidenceTypes ?? [], today),
    roadmap: buildRoadmap(obligations, today),
    readiness: buildReadiness(co),
    apiExamples: null,
    coverage: buildCoverage(bundle),
    versions: [{ version: bundle.graphVersion, asOf: bundle.asOf }],
  };
  demo.apiExamples = buildApiExamples(bundle, demo);
  return demo;
}

