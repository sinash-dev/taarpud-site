/** Pure logic of the framework guide: the seven slots, where each extra section goes, reference splitting, next dates. No DOM. */
import type { Framework, FwId } from '../../data/frameworks';
import type { FwGuide } from '../../data/fwGuide';
import { eventStatus, parseDate, statusWords, type EventStatus } from '../../lib/timelineDates';
import { FW_INSTRUMENTS, nextDeadlinesLite } from '../../lib/graphLite';

export type SlotId = 'overview' | 'categories' | 'requirements' | 'timeline' | 'enforcement' | 'examples' | 'more';

/** The seven questions, in order. `id` is the anchor of the section (the older ids are kept, see ANCHOR_HOME). */
export const SLOTS: { id: SlotId; label: string }[] = [
  { id: 'overview', label: 'Does it apply to me?' },
  { id: 'categories', label: 'Which level am I in?' },
  { id: 'requirements', label: 'What must I do?' },
  { id: 'timeline', label: 'By when?' },
  { id: 'enforcement', label: 'Who checks, and the fines' },
  { id: 'examples', label: 'See it in an example' },
  { id: 'more', label: 'More detail' },
];

/** Extra sections that belong in a slot other than "More detail", by their exact title. */
const EXTRA_HOME: Record<string, SlotId> = {
  'Who does what: roles': 'overview',
  'What the 2026 Omnibus changed, and what it did not': 'timeline',
  'Who regulates what': 'enforcement',
};

export function extraSlot(title: string): SlotId {
  return EXTRA_HOME[title] ?? 'more';
}

/** Every anchor id of the old page and the element that carries it now (tested for every guide). */
export const OLD_ANCHORS = ['overview', 'definitions', 'categories', 'requirements', 'timeline', 'roadmap', 'enforcement', 'myths', 'examples'] as const;

/**
 * "Risk management system (Art. 9)" -> title and reference. Only a closing bracket that names a provision is moved
 * into the reference column; any other bracket stays in the title.
 */
export function splitRef(title: string): { title: string; ref?: string } {
  const m = title.match(/^(.*\S)\s+\(((?:Arts?\.|Articles?|Annex(?:es)?|Sections?|Section|§)\s?[^()]*(?:\([^()]*\)[^()]*)*)\)$/);
  return m ? { title: m[1], ref: m[2] } : { title };
}

/** The slots a guide fills. A slot without content is dropped, never padded. */
export function guideSlots(f: Framework, g: FwGuide, hasExamples = true): { id: SlotId; label: string }[] {
  const extras = f.extras ?? [];
  const has: Record<SlotId, boolean> = {
    overview: !!(f.who || f.approach) || g.definitions.length > 0 || extras.some((x) => extraSlot(x.title) === 'overview'),
    categories: f.cats.length > 0,
    requirements: f.keyReqs.length > 0 || !!f.roadmap?.length,
    timeline: f.timeline.length > 0 || extras.some((x) => extraSlot(x.title) === 'timeline'),
    enforcement: !!f.penalties || g.enforcement.length > 0 || extras.some((x) => extraSlot(x.title) === 'enforcement'),
    examples: hasExamples,
    more: g.myths.length > 0 || f.sources.length > 0 || extras.some((x) => extraSlot(x.title) === 'more'),
  };
  return SLOTS.filter((s) => has[s.id]);
}

/** Contents of a guide: at most seven items, in the order of the slots. */
export function guideToc(f: Framework, g: FwGuide, hasExamples = true): { id: string; label: string }[] {
  return guideSlots(f, g, hasExamples).map((s) => ({ id: s.id, label: s.label }));
}

export interface DateRow {
  /** ISO date for graph dates, the printed date ("Dec 2026") for the guide's own events */
  date: string;
  /** a short line after the date: the duties that start, or the event text */
  text: string;
  /** graph rows only */
  count?: number;
  shortName?: string;
  reviewStatus?: string;
  status?: EventStatus;
  words?: string;
}

/** Whole days from `today` to an ISO date (both UTC midnight). */
export function daysAway(iso: string, today: string): number {
  return Math.round((Date.parse(iso + 'T00:00:00Z') - Date.parse(today + 'T00:00:00Z')) / 86400000);
}

