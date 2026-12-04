/**
 * All copy for /trust-kit as typed data (rich text format of the kit). The page file only composes it.
 *
 * Truth rules: both products are working early-access versions that are onboarded by hand. Nothing here
 * claims customers, certifications or legal compliance. Rule facts (law names, dates, counts) come from
 * the graph at run time and are never typed here. The questionnaire answers, the AI-BOM and the trust
 * page below are fictional samples about a made-up company.
 */
import { BRAND_NAME, DATA_HOSTING_NOTE, FOUNDING_PRICE_NOTE, NDA_NOTE, PAYMENT_NOTE, RESPONSE_TIME_NOTE, TRUSTKIT_MONTHLY_PRICE, TRUSTKIT_PACK_PRICE, VAT_NOTE, fmtEur } from '../site';
import type { DeliverableItem, FaqItem, HeroContent, PriceCardContent, ProcessStep, SituationItem, StoryContent, TocItem } from '../../components/companies/types';

const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

export const SUBJECT = 'AI Trust Kit early access';

export const TRAIL = [{ label: 'For companies', to: '/for-companies' }, { label: 'AI Trust Kit' }];

export const TOC: TocItem[] = [
  { id: 'situations', label: 'Does this sound like you' },
  { id: 'problem', label: 'The problem' },
  { id: 'process', label: 'How it works' },
  { id: 'plans', label: 'Plans and early access' },
  { id: 'samples', label: 'Sample outputs' },
  { id: 'story', label: 'An example' },
  { id: 'control', label: 'You stay in control' },
  { id: 'how-we-know', label: 'How we know' },
  { id: 'faq', label: 'FAQ' },
];

const capFirst = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** Shared by the hero fact and the Readiness Pack delivery line. */
export const READINESS_DURATION = 'agreed in writing at onboarding';

export const HERO: HeroContent = {
  title: 'AI Trust Kit',
  promise: 'Answer your customers\' AI due-diligence questionnaires from your own evidence, and keep a trust page that shows what you do today.',
  subline: `By ${BRAND_NAME}. The kit is a working early-access version. We set it up with each company personally, so there is no self-serve sign-up yet.`,
  availability: 'early',
  primary: { subject: SUBJECT, label: 'Join early access', event: 'trust-kit-hero' },
  secondary: { label: 'See how it works', to: '#process' },
  facts: [
    { label: 'Status', value: 'Early access' },
    { label: 'Price', value: `From ${fmtEur(TRUSTKIT_PACK_PRICE)}`, note: `one-off Readiness Pack; then Keep Current ${fmtEur(TRUSTKIT_MONTHLY_PRICE)} per month` },
    { label: 'Scope and time', value: capFirst(READINESS_DURATION) },
    { label: 'What you get', value: 'Questionnaire answers, documents and a trust page' },
  ],
  factsNote: `${FOUNDING_PRICE_NOTE}. ${capFirst(VAT_NOTE)}.`,
};

export const SITUATIONS_HEADING = 'Does this sound like you?';
export const SITUATIONS_LEAD = 'The kit is built for AI vendors who sell to larger customers. These are the situations it was made for.';

export const SITUATIONS: SituationItem[] = [
  { id: 'bank-120', title: 'A bank sent us 120 AI questions', body: 'A spreadsheet arrived with a deadline. Nobody is sure who owns which answer, and the documents it asks for are spread across drives and chats.', icon: 'table' },
  { id: 'stalled', title: 'Deals stall in security review', body: 'The product works and the buyer likes it, but the deal waits on a review that needs answers about your AI models, data and oversight.', icon: 'clock' },
  { id: 'again', title: 'We answer the same questions again and again', body: 'Each customer words the questions differently, so the same answer is written from scratch every time, and the versions drift apart.', icon: 'refresh' },
  { id: 'documents', title: 'Customers ask for our AI policy and documentation', body: 'You need a policy, a fact sheet and technical documentation that you can show, and a way to share the sensitive ones only with people you have approved.', icon: 'file' },
];

export const PROBLEM = {
  lead: 'Before a large company buys software that uses AI, it wants evidence that the supplier is in control of it. That evidence usually arrives as a questionnaire.',
  blocks: ([
    { id: 'what', icon: 'question', title: 'What an AI due-diligence questionnaire is', body: 'It is a list of questions, often a spreadsheet of dozens or even hundreds of rows, that a customer sends before signing or renewing. Typical topics are which AI models and libraries the product uses, what data goes in, whether people can step in, how outputs are tested, how incidents are handled, and which policies and documents exist. Some questions are about the product and some are about the company.' },
    { id: 'who', icon: 'building', title: 'Who sends them, and why', body: 'Banks, insurers, public bodies, large employers and other regulated buyers send them. Many buyers have their own checks on suppliers, and a questionnaire is how they record that they asked. It is a buyer\'s record of due care, not a test you pass or fail.' },
    { id: 'slow', icon: 'clock', title: 'Why they take so long', body: 'Three things add up. The answers sit with different people: engineering knows the models, legal holds the policies, operations knows the incident process. The evidence sits in different places, and nobody can quickly find the latest version. And every customer asks in different words, so a good answer cannot simply be pasted. The result is days of searching and rewriting for each questionnaire, and a risk that two customers get slightly different answers to the same question.' },
    { id: 'stale', icon: 'alert', title: 'Why a stale answer is worse than none', body: 'An answer that was right last quarter and is wrong today can cause more trouble than a gap. If your product changes, or a rule that applies to you changes, the answers and documents built on the old situation need a second look. It is easy to miss until the next customer asks.' },
  ] as DeliverableItem[]),
  closing: 'The kit tackles these three causes: it keeps your evidence in one place with its controls, drafts answers that point to that evidence, and tells you when something you published may be out of date. It does not remove the need for a person to decide what is true. That stays with you.',
};

