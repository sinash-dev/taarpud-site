/** Small adapter for the home page and framework guides. Imports only the lite file. */
import lite from '../data/graph/graph-lite.json';
import { pickDeadlines } from './graphCore';
import type { DeadlineGroupLite, DeadlineLite, GraphLite, InstrumentLite } from './graphCore';
import { FW_INSTRUMENTS } from './graphMap';
import type { FwId } from '../data/frameworks';

const data = lite as unknown as GraphLite;

export { FW_INSTRUMENTS, NOT_IN_GRAPH } from './graphMap';
export type { DeadlineGroupLite, DeadlineLite, InstrumentLite };

export function liteMeta(): { graphVersion: string; asOf: string } {
  return { graphVersion: data.graphVersion, asOf: data.asOf };
}

export function instrumentsLite(): InstrumentLite[] {
  return data.instruments;
}

export function instrumentLite(id: string): InstrumentLite | undefined {
  return data.instruments.find((i) => i.id === id);
}

export function nextDeadlinesLite(n: number, today?: string): DeadlineLite[] {
  const short = new Map(data.instruments.map((i) => [i.id, i.shortName]));
  return pickDeadlines(data.deadlines, (id) => short.get(id) ?? id, n, today);
}

/** Every deadline group of one instrument, past and future, earliest first. */
export function deadlineGroupsLite(instrumentId: string): DeadlineGroupLite[] {
  return data.deadlines.filter((g) => g.instrumentId === instrumentId).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

/** The earliest deadline date of an instrument (ISO), whether or not it has passed. */
export function firstDateLite(instrumentId: string): string | undefined {
  return deadlineGroupsLite(instrumentId)[0]?.date;
}

/** The next future deadline among a framework's graph instruments, or undefined. */
export function nextDeadlineForFw(fw: FwId, today?: string): DeadlineLite | undefined {
  const ids = new Set(FW_INSTRUMENTS[fw]);
  if (ids.size === 0) return undefined;
  return nextDeadlinesLite(data.deadlines.length, today).find((d) => ids.has(d.instrumentId));
}

/** The framework guide an instrument belongs to (reverse of FW_INSTRUMENTS). */
export function fwOfInstrument(instrumentId: string): FwId | undefined {
  return (Object.keys(FW_INSTRUMENTS) as FwId[]).find((fw) => FW_INSTRUMENTS[fw].includes(instrumentId));
}
