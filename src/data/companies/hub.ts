/*
 * Content and decision logic for /for-companies. All copy lives here as typed data; the page only composes it.
 * No rule facts (dates, article numbers, law names, counts) belong in this file: they come from the graph at run time,
 * and this page does not load the graph at all.
 */
import { BRAND_NAME,
  API_ANNUAL_RANGE, API_PILOT_PRICE_FROM, ASSESSMENT_PRICE_FROM, ASSESSMENT_TYPICAL_DURATION, CURRENCY, DATA_HOSTING_NOTE,
  FOUNDING_PRICE_NOTE, NDA_NOTE, PAYMENT_NOTE, RESPONSE_TIME_NOTE, TRUSTKIT_MONTHLY_PRICE, TRUSTKIT_PACK_PRICE, VAT_NOTE, fmtEur,
} from '../site';
import { SHOW_DRAFT_LABELS } from '../../lib/draftLabels';
import type { Availability, ComparisonContent, DeliverableItem, FaqItem, HeroContent, SituationItem, TocItem } from '../../components/companies/types';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const PAGE_TRAIL = [{ label: 'For companies' }];

export const TOC: TocItem[] = [
  { id: 'offers', label: 'The three offers' },
  { id: 'chooser', label: 'Which offer fits you' },
  { id: 'compare', label: 'Compare the offers' },
  { id: 'problem', label: 'The problem' },
  { id: 'journey', label: 'The path' },
  { id: 'how-we-work', label: 'How we work' },
  { id: 'how-we-know', label: 'How we know' },
  { id: 'common-to-all-offers', label: 'Common to all offers' },
  { id: 'faq', label: 'Questions' },
  { id: 'cta', label: 'Next step' },
];

export const HERO: HeroContent = {
  title: 'Three ways we help companies use AI with confidence',
  promise:
    `AI rules now overlap across countries, they keep changing, and your customers want proof that you follow them. ${BRAND_NAME} offers three ways to deal with that: an assessment of which rules apply to you, a toolkit that turns your evidence into answers for customers, and the rules data itself for your own product.`,
  subline: 'The assessment is available now. The AI Trust Kit and the Obligation Graph API are in early access, and we onboard people personally.',
  primary: { subject: 'Question about your offers', label: 'Ask us which offer fits', event: 'hub-hero' },
  secondary: { label: 'Find the offer that fits', to: '#chooser', event: 'hub-hero-chooser' },
};

export const PROBLEM_HEADING = 'Why companies come to us';
export const PROBLEM_LEAD =
  'Nobody can read every AI law in every country, and nobody should have to. Three pressures make the work hard, and each one has its own answer.';
export const PROBLEM: SituationItem[] = [
  {
    id: 'overlap',
    title: 'Many rules, many countries',
    icon: 'globe',
    body:
      'A product sold in several markets can fall under the AI law of the EU, laws of single states, and rules for specific uses such as hiring. They use different words for similar duties, so it is hard to see what you must do once and what you must do per market.\n\nThe [Cross-market Applicability Assessment](/services/assessment) answers that question for your systems.',
  },
  {
    id: 'change',
    title: 'Rules that keep changing',
    icon: 'refresh',
    body:
      'Dates move, texts are amended and new guidance appears. A plan that was right when you wrote it can be out of date a few months later, and nobody tells you.\n\nThe [Obligation Graph API](/api) records changes as dated events, and the [AI Trust Kit](/trust-kit) uses the same data to flag documents that are out of date.',
  },
  {
    id: 'proof',
    title: 'Customers asking for proof',
    icon: 'clipboard',
    body:
      'Enterprise buyers send long questionnaires about your AI before they sign. The answers sit in many documents, the same questions come back from every buyer, and each questionnaire takes real time.\n\nThe [AI Trust Kit](/trust-kit) drafts the answers from your own evidence and leaves approval to you.',
  },
];

/* ---------- The path ---------- */
export const JOURNEY_LEAD =
  'The path has four stages. You can enter at any of them, and you can stop after the first. The diagram shows how the offers line up with the stages; the paragraphs below say what happens in each.';
