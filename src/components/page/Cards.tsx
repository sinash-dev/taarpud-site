import type { SprintPage } from '../../data/sprintTypes';
import { Accordion } from './Accordion';
import { splitFirstSentence } from './util';

/** The problem points as accordion rows on blue; the first is open. Heading white, the first sentence of the body muted. */
export function Cards({ page }: { page: SprintPage }) {
  const { problem, proof } = page;
  const [lead, rest] = splitFirstSentence(problem.body[0] ?? '');
  const more = [rest, ...problem.body.slice(1)].filter(Boolean);
  return (
    <section className="bp-cards" data-tone="blue" aria-labelledby="bp-problem">
      <div className="bp-wrap">
        <p className="bp-kicker">{problem.kicker}</p>
        <h2 id="bp-problem" className="bp-statement">
          <span className="bp-white">{problem.heading}</span>
        </h2>
        {lead && <p className="bp-statement-muted">{lead}</p>}
        {more.map((t) => <p key={t} className="bp-cards-more">{t}</p>)}
        <Accordion openFirst rows={problem.points.map((p, i) => ({ title: p.title, meta: String(i + 1).padStart(2, '0'), body: p.body }))} />
        <ul className="bp-proof" aria-label="At a glance">
          {proof.map((p) => <li key={p}>{p}</li>)}
        </ul>
      </div>
    </section>
  );
}
