/**
 * The questions of the classification, one entry per screen. Moved out of pages/Classify.tsx unchanged so that
 * /classify/ and the questions tab of /register/ ask the same questions with the same answer object (`Answers`).
 * Only the function names are new: legends, hints, option lists and summaries are the words the wizard always used.
 */
import { AREA_TEXT, EMPTY, type Answers } from '../../lib/classify';
import { AREAS, BANNED, INTERACT, ROLE, SERVICES, WHERE } from '../../lib/classifyOptions';
import type { QKey } from '../../lib/register';
import { Multi, Radio } from '../Choice';

export interface Step {
  id: string;
  legend: string;
  hint?: string;
  /** a short line under the options, for a question with a "Not sure" answer */
  help?: string;
  show?: (a: Answers) => boolean;
  ok?: (a: Answers) => boolean;
  /** `ns` keeps radio names apart when several questionnaires could be on one page */
  body: (a: Answers, set: (p: Partial<Answers>) => void, ns?: string) => JSX.Element;
  summary: (a: Answers) => string;
}

export const STEPS: Step[] = [
  { id: 'where', legend: 'Where will it be used or offered?', hint: 'Select all that apply.', ok: (a) => a.where.length > 0, body: (a, set) => <Multi opts={WHERE} value={a.where} set={(v) => set({ where: v })} />, summary: (a) => a.where.map((w) => WHERE.find((x) => x.v === w)!.l).join(', ') || '—' },
  { id: 'role', legend: 'What is your role?', body: (a, set, ns = '') => <Radio name={`${ns}role`} opts={ROLE} value={a.role} set={(v) => set({ role: v })} />, summary: (a) => ROLE.find((x) => x.v === a.role)!.d! },
  { id: 'banned', legend: 'Does it do any of the following?', hint: 'The practices the EU AI Act bans, paraphrased.', body: (a, set) => <Multi opts={BANNED} value={a.banned} set={(v) => set({ banned: v })} none="None of these" />, summary: (a) => (a.banned.length ? `${a.banned.length} banned practice(s)` : 'None') },
  { id: 'product', legend: 'Is it a product, or a safety part of a product, covered by EU product law that needs a third-party check?', hint: 'For example medical devices, machinery, toys, lifts or vehicles.', help: 'Not sure? Choose “Not sure”. The result then says what to check.', body: (a, set, ns = '') => <Radio name={`${ns}product`} opts={[{ v: 'yes', l: 'Yes' }, { v: 'no', l: 'No' }, { v: 'unsure', l: 'Not sure' }]} value={a.product} set={(v) => set({ product: v as Answers['product'] })} />, summary: (a) => ({ yes: 'Yes', no: 'No', unsure: 'Not sure' })[a.product] },
  {
    id: 'area', legend: 'Which area does it make or support decisions in?', hint: 'These are the high-risk areas in Annex III of the EU AI Act.',
    ok: (a) => a.area !== 'services' || !!a.service,
    body: (a, set, ns = '') => (
      <>
        <Radio name={`${ns}area`} opts={AREAS} value={a.area} set={(v) => set({ area: v, service: v === 'services' ? a.service : undefined })} />
        {a.area === 'services' && (
          <fieldset className="sub">
            <legend className="label">What exactly does it do?</legend>
            <Radio name={`${ns}service`} opts={SERVICES} value={a.service} set={(v) => set({ service: v })} />
          </fieldset>
        )}
      </>
    ),
    summary: (a) => (a.area === 'none' ? 'None' : AREA_TEXT[a.area].split(' (')[0] + (a.service ? ` · ${SERVICES.find((x) => x.v === a.service)!.l.toLowerCase()}` : '')),
  },
  {
    id: 'narrow', legend: 'Does it only do a narrow procedural task, improve work a person has already done, spot patterns without replacing human judgement, or do preparatory work, and does it not profile people?',
    hint: 'This is the exception in Art. 6(3). If yes, you must document this assessment and still register the system.',
    show: (a) => a.area !== 'none' && a.product !== 'yes' && a.service !== 'fraud', ok: (a) => !!a.narrow,
    body: (a, set, ns = '') => <Radio name={`${ns}narrow`} opts={[{ v: 'yes', l: 'Yes, all of that applies' }, { v: 'no', l: 'No' }]} value={a.narrow} set={(v) => set({ narrow: v as 'yes' | 'no' })} />,
    summary: (a) => (a.narrow === 'yes' ? 'Narrow task' : 'No'),
  },
  { id: 'gpai', legend: 'Is it a general-purpose AI model that you develop and place on the market?', body: (a, set, ns = '') => <Radio name={`${ns}gpai`} opts={[{ v: 'no', l: 'No' }, { v: 'yes', l: 'Yes' }, { v: 'systemic', l: 'Yes, trained with more than 10²⁵ floating-point operations' }]} value={a.gpai} set={(v) => set({ gpai: v as Answers['gpai'] })} />, summary: (a) => ({ no: 'No', yes: 'Yes', systemic: 'Yes, above 10²⁵' })[a.gpai] },
  { id: 'interact', legend: 'Does it do any of these?', hint: 'Select all that apply.', body: (a, set) => <Multi opts={INTERACT} value={a.interact} set={(v) => set({ interact: v })} none="None of these" />, summary: (a) => (a.interact.length ? a.interact.length + ' selected' : 'None') },
  {
    id: 'data', legend: 'Personal data and automated decisions',
    body: (a, set, ns = '') => (
      <>
        <p className="small muted" style={{ margin: '0 0 6px' }}>Does it process personal data?</p>
        <Radio name={`${ns}personal`} opts={[{ v: 'yes', l: 'Yes' }, { v: 'no', l: 'No' }]} value={a.personal} set={(v) => set({ personal: v as 'yes' | 'no' })} />
        <p className="small muted" style={{ margin: '14px 0 6px' }}>Does it make decisions with legal or similarly significant effects on people without meaningful human involvement?</p>
        <Radio name={`${ns}automated`} opts={[{ v: 'yes', l: 'Yes' }, { v: 'no', l: 'No' }]} value={a.automated} set={(v) => set({ automated: v as 'yes' | 'no' })} />
      </>
    ),
    summary: (a) => `${a.personal === 'yes' ? 'Personal data' : 'No personal data'}${a.automated === 'yes' ? ', automated decisions' : ''}`,
  },
  { id: 'agent', legend: 'Does it act on its own with tools, such as payments, email, code or a web browser?', body: (a, set, ns = '') => <Radio name={`${ns}agent`} opts={[{ v: 'yes', l: 'Yes' }, { v: 'no', l: 'No' }]} value={a.agent} set={(v) => set({ agent: v as 'yes' | 'no' })} />, summary: (a) => (a.agent === 'yes' ? 'Yes' : 'No') },
];