export const JOURNEY_HREFS = { learn: '/classify', assess: '/services/assessment', prove: '/trust-kit' } as const;
export const JOURNEY_CAPTION =
  'Four stages from learning the rules to staying current. The Obligation Graph API sits underneath as the data layer that the stages share.';
export const JOURNEY_STAGES: DeliverableItem[] = [
  {
    id: 'learn',
    title: 'Learn: free, on this site',
    icon: 'book',
    body:
      'Start with the [classifier](/classify) to see how your AI system is categorised, and read the [rules](/rules) and the [crosswalk](/crosswalk) to see how duties line up across laws. If you keep an [AI register](/register), you can export it later and bring it to the Trust Kit. All of this is free and needs no account.',
  },
  {
    id: 'assess',
    title: 'Assess: which rules apply to you',
    icon: 'search',
    body:
      'You describe each AI system, the markets and your role. We run that through the Obligation Graph, a person checks the inputs and the wording, and you receive a report with the duties per system and market, a comply once control plan and gaps to close. It is a service we deliver ourselves and it is [available now](/services/assessment).',
  },
  {
    id: 'prove',
    title: 'Prove: answer customers from your evidence',
    icon: 'shield',
    body:
      'You collect evidence once, tag it to controls, and the [AI Trust Kit](/trust-kit) drafts answers to customer questionnaires that cite only that evidence. You approve every answer before it leaves, and you can publish a self-assessed trust page. The Trust Kit is in early access. The Readiness Pack is the one-off package: workspace set-up, classification, the evidence library, gaps to close, questionnaire answers, documents and a first trust page.',
  },
  {
    id: 'stay',
    title: 'Stay current: hear when a rule moves',
    icon: 'calendar',
    body:
      'When the graph is updated, the Trust Kit shows what changed for each of your products and marks documents that need a second look. The [changes page](/changes) shows the same events for everyone. Keep Current, the monthly plan, covers this stage: alerts when rules change, re-checks, and a trust page kept current. Email alerts are planned during early access.',
  },
];

/* ---------- Chooser ---------- */
export type OfferId = 'assessment' | 'trust-kit' | 'api';
export type Need = 'rules' | 'prove' | 'data';
export type YesNo = 'yes' | 'no';
export interface Answers { need: Need; sellsB2B: YesNo; multi: YesNo }
export interface Suggestion { offer: OfferId; reason: string }
export interface Recommendation { offer: OfferId; reason: string; secondary: Suggestion | null }

export interface OfferInfo {
  id: OfferId;
  name: string;
  to: string;
  availability: Availability;
  /** Short availability sentence shown next to the badge. */
  availabilityNote: string;
  /** Link label, a verb phrase. */
  linkLabel: string;
  /** Event for the chooser link, without the cta- prefix. */
  event: string;
}

export const OFFERS: Record<OfferId, OfferInfo> = {
  assessment: {
    id: 'assessment',
    name: 'Cross-market Applicability Assessment',
    to: '/services/assessment',
    availability: 'now',
    availabilityNote: 'We deliver it ourselves.',
    linkLabel: 'See how the assessment works',
    event: 'hub-chooser-assessment',
  },
  'trust-kit': {
    id: 'trust-kit',
    name: 'AI Trust Kit',
    to: '/trust-kit',
    availability: 'early',
    availabilityNote: 'We onboard design partners personally.',
    linkLabel: 'See how the Trust Kit works',
    event: 'hub-chooser-trust-kit',
  },
  api: {
    id: 'api',
    name: 'Obligation Graph API',
    to: '/api',
    availability: 'early',
    availabilityNote: 'We agree access and final endpoints with you.',
    linkLabel: 'See what the API offers',
    event: 'hub-chooser-api',
  },
};

export interface QuestionOption<T extends string> { v: T; l: string; d?: string }
export interface Question<K extends keyof Answers> { id: K; legend: string; hint: string; options: QuestionOption<Answers[K]>[] }

