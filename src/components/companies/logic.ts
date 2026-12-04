/** Pure logic behind the interactive kit components, kept apart so it can be unit tested without a DOM. */
import { stripRich } from './rich';
import type { FaqItem } from './types';

export const ALL_CATEGORIES = 'All';

/** Lower-case, hyphenated, ASCII-safe slug. */
export function slugify(s: string): string {
  return s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

/** DOM id and URL fragment of an FAQ item: "faq-<slug>". */
export const faqAnchor = (id: string): string => `faq-${slugify(id)}`;

/** Categories in order of first appearance. */
export function faqCategories(items: FaqItem[]): string[] {
  const seen: string[] = [];
  for (const i of items) if (!seen.includes(i.category)) seen.push(i.category);
  return seen;
}

/** Items matching every word of the query (in question, answer or category) and the chosen category. */
export function filterFaq(items: FaqItem[], opts: { query?: string; category?: string }): FaqItem[] {
  const words = (opts.query ?? '').toLowerCase().split(/\s+/).filter(Boolean);
  const cat = opts.category && opts.category !== ALL_CATEGORIES ? opts.category : null;
  return items.filter((i) => {
    if (cat && i.category !== cat) return false;
    if (!words.length) return true;
    const hay = `${i.q} ${stripRich(i.a)} ${i.category}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}

/** The item a URL fragment ("#faq-some-id") points at, if any. */
export function faqFromHash(hash: string, items: FaqItem[]): FaqItem | undefined {
  const h = hash.replace(/^#/, '');
  if (!h.startsWith('faq-')) return undefined;
  let decoded = h;
  try { decoded = decodeURIComponent(h); } catch { /* keep raw */ }
  return items.find((i) => faqAnchor(i.id) === decoded);
}

/** "12 questions", "3 of 12 questions", "No questions match". */
export function faqCountLabel(shown: number, total: number): string {
  if (shown === 0) return 'No questions match';
  const noun = (n: number) => (n === 1 ? 'question' : 'questions');
  return shown === total ? `${total} ${noun(total)}` : `${shown} of ${total} ${noun(total)}`;
}

export function toggleId(open: ReadonlySet<string>, id: string): Set<string> {
  const next = new Set(open);
  if (next.has(id)) next.delete(id); else next.add(id);
  return next;
}

/** Open every id in `ids`, or close them all when they are already all open. Ids outside `ids` keep their state. */
export function toggleAll(open: ReadonlySet<string>, ids: string[]): Set<string> {
  const allOpen = ids.length > 0 && ids.every((i) => open.has(i));
  const next = new Set(open);
  for (const i of ids) { if (allOpen) next.delete(i); else next.add(i); }
  return next;
}

export const allOpen = (open: ReadonlySet<string>, ids: string[]): boolean => ids.length > 0 && ids.every((i) => open.has(i));

/** Fragment of a process step, "<prefix>-<id>". */
export const stepAnchor = (prefix: string, id: string): string => `${prefix}-${slugify(id)}`;

/* ---------- deep links ---------- */

/** Stable key for an effect dependency: ids joined, so a new array with the same ids does not re-run it. */
export const idsKey = (ids: readonly string[]): string => ids.join('\u0001');

/** The id whose anchor equals the URL fragment, or undefined. Works for any list of {id, anchor}. */
export function resolveAnchor(hash: string, entries: { id: string; anchor: string }[]): string | undefined {
  const h = hash.replace(/^#/, '');
  if (!h) return undefined;
  let decoded = h;
  try { decoded = decodeURIComponent(h); } catch { /* keep raw */ }
  return entries.find((e) => e.anchor === decoded)?.id;
}

export interface FaqViewState { query: string; category: string; open: ReadonlySet<string> }

/** State after following a deep link: filters cleared (so the item is listed) and the item open. */
export function applyFaqDeepLink(state: FaqViewState, id: string): FaqViewState {
  return { query: '', category: ALL_CATEGORIES, open: new Set(state.open).add(id) };
}

/** Smooth scrolling unless the visitor prefers reduced motion. Same choice for every scroll we trigger. */
export const scrollBehaviorFor = (reducedMotion: boolean): 'auto' | 'smooth' => (reducedMotion ? 'auto' : 'smooth');

/** Exactly `columns` cells: extra cells dropped, missing ones become an en dash. Never undefined. */
export function normaliseCells(cells: readonly string[], columns: number): string[] {
  return Array.from({ length: columns }, (_, n) => {
    const c = cells[n];
    return c === undefined || c.trim() === '' ? '–' : c;
  });
}

/** True when content is wider than its box, so the box needs a keyboard stop. */
export const needsScrollStop = (scrollWidth: number, clientWidth: number): boolean => scrollWidth > clientWidth + 1;
