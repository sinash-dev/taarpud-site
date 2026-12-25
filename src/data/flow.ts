/** The product pages and the block of the mark each one belongs to. */

export interface FlowEntry {
  /** route without the language prefix */
  page: '/shadow-ai' | '/de-scoping-sprint' | '/deal-unblocker' | '/crash-test';
  /** cell of the 11x11 voxel map (see components/logo-hub/layout.ts) */
  anchor: { row: number; col: number };
}

export const FLOW: readonly FlowEntry[] = [
  { page: '/shadow-ai', anchor: { row: 3, col: 3 } },
  { page: '/de-scoping-sprint', anchor: { row: 6, col: 10 } },
  { page: '/deal-unblocker', anchor: { row: 0, col: 10 } },
  { page: '/crash-test', anchor: { row: 10, col: 0 } },
];
