import { Blocks } from '../components/scene/Picture';
import { blockOnCell, sceneFrame } from '../components/scene/scene';
import { notFound } from '../content/pages';
import { scanHref } from '../data/site';
import type { Lang } from '../i18n';
import { extProps, pageHref } from '../site/links';
import { Page } from '../site/Page';

/** the block the logo misses: in the front edge, where the gap is seen at once */
const MISSING = blockOnCell(10, 3);

/** The page that is not there: a dark first screen with the logo large on it, one block missing. */
export function NotFound({ lang }: { lang: Lang }) {
  const t = notFound(lang);
  const scan = scanHref();
  const logo = sceneFrame(0);
  return (
    <Page lang={lang} page="/404">
      <div className="bp-lost" data-tone="blue">
        <div className="bp-wrap bp-lost-grid">
          <div>
            <h1>{t.h1}</h1>
            <p className="bp-lost-text">{t.text}</p>
            <div className="bp-lost-cta">
              <a className="bp-btn bp-btn-solid" href={pageHref('/', lang)}>{t.button}</a>
              <a className="bp-link" href={scan} {...extProps(scan)}>{t.second}</a>
            </div>
          </div>
          <div className="bp-lost-logo">
            <Blocks frame={{ view: logo.view, blocks: logo.blocks.filter((_, i) => i !== MISSING) }} />
          </div>
        </div>
      </div>
    </Page>
  );
}
