import { HowWeKnow } from '../components/companies/HowWeKnow';
import { Breadcrumbs, Toc } from '../components/Nav';
import { Path } from '../components/stage';
import { copyText, toast } from '../components/Toast';
import { FRAMEWORKS } from '../data/frameworks';
import { LABS } from '../data/labs';
import { contactPrivacy, correctionLink, whoRuns } from '../data/aboutText';
import { BRAND_NAME, BRAND_URL, SITE, fmtDate } from '../data/site';
import { SHOW_DRAFT_LABELS } from '../lib/draftLabels';
import { url } from '../lib/util';
import { Icon } from '../components/companies/icons';
import { FactTiles, type Tile } from './about/AboutTiles';
import { EvidenceChain } from './about/EvidenceChain';
import './about/about.css';

const TOC = [
  { id: 'purpose', label: 'Purpose' }, { id: 'who-runs', label: 'Who runs this site' }, { id: 'how-it-works', label: 'How it works' },
  { id: 'method', label: 'Method' }, { id: 'how-we-know', label: 'How we know' }, { id: 'corrections', label: 'Corrections policy' },
  { id: 'not-legal-advice', label: 'Not legal advice' }, { id: 'licence', label: 'Licence' }, { id: 'cite', label: 'How to cite' }, { id: 'privacy', label: 'Privacy' },
];

const HOW_IT_WORKS: Tile[] = [
  { id: 'synthetic', icon: 'table', text: 'All data is synthetic. The organisation “Meridian”, its people and the news headlines in the simulations are fictional.' },
  { id: 'trained', icon: 'window', text: 'The classical models (for example, logistic regression for credit scoring) are trained live in your browser on that synthetic data.' },
  { id: 'scripted', icon: 'chat', text: 'Generative AI and agent behaviour is scripted to show realistic failure patterns; no language model runs on the site.' },
  { id: 'indicative', icon: 'chart', text: 'Risk scores, the trade-off figures and the Compare strength scores are indicative and meant for teaching.' },
];

const PRIVACY: Tile[] = [
  { id: 'cookies', icon: 'shield', head: 'No cookies', text: 'No cookies, no advertising and no tracking of individuals.' },
  { id: 'counts', icon: 'chart', head: 'Counts only', text: 'A cookieless visit counter (GoatCounter) records page views without personal data, to show how often the site is used. It also counts, anonymously, when a feature is used (for example a template download, a finished quiz or an export from the AI register). Only the name of the feature is sent, never anything you type.' },
  { id: 'third', icon: 'globe', head: 'No third-party', text: 'Fonts are served from this site; no other third-party requests are made.' },
  { id: 'local', icon: 'lock', head: 'Local only', text: 'Your progress, checklists, quiz results, certificate name, AI register and team training records are kept in your browser’s local storage only. Nothing is sent anywhere.' },
];

const CITATION = `Shafaei, S. (2026). AI Risk Explorer. ${SITE.url}`;

/** Everything this site stores in the browser. */
export function resetProgress() {
  try {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && /^(aro-progress|are-check-|are-quiz|are-track|tour-done|are-recent-searches)/.test(k)) keys.push(k);
    }
    keys.forEach((k) => localStorage.removeItem(k));
  } catch { /* ignore */ }
  window.dispatchEvent(new Event('aro-progress'));
}