export const Q_NEED: Question<'need'> = {
  id: 'need',
  legend: 'What do you mainly need?',
  hint: 'Pick the one that matters most right now.',
  options: [
    { v: 'rules', l: 'To know which rules apply to us', d: 'per AI system and per market' },
    { v: 'prove', l: 'To prove compliance to customers', d: 'questionnaires, policies, a trust page' },
    { v: 'data', l: 'To put rules data into our own product', d: 'software, advice or research that needs structured data' },
  ],
};
export const Q_B2B: Question<'sellsB2B'> = {
  id: 'sellsB2B',
  legend: 'Do you sell AI to other businesses?',
  hint: 'Selling to businesses is when questionnaires and security reviews tend to start.',
  options: [
    { v: 'yes', l: 'Yes', d: 'businesses use or resell our AI' },
    { v: 'no', l: 'No', d: 'we use AI ourselves or sell to consumers' },
  ],
};
export const Q_MULTI: Question<'multi'> = {
  id: 'multi',
  legend: 'Do you operate in more than one country?',
  hint: 'Count countries where you sell, where your users are, or where you have an office.',
  options: [
    { v: 'yes', l: 'Yes', d: 'two or more countries' },
    { v: 'no', l: 'No', d: 'one country only' },
  ],
};

export const CHOOSER = {
  heading: 'Which offer fits you?',
  lead:
    'Answer three questions to see which offer we would look at first. Nothing is stored and nothing is sent: the answers stay in this page. The result is a starting point, not a verdict, and you can change any answer.',
  formLabel: 'Offer chooser',
  placeholder: 'Answer all three questions and our suggestion appears here.',
  resultHeading: 'Our suggestion',
  secondaryHeading: 'Also worth a look',
  answered: (n: number) => `${n} of 3 questions answered`,
  quiet: 'Your suggestion appears here once you answer all three questions.',
};

const NEED_CLAUSE: Record<Need, string> = {
  rules: 'You mainly need to know which rules apply to you.',
  prove: 'You mainly need to prove compliance to your customers.',
  data: 'You want to put rules data into your own product.',
};
const B2B_CLAUSE: Record<YesNo, string> = {
  yes: 'You sell AI to other businesses',
  no: 'You do not sell AI to other businesses',
};
const MULTI_CLAUSE: Record<YesNo, string> = {
  yes: 'you operate in more than one country.',
  no: 'you operate in one country.',
};

const CONCLUSION: Record<Need, Record<YesNo, Record<YesNo, string>>> = {
  rules: {
    yes: {
      yes: 'The assessment compares the rules of your countries in one report and gives you one control plan that covers them together.',
      no: 'The assessment fits: one country keeps the scope short, and you can ask us to extend it to more markets later.',
    },
    no: {
      yes: 'The assessment shows what each of your countries asks of you and where one control covers several duties.',
      no: 'The assessment fits: it names the duties for your country, with dates and sources, and the gaps to close.',
    },
  },
  prove: {
    yes: {
      yes: 'The Trust Kit classifies each of your products across markets and drafts answers from your own evidence, so one evidence library serves every buyer.',
      no: 'The Trust Kit builds one evidence library for your market and drafts answers to each buyer questionnaire from it.',
    },
    no: {
      yes: 'The Trust Kit is built for companies that answer business customers, so with no such customers the first useful step is to know which rules apply in each of your countries.',
      no: 'The Trust Kit is built for companies that answer business customers, so with no such customers the first useful step is to know which rules apply to you.',
    },
  },
  data: {
    yes: {
      yes: 'The API returns obligations, controls, dates and change events for several markets in one structure, with one applicability call per profile.',
      no: 'The API returns the same structured data for one market or several.',
    },
    no: {
      yes: 'The API is meant for builders of software and advice, and it covers several markets in one structure, with one applicability call per profile.',
      no: 'The API is meant for builders of software and advice, and it returns the same structured data for one market or several.',
    },
  },
};

