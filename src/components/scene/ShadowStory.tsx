/**
 * "Why the inventory does not show it" as a pinned picture: the heading is state 0, then the four reasons two by two. The
 * texts are the copy's; the labels name the two groups and the page's three cases.
 */
import { product, words } from '../../content/pages';
import type { Lang } from '../../i18n';
import { REGISTER_SCENE as scene } from './register';
import { MarkList } from './SprintStory';
import { type Label, Story, type StoryLayout } from './Story';
import './scene.css';

/** the case of product(lang).cases.items behind each mark */
const CASE: Record<string, number> = { 'flag-hrsuite': 0, 'flag-meetivar': 1, 'ask-credit': 2 };

const LAYOUT: StoryLayout = {
  // the two red flags have their names at the top: the blocks keep below them
  wide: (s, w, h) => ({ left: 48, top: s === 2 ? 170 : 96, right: w - 72, bottom: h - 160 }),
  narrow: (_, w, h, foot) => ({ left: 16, top: 30, right: w - 16, bottom: h - foot - 14 }),
  maxScale: (_, h) => h / 13,
  // the example is invented from the first state on
  legalFrom: -1,
};

export function shadowWords(lang: Lang) {
  const w = words(lang);
  const { items } = product(lang).cases;
  const x = (key: string) => {
    const block = scene.marks(2).find((m) => m.key === key)!.block;
    return scene.frame(2).blocks[block].x;
  };
  const labels = (_: number, key: string): Label => {
    if (key === 'register') return { dy: 40, dx: -1, text: <strong>{w.onRegister}</strong> };
    if (key === 'bought') return { dy: -130, dx: 1, text: <strong>{w.notOnRegister}</strong> };
    if (key === 'found-procurement') return { dy: -110, dx: -1, text: <><strong>Procurement chat</strong><span>{w.ai}</span><small>{w.inHouse}</small></> };
    const c = items[CASE[key]];
    const text = <><strong>{c.application}</strong><span>{c.status}</span><small>{c.origin}</small></>;
    if (key === 'ask-credit') return { dy: 60, dx: 1, tone: 'ask', text };
    const other = key === 'flag-meetivar' ? 'flag-hrsuite' : 'flag-meetivar';
    return { place: x(key) < x(other) ? 'left' : 'right', tone: 'flag', text };
  };
  const lines = (
    <>
      <p className="story-block">{w.block}</p>
      <p className="story-invented">{w.sample}</p>
    </>
  );
  return { labels, lines };
}

export function ShadowStory({ lang }: { lang: Lang }) {
  const { why } = product(lang);
  const words_ = shadowWords(lang);
  const point = (p: { title: string; body: string }) => <div key={p.title} className="story-reason"><h3>{p.title}</h3><p>{p.body}</p></div>;
  const texts = [
    <h2 id="bp-problem">{why.heading}</h2>,
    <>{why.points.slice(0, 2).map(point)}</>,
    <>{why.points.slice(2).map(point)}</>,
  ];
  return (
    <Story
      lang={lang}
      id="why"
      name="story-sprint story-shadow"
      scene={scene}
      layout={LAYOUT}
      labels={words_.labels}
      chapters={texts.map((text, state) => ({ content: <>{text}<MarkList scene={scene} state={state} labels={words_.labels} /></> }))}
      strip={words_.lines}
      under={() => words_.lines}
      span={8}
    />
  );
}
