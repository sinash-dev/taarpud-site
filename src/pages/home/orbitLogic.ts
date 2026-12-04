/** Pure geometry for the flat home map. (Label placement for the 3D scene lives in src/three/labelLogic.ts, so the 3D chunk does not import the page chunk.) */

/** The flat map's drawing: a 4:3 frame with four tilted rings round a core. */
export const FLAT = { W: 960, H: 720, CX: 480, CY: 346, RX: [150, 232, 314, 396] as const, TILT: 0.7, DOT: 30 } as const;

/** Starting angle per ring. The inner ring is turned so no dot sits right under the core and its label. */
const RING_OFFSET = [Math.PI / 2 + Math.PI / 8, Math.PI / 2 + 0.7, Math.PI / 2 + 1.4, Math.PI / 2 + 2.1];

export interface FlatPoint { id: string; ring: number; x: number; y: number; angle: number }

/** Places each example on its ring, evenly spaced. Still: no time. */
export function flatLayout(nodes: readonly { id: string; ring: number }[]): FlatPoint[] {
  const byRing = [0, 1, 2, 3].map((r) => nodes.filter((n) => n.ring === r));
  return nodes.map((n) => {
    const peers = byRing[n.ring] ?? [];
    const k = peers.findIndex((p) => p.id === n.id);
    const angle = (k / Math.max(1, peers.length)) * Math.PI * 2 + (RING_OFFSET[n.ring] ?? 0);
    const rx = FLAT.RX[n.ring] ?? FLAT.RX[3];
    return { id: n.id, ring: n.ring, angle, x: FLAT.CX + Math.cos(angle) * rx, y: FLAT.CY + Math.sin(angle) * rx * FLAT.TILT };
  });
}

/** Keeps a centred label of width `w` inside the drawing: the x to draw it at. */
export const clampLabelX = (x: number, w: number, W: number = FLAT.W, inset = 8) => Math.min(W - inset - w / 2, Math.max(inset + w / 2, x));