const SECONDARY: Record<Need, Record<YesNo, Record<YesNo, Suggestion | null>>> = {
  rules: {
    yes: {
      yes: { offer: 'trust-kit', reason: 'Business customers tend to send questionnaires. The AI Trust Kit runs on the same Obligation Graph and can turn your evidence into answers. It is in early access.' },
      no: { offer: 'trust-kit', reason: 'Business customers tend to send questionnaires. The AI Trust Kit runs on the same Obligation Graph and can turn your evidence into answers. It is in early access.' },
    },
    no: { yes: null, no: null },
  },
  prove: {
    yes: {
      yes: { offer: 'assessment', reason: 'If you want a person to check which rules apply in each country before you build evidence, start with the assessment.' },
      no: { offer: 'assessment', reason: 'If you are unsure whether you are a provider or a deployer, the assessment settles that before you build evidence.' },
    },
    no: {
      yes: { offer: 'trust-kit', reason: 'If customers or partners start sending questionnaires, the AI Trust Kit is the next step. It is in early access.' },
      no: { offer: 'trust-kit', reason: 'If customers or partners start sending questionnaires, the AI Trust Kit is the next step. It is in early access.' },
    },
  },
  data: {
    yes: {
      yes: { offer: 'assessment', reason: 'If you also need to know your own duties, the assessment answers that for your systems without any integration work.' },
      no: { offer: 'assessment', reason: 'If you also need to know your own duties, the assessment answers that for your systems without any integration work.' },
    },
    no: {
      yes: { offer: 'assessment', reason: 'If what you really need is your own duties, not data for a product, the assessment is the shorter route.' },
      no: { offer: 'assessment', reason: 'If what you really need is your own duties, not data for a product, the assessment is the shorter route.' },
    },
  },
};

const PRIMARY_OFFER: Record<Need, Record<YesNo, OfferId>> = {
  rules: { yes: 'assessment', no: 'assessment' },
  prove: { yes: 'trust-kit', no: 'assessment' },
  data: { yes: 'api', no: 'api' },
};

/** True when all three questions have an answer. */
export function isComplete(a: Partial<Answers>): a is Answers {
  return !!a.need && !!a.sellsB2B && !!a.multi;
}

/** The whole decision. Pure: the same answers always give the same result, and every answer shows in the reason. */
export function decide(a: Answers): Recommendation {
  const reason = `${NEED_CLAUSE[a.need]} ${B2B_CLAUSE[a.sellsB2B]}, and ${MULTI_CLAUSE[a.multi]} ${CONCLUSION[a.need][a.sellsB2B][a.multi]}`;
  return { offer: PRIMARY_OFFER[a.need][a.sellsB2B], reason, secondary: SECONDARY[a.need][a.sellsB2B][a.multi] };
}

export const NEEDS: Need[] = ['rules', 'prove', 'data'];
export const YES_NO: YesNo[] = ['yes', 'no'];
/** Every combination of answers, for tests. */
export const ALL_ANSWERS: Answers[] = NEEDS.flatMap((need) => YES_NO.flatMap((sellsB2B) => YES_NO.map((multi) => ({ need, sellsB2B, multi }))));

/* ---------- Comparison ---------- */
export const COMPARE_LEAD =
  'The three offers are separate, and none needs another. This table puts them side by side. Prices are founding prices and the fuller picture is on the [pricing page](/pricing).';
