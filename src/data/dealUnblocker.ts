import type { SprintPage } from './sprintTypes';
import { PRICES, fmtEur } from './site';
import { rng } from '../lib/util';

export const DEAL: SprintPage = {
  route: '/deal-unblocker',
  eyebrow: '5-day sprint · For B2B AI SaaS vendors with a stalled EU enterprise deal',
  title: 'Stalled in procurement review? Five days to a questionnaire answered with evidence.',
  opening: { muted: '5-Day Enterprise AI Deal Unblocker', white: 'Stalled in procurement review? Five days to a questionnaire answered with evidence.' },
  lead:
    'EU enterprise buyers send 100 to 200 questions covering AI Act role, GDPR, model provenance, security and oversight. Engineers answer from memory, legal hedges, and the deal waits. We work out the real answers from your architecture, write them with evidence references, and hand you a pack you reuse for the next buyer.',
  proof: [
    '5 working days',
    `${fmtEur(PRICES.dealPack)} fixed per deal pack`,
    'Free 24-hour triage first',
    'Answers reusable for the next buyer',
  ],
  freeOffer: {
    label: 'Get a free 24-hour questionnaire triage',
    note: 'Send the questionnaire. Within 24 hours you get back which questions block the deal, which you can already answer, and what evidence is missing.',
  },
  problem: {
    kicker: 'The problem',
    heading: 'Reviews stall on answers nobody can evidence',
    body: [
      'The questionnaire is rarely hard question by question. It stalls because the answers sit in different heads, nobody owns the AI Act ones, and the buyer wants a reference, not a promise.',
      'Each week of delay is a week your champion spends defending you to their own security and legal teams.',
    ],
    points: [
      { title: 'Answers live in people\u2019s heads', body: 'Which model, which data, which sub-processors. The facts exist, but nothing written down backs them.' },
      { title: 'Legal hedges, engineering guesses', body: 'Role and classification under the AI Act need an engineering reading of the product, not a disclaimer.' },
      { title: 'Every buyer asks again', body: 'Without a reusable evidence pack, each new questionnaire restarts the same work.' },
    ],
  },
  example: {
    kicker: 'The matrix',
    heading: 'One questionnaire, before and after',
    intro:
      'Each square is one question. Switch between a spreadsheet that mostly says TBD and the evidence pack: every answer carries a reference, and the gaps are stated, not hidden.',
    note:
      'Select any square to read the question, the answer before and after, and the evidence behind it. The AI-BOM beside it fills in as the product\u2019s components are documented.',
  },
  process: {
    kicker: 'The 5 days',
    heading: 'From questionnaire to handover in one working week',
    steps: [
      { marker: 'Step 0', title: 'Free 24-hour triage', body: 'You send the questionnaire. We return the questions that block the deal, those you can already answer, and the evidence still missing.' },
      { marker: 'Day 1', title: 'Intake', body: 'The questionnaire, your product architecture and any existing policies. One call with the engineer who knows the system best.' },
      { marker: 'Day 2', title: 'Role, classification and AI-BOM', body: 'Provider or deployer, with the Annex III, Art. 50 and GPAI touchpoints checked. The AI-BOM lists every model, dataset and provider in the product.' },
      { marker: 'Day 3', title: 'Answers drafted', body: 'Every answer is written with a reference to the evidence behind it. Where the honest answer is a gap, we say so and add a remediation plan.' },
      { marker: 'Day 4', title: 'Evidence pack assembled', body: 'AI-BOM, model and data provenance, oversight and logging description, sub-processor list and Art. 50 transparency wording.' },
      { marker: 'Day 5', title: 'Review and handover', body: 'Walkthrough with your sales or security lead. The answers are stored so the next questionnaire starts from them.' },
    ],
  },
  deliverables: {
    kicker: 'Deliverables',
    heading: 'What you hand to the buyer',
    items: [
      { title: 'Completed questionnaire', body: 'Every question answered, each answer with an evidence reference. Gaps are disclosed with a plan.' },
      { title: 'AI-BOM and system card', body: 'A machine-readable AI bill of materials in CycloneDX style, plus a human-readable system card.' },
      { title: 'Reusable evidence pack', body: 'The documents behind the answers, plus text for your trust page, ready for the next buyer.' },
      { title: 'Buyer-call preparation', body: 'A 45-minute session with your champion on the questions the buyer is likely to press.' },
    ],
  },
  pricing: {
    kicker: 'Pricing',
    heading: 'Fixed price per deal pack',
    primary: { amount: PRICES.dealPack, label: '5-Day Enterprise Deal Unblocker, per deal pack' },
    extras: [
      { amount: PRICES.keepCurrentMonthly, label: 'Keep Current: answers and evidence updated as your product changes. Optional.', suffix: '/month' },
    ],
    terms: [
      'Excl. VAT.',
      'Payment: 50% on kickoff, 50% on delivery.',
      'Free 24-hour questionnaire triage before you commit.',
    ],
    included: [
      'Completed questionnaire with evidence references',
      'AI-BOM and system card',
      'Reusable evidence pack and trust-page text',
      '45-minute buyer-call preparation',
      'One round of buyer follow-up questions within 30 days',
    ],
    excluded: [
      'Legal opinions or contract negotiation',
      'Penetration testing',
      'Certifications (ISO/IEC 42001, SOC 2)',
      'Making product changes',
    ],
  },
  faq: {
    kicker: 'Questions',
    heading: 'Before you send the questionnaire',
    items: [
      { q: 'Is this legal advice?', a: 'No. It is an engineering reading of your product against the questions. We work alongside your counsel, and contract negotiation stays with them.' },
      { q: 'What if our answers reveal a real gap?', a: 'We say so. The pack states the gap plainly and adds a remediation plan with an owner and a date. Buyers trust that more than a bluff.' },
      { q: 'What access do you need?', a: 'The questionnaire, a description or diagram of the architecture, and any existing policies. One call with your engineer. We do not need production access or customer data.' },
      { q: 'Can you handle questionnaires in German?', a: 'We work in English. For German-language questionnaires, ask in the triage.' },
      { q: 'What does Keep Current cover?', a: `For ${fmtEur(PRICES.keepCurrentMonthly)} a month we update the answers, the AI-BOM and the evidence references when your product changes, such as a new model, provider or sub-processor.` },
    ],
  },
  contact: {
    heading: 'Send the questionnaire',
    body: 'The triage is free and comes back within 24 hours: the blocking questions, what you can already answer, and the evidence you are missing. Booking the sprint is a separate decision.',
  },
};

