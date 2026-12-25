/**
 * The one invented 42-app list behind every sample on the site. The apps that are shown in rows carry the names of the
 * approved copy. The home page's blocks and the radar draw this list, and every count on the site is computed from it. Every name, finding and source is made up.
 */
/**
 * 'ai-ask': contains AI and needs a colleague's answer. 'ask': needs an answer, no AI feature known.
 */
export type AppState = 'none' | 'ai' | 'ai-ask' | 'flag' | 'ask' | 'unchecked';
export interface SampleApp {
  name: string;
  state: AppState;
}

/** Index in the list (seven to a row in the field on the home page) of each app that is not plain. */
const SPECIAL: Record<number, [string, AppState]> = {
  2: ['Payroll core', 'ai'],
  5: ['Legacy time tracking', 'unchecked'],
  8: ['CallSense meeting analytics', 'flag'],
  10: ['Helpdesk Cloud', 'ai'],
  13: ['Canteen ordering', 'unchecked'],
  15: ['Route planner', 'ask'],
  17: ['Travel Desk', 'unchecked'],
  19: ['HR Suite, Talent Match add-on', 'flag'],
  21: ['Intranet search', 'ai'],
  23: ['Document capture', 'ai-ask'],
  25: ['Field service app', 'ask'],
  27: ['Ticket routing model', 'ai'],
  29: ['Visitor badges', 'unchecked'],
  31: ['Credit limit module', 'ask'],
  32: ['Support triage model', 'ai'],
  34: ['Sales email writer', 'ai-ask'],
  35: ['Demand forecast', 'ai'],
  37: ['Fleet portal', 'ask'],
  38: ['Lab inventory', 'unchecked'],
  39: ['Procurement chat', 'ai'],
  41: ['Learning platform', 'ask'],
};

const PLAIN = [
  'Accounting', 'Asset register', 'Backup service', 'Board portal', 'Budget planning', 'Calendar rooms',
  'Code repository', 'Contract archive', 'Data warehouse', 'Device management', 'Directory service',
  'Expense forms', 'File transfer', 'Firewall console', 'Invoice archive', 'Mail gateway', 'Network monitor',
  'Password vault', 'Print service', 'Project planner', 'Wiki',
];

/** As many apps as the logo has blocks: on the home page one block is one app (the layout test holds the two equal). */
export const SAMPLE_APPS: readonly SampleApp[] = (() => {
  let next = 0;
  return Array.from({ length: Object.keys(SPECIAL).length + PLAIN.length }, (_, i): SampleApp => {
    const special = SPECIAL[i];
    return special ? { name: special[0], state: special[1] } : { name: PLAIN[next++], state: 'none' };
  });
})();

export type Count = 'scanned' | 'ai' | 'flag' | 'ask';

/** Which apps each count and each radar filter is about. `ai` includes the red flags; an app can be in several. */
export const IN_COUNT: Record<Count, (state: AppState) => boolean> = {
  scanned: () => true,
  ai: (s) => s === 'ai' || s === 'ai-ask' || s === 'flag',
  flag: (s) => s === 'flag',
  ask: (s) => s === 'ask' || s === 'ai-ask',
};

/** Every number about the sample that the site shows comes from here. */
export const countSample = (apps: readonly SampleApp[] = SAMPLE_APPS): Record<Count, number> => {
  const n = (c: Count) => apps.filter((a) => IN_COUNT[c](a.state)).length;
  return { scanned: n('scanned'), ai: n('ai'), flag: n('flag'), ask: n('ask') };
};
