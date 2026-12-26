import type { ReactNode } from 'react';
import type { Lang } from '../../i18n';
import { Page } from '../../site/Page';

/** Guide, legal notice and 404: a short head from blue to black with the page's title, then calm white content. */
export function SimplePage({ lang, page, title, kind, head, children }: {
  lang: Lang;
  page: string;
  title: string;
  kind?: string;
  /** what stands in the head under the title */
  head?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Page lang={lang} page={page} simple>
      <header className="bp-head" data-tone="blue">
        <div className="bp-wrap">
          {kind && <p className="bp-head-kind">{kind}</p>}
          <h1>{title}</h1>
          {head}
        </div>
      </header>
      {children}
    </Page>
  );
}
