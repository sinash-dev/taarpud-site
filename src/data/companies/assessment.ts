/**
 * Copy for /services/assessment, as typed data. Rich text format: see src/components/companies/types.ts.
 *
 * TODO(owner): have a lawyer review the service description and terms before selling (RDG, see docs/STRATEGY.md §6).
 *
 * Rule facts (dates, article numbers, law names, counts of laws) never appear here. They come from the
 * Obligation Graph at run time, through the demo object. Prices and operational statements come from site.ts.
 */
import { BRAND_NAME,
  ASSESSMENT_PRICE_FROM, ASSESSMENT_TYPICAL_DURATION, DATA_HOSTING_NOTE, FOUNDING_PRICE_NOTE, NDA_NOTE, PAYMENT_NOTE,
  RESPONSE_TIME_NOTE, VAT_NOTE, fmtEur,
} from '../site';
import type {
  CtaSpec, DeliverableItem, FaqItem, HeroContent, LinkSpec, PriceCardContent, ProcessStep, SituationItem, StoryContent, TocItem,
} from '../../components/companies/types';

export const ASSESSMENT_SUBJECT = 'Assessment request';
export const ASSESSMENT_CTA_LABEL = 'Request an assessment';

const capFirst = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** "typically 2–3 weeks from intake to report, depending on ..." split at " from " into a short value and its note. */
const [DURATION_VALUE, ...DURATION_REST] = ASSESSMENT_TYPICAL_DURATION.split(' from ');

export const HERO: HeroContent = {
  title: 'Cross-market Applicability Assessment',
  promise: 'Find out which AI rules apply to each of your AI systems in each market, with the duties, their dates and a single control plan to work from.',
  subline: `A service by ${BRAND_NAME}. We run your answers through the Obligation Graph, a person checks the result, and you receive a written report and a walkthrough call. The report is structured information to prepare decisions. Your lawyer gives the legal opinion.`,
  availability: 'now',
  primary: { subject: ASSESSMENT_SUBJECT, label: ASSESSMENT_CTA_LABEL, event: 'assessment-hero' },
  secondary: { label: 'See a sample report', to: '#sample' },
  facts: [
    { label: 'Status', value: 'Available now' },
    { label: 'Price', value: `From ${fmtEur(ASSESSMENT_PRICE_FROM)}`, note: 'per system' },
    { label: 'Typical time', value: capFirst(DURATION_VALUE), note: DURATION_REST.length ? `from ${DURATION_REST.join(' from ')}` : undefined },
    { label: 'What you get', value: 'A written report and a walkthrough call' },
  ],
  factsNote: `${FOUNDING_PRICE_NOTE}. ${capFirst(VAT_NOTE)}.`,
};

export const TOC: TocItem[] = [
  { id: 'fit', label: 'Does this sound like you' },
  { id: 'what', label: 'What it is, and is not' },
  { id: 'process', label: 'How it works' },
  { id: 'sample', label: 'A sample report' },
  { id: 'intake', label: 'What we ask you' },
  { id: 'price', label: 'Price and what changes it' },
  { id: 'how-we-know', label: 'How we know' },
  { id: 'example', label: 'A worked example' },
  { id: 'coverage', label: 'Laws and standards covered' },
  { id: 'faq', label: 'Questions and answers' },
];

export const SECTION_TITLES = {
  fit: 'Does this sound like you',
  what: 'What it is, and is not',
  example: 'A worked example',
  process: 'How it works',
  intake: 'Exactly what we ask you',
  deliverables: 'What you get',
  sample: 'A sample report',
  price: 'Price and what changes it',
  coverage: 'Laws and standards in the graph',
  faq: 'Questions and answers',
} as const;

