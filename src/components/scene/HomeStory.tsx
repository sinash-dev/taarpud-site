/** The home page's story: logo, list, result, open questions, register. Every number is computed from the sample. */
import type { ReactNode } from 'react';
import { BEST_EFFORT } from '../../content/finding';
import { home, product } from '../../content/pages';
import { UI } from '../../content/ui';
import { type AppState, type Count, SAMPLE_APPS, countSample } from '../../data/sample';
import { exampleHref, scanHref } from '../../data/site';
import type { Lang } from '../../i18n';
import { extProps } from '../../site/links';
import { CHART_COLS, GROUPED, LAST, STATES, type Box, bandPassed, groupArrives, lookOf, sceneFrame } from './scene';
import { Key, type Label, Story, type StoryLayout } from './Story';
import type { Mark, PageScene } from './types';

const wideBox = (s: number, w: number, h: number): Box =>
  s === 0 ? { left: w * 0.04, top: h * 0.08, right: w * 0.94, bottom: h * 0.9 }
  : s === 1 ? { left: 40, top: 150, right: w - 40, bottom: h - 130 }
  : s === 2 ? { left: 32, top: 150, right: w - 48, bottom: h - 124 }
  : s === 3 ? { left: 32, top: 70, right: w - 48, bottom: h - 112 }
  : { left: 226, top: 20, right: w - 32, bottom: h - 84 };
const LAYOUT: StoryLayout = {
  wide: wideBox,
  narrow: (s, w, h, foot) => ({
    left: s === 4 ? 36 : 16,
    top: s === 2 ? 30 : 10,
    right: w - 16,
    bottom: h - (s >= 2 ? foot + 14 : 12),
  }),
  // into the register the view draws back first: the red flags must not leave the picture on their way
  lead: (s) => (s === 3 ? 0.18 : 1),
  legalFrom: 1.02,
  logo: true,
};

const indexOfApp = (name: string) => SAMPLE_APPS.findIndex((a) => a.name === name);
/** the two red flags of the sample, in the order of the table */
const FLAGGED = SAMPLE_APPS.map((a, i) => (a.state === 'flag' ? i : -1)).filter((i) => i >= 0);
/**
 * Three of the apps that wait for a person, and where each label sits next to its block:
 * dx -1 ends left of the block, 1 starts right of it; dy is from the block's top to the label's middle.
 */
const ASKED = [
  { name: 'Route planner', dx: -1 as const, dy: -64 },
  { name: 'Field service app', dx: 1 as const, dy: -92 },
  { name: 'Fleet portal', dx: -1 as const, dy: 30 },
];
const MARKS: Mark[][] = [
  [],
  [],
  FLAGGED.map((block, k) => ({ block, key: `flag-${k}` })),
  ASKED.map((a, k) => ({ block: indexOfApp(a.name), key: `ask-${k}` })),
  GROUPED.flatMap((g, k) => [
    { block: g.apps[0], key: `group-${k}` },
    { block: g.apps[(g.rows - 1) * CHART_COLS] ?? g.apps[0], key: `group-${k}` },
  ]),
];
export const HOME_SCENE: PageScene = { states: STATES, frame: sceneFrame, marks: (state) => MARKS[state] };

