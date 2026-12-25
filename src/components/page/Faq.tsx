import { Accordion } from './Accordion';

/** White questions beside their heading, as hairline rows that open. */
export function Faq({ heading, items }: { heading: string; items: { q: string; a: string }[] }) {
  return (
    <section className="bp-faq" data-tone="white" aria-labelledby="bp-faq">
      <div className="bp-wrap bp-aside">
        <h2 id="bp-faq" className="bp-h2">{heading}</h2>
        <Accordion rows={items.map((f) => ({ title: f.q, body: <p>{f.a}</p> }))} />
      </div>
    </section>
  );
}
