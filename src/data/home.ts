/** All copy for the home page. Prices are injected from PRICES in Home.tsx, never typed here. */

export const HERO = {
  h1: 'Consultants get paid to add AI compliance. We get paid to delete it.',
  lead:
    'A one-week, fixed-price sprint. An engineer re-architects the scope of your high-risk AI system so fewer EU AI Act obligations apply, and documents why.',
  cta: 'Book a free 30-min scope check',
  secondary: 'AI Risk Explorer \u2014 Free Open Lab',
  /** the founding fee is appended by Home.tsx */
  proof: ['founding fixed fee', '5 business days', 'Free 30-min scope check'],
};

export const PROBLEM = {
  kicker: 'The problem',
  title: 'The default answer is more paperwork.',
  statement: [
    'Law firms are paid to add controls. Every control is a billable line.',
    'GRC platforms sell seats per obligation. More obligations, more seats.',
    'Nobody is paid to make the system smaller. That is an engineering job.',
  ],
  points: [
    { title: 'Move a boundary', text: 'Split the component that triggers the obligation from the ones that do not.' },
    { title: 'Remove a function', text: 'Drop the scoring, ranking or inference that makes the system high-risk, if the product can live without it.' },
    { title: 'Place the human decision', text: 'Put a real human assessment where the law cares about it, and log it.' },
  ],
};

export const STAGE = {
  kicker: 'Before & after',
  title: 'Same product. Fewer obligations.',
  caption: 'Illustrative. Each node is one obligation. After the sprint, the control list is the leanest set that still holds up.',
};

export type CaseId = 'cv' | 'insurance';

export interface CaseSide {
  heading: string;
  lead: string;
  items: string[];
  note?: string;
}
export interface CaseStudy {
  id: CaseId;
  label: string;
  title: string;
  annex: string;
  before: CaseSide;
  after: CaseSide;
  cite: string[];
  linkPath: string;
  linkLabel: string;
}

export const CASES: CaseStudy[] = [
  {
    id: 'cv',
    label: 'CV screening',
    title: 'Recruiting assistant',
    annex: 'Annex III, point 4(a)',
    before: {
      heading: 'Before',
      lead: 'The system ranks and scores candidates. That is profiling, so the Art. 6(3) derogation cannot apply. The system is always high-risk.',
      items: [
        'Risk management system',
        'Data governance',
        'Technical documentation',
        'Logging',
        'Human oversight',
        'Accuracy and robustness',
        'Quality management system',
        'Conformity assessment',
        'Registration',
      ],
      note: '\u20ac80k\u2013\u20ac150k first-year conformity overhead (illustrative estimate).',
    },
    after: {
      heading: 'After',
      lead: 'Re-architect so the AI only does a narrow procedural or preparatory task. It parses and structures CVs. It does not score or rank. Humans assess. That can bring it under Art. 6(3)(a) and (d).',
      items: [
        'Documented Art. 6(3) assessment, written before market placement (Art. 6(4))',
        'Registration under Art. 49(2)',
        'No-ranking guardrail, with a test in CI',
        'Human assessment step, logged',
        'AI literacy for recruiters (Art. 4)',
        'Notice to candidates (GDPR Art. 13\u201314 information)',
      ],
      note: '6 controls. The derogation holds only while the system stays out of profiling.',
    },
    cite: ['Annex III 4(a)', 'Art. 6(3)', 'Art. 6(4)', 'Art. 49(2)'],
    linkPath: 'model/cv/',
    linkLabel: 'Open the CV screening model in AI Risk Explorer',
  },
  {
    id: 'insurance',
    label: 'Life & health insurance',
    title: 'Insurance pricing',
    annex: 'Annex III, point 5(c)',
    before: {
      heading: 'Before',
      lead: 'One monolithic platform. Pricing, claims triage and marketing models share pipelines. The high-risk perimeter swallows everything.',
      items: [
        'Every model inherits the high-risk duties',
        'Shared data pipelines, no lineage per component',
        'AI Act, GDPR (Art. 22, Art. 35 DPIA) and insurance supervision documented three times',
        'Three evidence sets that drift apart',
      ],
    },
    after: {
      heading: 'After',
      lead: 'Two moves. Pricing stays high-risk. What shrinks is the perimeter and the duplicated paperwork.',
      items: [
        'Boundary separation: the individual risk-assessment and pricing model is the only high-risk component, with its own data lineage and oversight',
        'Adjacent components (claims triage, marketing) stay outside the perimeter',
        'Comply-Once: one evidence set for data governance, logging, oversight and testing',
        'That set is mapped once to the AI Act, the GDPR DPIA and supervisory expectations',
      ],
      note: 'Honest limit: the pricing model remains high-risk.',
    },
    cite: ['Annex III 5(c)', 'GDPR Art. 22', 'GDPR Art. 35'],
    linkPath: 'model/insurance/',
    linkLabel: 'Open the insurance model in AI Risk Explorer',
  },
];

