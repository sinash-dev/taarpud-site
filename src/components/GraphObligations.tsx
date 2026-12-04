import { useMemo } from 'react';
import { fmtDate } from '../data/site';
import type { Answers } from '../lib/classify';
import { graphBundle, graphMeta, instruments } from '../lib/graph';
import { todayUtc } from '../lib/graphCore';
import { applicableObligations, fromAnswers, groupByInstrument, uncoveredMarketNames, usStateLaws, warningText, WARNING_US } from '../lib/graphApplicability';
import { ReviewBadge } from './ReviewBadge';
import { Icon } from './companies/icons';

const list = (a: string[]) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} or ${a[a.length - 1]}`);

/** Loaded lazily, so the full graph JSON is fetched only when a result is shown. */
export default function GraphObligations({ answers, today: fixedToday }: { answers: Answers; today?: string }) {
  const { today, groups, warnings, total, uncovered } = useMemo(() => {
    const today = fixedToday ?? todayUtc();
    const { profile, warnings } = fromAnswers(answers);
    const items = applicableObligations(profile, today, graphBundle());
    return { today, warnings, groups: groupByInstrument(items), total: items.length, uncovered: uncoveredMarketNames(profile.markets, instruments()) };
  }, [answers, fixedToday]);
  const meta = graphMeta();
  const coveredChosen = answers.where.filter((w) => w !== 'us').length - uncovered.length;
  const us = answers.where.includes('us');
  const other = warnings.filter((w) => w !== WARNING_US);
  return (
    <section className="card card-pad graph-obl" aria-labelledby="graph-obl-h">
      <h3 id="graph-obl-h">Obligations and dates (from the Obligation Graph)</h3>
      <p className="small">This list is indicative. It was drafted with AI help, has not been reviewed by a person, and is not legal advice.</p>
      <p className="small muted">Graph version {meta.graphVersion}, as of {fmtDate(meta.asOf)}. Dates are checked against {fmtDate(today)}. ISO/IEC 42001 and the NIST AI RMF are voluntary, so they are not listed.</p>
      {us && <p className="small" role="note"><b>US: refine the state for state laws.</b> The graph covers {usStateLaws(instruments()).join(', ')}. Each needs a state, which this classifier does not ask for, so none is shown.</p>}
      {uncovered.length > 0 && <p className="small" role="note">The Obligation Graph does not cover {list(uncovered)} yet.</p>}
      {other.map((w) => <p key={w} className="small" role="note">{warningText(w)}</p>)}
      {total === 0 ? (
        <p>{coveredChosen > 0 || uncovered.length === 0 ? 'No obligations in the graph apply to these answers.' : null}</p>
      ) : (
        <>
          <p className="small">{total} obligation{total === 1 ? '' : 's'} in {groups.length} instrument{groups.length === 1 ? '' : 's'}.</p>
          {groups.map((g) => (
            <details key={g.instrument.id} className="graph-grp">
              <summary>
                <b>{g.instrument.shortName}</b> <ReviewBadge status={g.instrument.review.status} />
                <span className="small muted">{g.items.length} obligation{g.items.length === 1 ? '' : 's'}: {g.inEffect} in effect, {g.upcoming} upcoming</span>
              </summary>
              <ul>
                {g.items.map(({ obligation: o, status }) => (
                  <li key={o.id}>
                    <b>{o.title}</b>
                    <div className="small muted">
                      {o.provisionRefs.length > 0 && <>{o.provisionRefs.join(', ')}. </>}
                      {status === 'in_effect' ? `In effect since ${fmtDate(o.effectiveFrom)}` : `Applies from ${fmtDate(o.effectiveFrom)}`}
                      {o.effectiveUntil ? `. Ends ${fmtDate(o.effectiveUntil)}` : ''}
                      {'. '}
                      <a href={o.sourceUrl} target="_blank" rel="noopener noreferrer">Source<span className="sr-only"> for {o.title} (opens in a new tab)</span><Icon name="external" size={16} className="ico-end" /></a>
                    </div>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </>
      )}
    </section>
  );
}
