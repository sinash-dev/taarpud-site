import type { CSSProperties, ReactNode } from 'react';
import { Icon, WHO_ICON, WHO_LABEL } from '../companies/icons';
import type { IconName, Who } from '../companies/types';
import { Link } from '../Link';
import { PATH_WORD, type PathState } from './logic';
import { useDrawOnce } from './useStageMotion';
import './path.css';

export interface PathNode {
  id: string;
  label: ReactNode;
  /** Needed for `variant="progress"`; a `sequence` ignores it. */
  state?: PathState;
  /** Who does the step, for a process with You / Together / Us lanes. */
  who?: Who;
  /** A short line under the label (minutes, a type, an output). */
  meta?: ReactNode;
  /** An internal route the label links to. Without it the label is plain text. */
  to?: string;
  /** Overrides the marker icon (the default shows the state). */
  icon?: IconName;
}

const STATE_ICON: Record<PathState, IconName> = { done: 'check', next: 'arrow', todo: 'circle' };

/**
 * A path of steps: a marker per step on a line, in reading order. The state of each step is told three ways: the shape
 * of its marker, the word "Next step" beside the next one, and a screen-reader word on every one. The line is
 * decoration: every step is an ordinary list item with its own text and link. It is vertical on narrow screens; with
 * `orientation="horizontal"` it runs across from 860 px up. The line draws once when the path first scrolls into view
 * (not with reduced motion, not while motion is paused).
 */
export function Path({ nodes, label, orientation = 'vertical', variant = 'progress', className }: {
  nodes: PathNode[];
  /** Accessible name of the list. */
  label: string;
  orientation?: 'vertical' | 'horizontal';
  /**
   * `progress` (default): each step is done, next or to do, and says so. `sequence`: the steps are only in order, such as
   * "how it works": the marker is the step number, nothing is called done or to do, and the line is plain.
   */
  variant?: 'progress' | 'sequence';
  className?: string;
}) {
  const [ref, draw] = useDrawOnce<HTMLOListElement>();
  const seq = variant === 'sequence';
  return (
    <ol ref={ref} className={['pth', orientation === 'horizontal' ? 'pth--h' : '', seq ? 'pth--seq' : '', className].filter(Boolean).join(' ')} aria-label={label} data-draw={draw === 'idle' ? undefined : draw}>
      {nodes.map((n, i) => {
        const state: PathState = seq ? 'todo' : n.state ?? 'todo';
        return (
        <li key={n.id} className={seq ? 'pth-li pth-li--seq' : `pth-li pth-li--${state}`} style={{ '--i': i } as CSSProperties}>
          <span className="pth-mark" aria-hidden="true">{seq && !n.icon ? <span className="pth-num">{i + 1}</span> : <Icon name={n.icon ?? STATE_ICON[state]} size={14} />}</span>
          <span className="pth-body">
            <span className="pth-label">{n.to ? <Link to={n.to}>{n.label}</Link> : n.label}</span>
            {!seq && (
            <span className="pth-state">
              <span className="sr-only">{PATH_WORD[state]}. </span>
              {state === 'next' && <b className="pth-next" aria-hidden="true">{PATH_WORD.next}</b>}
            </span>
            )}
            {n.meta != null && <span className="pth-meta">{n.meta}</span>}
            {n.who && <span className="pth-who"><Icon name={WHO_ICON[n.who]} size={14} />{WHO_LABEL[n.who]}</span>}
          </span>
        </li>
        );
      })}
    </ol>
  );
}