export const SECTION_LEADS = {
  fit: 'These four situations are typical starting points.',
  what: 'An applicability assessment answers one question for each AI system and each market: which rules apply to you, as which role, and from when. Looking across markets matters because the same system is often covered by several laws at once.',
  example: 'A fictional company, told from first contact to next steps, so you can see what the service looks like in practice.',
  process: 'Seven steps. Each one says who acts, what happens, what you prepare, how long it takes and what comes out. Open a step for the detail.',
  intake: 'The questionnaire is filled in once per AI system. These are all the questions, with the reason we ask each one.',
  deliverables: 'The report has eight parts. Each is described here, and the sample report shows what several of them look like.',
  sample: 'Every figure below was produced by running a fictional company through the current Obligation Graph snapshot. The company is made up. The duties, dates and sources are the graph\'s own, and they are drafts. Read each frame together with its note.',
  price: 'The price depends on the size of the job, not on how many pages the report runs to.',
  coverage: 'This is the list of laws and standards the graph holds today, read from the data when the page loads.',
  faq: 'If your question is not here, ask it on the intro call.',
} as const;

export const SITUATIONS: SituationItem[] = [
  { id: 'several', title: 'We sell one AI product in several countries', body: 'Each market seems to have its own rules and you cannot tell where they overlap. You want one view per system and per market.', icon: 'globe' },
  { id: 'customer', title: 'A customer asked which AI laws apply to you', body: 'The question came in a security review or a contract. You want an answer that names the rules and the dates, not a general reassurance.', icon: 'chat' },
  { id: 'enter', title: 'We are planning to enter a new market', body: 'You want to know what changes before you sign anything: new duties, new dates, and what you already do that carries over.', icon: 'route' },
  { id: 'role', title: 'We are not sure if we are a provider or a deployer', body: 'You build on a model from someone else, or you tune a product you bought. Your role decides your duties, and the assessment makes the reasoning visible.', icon: 'question' },
];

/** Plain-language explanation and the key terms, each explained once. */
export const WHAT_INTRO =
  'AI rules apply to a system in a market, not to a company in general. Each rule has a trigger (what the system does, or who it is used on), a role it addresses (who must act) and dates (when it starts and sometimes when it ends). An applicability assessment takes the facts of one AI system and checks them against those triggers, market by market.\n\n' +
  '**Why cross-market matters.** A system that is sold in two countries is usually under two sets of rules, and the sets overlap. Duties such as risk management, human oversight, record keeping and notices to affected people appear again and again under different names. Read one law at a time and you plan the same work twice. Read them together and you can pick one set of controls that covers several duties. We call that a comply once control plan.\n\n' +
  '**What it is not.** It does not audit your system, test it, or certify it. It works from your answers and from the Obligation Graph. If your answers are wrong or incomplete, so is the result, and the report lists the assumptions it rests on.';

export const KEY_TERMS: DeliverableItem[] = [
  { id: 'provider', title: 'Provider', body: 'The organisation that develops an AI system, or has it developed, and puts it on the market under its own name. If you build the product and sell it, you are the provider.', icon: 'building' },
  { id: 'deployer', title: 'Deployer', body: 'The organisation that uses an AI system under its own authority, for example an employer that runs a CV-screening tool. Your customers are often deployers of your product. Some laws put duties on the deployer only.', icon: 'person' },
  { id: 'high-risk', title: 'High-risk', body: 'A category some laws use for AI in sensitive areas such as hiring, credit or education. High-risk systems carry the heaviest duties. Whether your system falls into it depends on what it is used for, which is why we ask about purpose and decisions.', icon: 'alert' },
  { id: 'obligation', title: 'Obligation', body: 'One duty from a law or standard, written as a single action: who must do what, under which conditions, and from which date. The graph breaks laws into obligations so they can be matched to a system one by one.', icon: 'flag' },
  { id: 'control', title: 'Control', body: 'A practice you put in place, such as a risk management process or a human oversight procedure. One control can help meet several obligations in several laws. The [controls crosswalk](/crosswalk) shows which controls the graph links to which rules.', icon: 'shield' },
  { id: 'evidence', title: 'Evidence', body: 'The proof that a control exists and works: a policy, a test report, a log, a signed procedure. Regulators and customers ask for evidence, not for statements. The report names the evidence that would satisfy each gap to close.', icon: 'file' },
];

