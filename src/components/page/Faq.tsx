import type { SprintPage } from '../../data/sprintTypes';
import { Accordion } from './Accordion';

/** White FAQ, the same accordion rows as Cards with ink-on-white hairlines. */
export function Faq({ page }: { page: SprintPage }) {
  const { faq } = page;
  return (
    <section className="bp-faq" data-tone="white" aria-labelledby="bp-faq">
      <div className="bp-wrap bp-narrow">
        <p className="bp-kicker bp-center">{faq.kicker}</p>
        <h2 id="bp-faq" className="bp-statement bp-center"><span className="bp-ink">{faq.heading}</span></h2>
        <Accordion rows={faq.items.map((f) => ({ title: f.q, body: f.a }))} />
      </div>
    </section>
  );
}
