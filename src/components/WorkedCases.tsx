import { useState } from 'react';
import { CASES, type CaseId, type CaseSide } from '../data/home';
import { observatoryLink } from '../data/site';
import type { ScopeMode } from './ScopeCompressionStage';
import './worked-cases.css';

function Side({ side, mode, active }: { side: CaseSide; mode: ScopeMode; active: boolean }) {
  return (
    <div className="case-side" data-side={mode} data-active={active}>
      <h4 className="case-side-h">
        <span className={`tag ${mode === 'before' ? 'tag-bad' : 'tag-good'}`}>{side.heading}</span>
      </h4>
      <p className="case-lead">{side.lead}</p>
      <ul className="case-items">
        {side.items.map((it) => <li key={it}>{it}</li>)}
      </ul>
      {side.note && <p className="case-note">{side.note}</p>}
    </div>
  );
}

/** The CV-screening and insurance before/after cases: a white hairline card with a blue segmented control. `mode` dims the side not shown in the stage. */
export function WorkedCases({ mode }: { mode: ScopeMode }) {
  const [caseId, setCaseId] = useState<CaseId>('cv');
  const study = CASES.find((c) => c.id === caseId) ?? CASES[0];
  return (
    <div className="case">
      <div className="case-bar">
        <p className="case-label" id="case-label">Two worked cases</p>
        <div className="seg" role="group" aria-labelledby="case-label">
          {CASES.map((c) => (
            <button key={c.id} type="button" aria-pressed={c.id === caseId} onClick={() => setCaseId(c.id)}>
              {c.label}
            </button>
          ))}
        </div>
      </div>
      <div className="case-panel" key={study.id}>
        <div className="case-head">
          <h3>{study.title}</h3>
          <p className="case-annex">{study.annex}</p>
        </div>
        <div className="case-cols">
          <Side side={study.before} mode="before" active={mode === 'before'} />
          <Side side={study.after} mode="after" active={mode === 'after'} />
        </div>
        <div className="case-foot">
          <p className="case-cites">
            {study.cite.map((c) => <span className="cite" key={c}>{c}</span>)}
          </p>
          <a href={observatoryLink(study.linkPath)} target="_blank" rel="noopener noreferrer">
            {study.linkLabel} <span aria-hidden="true">{'↗'}</span>
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </div>
    </div>
  );
}
