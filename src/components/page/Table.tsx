import { useRef } from 'react';
import type { SprintPage } from '../../data/sprintTypes';
import { useReveal } from '../../lib/scroll';

/** Deliverables as a hairline table on white; rows fade up as they enter. */
export function Table({ page }: { page: SprintPage }) {
  const { deliverables } = page;
  const ref = useRef<HTMLTableSectionElement>(null);
  useReveal(ref);
  return (
    <section className="bp-table" data-tone="white" aria-labelledby="bp-deliv">
      <div className="bp-wrap">
        <p className="bp-kicker">{deliverables.kicker}</p>
        <h2 id="bp-deliv" className="bp-statement"><span className="bp-ink">{deliverables.heading}</span></h2>
        <table className="bp-tbl">
          <thead>
            <tr><th scope="col">Deliverable</th><th scope="col">What it is</th></tr>
          </thead>
          <tbody ref={ref}>
            {deliverables.items.map((d) => (
              <tr key={d.title} data-reveal-item>
                <th scope="row">{d.title}</th>
                <td>{d.body}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
