import type { ReactNode } from 'react';
import type { SprintPage } from '../../data/sprintTypes';
import { extProps } from './util';

/** Between Steps and Table, on black: the example's intro, note and lab link, plus any page-specific extras (`children`). */
export function Extras({ page, children }: { page: SprintPage; children?: ReactNode }) {
  const { example } = page;
  const lab = example.lab;
  return (
    <section className="bp-extras" id="example" data-tone="black" aria-labelledby="bp-example">
      <div className="bp-wrap">
        <p className="bp-kicker">{example.kicker}</p>
        <h2 id="bp-example" className="bp-statement"><span className="bp-white">{example.heading}</span></h2>
        <p className="bp-extras-lead">{example.intro}</p>
        {example.note && <p className="bp-extras-note">{example.note}</p>}
        {lab && (
          <p className="bp-extras-note">
            <a className="bp-link" href={lab.href} {...extProps(lab.href)}>
              {lab.label}
            </a>
          </p>
        )}
        {children}
      </div>
    </section>
  );
}
