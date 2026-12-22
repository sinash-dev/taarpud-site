import type { SprintPage } from './sprintTypes';
import { PRICES, fmtEur, observatoryLink } from './site';

/* ==========================================================================
   Page content: 1-Week Shadow AI & LeanIX Register Discovery
   ========================================================================== */

export const SHADOW: SprintPage = {
  route: '/shadow-ai',
  eyebrow: '1-week sprint · For CIOs, enterprise architects and AI governance leads',
  title: 'Your AI register lists what you built. The AI you bought is missing.',
  opening: { muted: '1-Week Shadow AI & LeanIX Register Discovery', white: 'Your AI register lists what you built. The AI you bought is missing.' },
  lead:
    'Vendors switch AI features on inside tools you already license. We read your LeanIX, ServiceNow or Excel application inventory, check every application against vendor documentation, and return a register update file: what the AI is, which EU AI Act rule applies, what to do first.',
  proof: [
    'Read-only: an export is enough',
    'No agents, no network scanning',
    '5 working days',
    `Fixed price from ${fmtEur(PRICES.shadowUpTo500)}`,
  ],
  freeOffer: {
    label: 'Get a free 25-app sample scan',
    note: 'Send an export of 25 apps. Within 48 hours you get back which of them contain AI features, plus a first risk read.',
  },

  problem: {
    kicker: 'The gap',
    heading: 'The register only knows what someone declared',
    body: [
      'An AI register is usually built from project intake: teams that train models, teams that call an API. It misses the AI that arrived as an update to a tool you already own.',
      'The EU AI Act does not care how the system got into the building. Prohibited practices, high-risk use and deployer duties attach to what the system does in your organisation, whoever built it.',
    ],
    points: [
      {
        title: 'Vendors enable AI by release note',
        body: 'A feature appears in a monthly update. No procurement step, no architecture review, no entry in the register.',
      },
      {
        title: 'The inventory was built for licences',
        body: 'Application inventories record owner, cost and lifecycle. They rarely record whether an application scores, ranks, classifies or generates.',
      },
      {
        title: 'Duties follow use, not purchase',
        body: 'A CV-ranking add-on in an HR suite can make you a deployer of a high-risk system. Nobody has to have decided that.',
      },
    ],
  },

  example: {
    kicker: 'Illustrative result',
    heading: 'What a 420-application inventory can look like',
    intro:
      'A fictional portfolio, plotted the way the sprint reads it: the inner rings hold what needs a decision, the outer ring holds applications with no AI feature found. Filter it, then read the table beside it.',
    note:
      'Illustrative only; every application, vendor product and finding on this page is fictional. LeanIX and ServiceNow are trademarks of their respective owners. Taarpud is not affiliated with them.',
    lab: { href: observatoryLink(''), label: 'Browse AI use cases in AI Risk Explorer' },
  },

  process: {
    kicker: 'The week',
    heading: 'From export to register in five days',
    steps: [
      {
        marker: 'Step 0',
        title: 'Free 25-app sample scan',
        body: 'You send 25 applications from your export. In 48 hours you see which contain AI features and what a first risk read looks like. No commitment.',
      },
      {
        marker: 'Day 1',
        title: 'Export intake and field mapping',
        body: 'We take your LeanIX, ServiceNow or Excel export, agree the fields the register update needs, and note where the inventory is thin.',
      },
      {
        marker: 'Day 2–3',
        title: 'Embedded-AI discovery',
        body: 'Each application is checked against vendor documentation, release notes and contract terms for embedded AI features, switched on or switched off.',
      },
      {
        marker: 'Day 4',
        title: 'Classification and red-flag triage',
        body: 'Each AI use is classified against the Act: prohibited practices (Art. 5), Annex III high-risk, transparency (Art. 50), deployer duties (Art. 26), AI literacy (Art. 4). Red flags reach you the day we find them.',
      },
      {
        marker: 'Day 5',
        title: 'Register update, readout and 90-day plan',
        body: 'You receive a register update spreadsheet keyed to your inventory rows, a readout with your team, and a plan for the next 90 days.',
      },
    ],
  },

  deliverables: {
    kicker: 'What you receive',
    heading: 'Four artefacts your team can use on Monday',
    items: [
      {
        title: 'AI register update file',
        body: 'A spreadsheet with one row per application in your LeanIX, ServiceNow or Excel export, plus an admin sheet. Your team loads it with your own tools; we need no write access.',
      },
      {
        title: 'Classification sheet',
        body: 'One line per AI use with the reasoning behind it: the feature found, the source, the rule that applies.',
      },
      {
        title: 'Red-flag memo',
        body: 'Prohibited-practice and high-risk candidates, each with a recommended action: switch off, restrict or assess.',
      },
      {
        title: 'Deployer duty checklist',
        body: 'For every high-risk candidate, the Art. 26 duties your organisation would carry, in a form an owner can work through.',
      },
    ],
  },

  pricing: {
    kicker: 'Price and scope',
    heading: 'Fixed price by portfolio size',
    primary: { amount: PRICES.shadowUpTo500, label: 'Up to 500 applications' },
    extras: [{ amount: PRICES.shadow500to2000, label: '500 to 2,000 applications' }],
    terms: [
      'Fixed price, excl. VAT. Paid 50% at start, 50% on delivery.',
      'The 25-app sample scan is free and carries no obligation.',
    ],
    included: [
      'Read-only work from your inventory export',
      'Every application checked against vendor documentation, release notes and contracts',
      'Classification of each AI use against the EU AI Act',
      'Register update file, classification sheet, red-flag memo, deployer duty checklist',
      'Readout and next-90-days plan',
    ],
    excluded: [
      'Legal opinions',
      'Vendor negotiations',
      'Installing discovery tools',
      'Technical testing of the AI features',
      'Ongoing register maintenance',
    ],
  },

  faq: {
    kicker: 'Questions',
    heading: 'Before you send an export',
    items: [
      {
        q: 'Do you need access to our systems?',
        a: 'No. An export of your application inventory is enough. We install nothing and scan no network.',
      },
      {
        q: 'What if our inventory is incomplete?',
        a: 'We flag the gaps. The register can only be as complete as the inventory it starts from, and we mark where it is not.',
      },
      {
        q: 'Is this legal advice?',
        a: 'No. It is engineering analysis of what your applications do, mapped to the Act. Your counsel decides what follows from it.',
      },
      {
        q: 'Can you write directly into LeanIX?',
        a: 'No. We deliver a register update spreadsheet keyed to your export, and your team loads it with your own tools. No write access is needed or requested.',
      },
      {
        q: 'What happens with red flags?',
        a: 'We tell you on the day we find them, not in the final report.',
      },
    ],
  },

  contact: {
    heading: 'Start with 25 applications',
    body: 'Send an export of 25 apps from your inventory. In 48 hours you will know whether the full week is worth it.',
  },
};

