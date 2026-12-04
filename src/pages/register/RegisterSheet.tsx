import { Fragment } from 'react';
import { longDate, type RegCat, type RegSystem } from '../../lib/register';
import { ladderAway } from '../../components/ui/ladderLogic';
import { Pips } from './Pip';
import { actionPips, actionsText } from './pips';
import { sheetModel } from './sheet';
import './sheet.css';

/**
 * Patterns for the eight categories. Print drops backgrounds, so the bar is SVG, drawn in the ink colour only: every
 * category differs by its pattern and by the word and count beside it, never by colour.
 */
const PAT: Record<RegCat, string> = { unassessed: 'dots', banned: 'solid', high: 'diag-up', 'gpai-systemic': 'cross', gpai: 'lines-h', limited: 'diag-down', minimal: 'lines-v', outside: 'none' };
const pid = (c: RegCat) => `rs-pat-${PAT[c]}`;
const fill = (c: RegCat) => (PAT[c] === 'solid' ? 'currentColor' : PAT[c] === 'none' ? 'none' : `url(#${pid(c)})`);

function PatternDefs() {
  return (
    <svg className="rs-defs" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="rs-pat-dots" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1" fill="currentColor" /></pattern>
        <pattern id="rs-pat-diag-up" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H4" stroke="currentColor" strokeWidth="1.6" /></pattern>
        <pattern id="rs-pat-diag-down" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><path d="M0 0H6" stroke="currentColor" strokeWidth="1" /></pattern>
        <pattern id="rs-pat-cross" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 0H5M0 0V5" stroke="currentColor" strokeWidth="1" /></pattern>
        <pattern id="rs-pat-lines-h" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 0H4" stroke="currentColor" strokeWidth="1.4" /></pattern>
        <pattern id="rs-pat-lines-v" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 0V5" stroke="currentColor" strokeWidth="1" /></pattern>
      </defs>
    </svg>
  );
}

function Swatch({ cat }: { cat: RegCat }) {
  return (
    <svg className="rs-sw" width="28" height="14" viewBox="0 0 28 14" aria-hidden="true" focusable="false">
      <rect x="0.5" y="0.5" width="27" height="13" fill={fill(cat)} className="rs-seg" />
    </svg>
  );
}

/**
 * One printed page (V-06): the state of the register at a glance. Header, category bar with patterns, next dates, actions
 * done, then the systems with those not yet assessed first. The longer per-system pages follow it. Hidden on screen.
 */
export function RegisterSheet({ systems, org, stamp, today = new Date() }: { systems: readonly RegSystem[]; org: string; stamp: string; today?: Date }) {
  const m = sheetModel(systems, today);
  const iso = today.toISOString().slice(0, 10);
  let x = 0;
  return (
    <section className="print-only reg-sheet" aria-label="One-page summary">
      <PatternDefs />
      <h1 className="rs-title">AI register{org.trim() ? `: ${org.trim()}` : ''}</h1>
      <p className="rs-banner">Indicative self-assessment for internal use; not legal advice</p>
      <p className="rs-meta">Printed {stamp} from AI Risk Explorer.</p>

      <h2>Systems by EU AI Act category</h2>
      <svg className="rs-bar" width="100%" height="22" role="img" aria-label={m.counts.map((c) => `${c.label}: ${c.n}`).join(', ')}>
        {m.counts.map((c) => {
          const w = (c.n / m.systems) * 100;
          const r = <rect key={c.cat} x={`${x}%`} y="1" width={`${w}%`} height="20" fill={fill(c.cat)} className="rs-seg" />;
          x += w;
          return r;
        })}
      </svg>
      <ul className="rs-legend">
        {m.counts.map((c) => <li key={c.cat}><Swatch cat={c.cat} /><span>{c.label} <b>{c.n}</b></span></li>)}
      </ul>
      <p className="rs-facts">
        <span>Systems <b>{m.systems}</b></span>
        {m.unassessed > 0 && <span>Not yet assessed <b>{m.unassessed}</b></span>}
        <span>Actions done <b>{m.done} of {m.total}</b></span>
      </p>

      <h2>Next dates</h2>
      {m.next.length === 0 ? <p>No upcoming EU AI Act or Colorado dates for these systems.</p> : (
        <ul className="rs-dates">
          {m.next.map((d, i) => {
            const di = d.date.toISOString().slice(0, 10);
            return <li key={i}><b>{longDate(di)}</b> ({ladderAway({ from: di }, iso)}): {d.system || 'Unnamed system'}. {d.label}</li>;
          })}
        </ul>
      )}

      <h2>Systems</h2>
      <table className="rs-table">
        <thead><tr><th scope="col">System</th><th scope="col">EU AI Act</th><th scope="col">Status</th><th scope="col">Actions done</th></tr></thead>
        <tbody>
          {m.rows.map((r) => (
            <tr key={r.id}>
              <th scope="row"><span className="rs-name">{r.name}</span></th>
              <td><span className="rs-cat"><Swatch cat={r.cat} /><span>{r.assessed ? r.eu : 'Not yet assessed'}</span></span></td>
              <td>{r.status}</td>
              <td>{r.assessed ? <Fragment><Pips kinds={actionPips(r)} /> <span className="rs-count">{actionsText(r)}</span></Fragment> : '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {m.more > 0 && <p className="rs-more">and {m.more} more {m.more === 1 ? 'system' : 'systems'} on the pages that follow</p>}
    </section>
  );
}
