/**
 * The dashboard's view of the one sample list (data/sample.ts). State and names come from that list, so every count agrees
 * with the block scene; this file adds what a dashboard shows about each application. All of it is invented.
 */
import { IN_COUNT, SAMPLE_APPS, type AppState, type SampleApp } from '../../data/sample';
import { APPS, AREAS, CLASSES } from './text';

export type RiskClass = keyof typeof CLASSES;
export type Area = keyof typeof AREAS;
export type Attestation = 'open' | 'requested' | 'attested';

/** vendor (null: built in-house), business area, business process (the BPO's role). Order within the sample does not matter. */
const DIRECTORY: Record<string, [vendor: string | null, area: Area, process: string]> = {
  'Accounting': ['Ledgrith', 'finance', 'Accounting'],
  'Asset register': ['Holmquorn', 'finance', 'Asset management'],
  'Backup service': ['Vaultrem', 'it', 'Operations IT'],
  'Board portal': ['Boardvessa', 'finance', 'Corporate office'],
  'Budget planning': ['Ledgrith', 'finance', 'Controlling'],
  'Calendar rooms': ['Roomvessa', 'it', 'Workplace'],
  'Code repository': ['Forgemirth', 'it', 'Development'],
  'Contract archive': ['Paperquorn', 'sales', 'Contracts'],
  'Data warehouse': ['Stackvell', 'it', 'Data platform'],
  'Device management': ['Fleetquorn', 'it', 'Workplace'],
  'Directory service': ['Gatelorne', 'it', 'Identity'],
  'Expense forms': [null, 'finance', 'Expenses'],
  'File transfer': ['Ferrovell', 'it', 'Operations IT'],
  'Firewall console': ['Gatelorne', 'it', 'Security'],
  'Invoice archive': ['Paperquorn', 'finance', 'Accounts payable'],
  'Mail gateway': ['Gatelorne', 'it', 'Security'],
  'Network monitor': ['Pulsavel', 'it', 'Operations IT'],
  'Password vault': ['Vaultrem', 'it', 'Security'],
  'Print service': ['Inkvarren', 'it', 'Workplace'],
  'Project planner': [null, 'operations', 'Project office'],
  'Wiki': ['Margivane', 'it', 'Knowledge'],
  'Payroll core': ['Payvorn', 'finance', 'Payroll'],
  'Legacy time tracking': ['Punchmere', 'hr', 'Time and attendance'],
  'Meetivar meeting analytics': ['Meetivar', 'sales', 'Sales enablement'],
  'Helpdesk Cloud': ['Deskvarro', 'service', 'Customer service'],
  'Canteen ordering': [null, 'operations', 'Facilities'],
  'Route planner': [null, 'operations', 'Logistics'],
  'Travel Desk': ['Farevonne', 'finance', 'Travel'],
  'HR Suite, Talent Match add-on': ['HR Suite', 'hr', 'Recruiting'],
  'Intranet search': [null, 'it', 'Knowledge'],
  'Document capture': [null, 'finance', 'Accounts payable'],
  'Field service app': ['Fieldquorn', 'service', 'Field service'],
  'Ticket routing model': [null, 'it', 'IT service desk'],
  'Visitor badges': ['Doorvessa', 'operations', 'Facilities'],
  'Credit limit module': [null, 'finance', 'Credit control'],
  'Support triage model': [null, 'service', 'Customer support'],
  'Sales email writer': ['Mailvorn', 'sales', 'Sales'],
  'Demand forecast': [null, 'operations', 'Supply planning'],
  'Fleet portal': ['Fleetvarro', 'operations', 'Fleet'],
  'Lab inventory': ['Benchvell', 'operations', 'Laboratory'],
  'Procurement chat': [null, 'operations', 'Procurement'],
  'Learning platform': ['Learnvessa', 'hr', 'Learning'],
};

/** Class of each red flag, and the AI uses people talk to; every other class follows from the state in the sample. */
const FLAG_CLASS: Record<string, RiskClass> = { 'Meetivar meeting analytics': 'prohibited', 'HR Suite, Talent Match add-on': 'high' };
const TALKS_TO_PEOPLE = ['Helpdesk Cloud', 'Procurement chat'];
const classOf = (name: string, state: AppState): RiskClass => {
  if (state === 'flag') return FLAG_CLASS[name];
  if (IN_COUNT.ai(state)) return TALKS_TO_PEOPLE.includes(name) ? 'transparency' : 'other';
  return state === 'ask' ? 'open' : state === 'unchecked' ? 'unassessed' : 'none';
};

