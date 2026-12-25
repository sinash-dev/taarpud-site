/** Languages and their routes. English lives at the existing paths, German under /de. */
import { SHOW_GERMAN } from './data/site';

export const LANGS = ['en', 'de'] as const;
export type Lang = (typeof LANGS)[number];
/** The languages the built site has (see SHOW_GERMAN). */
export const SHOWN_LANGS: readonly Lang[] = SHOW_GERMAN ? LANGS : ['en'];
/** Every visible text is one of these: leaving a language out fails the typecheck. */
export type Localized<T> = Record<Lang, T>;

/** "/de/shadow-ai" -> { lang: 'de', page: '/shadow-ai' } */
export function splitLang(path: string): { lang: Lang; page: string } {
  if (SHOW_GERMAN && (path === '/de' || path.startsWith('/de/'))) return { lang: 'de', page: path.slice(3) || '/' };
  return { lang: 'en', page: path };
}

/** Route path of `page` in `lang`: ('/', 'de') -> '/de'. */
export const langPath = (page: string, lang: Lang) => (lang === 'en' ? page : `/de${page === '/' ? '' : page}`);
