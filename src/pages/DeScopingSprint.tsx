import { WorkedCases } from '../components/WorkedCases';
import { SalesPage } from '../components/page/SalesPage';
import { copy } from '../content/copy';
import { splitNote } from '../content/pages';
import { OBSERVATORY_URL } from '../data/site';
import type { Lang } from '../i18n';
import { BASE } from '../lib/util';
import { Text } from '../site/Text';

export function DeScopingSprint({ lang }: { lang: Lang }) {
  const c = copy(lang, 'figures');
  const stage = 'Before-and-after stage';
  const [workbench, explorer] = c.all(stage, 'Link');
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
            {/* the approved words for both: an invented case, and legal sign-off required */}
            <p className="best-effort"><Text>{c.get(stage, 'Disclaimer')}</Text></p>
          </>
        ),
        notes: (
          <>
            <p>
              {/* plain <a>: the workbench is a separate static app under BASE/workbench/, not a route of this site */}
              <a href={`${BASE}workbench/`} data-full-page>{workbench}</a>. {c.get(stage, 'Line next to the link')}
            </p>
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
