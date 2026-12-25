import { useState } from 'react';
import { copy } from '../content/copy';
import { splitNote } from '../content/pages';
import { observatoryLink } from '../data/site';
import type { Lang } from '../i18n';
import './worked-cases.css';

type CaseId = 'cv' | 'insurance';
const CASES = [
  { id: 'cv', section: 'Worked cases/CV screening', link: 'model/cv/' },
  { id: 'insurance', section: 'Worked cases/Life and health insurance', link: 'model/insurance/' },
] as const;

/** The CV-screening and insurance cases, before and after, side by side. Words: the figures copy file. */
export function WorkedCases({ lang }: { lang: Lang }) {
  const [caseId, setCaseId] = useState<CaseId>('cv');
  const c = copy(lang, 'figures');
  const study = CASES.find((s) => s.id === caseId) ?? CASES[0];
  const get = (key: string) => c.get(study.section, key);
  const [link, note] = splitNote(get('Link'));
  const side = (name: 'Before' | 'After') => (
    <div className="case-side" data-side={name.toLowerCase()}>
      <h4 className="case-side-h">
        <span className={`tag ${name === 'Before' ? 'tag-bad' : 'tag-good'}`}>{get(`${name} heading`)}</span>
      </h4>
      <p className="case-lead">{get(`${name} text`)}</p>
      <ul className="case-items">{c.series(study.section, `${name} item`).map((item) => <li key={item}>{item}</li>)}</ul>
      {name === 'After' && <p className="case-note">{get('After note')}</p>}
    </div>
  );
  return (
    <div className="case">
      <div className="case-bar">
        <p className="case-label" id="case-label">{c.get('Worked cases', 'Group label')}</p>
        <div className="seg" role="group" aria-labelledby="case-label">
          {c.all('Worked cases', 'Tab').map((tab, i) => (
            <button key={tab} type="button" aria-pressed={CASES[i].id === caseId} onClick={() => setCaseId(CASES[i].id)}>
              {tab}
            </button>
          ))}
        </div>
      </div>
      <div className="case-panel" key={study.id}>
        <div className="case-head">
          <h3>{get('Title')}</h3>
          <p className="case-annex">{get('Reference line')}</p>
        </div>
        <div className="case-cols">
          {side('Before')}
          {side('After')}
        </div>
        <div className="case-foot">
          <p className="case-cites">{get('Reference chips').split(' | ').map((chip) => <span className="cite" key={chip}>{chip}</span>)}</p>
          <a href={observatoryLink(study.link)} target="_blank" rel="noopener noreferrer">
            {link}
            <span className="sr-only">{note}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
