/* Parts the three offer pages share (assessment, trust kit, API). Each follows a rule of spec 3.4 or 4.7. */
import { Fragment, type ReactNode } from 'react';
import { FOUNDING_PRICE_NOTE, PAYMENT_NOTE, VAT_NOTE } from '../../data/site';
import { marketLabel } from '../../lib/companiesDemo';
import type { Demo } from '../../lib/companiesDemo';
import { ReviewBadge } from '../ReviewBadge';
import { Disclosure } from '../ui/Disclosure';
import { Status } from '../ui/Status';
import { Entry, EntryList } from '../ui/Entry';
import { holdsKeyFact } from '../ui/logic';
import { DraftBadge, GraphMissingNote, IllustrativeBadge } from './Notes';
import { RichText } from './RichText';
import { useScrollable } from './useDeepLink';
import type { DeliverableItem, SituationItem, StoryContent } from './types';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Situations and statements as ruled entries: a number in the margin, the title, the full text. */
export function ItemEntries({ items, label }: { items: (SituationItem | DeliverableItem)[]; label: string }) {
  return (
    <EntryList ordered label={label}>
      {items.map((s, n) => (
        <Entry key={s.id} reference={n + 1} title={s.title}><RichText text={s.body} /></Entry>
      ))}
    </EntryList>
  );
}

/** The sentences that hold for every price, in full, as one line under a price block (O-05). Removes none elsewhere. */
export const PRICE_CAVEATS = [`${FOUNDING_PRICE_NOTE}.`, `${cap(VAT_NOTE)}.`, `Fees are ${PAYMENT_NOTE}.`];

export function AppliesToEveryPrice() {
  return (
    <p className="fc-applies">
      <strong>Applies to every price.</strong> {PRICE_CAVEATS.join(' ')}
    </p>
  );
}

/** The paragraphs of a rich string, split at blank lines, so a page can show some and layer the others. Text is not changed. */
export const paragraphs = (rich: string): string[] => rich.split(/\n{2,}/).filter((p) => p.trim() !== '');

/**
 * The fictional example: the label, title, company and facts always show, with the first `shown` chapters. The other
 * chapters each sit in a disclosure. `layered` puts the company line, facts and every chapter in one disclosure (for
 * pages that show only the label and the lead). Keeps the `fc-story` and illustrative-label hooks.
 */
export function LayeredStory({ story, shown = 1, layered = false, summary = 'The story', children }: { story: StoryContent; shown?: number; layered?: boolean; summary?: string; children?: ReactNode }) {
  const head = (
    <>
      <p className="fc-story-co"><strong>{story.company}</strong>{story.tagline && <span className="muted"> · {story.tagline}</span>}</p>
      {story.facts && story.facts.length > 0 && (
        <dl className="fc-facts">
          {story.facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}
        </dl>
      )}
    </>
  );
  const open = story.chapters.slice(0, shown);
  const rest = story.chapters.slice(shown);
  const body = (
    <>
      {open.length > 0 && (
        <ol className="fc-chapters" start={1}>
          {open.map((c, n) => (
            <li key={c.id}>
              <span className="fc-chap-n" aria-hidden="true">{n + 1}</span>
              <div><p className="fc-chap-l">{c.label}</p><RichText text={c.body} /></div>
            </li>
          ))}
        </ol>
      )}
      {rest.map((c) => (
        <Disclosure key={c.id} as="span" summary={c.label} open={holdsKeyFact(c.body)}><RichText text={c.body} /></Disclosure>
      ))}
      {children}
    </>
  );
  return (
    <article className="card card-pad fc-story fc-story--layered" aria-labelledby={`story-${story.id}-h`}>
      <IllustrativeBadge />
      <h3 id={`story-${story.id}-h`}>{story.title}</h3>
      {layered ? (
        <Disclosure as="span" summary={summary} open={holdsKeyFact(...story.chapters.map((c) => c.body))}>{head}{body}</Disclosure>
      ) : <>{head}{body}</>}
    </article>
  );
}

