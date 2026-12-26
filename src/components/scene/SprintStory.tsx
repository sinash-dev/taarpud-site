/**
 * "How the five days run" on a sprint page: the page's picture, one state per step. The step texts are the copy's, the
 * labels come from the copy and ui.ts, every number from the picture's own data.
 */
import type { ReactNode } from 'react';
import { copy } from '../../content/copy';
import { sprint, type SprintId } from '../../content/pages';
import { UI } from '../../content/ui';
import { TRACES } from '../../data/crashTest';
import type { CellStatus } from '../../data/dealUnblocker';
import type { Lang } from '../../i18n';
import { CRASH_SCENE, TOOLS } from './crash';
import { DEAL_SCENE, lookOf as statusLook } from './deal';
import { DESCOPE_SCENE } from './descope';
import { Key, type Label, Story, type StoryLayout } from './Story';
import type { PageScene } from './types';

export const SPRINT_SCENES: Record<SprintId, PageScene> = {
  'de-scoping-sprint': DESCOPE_SCENE,
  'deal-unblocker': DEAL_SCENE,
  'crash-test': CRASH_SCENE,
};

const layout = (id: SprintId): StoryLayout => ({
  wide: (s, w, h) =>
    // the finding is one block: it stands small, it must not shout
    id === 'de-scoping-sprint' && s === 0 ? { left: w * 0.3, top: h * 0.22, right: w * 0.7, bottom: h * 0.66 }
    : { left: 48, top: 96, right: w - 72, bottom: h - 160 },
  narrow: (_, w, h, foot) => ({ left: 16, top: 10, right: w - 16, bottom: h - foot - 14 }),
  maxScale: (_, h) => h / 13,
  // the example is invented from the first state on
  legalFrom: -1,
});

const STATUSES: readonly CellStatus[] = ['answered', 'partial', 'blocking', 'tbd', 'gap'];
/** the counters of the matrix, in the order of its statuses */
const COUNTED = { answered: 'answered', partial: 'partial', blocking: 'blocking', tbd: 'unanswered', gap: 'gaps' } as const;
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const toolName = (key: string) => TOOLS.find((t) => t.startsWith(key === 'tool-mail' ? 'send' : key === 'tool-search' ? 'retriever' : 'fetch'))!;
/** what the recorded email carried out, in the recording's own words */
const EXPORTED = /<([^,<>]+),/.exec(TRACES.flatMap((t) => t.steps.broken).find((s) => s.role === 'call' && s.text.includes('<'))!.text)![1];

