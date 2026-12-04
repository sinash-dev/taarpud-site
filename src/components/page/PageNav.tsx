import { useRef } from 'react';
import { GRID, MAP } from '../logo-hub/layout';
import { entryOf, nextOf } from '../../data/flow';
import { useSectionTone } from '../../lib/scroll';
import { url, useRoute } from '../../lib/util';

/** The 11x11 voxel map drawn flat: frame and T cells as tiny squares, the current page's anchor cell solid. */
function MiniMark({ anchor }: { anchor?: { row: number; col: number } }) {
  const cells: JSX.Element[] = [];
  MAP.forEach((line, row) => {
    [...line].forEach((ch, col) => {
      if (ch !== 'F' && ch !== 'T') return;
      const on = !!anchor && anchor.row === row && anchor.col === col;
      cells.push(
        <rect key={`${row}-${col}`} x={col + 0.1} y={row + 0.1} width={0.8} height={0.8} fillOpacity={on ? 1 : 0.5} />,
      );
    });
  });
  return (
    <svg className="bp-mark" viewBox={`0 0 ${GRID} ${GRID}`} width="28" height="28" aria-hidden="true" focusable="false" fill="currentColor">
      {cells}
    </svg>
  );
}

/** Fixed, transparent top bar: Home, the mini mark (home too), and the next page in the chain. Its colour follows the section under it. */
export function PageNav() {
  const { path } = useRoute();
  const ref = useRef<HTMLElement>(null);
  useSectionTone(ref);
  const here = entryOf(path);
  const next = nextOf(path);
  return (
    <header className="bp-nav" ref={ref} data-tone="blue">
      <a className="bp-nav-link bp-nav-home" href={url('/')}><span aria-hidden="true">←</span>Home</a>
      <a className="bp-nav-mark" href={url('/')} aria-label="Taarpud, home">
        <MiniMark anchor={here?.anchor} />
      </a>
      <a className="bp-nav-link bp-nav-next" href={url(next.path)} rel="next">{next.title}<span aria-hidden="true">→</span></a>
    </header>
  );
}
