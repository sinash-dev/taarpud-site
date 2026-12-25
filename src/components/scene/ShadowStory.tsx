/**
 * "Why the register misses it" as a pinned picture: the heading is state 0, each of the two reasons the next state. The
 * texts are the copy's; the labels are the two group words and the rows of the invented sample result.
 */
import { BEST_EFFORT } from '../../content/finding';
import { home, product } from '../../content/pages';
import { UI } from '../../content/ui';
import type { Lang } from '../../i18n';
import { REGISTER_SCENE as scene } from './register';
import { MarkList } from './SprintStory';
import { type Label, Story, type StoryLayout } from './Story';
import './scene.css';

/** the rows of the sample result, in the order of product(lang).result.rows */
const ROW: Record<string, number> = { 'flag-callsense': 0, 'flag-hrsuite': 1, 'found-helpdesk': 2 };

const LAYOUT: StoryLayout = {
  // the two red flags have their names at the top: the blocks keep below them
  wide: (s, w, h) => ({ left: 48, top: s === 2 ? 170 : 96, right: w - 72, bottom: h - 160 }),
  narrow: (_, w, h, foot) => ({ left: 16, top: 30, right: w - 16, bottom: h - foot - 14 }),
  maxScale: (_, h) => h / 13,
  // the example is invented from the first state on
  legalFrom: -1,
};

export function shadowWords(lang: Lang) {
  const ui = UI[lang];
  const rows = product(lang).result.rows;
  const x = (key: string) => {
    const block = scene.marks(2).find((m) => m.key === key)!.block;
    return scene.frame(2).blocks[block].x;
  };
  const labels = (_: number, key: string): Label => {
    if (key === 'register') return { dy: 40, dx: -1, text: <strong>{ui.built}</strong> };
    if (key === 'bought') return { dy: -130, dx: 1, text: <strong>{ui.bought}</strong> };
    const row = rows[ROW[key]];
    const text = <><strong>{row.app}</strong><span>{row.found}</span><small>{row.source}</small></>;
    if (key === 'found-helpdesk') return { dy: -110, dx: -1, text };
    const other = key === 'flag-callsense' ? 'flag-hrsuite' : 'flag-callsense';
    return { place: x(key) < x(other) ? 'left' : 'right', tone: 'flag', text };
  };
  const lines = (
    <>
      <p className="story-block">{ui.oneApp}</p>
      <p className="story-invented">{home(lang).sample.label}</p>
      <p className="story-legal" lang="en">{BEST_EFFORT}</p>
    </>
  );
  return { labels, lines };
}

export function ShadowStory({ lang }: { lang: Lang }) {
  const { why } = product(lang);
  const words = shadowWords(lang);
  const texts = [
    <><h2 id="bp-problem">{why.heading}</h2><p className="story-lead">{why.text}</p></>,
    ...why.points.map((p) => <><h3>{p.title}</h3><p>{p.body}</p></>),
  ];
  return (
    <Story
      lang={lang}
      id="why"
      name="story-sprint story-shadow"
      scene={scene}
      layout={LAYOUT}
      labels={words.labels}
      chapters={texts.map((text, state) => ({ content: <>{text}<MarkList scene={scene} state={state} labels={words.labels} /></> }))}
      strip={words.lines}
      under={() => words.lines}
      span={8}
    />
  );
}
