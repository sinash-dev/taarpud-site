import { memo } from 'react';
import type { LabDef } from '../../data/types';
import { looksLikeOrg, splitActors } from './modelLogic';
import './modelPics.css';

export { looksLikeOrg };

export function PersonIcon({ org }: { org: boolean }) {
  return org
    ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M4 21V5l8-3 8 3v16M9 21v-5h6v5M8 9h.01M12 9h.01M16 9h.01M8 13h.01M16 13h.01" /></svg>
    : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>;
}

/**
 * Who is affected, around the system: people on one side, organisations on the other. The same names as the list beside it,
 * split with the same reading aid (`looksLikeOrg`). Flat, no motion; one column below 640 px.
 */
function Actors({ lab }: { lab: LabDef }) {
  const { people, orgs } = splitActors(lab.stakeholders);
  const side = (xs: string[], name: string, org: boolean) => xs.length > 0 && (
    <ul className={`ac-side ac-${name}`} aria-label={org ? 'Organisations' : 'People'}>
      {xs.map((x) => <li key={x} className="ac-pill"><PersonIcon org={org} />{x}</li>)}
    </ul>
  );
  return (
    <figure className="ac" aria-label="Who is affected, around the system">
      <div className={`ac-grid${people.length && orgs.length ? ' ac-both' : ''}`}>
        {side(people, 'people', false)}
        <p className="ac-core"><span className="u-glyph ac-glyph" aria-hidden="true">{lab.glyph}</span><span>{lab.app}</span></p>
        {side(orgs, 'orgs', true)}
      </div>
    </figure>
  );
}

export const ActorsDiagram = memo(Actors);