export const STORY: StoryContent = {
  id: 'brightpath',
  title: 'From a customer question to a control plan',
  company: 'Brightpath Talent AI',
  tagline: 'Berlin, CV-screening software for employers',
  facts: [
    { label: 'Systems', value: 'A CV-screening product, an interview-scheduling chat assistant, an internal analytics tool' },
    { label: 'Role', value: 'Provider of the first two, builds on a general-purpose AI model by API' },
    { label: 'Markets', value: 'Germany and France today, New York as a new customer base, Colorado planned' },
    { label: 'Trigger', value: 'A large employer asked which AI laws apply to the screening product' },
  ],
  chapters: [
    { id: 'situation', label: 'The situation', body: 'Brightpath sells in Germany and France. A prospective customer in New York asks in a procurement review which AI rules cover the screening product and what Brightpath does about them. The product owner has no compliance team and one week before the next call. Colorado is on the roadmap, and nobody knows what that adds.' },
    { id: 'sent', label: 'What they sent', body: 'After a 30-minute intro call and a mutual NDA, Brightpath filled in the questionnaire for each of its three systems. For the screening product it described the purpose (ranking applicants for recruiters), the users (employers), the markets, its role as provider, the model it calls and the vendor, the data it handles (CVs, so personal data), the decisions it feeds (shortlisting) and the human oversight (a recruiter confirms every rejection). The analytics tool took ten minutes, because it has no personal data and no outside users.' },
    { id: 'received', label: 'What they received', body: 'A written report with an executive summary, an applicability result for each system in each market, the obligations with their dates, one control plan that covers duties from several laws, the gaps to close with the evidence that would satisfy each, a roadmap sorted by date, and the sources and review status of every item. In New York the report showed the result from the graph for the provider and for the customer separately.' },
    { id: 'next', label: 'What they did next', body: 'In the 60-minute walkthrough the team asked about the two systems that came out as low priority and agreed to the assumptions the report listed. They sent the report to their lawyer to confirm the points that carried legal weight, answered the customer with the control plan and the list of dates, and used the roadmap to order two quarters of work. They began collecting the evidence the report named, and put the [AI Trust Kit](/trust-kit) on their list for the questionnaires that follow.' },
  ],
};

