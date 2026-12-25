/** A white section: the heading at the left, what it says beside it, and the points side by side, all open. */
import type { ReactNode } from 'react';

export function Points({ headingId, heading, text, points, children }: {
  headingId: string;
  heading: string;
  text: string;
  points: { title: string; body: string }[];
  children?: ReactNode;
}) {
  return (
    <section className="bp-points" data-tone="white" aria-labelledby={headingId}>
      <div className="bp-wrap">
        <div className="bp-split">
          <h2 id={headingId} className="bp-h2">{heading}</h2>
          <p className="bp-intro">{text}</p>
        </div>
        <ul className="bp-point-list" data-n={points.length}>
          {points.map((p) => (
            <li key={p.title}>
              <h3>{p.title}</h3>
              <p>{p.body}</p>
            </li>
          ))}
        </ul>
        {children}
      </div>
    </section>
  );
}