/* ==========================================================================
   Figure data: fictional 420-application portfolio
   ========================================================================== */

export type Domain = 'HR' | 'Finance' | 'Sales' | 'Support' | 'IT' | 'Ops';
export type Status = 'declared' | 'flagged' | 'none';
export type Risk = 'prohibited' | 'high' | 'art50' | 'minimal' | 'declared' | 'none';
export type FilterKey = 'all' | 'declared' | 'flagged' | 'high' | 'prohibited';

export interface ShadowApp {
  id: number;
  name: string;
  domain: Domain;
  status: Status;
  risk: Risk;
  feature: string;
  cls: string;
  action: string;
}

export const DOMAINS: Domain[] = ['HR', 'Finance', 'Sales', 'Support', 'IT', 'Ops'];

/** Applications per business domain; sums to 420. */
const DOMAIN_TOTALS: Record<Domain, number> = { HR: 52, Finance: 64, Sales: 78, Support: 56, IT: 96, Ops: 74 };

type Row = [name: string, domain: Domain, feature: string, cls: string, action: string];

const DECLARED: Row[] = [
  ['Fraud Engine (in-house)', 'Finance', 'Transaction anomaly model', 'Minimal', 'Keep registered'],
  ['Support Triage Model (in-house)', 'Support', 'Ticket routing classifier', 'Minimal', 'Keep registered'],
  ['Demand Forecast Service', 'Ops', 'Statistical demand model', 'Minimal', 'Keep registered'],
  ['Code Assist Enterprise', 'IT', 'Code suggestions for developers', 'Minimal', 'Keep registered'],
  ['Next-Best-Offer Engine', 'Sales', 'Customer-facing recommendations', 'Art. 50', 'Keep registered'],
];