export const STEPS: ProcessStep[] = [
  {
    id: 'request', title: 'Request', who: 'you',
    what: 'You ask for an assessment with a short note on what you have in mind: how many AI systems, which markets, and what triggered the question.',
    prepare: 'A few lines. No documents are needed yet.',
    duration: `A few minutes to send. After that, ${RESPONSE_TIME_NOTE}.`,
    output: 'A reply that proposes a time for the intro call.',
    details: 'Say which of your systems matters most and whether a customer or a deadline is waiting. That lets us tell you on the intro call whether to start with one system or all of them. If you do not yet know which systems count as AI, say so. Sorting that out is part of the work.',
  },
  {
    id: 'intro', title: 'Intro call', who: 'together',
    what: 'A 30-minute call to agree the scope: which systems, which markets, which entities of your company. We explain the method, answer questions and, if you want one, set up an NDA. Afterwards we send a quote.',
    prepare: 'A rough list of your AI systems and the countries where you offer or use them. Anyone who will fill in the questionnaire should join.',
    duration: '30 minutes',
    output: 'An agreed scope, an NDA if wanted, and a written quote.',
    details: `On the NDA: ${NDA_NOTE}. The quote follows the factors set out under [price](#price). Nothing is fixed until you accept the quote in writing.`,
  },
  {
    id: 'intake', title: 'Intake', who: 'you',
    what: 'You fill in a structured questionnaire for each AI system: purpose, users, markets, role, models and vendors, data types, decisions made and human oversight. The section "Exactly what we ask you" lists every question.',
    prepare: 'The people who know the product, usually a product owner and an engineer. Existing architecture notes or a vendor list help, but are not required.',
    duration: 'Typically about an hour or two per system, confirmed on the intro call.',
    output: 'A completed questionnaire for each system, and a short list of open points we clarify with you by message or call.',
    details: 'Answer with what is true today, not with what you plan. Where you are unsure, write "not sure" and say why. We carry uncertain answers into the report as assumptions instead of guessing. We do not need source code, training data or personal data of any individual.',
  },
  {
    id: 'analysis', title: 'Analysis', who: 'us',
    what: 'We turn each questionnaire into a system profile and run it through the Obligation Graph engine. The engine returns which obligations apply per market and role, with their dates and the controls linked to them. Then a person checks the inputs, the matches and the wording.',
    prepare: 'Nothing, unless we have questions. We may ask for clarification on an answer that changes the result.',
    duration: 'Most of the overall time. We confirm the schedule in the quote.',
    output: 'A reviewed set of applicable obligations, a comply once control plan and a list of assumptions and open questions.',
    details: `**What happens to your information.** Your answers are used to produce your report. A person on our side reads them. Handling, storage and retention are agreed with you in writing before you send anything sensitive. On hosting, ${DATA_HOSTING_NOTE}.\n\n**What the person checks.** That your answers were read correctly, that each match between a system and an obligation makes sense, and that the report says what the data says. Everything in the graph is still a machine draft, so each item in the report carries its review status and a link to the official source. No lawyer review is included.`,
  },
  {
    id: 'draft', title: 'Report draft', who: 'us',
    what: 'We write the report: executive summary, applicability per system, obligations with dates, the control plan, gaps to close, a roadmap, sources and review status, and the assumptions and open questions.',
    prepare: 'Nothing. You receive the draft before the walkthrough so you can read it and mark questions.',
    duration: 'Part of the overall time. Reading it takes you about an hour.',
    output: 'The report draft, sent to you in writing before the walkthrough.',
    details: 'Read the assumptions first. They are the places where your answers could change the result, and correcting one is cheap at this stage. Mark anything that looks wrong or surprising, and anything your lawyer should see.',
  },
  {
    id: 'walkthrough', title: 'Walkthrough call', who: 'together',
    what: 'A 60-minute call in which we go through the report with you: how to read each part, why a system came out the way it did, which gaps matter most and where the report depends on an assumption. We correct anything that was misunderstood.',
    prepare: 'Your marked-up draft. Bring the people who will own the work: product, engineering, and whoever deals with customers or legal.',
    duration: '60 minutes',
    output: 'The agreed final report, with corrections from the call.',
    details: 'We explain what the report says. We do not tell you what the law means for your case in a legal sense. Questions of that kind are marked for your lawyer.',
  },
  {
    id: 'followup', title: 'Follow-up window and next steps', who: 'together',
    what: 'After the walkthrough you can send follow-up questions on the report. The quote says what the follow-up window covers. We also tell you which optional next steps fit: the AI Trust Kit for evidence and customer questionnaires (early access), and a re-assessment.',
    prepare: 'Your remaining questions, collected in one message if you can.',
    duration: 'The length of the follow-up window is set in the quote.',
    output: 'Answers to your questions, a final report, and a recommendation on next steps. None of them is required.',
    details: 'A report is a snapshot at one graph version. If a law is delayed or amended afterwards, the [changes page](/changes) shows it, and a re-assessment brings your report up to date. A re-assessment can be requested; terms on request.',
  },
];

export interface IntakeQuestion { id: string; topic: string; asks: string; why: string }

export const INTAKE_INTRO =
  'We ask these eight things for each AI system. Each answer feeds one input of the Obligation Graph engine, so none is there for show. We do not ask for source code, model weights, training data or personal data of individuals.';