export default function About() {
  const fix = correctionLink();
  return (
    <div className="with-rail about-page">
      <Toc items={TOC} />
      <div className="rail-main">
      <div className="wrap" style={{ padding: '30px 0 44px' }}>
      <div className="stack about">
        <Breadcrumbs trail={[{ label: 'About' }]} />
        <h1>About AI Risk Explorer</h1>
        <p className="lead">A free training resource that shows, with working examples, how AI systems fail and what {FRAMEWORKS.length} governance frameworks expect organisations to do about it.</p>

        <h2 id="purpose">Purpose</h2>
        <p>Most AI governance training is either abstract or legal. This site starts from the system instead: {LABS.length} realistic uses of AI, from a spam filter to a team of purchasing agents, each with problems you can switch on and safeguards you can test. The rules are then mapped onto the same examples, so the link between a legal duty and a practical control is visible.</p>

        <h2 id="who-runs">Who runs this site</h2>
        <p>{whoRuns()}{BRAND_NAME && BRAND_URL && <> <a href={BRAND_URL} target="_blank" rel="noopener noreferrer">Visit {BRAND_NAME}<Icon name="external" size={16} className="ico-end" /><span className="sr-only"> (opens in a new tab)</span></a></>}</p>
        {/* TODO(owner): add the author's name, role and a short bio when you want them shown. Do not invent details. */}

        <h2 id="how-it-works">How it works</h2>
        <FactTiles tiles={HOW_IT_WORKS} label="How it works" />

        <h2 id="method">Method</h2>
        <EvidenceChain />
        <p>Each example is classified under each framework from the framework’s own categories, with the requirements that apply and the safeguards in the simulation that meet them. Compare scores follow a published <a href={url('/compare')}>four-level rubric</a>. Real cases are chosen because they are well documented in public reporting, court decisions or regulators’ publications, and show the failure the example teaches. They are summarised, not quoted.</p>
        <p>The facts about the rules come from official sources, and every guide lists them. The rules data will come from the operator’s AI Obligation Graph. Every item in it carries a review status. {SHOW_DRAFT_LABELS ? 'Items marked “Draft – not yet reviewed” were drafted with AI help and have not yet been checked by a person.' : 'Its items were drafted with AI help and have not yet been checked by a person.'}</p>
        <p>The content was last reviewed on {fmtDate(SITE.reviewed)}. It is reviewed at least quarterly and after major legal changes. Changes are listed on the <a href={url('/updates')}>site updates page</a>.</p>

        <HowWeKnow plain />

        <h2 id="corrections">Corrections policy</h2>
        <Path variant="sequence" orientation="horizontal" className="about-flow" label="How a correction is handled" nodes={[{ id: 'report', label: 'Report' }, { id: 'check', label: 'Check against the official source' }, { id: 'fix', label: 'Correct and log, or explain' }]} />
        <p>Spotted something wrong or out of date? Tell us which page, what is wrong and, if you can, a source. <a href={fix.href} {...(fix.href.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noopener noreferrer' })}>{fix.label}{fix.href.startsWith('mailto:') ? '' : <><Icon name="external" size={16} className="ico-end" /><span className="sr-only"> (opens in a new tab)</span></>}</a>.</p>
        <p>After a report, we check it against the official source. If it is right, we correct the page and add a line to the site updates page. If we disagree, we say why where we can. We do not promise a response time.</p>

        <h2 id="not-legal-advice">Not legal advice</h2>
        <p>This site is a training resource. The legal summaries are simplified and may be out of date, and they do not take your facts into account. They are not legal advice, and no lawyer–client relationship comes from using the site. Check the official sources, and ask a qualified lawyer where a decision depends on it.</p>

        <h2 id="licence">Licence</h2>
        <p>Content is licensed under <a href={`${SITE.repo}/blob/main/CONTENT_LICENSE.md`} target="_blank" rel="noopener noreferrer">CC BY 4.0</a> and code under the <a href={`${SITE.repo}/blob/main/LICENSE`} target="_blank" rel="noopener noreferrer">MIT licence</a>. The templates in the toolkit are free to adapt.</p>

        <h2 id="cite">How to cite</h2>
        <div className="cite">
          <code>{CITATION}</code>
          <button className="btn btn-sm" onClick={async () => { if (await copyText(CITATION)) toast('Citation copied'); }}>Copy</button>
        </div>

        <h2 id="privacy">Privacy</h2>
        <FactTiles tiles={PRIVACY} label="Privacy" cols={2} />
        {contactPrivacy().length > 0 && <ul>{contactPrivacy().map((t) => <li key={t}>{t}</li>)}</ul>}
        <div>
          <button className="btn" onClick={() => { resetProgress(); toast('Progress reset'); }}>Reset my progress</button>
          <p className="dim small" style={{ marginTop: 6 }}>Clears explored examples, checklists, quiz results, learning-track progress and recent searches in this browser. Your AI register is kept; delete systems on the register page if you want to remove it.</p>
        </div>
      </div>
      </div>
      </div>
    </div>
  );
}
