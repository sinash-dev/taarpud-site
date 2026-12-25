import type { ReactNode } from 'react';
import { ContactFooter, type Closing } from '../components/page/ContactFooter';
import { PageNav } from '../components/page/PageNav';
import { closingDefault, shell } from '../content/pages';
import { exampleHref, scanHref } from '../data/site';
import type { Lang } from '../i18n';
import '../components/page/page.css';

/** The shell around every page. */
export function Page({ lang, page, closing, simple, children }: {
  lang: Lang;
  page: string;
  closing?: Closing;
  /** white page without an opening: guide, legal notice, 404 */
  simple?: boolean;
  children: ReactNode;
}) {
  const t = closingDefault(lang);
  return (
    <div className={simple ? 'bp bp-simple' : 'bp'}>
      <a className="skip" href="#main">{shell(lang).skip}</a>
      <PageNav lang={lang} page={page} />
      <main id="main" tabIndex={-1} {...(simple ? { 'data-tone': 'white', className: 'bp-simple-main' } : {})}>{children}</main>
      <ContactFooter
        lang={lang}
        closing={closing ?? { heading: t.heading, text: t.text, button: { label: t.button, href: scanHref() }, second: { label: t.second, href: exampleHref() } }}
      />
    </div>
  );
}