/* ------------------------------------------------------------------ sample frames for the viewer */

/** The labels each frame carries in the viewer: the example ribbon, the illustrative label and, for graph data, the draft label. */
export function FrameLabels({ draft = false }: { draft?: boolean }) {
  return (
    <>
      <Status tone="none" label="Example output" />
      <IllustrativeBadge />
      {draft && <DraftBadge />}
    </>
  );
}

/** A frame's content: a labelled region that takes a keyboard stop only while it scrolls sideways. */
export function FrameBody({ label, children }: { label: string; children: ReactNode }) {
  const { ref, tabIndex } = useScrollable<HTMLDivElement>();
  return <div className="fc-fbody" role="region" aria-label={label} ref={ref} tabIndex={tabIndex}>{children}</div>;
}

/* ------------------------------------------------------------------ instruments (O-11) */

/** One set of column names for every table of instruments (assessment and API). */
export const INSTRUMENT_COLUMNS = { instrument: 'Instrument', place: 'Place', kind: 'Kind', duties: 'Duties', review: 'Review status', source: 'Source' } as const;

const words = (s: string) => s.replace(/_/g, ' ');

/**
 * The table of laws and standards in the graph, from the demo's coverage rows. One component for both pages: the same
 * columns, the same rows, stacked blocks below 860 px. `total` adds a closing row with the sum of the duties.
 */
export function InstrumentTable({ demo, caption, total, regionLabel }: { demo: Demo; caption: string; total?: string; regionLabel?: string }) {
  const rows = demo.coverage;
  if (rows.length === 0) return <GraphMissingNote />;
  const sum = rows.reduce((n, r) => n + r.obligationCount, 0);
  const split = new Map<string, number>();
  for (const r of rows) for (const x of r.reviewSplit) split.set(x.status, (split.get(x.status) ?? 0) + x.count);
  const C = INSTRUMENT_COLUMNS;
  return (
    <div className="fc-itable-wrap" role="region" aria-label={regionLabel ?? caption} tabIndex={0}>
      <table className="fc-itable">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            <th scope="col">{C.instrument}</th><th scope="col">{C.place}</th><th scope="col">{C.kind}</th>
            <th scope="col" className="fc-itable-num">{C.duties}</th><th scope="col">{C.review}</th><th scope="col">{C.source}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((c) => (
            <tr key={c.instrumentId}>
              <th scope="row">{c.shortName}<span className="fc-itable-sub">{c.name}</span></th>
              <td data-label={C.place}>{marketLabel(c.jurisdiction)}</td>
              <td data-label={C.kind}>{cap(c.bindingness)}</td>
              <td data-label={C.duties} className="fc-itable-num">{c.obligationCount}</td>
              <td data-label={C.review}>
                <ul className="fc-itable-split">
                  {c.reviewSplit.map((s) => <li key={s.status}>{s.count} {words(s.status)} <ReviewBadge status={s.status} /></li>)}
                </ul>
              </td>
              <td data-label={C.source}>
                {c.officialUrl
                  ? <a href={c.officialUrl} target="_blank" rel="noopener noreferrer" aria-label={`Official source for ${c.shortName} (opens in a new tab)`}>Official source</a>
                  : <span className="muted">Not linked</span>}
              </td>
            </tr>
          ))}
        </tbody>
        {total && (
          <tfoot>
            <tr>
              <th scope="row">{total}</th>
              <td data-label={C.place} className="fc-itable-empty" />
              <td data-label={C.kind} className="fc-itable-empty" />
              <td data-label={C.duties} className="fc-itable-num">{sum}</td>
              <td data-label={C.review}><ul className="fc-itable-split">{[...split.entries()].map(([st, n]) => <li key={st}>{n} {words(st)}</li>)}</ul></td>
              <td data-label={C.source} className="fc-itable-empty" />
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}

/** Names in one line, for a disclosure's summary. */
export const nameList = (names: string[]): ReactNode => names.map((n, i) => <Fragment key={n}>{i > 0 && ', '}{n}</Fragment>);