/* ------------------------------------------------------------------------
   Readiness matrix data (illustrative; deterministic)
   ------------------------------------------------------------------------ */

export type CellStatus = 'tbd' | 'partial' | 'blocking' | 'answered' | 'gap';

export interface Evidence { id: string; title: string }
export interface QTemplate {
  q: string;
  partial: string;
  after: string;
  ev: string;
  gap?: string;
}
export interface Domain { id: string; label: string; count: number; qs: QTemplate[] }
export interface Cell {
  n: number;            // 1..145
  qid: string;          // 'Q-001'
  domain: Domain;
  q: QTemplate;
  before: CellStatus;
  after: CellStatus;
  isGap: boolean;
}

export const EVIDENCE: Record<string, string> = {
  'EV-01': 'Role and classification memo',
  'EV-02': 'Art. 5 prohibited-practices assessment',
  'EV-03': 'AI-BOM (CycloneDX) and system card',
  'EV-04': 'Model and dataset provenance register',
  'EV-05': 'Data-use statement and contract clause',
  'EV-06': 'Data flow diagram and retention schedule',
  'EV-07': 'DPIA for the AI features',
  'EV-08': 'Access control and logging description',
  'EV-09': 'AI security test plan and results',
  'EV-10': 'Human oversight procedure',
  'EV-11': 'Art. 50 transparency wording and screens',
  'EV-12': 'Instructions for use for deployers',
  'EV-13': 'Incident and logging procedure',
  'EV-14': 'Post-release monitoring plan',
  'EV-15': 'Sub-processor register',
  'EV-16': 'GPAI provider documentation index',
};

