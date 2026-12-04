/**
 * Pure logic shared by the full adapter (graph.ts), the lite adapter (graphLite.ts),
 * the sync script and the tests. It must never import a JSON file.
 */

export type ReviewStatus = string;
export interface Review { status: ReviewStatus }

export interface GraphInstrument {
  id: string;
  name: string;
  shortName: string;
  jurisdiction: string;
  bindingness: 'binding' | 'voluntary';
  status: string;
  markets: string[];
  officialUrl: string;
  lastVerified: string;
  supersededBy?: string;
  review: Review;
}

export interface GraphObligation {
  id: string;
  instrumentId: string;
  kind: string;
  title: string;
  summary: string;
  provisionRefs: string[];
  roles: string[];
  /** JSON logic; the site does not evaluate it. */
  appliesWhen: unknown;
  effectiveFrom: string;
  effectiveUntil?: string;
  tags: string[];
  sourceUrl: string;
  review: Review;
}

export interface GraphControl { id: string; name: string; description: string; category: string; evidenceTypeIds?: string[] }
export interface GraphEvidenceType { id: string; name: string; description: string; artifactKinds: string[] }
export interface GraphMapping { obligationId: string; controlId: string; coverage: 'full' | 'partial' }

export interface GraphChange {
  id: string;
  date: string;
  effectiveDate?: string;
  instrumentId: string;
  kind: string;
  title: string;
  summary: string;
  sourceUrl: string;
  affects: string[];
  review: Review;
}

export interface GraphBundle {
  graphVersion: string;
  asOf: string;
  schemaVersion: string;
  public: boolean;
  instruments: GraphInstrument[];
  obligations: GraphObligation[];
  controls: GraphControl[];
  evidenceTypes?: GraphEvidenceType[];
  controlMappings: GraphMapping[];
  changes: GraphChange[];
}

export type InstrumentLite = Omit<GraphInstrument, 'markets'>;

export interface DeadlineGroupLite {
  instrumentId: string;
  date: string;
  count: number;
  reviewStatus: ReviewStatus;
}

export interface GraphLite {
  graphVersion: string;
  asOf: string;
  instruments: InstrumentLite[];
  deadlines: DeadlineGroupLite[];
}

export interface Deadline {
  date: string;
  instrumentId: string;
  shortName: string;
  count: number;
  obligationIds: string[];
  reviewStatus: ReviewStatus;
}
export type DeadlineLite = Omit<Deadline, 'obligationIds'>;

export const REVIEWED: readonly string[] = ['human_reviewed', 'expert_verified'];

export const DRAFT_LABEL = 'Draft – not yet reviewed';

/** The label to show beside graph content, or null once a person has reviewed it. */
export function reviewLabel(status: string): string | null {
  return REVIEWED.includes(status) ? null : DRAFT_LABEL;
}

/** Today as an ISO date in UTC. */
export function todayUtc(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * The date a superseded instrument stops applying: the effective date of the
 * `replaced` change that touches it (on either instrument), else the first date the
 * replacement's obligations apply. Undefined if neither is known.
 */
export function supersededOn(
  instrument: Pick<GraphInstrument, 'id' | 'supersededBy'>,
  changes: readonly GraphChange[],
  obligations: readonly GraphObligation[],
): string | undefined {
  const by = instrument.supersededBy;
  if (!by) return undefined;
  const touchesOld = (c: GraphChange) => c.affects.some((a) => a.startsWith(`${instrument.id}.`));
  const ch = changes.find(
    (c) =>
      c.kind === 'replaced' &&
      c.effectiveDate &&
      (c.instrumentId === by || c.instrumentId === instrument.id) &&
      touchesOld(c),
  );
  if (ch?.effectiveDate) return ch.effectiveDate;
  const dates = obligations.filter((o) => o.instrumentId === by).map((o) => o.effectiveFrom).sort(cmp);
  return dates[0];
}

export interface DeadlineGroup extends DeadlineGroupLite { obligationIds: string[] }

function groupStatus(statuses: string[]): string {
  return statuses.find((s) => !REVIEWED.includes(s)) ?? statuses[0] ?? 'machine_draft';
}

/**
 * Every (instrument, effectiveFrom) group, with no date cut. Obligations that end on
 * or before they start are dropped, and so are groups on or after the date their
 * instrument is superseded. The caller applies the date cut.
 */
export function deadlineGroups(
  bundle: Pick<GraphBundle, 'instruments' | 'obligations' | 'changes'>,
): DeadlineGroup[] {
  const cutoff = new Map<string, string>();
  for (const i of bundle.instruments) {
    const d = supersededOn(i, bundle.changes, bundle.obligations);
    if (d) cutoff.set(i.id, d);
  }
  const map = new Map<string, { instrumentId: string; date: string; ids: string[]; statuses: string[] }>();
  for (const o of bundle.obligations) {
    if (o.effectiveUntil !== undefined && o.effectiveUntil <= o.effectiveFrom) continue;
    const stop = cutoff.get(o.instrumentId);
    if (stop !== undefined && o.effectiveFrom >= stop) continue;
    const key = `${o.instrumentId}|${o.effectiveFrom}`;
    let g = map.get(key);
    if (!g) {
      g = { instrumentId: o.instrumentId, date: o.effectiveFrom, ids: [], statuses: [] };
      map.set(key, g);
    }
    g.ids.push(o.id);
    g.statuses.push(o.review.status);
  }
  return [...map.values()].map((g) => ({
    instrumentId: g.instrumentId,
    date: g.date,
    count: g.ids.length,
    reviewStatus: groupStatus(g.statuses),
    obligationIds: g.ids,
  }));
}

function cmp(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function byDateThenName<T extends { date: string; shortName: string; instrumentId: string }>(a: T, b: T): number {
  return (
    cmp(a.date, b.date) || cmp(a.shortName, b.shortName) || cmp(a.instrumentId, b.instrumentId)
  );
}

/** Upcoming groups (date after `today`), sorted by date then short name, first `n`. */
export function pickDeadlines(
  groups: readonly DeadlineGroupLite[],
  shortNameOf: (instrumentId: string) => string,
  n: number,
  today: string = todayUtc(),
): DeadlineLite[] {
  return groups
    .filter((g) => g.date > today)
    .map((g) => ({
      date: g.date,
      instrumentId: g.instrumentId,
      shortName: shortNameOf(g.instrumentId),
      count: g.count,
      reviewStatus: g.reviewStatus,
    }))
    .sort(byDateThenName)
    .slice(0, Math.max(0, n));
}

/** Build the small file the home page and framework guides load instead of the full bundle. */
export function buildLite(bundle: GraphBundle): GraphLite {
  const instruments: InstrumentLite[] = bundle.instruments.map((i) => {
    const { markets: _markets, ...rest } = i;
    return rest;
  });
  const deadlines: DeadlineGroupLite[] = deadlineGroups(bundle)
    .map(({ instrumentId, date, count, reviewStatus }) => ({ instrumentId, date, count, reviewStatus }))
    .sort((a, b) => cmp(a.date, b.date) || cmp(a.instrumentId, b.instrumentId));
  return { graphVersion: bundle.graphVersion, asOf: bundle.asOf, instruments, deadlines };
}
