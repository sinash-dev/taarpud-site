import { useMemo } from 'react';
import type { Answers } from '../../lib/classify';
import { graphBundle } from '../../lib/graph';
import { todayUtc } from '../../lib/graphCore';
import { applicableObligations, fromAnswers, groupByInstrument } from '../../lib/graphApplicability';
import { ReviewBadge } from '../../components/ReviewBadge';
import { Pips } from '../register/Pip';
import { dateChip, roleChip, stripModel } from './stripModel';
import './verdictStrip.css';

/**
 * Verdict strip (V-03), loaded lazily like the list it summarises (it reads the same Obligation Graph data).
 * Sentence first, then the date and role chips, then one pip per entry grouped by law. The ladder position is the
 * marker beside the verdict above; the full list stays below the result. Pips are plain, not focusable, hidden from
 * assistive technology: every number is also text.
 */
export default function VerdictStrip({ answers, verdict, euFrom, today: fixedToday }: { answers: Answers; verdict: string; euFrom?: string; today?: string }) {
  const today = fixedToday ?? todayUtc();
  const model = useMemo(() => {
    const { profile } = fromAnswers(answers);
    return stripModel(groupByInstrument(applicableObligations(profile, today, graphBundle())), verdict);
  }, [answers, verdict, today]);
  if (!model) return null;
  const chips = [dateChip(euFrom, today), roleChip(answers.role)].filter((c): c is string => !!c);
  return (
    <div className="vs">
      <p className="vs-sentence">{model.sentence}</p>
      {chips.length > 0 && <ul className="vs-chips">{chips.map((c) => <li key={c} className="vs-chip">{c}</li>)}</ul>}
      <ul className="vs-laws" aria-label="Obligations by law">
        {model.laws.map((l) => (
          <li key={l.id} className="vs-law">
            <span className="vs-name"><b>{l.name}</b> <ReviewBadge status={l.review} /></span>
            <Pips kinds={l.pips} />
            <span className="vs-count small muted">{l.inEffect} in effect, {l.upcoming} upcoming</span>
          </li>
        ))}
      </ul>
      <p className="vs-cap small muted">One pip is one entry in the Obligation Graph. Solid: in effect. Hatched: upcoming.</p>
    </div>
  );
}
