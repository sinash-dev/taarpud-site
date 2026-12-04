import type { CSSProperties } from 'react';
import { N_AFTER, getLayout, project } from './layout';

/**
 * Static 2D projection of the Obligation Compression Engine. Deterministic (same seeded layout as the WebGL
 * engine). Both states are always in the DOM; CSS crossfades them (transitions are zeroed under reduced motion).
 */
export function Fallback({ mode }: { mode: 'before' | 'after' }) {
  const { nodes, links } = getLayout();
  const P = nodes.map((n) => project(n.before, 135));
  const C = nodes.map((n) => (n.after ? project(n.after, 128) : null));
  // the pruned nodes, drifted outward, shown as ghosts in the After state
  const G = nodes.map((n) => project([n.before[0] + n.drift[0] * 0.7, n.before[1] + n.drift[1] * 0.7, n.before[2] + n.drift[2] * 0.7], 135));

  const order = nodes.map((_, i) => i).sort((a, b) => P[a].z - P[b].z);
  const fill = (i: number) => (nodes[i].beforeKind === 'amber' ? 'var(--amber, #d9a441)' : 'var(--bad)');
  const rad = (i: number, p: { s: number }) => nodes[i].r * 135 * 0.72 * p.s;

  // bounding box of the Before cluster (node discs included), so CSS can scale it to fill a portrait stage
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  P.forEach((p, i) => {
    const r = rad(i, p);
    x0 = Math.min(x0, p.x - r); x1 = Math.max(x1, p.x + r);
    y0 = Math.min(y0, p.y - r); y1 = Math.max(y1, p.y + r);
  });
  const fit = { '--ss-cx': ((x0 + x1) / 2).toFixed(1), '--ss-cy': ((y0 + y1) / 2).toFixed(1), '--ss-w': (x1 - x0).toFixed(1) } as CSSProperties;

  return (
    <svg
      className="ss-svg"
      style={fit}
      viewBox="0 0 1000 1000"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
      data-mode={mode}
    >
      <g className="ss-fit"><g className="ss-state ss-state-before">
        <g strokeWidth="1" strokeLinecap="round">
          {links.filter((l) => l.existed).map((l, k) => (
            <line
              key={k}
              x1={P[l.a].x} y1={P[l.a].y} x2={P[l.b].x} y2={P[l.b].y}
              stroke={fill(l.a)}
              strokeOpacity={0.14 + 0.14 * ((P[l.a].z + P[l.b].z) / 2 + 2.2) / 4.4}
            />
          ))}
        </g>
        {order.map((i) => (
          <circle
            key={i} cx={P[i].x} cy={P[i].y} r={rad(i, P[i]).toFixed(1)} fill={fill(i)}
            fillOpacity={0.55 + 0.4 * (P[i].z + 2.2) / 4.4}
          />
        ))}
      </g>
      <g className="ss-state ss-state-after">
        <g className="ss-ghosts">
        {nodes.map((n, i) => i >= N_AFTER && (
          <g key={i}>
            <circle cx={G[i].x} cy={G[i].y} r={(rad(i, G[i]) * 0.8).toFixed(1)} fill="none" stroke="var(--muted)" strokeOpacity="0.32" strokeWidth="1" strokeDasharray="2 3" />
          </g>
        ))}
        </g>
        <g className="ss-core">
        <g strokeWidth="1.4" strokeLinecap="round">
          {links.filter((l) => l.keep).map((l, k) => {
            const a = C[l.a]!, b = C[l.b]!;
            const gid = `ss-g-${l.a}-${l.b}`;
            return (
              <g key={k}>
                <defs>
                  <linearGradient id={gid} gradientUnits="userSpaceOnUse" x1={a.x} y1={a.y} x2={b.x} y2={b.y}>
                    <stop offset="0" stopColor={`var(--${nodes[l.a].afterKind})`} />
                    <stop offset="1" stopColor={`var(--${nodes[l.b].afterKind})`} />
                  </linearGradient>
                </defs>
                <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={`url(#${gid})`} strokeOpacity={0.45 + 0.45 * ((a.z + b.z) / 2 + 1.5) / 3} />
              </g>
            );
          })}
        </g>
        {nodes.slice(0, N_AFTER).map((n, i) => {
          const c = C[i]!;
          return (
            <g key={i}>
              <circle cx={c.x} cy={c.y} r={(n.rAfter * 128 * 0.95 * c.s).toFixed(1)} fill={`var(--${n.afterKind})`} />
              <circle cx={c.x} cy={c.y} r={(n.rAfter * 128 * 1.5 * c.s).toFixed(1)} fill="none" stroke={`var(--${n.afterKind})`} strokeOpacity="0.4" />
            </g>
          );
        })}
        </g>
      </g>
      </g>
    </svg>
  );
}
