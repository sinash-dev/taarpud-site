import { ReadinessMatrix } from '../components/figures/ReadinessMatrix';
import { SalesPage } from '../components/page/SalesPage';
import { copy } from '../content/copy';
import type { Lang } from '../i18n';
import { BestEffort } from '../site/FindingRows';

export function DealUnblocker({ lang }: { lang: Lang }) {
  const c = copy(lang, 'figures');
  return (
    <SalesPage
      lang={lang}
      id="deal-unblocker"
      figure={{
        heading: c.get('Question matrix', 'Section heading'),
        intro: <p>{c.get('Question matrix', 'Intro')}</p>,
        node: (
          <>
            <ReadinessMatrix lang={lang} />
            <BestEffort />
          </>
        ),
        notes: <p>{c.get('Question matrix', 'Note')}</p>,
      }}
    />
  );
}
