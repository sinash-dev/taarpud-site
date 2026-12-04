import type { CSSProperties } from 'react';
import { Icon } from '../../components/companies/icons';
import { SEV } from '../../data/palette';
import type { RISKS, TIERS } from '../../data/risks';
import { ringSegments } from './basicsLogic';
import './basicsFigures.css';

type Risk = (typeof RISKS)[number];
type Tier = (typeof TIERS)[number];

/* ---------------------------------------------------------------- the pipeline, running down (below 640 px) */

/**
 * The same five stages as the diagram, one under the other, for narrow screens. The stage that the chosen safeguard
 * stage points at says so in words ("Risk enters here") as well as in colour.
 */
export function PipelineDown({ pipe, hot }: { pipe: readonly { t: string; d: string }[]; hot: number }) {
  return (
    <ol className="bas-vp" aria-label="Data, training, model, prediction, decision" style={{ '--sev': SEV.severe } as CSSProperties}>
      {pipe.map((p, i) => (
        <li key={p.t} className={`bas-vp-li ${i === hot ? 'on' : ''}`}>
          <span className="bas-vp-n" aria-hidden="true">{i + 1}</span>
          <span className="bas-vp-body">
            <b>{p.t}</b>
            <span className="bas-vp-d">{p.d}</span>
            {i === hot && <span className="bas-vp-flag"><Icon name="alert" size={16} />Risk enters here</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}

/* ---------------------------------------------------------------- the risk stages as cards (below 640 px) */

export interface StageRow { s: string; what: string; ex: string; fix: string }

/** The stage table as one card per stage, with all four fields, for narrow screens. The table has the same text. */
export function StageCards({ rows }: { rows: readonly StageRow[] }) {
  return (
    <ul className="bas-sc" aria-label="Risk stages">
      {rows.map((r) => (
        <li key={r.s} className="card bas-sc-card">
          <h3>{r.s}</h3>
          <dl>
            <dt className="label">What goes wrong</dt><dd>{r.what}</dd>
            <dt className="label">Example</dt><dd className="muted">{r.ex}</dd>
            <dt className="label">Typical safeguard</dt><dd>{r.fix}</dd>
          </dl>
        </li>
      ))}
    </ul>
  );
}

/* ---------------------------------------------------------------- the eight kinds of harm as a ring */

/**
 * A ring of eight equal segments in the eight colours of the harm key. Equal on purpose: no segment is wider for being more
 * common or more serious. Each segment carries its number, and the list beside the ring gives each kind the same number and
 * its name, so the picture never leans on colour alone. The ring is decoration; the list is the content.
 */
export function HarmRing({ risks }: { risks: readonly Risk[] }) {
  const seg = ringSegments(risks.length, 120, 120, 112, 62);
  return (
    <svg className="bas-ring" viewBox="0 0 240 240" aria-hidden="true" focusable="false">
      {seg.map((s, i) => (
        <g key={risks[i].key}>
          <path d={s.d} fill={risks[i].color} />
          <circle cx={s.mid.x} cy={s.mid.y} r={14} fill="var(--paper)" />
          <text x={s.mid.x} y={s.mid.y} textAnchor="middle" dominantBaseline="central" fontSize={15} className="bas-ring-n">{i + 1}</text>
        </g>
      ))}
    </svg>
  );
}

/* ---------------------------------------------------------------- the four families as a ladder */

/**
 * Four equal steps, the first family at the bottom and the last at the top, each in the colour of its family. The steps
 * are all the same size: the ladder only shows the order the text already gives ("more capable and more independent").
 * In the page the list is in reading order, first to last; the ladder is drawn upwards with CSS.
 */
export function FamilyLadder({ tiers }: { tiers: readonly Tier[] }) {
  return (
    <figure className="bas-lad">
      <ol className="bas-lad-steps" aria-label="AI families, from the first to the last">
        {tiers.map((t, i) => (
          <li key={t.id} className="bas-lad-step" style={{ '--c': t.color, '--i': i } as CSSProperties}>
            <span className="bas-lad-n" aria-hidden="true">{i + 1}</span>
            <span>{t.label}</span>
          </li>
        ))}
      </ol>
      <figcaption className="bas-lad-cap small muted">More capable and more independent</figcaption>
    </figure>
  );
}
