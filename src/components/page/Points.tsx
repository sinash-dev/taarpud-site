/** Three points as free text in large type: no cards, a hairline between them. */
import type { ReactNode } from 'react';

export function Points({ headingId, heading, text, points, tone = 'white', picture }: {
  headingId: string;
  heading: string;
  text?: string;
  points: { title: string; body: string }[];
  /** `white` reads down the page, `blue` leads into the pinned scene */
  tone?: 'white' | 'blue';
  /** a picture of blocks beside the points; without one the titles stand beside their texts */
  picture?: ReactNode;
}) {
  return (
    <section className="bp-points sp-says" data-tone={tone} data-picture={picture ? 'true' : undefined} aria-labelledby={headingId}>
      <div className="bp-wrap">
        <div className="sp-says-head">
          <h2 id={headingId} className="bp-h2">{heading}</h2>
          {text && <p className="bp-intro">{text}</p>}
        </div>
        <ul>
          {points.map((p) => (
            <li key={p.title}>
              <h3>{p.title}</h3>
              <p>{p.body}</p>
            </li>
          ))}
        </ul>
        {picture && <div className="sp-says-picture">{picture}</div>}
      </div>
    </section>
  );
}
