/** The "Next" chain between the sales pages and the voxel anchor cell each page lights up in the nav mark. Pure data. */
export interface FlowEntry {
  key: 'sprint' | 'deal' | 'crash' | 'shadow';
  /** site path without trailing slash, passed through url() by components */
  path: string;
  title: string;
  /** the cell of the voxel map this page anchors to (same cells as the hub labels) */
  anchor: { row: number; col: number };
}

/** In chain order: Sprint -> Deal Unblocker -> Crash Test -> Shadow AI -> Sprint. */
export const FLOW: readonly FlowEntry[] = [
  { key: 'sprint', path: '/de-scoping-sprint', title: 'De-Scoping Sprint', anchor: { row: 3, col: 3 } },
  { key: 'deal', path: '/deal-unblocker', title: 'Deal Unblocker', anchor: { row: 0, col: 10 } },
  { key: 'crash', path: '/crash-test', title: 'Crash Test', anchor: { row: 10, col: 0 } },
  { key: 'shadow', path: '/shadow-ai', title: 'Shadow AI', anchor: { row: 6, col: 10 } },
];

export const entryOf = (path: string): FlowEntry | undefined => FLOW.find((f) => f.path === path);

/** The page after `path` in the chain. Legal, 404 and anything else go to the Sprint. */
export function nextOf(path: string): FlowEntry {
  const i = FLOW.findIndex((f) => f.path === path);
  return i < 0 ? FLOW[0] : FLOW[(i + 1) % FLOW.length];
}