export const COMPARISON: ComparisonContent = {
  caption: 'The three offers compared',
  cornerLabel: 'Compare',
  columns: ['Cross-market Applicability Assessment', 'AI Trust Kit', 'Obligation Graph API'],
  rows: [
    {
      id: 'who',
      label: 'Who it is for',
      cells: [
        'Companies that build, sell or use AI systems and need to know which rules apply, in which market, and in which role.',
        'AI vendors that sell to businesses and answer customer questionnaires, security reviews and requests for documentation.',
        'Compliance software vendors, consultancies and law firms that need structured rules data in their own tools.',
      ],
    },
    {
      id: 'get',
      label: 'What you get',
      cells: [
        'A written report with a part per AI system: applicable duties with dates and sources, a comply once control plan, gaps to close, a roadmap and a walkthrough call.',
        'A workspace with classification, an evidence library, a code scan that produces an AI-BOM, drafted questionnaire answers, documents and a self-assessed trust page.',
        'Obligations, controls, evidence types, dates, crosswalks and change events as versioned data, with an applicability endpoint and change feeds.',
      ],
    },
    {
      id: 'delivered',
      label: 'How it is delivered',
      cells: [
        'As a service. You fill in a structured questionnaire, we analyse it with a human check, and we walk you through the result.',
        'As a web application. During early access we onboard you personally; there is no self-serve sign-up yet.',
        'As a REST interface with JSON, an OpenAPI description and a key as bearer token. Final endpoints are confirmed during onboarding.',
      ],
    },
    {
      id: 'time',
      label: 'How long it takes',
      cells: [
        cap(ASSESSMENT_TYPICAL_DURATION) + '.',
        'Depends on how much evidence you already hold. We agree a plan with you during onboarding.',
        'Scope of access and a pilot are agreed during onboarding.',
      ],
    },
    {
      id: 'availability',
      label: 'Availability',
      cells: [
        '**Available now.**',
        '**Early access.** Design partners and pilot partners are onboarded personally.',
        '**Early access.** Design partners and pilot partners are onboarded personally.',
      ],
    },
    {
      id: 'price',
      label: 'Price from',
      cells: [
        `${fmtEur(ASSESSMENT_PRICE_FROM)} per system. The final price depends on the number of systems, markets and entities, and on urgency.`,
        `Readiness Pack from ${fmtEur(TRUSTKIT_PACK_PRICE)}, one-off. Keep Current ${fmtEur(TRUSTKIT_MONTHLY_PRICE)} per month.`,
        `On request. Pilots from ${fmtEur(API_PILOT_PRICE_FROM)}; annual licences in the range ${CURRENCY}${API_ANNUAL_RANGE}.`,
      ],
    },
  ],
};
export const COMPARE_NOTE = `${FOUNDING_PRICE_NOTE}. ${cap(VAT_NOTE)}. Payment: ${PAYMENT_NOTE}.`;

/* ---------- The three offers as columns (O-02) and the shared price line (O-05) ---------- */
export const OFFERS_HEADING = 'The three offers';
export const APPLIES_TO_ALL_LABEL = 'Applies to every price';
/** The full sentences, each as it stands in the comparison note. */
export const APPLIES_TO_ALL = COMPARE_NOTE;

export interface OfferColumn {
  id: OfferId;
  /** Who it is for: the same sentence as the first row of the comparison table. */
  forWhom: string;
  /** The "from" figure with its unit, and an optional line under it. */
  price: { value: string; unit?: string; note?: string };
  /** Three inclusions, short forms of the "What you get" row of the table. */
  includes: [string, string, string];
}

/** The start of each "Who it is for" sentence in the table, up to its first clause. The full sentence stays in the table. */
const whoRow = COMPARISON.rows.find((r) => r.id === 'who')!.cells.map((c) => c.split(/ (?:and need|that need|and answer)/)[0]);

export const OFFER_COLUMNS: OfferColumn[] = [
  {
    id: 'assessment',
    forWhom: whoRow[0],
    price: {
      value: `From ${fmtEur(ASSESSMENT_PRICE_FROM)}`,
      unit: 'per system',
      note: 'The final price depends on the number of systems, markets and entities, and on urgency.',
    },
    includes: [
      'A written report with a part per AI system',
      'A comply once control plan and gaps to close',
      'A roadmap and a walkthrough call',
    ],
  },
  {
    id: 'trust-kit',
    forWhom: whoRow[1],
    price: {
      value: `From ${fmtEur(TRUSTKIT_PACK_PRICE)}`,
      unit: 'one-off, Readiness Pack',
      note: `Keep Current ${fmtEur(TRUSTKIT_MONTHLY_PRICE)} per month.`,
    },
    includes: [
      'A workspace with classification and an evidence library',
      'A code scan that produces an AI-BOM',
      'Drafted questionnaire answers, documents and a self-assessed trust page',
    ],
  },
  {
    id: 'api',
    forWhom: whoRow[2],
    price: {
      value: 'On request',
      note: `Pilots from ${fmtEur(API_PILOT_PRICE_FROM)}; annual licences in the range ${CURRENCY}${API_ANNUAL_RANGE}.`,
    },
    includes: [
      'Obligations, controls, dates and change events as versioned data',
      'An applicability endpoint',
      'Change feeds',
    ],
  },
];

/** The price as one line, for the chooser result: figure, unit and the line under it. */
export function offerPrice(id: OfferId): { value: string; unit?: string; note?: string } {
  return OFFER_COLUMNS.find((c) => c.id === id)!.price;
}

