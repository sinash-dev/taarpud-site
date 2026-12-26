/**
 * The dashboard's ground: every application one block, standing in groups (by class or business area) on the site's
 * isometric grid. Pure. The groups stand in rows on the screen; the view is turned, so each group is laid out along the
 * turned axes. The labels are placed from the same numbers, as shares of the picture.
 */
import { type Block, type Box, type Frame, FRAME_DEG, lookOf } from '../scene/scene';
import type { Row } from './data';

export interface Group { value: string; members: readonly Row[] }
const YAW = 24 * FRAME_DEG;
const PITCH = 40 * FRAME_DEG;
const [SIN, COS, TILT] = [Math.sin(YAW), Math.cos(YAW), Math.sin(PITCH)];
/** block widths: one group's slot, how far a row of groups reaches above and below its middle, and its label under it */
const SLOT = 7;
const ABOVE = 2.7;
const BELOW = 2.1;
const LABEL = 2.3;
const STEP = 1.2;

export interface Ground {
  frame: Frame;
  box: Box;
  /** where each group's button lies, in per cent of the picture */
  slots: { value: string; left: number; top: number; width: number; height: number }[];
  /** the share of a slot's height its blocks take; the label starts under it */
  above: number;
}

/** the middle of the slot of group n: u across the screen, v down it */
export function ground(rows: readonly Row[], groups: readonly Group[], perRow: number, chosen: string | null): Ground {
  // two or three in a row is a phone: the picture is small there, so a label takes more of it, in block widths
  const label = perRow > 3 ? LABEL : perRow === 3 ? 4.6 : 4;
  const lines = Math.ceil(groups.length / perRow);
  const rowHeight = ABOVE + BELOW + label;
  const box: Box = { left: (-perRow * SLOT) / 2, right: (perRow * SLOT) / 2, top: -ABOVE, bottom: lines * rowHeight - ABOVE };
  const blocks: Block[] = [];
  const at = new Map(rows.map((r, i) => [r.id, i]));
  const slots = groups.map((g, n) => {
    const u = ((n % perRow) - (perRow - 1) / 2) * SLOT;
    const v = (Math.floor(n / perRow) * rowHeight) / TILT;
    const cols = Math.max(1, Math.ceil(Math.sqrt(g.members.length)));
    const deep = Math.ceil(g.members.length / cols);
    const picked = chosen === g.value;
    g.members.forEach((r, k) => {
      const x = ((k % cols) - (cols - 1) / 2) * STEP;
      const z = (Math.floor(k / cols) - (deep - 1) / 2) * STEP;
      const look = lookOf(r.state);
      const dim = chosen !== null && !picked;
      blocks[at.get(r.id)!] = {
        ...look, w: 0.9, y: picked ? 0.9 : 0,
        x: x + u * COS + v * SIN, z: z - u * SIN + v * COS,
        fill: look.fill * (dim ? 0.22 : 1), edge: look.edge * (dim ? 0.3 : 1),
      };
    });
    return {
      value: g.value,
      left: (100 * (u - SLOT / 2 - box.left)) / (box.right - box.left),
      top: (100 * (v * TILT - ABOVE - box.top)) / (box.bottom - box.top),
      width: (100 * SLOT) / (box.right - box.left),
      height: (100 * rowHeight) / (box.bottom - box.top),
    };
  });
  return { frame: { view: { yaw: YAW, pitch: PITCH }, blocks }, box, slots, above: (100 * (ABOVE + BELOW)) / rowHeight };
}
