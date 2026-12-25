import { useEffect, useState } from 'react';
import { shell } from '../content/pages';
import type { Lang } from '../i18n';
import { pageHref } from './links';

/** The same page in the other language. Keeps the anchor the page was opened with. */
export function LangLink({ lang, page, className }: { lang: Lang; page: string; className: string }) {
  // read after mount: the prerendered link has no anchor, and hydration would keep it that way
  const [hash, setHash] = useState('');
  useEffect(() => {
    const read = () => setHash(window.location.hash);
    read();
    const events = ['hashchange', 'popstate', 'routechange'];
    events.forEach((e) => window.addEventListener(e, read));
    return () => events.forEach((e) => window.removeEventListener(e, read));
  }, [page, lang]);
  const other: Lang = lang === 'en' ? 'de' : 'en';
  return (
    <a className={className} href={pageHref(page, other, hash)} hrefLang={other} lang={other}>
      {shell(lang).otherLanguage}
    </a>
  );
}
