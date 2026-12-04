import type { CSSProperties, ReactNode } from 'react';
import { Icon } from '../../components/companies/icons';
import type { IconName } from '../../components/companies/types';
import { PyramidMini } from '../../components/RiskPyramid';
import { Path, type PathNode } from '../../components/stage';
import { TIER_BY_KEY } from '../../data/euTiers';
import { fwColor } from '../../data/fwKind';
import { FW_LIST } from '../../data/fwList';
import { TIERS } from '../../data/risks';
import type { Slide } from '../../data/workshop';
import { url } from '../../lib/util';
import { AGENDA, splitLead } from './learnLogic';
import './workshopVisuals.css';

/** Slides whose bullet points are drawn as the picture itself instead of a plain list. */
export const POINTS_IN_SIDE = new Set<string>(['tiers', 'bias', 'cards']);

/** A sentence with its lead-in set in bold. The text is the same as the sentence: `lead + rest`. */
function Lead({ text }: { text: string }) {
  const s = splitLead(text);
  return s ? <><b>{s.lead}</b>{s.rest}</> : <>{text}</>;
}

function IconBubble({ name, size = 24 }: { name: IconName; size?: number }) {
  return <span className="ws-ico" aria-hidden="true"><Icon name={name} size={size} /></span>;
}

/** The link of a task slide as a labelled card. Same link, same text; the card only gives it a picture. */
function LinkCard({ s, big }: { s: Slide; big?: boolean }) {
  if (!s.link) return null;
  return (
    <div className={`ws-linkcard${big ? ' ws-linkcard--big' : ''}`}>
      {s.icon && <IconBubble name={s.icon} size={big ? 32 : 24} />}
      <p className="ws-link"><a href={url(s.link.to)} target="_blank" rel="noopener">{s.link.label}<Icon name="external" size={16} className="ico-end" /></a></p>
    </div>
  );
}

/** The six timed activities of the hour, one after the other, in proportion to their minutes. Repeats the agenda bar: decoration. */
function Hour() {
  return (
    <ol className="ws-hour" aria-hidden="true">
      {AGENDA.map((a) => (
        <li key={a.slide} style={{ flexGrow: a.to - a.from }}>
          <span className="ws-hour-t">{a.from}–{a.to}</span>
          <span className="ws-hour-l">{a.label}</span>
        </li>
      ))}
    </ol>
  );
}

/** Each bullet point as a card with its own icon. The points are the visible text; the icons are decoration. */
function Cards({ s }: { s: Slide }) {
  return (
    <ul className="ws-cards">
      {(s.points ?? []).map((p, i) => (
        <li key={p}>
          <IconBubble name={s.icons?.[i] ?? 'check'} />
          <span><Lead text={p} /></span>
        </li>
      ))}
    </ul>
  );
}

/** The four EU levels: each point sits in a band of its level's colour, with the small ladder showing which rung it is. */
function Tiers({ s }: { s: Slide }) {
  return (
    <ul className="ws-tiers">
      {(s.points ?? []).map((p, i) => {
        const key = s.tiers?.[i];
        const t = key ? TIER_BY_KEY[key] : undefined;
        return (
          <li key={p} style={t ? ({ '--tier': t.color } as CSSProperties) : undefined}>
            {t && <PyramidMini tier={t.key} />}
            <span><Lead text={p} /></span>
          </li>
        );
      })}
    </ul>
  );
}

/** Three ways bias gets in, as steps on a path; the closing line of the slide stays a sentence below it. */
function Bias({ s }: { s: Slide }) {
  const pts = s.points ?? [];
  const steps = pts.slice(0, 3);
  const rest = pts.slice(3);
  const nodes: PathNode[] = steps.map((p, i) => ({ id: `b${i}`, label: <Lead text={p} />, icon: s.icons?.[i] }));
  return (
    <>
      <Path variant="sequence" label="Three ways bias gets in" nodes={nodes} className="ws-path" />
      {rest.map((p) => <p key={p} className="ws-callout">{p}</p>)}
    </>
  );
}

/** The four model families of the site, in their own colours. The task names them: decoration. */
function Families() {
  return (
    <ul className="ws-chips ws-chips--grid" aria-hidden="true">
      {TIERS.map((t) => <li key={t.id} style={{ '--chip': t.color } as CSSProperties}><span className="ws-chip-dot" />{t.label}</li>)}
    </ul>
  );
}

/** The three answers the slide asks for. The point names them: decoration. */
function Answers() {
  return (
    <ul className="ws-answers" aria-hidden="true">
      <li>Yes</li>
      <li>No</li>
      <li>It depends</li>
    </ul>
  );
}

/** The ten frameworks of the site, each in the colour of its kind. Decoration: the task sends people to the list. */
function Frameworks() {
  return (
    <ul className="ws-chips" aria-hidden="true">
      {FW_LIST.map((f) => <li key={f.id} style={{ '--chip': fwColor(f) } as CSSProperties}><span className="ws-chip-dot" />{f.short}</li>)}
    </ul>
  );
}

/** The three words of the take-away title, one per tile. The title says them: decoration. */
function Phrases({ s }: { s: Slide }) {
  const words = ['One system', 'One category', 'One check'];
  return (
    <ol className="ws-phrases" aria-hidden="true">
      {words.map((w, i) => <li key={w}><IconBubble name={s.icons?.[i] ?? 'check'} size={28} /><span>{w}</span></li>)}
    </ol>
  );
}

/** The right-hand column of a slide: the picture for its type and, when it has one, the link as a card. */
export function SlideSide({ s }: { s: Slide }): ReactNode {
  let visual: ReactNode = null;
  switch (s.visual) {
    case 'hour': visual = <Hour />; break;
    case 'cards': visual = <Cards s={s} />; break;
    case 'tiers': visual = <Tiers s={s} />; break;
    case 'bias': visual = <Bias s={s} />; break;
    case 'families': visual = <Families />; break;
    case 'answers': visual = <Answers />; break;
    case 'frameworks': visual = <Frameworks />; break;
    case 'phrases': visual = <Phrases s={s} />; break;
    default: visual = null;
  }
  return (
    <>
      {visual}
      <LinkCard s={s} big={s.visual === 'link'} />
    </>
  );
}
