import { describe, expect, it } from 'vitest';
import { FRAMEWORKS, type FwId } from '../../data/frameworks';
import { LEGACY_ROW } from '../../data/crosswalkLegacy';
import {
  LEGACY_GROUP, buildCrosswalk, categoryLabel, cellSummary, cellText, crosswalkCsv, filterGroups, refsByInstrument, strengthOf, supportStrength,
  type GraphCell, type GraphInput,
} from '../crosswalkGraph';
import { FW_INSTRUMENTS } from '../graphMap';
import { REVIEWED } from '../graphCore';
import { controls, instruments, mappingsFor, obligationsFor } from '../graph';

const rev = { status: 'machine_draft' };
const inst = (id: string, shortName: string, bindingness: 'binding' | 'voluntary') => ({
  id, name: shortName, shortName, jurisdiction: 'X', bindingness, status: 'in_force', markets: [], officialUrl: '', lastVerified: '', review: rev,
});
const ob = (id: string, instrumentId: string, provisionRefs: string[], status = 'machine_draft') => ({
  id, instrumentId, kind: 'duty', title: id, summary: '', provisionRefs, roles: [], appliesWhen: null, effectiveFrom: '2026-01-01', tags: [], sourceUrl: '', review: { status },
});
const ctl = (id: string, category: string, name = id) => ({ id, name, description: `${name} description`, category });

const input: GraphInput = {
  controls: [ctl('c1', 'risk', 'Beta'), ctl('c2', 'risk', 'Alpha'), ctl('c3', 'governance'), ctl('c4', 'odd_new')],
  instruments: [inst('eu', 'EU', 'binding'), inst('us-a', 'USA', 'binding'), inst('us-b', 'USB', 'binding'), inst('nist', 'NIST', 'voluntary')],
  obligations: [
    ob('eu.1', 'eu', ['Art. 9']), ob('eu.2', 'eu', ['Art. 10', 'Art. 11', 'Art. 12']),
    ob('usa.1', 'us-a', ['S. 1']), ob('usb.1', 'us-b', ['S. 2'], 'human_reviewed'),
    ob('nist.1', 'nist', ['GOVERN 1']),
  ],
  controlMappings: [
    { controlId: 'c1', obligationId: 'eu.1', coverage: 'partial' },
    { controlId: 'c1', obligationId: 'eu.2', coverage: 'full' },
    { controlId: 'c1', obligationId: 'usa.1', coverage: 'partial' },
    { controlId: 'c1', obligationId: 'usb.1', coverage: 'partial' },
    { controlId: 'c1', obligationId: 'nist.1', coverage: 'full' },
    { controlId: 'c2', obligationId: 'eu.1', coverage: 'partial' },
    { controlId: 'c3', obligationId: 'nist.1', coverage: 'full' },
    { controlId: 'c3', obligationId: 'missing.1', coverage: 'full' },
  ],
};
const ids = ['eu', 'us', 'nist', 'owasp'] as FwId[];
const fwInstruments = { eu: ['eu'], us: ['us-a', 'us-b'], nist: ['nist'], owasp: [] } as unknown as Record<FwId, readonly string[]>;
const model = buildCrosswalk(input, { fwIds: ids, fwInstruments, legacyByControl: { c1: { labs: ['rag'], owasp: ['ASI10', 1] } }, legacyRow: { ...LEGACY_ROW, cells: { ...LEGACY_ROW.cells } } });
const row = (id: string) => model.rows.find((r) => r.id === id)!;

describe('strength rubric', () => {
  it('scores one support', () => {
    expect(supportStrength({ bindingness: 'binding', coverage: 'full' })).toBe(3);
    expect(supportStrength({ bindingness: 'binding', coverage: 'partial' })).toBe(2);
    expect(supportStrength({ bindingness: 'voluntary', coverage: 'full' })).toBe(1);
    expect(supportStrength({ bindingness: 'voluntary', coverage: 'partial' })).toBe(1);
  });
  it('takes the maximum, and 0 for none', () => {
    expect(strengthOf([])).toBe(0);
    expect(strengthOf([{ bindingness: 'voluntary', coverage: 'full' }, { bindingness: 'binding', coverage: 'partial' }])).toBe(2);
  });
});

