import type { CSSProperties, MouseEvent } from 'react';
import { SEV } from '../../data/palette';
import type { Card } from '../../lib/classify';
import { LAW_NODE_H, lawMapLayout } from './lawMapModel';
import './lawMap.css';

const TONE: Record<Card['tone'], string> = { bad: SEV.severe, warn: SEV.high, ok: SEV.low, info: SEV.info };

/** Scroll to the entry and put keyboard focus on it, so the next Tab continues from there. */
function jump(e: MouseEvent<HTMLAnchorElement>, id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  e.preventDefault();
  const reduced = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  el.tabIndex = -1;
  el.focus({ preventScroll: true });
}

/**
 * The laws that apply, as one picture: the system at the centre, one node for each law or framework of the result, each
 * linking to its entry below. The nodes are one list of real links built from the result's own cards, so the same words
 * are read, tabbed and clicked at every width. From 860 px the nodes sit on either side of the system with lines drawn
 * to them (the lines are decoration and hidden from assistive technology); below that they are a list of chips.
 */
export function LawMap({ cards }: { cards: Pick<Card, 'id' | 'title' | 'tone'>[] }) {
  if (cards.length < 2) return null;
  const { nodes, height } = lawMapLayout(cards);
  return (
    <nav className="lm" aria-label="Laws that apply to this system" style={{ '--lm-h': `${height}px`, '--lm-node': `${LAW_NODE_H}px` } as CSSProperties}>
      <svg className="lm-lines" viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
        {nodes.map((n) => <line key={n.id} x1={n.side === 'start' ? 30 : 70} y1={n.y} x2="50" y2={height / 2} className="lm-line" />)}
      </svg>
      <p className="lm-hub">Your system</p>
      <ul className="lm-nodes">
        {nodes.map((n) => (
          <li key={n.id} className={`lm-li lm-li--${n.side}`} style={{ '--y': `${n.y}px`, '--lm-c': TONE[n.tone] } as CSSProperties}>
            <a className="lm-node" href={`#${n.target}`} onClick={(e) => jump(e, n.target)}>{n.title}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