export const DOMAINS: Domain[] = [
  {
    id: 'role', label: 'AI Act role & classification', count: 22,
    qs: [
      { q: 'Is the AI system classified as high-risk under the EU AI Act? Provide the reasoning.', partial: 'Sales deck says "not high-risk". No written reasoning.', after: 'Not high-risk. The intended use matches no Annex III use case; the memo walks through each Annex III area and the Art. 6(3) conditions.', ev: 'EV-01' },
      { q: 'Are you a provider, a deployer, or both under the AI Act for this product?', partial: 'Legal says "provider". Not documented per component.', after: 'Provider of the system, and deployer of one third-party model used through its API. Role table per component attached.', ev: 'EV-01' },
      { q: 'Does the product perform any use case listed in Annex III?', partial: 'Believed no. Nobody has checked the list.', after: 'No Annex III use case is the intended purpose. Each area checked, with the reason it does not apply.', ev: 'EV-01', gap: 'One optional feature, candidate ranking in the beta, can touch Annex III point 4. Disclosed: off by default, restricted by contract, scope change planned for next quarter.' },
      { q: 'Which Art. 5 prohibited practices have you assessed, and with what result?', partial: 'Mentioned in a policy. No assessment on file.', after: 'Every Art. 5 practice assessed; none applies. Dated assessment signed by the engineering lead.', ev: 'EV-02' },
    ],
  },
  {
    id: 'data', label: 'Data protection (GDPR)', count: 24,
    qs: [
      { q: 'Do you train on customer data?', partial: 'Terms say "may improve services". Unclear for the model.', after: 'No. Customer data is not used to train or fine-tune any model. Contract clause and technical control referenced.', ev: 'EV-05' },
      { q: 'Where is customer data stored and processed, including during model inference?', partial: 'Storage region known. Inference path not documented.', after: 'Stored and processed in the EU, including inference. Data flow diagram attached.', ev: 'EV-06' },
      { q: 'What is the retention period for prompts and outputs?', partial: 'Retention "as needed".', after: 'Fixed default retention, configurable by the customer; deletion job log attached.', ev: 'EV-06' },
      { q: 'Is a data protection impact assessment available for the AI features?', partial: 'A template was started.', after: 'DPIA completed and signed off by the data protection lead.', ev: 'EV-07', gap: 'DPIA is drafted but not yet signed off. Disclosed with a named owner and a sign-off date.' },
    ],
  },
  {
    id: 'prov', label: 'Model provenance', count: 20,
    qs: [
      { q: 'Which models does the product use, and who provides them?', partial: 'Provider named in a blog post, versions not listed.', after: 'Every model, version and provider listed in the AI-BOM, with the role each plays in the product.', ev: 'EV-03' },
      { q: 'Describe the training and fine-tuning data sources and their licences.', partial: '"Public and licensed data."', after: 'Base model: provider documentation referenced. Fine-tuning data: own and licensed sources, each listed in the dataset register.', ev: 'EV-04' },
      { q: 'How are model versions pinned, and how are customers told about changes?', partial: 'Versions float. Changes announced informally.', after: 'Versions pinned per release; model changes go through a change note sent to customers.', ev: 'EV-03' },
      { q: 'What are the known limitations of the model for your intended use?', partial: 'Known to the team. Not written down.', after: 'Limitations documented in the system card, with the conditions under which output is unreliable.', ev: 'EV-04' },
    ],
  },
  {
    id: 'sec', label: 'Security', count: 26,
    qs: [
      { q: 'Describe your protections against prompt injection and data exfiltration.', partial: 'Some input filtering. No test results.', after: 'Layered controls described, with the test plan and the latest results attached.', ev: 'EV-09' },
      { q: 'How is staff access to customer data controlled and logged?', partial: 'Role-based access exists. Logging not described.', after: 'Access model and audit logging described, including review cadence.', ev: 'EV-08' },
      { q: 'Which security certifications do you hold, and for what scope?', partial: 'Report requested by procurement; not available.', after: 'Current status stated as it is, with scope and controls mapped to the questionnaire.', ev: 'EV-08', gap: 'No SOC 2 report yet. Disclosed with the controls mapped to the buyer\u2019s requirements and an audit timeline.' },
      { q: 'How do you test AI-specific vulnerabilities before release?', partial: 'Ad hoc manual checks.', after: 'Test plan covering injection, leakage and misuse; results kept per release.', ev: 'EV-09' },
    ],
  },
  {
    id: 'ovs', label: 'Human oversight', count: 14,
    qs: [
      { q: 'How can a human override or stop the AI system\u2019s output?', partial: 'Users can ignore output. No stop mechanism described.', after: 'Override and stop controls described per workflow, with who can use them.', ev: 'EV-10' },
      { q: 'Who is responsible for oversight, and how are they trained?', partial: 'Owner unclear.', after: 'Named oversight role with a written procedure and onboarding guidance.', ev: 'EV-10' },
      { q: 'Which decisions are made fully automatically?', partial: 'Not mapped.', after: 'Decision map: which outputs are advisory and which act without review.', ev: 'EV-10' },
    ],
  },
  {
    id: 'trn', label: 'Transparency (Art. 50)', count: 12,
    qs: [
      { q: 'How do users know they are interacting with an AI system?', partial: 'Mentioned in the terms of service only.', after: 'Disclosure at first interaction and a persistent label; wording reviewed against Art. 50 and shown in screenshots.', ev: 'EV-11' },
      { q: 'Is AI-generated content marked or detectable?', partial: 'Not addressed.', after: 'Generated content is labelled in the interface and in exported files.', ev: 'EV-11', gap: 'Machine-readable marking of text output is not in place. Disclosed: interface label exists, marking is planned with a delivery date.' },
      { q: 'Do you provide instructions for use to deployers?', partial: 'A help-centre article exists.', after: 'Instructions for use cover purpose, limits, oversight and logging.', ev: 'EV-12' },
    ],
  },
  {
    id: 'mon', label: 'Monitoring & incidents', count: 15,
    qs: [
      { q: 'How do you detect and handle serious incidents involving the AI system?', partial: 'General incident process, nothing AI-specific.', after: 'AI incident criteria, escalation path and customer notification steps documented.', ev: 'EV-13' },
      { q: 'What logs are kept for the AI system, and for how long?', partial: 'Application logs only.', after: 'Log scope and retention stated, including model inputs and outputs where permitted.', ev: 'EV-13' },
      { q: 'How do you monitor model quality and drift after release?', partial: 'Customer complaints are the signal.', after: 'Monitoring plan with metrics, thresholds and review cadence.', ev: 'EV-14' },
    ],
  },
  {
    id: 'sub', label: 'Sub-processors & GPAI', count: 12,
    qs: [
      { q: 'List all sub-processors that process customer data in model inference.', partial: 'Public list is out of date.', after: 'Register of sub-processors with location and purpose, matched to the AI-BOM.', ev: 'EV-15' },
      { q: 'Which general-purpose AI model providers do you rely on, and what documentation do they supply?', partial: 'Providers known, documentation not collected.', after: 'Providers listed with the documentation each supplies, indexed by version.', ev: 'EV-16' },
      { q: 'How are customers notified of sub-processor changes?', partial: 'Ad hoc email.', after: 'Notice period and channel defined, with a change log.', ev: 'EV-15' },
    ],
  },
];

