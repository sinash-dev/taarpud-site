/** Pure helpers for the shared UI parts. No DOM access, so they run in the node test environment. */

/** Panels nest at most this deep (spec 4.6). */
export const MAX_DISCLOSURE_DEPTH = 2;

const MONTH = '(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*';
const KEY_FACT: RegExp[] = [
  /[€$£]\s?\d|\d\s?(?:€|EUR|USD|GBP)(?![A-Za-z])|\b(?:EUR|USD|GBP)\s?\d/i, // a price
  /\b(?:19|20)\d{2}\b/, // a year, so a date
  new RegExp(`\\b\\d{1,2}\\s${MONTH}\\b`, 'i'), // 2 August
  new RegExp(`\\b${MONTH}\\s\\d{1,2}\\b`, 'i'), // August 2
  /\b(?:fines?|penalt(?:y|ies)|sanctions?)\b/i, // a fine
  /\d\s?%/, // a share of turnover, a rate
  /\b(?:VAT|price|prices|priced|fees?)\b/i, // price wording
  /\blegal (?:advice|opinions?)\b|\blawyers?\b|\bcertif(?:y|ied|icates?|ications?)\b|\bmachine draft\b/i, // the standing caveats
  /\bArticles?\s\d/i, // a duty that names its provision
];

/**
 * True when the text holds a price, a date, a fine, a duty reference or a caveat. Such text is never left only
 * inside a closed panel: the panel that holds it starts open. Errs on the side of "open".
 */
export function holdsKeyFact(...texts: (string | undefined | null)[]): boolean {
  const all = texts.filter(Boolean).join('\n');
  return KEY_FACT.some((re) => re.test(all));
}

/** The element id a URL fragment names, or undefined for an empty or malformed fragment. */
export function hashId(hash: string): string | undefined {
  const raw = hash.replace(/^#/, '');
  if (!raw) return undefined;
  try { return decodeURIComponent(raw); } catch { return undefined; }
}

/** Label for the page-level toggle. */
export function openAllLabel(allOpen: boolean, openLabel = 'Open all', closeLabel = 'Close all'): string {
  return allOpen ? closeLabel : openLabel;
}

/** "3 steps", "1 step". */
export function countOf(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`;
}