export const PROCESS = {
  kicker: 'The 5-day sprint',
  title: 'One free call, then five working days.',
  steps: [
    { day: 'Step 0', title: 'Free 30-min scope check', text: 'We tell you honestly whether there is a credible cut. If there is not, we do not sell you the sprint.' },
    { day: 'Day 1', title: 'System intake', text: 'Architecture walkthrough, data flows, intended purpose.' },
    { day: 'Day 2', title: 'Classification and obligation inventory', text: 'Annex III, Art. 6(3), Art. 50, GPAI touchpoints.' },
    { day: 'Day 3', title: 'De-scoping design', text: 'Boundary moves, function removal, placement of human decisions.' },
    { day: 'Day 4', title: 'Comply-Once control mapping', text: 'One control set mapped against GDPR, ISO/IEC 42001 and sector rules.' },
    { day: 'Day 5', title: 'Deliverables and walkthrough', text: 'You get the documents and a 60-minute session with your engineers and counsel.' },
  ],
};

export const DELIVERABLES = {
  kicker: 'Deliverables',
  title: 'Four documents. All yours.',
  items: [
    { title: 'Scope-Cut Memo', text: 'Which obligations apply today, which can be removed, and the reasoning for each, with article references.' },
    { title: 'Architectural De-Risking Spec', text: 'The concrete changes: boundaries to move, functions to remove, where the human decision sits. Written for your engineers.' },
    { title: 'Comply-Once Minimum Control List', text: 'The leanest control set that still holds, mapped once across the AI Act, GDPR and sector rules.' },
    { title: '60-Min Executive & Counsel Walkthrough', text: 'We present the findings, flag where counsel must decide and answer questions from both sides.' },
  ],
};

export const PRICING = {
  kicker: 'Pricing & boundaries',
  title: 'One fixed price. Stated scope.',
  founding: 'Founding fee',
  per: 'per system',
  standardLabel: 'Standard',
  additionalLabel: 'Each additional system',
  terms: ['Excl. VAT', 'Fixed price', '5 business days', '50% at kickoff, 50% on delivery'],
  included: [
    'Engineering governance analysis of one AI system',
    'Scope-Cut Memo, De-Risking Spec and Comply-Once control list',
    '60-minute walkthrough with your engineers and counsel',
    'Mutual NDA before we start',
  ],
  out: [
    'Formal legal advice or legal opinions',
    'Notified-body conformity assessment',
    'Implementing the code changes',
    'Ongoing monitoring',
  ],
  disclaimer:
    'This is engineering governance analysis, not legal advice. We work alongside your counsel and flag where they must decide.',
};

export const FOUNDER_BLOCK = {
  kicker: 'Who builds this',
  title: 'An engineer does the work.',
  facts: [
    'PhD in AI.',
    '15+ years in enterprise AI across telecom, automotive and healthcare.',
    'Leads EU AI Act governance work for GenAI and agentic AI systems.',
    'Creator of the open-source AI Risk Explorer.',
  ],
  linkLabel: 'AI Risk Explorer',
};

export const FAQ = {
  kicker: 'FAQ',
  title: 'Questions we hear first.',
  items: [
    { q: 'Is this legal advice?', a: 'No. It is engineering governance analysis. We flag where counsel must decide and brief them in the walkthrough.' },
    { q: 'What if our system really is high-risk?', a: 'Then the memo says so, and the control list is the leanest compliant set. You still save the over-engineering.' },
    { q: 'What do you need from us?', a: 'An architecture walkthrough, read access to design documents, and 2\u20133 hours of an engineer\u2019s time across the week. We sign a mutual NDA first.' },
    { q: 'What if you cannot cut anything?', a: 'That is what the free scope check is for. No credible cut, no sprint.' },
    { q: 'How do payment and invoicing work?', a: 'Fixed fee, 50% at kickoff and 50% on delivery, excl. VAT, invoiced in EUR.' },
  ],
};

export const CONTACT = {
  title: 'Find out what you can delete.',
  text: 'Thirty minutes. An engineer looks at your system and tells you whether a credible cut exists.',
  cta: 'Book a free 30-min scope check',
  noBooking: 'No booking link yet. Write to us and we will reply with times.',
};
