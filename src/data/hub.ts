/** Where the hub's four labels sit (pure data; their words come from the copy files, see content/pages hub()). */
import type { FlowEntry } from './flow';
import { FLOW } from './flow';

export interface HubLabel {
  page: FlowEntry['page'];
  /** cell of the voxel map the label anchors to; the order here is the order of ANCHOR_CELLS in logo-hub/layout */
  anchor: { row: number; col: number };
  /** which side of the cluster the label sits on */
  side: 'left' | 'right';
  /** upper or lower slot on that side */
  slot: 'upper' | 'lower';
}

const at = (page: FlowEntry['page']) => ({ page, anchor: FLOW.find((e) => e.page === page)!.anchor });

/** The scan takes the block at the core of the T, the main place; de-scoping takes the block at the open corner. */
export const HUB_LABELS: readonly HubLabel[] = [
  { ...at('/shadow-ai'), side: 'left', slot: 'upper' },
  { ...at('/deal-unblocker'), side: 'right', slot: 'upper' },
  { ...at('/crash-test'), side: 'left', slot: 'lower' },
  { ...at('/de-scoping-sprint'), side: 'right', slot: 'lower' },
];