/** Before-state mix: sums to 145. */
const MIX = { answered: 23, partial: 34, blocking: 31 } as const; // remaining 57 are tbd

function build(): Cell[] {
  const cells: Cell[] = [];
  let n = 0;
  for (const d of DOMAINS) {
    for (let i = 0; i < d.count; i++) {
      n++;
      const q = d.qs[i % d.qs.length];
      const isGap = !!q.gap && i < d.qs.length;
      cells.push({ n, qid: `Q-${String(n).padStart(3, '0')}`, domain: d, q, before: 'tbd', after: isGap ? 'gap' : 'answered', isGap });
    }
  }
  // deterministic shuffle (Fisher-Yates, seeded)
  const rand = rng(145);
  const order = cells.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const ok = (i: number) => i !== 0 && !cells[i].isGap;
  const answered = order.filter(ok).slice(0, MIX.answered);
  const taken = new Set(answered);
  const rest = order.filter((i) => !taken.has(i) && i !== 0);
  const blocking = [0, ...rest.slice(0, MIX.blocking - 1)];
  const partial = rest.slice(MIX.blocking - 1, MIX.blocking - 1 + MIX.partial);
  answered.forEach((i) => (cells[i].before = 'answered'));
  blocking.forEach((i) => (cells[i].before = 'blocking'));
  partial.forEach((i) => (cells[i].before = 'partial'));
  return cells;
}

export const CELLS: Cell[] = build();
export const TOTAL = CELLS.length;

export type MatrixState = 'before' | 'after';
export interface Summary { answered: number; partial: number; blocking: number; tbd: number; gaps: number }

export function summarize(state: MatrixState): Summary {
  const s: Summary = { answered: 0, partial: 0, blocking: 0, tbd: 0, gaps: 0 };
  for (const c of CELLS) {
    const st = state === 'before' ? c.before : c.after;
    if (st === 'answered') s.answered++;
    else if (st === 'gap') { s.answered++; s.gaps++; }
    else s[st]++;
  }
  return s;
}

/** AI-BOM excerpt (CycloneDX ML-BOM style, illustrative). */
export interface BomLine { indent: number; k?: string; before?: string; after: string; plain?: boolean }
export const BOM: BomLine[] = [
  { indent: 0, after: '{', plain: true },
  { indent: 1, k: 'bomFormat', after: '"CycloneDX"', before: '"CycloneDX"' },
  { indent: 1, k: 'specVersion', after: '"1.6"', before: '"1.6"' },
  { indent: 1, k: 'components', after: '[{', plain: true },
  { indent: 2, k: 'type', after: '"machine-learning-model"', before: '"machine-learning-model"' },
  { indent: 2, k: 'name', after: '"support-assistant"', before: 'null' },
  { indent: 2, k: 'version', after: '"2026.3.1"', before: 'null' },
  { indent: 2, k: 'supplier', after: '"Third-party GPAI provider"', before: 'null' },
  { indent: 2, k: 'baseModel', after: '"provider-model-pinned"', before: 'null' },
  { indent: 2, k: 'datasets', after: '["EV-04: fine-tune set, licensed"]', before: '[]' },
  { indent: 2, k: 'intendedUse', after: '"Drafting support replies"', before: 'null' },
  { indent: 2, k: 'limitations', after: '["no legal or medical advice"]', before: '[]' },
  { indent: 2, k: 'highRisk', after: 'false', before: 'null' },
  { indent: 1, after: '}]', plain: true },
  { indent: 0, after: '}', plain: true },
];