export function HomeStory({ lang }: { lang: Lang }) {
  const t = home(lang);
  const ui = UI[lang];
  const price = product(lang).offers.free.price;
  const counts = countSample();
  const scan = scanHref();
  const example = exampleHref();
  const flags = t.sample.rows.filter((r) => r.state === 'flag');
  const notChecked = t.sample.explain[1][0];
  const names: Record<AppState, string> = { flag: ui.redFlag, ai: ui.aiFound, 'ai-ask': ui.aiFound, ask: ui.needsAnswer, unchecked: notChecked, none: ui.noAi };
  const LEGEND: AppState[] = ['flag', 'ai', 'ask', 'unchecked', 'none'];
  const alsoAsk = ui.alsoAsk.replace('{n}', String(GROUPED[1].apps.filter((i) => SAMPLE_APPS[i].state === 'ai-ask').length));
  const onList = ui.appsOnList.replace('{n}', String(SAMPLE_APPS.length));

  const labels = (_: number, key: string): Label | undefined => {
    const [kind, n] = key.split('-');
    const k = Number(n);
    if (kind === 'flag') {
      const row = flags.find((r) => r.app === SAMPLE_APPS[FLAGGED[k]].name)!;
      return {
        place: k ? 'right' : 'left',
        tone: 'flag',
        // named only once the light has reached it
        on: (p) => p >= bandPassed(FLAGGED[k]) && p < 2.2,
        text: <><strong>{row.app}</strong><span>{row.found}</span><small>{row.source}</small></>,
      };
    }
    if (kind === 'ask') {
      return {
        tone: 'ask',
        dx: ASKED[k].dx,
        dy: ASKED[k].dy,
        // gone as soon as the sorting starts to move their blocks
        on: (p) => Math.abs(p - 3) < 0.2 && p <= 3.04,
        text: <><strong>{ASKED[k].name}</strong><span>{ui.needsAnswer}</span></>,
      };
    }
    const g = GROUPED[k];
    return {
      place: 'row',
      tone: g.states[0],
      // a count appears only once its group has arrived: two numbers can never meet
      on: (p) => p >= groupArrives(k) - 0.005,
      text: <><span>{names[g.states[0]]}{k === 1 && <small>{alsoAsk}</small>}</span><b>{g.apps.length}</b></>,
    };
  };

  const legalLines = (
    <>
      <p className="story-invented">{t.sample.label}</p>
      <p className="story-legal" lang="en">{BEST_EFFORT}</p>
    </>
  );
  const legend = (
    <ul className="story-legend" aria-label={ui.legend}>
      {LEGEND.map((s) => <li key={s} data-look={s}><Key look={lookOf(s)} />{names[s]}</li>)}
    </ul>
  );
  // a screen reader meets the findings in the texts, long before the lines under the picture show: it hears them here too
  const said = (
    <div className="sr-only story-said">
      <p>{t.sample.label}</p>
      <p lang="en">{BEST_EFFORT}</p>
    </div>
  );
  const marker = (n: number) => <p className="story-n">{n}/{LAST}</p>;
  const [how1, how2, how3, how4] = t.how.steps;
  const countKeys: Partial<Record<Count, AppState>> = { ai: 'ai', flag: 'flag', ask: 'ask' };

  const chapter = (content: ReactNode, id?: string) => ({ content, id });
  const chapters = [
    chapter(
      <>
        <h1 id="story-h">{t.opening.h1}</h1>
        <p className="story-lead">{ui.lead}</p>
        <div className="story-cta">
          <a className="bp-btn bp-btn-solid story-main" href={scan} {...extProps(scan)}>{t.opening.button}</a>
          <p className="story-under">{t.opening.under}</p>
          <a className="bp-btn bp-btn-line" href={example} {...extProps(example)}>{t.sample.button}</a>
          <p className="story-price">{price}</p>
        </div>
      </>,
    ),
    chapter(
      <>
        <h2 className="story-kicker">{t.how.heading}</h2>
        {marker(1)}
        <h3>{how1.title}</h3>
        <p>{how1.text}</p>
        <p className="story-aside story-onlist">{onList}</p>
        <p className="story-aside">{t.sample.label}</p>
      </>,
      'how',
    ),
    chapter(
      <>
        {marker(2)}
        <h3>{how2.title}</h3>
        <p>{how2.text}</p>
        <p className="story-result">{t.sample.heading}</p>
        <ul className="story-counts">
          {(['scanned', 'ai', 'flag', 'ask'] as const).map((k) => (
            <li key={k} data-count={k}>
              <b>{counts[k]}</b>
              <span>{countKeys[k] && <Key look={lookOf(countKeys[k])} />}{t.sample.countLabels[k]}</span>
            </li>
          ))}
        </ul>
        <p className="story-small">{t.sample.note}</p>
        <ul className="story-listed">
          {flags.map((r) => <li key={r.app}><strong>{r.app}</strong><span>{r.found}</span><small>{r.source}</small></li>)}
        </ul>
        {said}
      </>,
    ),
    chapter(
      <>
        {marker(3)}
        <h3>{how3.title}</h3>
        <p>{how3.text}</p>
        <ul className="story-listed">
          {ASKED.map((a) => <li key={a.name}><strong>{a.name}</strong><span>{ui.needsAnswer}</span></li>)}
        </ul>
        {said}
      </>,
    ),
    chapter(
      <>
        {marker(4)}
        <h3>{how4.title}</h3>
        <p>{how4.text}</p>
        <p className="story-small">{t.how.note}</p>
        <ul className="story-listed story-register">
          {GROUPED.map((g, k) => (
            <li key={g.states[0]}>
              <Key look={lookOf(g.states[0])} />
              <strong>{g.apps.length}</strong>
              <span>{names[g.states[0]]}{k === 1 && `, ${alsoAsk}`}</span>
            </li>
          ))}
        </ul>
        {said}
      </>,
    ),
  ];

  return (
    <Story
      lang={lang}
      id="hub"
      name="story-home"
      scene={HOME_SCENE}
      layout={LAYOUT}
      labels={labels}
      chapters={chapters}
      strip={(
        <>
          <p className="story-caption" aria-hidden="true">{onList}</p>
          {legend}
          {legalLines}
        </>
      )}
      under={(state) => state >= 2 && <>{legend}{legalLines}</>}
    />
  );
}
