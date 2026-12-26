/**
 * The guide's text and frame. A module of its own, imported only by the guide page, so that its nine thousand words are in
 * the guide's chunk and not in what every other page loads.
 */
import { SHOW_GERMAN } from '../data/site';
import type { Lang } from '../i18n';
import { copy } from './copy';
import { headingIds, parseGuide } from './guideText';

// two globs, as in copy.ts: with German off the build drops the German text
const EN = import.meta.glob('./copy/en/guide-body.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const DE = import.meta.glob('./copy/de/guide-body.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const FILES: Record<string, string> = SHOW_GERMAN ? { ...EN, ...DE } : EN;

export function guideBody(lang: Lang): string {
  const text = FILES[`./copy/${lang}/guide-body.md`];
  if (!text) throw new Error(`no guide text in ${lang}`);
  return text;
}

export function guide(lang: Lang) {
  const frame = copy(lang, 'guide');
  const body = parseGuide(guideBody(lang));
  // the language switch keeps the anchor, so a German heading takes the id of the English heading at its position
  const ids = headingIds(parseGuide(guideBody('en')).blocks);
  let n = 0;
  const same = headingIds(body.blocks).length === ids.length;
  const blocks = body.blocks.map((b) => ('id' in b && same ? { ...b, id: ids[n++] } : b));
  return { ...body, blocks, contents: frame.get('Page', 'Contents label') };
}