describe('buildCrosswalk', () => {
  it('aggregates mappings into framework cells', () => {
    const c = row('c1').cells;
    expect(c.eu).toMatchObject({ kind: 'graph', strength: 3 });
    expect((c.eu as GraphCell).supports.map((s) => s.obligationId)).toEqual(['eu.2', 'eu.1']);
    expect(c.us).toMatchObject({ kind: 'graph', strength: 2 });
    expect((c.us as GraphCell).supports).toHaveLength(2);
    expect(c.nist).toMatchObject({ kind: 'graph', strength: 1 });
  });
  it('keeps references from provisionRefs and the supporting fields', () => {
    const s = (row('c1').cells.eu as GraphCell).supports[0];
    expect(s).toMatchObject({ obligationId: 'eu.2', instrumentShortName: 'EU', provisionRefs: ['Art. 10', 'Art. 11', 'Art. 12'], coverage: 'full' });
  });
  it('leaves unmapped graph frameworks empty and skips unknown obligations', () => {
    expect(row('c2').cells.us).toBeNull();
    expect(row('c3').cells.eu).toBeNull();
    expect((row('c3').cells.nist as GraphCell).supports).toHaveLength(1);
  });
  it('fills frameworks outside the graph from legacy data only', () => {
    expect(row('c1').cells.owasp).toEqual({ kind: 'site', ref: 'ASI10', strength: 1 });
    expect(row('c2').cells.owasp).toBeNull();
    expect(row('c1').labs).toEqual(['rag']);
  });
  it('groups by category in a fixed order, with unknown categories after and legacy last', () => {
    expect(model.groups.map((g) => g.category)).toEqual(['governance', 'risk', 'odd_new', LEGACY_GROUP]);
    expect(model.groups[1].rows.map((r) => r.name)).toEqual(['Alpha', 'Beta']);
    expect(categoryLabel('odd_new')).toBe('Odd new');
  });
  it('adds the legacy row with site cells only', () => {
    const l = row('privilege');
    expect(l.legacy).toBe(true);
    expect(l.cells.nist).toEqual({ kind: 'site', ref: 'MAP 3.5', strength: 1 });
    expect(l.cells.eu).toBeNull();
  });
  it('reports the review status of the supporting obligations', () => {
    expect(row('c1').reviewStatus).toBe('machine_draft');
    expect(row('c4').reviewStatus).toBe('machine_draft');
  });
});

describe('cell text', () => {
  it('summarises refs and prefixes instruments when a framework has several', () => {
    expect(cellSummary(row('c1').cells.eu)).toBe('Art. 10, Art. 11 +2');
    expect(cellSummary(row('c1').cells.us)).toBe('USA: S. 1; USB: S. 2');
    expect(cellSummary(row('c1').cells.owasp)).toBe('ASI10');
    expect(cellSummary(null)).toBe('');
  });
  it('describes cells in plain text', () => {
    expect(cellText(null)).toBe('No mapping');
    expect(cellText(row('c1').cells.owasp)).toBe('ASI10 (site-checked)');
    expect(cellText(row('c1').cells.nist)).toBe('NIST: GOVERN 1 (strength 1)');
  });
  it('groups refs by instrument and removes duplicates', () => {
    const cell = row('c1').cells.eu as GraphCell;
    expect(refsByInstrument({ ...cell, supports: [...cell.supports, ...cell.supports] })[0].refs).toEqual(['Art. 10', 'Art. 11', 'Art. 12', 'Art. 9']);
  });
  it('says so when an obligation has no clause reference', () => {
    const cell: GraphCell = { kind: 'graph', strength: 3, supports: [{ obligationId: 'x', instrumentId: 'eu', instrumentShortName: 'EU', bindingness: 'binding', provisionRefs: [], coverage: 'full' }] };
    expect(cellSummary(cell)).toBe('see obligation');
  });
});

describe('filter and CSV', () => {
  it('filters by text and by category', () => {
    expect(filterGroups(model.groups, 'alpha').flatMap((g) => g.rows.map((r) => r.id))).toEqual(['c2']);
    expect(filterGroups(model.groups, '', 'governance').map((g) => g.category)).toEqual(['governance']);
    expect(filterGroups(model.groups, 'zzz')).toEqual([]);
  });
  it('writes a CSV with a BOM, a header row and escaped cells', () => {
    const csv = crosswalkCsv(filterGroups(model.groups, 'beta'), [{ id: 'eu' as FwId, short: 'EU' }, { id: 'owasp' as FwId, short: 'OWASP' }]);
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    const lines = csv.slice(1).trimEnd().split('\r\n');
    expect(lines[0]).toBe('Group,Control,Review status,EU,OWASP');
    expect(lines[1]).toContain('Risk and impact,Beta,machine_draft,"EU: Art. 10, Art. 11, Art. 12, Art. 9 (strength 3)",ASI10 (site-checked)');
  });
});

describe('the real bundle', () => {
  const cs = controls();
  const ins = instruments();
  const real = buildCrosswalk(
    { controls: cs, controlMappings: cs.flatMap((c) => mappingsFor(c.id)), obligations: ins.flatMap((i) => obligationsFor(i.id)), instruments: ins },
    { fwIds: FRAMEWORKS.map((f) => f.id), fwInstruments: FW_INSTRUMENTS },
  );
  it('has one row per graph control plus the legacy row', () => {
    expect(real.rows).toHaveLength(cs.length + 1);
    expect(real.rows.filter((r) => r.legacy)).toHaveLength(1);
  });
  it('never shows graph cells for frameworks that are not in the graph', () => {
    for (const r of real.rows) for (const f of ['owasp', 'sg', 'uk'] as const) expect(r.cells[f]?.kind ?? 'site').toBe('site');
  });
  it('has strengths from 1 to 3 and clause refs only from the graph', () => {
    const graphCells = real.rows.flatMap((r) => Object.values(r.cells)).filter((c): c is GraphCell => c?.kind === 'graph');
    expect(graphCells.length).toBeGreaterThan(50);
    const allRefs = new Set(ins.flatMap((i) => obligationsFor(i.id)).flatMap((o) => o.provisionRefs));
    for (const c of graphCells) {
      expect([1, 2, 3]).toContain(c.strength);
      for (const s of c.supports) for (const ref of s.provisionRefs) expect(allRefs.has(ref)).toBe(true);
    }
  });
  it('treats all graph rows as drafts today', () => {
    for (const r of real.rows.filter((x) => !x.legacy)) expect(REVIEWED.includes(r.reviewStatus)).toBe(false);
  });
});
