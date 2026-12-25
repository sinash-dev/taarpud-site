/** The scene (42 blocks, 42 apps), one invented result on white, the sprints. */
import { LogoHub } from '../components/LogoHub';
import { HomeStory } from '../components/scene/HomeStory';
import { home } from '../content/pages';
import { exampleHref } from '../data/site';
import type { Lang } from '../i18n';
import { BestEffort, FindingRows } from '../site/FindingRows';
import { extProps } from '../site/links';
import { Page } from '../site/Page';

export function Home({ lang }: { lang: Lang }) {
  const t = home(lang);
  const example = { href: exampleHref(), ...extProps(exampleHref()) };
  return (
    <Page lang={lang} page="/">
      <HomeStory lang={lang} />

      <section className="bp-sample" id="result" data-tone="white" aria-labelledby="sample-h">
        <div className="bp-wrap">
          <p className="bp-invented">{t.sample.label}</p>
          <h2 id="sample-h" className="bp-sample-h">{t.sample.text}</h2>
          <FindingRows rows={t.sample.rows} columns={t.sample.columns} />
          <BestEffort />
          <dl className="bp-explain">
            {t.sample.explain.map(([word, text]) => (
              <div key={word}>
                <dt>{word}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
          <p className="bp-sample-cta"><a className="bp-btn bp-btn-blue" {...example}>{t.sample.button}</a></p>
          <div className="bp-about">
            <div>
              <h2>{t.position.line}</h2>
              <p>{t.position.text}</p>
            </div>
            <div>
              <p>{t.opening.text}</p>
              <p>{t.opening.note}</p>
            </div>
          </div>
        </div>
      </section>

      <LogoHub lang={lang} />
    </Page>
  );
}
