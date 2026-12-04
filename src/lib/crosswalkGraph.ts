/**
 * Pure model for the controls crosswalk: rows are Obligation Graph controls, columns are the
 * site's frameworks. No JSON import, so it is easy to test with a small bundle.
 *
 * Strength per (control, instrument):
 *   3 = at least one full mapping to a binding obligation
 *   2 = only partial mappings to binding obligations
 *   1 = mappings only to voluntary instruments
 *   0 = none
 * A framework cell takes the maximum over the framework's instruments.
 */
import type { FwId } from '../data/frameworks';
import { LEGACY_BY_CONTROL, LEGACY_FWS, LEGACY_ROW, type LegacyCell, type LegacyEntry, type LegacyRow } from '../data/crosswalkLegacy';
import { REVIEWED } from './graphCore';
import type { GraphControl, GraphInstrument, GraphMapping, GraphObligation } from './graphCore';

export type Strength = 0 | 1 | 2 | 3;

export const STRENGTH_LABEL: readonly string[] = [
  'No mapping',
  'Mapped only to voluntary guidance',
  'Only partial mappings to binding rules',
  'At least one full mapping to a binding rule',
];

export const LEGACY_GROUP = 'Not yet in the Obligation Graph';
export const SITE_MARK = 'site';

export interface Support {
  obligationId: string;
  instrumentId: string;
  instrumentShortName: string;
  bindingness: 'binding' | 'voluntary';
  provisionRefs: string[];
  coverage: 'full' | 'partial';
}

export interface GraphCell { kind: 'graph'; strength: Strength; supports: Support[] }
export interface SiteCell { kind: 'site'; ref: string; strength: Strength }
export type XCell = GraphCell | SiteCell | null;

export interface XRow {
  id: string;
  name: string;
  description: string;
  /** graph category id, or LEGACY_GROUP for the row that has no graph control */
  category: string;
  legacy: boolean;
  labs: string[];
  reviewStatus: string;
  cells: Record<FwId, XCell>;
}

export interface XGroup { category: string; label: string; rows: XRow[] }

export interface GraphInput {
  controls: readonly GraphControl[];
  controlMappings: readonly GraphMapping[];
  obligations: readonly GraphObligation[];
  instruments: readonly GraphInstrument[];
}

export interface BuildOptions {
  fwIds: readonly FwId[];
  fwInstruments: Record<FwId, readonly string[]>;
  legacyByControl?: Record<string, LegacyEntry>;
  legacyRow?: LegacyRow;
}

const CATEGORY_ORDER = [
  'governance', 'risk', 'data', 'documentation', 'transparency', 'human_oversight', 'robustness_security',
  'monitoring', 'incident', 'rights', 'third_party', 'registration', 'literacy',
];
const CATEGORY_LABEL: Record<string, string> = {
  governance: 'Governance',
  risk: 'Risk and impact',
  data: 'Data',
  documentation: 'Documentation',
  transparency: 'Transparency',
  human_oversight: 'Human oversight',
  robustness_security: 'Robustness and security',
  monitoring: 'Monitoring and logging',
  incident: 'Incidents',
  rights: 'Rights of affected people',
  third_party: 'Third parties and supply chain',
  registration: 'Registration',
  literacy: 'AI literacy',
};

