import { SEV } from '../data/palette';
import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Multi, Radio } from '../components/Choice';
import { Ring } from '../components/model/Panels';
import { ActionMenu } from '../components/ActionMenu';
import { copyText, toast } from '../components/Toast';
import { LAB_BY_ID } from '../data/labs';
import type { CSSProperties } from 'react';
import { Path } from '../components/stage';
import type { Answers, Card } from '../lib/classify';
import { AREAS, BANNED, INTERACT, ROLE, SERVICES, WHERE } from '../lib/classifyOptions';
import { REG_LABEL, STATUS_LABEL, actionsOf, categoryFact, categoryOf, confirmPreselected, deadlines, euCell, loadRegister, longDate, missingKeys, MAX_NAMES, newSystem, parseImport, parseNames, preselectedKeys, progressOf, registerCsv, registerJson, registerMarkdown, resultOf, saveRegister, sortForReport, systemMarkdown, withAnswers, type QKey, type RegCat, type RegSystem, type RegisterData, type Status } from '../lib/register';
import { CategoryBar } from '../components/RegisterCharts';
import { ComingUp } from './register/ComingUp';
import { ActionPips } from './register/ActionPips';
import { RegisterSheet } from './register/RegisterSheet';
import { PyramidMini } from '../components/RiskPyramid';
import { tierOfCategory } from '../data/euTiers';
import { track } from '../lib/track';
import { url } from '../lib/util';
import { exportFile, textBlob } from '../lib/exportFile';
import { CtaCard } from '../components/Cta';
import { CTA_EVENTS } from '../lib/ctaEvents';
import { PremiumSlot } from '../components/Premium';
import { hasFeature } from '../lib/entitlements';
import { Tabs } from '../components/ui/Tabs';
import { PageHeader } from '../components/ui/PageHeader';
import { useFocusOnMount } from '../components/ui/toolsLogic';
import { Questionnaire } from '../components/questionnaire/Questionnaire';
import { STEPS, STEP_QKEYS, visibleSteps } from '../components/questionnaire/steps';
import '../components/ui/tools.css';
import './register.css';
import { Icon } from '../components/companies/icons';

const TONE: Record<RegCat, string> = { unassessed: SEV.soft, banned: SEV.severe, high: SEV.high, 'gpai-systemic': SEV.info, gpai: SEV.info, limited: SEV.mid, minimal: SEV.low, outside: SEV.neutral };
/** the colour rule at the start of an action card, by the tone the classifier already gives each law */
const CARD_TONE: Record<Card['tone'], string> = { bad: SEV.severe, warn: SEV.high, ok: SEV.low, info: SEV.info };
/** the three steps of the register, in the words of its own buttons ("Add a system", "Answer the questions", "See what to do") */
const START_STEPS = [{ id: 'add', label: 'Add a system' }, { id: 'answer', label: 'Answer the questions' }, { id: 'see', label: 'See what to do' }];
type TabId = 'details' | 'questions' | 'actions';
const reduced = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const today = () => new Date().toISOString().slice(0, 10);