export const STORY: StoryContent = {
  id: 'lumen-chat',
  title: 'Lumen Chat and the 120-question spreadsheet',
  company: 'Lumen Chat',
  tagline: 'A fictional AI chatbot start-up with a small team, selling to larger customers.',
  facts: [
    { label: 'Product', value: 'A customer-support chatbot that businesses embed in their own sites' },
    { label: 'Team', value: 'Eleven people, no dedicated compliance role' },
    { label: 'Buyer', value: 'Harbourline Bank, a fictional bank' },
  ],
  chapters: [
    { id: 'ask', label: 'The request', body: 'Harbourline Bank wants to pilot Lumen Chat in its help centre. Its procurement team sends a spreadsheet with 120 questions on AI, data and oversight, to be returned before the pilot can be approved.' },
    { id: 'before', label: 'Before', body: 'Lumen Chat\'s founder spends several evenings working out who knows what. The model details are in the engineering wiki, the data retention rule is in a contract template, and the incident process exists only in a chat thread. Answers are written from memory, and a few are left vague because nobody wants to promise something that might be wrong.' },
    { id: 'kit', label: 'With the kit', body: 'Lumen Chat describes the product in the kit, runs the code scan, and uploads its AI policy, model card and data retention schedule. It imports the bank\'s spreadsheet and confirms which column holds the questions. The kit drafts answers that point to those documents. Where nothing supports an answer, such as an independent test report that does not exist, the row says "Needs input" and lists what is missing.' },
    { id: 'result', label: 'The result', body: 'The founder reviews each draft, edits the ones that are close, and approves them. For the missing items, Lumen Chat writes a short honest statement and starts the work to close the gap. The completed answers are exported into the bank\'s own spreadsheet, and approved answers are kept in an answer library for the next questionnaire. The numbers below are invented to show the shape of the change, not to promise a result.' },
  ],
};

export const BARS = {
  caption: 'Illustrative hours for Lumen Chat\'s first 120-question questionnaire, before and after setting up the kit. These numbers are invented for the example and are not measurements. Your own result depends on how much evidence you already have and how many of the questions are about your product.',
  rows: [
    { label: 'Find the right source for each of 120 questions', before: 16, after: 3 },
    { label: 'Write and check first drafts of the answers', before: 28, after: 9 },
    { label: 'Chase missing evidence and decide what to say about gaps', before: 10, after: 5 },
    { label: 'Fill in and format the bank\'s spreadsheet', before: 6, after: 1 },
    { label: 'Answer a second bank\'s questionnaire later', before: 40, after: 8 },
  ],
};

/** The step durations are typical for a small vendor that already has its documents, not promises. */
export const PROCESS_LEAD = 'Nine steps from an empty workspace to a published trust page. "You" includes work you do in the software; "us" is work we do personally during early access. Durations are rough, illustrative estimates for a small vendor that already has its documents. They are not measurements or promises, and they grow with the number of products and the size of the questionnaire.';

