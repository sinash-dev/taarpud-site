/** Plain text shared by the figures. No graph import, so the hub can use the pure diagrams without the data. */
import { fmtDate } from '../../../data/site';

export const PLACEHOLDER_NOTE = 'Live data appears once the Obligation Graph snapshot is synced';

export type CellStatus = 'now' | 'upcoming' | 'none' | 'check';

export const STATUS_TEXT: Record<CellStatus, string> = {
  now: 'Applies now',
  upcoming: 'Upcoming',
  none: 'Not applicable',
  check: 'Needs check',
};

export const STATUS_HELP: Record<CellStatus, string> = {
  now: 'At least one duty on this role is in effect.',
  upcoming: 'No duty is in effect yet; at least one starts later.',
  none: 'No duty in the graph applies to this role here.',
  check: 'No duty on this role, but a duty falls on the customer who uses the product.',
};

export const fmt = (iso: string): string => (iso ? fmtDate(iso) : '');

export const plural = (n: number, one: string, many = `${one}s`): string => `${n} ${n === 1 ? one : many}`;

const KIND: Record<string, string> = {
  delayed: 'Date delayed',
  amended: 'Amended',
  replaced: 'Replaced',
  adopted: 'Adopted',
  entered_into_force: 'Took effect',
  enforcement_update: 'Enforcement',
  standard_cited: 'Standard cited',
};

export function kindLabel(kind: string): string {
  if (KIND[kind]) return KIND[kind];
  const s = kind.replace(/_/g, ' ');
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Cut text at `max` characters on a word edge, adding an ellipsis. */
export function clip(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const sp = cut.lastIndexOf(' ');
  return `${(sp > max * 0.6 ? cut.slice(0, sp) : cut).trimEnd()}…`;
}
