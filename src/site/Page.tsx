import type { ReactNode } from 'react';
import { ContactFooter, type Closing } from '../components/page/ContactFooter';
import { PageNav } from '../components/page/PageNav';
import { closingDefault, shell } from '../content/pages';
import { scanHref } from '../data/site';
import { pageHref } from './links';
import type { Lang } from '../i18n';
import '../components/page/page.css';

/** The shell around every page. */
export function Page({ lang, page, closing, simple, className, children }: {
  lang: Lang;
  page: string;
  closing?: Closing;
  /** white page without an opening: guide, legal notice, 404 */
  simple?: boolean;
  /** the scope of one kind of page's own styles */
  className?: string;
  children: ReactNode;
}) {
  const t = closingDefault(lang);
  return (
    <div className={['bp', simple && 'bp-simple', className].filter(Boolean).join(' ')}>
      <a className="skip" href="#main">{shell(lang).skip}</a>
      <PageNav lang={lang} page={page} />
      <main id="main" tabIndex={-1} {...(simple ? { 'data-tone': 'white', className: 'bp-simple-main' } : {})}>{children}</main>
      <ContactFooter
        lang={lang}
        closing={closing ?? { heading: t.heading, text: t.text, button: { label: t.button, href: scanHref() }, second: { label: t.second, href: pageHref('/', lang, '#dashboard') } }}
      />
    </div>
  );
}