export const STEPS: ProcessStep[] = [
  {
    id: 'workspace', title: 'Create your workspace and describe each AI product', who: 'together',
    what: 'We create a workspace for your organisation. Inside it you add each AI product, either by answering a profile wizard (what the product does, where it is sold, which role you hold, what data it handles) or by importing your register from this website.',
    prepare: 'A short description of each AI product, the markets you sell in and the role you have for it. Or a register you already filled in.',
    duration: 'Typically 30 to 60 minutes per product by hand, a few minutes by import',
    output: 'A workspace with one profile per AI product.',
    details: 'To import, open [My AI register](/register), choose the **More** menu and select **Export for AI Trust Kit**. The More menu appears once you have added at least one system. The browser saves a file called `trust-kit-import.json`. In the kit you import that file. The import reports warnings, and lists any system it skipped, so nothing disappears silently. You can then complete the profiles that need more detail.\n\nIf you have no register yet, the wizard asks the same kind of questions in plain language. Either way, the profile is what the classification in the next step runs on, so accurate answers here matter more than speed.',
  },
  {
    id: 'classify', title: 'Automatic classification across markets', who: 'you',
    what: 'The kit runs each profile through the Obligation Graph rules. For each market and each instrument, it shows the duties that are in effect or upcoming, their dates, the rule in plain language, and an expandable trace that explains why the rule applies to your profile. It also builds a comply once control plan: one set of controls that covers duties across several laws.',
    prepare: 'Nothing beyond the profiles. Read the result and correct a profile if the trace shows a wrong assumption.',
    duration: 'Typically minutes to run, then as long as you want to read',
    output: 'Per product: applicable duties by market with dates, and a comply once control plan. Each run is stored together with the graph version it used.',
    details: 'Everything in the Obligation Graph is currently a machine draft, which means it was prepared with AI help and has not yet been checked by a person. The kit shows the review status next to what it classifies. Treat the output as structured information to prepare decisions, and ask a qualified lawyer where you need a legal opinion.\n\nBecause each run records the graph version, you can later see which version a past result relied on. See [the rules](/rules) and the [crosswalk](/crosswalk) for the underlying data.',
  },
  {
    id: 'evidence', title: 'Add evidence and run the code scan', who: 'you',
    what: 'You upload the documents that show what you do: PDF, DOCX, Markdown or text files up to 20 MB each. You can also add links and text notes. The code scan adds a record of the AI libraries and models your code names. Each item is tagged to controls: the kit suggests the tags, and a person confirms them. An admin or owner approves the item, and an item can be given an expiry date.',
    prepare: 'Your AI policy, model card, data retention rules, incident process, test results and similar documents, in whatever state they are in. For the scan: a zip file of the code, or the address of a public GitHub repository.',
    duration: 'Typically about an hour to upload and minutes for the scan; tagging and approval take as long as your review does',
    output: 'An evidence library tagged to controls, and a CycloneDX AI-BOM from the scan.',
    details: '**What the scan reads.** It reads dependency manifests (package.json, requirements files, pyproject.toml and Pipfile) and looks in source files for imports of AI libraries and for model identifiers. For each finding it reports the file and the line.\n\n**What it does not do.** It does not run your code. It finds what is declared or named in files, so it does not see a service your product calls at run time if the code has no trace of it. A model chosen only through a setting held outside the code will not appear. Read the result as a starting inventory that you complete, not as proof that the list is exhaustive.\n\n**What an AI-BOM is.** A bill of materials for AI: a list of the AI components inside a product (libraries, models, the suppliers behind them, and where they are used). The kit writes it as CycloneDX 1.6 in JSON, an open format that many tools can read, and also stores it as an evidence item. The scan may suggest a change to your product profile, for example that you use a general-purpose model; you accept or ignore the suggestion.\n\n**Repositories.** Public repositories work by address. Private repositories are not described here: we agree how to handle them during onboarding. How long uploaded files are kept is part of the written data handling agreement.',
  },
  {
    id: 'readiness', title: 'Readiness score and gaps to close', who: 'you',
    what: 'The kit counts how many controls in your plan have at least one approved, unexpired evidence item. That count over all controls in the plan is your readiness. A control that has only draft or expired evidence is partial, and partial counts as not covered. The gaps to close list names each missing control and the kinds of evidence that would satisfy it.',
    prepare: 'Decide which gaps matter first. Add or approve the evidence you already have so the score reflects reality.',
    duration: 'The score updates as you approve evidence; closing a gap takes as long as writing the missing document',
    output: 'A readiness score with a covered, partial and missing split, and a list of gaps to close with the evidence that would close each.',
    details: 'The score is deliberately strict. A document that nobody has approved does not count, and neither does an expired one. That makes the number lower at first and more useful later: when it says a control is covered, a named person approved the evidence behind it.\n\nA readiness score measures your own evidence against your own control plan. It is not a rating by an outside body and not a statement that you meet any law.',
  },
  {
    id: 'import', title: 'Import the customer\'s questionnaire', who: 'you',
    what: 'You upload the customer\'s file as XLSX or CSV. The kit detects which column holds the questions, and you confirm or change that mapping and choose where the answers go. If a customer sent no spreadsheet, a built-in standard questionnaire of original questions lets you start from a complete set.',
    prepare: 'The customer\'s spreadsheet as they sent it. If it came as a PDF or a portal form, copy the questions into a spreadsheet first, because only XLSX and CSV are imported.',
    duration: 'Typically 10 to 20 minutes',
    output: 'A questionnaire in the kit with every question as a row.',
    details: 'Custom questions are fine: the kit reads whatever text is in the question column, and it does not need the question to match a known list. Check the mapping carefully before anything is drafted.',
  },
  {
    id: 'draft', title: 'The kit drafts answers that cite only your evidence', who: 'you',
    what: 'For each question, the kit drafts an answer from your own approved and unexpired evidence only. Each draft shows its citations, a confidence level and any gaps. When there is no evidence to support an answer, the row says "Needs input" and states what is missing, instead of guessing.',
    prepare: 'Approved evidence from step 3. The more of your real documents are approved, the more rows can be drafted.',
    duration: 'Depends on the size of the questionnaire',
    output: 'A draft for every row: an answer with citations and confidence, or "Needs input" with the missing item.',
    details: 'Drafting uses a language model from an external AI provider when live drafting is switched on. The excerpts of your evidence that an answer needs are sent to that provider. The product has no function that trains a model on your content, and what the provider may do with the excerpts is settled in the agreement. The provider, its region and retention are part of the written data handling agreement we make in early access.\n\nUnsupported certification claims are filtered out of drafts, so a draft does not say you hold a certificate that is not in your evidence. Drafts can still be wrong or incomplete, which is why the next step exists.',
  },
  {
    id: 'review', title: 'You review, edit and approve', who: 'you',
    what: 'You go through the rows. For each one you can edit the answer, approve it, reject it, or mark it as needing input. "Approve high-confidence answers" approves in bulk, but it skips any answer that has gaps or no citations, so those always get a person\'s eyes. Approved answers go into an answer library and are reused for similar questions later.',
    prepare: 'Someone who knows the product. Where a draft is wrong, correct the answer and, if the evidence was out of date, fix the evidence.',
    duration: 'Typically a few hours for 100 to 150 rows, mostly spent on the rows that need input',
    output: 'A set of approved answers, and a list of rows still waiting for you.',
    details: 'Nothing leaves without approval. Rows that are not approved stay empty in the export, or say "[Pending]", so an unfinished answer cannot slip into the file you send. Only an owner or admin can approve.',
  },
  {
    id: 'export', title: 'Export into the customer\'s file and generate documents', who: 'you',
    what: 'The kit writes the approved answers back into the customer\'s own XLSX or CSV, so you return their file, not yours. Formatting is kept where the file format allows it. You can also generate documents from your profile and evidence: a product fact sheet, a technical documentation draft, an applicability report, an AI governance policy, a transparency notice and a readiness report.',
    prepare: 'Approved answers. For documents: a look at each drafted passage, which the document editor marks for review.',
    duration: 'Typically minutes to export; reviewing a generated document takes as long as reading it',
    output: 'The customer\'s file with your answers, and documents with an editor, versions and an approval step, exported as Markdown or DOCX, or printed to PDF.',
    details: 'Drafted passages in documents are marked until a person reviews them. The documents are structured starting points for your own review. They are not legal opinions, and a lawyer should look at any that you rely on for a legal position.',
  },
  {
    id: 'trustpage', title: 'Publish your trust page and stay current', who: 'together',
    what: 'You publish a public trust page with public documents and gated documents. A visitor who wants a gated document fills in a request: name, work email, company, a reason, and a checkbox accepting your NDA. An admin approves or denies it. If approved, the requester receives a signed link that expires (after 7 days by default) and that you can revoke, and each download is logged. When a new Obligation Graph version is applied, the kit shows what changed for each product, sends a notification and flags documents that may now be outdated.',
    prepare: 'Choose which documents are public and which are gated. Have an owner or admin ready to decide on access requests.',
    duration: 'Typically about 30 minutes to publish; access decisions take as long as you take to answer',
    output: 'A live trust page, an access log, and a "What changed" view per product whenever the rules move.',
    details: 'The page carries a banner that says it is self-assessed and is not a certification or legal opinion. Email alerts about changes are planned during early access; for now the notice appears in the app. Only an owner or admin can publish, and publishing, access decisions and exports go into an audit log.',
  },
];

