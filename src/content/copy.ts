/**
 * The approved copy. `copy/{en,de}/*.md` are byte-equal copies of docs/copy in the workbench (content.test.ts holds their
 * hashes), and pages read their texts from those files, so a page cannot drift from what was approved.
 * A missing section or key throws, which fails the build at the prerender.
 */
import { PRICES, SHOW_GERMAN } from '../data/site';
import type { Lang } from '../i18n';

// two globs: with German off nothing reads the second one, and the build drops its texts
const EN = import.meta.glob('./copy/en/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const DE = import.meta.glob('./copy/de/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const FILES: Record<string, string> = SHOW_GERMAN ? { ...EN, ...DE } : EN;

/** Paid prices as each language writes them: €3,500 and 3.500 €. */
export const price = (amount: number, lang: Lang) =>
  new Intl.NumberFormat(lang === 'en' ? 'en-GB' : 'de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(amount);

/** Fills {{price:KEY}} from PRICES, {{sample:KEY}} and {key} from `vars`. An unknown placeholder throws. */
export function fill(text: string, lang: Lang, vars: Record<string, string | number> = {}): string {
  return text.replace(/\{\{price:(\w+)\}\}|\{\{sample:(\w+)\}\}|\{(\w+)\}/g, (all, priceKey: string, sample: string, key: string) => {
    if (priceKey) {
      if (!(priceKey in PRICES)) throw new Error(`unknown price ${all}`);
      return price(PRICES[priceKey as keyof typeof PRICES], lang);
    }
    const value = vars[sample ?? key];
    if (value === undefined) throw new Error(`no value for ${all} in "${text}"`);
    return String(value);
  });
}

export type Entry = [key: string, value: string];

/** "## A" / "### B" become the section paths "A" and "A/B"; "- Key: value" become its entries. Notes in brackets are not part of a key. */
export function parseCopy(markdown: string): Map<string, Entry[]> {
  const sections = new Map<string, Entry[]>();
  let top = '';
  let here: Entry[] = [];
  for (const line of markdown.split(/\r?\n/)) {
    const heading = line.match(/^(##|###) (.+)$/);
    if (heading) {
      const name = heading[2].replace(/ \(.*\)$/, '');
      const path = heading[1] === '##' ? (top = name) : `${top}/${name}`;
      sections.set(path, (here = []));
      continue;
    }
    const entry = line.match(/^- ((?:"[^"]*"|[^"])+?)(?: \([^)]*(?:\([^)]*\))?[^)]*\))?: (.*)$/);
    if (entry) here.push([entry[1], entry[2]]);
  }
  return sections;
}

export function file(lang: Lang, name: string): string {
  const text = FILES[`./copy/${lang}/${name}.md`];
  if (!text) throw new Error(`no copy file ${lang}/${name}.md`);
  return text;
}

export function copy(lang: Lang, name: string) {
  const sections = parseCopy(file(lang, name));
  const entries = (section: string) => {
    const found = sections.get(section);
    if (!found) throw new Error(`no section "${section}" in ${lang}/${name}.md`);
    return found;
  };
  const all = (section: string, key: string) => entries(section).filter(([k]) => k === key).map(([, v]) => fill(v, lang));
  const raw = (section: string, key: string) => {
    const hit = entries(section).find(([k]) => k === key);
    if (!hit) throw new Error(`no "${key}" in "${section}" of ${lang}/${name}.md`);
    return hit[1];
  };
  const get = (section: string, key: string, vars?: Record<string, string | number>) => fill(raw(section, key), lang, vars);
  /** "Point 1 title", "Point 2 title" ... for as long as they exist */
  const series = (section: string, stem: string, suffix = '') => {
    const out: string[] = [];
    for (let n = 1; entries(section).some(([k]) => k === `${stem} ${n}${suffix}`); n++) out.push(get(section, `${stem} ${n}${suffix}`));
    return out;
  };
  return { sections, entries, all, raw, get, series };
}