/** Where the sample starts: AI uses already attested and in the register, and those waiting for an answer. */
const ATTESTED = ['Payroll core', 'Intranet search', 'Ticket routing model', 'Demand forecast'];
const REQUESTED = ['Helpdesk Cloud', 'Support triage model'];
/** AI uses that the inventory already named; all others were found by the screening. */
const DECLARED = ['Ticket routing model', 'Support triage model', 'Demand forecast'];

export type Origin = 'vendor' | 'inhouse';

export interface Row {
  /** the id the application has in the inventory export */
  id: string;
  name: string;
  state: AppState;
  /** bought from a vendor, or built by the company's own teams */
  origin: Origin;
  /** empty for in-house */
  vendor: string;
  area: Area;
  process: string;
  cls: RiskClass;
  ai: boolean;
  declared: boolean;
  attestation: Attestation;
  inRegister: boolean;
}

export const rowsOf = (apps: readonly SampleApp[]): Row[] => apps.map((a, i) => {
  const [vendor, area, process] = DIRECTORY[a.name];
  return {
    id: `APP-${String(i + 1).padStart(4, '0')}`,
    name: a.name,
    state: a.state,
    origin: vendor === null ? 'inhouse' : 'vendor',
    vendor: vendor ?? '',
    area,
    process,
    cls: classOf(a.name, a.state),
    ai: IN_COUNT.ai(a.state),
    declared: DECLARED.includes(a.name),
    attestation: ATTESTED.includes(a.name) ? 'attested' : REQUESTED.includes(a.name) ? 'requested' : 'open',
    inRegister: ATTESTED.includes(a.name),
  };
});

export const ROWS: readonly Row[] = rowsOf(SAMPLE_APPS);
export const DIRECTORY_NAMES = Object.keys(DIRECTORY);

export const CLASS_ORDER = Object.keys(CLASSES) as RiskClass[];
export const AREA_ORDER = Object.keys(AREAS) as Area[];

/** Every figure the dashboard shows, computed from the rows. */
/** Something is left to do: not an application without AI, and not one that is both attested and in the register. */
export const needsAction = (r: Row) => r.cls !== 'none' && !(r.attestation === 'attested' && r.inRegister);

export function figures(rows: readonly Row[]) {
  const n = (keep: (r: Row) => boolean) => rows.filter(keep).length;
  const uses = n((r) => r.ai);
  const registered = n((r) => r.ai && r.inRegister);
  return {
    screened: rows.length,
    assessed: n((r) => r.cls !== 'unassessed'),
    uses,
    undeclared: n((r) => r.ai && !r.declared),
    undeclaredInHouse: n((r) => r.ai && !r.declared && r.origin === 'inhouse'),
    prohibited: n((r) => r.cls === 'prohibited'),
    high: n((r) => r.cls === 'high'),
    attested: n((r) => r.ai && r.attestation === 'attested'),
    registered,
    share: uses ? Math.round((100 * registered) / uses) : 0,
    attention: n(needsAction),
  };
}

export type Filter = { by: 'cls'; value: RiskClass } | { by: 'area'; value: Area } | null;
export type Sort = 'risk' | 'name' | 'area' | 'attestation';

const risk = (r: Row) => CLASS_ORDER.indexOf(r.cls);
const BY: Record<Sort, (a: Row, b: Row) => number> = {
  risk: (a, b) => risk(a) - risk(b) || a.name.localeCompare(b.name, 'en'),
  name: (a, b) => a.name.localeCompare(b.name, 'en'),
  area: (a, b) => AREA_ORDER.indexOf(a.area) - AREA_ORDER.indexOf(b.area) || risk(a) - risk(b),
  attestation: (a, b) => ['open', 'requested', 'attested'].indexOf(a.attestation) - ['open', 'requested', 'attested'].indexOf(b.attestation) || risk(a) - risk(b),
};

/** A filter looks at the whole inventory; without one, `all` decides whether only the rows that need action are listed. */
export const worklist = (rows: readonly Row[], filter: Filter, all: boolean, sort: Sort, origin: Origin | '' = ''): Row[] =>
  rows
    .filter((r) => !origin || r.origin === origin)
    .filter((r) => (filter ? r[filter.by] === filter.value : all || needsAction(r)))
    .sort(BY[sort]);

export const useOf = (r: Row) => APPS[r.name];