/* ---------- Common to all offers (O-04): links to existing FAQ answers only ---------- */
export const COMMON_HEADING = 'Common to all offers';
export const COMMON_LEAD = 'Each link goes to the full answer in the questions below.';
/** Ids of existing FAQ items. No answer is moved, merged or removed. */
export const COMMON_FAQ_IDS = ['legal-advice', 'accuracy', 'confidentiality', 'prices', 'proof-claims'] as const;

/* ---------- How we work ---------- */
export const HOW_LEAD =
  'Three habits sit behind every offer: we start from official texts, we label how far each item has been checked, and we keep information separate from legal advice.';
export const HOW_ITEMS: DeliverableItem[] = [
  {
    id: 'sources',
    title: 'We start from the official texts',
    icon: 'book',
    body:
      'Each duty in the Obligation Graph points to the provision it comes from and to the official source. We read the law, regulation, standard or guidance, and write the duty in plain words next to the reference, so you can check our reading against the original.\n\nWhere a text is a standard or a framework rather than binding law, the graph says so, because the weight of a duty depends on it.',
  },
  {
    id: 'review',
    title: 'We label how far each item is checked',
    icon: 'check',
    body:
      'Every item carries a review status. Three levels exist:\n\n- **Draft**: written with help from software and not yet checked by a person.' + (SHOW_DRAFT_LABELS ? ' You see it as "Draft – not yet reviewed".' : '') + '\n- **Human reviewed**: a person has checked the item against its source.\n- **Expert verified**: an expert has confirmed it as a further step.\n\n' + (SHOW_DRAFT_LABELS ? 'The badge you see on a page is the current status of that item, so a draft is never presented as checked. ' : '') + 'In the assessment, a person also checks your inputs, the matches and the wording before you receive the report.',
  },
  {
    id: 'not-advice',
    title: 'What "not legal advice" means here',
    icon: 'info',
    body:
      'Our outputs are structured information that helps you prepare decisions. They tell you which duties appear to apply, from which source, and which controls and evidence would answer them. They do not say what a court or regulator would decide in your case, and no lawyer reviews them as part of the offers.\n\nWhen the answer carries legal risk, such as your role as provider or deployer, a borderline use case or a contract term, take the report to a qualified lawyer. A structured report gives that lawyer something specific to check.',
  },
  {
    id: 'confidential',
    title: 'How we handle what you tell us',
    icon: 'lock',
    body:
      `What you share is used for the service you asked for, and its handling is agreed in writing. ${cap(NDA_NOTE)}. ${cap(DATA_HOSTING_NOTE)}.\n\nThe free tools on this site run in your browser and send nothing about your answers. Examples on our pages use fictional companies and are labelled as such.`,
  },
];

/* ---------- FAQ ---------- */
export const FAQ_LEAD =
  'These are the general questions. Each offer page has its own questions about its process, outputs and limits.';