export const INTAKE: IntakeQuestion[] = [
  { id: 'purpose', topic: 'Purpose', asks: 'What does the system do, and what is it meant to be used for? Include any use you do not support but know happens.', why: 'The intended purpose decides whether a law treats the system as high-risk, or as a prohibited practice.' },
  { id: 'users', topic: 'Users', asks: 'Who uses it and on whom does it act: your staff, business customers, consumers, job applicants, patients?', why: 'Duties often attach to the people affected, and rules for workers or consumers differ from rules for business users.' },
  { id: 'markets', topic: 'Markets', asks: 'In which countries, or US states and cities, is it offered, used or planned? Which of your legal entities does so?', why: 'Rules apply by place and by date. The market is the first filter and decides which instruments are tested.' },
  { id: 'role', topic: 'Role', asks: 'Do you develop it, put it on the market, only use it, or modify a product from someone else? If you are not sure, say so.', why: 'Provider and deployer carry different duties. Some laws address only one of them.' },
  { id: 'models', topic: 'Models and vendors', asks: 'Which models and third-party AI services does it use, from which vendors, and do you train or tune any model yourself?', why: 'Using a general-purpose model, or building one, triggers separate duties, and vendor terms affect who holds which responsibility.' },
  { id: 'data', topic: 'Data types', asks: 'What data does it process: personal data, special categories, biometric data, children\'s data, or none of these?', why: 'Data protection rules apply next to AI rules, and several AI duties depend on whether personal data is involved.' },
  { id: 'decisions', topic: 'Decisions made', asks: 'Does it make or inform decisions about people, in areas such as employment, credit, housing, education or insurance? Is a decision fully automated?', why: 'Decisions with legal or similar effects are what many laws target. Whether a decision is solely automated changes the duties.' },
  { id: 'oversight', topic: 'Human oversight', asks: 'Who reviews its outputs, with what authority to overrule them, and can people appeal or ask for an explanation?', why: 'Oversight appears as a duty in several laws, and it can change how a system is classified. It also shapes the gaps to close.' },
];

export const DELIVERABLES: DeliverableItem[] = [
  { id: 'summary', title: 'Executive summary', body: 'One page for the people who decide: your systems, your markets, the duties already in effect, the dates coming up and the three or four things to do first. Written to be read without the rest of the report.', icon: 'file' },
  { id: 'applicability', title: 'Per-system applicability', body: 'For each AI system and market, whether duties apply now, apply from a later date, or the graph returns no matching duty, with the role you were assessed in. Where the duty falls on your customer instead of you, the report says so.', icon: 'table' },
  { id: 'obligations', title: 'Obligations with dates', body: 'Every duty the engine matched, in plain words, with the role it addresses, its status, its start date and end date where one exists, a link to the official source and the review status of the item.', icon: 'calendar' },
  { id: 'control-plan', title: 'The comply once control plan', body: 'A short set of controls chosen to cover as many matched duties as possible across laws. It shows which duties each control covers fully and which only in part, and which duties no control in the graph covers yet.', icon: 'layers' },
  { id: 'gaps', title: 'Gaps to close', body: 'For each control you lack, why it matters, the evidence that would satisfy it and a priority. You compare this with what you already do, and what is missing becomes your work list.', icon: 'check' },
  { id: 'roadmap', title: 'Prioritised roadmap', body: 'The work sorted into three buckets: what is already due, what falls due soon, and what can wait for a later deadline. Dates come from the graph, so the roadmap moves when the dates move.', icon: 'route' },
  { id: 'sources', title: 'Sources and review status', body: 'The graph version and date the report is based on, a link from each duty to its official text, and the review status of each item. Because the graph is still drafted, expect "Draft – not yet reviewed" on most of them.', icon: 'link' },
  { id: 'assumptions', title: 'Assumptions and open questions', body: 'Every place where the result depends on an answer you were unsure about, and every question that should go to a lawyer. This is the part to read first. It tells you how far to trust the rest.', icon: 'question' },
];