function Editor({ s, onChange, onDelete, onBack, startTab, headRef }: { s: RegSystem; onChange: (s: RegSystem) => void; onDelete: () => void; onBack: () => void; startTab?: TabId; headRef: (el: HTMLHeadingElement | null) => void }) {
  const [tab, setTab] = useState<TabId>(startTab ?? (s.name ? 'actions' : 'details'));
  // a button inside one panel can switch to another: the old panel is then hidden, so keyboard focus goes to the new panel's heading
  const heads = useRef<Record<string, HTMLHeadingElement | null>>({});
  const want = useRef<string | null>(null);
  const goTab = (t: TabId) => { want.current = t; setTab(t); };
  useEffect(() => { if (want.current === tab) { want.current = null; heads.current[tab]?.focus({ preventScroll: true }); } }, [tab]);
  const panelHead = (id: string, text: string) => <h3 className="sr-only" tabIndex={-1} ref={(el) => { heads.current[id] = el; }}>{text}</h3>;
  const set = (p: Partial<RegSystem>) => onChange({ ...s, ...p, updated: today() });
  // answering a question marks it as answered; the system counts as assessed only when every question is answered or confirmed
  const setA = (p: Partial<Answers>) => onChange({ ...withAnswers(s, p), updated: today() });
  const pre = preselectedKeys(s);
  const missing = missingKeys(s);
  const [checked, setChecked] = useState(false);
  const [msg, setMsg] = useState('');
  const checkRef = useRef<HTMLInputElement>(null);
  const msgRef = useRef<HTMLParagraphElement>(null);
  const seeActions = () => {
    if (pre.length > 0 && !checked) {
      setMsg(`${pre.length} ${pre.length === 1 ? 'answer is' : 'answers are'} still pre-selected. Check ${pre.length === 1 ? 'it' : 'them'} and change any that are wrong, then tick the box above the button and press See what to do again. Until then this system stays not yet assessed.`);
      checkRef.current?.focus();
      return;
    }
    const next = confirmPreselected(s);
    set(next);
    if (next.assessed) { setMsg(''); goTab('actions'); return; }
    setMsg(`${missing.length === 1 ? 'One question has' : `${missing.length} questions have`} no answer yet. Answer ${missing.length === 1 ? 'it' : 'them'}, then press See what to do again. Until then this system stays not yet assessed.`);
    msgRef.current?.focus();
  };
  const Q = (k: QKey, children: string) => (
    <legend>{children}{pre.includes(k) && <> <span className="tag">Pre-selected, please check</span></>}{missing.includes(k) && <> <span className="tag">Needs an answer</span></>}</legend>
  );

  /* ---- one question per screen (R-02): same answers object, same confirmation rules as the long form ---- */
  const [showAll, setShowAll] = useState(false);
  const [qi, setQi] = useState(0);
  const [qdir, setQdir] = useState(1);
  const qhead = useFocusOnMount<HTMLHeadingElement>();
  const steps = visibleSteps(s.answers);
  const at = Math.min(qi, steps.length - 1);
  const step = steps[at];
  const stepKeys = (id: string) => STEP_QKEYS[id] ?? [];
  const stepAnswers = (p: Partial<Answers>) => setA('area' in p && p.area === 'none' ? { ...p, narrow: undefined } : p);
  const move = (d: number) => { setQdir(d); setQi(Math.max(0, Math.min(steps.length - 1, at + d))); };
  const nextQuestion = () => {
    const seen = withAnswers(s, {}, stepKeys(step.id));
    if (at < steps.length - 1) { onChange({ ...seen, updated: today() }); move(1); return; }
    // the last button runs the same gate as "See what to do": every question must be answered or confirmed
    const back = visibleSteps(seen.answers).findIndex((x) => stepKeys(x.id).some((k) => preselectedKeys(seen).includes(k) || missingKeys(seen).includes(k)));
    if (back >= 0) { onChange({ ...seen, updated: today() }); setQdir(-1); setQi(back); return; }
    const done = confirmPreselected(seen);
    onChange({ ...done, updated: today() });
    if (done.assessed) goTab('actions');
  };
  const r = resultOf(s);
  const cat = categoryOf(s);
  const acts = actionsOf(s, r);
  const p = progressOf(s);
  const n = `sys-${s.id}`;
  return (
    <div className="card reg-editor">
      <div className="reg-ed-head">
        <div>
          <h2 ref={headRef} tabIndex={-1} className="reg-ed-title">{s.name || 'New system'}</h2>
          <span className="reg-tier">{s.assessed && <PyramidMini tier={tierOfCategory(r.eu)} />}<span className="tag"><span className="swatch" style={{ background: TONE[cat] }} />EU AI Act: {euCell(s, r)}</span><span className="small muted">{s.assessed ? 'Indicative, not legal advice.' : 'Answer the questions to see the category.'}</span></span>
        </div>
        <Ring n={p.done} total={p.total} size={54} />
      </div>
      <div><button type="button" className="btn reg-back" onClick={onBack}>Back to the list</button></div>
      <Tabs
        label="System sections"
        active={tab}
        onChange={(t) => setTab(t as TabId)}
        panelClassName="reg-ed-body"
        tabs={[
          { id: 'details', label: '1. Details', panel: (
          <div className="reg-form">
{panelHead('details', 'Details')}
            <label>Name of the system<input value={s.name} onChange={(e) => set({ name: e.target.value })} placeholder="e.g. CV screening tool" maxLength={200} /></label>
            <label>Owner<input value={s.owner} onChange={(e) => set({ owner: e.target.value })} placeholder="Person or team accountable for it" maxLength={200} /></label>
            <label className="wide">What it is used for<textarea value={s.purpose} onChange={(e) => set({ purpose: e.target.value })} rows={3} maxLength={1000} placeholder="One or two sentences" /></label>
            <label>Vendor<input value={s.vendor} onChange={(e) => set({ vendor: e.target.value })} placeholder="Leave empty if built in-house" maxLength={200} /></label>
            <label>Status
              <select value={s.status} onChange={(e) => set({ status: e.target.value as Status })}>
                {(Object.keys(STATUS_LABEL) as Status[]).map((k) => <option key={k} value={k}>{STATUS_LABEL[k]}</option>)}
              </select>
            </label>
            <label>Next review<input type="date" value={s.nextReview} onChange={(e) => set({ nextReview: e.target.value })} /></label>
            <label className="wide">Notes<textarea value={s.notes} onChange={(e) => set({ notes: e.target.value })} rows={3} maxLength={5000} placeholder="Decisions, evidence, links to documents" /></label>
            <div className="wide" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button className="btn btn-primary" onClick={() => goTab('questions')}>Next: answer the questions</button>
              <button className="btn" onClick={() => { if (confirm(`Delete “${s.name || 'this system'}” from your register? This cannot be undone.`)) onDelete(); }}>Delete system</button>
            </div>
          </div>
          ) },
          { id: 'questions', label: '2. Questions', panel: showAll ? (
          <div className="reg-q">
{panelHead('questions', 'Questions')}
            <p className="small muted">The same questions as the <a href={url('/classify')}>classification wizard</a>, on one page. The category updates as you answer.</p>
            <div><button type="button" className="btn" onClick={() => setShowAll(false)}>Show one question at a time</button></div>
            <fieldset>{Q('where', 'Where will it be used or offered?')}<Multi opts={WHERE} value={s.answers.where} set={(v) => setA({ where: v })} /></fieldset>
            <fieldset>{Q('role', 'What is your role?')}<Radio name={`${n}-role`} opts={ROLE} value={s.answers.role} set={(v) => setA({ role: v })} /></fieldset>
            <fieldset>{Q('banned', 'Does it do any of the practices the EU AI Act bans?')}<Multi opts={BANNED} value={s.answers.banned} set={(v) => setA({ banned: v })} none="None of these" /></fieldset>
            <fieldset>{Q('product', 'Is it, or a safety part of, a product under EU product law that needs a third-party check?')}<Radio name={`${n}-product`} opts={[{ v: 'yes', l: 'Yes' }, { v: 'no', l: 'No' }, { v: 'unsure', l: 'Not sure' }]} value={s.answers.product} set={(v) => setA({ product: v as Answers['product'] })} /></fieldset>
            <fieldset>{Q('area', 'Which area does it make or support decisions in?')}
              <Radio name={`${n}-area`} opts={AREAS} value={s.answers.area} set={(v) => setA({ area: v, service: v === 'services' ? s.answers.service : undefined, narrow: v === 'none' ? undefined : s.answers.narrow })} />
              {s.answers.area === 'services' && <div className="sub">{missing.includes('service') && <p className="small"><span className="tag">Needs an answer</span></p>}<Radio name={`${n}-service`} opts={SERVICES} value={s.answers.service} set={(v) => setA({ service: v })} /></div>}
            </fieldset>
            {s.answers.area !== 'none' && s.answers.product !== 'yes' && s.answers.service !== 'fraud' && (
              <fieldset>{Q('narrow', 'Does it only do a narrow procedural or preparatory task, without profiling people (Art. 6(3))?')}<Radio name={`${n}-narrow`} opts={[{ v: 'yes', l: 'Yes, all of that applies' }, { v: 'no', l: 'No' }]} value={s.answers.narrow} set={(v) => setA({ narrow: v as 'yes' | 'no' })} /></fieldset>
            )}
            <fieldset>{Q('gpai', 'Is it a general-purpose AI model that you develop and place on the market?')}<Radio name={`${n}-gpai`} opts={[{ v: 'no', l: 'No' }, { v: 'yes', l: 'Yes' }, { v: 'systemic', l: 'Yes, trained with more than 10²⁵ floating-point operations' }]} value={s.answers.gpai} set={(v) => setA({ gpai: v as Answers['gpai'] })} /></fieldset>
            <fieldset>{Q('interact', 'Does it do any of these?')}<Multi opts={INTERACT} value={s.answers.interact} set={(v) => setA({ interact: v })} none="None of these" /></fieldset>
            <fieldset>{Q('personal', 'Does it process personal data?')}<Radio name={`${n}-personal`} opts={[{ v: 'yes', l: 'Yes' }, { v: 'no', l: 'No' }]} value={s.answers.personal} set={(v) => setA({ personal: v as 'yes' | 'no' })} /></fieldset>
            <fieldset>{Q('automated', 'Does it make decisions with legal or similarly significant effects without meaningful human involvement?')}<Radio name={`${n}-auto`} opts={[{ v: 'yes', l: 'Yes' }, { v: 'no', l: 'No' }]} value={s.answers.automated} set={(v) => setA({ automated: v as 'yes' | 'no' })} /></fieldset>
            <fieldset>{Q('agent', 'Does it act on its own with tools, such as payments, email, code or a browser?')}<Radio name={`${n}-agent`} opts={[{ v: 'yes', l: 'Yes' }, { v: 'no', l: 'No' }]} value={s.answers.agent} set={(v) => setA({ agent: v as 'yes' | 'no' })} /></fieldset>
            {pre.length > 0 && (
              <label className="check" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input ref={checkRef} type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} aria-describedby={`${n}-msg`} />
                <span>I have checked the pre-selected answers</span>
              </label>
            )}
            <p id={`${n}-msg`} ref={msgRef} role="status" tabIndex={-1} className="small" style={{ margin: msg ? undefined : 0 }}>{msg}</p>
            <button className="btn btn-primary" aria-describedby={`${n}-msg`} onClick={seeActions}>See what to do</button>
          </div>
          ) : (
          <div className="reg-q">
{panelHead('questions', 'Questions')}
            <Questionnaire
              variant="inline"
              ns={`${n}-`}
              steps={steps}
              max={STEPS.length}
              answers={s.answers}
              set={stepAnswers}
              index={at}
              dir={qdir}
              preselected={stepKeys(step.id).some((k) => pre.includes(k))}
              headRef={qhead}
              onBack={() => move(-1)}
              onNext={nextQuestion}
              onJump={(k) => { setQdir(k < at ? -1 : 1); setQi(k); }}
              finishLabel="See what to do"
              countExtra={<button type="button" className="btn" onClick={() => setShowAll(true)}>Show all questions</button>}
            />
          </div>
          ) },
          { id: 'actions', label: `3. Actions (${p.done}/${p.total})`, panel: s.assessed ? (
          <div className="reg-actions">
{panelHead('actions', 'Actions')}
            {r.cards.map((c) => {
              const mine = acts.filter((a) => a.source === c.title);
              const mineDone = mine.filter((a) => s.done[a.id]).length;
              return (
              <div key={c.id} className="reg-card reg-card--law" style={{ '--rc': CARD_TONE[c.tone] } as CSSProperties}>
                <div className="res-h"><h3>{c.title}</h3><span className="res-v" style={{ fontSize: 'var(--fs-copy)' }}>{c.verdict}</span></div>
                {mine.length > 0 && <p className="reg-card-pips"><ActionPips done={mineDone} total={mine.length} /></p>}
                <ul className="reg-why">{c.why.map((w) => <li key={w}>{w}</li>)}</ul>
                <fieldset>
                  <legend className="sr-only">Actions for {c.title}</legend>
                  {acts.filter((a) => a.source === c.title).map((a) => (
                    <label key={a.id} className={`check ${s.done[a.id] ? 'on' : ''}`}>
                      <input type="checkbox" checked={!!s.done[a.id]} onChange={() => set({ done: { ...s.done, [a.id]: !s.done[a.id] } })} />
                      <span>{a.text}</span>
                    </label>
                  ))}
                </fieldset>
                <p className="small"><a href={url(c.link)}>Read the guide<Icon name="arrow" size={16} className="ico-end" /></a></p>
              </div>
              );
            })}
            {r.notes.length > 0 && <div className="reg-card"><h3>Notes</h3><ul className="reg-why">{r.notes.map((x) => <li key={x}>{x}</li>)}</ul></div>}
            <div className="reg-card">
              <h3>Closest examples on this site</h3>
              <p className="small muted">See how similar systems fail and which safeguards help.</p>
              <ul className="reg-why">{r.examples.map((id) => <li key={id}><a href={url(`/model/${id}`)}>{LAB_BY_ID[id].app}</a> <span className="muted small">· {LAB_BY_ID[id].model}</span></li>)}</ul>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button className="btn" onClick={async () => { if (await copyText(systemMarkdown(s))) { toast('Copied as Markdown'); track('register-copy-system'); } }}>Copy this system as Markdown</button>
            </div>
          </div>
          ) : (
          <div className="reg-actions">
{panelHead('actions', 'Actions')}
            <div className="reg-card">
              <h3>Not yet assessed</h3>
              <p>Answer the questions first. Until then this system has no category, actions or dates, and reports list it as not yet assessed.</p>
              <button className="btn btn-primary" onClick={() => goTab('questions')}>Answer the questions</button>
            </div>
          </div>
          ) },
        ]}
      />
    </div>
  );
}

