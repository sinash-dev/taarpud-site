import { motion } from 'framer-motion';
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { ActionMenu } from '../components/ActionMenu';
import { copyText, toast } from '../components/Toast';
import { LAB_BY_ID, fwEntry } from '../data/labs';
import { EMPTY, classify, type Answers } from '../lib/classify';
import { VerdictLadder } from './classify/VerdictLadder';
import { LawMap } from './classify/LawMap';
import { BAND_ID, lawAnchor } from './classify/lawMapModel';
import { tierOfCategory } from '../data/euTiers';
import { track } from '../lib/track';
import { CtaCard } from '../components/Cta';
import { CTA_EVENTS } from '../lib/ctaEvents';
import { navigate, url } from '../lib/util';
import { QUESTIONS, loadRegister, newSystem, saveRegister } from '../lib/register';
import type { PageProps } from './registry';
import { LazyBoundary } from '../components/LazyBoundary';
import { useFocusOnMount } from '../components/ui/toolsLogic';
import { PageHeader } from '../components/ui/PageHeader';
import { Entry, EntryList } from '../components/ui/Entry';
import { Questionnaire } from '../components/questionnaire/Questionnaire';
import { STEPS, STEP_KEYS, showsStartAnswer, visibleSteps } from '../components/questionnaire/steps';
import '../components/ui/tools.css';
import './classify.css';
import { Icon } from '../components/companies/icons';

const GraphObligations = lazy(() => import('../components/GraphObligations'));
const VerdictStrip = lazy(() => import('./classify/VerdictStrip'));

function encode(a: Answers) { try { return btoa(JSON.stringify(a)).replace(/=+$/, ''); } catch { return ''; } }
function decode(s: string | null | undefined): Answers | null {
  if (!s) return null;
  try { return { ...EMPTY, ...JSON.parse(atob(s)) }; } catch { return null; }
}

const LEAD = 'Answer a few questions about one AI system. You will see where it falls under the EU AI Act, which other rules apply where you operate, and what to do next.';

function resultMarkdown(a: Answers) {
  const r = classify(a);
  const lines = ['# AI system classification (indicative)', '', '> Indicative only. Not legal advice. Check the official text and get legal review.', ''];
  for (const c of r.cards) {
    lines.push(`## ${c.title}: ${c.verdict}`, '', '**Why**', ...c.why.map((w) => `- ${w}`), '', '**What to do next**', ...c.next.map((n) => `- ${n}`), '');
  }
  if (r.notes.length) lines.push('## Notes', ...r.notes.map((n) => `- ${n}`), '');
  lines.push('## Closest examples on AI Risk Explorer', ...r.examples.map((id) => `- ${LAB_BY_ID[id].model}: ${LAB_BY_ID[id].app}`));
  return lines.join('\n') + '\n';
}

