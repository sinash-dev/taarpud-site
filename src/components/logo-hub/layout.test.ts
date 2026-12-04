import { describe, expect, it } from 'vitest';
import { HUB_LABELS } from '../../data/hub';
import { ANCHOR_CELLS, CUBES, GRID, H_FRAME, H_T, MAP, anchorIndex, assemblyDelay, cubeAt } from './layout';

describe('logo hub voxel layout', () => {
  it('has 42 cubes: 33 frame at height 1 and 9 T at height 1.6', () => {
    expect(CUBES).toHaveLength(42);
    const frame = CUBES.filter((c) => c.kind === 'frame');
    const core = CUBES.filter((c) => c.kind === 'core');
    expect(frame).toHaveLength(33);
    expect(core).toHaveLength(9);
    expect(frame.every((c) => c.height === H_FRAME && c.height === 1)).toBe(true);
    expect(core.every((c) => c.height === H_T && c.height === 1.6)).toBe(true);
  });

  it('is an 11x11 map with the open corner empty', () => {
    expect(MAP).toHaveLength(GRID);
    expect(MAP.every((r) => r.length === GRID)).toBe(true);
    for (let r = 7; r <= 10; r++) for (let c = 7; c <= 10; c++) expect(cubeAt(r, c)).toBeUndefined();
    expect(cubeAt(7, 10)).toBeUndefined();
    expect(cubeAt(10, 7)).toBeUndefined();
    expect(cubeAt(10, 10)).toBeUndefined();
    // the frame ends at the open corner
    expect(cubeAt(6, 10)?.kind).toBe('frame');
    expect(cubeAt(10, 6)?.kind).toBe('frame');
  });

  it('has the T crossbar on row 3 and the stem down col 5', () => {
    for (const c of [3, 4, 5, 6, 7]) expect(cubeAt(3, c)?.kind).toBe('core');
    for (const r of [4, 5, 6, 7]) expect(cubeAt(r, 5)?.kind).toBe('core');
  });

  it('has the 4 anchor cubes, matching the hub labels', () => {
    expect(ANCHOR_CELLS).toHaveLength(4);
    for (const a of ANCHOR_CELLS) expect(cubeAt(a.row, a.col)).toBeDefined();
    expect(cubeAt(3, 3)?.height).toBe(1.6);
    expect(cubeAt(0, 10)?.height).toBe(1);
    expect(cubeAt(10, 0)?.height).toBe(1);
    expect(cubeAt(6, 10)?.height).toBe(1);
    expect(HUB_LABELS.map((l) => l.anchor)).toEqual(ANCHOR_CELLS);
    expect(CUBES.filter((c) => anchorIndex(c) >= 0)).toHaveLength(4);
  });

  it('lands the T last in the assembly', () => {
    const lastFrame = Math.max(...CUBES.filter((c) => c.kind === 'frame').map(assemblyDelay));
    const firstCore = Math.min(...CUBES.filter((c) => c.kind === 'core').map(assemblyDelay));
    expect(firstCore).toBeGreaterThan(lastFrame);
    expect(Math.max(...CUBES.map(assemblyDelay))).toBeLessThan(0.55);
  });
});
