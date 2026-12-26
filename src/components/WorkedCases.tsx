import { useState } from 'react';
import { copy } from '../content/copy';
import { splitNote } from '../content/pages';
import { UI } from '../content/ui';
import { observatoryLink } from '../data/site';
import type { Lang } from '../i18n';
import { Blocks } from './scene/Picture';
import { type Block, FRAME_DEG, lookOf } from './scene/scene';
import './worked-cases.css';

type CaseId = 'cv' | 'insurance';
const CASES = [
  { id: 'cv', section: 'Worked cases/CV screening', link: 'model/cv/' },
  { id: 'insurance', section: 'Worked cases/Life and health insurance', link: 'model/insurance/' },
] as const;

/*
 * Each case as blocks: one block is one system (CV screening) or one model (insurance). Tall and red is high-risk;
 * two halves are a question counsel still has to confirm; flat and dark is outside the high-risk area.
 */
const block = (x: number, look: Parameters<typeof lookOf>[0]): Block => ({ x, y: 0, z: 0, w: 1.5, ...lookOf(look) });
const PICTURES: Record<CaseId, Record<'Before' | 'After', Block[]>> = {
  cv: { Before: [block(0, 'flag')], After: [block(0, 'ai-ask')] },
  insurance: {
    Before: [-1.9, 0, 1.9].map((x) => block(x, 'flag')),
    After: [block(-1.9, 'flag'), { ...block(0, 'none'), h: 0.4 }, { ...block(1.9, 'none'), h: 0.4 }],
  },
};
const VIEW = { yaw: 24 * FRAME_DEG, pitch: 30 * FRAME_DEG };
/** one view for all, so that a block keeps its size between before and after and between the cases */
const BOX = { left: -2.9, top: -2.6, right: 2.9, bottom: 0.7 };

/** The CV-screening and insurance cases, before and after, one at a time; the lists open on demand. Words: the figures copy file. */
export function WorkedCases({ lang }: { lang: Lang }) {
  const [caseId, setCaseId] = useState<CaseId>('cv');
  const c = copy(lang, 'figures');
  const study = CASES.find((s) => s.id === caseId) ?? CASES[0];
  const get = (key: string) => c.get(study.section, key);
  const [link, note] = splitNote(get('Link'));
  const sides = ['Before', 'After'] as const;
  return (
    <div className="wc">
      <div className="seg" role="group" aria-label={c.get('Worked cases', 'Group label')}>
        {c.all('Worked cases', 'Tab').map((tab, i) => (
          <button key={tab} type="button" aria-pressed={CASES[i].id === caseId} onClick={() => setCaseId(CASES[i].id)}>
            {tab}
          </button>
        ))}
      </div>
      <div className="case-panel" key={study.id}>
        <div className="wc-head">
          <h3>{get('Title')}</h3>
          <p>{get('Reference line')}</p>
        </div>
        <div className="wc-cols">
          {sides.map((name) => (
            <div className="wc-side" data-side={name.toLowerCase()} key={name}>
              <Blocks frame={{ view: VIEW, blocks: PICTURES[study.id][name] }} box={BOX} />
              <h4>{get(`${name} heading`)}</h4>
              <p>{get(`${name} text`)}</p>
              {name === 'After' && <p className="wc-note">{get('After note')}</p>}
            </div>
          ))}
        </div>
        <details className="wc-lists">
          <summary>{UI[lang].showLists}</summary>
          <div className="wc-cols">
            {sides.map((name) => (
              <div key={name}>
                <p className="wc-lists-h">{get(`${name} heading`)}</p>
                <ul>{c.series(study.section, `${name} item`).map((item) => <li key={item}>{item}</li>)}</ul>
              </div>
            ))}
          </div>
        </details>
        <div className="wc-foot">
          <p className="wc-cites">{get('Reference chips').split(' | ').map((chip) => <span key={chip}>{chip}</span>)}</p>
          <a href={observatoryLink(study.link)} target="_blank" rel="noopener noreferrer">
            {link}
            <span className="sr-only">{note}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
