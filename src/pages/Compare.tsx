import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { Tabs } from '../components/ui/Tabs';
import { PageHeader } from '../components/ui/PageHeader';
import { lowerFirst } from '../components/ui/toolsLogic';
import '../components/ui/tools.css';
import { COMPARE, TOPICS } from '../data/compare';
import { compareCsv } from '../lib/compareTools';
import { FRAMEWORKS, FW_BY_ID, type FwId } from '../data/frameworks';
import { LAB_BY_ID } from '../data/labs';
import { setLens } from '../lib/lens';
import { url } from '../lib/util';
import { exportFile, textBlob } from '../lib/exportFile';
import { Bars } from './compare/Bars';
import { Grid } from './compare/StrengthGrid';
import { FirmnessProfile } from './compare/FirmnessProfile';
import { PairedRows } from './compare/PairedRows';
import { LEVEL } from './compare/logic';
import { gridPng } from './compare/png';
import './compare/compare.css';
import { Icon } from '../components/companies/icons';

export { moveCell } from './compare/StrengthGrid';

/** an example where each topic matters most */
const TOPIC_LAB: Record<string, string> = { transparency: 'chatbot', oversight: 'benefits', fairness: 'credit', risk: 'cv', data: 'foundation', genai: 'imagegen', incidents: 'devops-agent', enforcement: 'face', literacy: 'code', prohibited: 'emotion', redress: 'credit' };

export function Compare({ fw, query }: { fw?: string; query?: URLSearchParams }) {
  const qTopic = query?.get('topic');
  const [topic, setTopic] = useState(qTopic && TOPICS.some((t) => t.id === qTopic) ? qTopic : 'transparency');
  const fwHi = fw && FW_BY_ID[fw as FwId] ? (fw as FwId) : undefined;
  const t = TOPICS.find((x) => x.id === topic)!;
  const rows = FRAMEWORKS.map((f) => ({ f, cell: COMPARE[topic][f.id] })).sort((a, b) => b.cell[0] - a.cell[0]);
  const pick = (id: string, scroll = false) => { setTopic(id); if (scroll) document.getElementById('topic')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const lab = LAB_BY_ID[TOPIC_LAB[topic]];
  return (
    <div className="wrap cmp-page cmp-pad">
      <PageHeader
        trail={fwHi ? [{ to: '/compare', label: 'Compare' }, { label: FW_BY_ID[fwHi].short }] : [{ label: 'Compare' }]}
        title={<>{FRAMEWORKS.length} frameworks, {TOPICS.length} questions</>}
        lead={<p>How firmly does each framework deal with transparency, human oversight, bias and the rest? Three bars mean a detailed binding rule; no bars mean the topic is not addressed.</p>}
      />

      <details className="rubric">
        <summary>How the scores work</summary>
        <ol start={0}>
          <li><b>0 · Not addressed.</b> The framework says nothing specific on the topic.</li>
          <li><b>1 · Guidance only.</b> Recommended practice, with no duty.</li>
          <li><b>2 · Required in some cases.</b> Binding for some uses or some organisations, or required inside a voluntary certification.</li>
          <li><b>3 · Detailed binding rule.</b> A specific requirement that applies generally where the law applies.</li>
        </ol>
        <p className="dim small">The strength scores are our editorial judgement to support learning, not a legal assessment.</p>
      </details>

      <section className="section" id="gaps">
        <h2>Gap finder</h2>
        <p className="muted cmp-lead">Topics where one framework is at least two levels firmer than another: the extra work for an organisation moving between them.</p>
        <PairedRows initial={fwHi ?? 'eu'} />
      </section>

      <section className="section" id="grid">
        <h2>Strength grid</h2>
        <div className="card cmp-card">
          <div className="grid-tools">
            <div className="cmp-legend">
              {LEVEL.map((l, i) => <span key={l} className="small muted cmp-legend-i"><Bars lv={i} />{l}</span>)}
            </div>
            <div className="cmp-actions">
              <button className="btn btn-sm" onClick={() => exportFile('csv', textBlob(compareCsv(), 'text/csv;charset=utf-8'), 'ai-risk-explorer-compare.csv')}>Download CSV</button>
              <button className="btn btn-sm" onClick={gridPng}>Download PNG</button>
            </div>
          </div>
          <div className="cmp-mt14"><Grid topic={topic} setTopic={pick} fwHi={fwHi} /></div>
        </div>
        <h3 className="cmp-prof-h">Firmness profile</h3>
        <div className="card cmp-card"><FirmnessProfile initial={fwHi ?? 'eu'} /></div>
      </section>

      <section className="section" id="topic">
        <Tabs label="Topics" tabs={TOPICS.map((x) => ({ id: x.id, label: x.label }))} active={topic} onChange={setTopic} shared={(
          <>
            <h2 className="cmp-mt22">{t.label}</h2>
            <p className="muted cmp-mt6">{t.q}</p>
            {lab && <p className="small cmp-mt8">See this topic in a model: <a href={url(`/model/${lab.id}`)}>{lab.model}: {lab.app}<Icon name="arrow" size={16} className="ico-end" /></a></p>}
            <div className="grid2 cmp-mt20">
              <AnimatePresence mode="popLayout">
                {rows.map(({ f, cell }, i) => (
                  <motion.div layout key={topic + f.id} className="card card-pad" style={{ borderColor: f.id === fwHi ? 'color-mix(in srgb, var(--accent-tint) 50%, transparent)' : undefined }} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ delay: i * 0.03 }}>
                    <div className="cmp-head-row">
                      <h3><a href={url(`/rules/${f.id}`)} className="cmp-inherit">{f.short}</a></h3>
                      <span className="cmp-bars-row"><span className="dim small">{LEVEL[cell[0]]}</span><Bars lv={cell[0]} /></span>
                    </div>
                    <p className="muted small cmp-mt8">{cell[1]}</p>
                    {lab && <p className="small cmp-mt8"><a href={url(`/model/${lab.id}`)} onClick={() => setLens(f.id)}>See {lowerFirst(lab.app)} through {f.short}<Icon name="arrow" size={16} className="ico-end" /></a></p>}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </>
        )} />
      </section>
      <p className="dim small">The strength scores are our editorial judgement to support learning, not a legal assessment.</p>
    </div>
  );
}
