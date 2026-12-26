/**
 * Every word of the home page's dashboard, for a copywriter to revise (voice and limits: docs/marketing/MESSAGING.md in
 * the workbench). English only; German pages show it too, marked lang="en". Numbers are never typed here: they are
 * filled from the sample. Vendors, sources and findings are invented.
 */
export const HEAD = {
  title: 'AI compliance dashboard',
  inventory: 'Group application inventory',
  source: 'Source: LeanIX export',
  screened: 'Screened',
  coverage: (assessed: number, all: number) => `${assessed} of ${all} applications assessed`,
};

export const KPI = {
  label: 'Key figures',
  screened: 'Applications screened',
  uses: 'AI uses found',
  undeclared: (all: number) => `of ${all} not declared`,
  attested: 'Attested by BPOs',
  register: 'AI register completeness',
  of: (n: number) => `of ${n}`,
  inHouse: (n: number) => `${n} of them in-house`,
  registerOf: (n: number, all: number) => `${n} of ${all} AI uses`,
};

export const ORIGINS = { vendor: 'Vendor', inhouse: 'In-house' } as const;

export const CLASSES = {
  prohibited: 'Potentially prohibited',
  high: 'Potentially high-risk',
  transparency: 'Transparency duty',
  other: 'Other AI use',
  open: 'Awaiting BPO attestation',
  unassessed: 'Not assessed yet',
  none: 'No AI feature found',
} as const;

export const AREAS = {
  hr: 'HR',
  finance: 'Finance',
  sales: 'Sales',
  service: 'Customer service',
  operations: 'Operations',
  it: 'IT',
} as const;

export const RISK = {
  heading: 'Where the exposure sits',
  hint: 'One block is one application. Choose a group.',
  by: 'Group the applications by',
  byClass: 'EU AI Act class',
  byArea: 'Business area',
  flags: (n: number) => `${n} red ${n === 1 ? 'flag' : 'flags'}`,
};

export const LIST = {
  empty: (origin: boolean) => `No application matches this filter${origin ? ' and origin' : ''}.`,
  heading: 'Worklist',
  caption: 'Applications of the sample inventory with their AI use, class, evidence, attestation and register status',
  view: 'Applications shown',
  attention: 'Needs action',
  all: 'All',
  origin: 'Origin',
  anyOrigin: 'Vendor and in-house',
  sort: 'Sort by',
  sorts: { risk: 'Risk, red flags first', name: 'Application', area: 'Business area', attestation: 'Attestation status' },
  clear: 'Clear filter',
  filtered: (name: string) => `Filter: ${name}`,
  count: (n: number, all: number) => `${n} of ${all} applications`,
  showAll: (n: number) => `Show all ${n} applications`,
  fewer: 'Show fewer',
  columns: { app: 'Application', origin: 'Origin', use: 'AI use', cls: 'EU AI Act class', evidence: 'Evidence', attest: 'BPO attestation', register: 'AI register' },
};

export const STATUS = {
  confirmFlag: 'Confirm the red flag',
  flagConfirmed: 'Red flag confirmed',
  confirmedSaid: 'Red flag confirmed.',
  attestation: { open: 'Open', requested: 'Requested', attested: 'Attested' },
  inRegister: 'In register',
  notInRegister: 'Not yet in register',
  addToRegister: 'Add to AI register',
  contact: 'Contact BPO',
  remind: 'Send reminder',
  noAction: 'Nothing to register',
  nothingToAttest: 'Nothing to attest',
  afterAnswer: 'After clarification',
  evidence: (n: number, verified: boolean) => (n === 0 ? 'No source yet' : verified ? `${n} verified` : 'Not checked yet'),
};

export const DETAIL = {
  owner: (bpo: string) => `${bpo} is the business process owner.`,
  close: 'Close',
  what: 'What the AI does',
  why: 'Why it is classified this way',
  evidence: 'Evidence',
  noEvidence: 'No source yet. The answer of the business process owner becomes the first entry.',
  verified: 'Verified against the source',
  answered: (who: string) => `Answer received from ${who}`,
  notVerified: 'Not checked yet',
  history: 'History',
  next: 'Next step',
  attestation: (status: string) => `Attestation: ${status}`,
  declared: 'Declared in the inventory',
  undeclared: 'Not declared in the inventory',
};

/** The reason in words, one per class. */
export const RULES = {
  prohibited: 'The EU AI Act bans AI that infers emotions of people at work, except for medical or safety reasons (Art. 5(1)(f)). The vendor describes a score for how each speaker feels, your own employees included. Counsel confirms whether the ban applies.',
  high: 'The EU AI Act names filtering applications and evaluating candidates among its high-risk uses (Annex III, point 4(a)). The add-on ranks applicants against a job profile. Counsel confirms the class.',
  transparency: 'People interact with this system directly. The EU AI Act requires that they are told they are dealing with AI, unless that is obvious (Art. 50(1)).',
  other: 'None of the red flag rules matched the verified facts. Counsel confirms the class.',
  open: 'Whether the application uses AI in this process is not settled yet. The business process owner answers it.',
  unassessed: 'No verified fact about this application yet, so no class is given.',
  none: 'The verified facts describe no AI function.',
} as const;