export const SAMPLES_LEAD = 'Five outputs from the kit, built around the fictional Lumen Chat. They show the shape and level of detail. The answers, documents and numbers are invented, and nothing in them states that any company meets a law.';

export interface SampleRow {
  id: string;
  number: string;
  question: string;
  status: 'approved' | 'needs-input';
  answer?: string;
  citations: string[];
  confidence?: string;
  missing?: string[];
  evidenceWouldSatisfy?: string[];
}

export const QUESTIONNAIRE = {
  title: 'Harbourline Bank AI questionnaire, two rows',
  columns: { number: 'No.', question: 'Question', answer: 'Draft answer', basis: 'Citations and confidence' },
  rows: [
    {
      id: 'logs', number: '34',
      question: 'Do you retain customer conversations and model outputs, and for how long?',
      status: 'approved',
      answer: 'Yes. Conversation logs are stored in the customer\'s own workspace and deleted after 30 days by default. A customer can ask in writing for a shorter period. Logs are used to resolve support issues, and they are not used to improve our models.',
      citations: ['AI Policy v2, §3', 'Data retention schedule, Chatbot logs'],
      confidence: 'High',
    },
    {
      id: 'testing', number: '57',
      question: 'Has an independent third party tested the system for bias or robustness? Please attach the report or a summary.',
      status: 'needs-input',
      citations: [],
      missing: [
        'No approved evidence item mentions an independent test.',
        'The nearest item, "Model card, Evaluation", describes tests run by the team itself.',
      ],
      evidenceWouldSatisfy: [
        'A report or summary from a third-party test',
        'Or an approved note stating that no independent test has been done yet, and what is planned',
      ],
    },
  ] as SampleRow[],
  note: 'The first row is drafted because two approved, unexpired documents say what it needs, and both are cited as chips under the answer. The second row is not drafted. The kit does not stretch the nearest document to fit: it states what is missing and what would satisfy the question, so you decide whether to supply a report or give an honest "not yet". In the product, each row offers Edit, Approve, Reject and Mark needs input. Approved answers can be exported; the second row stays empty, or says "[Pending]", until you resolve it.',
};