export function categoryLabel(category: string): string {
  if (category === LEGACY_GROUP) return LEGACY_GROUP;
  if (CATEGORY_LABEL[category]) return CATEGORY_LABEL[category];
  const s = category.replace(/_/g, ' ');
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Strength of one mapping to one obligation. */
export function supportStrength(s: Pick<Support, 'bindingness' | 'coverage'>): Strength {
  if (s.bindingness === 'voluntary') return 1;
  return s.coverage === 'full' ? 3 : 2;
}

/** Strength for a set of supports (the maximum). */
export function strengthOf(supports: readonly Pick<Support, 'bindingness' | 'coverage'>[]): Strength {
  let best: Strength = 0;
  for (const s of supports) { const v = supportStrength(s); if (v > best) best = v; }
  return best;
}

const cmp = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

function worstStatus(statuses: string[]): string {
  return statuses.find((s) => !REVIEWED.includes(s)) ?? statuses[0] ?? 'machine_draft';
}

export function buildCrosswalk(input: GraphInput, opts: BuildOptions): { groups: XGroup[]; rows: XRow[] } {
  const legacyByControl = opts.legacyByControl ?? LEGACY_BY_CONTROL;
  const legacyRow = opts.legacyRow ?? LEGACY_ROW;
  const obl = new Map(input.obligations.map((o) => [o.id, o]));
  const inst = new Map(input.instruments.map((i) => [i.id, i]));
  const fwOf = new Map<string, FwId>();
  for (const f of opts.fwIds) for (const id of opts.fwInstruments[f] ?? []) fwOf.set(id, f);
  const inGraph = (f: FwId) => (opts.fwInstruments[f] ?? []).length > 0;
  const byControl = new Map<string, GraphMapping[]>();
  for (const m of input.controlMappings) {
    const l = byControl.get(m.controlId);
    if (l) l.push(m); else byControl.set(m.controlId, [m]);
  }

  const emptyCells = (): Record<FwId, XCell> => Object.fromEntries(opts.fwIds.map((f) => [f, null])) as Record<FwId, XCell>;

  const rows: XRow[] = input.controls.map((c) => {
    const cells = emptyCells();
    const supports = new Map<FwId, Support[]>();
    const statuses: string[] = [];
    for (const m of byControl.get(c.id) ?? []) {
      const o = obl.get(m.obligationId);
      const i = o ? inst.get(o.instrumentId) : undefined;
      const f = o ? fwOf.get(o.instrumentId) : undefined;
      if (!o || !i || !f) continue;
      statuses.push(o.review.status);
      const s: Support = {
        obligationId: o.id,
        instrumentId: i.id,
        instrumentShortName: i.shortName,
        bindingness: i.bindingness,
        provisionRefs: [...o.provisionRefs],
        coverage: m.coverage,
      };
      const l = supports.get(f);
      if (l) l.push(s); else supports.set(f, [s]);
    }
    const legacy = legacyByControl[c.id];
    for (const f of opts.fwIds) {
      if (inGraph(f)) {
        const l = supports.get(f);
        if (l && l.length) {
          l.sort((a, b) => supportStrength(b) - supportStrength(a) || cmp(a.instrumentShortName, b.instrumentShortName) || cmp(a.obligationId, b.obligationId));
          cells[f] = { kind: 'graph', strength: strengthOf(l), supports: l };
        }
      } else if ((LEGACY_FWS as readonly string[]).includes(f)) {
        const x: LegacyCell | undefined = legacy?.[f as 'owasp' | 'sg' | 'uk'];
        if (x) cells[f] = { kind: 'site', ref: x[0], strength: x[1] };
      }
    }
    return {
      id: c.id,
      name: c.name,
      description: c.description,
      category: c.category,
      legacy: false,
      labs: [...(legacy?.labs ?? [])],
      reviewStatus: worstStatus(statuses),
      cells,
    };
  });

  const order = (c: string) => { const i = CATEGORY_ORDER.indexOf(c); return i < 0 ? CATEGORY_ORDER.length : i; };
  const cats = [...new Set(rows.map((r) => r.category))].sort((a, b) => order(a) - order(b) || cmp(a, b));
  const groups: XGroup[] = cats.map((category) => ({
    category,
    label: categoryLabel(category),
    rows: rows.filter((r) => r.category === category).sort((a, b) => cmp(a.name, b.name)),
  }));

  const lc = emptyCells();
  for (const f of opts.fwIds) { const x = legacyRow.cells[f]; if (x) lc[f] = { kind: 'site', ref: x[0], strength: x[1] }; }
  const legacy: XRow = {
    id: legacyRow.id,
    name: legacyRow.name,
    description: legacyRow.description,
    category: LEGACY_GROUP,
    legacy: true,
    labs: [...legacyRow.labs],
    reviewStatus: 'site_checked',
    cells: lc,
  };
  groups.push({ category: LEGACY_GROUP, label: LEGACY_GROUP, rows: [legacy] });
  return { groups, rows: groups.flatMap((g) => g.rows) };
}

/** Case-insensitive filter on name and description; optional category. */
export function filterGroups(groups: readonly XGroup[], query: string, category = ''): XGroup[] {
  const q = query.trim().toLowerCase();
  return groups
    .filter((g) => !category || g.category === category)
    .map((g) => ({ ...g, rows: g.rows.filter((r) => !q || `${r.name} ${r.description}`.toLowerCase().includes(q)) }))
    .filter((g) => g.rows.length > 0);
}

export interface InstrumentRefs { shortName: string; refs: string[]; strength: Strength }

/** Supports of a graph cell grouped by instrument, strongest first, with refs de-duplicated. */
export function refsByInstrument(cell: GraphCell): InstrumentRefs[] {
  const m = new Map<string, InstrumentRefs>();
  for (const s of cell.supports) {
    let g = m.get(s.instrumentId);
    if (!g) { g = { shortName: s.instrumentShortName, refs: [], strength: 0 }; m.set(s.instrumentId, g); }
    for (const r of s.provisionRefs) if (!g.refs.includes(r)) g.refs.push(r);
    const v = supportStrength(s);
    if (v > g.strength) g.strength = v;
  }
  return [...m.values()].sort((a, b) => b.strength - a.strength || cmp(a.shortName, b.shortName));
}

/** Short text for a table cell. Clause references come only from the graph's provisionRefs. */
export function cellSummary(cell: XCell): string {
  if (!cell) return '';
  if (cell.kind === 'site') return cell.ref;
  const groups = refsByInstrument(cell);
  const multi = groups.length > 1;
  const part = (g: InstrumentRefs) => {
    const shown = g.refs.slice(0, 2).join(', ');
    const more = g.refs.length > 2 ? ` +${g.refs.length - 2}` : '';
    const text = shown ? shown + more : 'see obligation';
    return multi ? `${g.shortName}: ${text}` : text;
  };
  const head = groups.slice(0, 2).map(part).join('; ');
  return groups.length > 2 ? `${head}; +${groups.length - 2} more` : head;
}

/** Plain-text description of a cell for screen readers and CSV. */
export function cellText(cell: XCell): string {
  if (!cell) return 'No mapping';
  if (cell.kind === 'site') return `${cell.ref} (site-checked)`;
  const body = refsByInstrument(cell).map((g) => `${g.shortName}: ${g.refs.length ? g.refs.join(', ') : 'see obligation'}`).join('; ');
  return `${body} (strength ${cell.strength})`;
}

const q = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);

/** CSV with a byte-order mark so spreadsheets read the dashes and en dashes correctly. */
export function crosswalkCsv(groups: readonly XGroup[], fws: readonly { id: FwId; short: string }[]): string {
  const rows: string[][] = [['Group', 'Control', 'Review status', ...fws.map((f) => f.short)]];
  for (const g of groups) {
    for (const r of g.rows) rows.push([g.label, r.name, r.legacy ? 'Site-checked' : r.reviewStatus, ...fws.map((f) => (r.cells[f.id] ? cellText(r.cells[f.id]) : '—'))]);
  }
  return String.fromCharCode(0xfeff) + rows.map((r) => r.map(q).join(',')).join('\r\n') + '\r\n';
}
