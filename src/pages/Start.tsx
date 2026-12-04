import { useEffect, useState } from 'react';
import { Icon } from '../components/companies/icons';
import type { IconName } from '../components/companies/types';
import { startTour } from '../components/Tour';
import { PageHeader } from '../components/ui/PageHeader';
import { MainPath, RolePath, type StartStep } from './start/StartPath';
import { readStepStates, type StepState } from './start/startLogic';
import './start/start.css';

type Step = StartStep;
interface Audience { id: string; title: string; lead: string; steps: Step[]; icon?: IconName }

/** The main reader: the person who has just been handed AI compliance. */
export const MAIN: Audience = {
  id: 'compliance',
  title: 'Start with your AI inventory',
  lead: 'For compliance, privacy, risk or legal staff, often the person who has just been told “you own AI now”. You get the rules that apply to each of your AI systems, the next step for each, and templates to adapt.',
  steps: [
    { t: 'List your AI systems', d: 'Add each system to your register and answer a few questions. It stays in your browser.', to: '/register', icon: 'clipboard' },
    { t: 'Check one system in depth', d: 'Run the classification wizard and keep the result as a link or a Markdown file.', to: '/classify', icon: 'search' },
    { t: 'Find your law', d: 'Definitions, deadlines, who enforces it and common misreadings, including the 2026 changes to the EU AI Act.', to: '/rules/eu', icon: 'flag' },
    { t: 'Reuse one control for many laws', d: 'The crosswalk shows where one control, such as human oversight, meets several frameworks at once.', to: '/crosswalk', icon: 'swap' },
    { t: 'Take the templates', d: 'Intake form, inventory, risk assessment, fundamental-rights impact assessment and more.', to: '/toolkit', icon: 'file' },
  ],
};

export const OTHERS: Audience[] = [
  {
    id: 'trainers',
    icon: 'together',
    title: 'You run training',
    lead: 'For trainers, L&D teams, consultants and lecturers. You get simulations people can break and fix, workshop slides with notes, team plans, quizzes for your learning platform and a printable certificate.',
    steps: [
      { t: 'Run the 60-minute workshop', d: 'Presenter slides with learning objectives, timings, group tasks and notes for you, plus a printable handout.', to: '/workshop' },
      { t: 'Pick a learning track for each role', d: 'Seven routes, from a 15-minute board briefing to a full track for legal teams.', to: '/tracks' },
      { t: 'Send a pre-set scenario', d: 'Set up any example, press “Share this setup” and send the link. Everyone starts from the same state.', to: '/model/credit?p=zip' },
      { t: 'Check what people learned', d: 'Short quizzes with explanations. A score of 80% adds the module to a printable certificate.', to: '/quiz' },
      { t: 'Train a whole team', d: 'Pick tracks and quizzes, send one link, and collect a record of who completed what. The quizzes also come as SCORM packages.', to: '/team' },
    ],
  },
  {
    id: 'builders',
    icon: 'box',
    title: 'You build or buy AI systems',
    lead: 'For product managers, data scientists, engineers and security teams. You get the ways your type of system fails, the controls that work, and the security weaknesses attackers use.',
    steps: [
      { t: 'Find the example closest to your system', d: 'Examples from classical models to agents, each showing what goes wrong and which safeguard fixes it.', to: '/' },
      { t: 'See it through the security lens', d: 'The OWASP guide covers the LLM and agent weaknesses that apply.', to: '/rules/owasp' },
      { t: 'Run through a pre-launch checklist', d: 'Every example ends with a “Before go-live” checklist you can tick off and copy.', to: '/model/travel-agent#checklist' },
      { t: 'Ask vendors the right questions', d: 'Fifteen questions for suppliers of AI systems and features.', to: '/toolkit' },
    ],
  },
  {
    id: 'learners',
    icon: 'book',
    title: 'You study or teach AI governance',
    lead: 'For students, researchers and lecturers. You get free, citable material that compares frameworks on the same examples.',
    steps: [
      { t: 'Start with the basics', d: 'How models work and where risk enters, in about ten minutes.', to: '/basics' },
      { t: 'Compare frameworks', d: 'Topics side by side, a scoring rubric, a gap finder and data you can download as CSV.', to: '/compare' },
      { t: 'Browse real cases', d: 'Incidents, rulings and reports, filterable by harm, sector and country.', to: '/cases' },
      { t: 'Cite the site', d: 'Citation details and the content licence are on the About page.', to: '/about' },
    ],
  },
];

/** kept for anything that still imports the full list */
export const AUDIENCES: Audience[] = [MAIN, ...OTHERS];

export default function Start() {
  // old links such as /start/#trainers open the matching card
  useEffect(() => {
    // print shows every role: open the cards first, close again afterwards
    const reopened: HTMLDetailsElement[] = [];
    const before = () => document.querySelectorAll<HTMLDetailsElement>('.start-other:not([open])').forEach((d) => { d.open = true; reopened.push(d); });
    const after = () => { reopened.splice(0).forEach((d) => { d.open = false; }); };
    window.addEventListener('beforeprint', before);
    window.addEventListener('afterprint', after);
    const id = location.hash.slice(1);
    const el = id ? document.getElementById(id) : null;
    if (el instanceof HTMLDetailsElement) el.open = true;
    const t = id ? setTimeout(() => el?.scrollIntoView({ block: 'start' }), 150) : undefined;
    return () => { clearTimeout(t); window.removeEventListener('beforeprint', before); window.removeEventListener('afterprint', after); };
  }, []);
  const [states] = useState<StepState[]>(() => readStepStates(MAIN.steps.length));
  return (
    <div className="wrap start-page">
      <PageHeader
        trail={[{ label: 'Start here' }]}
        title="Start here"
        lead={<p>Most visitors arrive with one job. Find yours below and follow the steps.</p>}
      />

      <section id={MAIN.id} className="start-main" aria-labelledby="start-main-h">
        <h2 id="start-main-h">{MAIN.title}</h2>
        <p className="start-main-lead">{MAIN.lead}</p>
        <MainPath steps={MAIN.steps} states={states} label={MAIN.title} />
      </section>

      <section className="start-others" aria-labelledby="start-others-h">
        <h2 id="start-others-h" className="start-others-h">Here for something else?</h2>
        {OTHERS.map((a) => {
          // the whole lead stays in the closed head, as before: nothing becomes visible only after opening
          return (
            <details key={a.id} id={a.id} className="start-other">
              <summary>
                {a.icon && <span className="start-role-ico" aria-hidden="true"><Icon name={a.icon} size={24} /></span>}
                <span><b>{a.title}</b><span className="muted start-other-lead">{a.lead}</span></span>
              </summary>
              <RolePath steps={a.steps} label={a.title} />
            </details>
          );
        })}
      </section>

      <p className="start-tour">
        <Icon name="route" size={20} className="start-tour-ico" />
        <span>New to the site? <button className="link-btn" onClick={startTour}>Take the 60-second tour</button> of the examples map.</span>
      </p>
    </div>
  );
}