export const READINESS = {
  title: 'Readiness: covered controls over all controls',
  note: 'Readiness is the number of controls with at least one approved, unexpired evidence item, divided by all controls in the plan. Partial means draft or expired evidence only, and it counts as not covered. The control names come from the demo profile used across this website (Brightpath Talent AI, a fictional company), not from Lumen Chat, and the covered, partial and missing split is invented. It shows what the figure looks like, not how any real company scores. In the product the same list names the evidence that would close each gap.',
};

export interface BomRow { id: string; component: string; kind: string; supplier: string; version: string; foundIn: string; how: string }

export const AIBOM = {
  title: 'AI-BOM excerpt: Lumen Chat code scan',
  columns: ['Library or model', 'Kind', 'Supplier', 'Version', 'Where found', 'How it was found'],
  rows: [
    { id: 'transformers', component: 'transformers', kind: 'Library', supplier: 'Hugging Face', version: '4.44.2', foundIn: 'requirements.txt, line 6', how: 'Declared in a manifest' },
    { id: 'st', component: 'sentence-transformers', kind: 'Library', supplier: 'Hugging Face', version: '3.0.1', foundIn: 'requirements.txt, line 9', how: 'Declared in a manifest' },
    { id: 'faiss', component: 'faiss-cpu', kind: 'Library', supplier: 'Meta', version: '1.8.0', foundIn: 'requirements.txt, line 11', how: 'Declared in a manifest' },
    { id: 'minilm', component: 'all-MiniLM-L6-v2', kind: 'Model', supplier: 'sentence-transformers', version: 'not stated', foundIn: 'app/search/embed.py, line 14', how: 'Model identifier in source' },
    { id: 'chat', component: 'chat-model-large (hosted)', kind: 'Model', supplier: 'External model provider', version: 'not stated', foundIn: 'app/llm/client.py, line 31', how: 'Model identifier in source' },
  ] as BomRow[],
  snippetTitle: 'An illustrative CycloneDX 1.6 structure (shortened). Exact fields may differ',
  snippet: `{
  "bomFormat": "CycloneDX",
  "specVersion": "1.6",
  "components": [
    {
      "type": "library",
      "name": "transformers",
      "version": "4.44.2",
      "supplier": { "name": "Hugging Face" },
      "evidence": {
        "occurrences": [
          { "location": "requirements.txt", "line": 6 }
        ]
      }
    },
    {
      "type": "machine-learning-model",
      "name": "all-MiniLM-L6-v2",
      "evidence": {
        "occurrences": [
          { "location": "app/search/embed.py", "line": 14 }
        ]
      }
    }
  ]
}`,
  note: 'Each row is one AI component the scan found, with the file and line so an engineer can check it in a minute. "Declared in a manifest" means a dependency file lists it; "Model identifier in source" means a model name appears in a source file. The row for the hosted model shows the limit of a code scan: it can see the name written in the code, but not what the provider runs behind it, and it would miss a model chosen only by a setting kept outside the code. Read the list as a starting inventory that you complete. The CycloneDX structure below is illustrative and its exact fields may differ. The package names are real, public libraries used here only as examples; Lumen Chat is fictional.',
};

export interface TrustDoc { id: string; name: string; kind: string; access: 'public' | 'gated' }

export const TRUSTPAGE = {
  title: 'Trust page for Lumen Chat',
  banner: 'Self-assessed by Lumen Chat – not a certification',
  intro: 'This page describes how Lumen Chat manages the AI in its chatbot. It is our own account, prepared from our own records, and has not been audited by an outside body.',
  publicHeading: 'Public documents',
  gatedHeading: 'Documents available on request',
  gatedHelp: 'Shared under a mutual NDA, after approval by an administrator.',
  docs: [
    { id: 'factsheet', name: 'Product fact sheet', kind: 'PDF', access: 'public' },
    { id: 'policy', name: 'AI governance policy', kind: 'PDF', access: 'public' },
    { id: 'transparency', name: 'Transparency notice', kind: 'PDF', access: 'public' },
    { id: 'techdoc', name: 'Technical documentation (draft)', kind: 'DOCX', access: 'gated' },
    { id: 'modelcard', name: 'Model card with full evaluation results', kind: 'PDF', access: 'gated' },
    { id: 'readinessreport', name: 'Readiness report', kind: 'PDF', access: 'gated' },
  ] as TrustDoc[],
  requestLabel: 'Request access',
  formFields: ['Name', 'Work email', 'Company', 'Reason for the request', 'A checkbox accepting the NDA'],
  note: 'This is a picture of a trust page, not a working page. The "Request access" button in it is a drawn shape and does nothing when clicked. On a real page, the button opens a request form that asks for the fields listed under the picture. An administrator then approves or denies the request. If approved, the requester gets a signed link that expires (after 7 days by default) and that can be revoked, and each download is logged. A real trust page carries the banner "Self-assessed. Not a certification or legal opinion." Here the banner carries the name of the sample company.',
};

