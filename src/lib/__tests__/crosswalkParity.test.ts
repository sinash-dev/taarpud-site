import { describe, expect, it } from 'vitest';
import fixture from './fixtures/crosswalk-v1.json';
import { LEGACY_BY_CONTROL, LEGACY_ROW } from '../../data/crosswalkLegacy';
import { controls } from '../graph';

interface Old { id: string; name: string; graphId: string | null; cells: Record<string, [string, number] | null> }
const OLD = fixture as unknown as Old[];
const graphIds = new Set(controls().map((c) => c.id));

describe('crosswalk parity with the hand-made table', () => {
  it('has all 20 old controls in the fixture', () => {
    expect(OLD).toHaveLength(20);
    expect(new Set(OLD.map((o) => o.id)).size).toBe(20);
  });

  it('represents every old control by a graph control in the bundle, or by the legacy row', () => {
    for (const o of OLD) {
      if (o.id === 'privilege') {
        expect(o.graphId).toBeNull();
        expect(LEGACY_ROW.id).toBe('privilege');
      } else {
        expect(o.graphId, o.id).not.toBeNull();
        expect(graphIds.has(o.graphId as string), `${o.id} -> ${o.graphId}`).toBe(true);
      }
    }
  });

  it('maps each old control to its own graph control', () => {
    const ids = OLD.filter((o) => o.graphId).map((o) => o.graphId);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('keeps every non-null owasp, sg and uk cell unchanged', () => {
    for (const o of OLD.filter((x) => x.graphId)) {
      const kept = LEGACY_BY_CONTROL[o.graphId as string];
      expect(kept, o.id).toBeDefined();
      for (const f of ['owasp', 'sg', 'uk'] as const) {
        const old = o.cells[f];
        if (old) expect(kept[f], `${o.id}.${f}`).toEqual(old);
        else expect(kept[f], `${o.id}.${f}`).toBeUndefined();
      }
    }
  });

  it('keeps the whole privilege row unchanged', () => {
    const old = OLD.find((o) => o.id === 'privilege')!;
    expect(LEGACY_ROW.cells).toEqual(old.cells);
    expect(LEGACY_ROW.name).toBe(old.name);
  });

  it('keeps nothing in the legacy table for graph controls that were never in the old table', () => {
    const mapped = new Set(OLD.map((o) => o.graphId));
    for (const id of Object.keys(LEGACY_BY_CONTROL)) expect(mapped.has(id), id).toBe(true);
  });
});