const PROHIBITED: Row[] = [
  ['CallSense meeting analytics', 'IT', 'Infers employee emotions from voice and video in calls', 'Art. 5(1)(f)', 'Switch off'],
];

const HIGH: Row[] = [
  ['HR Suite — Talent Match add-on', 'HR', 'Ranks CVs and shortlists candidates', 'Annex III 4(a)', 'Assess'],
  ['PeopleMetrics — Performance Score', 'HR', 'Scores employee performance from activity data', 'Annex III 4(b)', 'Restrict'],
  ['LedgerFlow — Credit Limit Scoring', 'Finance', 'Sets customer credit limits from a score', 'Annex III 5(b)', 'Assess'],
];

const ART50: Row[] = [
  ['Helpdesk Cloud — Virtual Agent', 'Support', 'Chatbot answers customers directly', 'Art. 50(1)', 'Add disclosure'],
  ['Contact Hub — Reply Composer', 'Support', 'Drafts customer replies with generative AI', 'Art. 50(2)', 'Mark output'],
  ['Voiceline Telephony — Voice Agent', 'Support', 'Synthetic voice answers inbound calls', 'Art. 50(1)', 'Add disclosure'],
  ['Knowledge Base Pro — Answer Bot', 'Support', 'Chat answers over help articles', 'Art. 50(1)', 'Add disclosure'],
  ['Sales Cloud — Pitch Writer', 'Sales', 'Generates outreach emails', 'Art. 50(2)', 'Mark output'],
  ['Slidecraft Studio — Auto Deck', 'Sales', 'Generates slides and images', 'Art. 50(2)', 'Mark output'],
  ['BrandKit Media — Image Studio', 'Sales', 'Generates synthetic marketing images', 'Art. 50(2)', 'Mark output'],
  ['Intranet Suite — Ask Assistant', 'IT', 'Conversational search for staff', 'Art. 50(1)', 'Add disclosure'],
  ['Onboard Portal — Buddy Bot', 'HR', 'Chatbot for new-joiner questions', 'Art. 50(1)', 'Add disclosure'],
  ['Learning Hub — Course Author', 'HR', 'Generates course material', 'Art. 50(2)', 'Mark output'],
  ['Procure Desk — Sourcing Copilot', 'Ops', 'Chat assistant for buyers', 'Art. 50(1)', 'Add disclosure'],
  ['Ledger Cloud — Narrative Reports', 'Finance', 'Generates commentary text for reports', 'Art. 50(2)', 'Mark output'],
];

