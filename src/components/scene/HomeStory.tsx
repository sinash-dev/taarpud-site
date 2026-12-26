/** The home page's story: the opening and the four steps over the block scene. Every number is computed from the sample. */
import type { ReactNode } from 'react';
import { home, product, words } from '../../content/pages';
import { type AppState, SAMPLE_APPS } from '../../data/sample';
import { scanHref } from '../../data/site';
import type { Lang } from '../../i18n';
import { extProps } from '../../site/links';
import { CHART_COLS, GROUPED, LAST, STATES, type Box, bandPassed, groupArrives, lookOf, sceneFrame } from './scene';
import { Key, type Label, Story, type StoryLayout } from './Story';
import type { Mark, PageScene } from './types';

const wideBox = (s: number, w: number, h: number): Box =>
  // the opening: the logo stands right of the headline and above the core line
  s === 0 ? { left: Math.min(170, w * 0.2), top: h * 0.07, right: w * 0.96, bottom: h * 0.74 }
  : s === 1 ? { left: 40, top: 150, right: w - 40, bottom: h - 130 }
  : s === 2 ? { left: 32, top: 150, right: w - 48, bottom: h - 124 }
  : s === 3 ? { left: 32, top: 150, right: w - 48, bottom: h - 170 }
  : { left: 226, top: Math.min(150, h * 0.18), right: w - 32, bottom: h - 70 };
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
  // "Sample data" from the first step on
  legalFrom: 0.5,
  logo: true,
};

const indexOfApp = (name: string) => SAMPLE_APPS.findIndex((a) => a.name === name);
/** the two red flags of the sample */
const FLAGGED = SAMPLE_APPS.map((a, i) => (a.state === 'flag' ? i : -1)).filter((i) => i >= 0);
/** Three of the apps that wait for a person, and the place beside the blocks where each is named. */
const ASKED = [
  { name: 'Route planner', place: 'left' as const },
  { name: 'Field service app', place: 'right' as const },
  { name: 'Fleet portal', place: 'low' as const },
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
  const w = words(lang);
  const scan = scanHref();
  const flags = product(lang).cases.items.filter((c) => c.state === 'flag');
  const flagWords = `${w.prohibited}, ${w.highRisk}`;
  const names: Record<AppState, string> = { flag: flagWords, ai: w.ai, 'ai-ask': w.ai, ask: w.open, unchecked: w.unassessed, none: w.noAi };
  const LEGEND: AppState[] = ['flag', 'ai', 'ask', 'unchecked', 'none'];
  const alsoAsk = `${GROUPED[1].apps.filter((i) => SAMPLE_APPS[i].state === 'ai-ask').length} ${w.open}`;

  const labels = (_: number, key: string): Label | undefined => {
    const [kind, n] = key.split('-');
    const k = Number(n);
    if (kind === 'flag') {
      const c = flags.find((f) => f.application === SAMPLE_APPS[FLAGGED[k]].name)!;
      return {
        place: k ? 'right' : 'left',
        tone: 'flag',
        // named only once the light has reached it
        on: (p) => p >= bandPassed(FLAGGED[k]) && p < 2.2,
        text: <><strong>{c.application}</strong><span>{c.status}</span><small>{c.origin}</small></>,
      };
    }
    if (kind === 'ask') {
      return {
        tone: 'ask',
        place: ASKED[k].place,
        // gone as soon as the sorting starts to move their blocks
        on: (p) => Math.abs(p - 3) < 0.2 && p <= 3.04,
        text: <><strong>{ASKED[k].name}</strong><span>{w.open}</span></>,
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

  const invented = <p className="story-invented">{w.sample}</p>;
  const legend = (
    <ul className="story-legend" aria-label={w.legend}>
      {LEGEND.map((s) => <li key={s} data-look={s}><Key look={lookOf(s)} />{names[s]}</li>)}
    </ul>
  );

  const captions = [w.inventory, w.classified, w.questions, w.register];
  const listed: (ReactNode)[] = [
    null,
    <ul className="story-listed" aria-label={w.appList}>
      {flags.map((f) => <li key={f.application}><strong>{f.application}</strong><span>{f.status}</span><small>{f.origin}</small></li>)}
    </ul>,
    <ul className="story-listed" aria-label={w.appList}>
      {ASKED.map((a) => <li key={a.name}><strong>{a.name}</strong><span>{w.open}</span></li>)}
    </ul>,
    <ul className="story-listed story-register">
      {GROUPED.map((g, k) => (
        <li key={g.states[0]}>
          <Key look={lookOf(g.states[0])} />
          <strong>{g.apps.length}</strong>
          <span>{names[g.states[0]]}{k === 1 && `, ${alsoAsk}`}</span>
        </li>
      ))}
    </ul>,
  ];

  const opening = {
    content: (
      <>
        <h1 id="story-h">{t.opening.h1}</h1>
        <p className="story-lead">{t.opening.lead}</p>
        <div className="story-cta">
          <a className="bp-btn bp-btn-solid story-main" href={scan} {...extProps(scan)}>{t.opening.button}</a>
          <a className="bp-btn bp-btn-line" href="#dashboard">{t.opening.second}</a>
        </div>
        <p className="story-price">{t.opening.offer}</p>
        <p className="story-under">{t.opening.under}</p>
      </>
    ),
    foot: <p className="core-line">{t.coreLine}</p>,
  };
  const steps = t.steps.map((step, i) => ({
    id: i === 0 ? 'how' : undefined,
    content: (
      <>
        <p className="story-n">{step.mark}/{LAST}</p>
        <h2>{step.title}</h2>
        <p>{step.text}</p>
        <div className="story-get">
          <p className="story-get-label">{t.outcomeLabel}</p>
          <p className="story-get-what">{step.outcome}</p>
        </div>
        <p className="story-aside">{captions[i]}</p>
        {listed[i]}
      </>
    ),
  }));

  return (
    <Story
      lang={lang}
      id="hub"
      name="story-home"
      scene={HOME_SCENE}
      layout={LAYOUT}
      labels={labels}
      chapters={[opening, ...steps]}
      strip={(
        <>
          {legend}
          {invented}
        </>
      )}
      under={(state) => state >= 1 && <>{state >= 2 && legend}{invented}</>}
    />
  );
}
