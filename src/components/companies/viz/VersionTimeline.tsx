import type { DemoChange, MovedDate } from '../../../lib/companiesDemo';
import { ReviewBadge } from '../../ReviewBadge';
import { SHOW_DRAFT_LABELS } from '../../../lib/draftLabels';
import { Figure } from './shared';
import { fmt, kindLabel, plural } from './labels';
import { Icon } from '../icons';

export interface VersionTimelineProps {
  versions: { version: string; asOf: string }[];
  events: DemoChange[];
  /** The delayed or amended event that moved a date, shown as a callout. */
  movedDate: MovedDate | null;
  /** Most events listed; the rest are in the table. Default 6. */
  max?: number;
  isPlaceholder?: boolean;
  caption?: string;
}

export function VersionTimeline({ versions, events, movedDate, max = 6, isPlaceholder, caption }: VersionTimelineProps) {
  const shown = events.slice(0, max);
  const more = events.length - shown.length;
  const text = caption ?? 'Each graph version is a dated snapshot. Change events record what moved between snapshots, and the callout shows an event that shifted a date.';
  const empty = isPlaceholder || (versions.length === 0 && events.length === 0);
  return (
    <Figure
      title="Versions and change events"
      caption={text}
      className="fcv-vt"
      placeholder={isPlaceholder}
      table={!empty ? (
        <table className="fcv-table">
          <thead><tr><th scope="col">Published</th><th scope="col">Takes effect</th><th scope="col">Kind</th><th scope="col">Law</th><th scope="col">Event</th>{SHOW_DRAFT_LABELS && <th scope="col">Review</th>}</tr></thead>
          <tbody>
            {events.map((e) => (
              <tr key={e.id}>
                <td>{fmt(e.date)}</td><td>{e.effectiveDate ? fmt(e.effectiveDate) : 'Not stated'}</td><td>{kindLabel(e.kind)}</td><td>{e.shortName}</td>
                <th scope="row">{e.title}</th>{SHOW_DRAFT_LABELS && <td><ReviewBadge status={e.reviewStatus} /></td>}
              </tr>
            ))}
          </tbody>
        </table>
      ) : undefined}
    >
      {empty ? (
        <p className="fcv-empty">Versions and change events appear here with live data.</p>
      ) : (
        <div className="fcv-vt-grid">
          <ol className="fcv-vt-rail">
            {versions.map((v) => (
              <li key={v.version} className="fcv-vt-ver">
                <span className="fcv-vt-dot fcv-vt-dot-ver" aria-hidden="true" />
                <span><b>Graph version {v.version}</b><span className="fcv-muted">, as of {fmt(v.asOf)}</span></span>
              </li>
            ))}
            {shown.map((e) => (
              <li key={e.id} className={`fcv-vt-ev${e.movesDate ? ' fcv-vt-moves' : ''}`}>
                <span className="fcv-vt-dot" aria-hidden="true" />
                <span className="fcv-vt-date">{fmt(e.date)}</span>
                <span className="fcv-vt-main">
                  <span className="fcv-vt-meta">
                    <span className="fcv-pill fcv-pill-kind">{kindLabel(e.kind)}</span>
                    {e.movesDate && <span className="fcv-pill fcv-pill-moves"><Icon name="swap" size={14} className="ico-start" />Moves a date</span>}
                    <ReviewBadge status={e.reviewStatus} />
                  </span>
                  <span className="fcv-vt-title">{e.title}</span>
                  <span className="fcv-muted">{e.shortName}{e.relevantCount > 0 ? `, ${plural(e.relevantCount, 'duty', 'duties')} in this profile` : ''}</span>
                </span>
              </li>
            ))}
          </ol>
          {movedDate && (
            <aside className="fcv-vt-callout" aria-label="A date that moved">
              <p className="fcv-lead-in">A date that moved</p>
              <p className="fcv-vt-ctitle">{movedDate.title}</p>
              <dl className="fcv-vt-dl">
                <div><dt>Published</dt><dd>{fmt(movedDate.date)}</dd></div>
                <div><dt>Takes effect</dt><dd>{fmt(movedDate.effectiveDate)}</dd></div>
                <div><dt>Kind</dt><dd>{kindLabel(movedDate.kind)}</dd></div>
              </dl>
              <p className="fcv-vt-sum">{movedDate.summary}</p>
              <p className="fcv-muted"><a href={movedDate.sourceUrl} target="_blank" rel="noopener noreferrer">Source<span className="sr-only"> for {movedDate.title} (opens in a new tab)</span><Icon name="external" size={16} className="ico-end" /></a></p>
            </aside>
          )}
        </div>
      )}
      {!empty && more > 0 && <p className="fcv-more">and {more} older {more === 1 ? 'event' : 'events'} in the table</p>}
    </Figure>
  );
}
