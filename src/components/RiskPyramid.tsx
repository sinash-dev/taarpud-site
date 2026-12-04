/**
 * The EU AI Act risk levels as one ladder (G-04): four equal rows from most to least restricted, then the two
 * categories that sit outside the levels. Each row is a native disclosure fed by `EU_TIERS` verbatim (when, covers,
 * duties, fine, references) plus the linked examples. No width encodes a share. The file keeps its old name; the
 * pyramid, the tabs, the bar and the cards it replaces are gone.
 */
import type { ReactNode } from 'react';
import { EU_TIERS, TIER_BY_KEY, type TierKey } from '../data/euTiers';
import { Disclosure } from './ui/Disclosure';
import { LadderGlyph } from './ui/Ladder';
import { RiskSlabs, TierDates } from './RiskSlabs';
import { holdsKeyFact } from './ui/logic';
import { todayUtc } from '../lib/graphCore';
import { url } from '../lib/util';
import './riskLadder.css';

/** Small marker: where one system sits, for result cards and the register. Equal rungs, the level filled. */
export function PyramidMini({ tier }: { tier: TierKey | null }) {
  if (!tier) return null;
  return (
    <span className="pyr-mini" role="img" aria-label={`EU AI Act risk level: ${TIER_BY_KEY[tier].label}`}>
      <LadderGlyph rungs={EU_TIERS.length} at={EU_TIERS.findIndex((t) => t.key === tier)} />
    </span>
  );
}

export interface LadderExample { id: string; app: string }
/** One category of the guide (`Framework.cats`) with its linked examples. */
export interface LadderCat { id: string; label: string; color: string; desc: string; examples: LadderExample[] }

const countWords = (n: number) => `${n} ${n === 1 ? 'example' : 'examples'}`;

function Examples({ items }: { items: LadderExample[] }) {
  if (items.length === 0) return null;
  return <p className="small rl-ex"><b>Examples here:</b> {items.map((e, k) => <span key={e.id}>{k ? ' · ' : ''}<a href={url(`/model/${e.id}`)}>{e.app}</a></span>)}</p>;
}

function Row({ id, label, color, rule, count, status, glyph, open, children }: { id: string; label: string; color: string; rule?: string; count: number; status?: ReactNode; glyph?: number; open: boolean; children: ReactNode }) {
  return (
    <li className="rl-row">
      <Disclosure
        id={id}
        as="h4"
        open={open}
        className="rl-disc"
        summary={(
          <span className="rl-head">
            {glyph !== undefined && <span className="rl-glyph"><LadderGlyph rungs={EU_TIERS.length} at={glyph} /></span>}
            <span className="swatch" style={{ background: color }} aria-hidden="true" />
            <span className="rl-name">{label}</span>
            {rule && <span className="rl-rule">{rule}</span>}
            {status}
          </span>
        )}
        count={countWords(count)}
      >
        {children}
      </Disclosure>
    </li>
  );
}

export function RiskLadder({ cats, total, today = todayUtc() }: { cats: LadderCat[]; total: number; today?: string }) {
  const byId = new Map(cats.map((c) => [c.id, c]));
  const outside = cats.filter((c) => !EU_TIERS.some((t) => t.key === c.id));
  return (
    <div className="rl">
      <p className="muted small rl-hint">Higher up means more restrictions. Choose a level to see what it covers, when it applies and what it requires.</p>
      <RiskSlabs today={today} />
      <p className="muted small g-intro">How the {total} examples on this site are distributed:</p>
      <ol className="rl-list" aria-label="Risk levels, from most to least restricted">
        {EU_TIERS.map((t, i) => {
          const c = byId.get(t.key);
          const open = holdsKeyFact(t.when, t.covers, c?.desc, t.fine, t.refs, ...t.duties);
          return (
            <Row key={t.key} id={`level-${t.key}`} label={t.label} color={t.color} rule={t.rule} count={c?.examples.length ?? 0} glyph={i} open={open} status={<TierDates tier={t} today={today} />}>
              <p className="rl-when"><b>When:</b> {t.when}</p>
              <p className="muted">{t.covers}</p>
              {c && <p>{c.desc}</p>}
              <ul className="rl-duties">{t.duties.map((d) => <li key={d}>{d}</li>)}</ul>
              <p className="small"><b>Fines:</b> {t.fine} <span className="muted">({t.refs})</span></p>
              {c && <Examples items={c.examples} />}
            </Row>
          );
        })}
      </ol>
      {outside.length > 0 && (
        <>
          <p className="rl-sep small muted">Outside the four levels</p>
          <ul className="rl-list rl-list--outside" aria-label="Categories outside the levels">
            {outside.map((c) => (
              <Row key={c.id} id={`level-${c.id}`} label={c.label} color={c.color} count={c.examples.length} open={holdsKeyFact(c.desc)}>
                <p>{c.desc}</p>
                <Examples items={c.examples} />
              </Row>
            ))}
          </ul>
        </>
      )}
      <p className="small muted">General-purpose AI models, such as large language models, have their own set of duties since 2 August 2025, alongside the levels. For SMEs and start-ups each fine is capped at the lower of the two amounts; the same applies to small mid-cap companies, except for banned practices (Art. 99(6) and (6a)).</p>
    </div>
  );
}
