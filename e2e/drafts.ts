import { expect, type Locator } from '@playwright/test';

/**
 * The e2e run uses the production build. The owner switch in src/lib/draftLabels.ts is off there, so no page
 * shows "Draft – not yet reviewed". If the owner turns the label on again, set this to true as well.
 */
export const SHOW_DRAFT_LABELS = false;

export const DRAFT_TEXT = 'Draft – not yet reviewed';

/** `label` is the badge itself: shown with the old text when the switch is on, absent when it is off. */
export async function expectDraftLabel(label: Locator): Promise<void> {
  if (SHOW_DRAFT_LABELS) await expect(label).toContainText(DRAFT_TEXT);
  else await expect(label).toHaveCount(0);
}

/** `scope` is an element that may hold the label: it carries the text when the switch is on and no such text when it is off. */
export async function expectDraftTextIn(scope: Locator): Promise<void> {
  if (SHOW_DRAFT_LABELS) await expect(scope).toContainText(DRAFT_TEXT);
  else await expect(scope.getByText(DRAFT_TEXT)).toHaveCount(0);
}