export const NEXT = {
  prohibited: 'Put the feature in front of counsel now and decide whether it is switched off.',
  high: 'Have counsel confirm the class, then work through the duties for high-risk use.',
  contact: 'Ask the business process owner to attest the finding.',
  clarify: 'Ask the business process owner whether AI is used.',
  wait: 'Attestation requested. Send a reminder if no answer arrives.',
  register: 'Add the attested use to the AI register.',
  notice: 'Check that users are told they are dealing with AI.',
  keep: 'Keep in the register. Screen again with each new release.',
  none: 'No action. Screen again with each new release.',
};

/** Role of the business process owner of an application, shown as "BPO Recruiting". */
export const BPO = (process: string) => `BPO ${process}`;

/** What differs from application to application: the AI use and the sources behind it. */
const OWNER_SOURCE = 'Application owner answer';
export const OWNER_ANSWER = { source: OWNER_SOURCE, noAi: 'The team describes fixed rules only. Nothing learns from data.' };

export const APPS: Record<string, { use: string; what?: string; evidence?: [source: string, summary: string][] }> = {
  'Meetivar meeting analytics': {
    use: 'Estimates from the voice how speakers feel',
    what: 'Records internal and customer meetings, transcribes them and estimates from the voice how each speaker feels. Team leads see the result.',
    evidence: [
      ['meetivar.example/features', 'The product page describes an estimate from the voice of how each speaker feels.'],
      ['meetivar.example/release-notes', 'A release switched this view on by default.'],
    ],
  },
  'HR Suite, Talent Match add-on': {
    use: 'Ranking of job applicants',
    what: 'Reads applications, scores each candidate against the job profile and sorts the list that recruiters see.',
    evidence: [
      ['hrsuite.example/talent-match', 'The add-on is described as ranking applicants by fit.'],
      ['hrsuite.example/admin-guide', 'The ranking appears by default in the recruiter view.'],
    ],
  },
  'Helpdesk Cloud': {
    use: 'Chat assistant answering requests',
    what: 'An assistant answers incoming requests in a chat window and drafts replies for agents.',
    evidence: [['helpdesk.example/assistant', 'The vendor describes an assistant that replies to users directly.']],
  },
  'Procurement chat': {
    use: 'Chat assistant for purchase requests',
    what: 'Staff describe what they need in a chat; the assistant proposes a catalogue item and fills the request.',
    evidence: [[OWNER_SOURCE, 'The team describes a conversational assistant built on a language model.']],
  },
  'Payroll core': {
    use: 'Flags unusual payment amounts',
    what: 'Marks amounts in a payroll run that differ from the usual pattern, for a clerk to check.',
    evidence: [['payrollcore.example/checks', 'The vendor describes a model that detects unusual amounts.']],
  },
  'Intranet search': {
    use: 'Ranks and summarises search results',
    what: 'Orders search results by relevance and writes a short summary above them.',
    evidence: [
      [OWNER_SOURCE, 'The team describes a ranking model trained on click data, with generated summaries.'],
    ],
  },
  'Document capture': {
    use: 'Reads fields from scanned documents',
    what: 'Recognises supplier, amount and date on scanned documents and pre-fills the booking.',
    evidence: [
      [OWNER_SOURCE, 'The team describes a model trained on past invoices to recognise fields.'],
    ],
  },
  'Ticket routing model': {
    use: 'Routes IT tickets to a team',
    what: 'Reads the text of a ticket and assigns it to a support team.',
    evidence: [
      [OWNER_SOURCE, 'The team describes a text classifier trained on closed tickets.'],
    ],
  },
  'Support triage model': {
    use: 'Sets the priority of customer cases',
    what: 'Estimates the urgency of a customer case and places it in the queue.',
    evidence: [
      [OWNER_SOURCE, 'The team describes a model that learns urgency from past cases.'],
    ],
  },
  'Sales email writer': {
    use: 'Drafts emails to prospects',
    what: 'Writes a first draft of an outreach email from account data. A sales person edits and sends it.',
    evidence: [['mailvorn.example/features', 'The vendor describes generated email drafts.']],
  },
  'Demand forecast': {
    use: 'Forecasts demand per site',
    what: 'Predicts order volumes from past sales to plan stock.',
    evidence: [
      [OWNER_SOURCE, 'The team calls it a planning script. It learns from past sales and predicts order volumes.'],
    ],
  },
  'Route planner': { use: 'Route suggestions, method not stated', evidence: [[OWNER_SOURCE, 'The inventory entry mentions route optimisation. The method is not described yet.']] },
  'Field service app': { use: 'Appointment suggestions, method not stated', evidence: [['fieldquorn.example/product', 'The vendor mentions suggested appointments.']] },
  'Credit limit module': { use: 'Proposes credit limits, method not stated', evidence: [[OWNER_SOURCE, 'The team calls it a script that proposes credit limits. Whether it learns from past payments is not confirmed yet.']] },
  'Fleet portal': { use: 'Driving reports, method not stated', evidence: [['fleetvarro.example/reports', 'The vendor mentions automatic driver reports.']] },
  'Learning platform': { use: 'Course recommendations, method not stated', evidence: [['learnvessa.example/product', 'The vendor mentions personal recommendations.']] },
};

