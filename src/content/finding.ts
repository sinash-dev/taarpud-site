/** Result rows. Their words come from the copy files; their state matches the shared sample list (data/sample.ts). */
import type { AppState } from '../data/sample';

export interface Finding {
  app: string;
  state: AppState;
  found: string;
  evidence: string;
  source?: string;
}

/** Stays English in both languages (owner decision), so it is always marked lang="en". */
export const BEST_EFFORT = 'Best-effort engineering analysis — legal sign-off required';

/** "App | What we found | Evidence | Source" as written in the copy files */
export function finding(line: string, state: AppState): Finding {
  const [app, found, evidence, source] = line.split(' | ');
  return { app, state, found, evidence, source };
}