/** How to read notes beside each frame. Plain text; the page may add data-driven sentences. */
export const SAMPLE_NOTES = {
  summary: 'The first sentence is built from the live data for this fictional company. The rest says how the real summary is organised. The real one is written for your company and names your systems.',
  grid: 'Each row is one system, each column a market. A cell tells you whether the provider has duties now, from a later date, or none. The last row is the customer of the product, the employer, assessed in the deployer role. A cell marked "needs check" means no duty falls on the provider but one falls on the customer.',
  obligations: 'Each row is one duty. Role says who must act. Status and date say when. Where a duty has an end date, the table shows "until" and that date, because the graph records an end date for it. Source opens the official text in a new tab. Every row carries its review status.',
  customer: 'These duties fall on the customer of the product, the employer that uses it, and not on the provider. We still list them, because your customer will ask you about them and because your product may need to support them. They are not part of the provider table above.',
  customerNyc: 'In New York City the graph lists no provider duty for this profile. The duties in this table fall on the customer, the employer that uses the product, which is why the New York City cell above reads "needs check". Ask your lawyer how they apply to you.',
  deadlines: 'The line runs from today to the last date in the data. Each marker is a date on which duties start or end for this profile. Use it to see how much time lies between now and the next change, and when a period ends.',
  flow: 'Controls on the left, laws on the right. A line means the control supports duties in that law, and a thicker line means more duties. The headline counts how many duties the chosen controls cover and says how many are covered only in part. A duty that no control covers is not hidden: it is counted separately.',
  gaps: 'Each row is a control the fictional company does not yet have evidence for. Why it matters names a duty it supports. Evidence that would satisfy it lists what to produce. Priority follows the earliest date among the duties the control supports. The real report compares against what you told us you already have.',
  roadmap: 'Three buckets by date. The first holds duties already in effect, the second those that start soon, the third those that start later. Counts and items come from the data. The roadmap is a suggestion for order of work, and your lawyer may sequence it differently.',
  assumptions: 'This is how the last section of a real report reads: each assumption names the answer it rests on and what would change if it were wrong. Open questions are the ones to take to your lawyer. These examples are invented for the fictional company.',
} as const;

export interface SampleAssumption { id: string; assumption: string; ifWrong: string }

/** Illustrative assumptions and open questions for the fictional company. No rule facts. */
export const SAMPLE_ASSUMPTIONS: SampleAssumption[] = [
  { id: 'scheduler', assumption: 'The scheduling assistant never ranks or filters candidates and only proposes interview times.', ifWrong: 'If it influences who is invited, it would be assessed like the screening product and its priority would rise.' },
  { id: 'oversight', assumption: 'A recruiter reviews every rejection before it reaches an applicant.', ifWrong: 'If some rejections are sent without review, the decision counts as fully automated and more duties apply.' },
  { id: 'model', assumption: 'The general-purpose model is used as supplied by its vendor and is not tuned or retrained.', ifWrong: 'Tuning a model can change which role you hold and add duties for the model itself.' },
  { id: 'entity', assumption: 'Customers contract with the German company, not a separate entity in each market.', ifWrong: 'Contracting entities in other places can change which rules reach you and who is the provider.' },
];

export const SAMPLE_OPEN_QUESTIONS: string[] = [
  'Does the way the product ranks applicants amount to a decision in the legal sense? Ask your lawyer.',
  'Which of the duties that fall on your customers do your contracts need to mention? Ask your lawyer.',
];

export function priceCard(): PriceCardContent {
  return {
    id: 'assessment',
    name: 'Cross-market Applicability Assessment',
    tagline: 'One written report with a part for each system in scope, delivered by us. Available now.',
    price: fmtEur(ASSESSMENT_PRICE_FROM),
    pricePrefix: 'from',
    unit: 'per system',
    priceNote: `${FOUNDING_PRICE_NOTE}. Note that ${VAT_NOTE}.`,
    availability: 'now',
    includes: [
      'Intro call of 30 minutes, with an NDA if you want one',
      'The structured questionnaire for each system in scope',
      'The written report with its eight parts',
      'A walkthrough call of 60 minutes',
      'A follow-up window for questions on the report',
    ],
    delivery: `The whole assessment is ${ASSESSMENT_TYPICAL_DURATION}.`,
    featured: true,
    cta: { subject: ASSESSMENT_SUBJECT, label: ASSESSMENT_CTA_LABEL, event: 'assessment-price' },
    secondary: { label: 'All prices', to: '/pricing' },
  };
}

export const PRICE_FACTORS =
  'The quote depends on four things.\n\n' +
  '- **Number of AI systems.** Each one has its own questionnaire, its own profile and its own part of the report.\n' +
  '- **Number of markets.** More markets mean more laws to test and more overlap to resolve into one control plan.\n' +
  '- **Number of legal entities.** Where several entities of your group offer or use the systems, we assess them separately.\n' +
  '- **Urgency.** A short deadline changes how we schedule the work.\n\n' +
  `The price shown is the starting price. Fees are ${PAYMENT_NOTE}. The exact figure is in the quote you receive after the intro call, before you commit to anything. See also [pricing](/pricing) for the other offers.`;