export const CHANGE_ALERT = {
  title: 'What changed for your product',
  intro: 'When a new Obligation Graph version is applied, the kit lists the changes that touch a product\'s profile and flags the documents that were built on the old situation.',
  flagged: ['Applicability report', 'Technical documentation draft', 'Readiness report'],
  note: 'This alert is built from the change events in the current Obligation Graph snapshot, filtered to the sample profile, so the titles and dates are the graph\'s own. The graph currently holds a single version, so the sample shows the event, not a before and after comparison. The three flagged documents are the kind the kit marks as possibly outdated. Everything in the graph is still a machine draft, and the alert is a prompt to look again, not a legal conclusion. Email alerts are planned during early access; today the notice appears in the app.',
};

export const CONTROL = {
  lead: 'A tool that writes answers for you needs firm limits. These are the ones the kit is built around, and one thing we cannot promise.',
  items: ([
    { id: 'approval', title: 'Nothing leaves without a person\'s approval', body: 'Drafts are drafts. An owner or admin approves answers and documents, and unapproved rows stay empty in the export or say "[Pending]". The bulk action that approves high-confidence answers skips any with gaps or without citations.', icon: 'check' },
    { id: 'evidence', title: 'Answers cite only your own evidence', body: 'A draft may use only your approved, unexpired evidence. If none supports an answer, the row says "Needs input" and names what is missing. Unsupported certification claims are filtered out of drafts.', icon: 'file' },
    { id: 'cited', title: 'Every answer shows its sources', body: 'Each draft carries citations to the documents it used, a confidence level and its gaps, so a reviewer can open the source and check the answer.', icon: 'link' },
    { id: 'audit', title: 'An audit trail of who did what', body: 'The log records approvals, publishing, exports, access decisions and member changes. Roles are owner, admin, editor and viewer, and only an owner or admin can approve and publish.', icon: 'clipboard' },
    { id: 'separate', title: 'Organisations are kept apart', body: 'Each request re-checks that you belong to the organisation and what your role allows, which keeps organisations apart.', icon: 'lock' },
    { id: 'shared', title: 'What leaves your workspace, and what never does', body: 'Gated documents go only to people an admin has approved, through a signed link that expires. When live drafting is on, the evidence excerpts needed for an answer are sent to an external AI provider, and the agreement settles what the provider may do with them. The product has no function that trains a model on your content. Your evidence is not published unless you put it on the trust page.', icon: 'shield' },
    { id: 'limits', title: 'What the kit does not do yet', body: 'There is no single sign-on and no multi-factor sign-in yet. Email alerts are planned. The kit does not certify anything, does not give a legal opinion, and cannot make an answer true: if the evidence is wrong, a cited answer is wrong too.', icon: 'alert' },
  ] as DeliverableItem[]),
};

export const PLANS = {
  lead: 'Two plans, both in early access. The prices are founding prices for the first customers.',
  priceNote: `${FOUNDING_PRICE_NOTE}; ${VAT_NOTE}.`,
  readiness: {
    id: 'readiness',
    name: 'Readiness Pack',
    tagline: 'A one-off set-up so that your first questionnaire can be answered from your own evidence.',
    price: fmtEur(TRUSTKIT_PACK_PRICE),
    pricePrefix: 'from',
    unit: 'one-off',
    priceNote: VAT_NOTE,
    availability: 'early',
    includes: [
      'Workspace set-up.',
      'Classification across your markets, with a comply once control plan.',
      'Evidence library and code scan.',
      'Readiness score and gaps to close.',
      'Questionnaire answers.',
      'Generated documents.',
      'A first trust page.',
    ],
    delivery: `The exact scope and duration are ${READINESS_DURATION}.`,
    featured: true,
    cta: { subject: SUBJECT, label: 'Join early access', event: 'trust-kit-plan-readiness' },
  } as PriceCardContent,
  current: {
    id: 'current',
    name: 'Keep Current',
    tagline: 'Monthly upkeep, so what you have published does not go stale.',
    price: fmtEur(TRUSTKIT_MONTHLY_PRICE),
    unit: 'per month',
    priceNote: VAT_NOTE,
    availability: 'early',
    includes: [
      'Alerts when rules change: a "What changed" view per product, a notification and documents flagged as possibly outdated. Email alerts are planned during early access.',
      'Re-checks: you see which classifications and documents to look at again after each change.',
      'Trust page: update the documents you publish after each re-check.',
    ],
    delivery: 'Cancellation and notice terms are agreed in writing.',
    cta: { subject: SUBJECT, label: 'Join early access', event: 'trust-kit-plan-current' },
  } as PriceCardContent,
  partners: {
    title: 'The design partner programme',
    body: `Early access means the kit works but is young, and we onboard each company personally. We call the first companies **design partners**.

**What a design partner gets.** The founding price, direct support from the person who builds the kit, and a real say in what we build next. ${FOUNDING_PRICE_NOTE}.

**What we ask in return.** A small number of feedback calls, and honest reports about what was confusing, slow or wrong. We make no promise that the kit fits every company, and we will say so early if it does not fit yours.

**Data.** ${cap(DATA_HOSTING_NOTE)}. Provider, region and retention are written into that agreement, and ${NDA_NOTE}.

**Money.** Payment: ${PAYMENT_NOTE}; ${VAT_NOTE}. Send a question and ${RESPONSE_TIME_NOTE}. All offers side by side are on the [pricing page](/pricing).`,
  },
};

