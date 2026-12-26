/**
 * Three stages, told by one large scene that the scroll drives, like the steps above: the block stands at a station, the
 * station's words beside it. Without movement the three stations are one picture over the three texts.
 */
import { Blocks } from '../scene/Picture';
import { STAGE_SCENE } from '../scene/stages';
import { Story, type StoryLayout } from '../scene/Story';
import type { Lang } from '../../i18n';

const LAYOUT: StoryLayout = {
  wide: (_, w, h) => ({ left: 24, top: h * 0.14, right: w - 48, bottom: h * 0.88 }),
  narrow: (_, w, h) => ({ left: 16, top: 10, right: w - 16, bottom: h - 12 }),
  legalFrom: 9,
};

export function Stages({ lang, heading, lead, list, inHouse }: {
  lang: Lang;
  heading: string;
  lead: string;
  list: { title: string; body: string }[];
  inHouse: { title: string; body: string };
}) {
  const chapters = list.map((s, i) => ({
    content: (
      <>
        {i === 0 && (
          <>
            <h2 id="stages-h">{heading}</h2>
            <p className="story-lead">{lead}</p>
            <Blocks className="stages-still" frame={STAGE_SCENE.frame(2)} />
          </>
        )}
        <p className="story-n">{i + 1}/{list.length}</p>
        <h3>{s.title}</h3>
        <p>{s.body}</p>
        {i === list.length - 1 && <p className="stages-own"><strong>{inHouse.title}</strong> {inHouse.body}</p>}
      </>
    ),
  }));
  return <Story lang={lang} id="stages" name="story-stages" scene={STAGE_SCENE} layout={LAYOUT} labels={() => undefined} chapters={chapters} strip={null} />;
}
