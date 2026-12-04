/**
 * Pure logic of the Toolkit pictures. No DOM, no React, so the node test environment runs it.
 * `data/templates.ts` has no field for the shape of a template, so it is read from the file name (an extension and a few
 * words that are already in every file name). Every template resolves to one of four kinds.
 */
import type { Template } from '../../data/templates';

export type ThumbKind = 'table' | 'checklist' | 'form' | 'narrative';

/** The first rule that matches the file name wins; a template that matches none is a narrative page. */
const RULES: { kind: ThumbKind; test: RegExp }[] = [
  { kind: 'table', test: /\.csv$/ },
  { kind: 'checklist', test: /checklist|deployer-pack/ },
  { kind: 'table', test: /matrix|risk-assessment|quality-management/ },
  { kind: 'form', test: /questionnaire|intake|incident|declaration|impact-assessment|dpia/ },
];

export function thumbKind(t: Pick<Template, 'file'>): ThumbKind {
  return RULES.find((r) => r.test.test(t.file))?.kind ?? 'narrative';
}

/**
 * The colour of a framework pack, by the pack's own name. Built from the page tokens that already exist in both themes;
 * the pack name stays written on the card, so colour is never the only sign. A template that is in no pack has none.
 */
const PACK_TONE: Record<string, string> = {
  'EU AI Act': 'var(--accent)',
  'ISO/IEC 42001': 'var(--good)',
  'United States': 'var(--rubric)',
  Korea: 'var(--status-check-ink)',
};

export function packTone(pack: string | undefined): string | undefined {
  return pack ? PACK_TONE[pack] ?? 'var(--accent)' : undefined;
}