/** the steps that apply to these answers (the narrow-task question only applies for some areas) */
export function visibleSteps(a: Answers): Step[] { return STEPS.filter((s) => !s.show || s.show(a)); }

/** answers each step shows pre-selected (the starting answers in EMPTY); the "where" and "narrow" questions start empty */
export const STEP_KEYS: Record<string, (keyof Answers)[]> = { role: ['role'], banned: ['banned'], product: ['product'], area: ['area'], gpai: ['gpai'], interact: ['interact'], data: ['personal', 'automated'], agent: ['agent'] };

/** the register's question keys behind each step, so "Next" can confirm them (see withAnswers in lib/register.ts) */
export const STEP_QKEYS: Record<string, QKey[]> = { where: ['where'], role: ['role'], banned: ['banned'], product: ['product'], area: ['area', 'service'], narrow: ['narrow'], gpai: ['gpai'], interact: ['interact'], data: ['personal', 'automated'], agent: ['agent'] };

/** a step still shows an answer nobody chose: it equals the starting answer and was not chosen or confirmed */
export function showsStartAnswer(step: Step, a: Answers, chosen: ReadonlySet<string>): boolean {
  return (STEP_KEYS[step.id] ?? []).some((k) => !chosen.has(k) && JSON.stringify(a[k]) === JSON.stringify(EMPTY[k]));
}

/** "Question 3 of up to 10", or "Result" once every question is behind */
export function countLabel(index: number, visible: number, max: number): string {
  return index >= visible ? 'Result' : `Question ${index + 1} of up to ${max}`;
}

/** share of the questions behind the person, 0 to 1 */
export function progressShare(index: number, visible: number): number {
  return visible <= 0 ? 0 : Math.min(index, visible) / visible;
}

/** the short name of a step in the answer summary (the legend up to its question mark, cut at 46 characters) */
export function stepLabel(legend: string): string {
  return legend.split('?')[0].slice(0, 46) + (legend.length > 46 ? '…' : '');
}
