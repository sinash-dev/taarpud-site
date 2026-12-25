/** A still SVG picture of blocks, from the same frame data the WebGL engine draws. */
import {
  type Box, type Frame, SHADE_FRONT, SHADE_SIDE, type Solid, bounds, css, project, sceneFrame, shade, solids, unseen,
} from './scene';

/** corners of the faces the camera sees (top, front, right side) and, for outline-only blocks, all twelve edges */
type P = [number, number, number];
const faces = (s: Solid): P[][] => [
  [[s.x1, s.y0, s.z0], [s.x1, s.y0, s.z1], [s.x1, s.y1, s.z1], [s.x1, s.y1, s.z0]],
  [[s.x0, s.y0, s.z1], [s.x1, s.y0, s.z1], [s.x1, s.y1, s.z1], [s.x0, s.y1, s.z1]],
  [[s.x0, s.y1, s.z0], [s.x1, s.y1, s.z0], [s.x1, s.y1, s.z1], [s.x0, s.y1, s.z1]],
];
const hidden = (s: Solid): P[][] => [
  [[s.x0, s.y0, s.z0], [s.x1, s.y0, s.z0]], [[s.x0, s.y0, s.z0], [s.x0, s.y0, s.z1]], [[s.x0, s.y0, s.z0], [s.x0, s.y1, s.z0]],
];

/** `span` is the least width the view shows, in block widths: a picture of one block must not be one huge face */
export function Blocks({ frame, label, className, span = 0, box }: {
  frame: Frame; label?: string; className?: string; span?: number;
  /** a fixed view, so that a changing picture does not jump */
  box?: Box;
}) {
  const { yaw, pitch } = frame.view;
  const towards = [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)];
  const depth = (s: Solid) => ((s.x0 + s.x1) * towards[0] + (s.y0 + s.y1) * towards[1] + (s.z0 + s.z1) * towards[2]) / 2;
  const points = (f: P[]) => f.map(([x, y, z]) => project(x, y, z, frame.view).map((n) => Math.round(n * 1000) / 1000).join(',')).join(' ');
  const b = box ?? bounds(frame);
  const pad = 0.08;
  const widen = Math.max(0, span - (b.right - b.left)) / 2;
  const heighten = Math.max(0, span * 0.6 - (b.bottom - b.top)) / 2;
  // what stands on something is drawn after it; side by side, the farther one first
  const order = (p: Solid, q: Solid) => (p.y0 >= q.y1 - 1e-6 ? 1 : q.y0 >= p.y1 - 1e-6 ? -1 : depth(p) - depth(q));
  const list = frame.blocks
    .flatMap((block, i) => (unseen(block) ? [] : solids(block).map((s, k) => ({ block, s, key: `${i}-${k}` }))))
    .sort((p, q) => order(p.s, q.s));
  return (
    <svg
      className={className}
      viewBox={[b.left - pad - widen, b.top - pad - heighten, b.right - b.left + 2 * (pad + widen), b.bottom - b.top + 2 * (pad + heighten)].map((n) => n.toFixed(3)).join(' ')}
      focusable="false"
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      {list.map(({ block, s, key }) => (
        <g key={key} stroke="#fff" strokeOpacity={Math.round(block.edge * 100) / 100} strokeWidth="1">
          {faces(s).map((f, n) => (
            <polygon
              key={n}
              points={points(f)}
              fill={css(shade(block.color, [SHADE_SIDE, SHADE_FRONT, 1][n], block.shadow))}
              fillOpacity={Math.round(block.fill * 100) / 100}
              vectorEffect="non-scaling-stroke"
            />
          ))}
          {block.fill === 0 && hidden(s).map((f, n) => <polyline key={`h${n}`} points={points(f)} fill="none" vectorEffect="non-scaling-stroke" />)}
        </g>
      ))}
    </svg>
  );
}

export const Still = ({ state, label, className }: { state: number; label?: string; className?: string }) => (
  <Blocks frame={sceneFrame(state)} label={label} className={className} />
);