/** the words of a picture: its labels, what stands under a step's text, the line saying what a block is, the disclaimer */
export function sprintWords(lang: Lang, id: SprintId) {
  const ui = UI[lang];
  const f = copy(lang, 'figures');
  const scene = SPRINT_SCENES[id];
  const name = (text: ReactNode, more?: ReactNode): ReactNode => <><strong>{text}</strong>{more && <span>{more}</span>}</>;

  if (id === 'de-scoping-sprint') {
    const S = 'Before-and-after stage';
    const n = (state: number) => scene.numbers!(state);
    const vars = { before: n(0).before, after: n(0).after, dropped: n(0).dropped };
    const row = sprint(lang, id).opening.rows[0];
    const unit = f.get(S, 'Unit');
    const dropped = f.get(S, 'Line under the count, after', vars);
    const [before, after] = f.all(S, 'Button');
    return {
      block: ui.oneObligation,
      labels: (_: number, key: string): Label | undefined => {
        if (key === 'finding') return { tone: 'flag', text: name(row.app, row.found) };
        // the outlines and their component stand low and near: one label under the plate, one over it
        // what falls away is said once, in the step's own count beside the picture
        if (key === 'dropped') return undefined;
        if (key === 'set') return { tone: 'key', dy: 90, dx: -1, text: name(`${vars.after} ${unit}`) };
        return { dy: key === 'component-3' ? -90 : undefined, text: name(ui.component.replace('{n}', key.split('-')[1])) };
      },
      counts: (state: number): ReactNode => state >= 2 && (
        // the cut is the page's moment: the old count struck through, the new one large beside it
        <div className="story-total" data-cut={state === 3 ? 'true' : undefined}>
          {state === 3 && <p className="story-total-h">{f.get(S, 'Section heading')}</p>}
          <div className="story-total-count">
            {state === 3 && <s>{n(state).before}</s>}
            <p data-count="standing"><b>{n(state).standing}</b> {unit}</p>
          </div>
          <p className="story-total-note"><strong>{state === 2 ? before : after}.</strong> {state === 2 ? f.get(S, 'Line under the count, before') : dropped}</p>
        </div>
      ),
      note: <p className="story-invented">{f.get(S, 'Disclaimer')}</p>,
    };
  }

  if (id === 'deal-unblocker') {
    const M = 'Question matrix';
    const counters = f.all(M, 'Counter');
    const gap = f.all(M, 'Status')[4];
    const evidence = sprint(lang, id).items.list[2].title;
    return {
      block: ui.oneQuestion,
      labels: (_: number, key: string): Label => {
        const [kind, rest] = key.split('-');
        if (kind === 'topic') return { text: name(f.get(`${M}/Topics`, rest)) };
        return { tone: key === 'gap' ? 'key' : undefined, text: name(key === 'gap' ? gap : evidence) };
      },
      counts: (state: number): ReactNode => (
        <ul className="story-counts story-statuses">
          {STATUSES.map((status, i) => (
            <li key={status} data-count={COUNTED[status]}>
              <Key look={statusLook(status)} />
              <b>{scene.numbers!(state)[COUNTED[status]]}</b>
              <span>{counters[i]}</span>
            </li>
          ))}
        </ul>
      ),
      note: <p className="story-invented">{f.get(M, 'Caption')}</p>,
    };
  }

  const R = 'Attack replay';
  const protection = capital(f.all(R, 'Role')[4]);
  const test = sprint(lang, id).items.list[3].title;
  const words: Record<string, ReactNode> = {
    content: ui.content, agent: ui.agent, boundary: ui.mayTest, guard: protection, test, 'data-export': EXPORTED,
  };
  return {
    block: ui.onePart,
    labels: (state: number, key: string): Label => ({
      tone: key === 'test' ? 'key' : undefined,
      // from the day the guard stands, the labels would lie on the parts: they go outside the field, with lines to them
      place: state < 3 ? undefined : key === 'test' ? 'below' : 'above',
      text: key.startsWith('tool-') ? name(<span translate="no" lang="en">{toolName(key)}</span>) : name(key === 'data-export' ? <span lang="en">{words[key]}</span> : words[key]),
    }),
    counts: (): ReactNode => null,
    note: <p className="story-invented">{f.get(R, 'Caption')}</p>,
  };
}

/** The labels of a state as a list, each with the form of the block it names: for phones and for the still pictures. */
export function MarkList({ scene, state, labels }: {
  scene: PageScene;
  state: number;
  labels: (state: number, key: string) => Label | undefined;
}) {
  const blocks = scene.frame(state).blocks;
  const seen = new Set<string>();
  if (!scene.marks(state).length) return null;
  return (
    <ul className="story-listed story-marks">
      {scene.marks(state).map((m) => {
        const label = labels(state, m.key);
        if (!label || seen.has(m.key)) return null;
        seen.add(m.key);
        return <li key={m.key} data-tone={label.tone}><Key look={blocks[m.block]} /><span>{label.text}</span></li>;
      })}
    </ul>
  );
}

export function SprintStory({ lang, id }: { lang: Lang; id: SprintId }) {
  const t = sprint(lang, id);
  const scene = SPRINT_SCENES[id];
  const words = sprintWords(lang, id);
  const chapters = t.days.steps.map((step, state) => ({
    content: (
      <>
        {state === 0 && <h2 id="bp-process" className="story-kicker">{t.days.heading}</h2>}
        <p className="story-n">{step.mark}</p>
        <h3>{step.title}</h3>
        <p>{step.text}</p>
        <div className="story-hand">
          <p className="story-hand-label">{t.days.inHandLabel}</p>
          <p className="story-hand-what">{step.inHand}</p>
        </div>
        {words.counts(state)}
        <MarkList scene={scene} state={state} labels={words.labels} />
      </>
    ),
  }));
  const lines = <><p className="story-block">{words.block}</p>{words.note}</>;
  return (
    <Story
      lang={lang}
      id="process"
      name="story-sprint"
      scene={scene}
      layout={layout(id)}
      labels={words.labels}
      chapters={chapters}
      strip={lines}
      under={() => lines}
      span={6}
    />
  );
}
