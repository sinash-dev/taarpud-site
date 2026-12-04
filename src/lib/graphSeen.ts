/**
 * "Changed since your last visit" for the Obligation Graph data.
 * The last-seen graph version sits in localStorage under one key. No cookies.
 * Every storage access is wrapped, so private windows and blocked storage just show no badge.
 */
export const SEEN_KEY = 'are-graph-seen';
export const SEEN_EVENT = 'are-graph-seen-change';

export interface SeenStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function defaultStore(): SeenStore | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

export function readSeen(store: SeenStore | null = defaultStore()): string | null {
  try {
    return store?.getItem(SEEN_KEY) ?? null;
  } catch {
    return null;
  }
}

export function markSeen(version: string, store: SeenStore | null = defaultStore()): void {
  try {
    store?.setItem(SEEN_KEY, version);
  } catch {
    /* storage unavailable: nothing to remember */
  }
}

/**
 * First visit (nothing stored): remember the current version and report no change.
 * Later visit: report a change only when the stored version differs. Does not mark it seen.
 */
export function changedSinceLastVisit(current: string, store: SeenStore | null = defaultStore()): boolean {
  const seen = readSeen(store);
  if (seen === null) {
    markSeen(current, store);
    return false;
  }
  return seen !== current;
}
