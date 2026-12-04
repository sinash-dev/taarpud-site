/**
 * Voxel map of the Taarpud mark for the home hub. Pure data and helpers: no three import, safe in the main bundle.
 * Grid is 11x11 (row r, col c), row 0 at the back. F = frame cube (height 1), T = the solid core (height 2.2),
 * "." = empty. The bottom-right corner (row 10, col 10) is open and faces the camera.
 */
export const MAP: readonly string[] = [
  'FFFFFFFFFFF', // 0
  'F.........F', // 1
  'F.........F', // 2
  'F..TTTTT..F', // 3
  'F....T....F', // 4
  'F....T....F', // 5
  'F....T....F', // 6
  'F....T.....', // 7
  'F..........', // 8
  'F..........', // 9
  'FFFFFFF....', // 10
];

export const GRID = 11;
/** cell pitch; the cube footprint is smaller, leaving a gap */
export const CELL = 1;
export const FOOT = 0.86;
export const H_FRAME = 1;
export const H_T = 1.6;

export type CubeKind = 'frame' | 'core';
export interface Cube {
  row: number;
  col: number;
  kind: CubeKind;
  height: number;
  /** world x / z of the cube centre, the cluster centred on the origin: +x is increasing col, +z increasing row */
  x: number;
  z: number;
}

export function buildCubes(map: readonly string[] = MAP): Cube[] {
  const out: Cube[] = [];
  const mid = (GRID - 1) / 2;
  map.forEach((line, row) => {
    [...line].forEach((ch, col) => {
      if (ch !== 'F' && ch !== 'T') return;
      out.push({
        row, col,
        kind: ch === 'T' ? 'core' : 'frame',
        height: ch === 'T' ? H_T : H_FRAME,
        x: (col - mid) * CELL,
        z: (row - mid) * CELL,
      });
    });
  });
  return out;
}

export const CUBES: readonly Cube[] = buildCubes();

export const cubeAt = (row: number, col: number) => CUBES.find((c) => c.row === row && c.col === col);

/** The four label anchors, in the same order as HUB_LABELS. The sprint anchor is the centre of the T's crossbar. */
export const ANCHOR_CELLS: readonly { row: number; col: number }[] = [
  { row: 3, col: 3 }, // DE-SCOPING SPRINT: left end of the T crossbar (top layer)
  { row: 0, col: 10 }, // DEAL UNBLOCKER
  { row: 10, col: 0 }, // CRASH TEST
  { row: 6, col: 10 }, // SHADOW AI: end of the frame at the open corner
];

/** Index into ANCHOR_CELLS for a cube, or -1. */
export const anchorIndex = (c: Cube) => ANCHOR_CELLS.findIndex((a) => a.row === c.row && a.col === c.col);

/** Assembly delay in [0, 1) of the assembly time: frame cubes by distance from the centre, the T last. */
export function assemblyDelay(c: Cube): number {
  const mid = (GRID - 1) / 2;
  const d = Math.hypot(c.row - mid, c.col - mid) / Math.hypot(mid, mid); // 0..1
  if (c.kind === 'frame') return 0.32 * d;
  return 0.42 + 0.08 * (c.col - 3 + c.row - 3) / 8; // the T lands last, top of the stem last
}