export default function Classify({ query }: PageProps) {
  const initial = decode(query?.get('a'));
  const [a, setA] = useState<Answers>(initial ?? EMPTY);
  const [i, setI] = useState(initial && query?.get('r') ? STEPS.length : 0);
  const [dir, setDir] = useState(1);
  // focus moves to each new question heading and to the result, but not on the first load (a shared link must not steal focus)
  const head = useFocusOnMount<HTMLHeadingElement>();
  const steps = visibleSteps(a);
  const done = i >= steps.length;
  const step = steps[Math.min(i, steps.length - 1)];
  // answers the person has chosen or confirmed with Next; a shared link counts as chosen
  const [chosen, setChosen] = useState<Set<string>>(() => new Set(initial ? Object.keys(initial) : []));
  const set = (p: Partial<Answers>) => { setA((x) => ({ ...x, ...p })); setChosen((c) => new Set([...c, ...Object.keys(p)])); };
  const preselected = showsStartAnswer(step, a, chosen);
  const result = useMemo(() => (done ? classify(a) : null), [done, a]);

  useEffect(() => { if (done) track('classify-result'); }, [done]);
  useEffect(() => {
    // only while still on this page: after navigating away (e.g. "Add to my register") the timer must not rewrite the new page's URL
    const path = location.pathname;
    const t = setTimeout(() => { if (location.pathname === path) history.replaceState(history.state, '', path + `?a=${encode(a)}${done ? '&r=1' : ''}`); }, 200);
    return () => clearTimeout(t);
  }, [a, done]);

  const go = (d: number) => {
    if (d > 0 && !done) setChosen((c) => new Set([...c, ...(STEP_KEYS[step.id] ?? [])]));
    setDir(d);
    setI((x) => Math.max(0, Math.min(steps.length, x + d)));
    window.scrollTo({ top: 0, behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  // after the first question the header shrinks (R-06): the words stay, the lead sits in a closed note
  const compact = i > 0;
  const eu = result?.cards[0];
  const others = result?.cards.slice(1) ?? [];

  const addToRegister = () => {
    // a new register entry with these answers; the register opens it so it can be named
    const d = loadRegister();
    const s = { ...newSystem(), answers: { ...a }, assessed: true, touched: [...QUESTIONS] };
    saveRegister({ ...d, systems: [...d.systems, s] });
    track('classify-to-register');
    navigate(`/register?open=${s.id}`);
  };

  const resultView = result && eu && (
    <motion.div key="result" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="result q-result">
      <h2 ref={head} tabIndex={-1} className="q-result-h">Your result</h2>
      <section id={BAND_ID} className={`q-band res res-${eu.tone}`} aria-label="Verdict">
        <p className="label q-band-law">{eu.title}</p>
        <div className="q-verdict">{eu.id === 'eu' && <VerdictLadder tier={tierOfCategory(result.eu)} />}<span>{eu.verdict}</span></div>
        <LazyBoundary>
          <Suspense fallback={<div className="vs-hold" aria-hidden="true" />}>
            <VerdictStrip answers={a} verdict={eu.verdict} euFrom={eu.id === 'eu' ? result.euFrom : undefined} />
          </Suspense>
        </LazyBoundary>
        <p className="small q-band-note">Indicative, not legal advice.</p>
      </section>
      <div className="wiz-nav q-actions no-print">
        <button className="btn btn-primary" onClick={addToRegister}>Add to my register</button>
        <ActionMenu label="More" items={[
          { label: 'Change answers', onSelect: () => go(-1) },
          { label: 'Copy as Markdown', onSelect: async () => { if (await copyText(resultMarkdown(a))) toast('Result copied as Markdown'); } },
          { label: 'Copy link', onSelect: async () => { if (await copyText(location.href)) toast('Link copied'); } },
          { label: 'Print result', onSelect: () => window.print() },
          { label: 'Start again', onSelect: () => { setA(EMPTY); setChosen(new Set()); setDir(-1); setI(0); } },
        ]} />
      </div>
      <div className="q-why-next">
        <div><div className="label">Why</div><ul>{eu.why.map((w) => <li key={w}>{w}</li>)}</ul></div>
        <div><div className="label">What to do next</div><ul>{eu.next.map((n) => <li key={n}>{n}</li>)}</ul></div>
      </div>
      <p className="small no-print"><a href={url(eu.link)}>Read the guide<Icon name="arrow" size={16} className="ico-end" /></a></p>
      {result.notes.length > 0 && <div className="card card-pad"><div className="label">Notes</div><ul>{result.notes.map((n) => <li key={n}>{n}</li>)}</ul></div>}
      {others.length > 0 && (
        <section className="q-others">
          <LawMap cards={result.cards} />
          <EntryList label="Other laws and frameworks">
            {others.map((c) => (
              <Entry key={c.id} id={lawAnchor(c.id)} reference={c.title} title={c.verdict} as="h4">
                <div className="q-why-next">
                  <div><div className="label">Why</div><ul>{c.why.map((w) => <li key={w}>{w}</li>)}</ul></div>
                  <div><div className="label">What to do next</div><ul>{c.next.map((n) => <li key={n}>{n}</li>)}</ul></div>
                </div>
                <p className="small no-print"><a href={url(c.link)}>Read the guide<Icon name="arrow" size={16} className="ico-end" /></a></p>
              </Entry>
            ))}
          </EntryList>
        </section>
      )}
      <div className="card card-pad">
        <div className="label">Other frameworks</div>
        <p className="small muted">China’s rules, Singapore’s framework, the UK principles, the NIST AI RMF and ISO/IEC 42001 also apply depending on where and how you work. <a href={url('/rules')}>Open the guides</a> or <a href={url('/compare')}>compare them</a>.</p>
      </div>
      <h3 style={{ marginTop: 10 }}>The closest examples on this site</h3>
      <div className="grid3">
        {result.examples.map((id) => {
          const l = LAB_BY_ID[id];
          return <a key={id} href={url(`/model/${id}`)} className="card card-pad lift" style={{ color: 'inherit' }}><b>{l.app}</b><span className="muted small" style={{ display: 'block' }}>{l.model}</span><span className="small dim">{fwEntry('eu', id).status}</span></a>;
        })}
      </div>
      <LazyBoundary>
        <Suspense fallback={<p className="small muted" role="status">Loading obligations and dates…</p>}>
          <GraphObligations answers={a} />
        </Suspense>
      </LazyBoundary>
      <div className="no-print">
        <CtaCard title="Selling this to enterprises?" body="Enterprise buyers ask for evidence about your AI. The AI Trust Kit is being built to gather it in one place." to="/trust-kit" label="Get your due-diligence pack" event={CTA_EVENTS.classifier} />
      </div>
    </motion.div>
  );

  return (
    <div className={`wrap q-page${compact ? ' q-compact' : ''}`} style={{ padding: '30px 0 44px' }}>
      <div className="no-print">
        <PageHeader
          trail={[{ label: 'Tools' }, { label: 'Classify your system' }]}
          title="Classify your system"
          lead={compact
            ? <details className="q-about"><summary>About this check</summary><p>{LEAD}</p></details>
            : <p>{LEAD}</p>}
        />
      </div>
      <p className="card quiet card-pad small classify-note" role="note">This is an indication, not legal advice. For a second opinion on the EU AI Act, try the European Commission’s free <a href="https://ai-act-service-desk.ec.europa.eu/en/eu-ai-act-compliance-checker" target="_blank" rel="noopener noreferrer">AI Act compliance checker<Icon name="external" size={16} className="ico-end" /></a>.</p>

      <Questionnaire
        steps={steps}
        max={STEPS.length}
        answers={a}
        set={set}
        index={i}
        dir={dir}
        preselected={preselected}
        headRef={head}
        onBack={() => go(-1)}
        onNext={() => go(1)}
        onJump={(k) => { setDir(k < i ? -1 : 1); setI(k); }}
        finishLabel="See the result"
        done={done ? resultView : undefined}
      />
    </div>
  );
}
