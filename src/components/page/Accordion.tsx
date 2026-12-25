import type { ReactNode } from 'react';

/** Hairline accordion rows on native <details>/<summary>. The section around it picks white-on-blue or ink-on-white styling. */
export function Accordion({ rows, openFirst = false }: { rows: { title: string; meta?: string; body: ReactNode }[]; openFirst?: boolean }) {
  return (
    <div className="bp-acc">
      {rows.map((r, i) => (
        <details key={r.title} className="bp-acc-row" open={openFirst && i === 0 ? true : undefined}>
          <summary>
            {r.meta && <span className="bp-acc-meta" aria-hidden="true">{r.meta}</span>}
            <span className="bp-acc-title">{r.title}</span>
            <svg className="bp-acc-chev" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M3 6l5 5 5-5" />
            </svg>
          </summary>
          <div className="bp-acc-body">{r.body}</div>
        </details>
      ))}
    </div>
  );
}
