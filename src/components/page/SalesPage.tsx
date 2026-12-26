import type { ReactNode } from 'react';
import { shell, sprint, type SprintId } from '../../content/pages';
import { ctaHref, scanHref } from '../../data/site';
import type { Lang } from '../../i18n';
import { Page } from '../../site/Page';
import { Blocks } from '../scene/Picture';
import { SPRINT_SCENES, SprintStory, sprintWords } from '../scene/SprintStory';
import { Faq } from './Faq';
import { Lead } from './Lead';
import { Points } from './Points';
import { Pricing } from './Pricing';
import { UI } from '../../content/ui';
import { Table } from './Table';
import { extProps, splitFirstSentence } from './util';
import './sprint.css';
import './sales.css';
import './sprint-page.css';

/** the state each opening shows: the strongest of its pinned picture, not the first one */
const OPENING: Record<SprintId, number> = { 'de-scoping-sprint': 2, 'deal-unblocker': 0, 'crash-test': 2 };
/** the state beside "Why Taarpud": what is left when the sprint is done */
const DONE: Record<SprintId, number> = { 'de-scoping-sprint': 4, 'deal-unblocker': 4, 'crash-test': 4 };

/**
 * The sprint pages: the first screen with the picture and what leads here, the idea, the five days as a picture that
 * changes with each step, the detailed figure, what you get, the price, the questions, the closing screen.
 */
export function SalesPage({ lang, id, figure }: {
  lang: Lang;
  id: SprintId;
  figure: { heading: string; intro: ReactNode; node: ReactNode; notes: ReactNode };
}) {
  const t = sprint(lang, id);
  const s = shell(lang);
  const href = ctaHref();
  const scan = scanHref();
  const scene = SPRINT_SCENES[id];
  const words = sprintWords(lang, id);
  // a heading of two sentences is its own two tones; otherwise the sprint's name is the muted line
  const [first, rest] = splitFirstSentence(t.opening.h1);
  return (
    <Page
      lang={lang}
      page={`/${id}`}
      className="sp"
      closing={{
        heading: t.closing.heading,
        text: t.closing.text,
        button: { label: t.closing.button, href },
        second: { label: t.opening.second, href: scan },
      }}
    >
      <Lead
        eyebrow={rest ? `${t.opening.label} · ${s.names[`/${id}`]}` : t.opening.label}
        muted={rest ? first : s.names[`/${id}`]}
        white={rest || first}
        lead={t.opening.text}
        cta={(
          <>
            <div className="bp-open-cta">
              <a className="bp-btn bp-btn-solid" href={href} {...extProps(href)}>{t.opening.button}<span aria-hidden="true">→</span></a>
              <a className="bp-btn bp-btn-line" href="#example">{t.opening.figureLink}</a>
            </div>
            {t.opening.status && <p className="bp-open-status">{t.opening.status}</p>}
          </>
        )}
        picture={(
          <>
            <Blocks frame={scene.frame(OPENING[id])} />
            <p className="bp-block">{words.block}</p>
          </>
        )}
        finding={(
          <>
            <p className="bp-finding-label">{t.opening.findingLabel}</p>
            {t.opening.rows.length > 0 && (
              <ul className="sp-found">
                {t.opening.rows.map((r) => (
                  <li key={r.app} data-state={r.state}>
                    <span className="sp-found-app">{r.app}</span> <strong className="row-found">{r.found}</strong> <span className="sp-found-evidence">{r.evidence}</span>
                  </li>
                ))}
              </ul>
            )}
            {t.opening.lines.length > 0 && <ul className="bp-asked">{t.opening.lines.map((q) => <li key={q}><span>{q}</span></li>)}</ul>}
          </>
        )}
      />

      {t.problem && <Points headingId="bp-problem" heading={t.problem.heading} text={t.problem.text} points={t.problem.points} />}
      {t.idea && <Points tone="blue" headingId={t.problem ? 'bp-idea' : 'bp-problem'} heading={t.idea.heading} text={t.idea.text} points={t.idea.points} />}

      <SprintStory lang={lang} id={id} />

      <section className="bp-figure" id="example" data-tone="white" aria-labelledby="bp-example">
        <div className="bp-wrap">
          <div className="bp-split">
            <h2 id="bp-example" className="bp-h2">{figure.heading}</h2>
            <div className="bp-intro">{figure.intro}</div>
          </div>
          <div className="bp-figure-body">{figure.node}</div>
          <div className="bp-notes">{figure.notes}</div>
        </div>
      </section>

      <Table id="deliverables" headingId="bp-deliv" heading={t.items.heading} items={t.items.list} />

      <Pricing
        heading={t.cost.heading}
        intro={t.cost.text}
        prices={t.cost.prices}
        terms={t.cost.terms}
        included={{ heading: t.cost.includedHeading, items: t.cost.included }}
        excluded={{ heading: t.cost.excludedHeading, items: t.cost.excluded }}
        cta={{ label: t.opening.button, href }}
      />

      <Points headingId="bp-why" heading={t.why.heading} points={t.why.points} picture={<Blocks frame={scene.frame(DONE[id])} />} />

      <Faq heading={t.faq.heading} items={t.faq.items} more={{ label: UI[lang].moreQuestions, show: 5 }} />
    </Page>
  );
}
