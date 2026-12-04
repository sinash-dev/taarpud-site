import type { ReactNode } from 'react';
import './progressRing.css';

/**
 * A flat progress ring: the arc covers `fill` (0 to 1) of the circle. No animation, so it prints and respects reduced
 * motion. Decoration only: whatever it shows is also written as text beside it, so it is hidden from assistive technology.
 * `children` sit in the middle (an icon or a short count).
 */
export function ProgressRing({ fill, size = 40, stroke = 4, color = 'var(--accent)', dashed = false, children }: {
  fill: number;
  size?: number;
  stroke?: number;
  /** colour of the arc: a token or a themed category colour */
  color?: string;
  /** draw the empty track dashed (nothing started yet) */
  dashed?: boolean;
  children?: ReactNode;
}) {
  const r = size / 2 - stroke / 2;
  const c = 2 * Math.PI * r;
  const f = Math.min(1, Math.max(0, fill));
  return (
    <span className="pring" style={{ inlineSize: size, blockSize: size }} aria-hidden="true">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} focusable="false">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line-strong)" strokeWidth={dashed ? 1.5 : stroke} strokeDasharray={dashed ? '3 4' : undefined} opacity={dashed ? 1 : 0.45} />
        {f > 0 && (
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="butt" transform={`rotate(-90 ${size / 2} ${size / 2})`} strokeDasharray={`${c * f} ${c}`} />
        )}
      </svg>
      {children != null && <span className="pring-mid">{children}</span>}
    </span>
  );
}