export const FAQ_LEAD = 'Straight answers, including what the kit cannot do. The questions are grouped, and you can filter them.';

export const FAQ: FaqItem[] = [
  // Answers and evidence
  { id: 'ai-writes', category: 'Answers and evidence', q: 'Does AI write the answers that go to my customers?',
    a: 'The kit drafts answers, and you decide. Nothing is exported until a person with the right role approves it. Rows that are not approved stay empty in the file, or say "[Pending]". A draft can be wrong, so each one shows its citations and confidence for the reviewer to check.' },
  { id: 'no-evidence', category: 'Answers and evidence', q: 'What happens when there is no evidence for a question?',
    a: 'The row says "Needs input" and states what is missing and which kinds of evidence would satisfy it. The kit does not guess, and it does not stretch a nearby document to fit. You can then upload the evidence, write an honest answer yourself, or leave the row open.' },
  { id: 'formats', category: 'Answers and evidence', q: 'Which questionnaire formats are supported?',
    a: 'XLSX and CSV. The kit detects the question column and you confirm or change the mapping. If a customer sent a PDF or uses a portal form, copy the questions into a spreadsheet and import that. A built-in standard questionnaire of original questions is available when there is no customer file.' },
  { id: 'custom-questions', category: 'Answers and evidence', q: 'Can it handle my customer\'s custom questions?',
    a: 'Yes. The kit reads whatever text is in the question column and drafts from your evidence, so a question does not have to match a known list. Unusual questions are more likely to come back as "Needs input", because there may be no document that speaks to them. Approved answers join an answer library, so the second time you meet a similar question the work is smaller.' },
  { id: 'accuracy', category: 'Answers and evidence', q: 'How accurate are the drafts?',
    a: 'They are only as good as your evidence, and they can still misread it. We do not quote an accuracy figure, because it would depend on your documents. The safeguards are citations you can open, a confidence level, gaps shown on the row, and the rule that a person approves every answer.' },
  { id: 'accepted', category: 'Answers and evidence', q: 'Will my customer accept the answers?',
    a: 'We cannot promise that. The kit helps you answer faster and with sources, but the customer decides what it needs.' },

  // Code scan
  { id: 'scan', category: 'Code scan', q: 'Is the code scan safe, and what does it access?',
    a: 'You choose what it sees: a zip file you upload, or the address of a public GitHub repository. It reads dependency manifests (package.json, requirements files, pyproject.toml, Pipfile) and looks in source files for AI library imports and model identifiers. It does not run your code. How long uploaded files are kept is part of the written data handling agreement, and private repositories are agreed during onboarding.' },
  { id: 'scan-limits', category: 'Code scan', q: 'What does the code scan miss?',
    a: 'It finds what is declared or named in files. It does not see a service your product calls at run time if nothing in the code names it, and it cannot tell what a hosted model provider runs behind a name. Treat the AI-BOM as a starting inventory that you complete.' },
  { id: 'aibom', category: 'Code scan', q: 'What is an AI-BOM and who asks for one?',
    a: 'A bill of materials for AI: a list of the AI libraries and models in a product, their suppliers and where they are used. The kit writes it as CycloneDX 1.6 in JSON, an open format that other tools read. Some security and procurement teams ask for software inventories, and an AI-BOM answers the "which models do you use" question with something checkable.' },

  // Data and AI provider
  { id: 'train', category: 'Data and AI provider', q: 'Do you train AI on our data?',
    a: 'The product has no function that trains a model on your content. When live drafting is on, the evidence excerpts needed for an answer are sent to a language model from an external AI provider. What that provider may do with the excerpts is settled in the agreement, together with the provider, the region and the retention, which are part of the written data handling agreement in early access.' },
  { id: 'where-stored', category: 'Data and AI provider', q: 'Where is our data stored?',
    a: `${cap(DATA_HOSTING_NOTE)}. We do not state a hosting region on this page, so ask before you upload anything and get the answer in the agreement. ${cap(NDA_NOTE)}.` },
  { id: 'leave', category: 'Data and AI provider', q: 'Can we export everything and leave?',
    a: 'Today you can export approved answers into your customer\'s own XLSX or CSV file, documents as Markdown or DOCX or by printing to PDF, and the AI-BOM as a JSON file. Ask before you start about a full export of everything and about deletion; we agree both in writing.' },

  // Trust page
  { id: 'access', category: 'Trust page', q: 'Who can see gated documents, and how is access granted and logged?',
    a: 'Only people an admin or owner approves. A visitor fills in a request with name, work email, company, a reason and an NDA checkbox. If approved, they receive a signed link that expires (after 7 days by default). You can revoke it, and each download is logged. Access decisions also appear in the audit log.' },
  { id: 'trust-page', category: 'Trust page', q: 'What is a trust page, and is it a certification?',
    a: 'A trust page is a public page where you describe your practices and share documents with customers. It is not a certification. The kit puts a banner on it that says the page is self-assessed and is not a certification or legal opinion. It is your own account, and it is only as good as the evidence behind it.' },
  { id: 'public-or-gated', category: 'Trust page', q: 'Which documents should be public and which gated?',
    a: 'That is your decision, and you can change it. A common split is to keep a fact sheet, a policy summary and a transparency notice public, and to gate technical documentation, test results and reports that you only want to share under an NDA. The page supports both kinds.' },

  // Laws and updates
  { id: 'laws', category: 'Laws and updates', q: 'Which laws are covered?',
    a: 'Whatever is in the Obligation Graph at the time. See the [rules](/rules) and the [crosswalk](/crosswalk) for the current list and for how duties map to each other. Everything in the graph is still a machine draft that has not been checked by a person, so the kit shows the review status next to what it classifies, and the output is information to prepare decisions rather than a legal opinion.' },
  { id: 'law-changes', category: 'Laws and updates', q: 'What happens when a law changes?',
    a: 'When a new graph version is applied, the kit shows "What changed" for each product, sends a notification and flags documents that may now be outdated. You then re-check them. Email alerts are planned during early access. See the [changes](/changes) page for the same feed in public form.' },
  { id: 'legal-advice', category: 'Laws and updates', q: 'Is this legal advice?',
    a: 'No. The kit produces structured information to help you prepare decisions, and the legal opinion stays with your own lawyer. Nothing it produces states that you comply with a law. If a question needs a legal view, ask a qualified lawyer.' },

  // Team and access
  { id: 'team', category: 'Team and access', q: 'Can my team collaborate, and with which roles?',
    a: 'Yes. There are four roles: owner, admin, editor and viewer. Only an owner or admin approves and publishes. There is no single sign-on and no multi-factor sign-in yet. Each request re-checks your membership and role, and organisations are kept separate.' },
  { id: 'import-register', category: 'Team and access', q: 'How does importing from My AI register work?',
    a: 'In [My AI register](/register), open the More menu and choose "Export for AI Trust Kit". The More menu appears once you have added at least one system. The browser downloads `trust-kit-import.json`. Import that file in the kit, and the systems you listed become product profiles. The import reports warnings and any systems it skipped, so you know what to fix by hand.' },

  // Early access and pricing
  { id: 'early-access', category: 'Early access and pricing', q: 'What does early access mean, and when is general availability?',
    a: 'It means the kit works, but it has not been opened to the public, and we onboard each company personally. There is no self-serve sign-up. We have no general availability date to give you, and we would rather say so than invent one. Some features are planned and not built, such as email alerts and EU hosting.' },
  { id: 'pricing', category: 'Early access and pricing', q: 'What does it cost, and can I cancel?',
    a: `The Readiness Pack is from ${fmtEur(TRUSTKIT_PACK_PRICE)} one-off, and Keep Current is ${fmtEur(TRUSTKIT_MONTHLY_PRICE)} per month. ${FOUNDING_PRICE_NOTE}, and ${VAT_NOTE}. Payment: ${PAYMENT_NOTE}. Cancellation and notice terms are agreed in writing before you start. See the [pricing page](/pricing) for all offers.` },
  { id: 'assessment-first', category: 'Early access and pricing', q: 'Should I start with the assessment or the kit?',
    a: 'If you first need to know which rules apply to your products, the [Cross-market Applicability Assessment](/services/assessment) gives you a written report that we deliver. If a customer questionnaire is already waiting, the kit is the offer built for it. Ask us which fits and we will say honestly.' },
];

export const BAND = {
  title: 'Join early access',
  body: 'Tell us which questionnaires you answer most often and what is slowing you down. We will say honestly whether the kit fits, and set it up with you if it does.',
  subject: SUBJECT,
  label: 'Join early access',
  event: 'trust-kit-band',
  fallback: [
    { label: 'See pricing', to: '/pricing' },
    { label: 'Ask us which offer fits', to: '/for-companies' },
    { label: 'Try the register', to: '/register' },
    { label: 'Cross-market assessment', to: '/services/assessment' },
  ],
};

export const NLA_TEXT = 'This is general information, not legal advice. The kit prepares structured information so that you can make decisions, and the legal opinion stays with your lawyer. Where you need one, ask a qualified lawyer.';
