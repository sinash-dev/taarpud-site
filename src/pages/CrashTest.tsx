import { ExploitReplay } from '../components/figures/ExploitReplay';
import { SalesPage } from '../components/page/SalesPage';
import { copy } from '../content/copy';
import { splitNote } from '../content/pages';
import { observatoryLink } from '../data/site';
import type { Lang } from '../i18n';
import { BestEffort } from '../site/FindingRows';

export function CrashTest({ lang }: { lang: Lang }) {
  const c = copy(lang, 'figures');
  const [link, note] = splitNote(c.get('Attack replay', 'Link'));
  return (
    <SalesPage
      lang={lang}
      id="crash-test"
      figure={{
        heading: c.get('Attack replay', 'Section heading'),
        intro: <p>{c.get('Attack replay', 'Intro')}</p>,
        node: (
          <>
            <ExploitReplay lang={lang} />
            <BestEffort />
          </>
        ),
        notes: (
          <>
            <p>{c.get('Attack replay', 'Note')}</p>
            <p>
              <a href={observatoryLink('model/browser-agent/')} target="_blank" rel="noopener noreferrer">
                {link}
                <span className="sr-only">{note}</span>
              </a>
            </p>
          </>
        ),
      }}
    />
  );
}