export const NO_AI_USE = { use: 'None found', unassessed: 'Not yet known', summary: 'The documentation screened describes no AI function.' };
export const ATTESTED_EVIDENCE = { source: 'BPO attestation', summary: 'Use in the process and human review confirmed.' };

/** Only what the product records: imported, classified, attestation requested, answer received, added to the register. */
export const HISTORY = {
  imported: 'Imported from the inventory export',
  classified: 'Classified by the rule engine',
  requested: (bpo: string) => `Attestation requested from ${bpo}`,
  reminded: (bpo: string) => `Reminder sent to ${bpo}`,
  confirmed: 'Red flag confirmed',
  answered: (bpo: string) => `Answer received from ${bpo}`,
  registered: 'Added to the AI register',
  today: 'Today',
};

export const EMAIL = {
  heading: (bpo: string) => `Email to ${bpo}`,
  intro: 'Written from the finding. Check it, then send it from your own email program.',
  to: 'To',
  subject: 'Subject',
  open: 'Open in email program',
  back: 'Back to details',
  requested: 'Status set to Requested.',
  address: (slug: string) => `bpo.${slug}@yourcompany.example`,
  subjectAttest: (app: string) => `Please attest: AI in ${app}`,
  subjectClarify: (app: string) => `Please clarify: AI in ${app}?`,
  link: 'Your questions: [link to the questions about this application]',
  /** who is asked and why; then the finding; then what is asked of them */
  attest: (app: string, id: string) => `you are the business process owner (BPO) for ${app} (${id}). We are completing our AI register under the EU AI Act, and the screening found AI in this application.`,
  clarify: (app: string, id: string) => `you are the business process owner (BPO) for ${app} (${id}). We are completing our AI register under the EU AI Act, and it is not settled yet whether this application uses AI.`,
  clarifyOwn: (app: string, id: string) => `your team runs ${app} (${id}), built in-house. We are completing our AI register under the EU AI Act, and a script or a model can count as AI in law.`,
  finding: (use: string, status: string) => `AI use: ${use}\nStatus: ${status}`,
  ask: 'Only you can say what it is used for in your process. Please answer the questions behind the link. "Not sure" is a valid answer.',
  signature: 'Thank you,\nCompliance',
};

export const REGISTER = {
  heading: 'AI register',
  text: 'Every entry carries its class, its owner and its evidence.',
  export: 'Export for LeanIX, ServiceNow, Archer, Excel',
  dialog: 'Register update file',
  dialogText: 'Two columns: your own identifier, unchanged, and the classification with its date. Your administrator loads it into LeanIX, ServiceNow, Archer or Excel.',
  /** the header the sample inventory gives its identifier, and the one column Taarpud adds */
  columns: ['Application ID', 'Taarpud classification (candidate)'],
  fileName: (date: string) => `register-update-${date}.xlsx`,
  alongside: 'The same download holds the classification sheet (Excel) and the red flag memo (Word).',
  /** the cell values, word for word as the product writes them into the file */
  value: {
    prohibited: (date: string) => `Prohibited candidate, subject to counsel (Taarpud, ${date})`,
    high: (date: string) => `High-risk candidate, eligible for assessment, subject to counsel (Taarpud, ${date})`,
    declared: (date: string) => `Declared AI found in vendor sources, subject to counsel (Taarpud, ${date})`,
    undeclared: (date: string) => `Undeclared AI found in vendor sources, subject to counsel (Taarpud, ${date})`,
    stated: (date: string) => `AI stated by a colleague, not checked against vendor sources, subject to counsel (Taarpud, as of ${date})`,
  },
  more: (n: number) => `and ${n} more ${n === 1 ? 'row' : 'rows'}`,
  added: (app: string, n: number, all: number) => `${app} added to the AI register. ${n} of ${all} AI uses are in it.`,
};