export const FAQ: FaqItem[] = [
  {
    id: 'who-we-are',
    category: 'About us',
    q: 'Who is behind these offers?',
    a: `${BRAND_NAME} runs this site, AI Risk Explorer, and maintains the Obligation Graph behind it. We deliver the assessment ourselves and onboard early-access partners personally, so you deal with the people who do the work. This site shows no customer names or logos, and every example on it is a labelled fictional company.`,
  },
  {
    id: 'free-site',
    category: 'About us',
    q: 'Is this site free, and does it depend on the offers?',
    a: 'The site is free and stays free: the classifier, rule guides, crosswalk and change tracker need no account. The offers are separate services for companies that want a person to do the work, a tool for customer proof, or the data behind the site. Using the free parts never obliges you to buy anything.',
  },
  {
    id: 'which-first',
    category: 'Choosing',
    q: 'What should I do first?',
    a: 'Add your first AI system to the [register](/register). It asks the classification questions and shows what to do, using the same [classifier](/classify) to give its category and the frameworks it touches. Then use the chooser above. If you do not know which rules apply, start with the [assessment](/services/assessment). If customers are already sending questionnaires, look at the [AI Trust Kit](/trust-kit).',
  },
  {
    id: 'combine',
    category: 'Choosing',
    q: 'Can I combine the offers?',
    a: 'Yes. A common order is the assessment first, to learn which duties apply, and then the Trust Kit to turn your evidence into customer answers. The offers use the same Obligation Graph, so they rest on the same data. None of them requires another, and you can stop after any one.',
  },
  {
    id: 'which-api',
    category: 'Choosing',
    q: 'Is the API for me if I only want to know my own duties?',
    a: 'Probably not. The API returns structured data for people who build software or advice on top of it, and it needs integration work. If you want your own duties explained for your own systems, the [assessment](/services/assessment) is the shorter route and includes a person checking the result.',
  },
  {
    id: 'availability',
    category: 'Choosing',
    q: 'What is available today and what is not?',
    a: 'The assessment is available now. The AI Trust Kit and the Obligation Graph API are working versions in early access: they are not open to the public, there is no self-serve sign-up, and we onboard design partners and pilot partners personally. Every table and page says which state an offer is in.',
  },
  {
    id: 'legal-advice',
    category: 'Rules and review',
    q: 'Is this legal advice?',
    a: 'No. Everything here is general information and structured output to help you prepare decisions. We do not give legal opinions, and no lawyer reviews the offers as part of them. Where a decision carries legal risk, ask a qualified lawyer, and bring our report to make that conversation more focused.',
  },
  {
    id: 'stay-current',
    category: 'Rules and review',
    q: 'How do you stay current?',
    a: 'The Obligation Graph is versioned. When a rule changes, the change is recorded as a dated event in a new, immutable version, and you can see the differences between versions. The [changes page](/changes) shows these events. We cannot promise that every change is captured the day it happens, which is why items carry a review status and a link to the official source.',
  },
  {
    id: 'accuracy',
    category: 'Rules and review',
    q: 'How accurate is the data?',
    a: 'Items begin as drafts and move up through human review and expert verification. The badge on each item shows where it stands, and each duty links to its official source so you can check it. Treat drafts as a well-organised starting point to verify, not as settled fact.',
  },
  {
    id: 'confidentiality',
    category: 'Data and confidentiality',
    q: 'How do you handle confidential information?',
    a: `What you share is used for the service you asked for, and its handling is agreed in writing. ${cap(NDA_NOTE)}. ${cap(DATA_HOSTING_NOTE)}. The free tools on this site run in your browser and do not send your answers anywhere.`,
  },
  {
    id: 'ai-provider',
    category: 'Data and confidentiality',
    q: 'Does the Trust Kit send my documents to an AI provider?',
    a: 'When live drafting is on, the Trust Kit uses a language model from an external AI provider, and the evidence excerpts needed for an answer are sent to it. The product has no function that trains a model on your content. The provider, region and retention are set out in the written data handling agreement during early access, and the provider\'s own use of excerpts is settled there too.',
  },
  {
    id: 'prices',
    category: 'Working together',
    q: 'What do the offers cost, and what changes the price?',
    a: `The assessment starts at ${fmtEur(ASSESSMENT_PRICE_FROM)} per system, and the Trust Kit Readiness Pack at ${fmtEur(TRUSTKIT_PACK_PRICE)}. The API is priced per licence. ${FOUNDING_PRICE_NOTE}, and ${VAT_NOTE}. See the [pricing page](/pricing) for what moves each price.`,
  },
  {
    id: 'reply-time',
    category: 'Working together',
    q: 'How do I start, and how fast do you reply?',
    a: `Use the contact link at the end of the page of the offer you prefer, once it is shown, and say which offer you are asking about. On replies: ${RESPONSE_TIME_NOTE}. If you are unsure which offer fits, ask us and we will say which one we would start with.`,
  },
  {
    id: 'proof-claims',
    category: 'Working together',
    q: 'Can I tell customers that I am certified or compliant after using an offer?',
    a: 'No. None of the offers is a certification, and none gives you a legal opinion. The Trust Kit trust page carries the banner "Self-assessed. Not a certification or legal opinion." and you should keep to that wording. The offers help you gather and organise facts so that what you tell customers is accurate and documented.',
  },
];
