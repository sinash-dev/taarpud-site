/** Pure text and filter helpers for the "What changed" page. No JSON imports. */
import type { GraphChange } from './graphCore';

export const KIND_LABEL: Record<string, string> = {
  entered_into_force: 'Entered into force',
  adopted: 'Adopted',
  amended: 'Amended',
  delayed: 'Start date moved',
  replaced: 'Replaced',
  enforcement_update: 'Enforcement update',
  standard_cited: 'Standard cited',
};

/** A plain label for a change kind; unknown kinds become sentence case. */
export function kindLabel(kind: string): string {
  if (KIND_LABEL[kind]) return KIND_LABEL[kind];
  const s = kind.replace(/_/g, ' ').trim();
  return s ? s[0].toUpperCase() + s.slice(1) : 'Change';
}

const JURISDICTION_LABEL: Record<string, string> = {
  EU: 'European Union',
  US: 'United States',
  'US-CA': 'California',
  'US-CO': 'Colorado',
  'US-NYC': 'New York City',
  'US-TX': 'Texas',
  CN: 'China',
  KR: 'South Korea',
  INTL: 'International',
};

export const jurisdictionLabel = (j: string) => JURISDICTION_LABEL[j] ?? j;

/** True for "US" and every "US-…" sub-jurisdiction. */
export const isUs = (j: string) => j === 'US' || j.startsWith('US-');

export interface JurisdictionOption { value: string; label: string; indent?: boolean }

/**
 * Filter options for the jurisdictions present in the data. "United States" covers all
 * US sub-jurisdictions; each sub-jurisdiction then gets its own option beneath it.
 */
export function jurisdictionOptions(present: readonly string[]): JurisdictionOption[] {
  const set = new Set(present);
  const out: JurisdictionOption[] = [{ value: 'all', label: 'All jurisdictions' }];
  const order = ['EU', 'CN', 'KR', 'INTL'];
  for (const j of order) if (set.has(j)) out.push({ value: j, label: jurisdictionLabel(j) });
  const us = [...set].filter(isUs).sort();
  if (us.length) {
    out.push({ value: 'US', label: 'United States (all)' });
    for (const j of us.filter((x) => x !== 'US')) out.push({ value: j, label: jurisdictionLabel(j), indent: true });
  }
  for (const j of [...set].filter((x) => !order.includes(x) && !isUs(x)).sort()) out.push({ value: j, label: jurisdictionLabel(j) });
  return out;
}

export function matchesJurisdiction(jurisdiction: string, filter: string): boolean {
  if (filter === 'all') return true;
  if (filter === 'US') return isUs(jurisdiction);
  return jurisdiction === filter;
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** "2027-01-01" as "1 January 2027". */
export function longDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return iso;
  return `${Number(m[3])} ${MONTHS[Number(m[2]) - 1] ?? m[2]} ${m[1]}`;
}

const duties = (n: number) => `${n} ${n === 1 ? 'duty' : 'duties'}`;

/**
 * One plain sentence, built only from the change's own fields: its kind, its effective
 * date and how many obligations it lists. "From" is for dates after today, "Since" for
 * dates up to and including today. It adds no legal fact that is not in the data.
 */
export function whatThisMeans(c: Pick<GraphChange, 'kind' | 'date' | 'effectiveDate' | 'affects'>, today: string): string {
  const n = c.affects.length;
  const eff = c.effectiveDate;
  const when = eff ? `${eff > today ? 'From' : 'Since'} ${longDate(eff)}` : '';
  const linked = n === 0 ? 'No duties are linked to this change in the data.' : `${duties(n)} ${n === 1 ? 'is' : 'are'} linked to this change.`;
  switch (c.kind) {
    case 'entered_into_force':
      return when ? (n ? `${when}, ${duties(n)} in this law ${n === 1 ? 'applies' : 'apply'}.` : `${when}, this law applies.`) : linked;
    case 'adopted':
      return `Adopted on ${longDate(c.date)}. ${when ? `${when}, ${n ? duties(n) : 'it'} ${n === 1 || !n ? 'applies' : 'apply'}.` : linked}`;
    case 'amended':
      return `${n ? `${duties(n)} ${n === 1 ? 'is' : 'are'} linked to this amendment.` : 'No duties are linked to this amendment in the data.'}${when ? ` ${when} it applies.` : ''}`;
    case 'delayed':
      return `${n ? `${duties(n)} ${n === 1 ? 'has' : 'have'} a new start date.` : 'No duties are linked to this change in the data.'}${when ? ` ${when}, ${n === 1 ? 'it applies' : 'they apply'}.` : ''}`;
    case 'replaced':
      return `${n ? `${duties(n)} ${n === 1 ? 'is' : 'are'} linked to this replacement.` : 'No duties are linked to this replacement in the data.'}${when ? ` ${when}, the new rules apply.` : ''}`;
    case 'enforcement_update':
      return `${when ? `${when}, enforcement applies to ` : 'Enforcement applies to '}${n ? duties(n) : 'this law'}.`;
    case 'standard_cited':
      return `${linked}${when ? ` ${when}.` : ''}`;
    default:
      return `${linked}${when ? ` ${when}.` : ''}`;
  }
}