const MINIMAL: Row[] = [
  ['MailGuard Gateway — Spam Shield', 'IT', 'Spam and phishing filtering', 'Minimal', 'Record'],
  ['SearchLite Enterprise — Relevance Tuning', 'IT', 'Ranks internal search results', 'Minimal', 'Record'],
  ['SecureNet Monitor — Threat Heuristics', 'IT', 'Flags unusual network patterns', 'Minimal', 'Record'],
  ['Assetwise CMDB — Duplicate Match', 'IT', 'Matches duplicate configuration items', 'Minimal', 'Record'],
  ['Docscan Capture — Smart OCR', 'Finance', 'Reads invoice fields', 'Minimal', 'Record'],
  ['PayCheck Anomaly — Outlier Flags', 'Finance', 'Flags unusual payments for review', 'Minimal', 'Record'],
  ['Expense Auditor — Receipt Reader', 'Finance', 'Reads receipt data', 'Minimal', 'Record'],
  ['Cashflow Lens — Forecast Bands', 'Finance', 'Forecasts cash position ranges', 'Minimal', 'Record'],
  ['Contract Vault — Clause Tagger', 'Finance', 'Tags clauses in contracts', 'Minimal', 'Record'],
  ['FlowForecast Planner — Demand Model', 'Ops', 'Forecasts product demand', 'Minimal', 'Record'],
  ['RoutePlan Logistics — ETA Predictor', 'Ops', 'Predicts delivery times', 'Minimal', 'Record'],
  ['FormFill Pro — Autocomplete', 'Ops', 'Suggests form entries', 'Minimal', 'Record'],
  ['Inventory Sense — Reorder Hints', 'Ops', 'Suggests reorder quantities', 'Minimal', 'Record'],
  ['SiteVisit Mobile — Photo Tagging', 'Ops', 'Tags photos by content', 'Minimal', 'Record'],
  ['CalSlot Scheduler — Smart Slots', 'Ops', 'Suggests meeting times', 'Minimal', 'Record'],
  ['TicketSort Desk — Auto-Triage', 'Support', 'Sorts tickets by topic', 'Minimal', 'Record'],
  ['TransLine Docs — Auto Translate', 'Support', 'Machine translation of documents', 'Minimal', 'Record'],
  ['Headset Cloud — Noise Suppression', 'Support', 'Removes background noise from calls', 'Minimal', 'Record'],
  ['Leadscore CRM Lite — Lead Ranking', 'Sales', 'Ranks sales leads by likelihood', 'Minimal', 'Record'],
  ['Churn Radar — Retention Signals', 'Sales', 'Flags accounts at risk of leaving', 'Minimal', 'Record'],
  ['Talent Pool CRM — Duplicate Merge', 'HR', 'Merges duplicate contact records', 'Minimal', 'Record'],
  ['Policy Finder — Semantic Search', 'HR', 'Searches HR policies by meaning', 'Minimal', 'Record'],
];

function build(): ShadowApp[] {
  const apps: ShadowApp[] = [];
  let id = 0;
  const push = (rows: Row[], status: Status, risk: Risk) =>
    rows.forEach(([name, domain, feature, cls, action]) => apps.push({ id: id++, name, domain, status, risk, feature, cls, action }));

  push(PROHIBITED, 'flagged', 'prohibited');
  push(HIGH, 'flagged', 'high');
  push(ART50, 'flagged', 'art50');
  push(MINIMAL, 'flagged', 'minimal');
  push(DECLARED, 'declared', 'declared');

  const used: Record<Domain, number> = { HR: 0, Finance: 0, Sales: 0, Support: 0, IT: 0, Ops: 0 };
  apps.forEach((a) => (used[a.domain] += 1));
  DOMAINS.forEach((d) => {
    for (let n = used[d]; n < DOMAIN_TOTALS[d]; n++) {
      apps.push({
        id: id++,
        name: `${d} application ${String(n - used[d] + 1).padStart(3, '0')}`,
        domain: d,
        status: 'none',
        risk: 'none',
        feature: 'No AI feature found',
        cls: '—',
        action: 'None',
      });
    }
  });
  return apps;
}

export const APPS: ShadowApp[] = build();

export const matchesFilter = (a: ShadowApp, f: FilterKey): boolean =>
  f === 'all' ? true : f === 'declared' ? a.status === 'declared' : f === 'flagged' ? a.status === 'flagged' : f === 'high' ? a.risk === 'high' : a.risk === 'prohibited';

/** Counters are computed from the data, never typed in. */
export const COUNTS: Record<FilterKey, number> = {
  all: APPS.length,
  declared: APPS.filter((a) => matchesFilter(a, 'declared')).length,
  flagged: APPS.filter((a) => matchesFilter(a, 'flagged')).length,
  high: APPS.filter((a) => matchesFilter(a, 'high')).length,
  prohibited: APPS.filter((a) => matchesFilter(a, 'prohibited')).length,
};

if (COUNTS.all !== 420 || COUNTS.declared !== 5 || COUNTS.flagged !== 38 || COUNTS.high !== 3 || COUNTS.prohibited !== 1) {
  throw new Error(`Shadow AI figure data out of balance: ${JSON.stringify(COUNTS)}`);
}
