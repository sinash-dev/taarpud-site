/**
 * Adapter for the AI Obligation Graph public bundle (a committed snapshot).
 * This is the only module that imports graph-bundle.json. Pages that only need
 * instruments and deadlines use graphLite.ts instead, so the full file stays
 * out of the home page and the framework guides.
 */
import bundleJson from '../data/graph/graph-bundle.json';
import { deadlineGroups, pickDeadlines, todayUtc } from './graphCore';
import type {
  Deadline,
  GraphBundle,
  GraphChange,
  GraphControl,
  GraphEvidenceType,
  GraphInstrument,
  GraphMapping,
  GraphObligation,
} from './graphCore';

export { REVIEWED, reviewLabel } from './graphCore';
export { FW_INSTRUMENTS, NOT_IN_GRAPH } from './graphMap';
export type { Deadline, GraphBundle, GraphChange, GraphControl, GraphEvidenceType, GraphInstrument, GraphMapping, GraphObligation };

const bundle = bundleJson as unknown as GraphBundle;

export function graphMeta(): { graphVersion: string; asOf: string } {
  return { graphVersion: bundle.graphVersion, asOf: bundle.asOf };
}

export function instruments(): GraphInstrument[] {
  return bundle.instruments;
}

export function obligationsFor(instrumentId: string): GraphObligation[] {
  return bundle.obligations.filter((o) => o.instrumentId === instrumentId);
}

export function controls(): GraphControl[] {
  return bundle.controls;
}

export function evidenceTypes(): GraphEvidenceType[] {
  return bundle.evidenceTypes ?? [];
}

export function mappingsFor(controlId: string): GraphMapping[] {
  return bundle.controlMappings.filter((m) => m.controlId === controlId);
}

/** Newest first, by date then id. */
export function changes(): GraphChange[] {
  return [...bundle.changes].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}

export function nextDeadlines(n: number, today: string = todayUtc()): Deadline[] {
  const groups = deadlineGroups(bundle);
  const ids = new Map(groups.map((g) => [`${g.instrumentId}|${g.date}`, g.obligationIds]));
  const short = new Map(bundle.instruments.map((i) => [i.id, i.shortName]));
  return pickDeadlines(groups, (id) => short.get(id) ?? id, n, today).map((d) => ({
    ...d,
    obligationIds: ids.get(`${d.instrumentId}|${d.date}`) ?? [],
  }));
}

export type ById =
  | { type: 'instrument'; item: GraphInstrument }
  | { type: 'obligation'; item: GraphObligation }
  | { type: 'control'; item: GraphControl }
  | { type: 'change'; item: GraphChange };

export function byId(id: string): ById | undefined {
  const instrument = bundle.instruments.find((x) => x.id === id);
  if (instrument) return { type: 'instrument', item: instrument };
  const obligation = bundle.obligations.find((x) => x.id === id);
  if (obligation) return { type: 'obligation', item: obligation };
  const control = bundle.controls.find((x) => x.id === id);
  if (control) return { type: 'control', item: control };
  const change = bundle.changes.find((x) => x.id === id);
  if (change) return { type: 'change', item: change };
  return undefined;
}

/** The whole bundle, for the applicability section. Import this module lazily. */
export function graphBundle(): GraphBundle {
  return bundle;
}
