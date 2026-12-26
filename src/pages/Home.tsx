/**
 * The opening and four steps over the block scene, the dashboard, the three stages, why it matters, why us, the sprints.
 * Dark and white alternate.
 */
import { Dashboard } from '../components/dashboard/Dashboard';
import { LogoHub } from '../components/LogoHub';
import { BoardLine } from '../components/page/BoardLine';
import { Stages } from '../components/page/Stages';
import { HomeStory } from '../components/scene/HomeStory';
import { home } from '../content/pages';
import type { Lang } from '../i18n';
import { Page } from '../site/Page';
import '../components/page/sprint.css';
import '../components/page/sales.css';

export function Home({ lang }: { lang: Lang }) {
  const t = home(lang);
  return (
    <Page lang={lang} page="/">
      <HomeStory lang={lang} />

      <Dashboard lang={lang} text={t.dashboard} />

      <Stages lang={lang} {...t.stages} />

      <section className="bp-why" id="why-it-matters" data-tone="white" aria-labelledby="why-h">
        <div className="bp-wrap">
          <h2 id="why-h" className="bp-h2 bp-h2-large">{t.why.heading}</h2>
          <p className="bp-why-lead">{t.why.lead}</p>
          <dl className="why-list">
            {t.why.points.map((p) => <div key={p.title}><dt>{p.title}</dt><dd>{p.body}</dd></div>)}
          </dl>
          <p className="bp-stake">{t.why.stake}</p>
          <div className="bp-frameworks">
            <h3>{t.why.frameworksHeading}</h3>
            <ul>{t.why.frameworks.map((f) => <li key={f}>{f}</li>)}</ul>
          </div>
        </div>
      </section>

      <section className="bp-us" data-tone="blue" aria-label={t.why.boardLabel}>
        <div className="bp-wrap">
          <BoardLine lang={lang} label={t.why.boardLabel} line={t.why.boardLine} />
        </div>
      </section>

      <LogoHub lang={lang} />
    </Page>
  );
}