export default function Register() {
  const [data, setData] = useState<RegisterData>(loadRegister);
  // ?open=<id> opens that system, e.g. right after "Add to my register" on the Classify result
  const [open, setOpen] = useState<string | null>(() => {
    const id = new URLSearchParams(location.search).get('open');
    return id && data.systems.some((s) => s.id === id) ? id : null;
  });
  const [openTab, setOpenTab] = useState<TabId | undefined>(undefined);
  // opening a system brings its heading into view and focuses it (not on a plain page load)
  const wantFocus = useRef(open !== null);
  const backTo = useRef<string | null>(null);
  useEffect(() => {
    if (open && location.search.includes('open=')) history.replaceState(history.state, '', location.pathname);
  }, []); // first load only
  const editorHead = useCallback((el: HTMLHeadingElement | null) => {
    if (!el || !wantFocus.current) return;
    wantFocus.current = false;
    el.focus({ preventScroll: true });
    el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
  }, []);
  const fileRef = useRef<HTMLInputElement>(null);
  const namesRef = useRef<HTMLTextAreaElement>(null);
  const [names, setNames] = useState('');
  const [addMsg, setAddMsg] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { saveRegister(data); }, [data]);
  const systems = data.systems;
  const sel = systems.find((s) => s.id === open) ?? null;
  const dl = useMemo(() => deadlines(systems), [systems]);
  const counts = useMemo(() => {
    const c: Partial<Record<RegCat, number>> = {};
    for (const s of systems) { const e = categoryOf(s); c[e] = (c[e] ?? 0) + 1; }
    return c;
  }, [systems]);
  const totals = systems.reduce((a, s) => { const p = progressOf(s); return { done: a.done + p.done, total: a.total + p.total }; }, { done: 0, total: 0 });

  const openSystem = (id: string, tab?: TabId) => { wantFocus.current = true; setOpenTab(tab); setOpen(id); };
  const closeSystem = () => { backTo.current = open; setOpen(null); };
  // after "Back to the list" the focus returns to the row that was open
  useEffect(() => {
    if (open || !backTo.current) return;
    const id = backTo.current;
    backTo.current = null;
    setTimeout(() => document.querySelector<HTMLElement>(`[data-sys="${id}"]`)?.focus(), 0);
  }, [open]);

  const update = (s: RegSystem) => setData((d) => ({ ...d, systems: d.systems.map((x) => (x.id === s.id ? s : x)) }));
  const add = () => { const s = newSystem(); setData((d) => ({ ...d, systems: [...d.systems, s] })); openSystem(s.id, 'details'); track('register-add'); };
  const addMany = () => {
    const { names: list, extra } = parseNames(names);
    if (!list.length) { setAddMsg('Type at least one name, one per line.'); namesRef.current?.focus(); return; }
    const fresh = list.map((name) => ({ ...newSystem(), name }));
    setData((d) => ({ ...d, systems: [...d.systems, ...fresh] }));
    setNames('');
    setAddMsg(`Added ${list.length} system${list.length === 1 ? '' : 's'} to the list${extra ? `. ${extra} more were not added: the limit is ${MAX_NAMES} at a time.` : '.'}`);
    track('register-add');
    namesRef.current?.focus();
  };
  const remove = (id: string) => { setData((d) => ({ ...d, systems: d.systems.filter((x) => x.id !== id) })); setOpen(null); toast('System deleted'); };
  const stamp = new Date().toISOString().slice(0, 10);
  const exportMd = () => { exportFile('markdown', textBlob(registerMarkdown(systems, data.org), 'text/markdown;charset=utf-8'), `ai-register-${stamp}.md`); track('register-export-md'); };
  const exportDocx = async () => {
    setBusy(true);
    try {
      const { registerDocxBlob } = await import('../lib/registerDocx');
      // the same order as the Markdown report: not yet assessed first, then the most severe category
      exportFile('word', await registerDocxBlob(sortForReport(systems), data.org), `ai-register-${stamp}.docx`);
      track('register-export-docx');
    } catch { toast('The Word file could not be created. Try the Markdown export instead.'); }
    setBusy(false);
  };
  const exportCsv = () => { exportFile('csv', textBlob(registerCsv(systems), 'text/csv;charset=utf-8'), `ai-register-${stamp}.csv`); track('register-export-csv'); };
  const exportJson = () => { exportFile('json', textBlob(registerJson(data), 'application/json'), `ai-register-${stamp}.json`); track('register-export-json'); };
  const exportTrustKit = () => { exportFile('json', textBlob(registerJson(data), 'application/json'), 'trust-kit-import.json'); track('register-export-trust-kit'); };
  const onImport = async (f: File) => {
    try {
      const { systems: imp, skipped } = parseImport(await f.text());
      if (!imp.length) { toast('No systems found in that file'); return; }
      const ids = new Set(systems.map((s) => s.id));
      const fresh = imp.filter((s) => !ids.has(s.id));
      setData((d) => ({ ...d, systems: [...d.systems, ...fresh] }));
      toast(`Imported ${fresh.length} system${fresh.length === 1 ? '' : 's'}${imp.length - fresh.length ? `, ${imp.length - fresh.length} already in the register` : ''}${skipped ? `, ${skipped} skipped` : ''}`);
      track('register-import');
    } catch (e) { toast((e as Error).message); }
  };

  const next = dl[0];
  const facts = systems.length === 0 ? undefined : [
    { label: 'Systems', value: String(systems.length) },
    { label: 'EU AI Act', value: categoryFact(systems) },
    { label: 'Next date', value: next ? longDate(next.date.toISOString().slice(0, 10)) : 'None', note: next ? `${next.system || 'Unnamed system'}. ${next.label}` : 'No upcoming dates for these systems.' },
    { label: 'Actions done', value: `${totals.done} of ${totals.total}`, note: systems.length === 1 ? 'For your one system.' : `Across your ${systems.length} systems.` },
  ];

  const addBox = (
    <div className="reg-add">
      <label htmlFor="reg-names">One name per line</label>
      <textarea id="reg-names" ref={namesRef} rows={3} value={names} onChange={(e) => { setNames(e.target.value); if (addMsg) setAddMsg(''); }} placeholder="For example: CV sorter" maxLength={5000} aria-describedby="reg-add-msg" />
      <div className="reg-add-btns">
        <button type="button" className={`btn ${systems.length === 0 ? 'btn-primary' : ''}`} onClick={addMany}>Add to the list</button>
        <button type="button" className="btn" onClick={add}>{systems.length === 0 ? 'Add your first system' : 'Add a system'}</button>
      </div>
      <p id="reg-add-msg" role="status" className="small reg-add-msg">{addMsg}</p>
    </div>
  );

  return (
    <div className="wrap reg-page" style={{ padding: '30px 0 44px' }}>
      <div className="no-print">
        <PageHeader
          trail={[{ label: 'Tools' }, { label: 'My AI register' }]}
          // insertion point: several registers, e.g. one per business unit
          title={<PremiumSlot feature="register.multi-register">My AI register</PremiumSlot>}
          lead={<p>This is your inventory of AI systems and the starting point for an audit. Add each tool, answer a few questions, and the register shows its risk level under the EU AI Act and what to do next.</p>}
          facts={facts}
          factsLabel="Your register at a glance"
          note={<p className="reg-privacy">Stored in this browser only. Nothing is sent anywhere. Use “Back up (JSON)” in the More menu to keep a copy or move it to another computer.</p>}
          actions={systems.length > 0 ? (
            <>
              <button type="button" className="btn btn-primary" onClick={exportMd}>Export a report for my manager</button>
              <ActionMenu label={busy ? 'Preparing…' : 'More'} items={[
                { label: 'Markdown report', onSelect: exportMd },
                ...(hasFeature('export.word') ? [{ label: 'Word report', onSelect: exportDocx, disabled: busy }] : []),
                { label: 'CSV', onSelect: exportCsv },
                { label: 'Print', onSelect: () => window.print() },
                { label: 'Back up (JSON)', onSelect: exportJson },
                { label: 'Export for AI Trust Kit', onSelect: exportTrustKit },
                { label: 'Import JSON', onSelect: () => fileRef.current?.click() },
              ]} />
            </>
          ) : undefined}
        />
        <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) onImport(f); e.target.value = ''; }} />
      </div>

      {systems.length === 0 ? (
        <div className="reg-start no-print">
        <div className="card card-pad raised reg-empty">
          <h2 style={{ fontSize: 'var(--fs-h2)' }}>No systems yet</h2>
          <p className="muted">Begin with what people already use: a chatbot, a CV screener, a sales forecast. Ask around. There are usually more than you think.</p>
          {addBox}
          <label className="reg-org">Organisation<input value={data.org} onChange={(e) => setData((d) => ({ ...d, org: e.target.value }))} placeholder="Optional, appears on exports" maxLength={120} /></label>
          <p className="small muted" style={{ marginTop: 12 }}>Moving from another computer? <button className="link-btn" onClick={() => fileRef.current?.click()}>Restore a backup (JSON)</button></p>
        </div>
        <div className="reg-steps">
          <Path variant="sequence" label="Steps" nodes={START_STEPS} />
        </div>
        </div>
      ) : (
        <>
          <div className={`reg-work no-print${sel ? ' is-open' : ''}`}>
            <div className="reg-left">
              <h2 className="reg-h" id="reg-systems-h" tabIndex={-1}>Systems</h2>
              <div className="card reg-list" role="region" aria-labelledby="reg-systems-h" tabIndex={0}>
                <table className="ex-table reg-table">
                  <thead><tr><th scope="col">System</th><th scope="col">EU AI Act</th><th scope="col">Actions</th></tr></thead>
                  <tbody>
                    {systems.map((s) => {
                      const c = categoryOf(s);
                      const p = progressOf(s);
                      const from = s.assessed ? resultOf(s).euFrom : undefined;
                      return (
                        <tr key={s.id} className={open === s.id ? 'reg-row on' : 'reg-row'}>
                          <td data-label="System"><button className="reg-open" data-sys={s.id} onClick={() => (open === s.id ? closeSystem() : openSystem(s.id))} aria-expanded={open === s.id}>{s.name || 'Unnamed system'}</button><div className="muted small">{s.purpose.slice(0, 80)}</div><div className="muted small reg-meta"><span>Owner: {s.owner || '-'}</span> <span>Status: {STATUS_LABEL[s.status]}</span></div></td>
                          <td data-label="EU AI Act"><span className="reg-tierrow">{s.assessed && <PyramidMini tier={tierOfCategory(c)} />}<span className="tag"><span className="swatch" style={{ background: TONE[c] }} />{REG_LABEL[c]}</span></span>{from && <span className="muted small reg-from">from {from}</span>}</td>
                          <td data-label="Actions">{s.assessed ? <ActionPips done={p.done} total={p.total} /> : <button type="button" className="link-btn reg-answer" onClick={() => openSystem(s.id, 'questions')}>Answer the questions</button>}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="card card-pad reg-addbox">
                <h3>Add systems</h3>
                {addBox}
              </div>
              <label className="reg-org">Organisation<input value={data.org} onChange={(e) => setData((d) => ({ ...d, org: e.target.value }))} placeholder="Optional, appears on exports" maxLength={120} /></label>
            </div>
            <AnimatePresence mode="wait">
              {sel && (
                <motion.div key={sel.id} id="reg-editor" className="reg-right" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
                  <Editor s={sel} startTab={openTab} headRef={editorHead} onChange={update} onDelete={() => { remove(sel.id); setTimeout(() => document.getElementById('reg-systems-h')?.focus(), 0); }} onBack={closeSystem} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="reg-summary no-print">
            <div className="card card-pad">
              <div className="label">Systems by EU AI Act category</div>
              <CategoryBar items={(Object.keys(REG_LABEL) as RegCat[]).map((k) => ({ key: k, label: REG_LABEL[k], color: TONE[k], n: counts[k] ?? 0 }))} />
            </div>
            <div className="card card-pad reg-prog">
              <Ring n={totals.done} total={totals.total} size={58} />
              <div><div className="label">Actions done</div><p className="small muted">{systems.length === 1 ? 'For your one system.' : `Across your ${systems.length} systems.`}</p></div>
            </div>
            <div className="card card-pad reg-dl">
              <div className="label">Coming up</div>
              <ComingUp items={dl} />
            </div>
          </div>
          <div className="no-print">
            <CtaCard title="Turn this register into a trust page" body="Use the same list to answer buyers' security and AI questions." to="/trust-kit" label="Get the AI Trust Kit" event={CTA_EVENTS.register} />
          </div>
        </>
      )}

      {systems.length > 0 && <RegisterSheet systems={systems} org={data.org} stamp={stamp} />}

      {systems.length > 0 && (
        <section className="print-only reg-print">
          <h1>AI register{data.org ? `: ${data.org}` : ''}</h1>
          <p>Printed {stamp} from AI Risk Explorer. Indicative self-assessment; not legal advice.</p>
          {sortForReport(systems).map((s) => {
            const r = resultOf(s);
            const acts = actionsOf(s, r);
            return (
              <div key={s.id} className="reg-print-sys">
                <h2>{s.name || 'Unnamed system'}</h2>
                <p>Owner: {s.owner || '-'} · Status: {STATUS_LABEL[s.status]} · EU AI Act: {euCell(s, r)}</p>
                {s.purpose && <p>{s.purpose}</p>}
                <ul>{acts.map((a) => <li key={a.id}>{s.done[a.id] ? '☑' : '☐'} {a.source}: {a.text}</li>)}</ul>
              </div>
            );
          })}
        </section>
      )}

    </div>
  );
}
