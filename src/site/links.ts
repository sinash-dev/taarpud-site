import { SITE } from '../data/site';
import { type Lang, langPath } from '../i18n';
import { url } from '../lib/util';

/** href of a page in the given language, e.g. pageHref('/shadow-ai', 'de', '#pricing') */
export const pageHref = (page: string, lang: Lang, hash = '') => url(langPath(page, lang) + hash);
/** booking, mail, the scan or an on-page anchor; outside links open in a new tab */
export const extProps = (href: string) => (/^https?:/i.test(href) && !href.startsWith(SITE.url) ? { target: '_blank', rel: 'noopener noreferrer' } : {});
