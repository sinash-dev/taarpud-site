import { WorkedCases } from '../components/WorkedCases';
import { SalesPage } from '../components/page/SalesPage';
import { copy } from '../content/copy';
import { splitNote } from '../content/pages';
import { OBSERVATORY_URL } from '../data/site';
import type { Lang } from '../i18n';

export function DeScopingSprint({ lang }: { lang: Lang }) {
  const c = copy(lang, 'figures');
  const stage = 'Before-and-after stage';
  // the first link and the line next to it point at the older demo under /workbench/, which the site no longer offers
  const [, explorer] = c.all(stage, 'Link');
  const [lab, labNote] = splitNote(explorer);
  return (
    <SalesPage
      lang={lang}
      id="de-scoping-sprint"
      figure={{
        heading: c.get('Worked cases', 'Section heading'),
        intro: <p>{c.get('Worked cases', 'Intro')}</p>,
        node: (
          <>
            <WorkedCases lang={lang} />
            <p className="bp-invented">{c.get(stage, 'Disclaimer')}</p>
          </>
        ),
        notes: (
          <>
            <p>
              <a href={OBSERVATORY_URL} target="_blank" rel="noopener noreferrer">
                {lab}
                <span className="sr-only">{labNote}</span>
              </a>
            </p>
          </>
        ),
      }}
    />
  );
}
