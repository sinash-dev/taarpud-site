/** Every route, in each shown language. Titles, descriptions and headings come from the copy files. */
import { copy } from '../content/copy';
import { home, legal, notFound, product, sprint } from '../content/pages';
import { type Lang, SHOWN_LANGS, langPath } from '../i18n';

export type RouteMeta = {
  path: string;
  /** the route without its language prefix */
  page: string;
  lang: Lang;
  title: string;
  description: string;
  /** the page's h1, also the headline of its Open Graph card */
  heading: string;
  og: string;
};

/** from the frame file alone: the body belongs to the guide's chunk */
function guideText(lang: Lang) {
  const c = copy(lang, 'guide');
  const title = c.get('Page', 'Title');
  return { title, description: c.get('Page', 'Meta description'), heading: title.split(' | ')[0] };
}

const PAGES: Record<string, { og: string; text: (lang: Lang) => { title: string; description: string; heading: string } }> = {
  '/': { og: 'home', text: (l) => ({ ...home(l).meta, heading: home(l).opening.h1 }) },
  '/de-scoping-sprint': { og: 'de-scoping-sprint', text: (l) => ({ ...sprint(l, 'de-scoping-sprint').meta, heading: sprint(l, 'de-scoping-sprint').opening.h1 }) },
  '/deal-unblocker': { og: 'deal-unblocker', text: (l) => ({ ...sprint(l, 'deal-unblocker').meta, heading: sprint(l, 'deal-unblocker').opening.h1 }) },
  '/crash-test': { og: 'crash-test', text: (l) => ({ ...sprint(l, 'crash-test').meta, heading: sprint(l, 'crash-test').opening.h1 }) },
  '/shadow-ai': { og: 'shadow-ai', text: (l) => ({ ...product(l).meta, heading: product(l).opening.h1 }) },
  '/guide': { og: 'guide', text: guideText },
  '/legal': { og: 'legal', text: (l) => ({ ...legal(l).meta, heading: legal(l).h1 }) },
};

export const ROUTES: RouteMeta[] = SHOWN_LANGS.flatMap((lang) =>
  Object.entries(PAGES).map(([page, p]) => ({ path: langPath(page, lang), page, lang, og: lang === 'en' ? p.og : `${lang}-${p.og}`, ...p.text(lang) })),
);

export function notFoundRoute(lang: Lang): RouteMeta {
  const t = notFound(lang);
  return { path: langPath('/404', lang), page: '/404', lang, og: 'default', heading: t.h1, ...t.meta };
}
