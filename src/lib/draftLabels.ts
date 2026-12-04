/**
 * Owner switch for the "Draft – not yet reviewed" label.
 *
 * To show the label again on every page, change the one word below from false to true, set the same word in
 * e2e/drafts.ts, and rebuild the site. Nothing else needs to change; the review data is kept either way, and the
 * few sentences that mention the label come back with it.
 */
const DEFAULT_SHOW_DRAFT_LABELS = false;

// Unit tests run with the label on, so the hidden code stays tested. In scripts run with tsx there is no import.meta.env.
const inUnitTests = import.meta.env?.MODE === 'test';
const fromEnv = import.meta.env?.VITE_SHOW_DRAFT_LABELS as string | undefined;

export const SHOW_DRAFT_LABELS: boolean = fromEnv === 'true' ? true : fromEnv === 'false' ? false : inUnitTests || DEFAULT_SHOW_DRAFT_LABELS;
