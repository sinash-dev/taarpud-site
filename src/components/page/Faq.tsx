import { Accordion } from './Accordion';

/** White questions beside their heading, as hairline rows that open. */
export function Faq({ heading, items, more }: {
  heading: string;
  items: { q: string; a: string }[];
  /** the first `show` rows stand open to view, the others behind one line with this label */
  more?: { label: string; show: number };
}) {
  const rows = items.map((f) => ({ title: f.q, body: <p>{f.a}</p> }));
  const shown = more?.show ?? rows.length;
  return (
    <section className="bp-faq" data-tone="white" aria-labelledby="bp-faq">
      <div className="bp-wrap bp-aside">
        <h2 id="bp-faq" className="bp-h2">{heading}</h2>
        <div>
          <Accordion rows={rows.slice(0, shown)} />
          {more && rows.length > shown && (
            <details className="bp-more">
              <summary>{more.label}</summary>
              <Accordion rows={rows.slice(shown)} />
            </details>
          )}
        </div>
      </div>
    </section>
  );
}