/** "tomorrow" or "in 366 days". */
export function awayWords(days: number): string {
  return days <= 0 ? 'today' : days === 1 ? 'tomorrow' : `in ${days} days`;
}

/**
 * The next dates of a guide. A guide that is in the Obligation Graph takes them from the graph (all its instruments);
 * the others keep their own timeline: events that are current or still to come, nearest first.
 */
export function nextDates(f: Framework, today: string, now: Date, n = 3): { source: 'graph' | 'guide'; rows: DateRow[] } {
  const ids = new Set(FW_INSTRUMENTS[f.id as FwId] ?? []);
  if (ids.size > 0) {
    const rows = nextDeadlinesLite(100000, today)
      .filter((d) => ids.has(d.instrumentId))
      .slice(0, n)
      .map((d): DateRow => ({ date: d.date, text: '', count: d.count, shortName: d.shortName, reviewStatus: d.reviewStatus }));
    return { source: 'graph', rows };
  }
  const rows = f.timeline
    .map((e) => ({ ...e, y: parseDate(e.date), status: eventStatus(e.date, now) }))
    .filter((e) => e.status !== 'past')
    .sort((a, b) => a.y - b.y)
    .slice(0, n)
    .map((e): DateRow => ({ date: e.date, text: e.text, status: e.status, words: statusWords(e.date, e.status) }));
  return { source: 'guide', rows };
}

export interface PhaseStep {
  /** ISO date the step starts to apply */
  date: string;
  /** entries that start on this date */
  added: number;
  /** entries that have started by this date, this one included */
  total: number;
  reviewStatus: string;
  /** a date on or before today is in effect */
  inEffect: boolean;
}

/** The phase-in of one instrument as equal steps with running totals, recomputed from the graph's deadline groups. */
export function phaseSteps(groups: readonly { date: string; count: number; reviewStatus: string }[], today: string): PhaseStep[] {
  let total = 0;
  return [...groups]
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
    .map((g) => ({ date: g.date, added: g.count, total: (total += g.count), reviewStatus: g.reviewStatus, inEffect: g.date <= today }));
}

export interface PenaltyStep {
  /** the whole sentence of the data, verbatim */
  text: string;
  /** the part up to " for ": the cap as the data words it */
  cap: string;
  /** the rest of the sentence, from " for " on (empty when the sentence has no " for ") */
  rest: string;
}

/**
 * The leading sentences of a penalties text that begin "Up to": each is one step. The sentences are the data's own;
 * nothing is added, summed or scaled. Fewer than two such sentences is not a ladder (returns []).
 */
export function penaltySteps(penalties: string): PenaltyStep[] {
  const sentences = penalties.split(/(?<=[.!?])\s+(?=[A-Z“"(])/);
  const steps: PenaltyStep[] = [];
  for (const s of sentences) {
    if (!s.startsWith('Up to ')) break;
    const at = s.indexOf(' for ');
    steps.push({ text: s, cap: at > 0 ? s.slice(0, at) : s, rest: at > 0 ? s.slice(at) : '' });
  }
  return steps.length >= 2 ? steps : [];
}

export interface FunctionsCycle {
  govern: { t: string; d: string };
  cycle: { t: string; d: string }[];
}

/** The four functions of NIST AI RMF found by their titles among a guide's key requirements; null when any is missing. */
export function functionsCycle(items: readonly { t: string; d: string }[]): FunctionsCycle | null {
  const by = (t: string) => items.find((i) => i.t === t);
  const govern = by('Govern');
  const cycle = ['Map', 'Measure', 'Manage'].map(by);
  if (!govern || cycle.some((c) => !c)) return null;
  return { govern, cycle: cycle as { t: string; d: string }[] };
}

export const ROLES_TITLE = 'Who does what: roles';

export interface RolesFlow {
  provider: string;
  importer: string;
  deployer: string;
  accident: string;
}

/** The roles of the EU guide, named exactly as its list names them; null when the list is not that one. */
export function rolesFlow(items: readonly { t: string }[]): RolesFlow | null {
  const has = (t: string) => items.some((i) => i.t === t);
  return has('Provider') && has('Deployer') && has('Importer and distributor') && has('Becoming a provider by accident')
    ? { provider: 'Provider', importer: 'Importer and distributor', deployer: 'Deployer', accident: 'Becoming a provider by accident' }
    : null;
}
