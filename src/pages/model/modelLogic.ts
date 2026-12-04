/** Pure helpers for the example page (`/model/<id>/`): the result line, the fact strip and the contents list. */
import { FRAMEWORKS, FW_BY_ID, type FwId } from '../../data/frameworks';
import { fwEntry } from '../../data/labs';

export interface Fig { label: string; before: number; after: number }

export interface ResultInput {
  /** problems switched on */
  active: number;
  /** of those, how many no safeguard handles yet */
  unhandled: number;
  trust: number;
  value: number;
  /** the harm with the highest score now */
  top: { label: string; score: number };
  /** figures that moved with the last change (risk labels, "Trust", "Business value") */
  changes: Fig[];
}

const r = (n: number) => Math.round(n);

/**
 * The one-line result of the current setup, from figures the page already has (risk scores, trust, business value).
 * `text` is what the screen shows and what the live region announces, so both are the same string.
 * After a change, the figures that moved (at most two harms, largest move first) are shown with "was".
 */
export function resultLine(i: ResultInput): { status: string; rest: string; text: string } {
  const status = i.active === 0
    ? 'No problems switched on.'
    : `${i.active} ${i.active === 1 ? 'problem' : 'problems'} on, ${i.unhandled === 0 ? 'all handled' : `${i.unhandled} not handled`}.`;
  const fig = (label: string, now: number) => {
    const c = i.changes.find((x) => x.label === label);
    return c && r(c.before) !== r(c.after) ? `${label} ${r(c.after)} (was ${r(c.before)}).` : `${label} ${r(now)}.`;
  };
  const movers = i.changes
    .filter((c) => c.label !== 'Trust' && c.label !== 'Business value' && r(c.before) !== r(c.after))
    .sort((a, b) => Math.abs(b.after - b.before) - Math.abs(a.after - a.before))
    .slice(0, 2)
    .map((c) => `${c.label} ${r(c.after)} (was ${r(c.before)}).`);
  const parts = [fig('Trust', i.trust), fig('Business value', i.value), ...(movers.length ? movers : [`Highest risk: ${i.top.label} ${r(i.top.score)}.`])];
  const rest = parts.join(' ');
  return { status, rest, text: `${status} ${rest}` };
}

/** The classifications of the first four frameworks in the page's order, as written in the data (nothing is shortened). */
export function classificationFacts(order: FwId[], labId: string, limit = 4): { id: FwId; label: string; status: string; color: string }[] {
  return order.slice(0, limit).map((id) => {
    const e = fwEntry(id, labId);
    const cat = FW_BY_ID[id].cats.find((c) => c.id === e.cat)!;
    return { id, label: FW_BY_ID[id].short, status: e.status, color: cat.color };
  });
}

/** The page contents, in the order of the sections on the page. At most 10 items. */
export const MODEL_TOC = [
  { id: 'overview', label: 'Overview' },
  { id: 'simulation', label: 'Simulation' },
  { id: 'results', label: 'What this means' },
  { id: 'rules', label: 'Rules' },
  { id: 'checklist', label: 'Checklist' },
  { id: 'cases', label: 'Cases' },
];

/** The state of one requirement in the simulation: every safeguard it names is on, some are, or none is. `null` when it names none. */
export type ReqState = 'met' | 'partly' | 'not';
export function reqStatus(sgs: string[] | undefined, on: Set<string>): ReqState | null {
  if (!sgs?.length) return null;
  const n = sgs.filter((id) => on.has(id)).length;
  return n === sgs.length ? 'met' : n ? 'partly' : 'not';
}
/** The words of the three states, as they are written beside each duty in the text list. */
export const REQ_WORD: Record<ReqState, string> = { met: 'Met', partly: 'Partly met', not: 'Not met' };

/** Does this stakeholder look like an organisation (rather than a group of people)? A reading aid for the list, not a fact. */
export const looksLikeOrg = (s: string) => /authorit|team|department|regulator|office|council|compan|provider|board|bank|store|developer|holders|staff representatives|works council|publishers/i.test(s);

/** The stakeholders in their own order, split into people and organisations. */
export function splitActors(stakeholders: string[]): { people: string[]; orgs: string[] } {
  return { people: stakeholders.filter((x) => !looksLikeOrg(x)), orgs: stakeholders.filter(looksLikeOrg) };
}

/** The frameworks in the page's order: the lens first (if any), then the EU AI Act, then the rest in the site's usual order. */
export function frameworkOrder(lens: 'all' | FwId): FwId[] {
  return [...new Set<FwId>([...(lens === 'all' ? [] : [lens]), 'eu', ...FRAMEWORKS.map((f) => f.id)])];
}