export const COVERAGE_INTRO =
  'The Obligation Graph holds laws, standards and frameworks from several regions. Binding laws carry duties with dates. Voluntary standards are listed as well, because customers often ask about them. Review status is shown for each. Open the official source to read the text itself. The list changes when the graph is updated, and the [changes page](/changes) shows what moved.';

export const COVERAGE_LEAD = 'Instruments in the graph';

export const FAQ: FaqItem[] = [
  {
    id: 'legal-advice', category: 'Basics', q: 'Is this legal advice?',
    a: 'No. The report is structured information that helps you prepare decisions. It is not legal advice and not a legal opinion, and it does not say that you comply or that you do not. We are not a law firm. Where a point needs a legal opinion, the report marks it for a qualified lawyer, and we suggest you take it to one before you rely on it.',
  },
  {
    id: 'who-reviews', category: 'Basics', q: 'Who reviews the report?',
    a: 'A person on our side checks your inputs, the matches between your systems and the obligations, and the wording of the report. No lawyer review is included. Because the items in the graph are still machine drafts, the report shows the review status of each one and links each duty to its official source, so you or your lawyer can check it against the text.',
  },
  {
    id: 'role', category: 'Basics', q: 'What if we do not know our role?',
    a: 'Say so in the questionnaire. We assess the system under the role that fits your answers and, where the answers leave it open, under both provider and deployer, and the report shows the difference. We list the choice as an assumption and explain what would change it. A company can hold both roles for different systems.',
  },
  {
    id: 'jurisdictions', category: 'Scope', q: 'Which jurisdictions are covered?',
    a: 'The graph covers laws and standards from several regions, and the list grows as laws are added. The full list, with the number of duties and review status for each, is shown on this page under [laws and standards in the graph](#coverage). If a market you need is missing, ask on the intro call. We will tell you whether it is covered, partly covered or not covered at all, and we do not fill gaps with guesses.',
  },
  {
    id: 'currency', category: 'Scope', q: 'How current is the data?',
    a: 'Every report names the graph version and the date it is based on. Versions are numbered by calendar date and never change after release, so the report can always be traced to the data behind it. The graph is updated when laws change, but updates are made by people and drafts are not yet reviewed, so a very recent change can be missing. The [changes page](/changes) shows what has been recorded.',
  },
  {
    id: 'law-changes', category: 'Scope', q: 'What happens when a law changes after our report?',
    a: 'The report stays as it was and is dated. When the data changes, the changes page shows it, and a re-assessment updates your report against the new graph version. A re-assessment can be requested; terms on request. For continuous monitoring and updated documents, the AI Trust Kit has a Keep Current plan, which is in early access. See the [Trust Kit page](/trust-kit).',
  },
  {
    id: 'confidentiality', category: 'Your information', q: 'Is what we tell you kept confidential, and can we have an NDA?',
    a: `Yes to the NDA: ${NDA_NOTE}. Your answers are used to produce your report. Handling, storage and retention are agreed with you in writing before you send anything sensitive. We do not ask for source code, training data or personal data of individuals, so you can keep the questionnaire at the level of description.`,
  },
  {
    id: 'information', category: 'Your information', q: 'What do you do with our information, and where is it stored?',
    a: `A person reads your answers, builds a profile for each system and runs it through the engine, then writes your report. Where it is stored and for how long is agreed with you in writing before you send anything sensitive. Regarding hosting, ${DATA_HOSTING_NOTE}. We do not claim a retention period on this page because it is part of that agreement.`,
  },
  {
    id: 'duration', category: 'Delivery', q: 'How long does it take?',
    a: `The whole assessment is ${ASSESSMENT_TYPICAL_DURATION}. Your own time is the intro call, the questionnaire and the walkthrough, plus typically about an hour or two per system, confirmed on the intro call. The main variable is how fast the questionnaire comes back. The intro call settles the schedule, and ${RESPONSE_TIME_NOTE}.`,
  },
  {
    id: 'many-systems', category: 'Delivery', q: 'What if we have many AI systems?',
    a: 'Each system gets its own questionnaire and its own part of the report, so the work grows with the number of systems. Simple, similar systems go quickly once the first one is done. You can start with the two or three that matter most, for example those that touch people or sit in front of customers, and add the others later. The quote reflects the number you choose.',
  },
  {
    id: 'small', category: 'Delivery', q: 'Can we start small?',
    a: `Yes. You can start with one system in two or three markets. Tell us on the intro call what you want to find out first, and add systems later. The starting price is on the [pricing page](/pricing), and the final price is in your written quote.`,
  },
  {
    id: 'languages', category: 'Delivery', q: 'In which languages are the questionnaire, report and calls?',
    a: 'The working language is agreed on the intro call. Official sources are linked in the language of the official text.',
  },
  {
    id: 'sharing', category: 'Using the report', q: 'Can we share the report with customers or regulators?',
    a: 'Sharing terms are set out in the quote. Do not present the report as a certification or legal opinion. Anyone who reads it should be told that it rests on a draft data set, and should see the draft status labels, the report date and the graph version. If you plan to send it to a regulator, have your lawyer read it first. For customers, the trust page in the AI Trust Kit (early access) is the tool built for sharing.',
  },
  {
    id: 'implement', category: 'Using the report', q: 'Can you help us implement the plan?',
    a: 'Implementation is not part of the assessment. The report tells you which controls to build, what evidence would satisfy each and in what order, and the walkthrough call is the place to ask how to read it. The [AI Trust Kit](/trust-kit), which is in early access, helps you collect evidence and answer customer questionnaires. For legal drafting of policies and contracts, use a lawyer.',
  },
  {
    id: 'law-firm', category: 'Using the report', q: 'How is this different from hiring a law firm?',
    a: 'A law firm gives you a legal opinion on your facts and takes responsibility for it. We give you a structured, sourced map of which rules apply, across several markets at once, and we say plainly where it rests on drafts or assumptions. The two fit together. You can bring the report to your lawyer, who can then spend time on judgement.',
  },
  {
    id: 'limits', category: 'Using the report', q: 'What does the assessment not do?',
    a: 'It does not audit or test your system, read your code, check your documents, or confirm that you comply. It cannot see facts you did not tell us. It does not replace a legal opinion, and it does not cover laws that are missing from the graph. The report states each of these limits again in its assumptions section.',
  },
  {
    id: 'payment', category: 'Price', q: 'How do we pay?',
    a: `Fees are ${PAYMENT_NOTE}. Note that ${VAT_NOTE}. ${FOUNDING_PRICE_NOTE}. The quote you receive after the intro call states the amount, what it covers and when it is due, and you decide whether to accept it.`,
  },
  {
    id: 'sample', category: 'Price', q: 'Is the sample report a real company?',
    a: 'No. Brightpath Talent AI is a fictional company, and every frame that uses it is labelled as an illustrative example. The duties, dates and sources in those frames are real graph content, produced by running the fictional profile through the live engine, and they are drafts. Your own report uses your answers instead.',
  },
];

export const CTA_BAND = {
  title: 'Request an assessment',
  body: 'Tell us how many AI systems you have and where you offer or use them. We reply with a time for the intro call. After the call you receive a quote, and you decide whether to go ahead.',
  subject: ASSESSMENT_SUBJECT,
  label: ASSESSMENT_CTA_LABEL,
  event: 'assessment-band',
};

export const CTA_FALLBACK: LinkSpec[] = [
  { label: 'See pricing', to: '/pricing' },
  { label: 'Try the free classifier', to: '/classify' },
  { label: 'Back to For companies', to: '/for-companies' },
];

export const CTA_EVENTS_USED: CtaSpec[] = [HERO.primary as CtaSpec, priceCard().cta as CtaSpec, { subject: CTA_BAND.subject, label: CTA_BAND.label, event: CTA_BAND.event }];

export const STEP_TITLES = STEPS.map((s) => s.title);
