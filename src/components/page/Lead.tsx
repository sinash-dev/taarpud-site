/**
 * The first screen of a sprint page: what it is, the one button, the page's picture in its first state, and under both
 * what leads here. Nothing is pinned and nothing waits for the scroll.
 */
import type { ReactNode } from 'react';

export function Lead({ eyebrow, muted, white, lead, cta, picture, finding }: {
  eyebrow: string;
  muted?: string;
  white: string;
  lead: string;
  cta: ReactNode;
  picture: ReactNode;
  finding?: ReactNode;
}) {
  return (
    <div className="bp-lead" data-tone="blue">
      <div className="bp-lead-grid" data-find={finding ? 'true' : undefined}>
        <div className="bp-lead-head">
          <p className="bp-eyebrow">{eyebrow}</p>
          <h1 id="bp-h1" className="bp-h1">
            {muted && <span className="bp-h1-muted">{muted}</span>}{muted && ' '}
            <span className="bp-h1-white">{white}</span>
          </h1>
        </div>
        <p className="bp-lead-text">{lead}</p>
        <div className="bp-lead-cta">{cta}</div>
        <div className="bp-lead-picture">{picture}</div>
        {finding && <div className="bp-lead-find">{finding}</div>}
      </div>
    </div>
  );
}
