/**
 * All copy for the /api page ("Obligation Graph API").
 * Rule facts (dates, article numbers, counts of laws or obligations) never appear here: the page reads
 * them from the graph adapter at run time. Prices and operational statements come from site.ts.
 */
import { BRAND_NAME,
  API_ANNUAL_RANGE,
  API_PILOT_PRICE_FROM,
  CURRENCY,
  DATA_HOSTING_NOTE,
  FOUNDING_PRICE_NOTE,
  NDA_NOTE,
  RESPONSE_TIME_NOTE,
  VAT_NOTE,
  fmtEur,
} from '../site';
import { SHOW_DRAFT_LABELS } from '../../lib/draftLabels';
import type { CtaSpec, DeliverableItem, FaqItem, LinkSpec, ProcessStep, SituationItem, StoryContent, TocItem } from '../../components/companies/types';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const API_SUBJECT = 'Obligation Graph API access';

export const TOC: TocItem[] = [
  { id: 'who', label: 'Who it is for' },
  { id: 'calls', label: 'Example calls' },
  { id: 'data', label: 'What the data is' },
  { id: 'updates', label: 'Versions and updates' },
  { id: 'coverage', label: 'Coverage' },
  { id: 'formats', label: 'Formats' },
  { id: 'access', label: 'Getting access' },
  { id: 'story', label: 'Example story' },
  { id: 'how-we-know', label: 'How we know' },
  { id: 'faq', label: 'FAQ' },
];

export const TRAIL = [{ label: 'For companies', to: '/for-companies' }, { label: 'Obligation Graph API' }];

const capHero = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const HERO = {
  title: 'Obligation Graph API',
  promise: 'The AI rules this site maps, as structured data your own software can read: duties, dates, controls, evidence types, and a record of every change.',
  subline: `By ${BRAND_NAME}. An API (application programming interface) is a set of web addresses that your software calls to fetch data. Each address is an endpoint. This API is in early access: we onboard each pilot partner personally, and there is no self-serve sign-up.`,
  availability: 'early' as const,
  primary: { subject: API_SUBJECT, label: 'Ask about API access', event: 'api-hero' } satisfies CtaSpec,
  secondary: { label: 'See example calls', to: '#calls' } satisfies LinkSpec,
  facts: [
    { label: 'Status', value: 'Early access' },
    { label: 'Price', value: 'On request', note: `Pilot from ${fmtEur(API_PILOT_PRICE_FROM)}; annual licence expected in the range ${CURRENCY}${API_ANNUAL_RANGE}` },
    { label: 'Access', value: 'Agreed one customer at a time', note: 'No self-serve key' },
    { label: 'What you get', value: 'The rule data as structured JSON over REST' },
  ],
  factsNote: `${FOUNDING_PRICE_NOTE}. ${capHero(VAT_NOTE)}.`,
};

export const WHO = {
  id: 'who',
  title: 'Who it is for',
  lead: 'The API suits teams that build or advise on compliance and would rather read the rules as data than keep their own copy. It is not a tool for looking up one answer by hand: the [register](/register) and [classifier](/classify) on this site do that.',
};

export const SOUNDS: SituationItem[] = [
  { id: 'vendors', icon: 'box', title: 'Compliance software vendors', body: 'Your product tracks duties for clients, but rule research is slow and expensive to staff. You want obligations, dates and change events as inputs, with a source link on every item.' },
  { id: 'grc', icon: 'layers', title: 'GRC and risk platforms', body: 'Your platform already has controls and evidence. You want to map them to AI duties and keep the mapping current, in a format such as OSCAL that your tooling understands.' },
  { id: 'consultancies', icon: 'building', title: 'Consultancies', body: 'You run assessments for several clients and rebuild the same spreadsheet each time. You want one versioned source, so two reports on the same day agree.' },
  { id: 'law-firms', icon: 'book', title: 'Law firms', body: 'You want a structured first pass over scope and dates before a lawyer reads the sources. The graph points to the source of each item. It does not replace reading it.' },
  { id: 'platform', icon: 'route', title: 'Internal platform teams', body: 'Your company has many AI products and one governance team. You want release checks and dashboards that ask the same question every time and get the same, dated answer.' },
];

export const TERMS = {
  id: 'terms',
  title: 'Terms used on this page',
  lead: 'The page uses a few technical words. Each is explained here once.',
  items: [
    { id: 'api', term: 'API', def: 'A set of web addresses your software can call to fetch data, instead of a person using a web page.' },
    { id: 'endpoint', term: 'Endpoint', def: 'One of those addresses, for one kind of question, such as "list the obligations of one law".' },
    { id: 'json', term: 'JSON', def: 'A plain-text format for structured data: named fields with values, nested in curly brackets. Almost every programming language reads it.' },
    { id: 'csv', term: 'CSV', def: 'A table as plain text, one row per line, columns separated by commas. It opens in any spreadsheet.' },
    { id: 'oscal', term: 'OSCAL', def: 'An open, machine-readable format for control catalogues, published by NIST. Tools that manage controls can import it.' },
    { id: 'bearer', term: 'Bearer key', def: 'A secret text string you send with each request to show who you are. Whoever holds it can use your access, so keep it out of public code.' },
    { id: 'feed', term: 'Change feed', def: 'A list of change events, newest first, that your system reads on a schedule. You ask for it; it does not call you.' },
    { id: 'licence', term: 'Licence', def: 'The written agreement that sets what you may do with the data, for how long, and at what rate limits.' },
  ],
};

export const DATA = {
  id: 'data',
  title: 'What the data is',
  lead: 'The graph links laws to duties, duties to controls, and controls to the proof that shows they work. Every response is JSON and every record has an id. Each entity below is one kind of record.',
  entitiesTitle: 'Each entity in words',
  entities: [
    { id: 'instrument', title: 'Instrument', body: 'A law, regulation or standard. It has a name, a jurisdiction, whether it is binding or voluntary, and a link to the official text.' },
    { id: 'obligation', title: 'Obligation', body: 'One duty inside an instrument. It names the provisions it comes from, the roles it applies to (such as provider or deployer), the rule that decides whether it applies, the dates, the source and its review status.' },
    { id: 'control', title: 'Control', body: 'Something an organisation does, such as keeping a risk management process. One control can meet duties from several laws. That is the basis of the "comply once" control plan.' },
    { id: 'evidence', title: 'Evidence type', body: 'The kind of proof that shows a control works, for example a policy document, a test report or a log extract.' },
    { id: 'mapping', title: 'Control mapping', body: 'The link between a duty and a control. It is marked full when the control meets the duty, and partial when it meets part of it.' },
    { id: 'crosswalk', title: 'Crosswalk', body: 'A link between two duties in different laws that ask for much the same thing. The [crosswalk page](/crosswalk) shows the human-readable version.' },
    { id: 'change', title: 'Change event', body: 'A dated record that a law was adopted, delayed, amended or replaced. It lists which obligations it touches and, where relevant, the date the change takes effect.' },
    { id: 'version', title: 'Version', body: 'A numbered snapshot of the whole graph. Versions are numbered by calendar and never edited after release, so a result can always be traced to the data that produced it.' },
  ] as DeliverableItem[],
  reviewTitle: 'Review status',
  reviewLead: 'Each instrument, obligation and change event carries a review status. It tells you how far to trust the item without opening the source.',
  review: [
    { id: 'machine_draft', title: 'Machine draft', body: 'Written with AI help and not yet checked by a person. Everything in the current snapshot is at this level' + (SHOW_DRAFT_LABELS ? ', and the site shows it as "Draft – not yet reviewed"' : '') + '. Treat each item as a pointer to the source, not as the answer.' },
    { id: 'human_reviewed', title: 'Human reviewed', body: 'A person has compared the item with its source and corrected it where needed. The coverage table shows how many items have this status.' },
    { id: 'expert_verified', title: 'Expert verified', body: 'A subject expert, such as a lawyer, has signed off the item. The coverage table shows how many items have this status.' },
  ] as DeliverableItem[],
  versionsTitle: 'Versions, change events and time travel',
  versionsBody: 'Every release is a version. Between versions, change events record what moved and why. Because versions are immutable, you can ask the graph what the rules said on a given date (an "as of" query) and get the same answer next month. Developers call this time travel; for a compliance team it means a report can be reproduced.\n\nA diff compares two versions and lists what differs between them. The snapshot on this site holds one version, so the example calls below show a change event instead of an invented before-and-after.',
};

export const STORY: StoryContent = {
  id: 'api-story',
  title: 'A compliance vendor adds AI-law dates without a research team',
  company: 'Meridian Controls',
  tagline: 'A fictional compliance-software vendor with about thirty clients.',
  facts: [
    { label: 'Product', value: 'Compliance calendar for mid-sized companies' },
    { label: 'Problem', value: 'Clients ask which AI-law deadlines apply to them' },
    { label: 'Team', value: 'Six engineers, no legal researchers' },
  ],
  chapters: [
    { id: 'pressure', label: 'The pressure', body: 'Clients keep asking Meridian Controls the same question: which AI-law dates apply to us? The product team could hire a researcher, but the rules differ per market and move often. One person could not keep every client current.' },
    { id: 'pilot', label: 'The pilot', body: 'Meridian Controls asks for API access and starts with a pilot key and sample data. Its engineers read the list of obligations for one law and the change feed, and check that every item has a source link and a review status.' },
    { id: 'build', label: 'What they build', body: 'Each client already describes its AI products in Meridian Controls. The product sends that description to the applicability call and shows the returned duties as calendar entries, each with its date, its reason and a link to the official source. Draft items carry a visible "not yet reviewed" label.' },
    { id: 'keep', label: 'How it stays current', body: 'A nightly job reads the change feed. When an event touches a duty a client has on its calendar, the client sees "What changed" with the summary and dates of the event. Meridian Controls does not rewrite any rule text.' },
    { id: 'limit', label: 'What stays with the clients', body: 'Meridian Controls tells clients the calendar is information to prepare decisions. Whether a duty applies to a specific product is a question for the client\'s own lawyer, and the calendar says so. The vendor does not promise accuracy the data cannot back.' },
  ],
};

export const CALLS = {
  id: 'calls',
  title: 'Example calls',
  lead: 'Four example calls, with shortened responses. They are built from the current graph snapshot, so the ids and dates are real, but a running service did not return them. The caller is the fictional company Brightpath Talent AI.',
  disclaimerNote: 'Early-access API: paths and fields may change before they settle.',
  tabListLabel: 'Example API calls',
  requestLabel: 'Request',
  responseLabel: 'Response',
  readTitle: 'What this response tells you',
  noteTitle: 'How to read this',
  placeholderTitle: 'The four calls',
  placeholderBody: 'Responses are built from the graph snapshot, so they appear once it is synced. The calls are:',
  headers: ['Authorization: Bearer YOUR_API_KEY', 'Accept: application/json'],
  bodyHeader: 'Content-Type: application/json',
  items: [
    {
      id: 'list',
      tab: 'List obligations',
      title: 'List the duties of one law for one role',
      question: 'Which duties does this law place on providers?',
      general: 'The list call returns obligations one page at a time. You can filter by law, market, role, tag, text and review status, and page with a cursor. The response says how many items match in total, so you know how much is left.',
      tells: [
        'Every item has an id you can store and call again.',
        'The role list shows who the duty falls on. "any" means every role.',
        'The effective date is when the duty starts. An end date, where present, is when it stops.',
        'The source link goes to the official text. The review status tells you how far to trust the summary.',
      ],
    },
    {
      id: 'applicability',
      tab: 'Check applicability',
      title: 'Send a profile, get the duties that apply',
      question: 'Which duties apply to this AI system in these markets?',
      general: 'The applicability call takes a description of a system (a profile) and returns the duties that apply, each with a status, its dates, the reason it matched and, in the full response, a trace and the comply once control plan. The "as of" date in the request is the time-travel parameter: change it and you get the answer for another day.',
      tells: [
        'Each duty is either in effect or upcoming on the date you asked about.',
        'Every duty comes with its reasons: the market and the role that matched. If a duty is missing, the profile did not match, and you can see why.',
        'The summary counts all applicable duties, even though the example shows only a few.',
        'The profile is a structured description of one system, Brightpath Screen, a product of Brightpath Talent AI. It is not a legal assessment.',
      ],
    },
    {
      id: 'change',
      tab: 'A date shift',
      title: 'Read a change event that moved a date',
      question: 'What changed, when, and what does it touch?',
      general: 'A diff call compares two graph versions and lists what is different between them, with the old and the new value side by side. The snapshot on this site holds one version, so there is no earlier value to show, and none is invented. Here the change event that moved a date is shown instead, because that event is the record a diff would be built from.',
      tells: [
        'The event has a publication date and, separately, the date the change takes effect.',
        'The affects list, shortened here to three, names the obligations whose dates or wording the change touches.',
        'The source link goes to the official notice that caused the change.',
        'With two versions, a diff would show the previous date next to the new one. Today the graph holds one, so only the event is shown.',
      ],
    },
    {
      id: 'feed',
      tab: 'Change feed',
      title: 'Read the newest change events',
      question: 'What has changed lately?',
      general: 'The change feed lists change events, newest first. It comes as JSON and as RSS, the format feed readers use. You poll it on a schedule you choose and compare it with what you last saw.',
      tells: [
        'Events are sorted newest first, so you can stop reading at the last event you have already seen.',
        'Each event names its law, its kind (adopted, delayed, amended and so on) and its source.',
        'The review status applies to the event record, not to the underlying law.',
      ],
    },
  ],
};

export const UPDATES = {
  id: 'updates',
  title: 'Versions and how updates reach you',
  lead: 'A new version is published when the data changes. The path from an official source to your system has six stages. The review stage is where a machine draft can become human reviewed.',
  flowLabel: 'How an update reaches your system',
  flow: [
    { id: 'source', title: 'Official source', body: 'A law is adopted, delayed, amended or replaced, or a regulator publishes guidance.' },
    { id: 'research', title: 'Research', body: 'We read the source, find the obligations and dates it touches, and draft the change with AI help.' },
    { id: 'review', title: 'Review', body: 'A person compares the draft with the source. Items stay marked as drafts until that has happened.' },
    { id: 'version', title: 'New version', body: 'The updated graph is published as a new calendar-numbered version. Earlier versions stay unchanged.' },
    { id: 'event', title: 'Change event', body: 'A dated change event records what moved and which obligations it touches. It appears in the change feed.' },
    { id: 'you', title: 'Your system', body: 'Your job reads the feed, finds events that touch duties you track, and updates your own screens or alerts.' },
  ],
  cadence: 'We aim to publish updates soon after an official change. This is a target, not a promise: the pace depends on the source and on review. The licence sets what you can rely on.',
};

export const COVERAGE = {
  id: 'coverage',
  title: 'Coverage',
  lead: 'This table is generated from the current graph snapshot: one row per instrument, with how many obligations it holds and their review status. It changes as the graph grows.',
  caption: 'Instruments in the graph, with obligation counts and review status',
  head: { instrument: 'Instrument', jurisdiction: 'Jurisdiction', kind: 'Binding or voluntary', count: 'Obligations', review: 'Review status' },
  binding: 'Binding',
  voluntary: 'Voluntary',
  totalLabel: 'Total obligations (duties, not distinct laws)',
  placeholder: 'The coverage table appears once the snapshot is synced. It lists each instrument with its obligation count and review status.',
  after: 'Which jurisdictions come next is agreed with pilot partners. Ask what you need and we will tell you whether it is planned.',
};

export const FORMATS = {
  id: 'formats',
  title: 'Formats',
  lead: 'The same data comes in several shapes, so that developers, analysts and control tools can each use their own.',
  items: [
    { id: 'json', icon: 'file', title: 'JSON', body: 'The main format. Every endpoint answers in JSON, and the service is described by an OpenAPI 3.1 file, a standard machine-readable description of an API that many tools can turn into client code.' },
    { id: 'csv', icon: 'table', title: 'CSV', body: 'Exports of lists such as obligations and controls, for spreadsheets and quick analysis.' },
    { id: 'oscal', icon: 'shield', title: 'OSCAL', body: 'The control catalogue as OSCAL, the open format published by NIST, so a control-management tool can import it directly.' },
    { id: 'bundle', icon: 'box', title: 'Full bundle', body: 'One download of the whole graph for a chosen version. Use it for offline work or to load your own database.' },
    { id: 'feeds', icon: 'refresh', title: 'RSS and JSON change feeds', body: 'The newest change events as a feed. RSS works in any feed reader, and JSON suits your own code.' },
  ] as DeliverableItem[],
};

const pilot = fmtEur(API_PILOT_PRICE_FROM);
const annual = `${CURRENCY}${API_ANNUAL_RANGE}`;

export const ACCESS = {
  id: 'access',
  title: 'Getting access',
  lead: 'Access is by agreement, one customer at a time. The steps below run from a first message to production use.',
  priceTitle: 'What it costs',
  priceBody: `A pilot starts from ${pilot}. An annual licence is expected in the range ${annual}. ${cap(FOUNDING_PRICE_NOTE)}. The exact figure depends on the formats, the rate limits and how you use the data. ${cap(VAT_NOTE)}. The [pricing page](/pricing) lists the other offers.`,
};

export const STEPS: ProcessStep[] = [
  {
    id: 'request',
    title: 'Request access',
    who: 'you',
    what: 'You send a short message saying what you would build, and which laws and markets you need first.',
    prepare: 'A few lines on your product, your team size and the jurisdictions you care about. No data and no payment details.',
    duration: `A short message. ${cap(RESPONSE_TIME_NOTE)}`,
    output: 'A reply from us with questions, and a time for an introductory call if it looks like a fit.',
    details: `If you want an NDA first, say so: ${NDA_NOTE}.`,
  },
  {
    id: 'call',
    title: 'Intro call and fit check',
    who: 'together',
    what: 'We explain what the data holds today and what it does not. You explain your use case. We agree whether a pilot makes sense.',
    prepare: 'Your intended use, where the data would be shown, and who your users are.',
    duration: 'Typically a call of about 30 minutes',
    output: 'A written scope for the pilot: formats, endpoints, volume and what you want to test.',
    details: 'We tell you early if the graph does not cover what you need. Some use cases are not a fit yet, and saying so saves both sides time.',
  },
  {
    id: 'pilot',
    title: 'Pilot key and sample data',
    who: 'us',
    what: 'We issue a pilot key (a bearer key), and send the OpenAPI description and sample data. The pilot can include sample calls and a bundle of the current snapshot, if agreed in the scope.',
    prepare: 'A named technical contact, and a safe place to store the key.',
    duration: 'Set with you in the scope. The key is issued once the pilot terms are agreed.',
    output: 'A working key, the API description and sample data you can run straight away.',
    details: `A pilot starts from ${pilot}. The key is for evaluation. Rate limits are set per licence, and the pilot limits are written into the pilot terms.`,
  },
  {
    id: 'integration',
    title: 'Integration support',
    who: 'together',
    what: 'You build against the API. We answer questions, fix data problems you find and note anything missing. Endpoints are confirmed during this step.',
    prepare: 'Developer time, and a list of the questions your product needs the data to answer.',
    duration: 'Depends on your build. We agree check-in points during the pilot.',
    output: 'A working integration against the pilot, and a list of gaps and requests that we record.',
    details: 'Because the API is in early access, paths and fields can change. We aim to tell you before they do, and the final endpoints are confirmed here.',
  },
  {
    id: 'licence',
    title: 'Licence agreement',
    who: 'together',
    what: 'We write down what you may do with the data: where it can be shown, whether you can embed it in a commercial product, attribution, rate limits, and what happens at the end of the term.',
    prepare: 'Your legal contact, and a description of how the data would appear in your product.',
    duration: 'Typically a few rounds of review, set by your legal team',
    output: `A signed licence. An annual licence is expected in the range ${annual}.`,
    details: `${cap(DATA_HOSTING_NOTE)}. Uptime, support hours and any service levels are agreed in the licence. We make no promise about them here.`,
  },
  {
    id: 'production',
    title: 'Production access',
    who: 'us',
    what: 'We issue a production key with the agreed rate limits.',
    prepare: 'Your production setup, and a plan for what your system does when a request fails.',
    duration: 'After the licence is signed',
    output: 'A production key, the final endpoint list and the support contact set out in the licence.',
    details: 'Your system should read the change feed on a schedule and store the version number with each result, so every output can be traced to its data.',
  },
];

export const NLA_NOTE = 'The data is structured information to help you prepare decisions. It is a machine draft, not legal advice or a legal opinion. For a view on your own situation, ask a qualified lawyer.';

export const FAQ: FaqItem[] = [
  { id: 'formats', category: 'Data and formats', q: 'Which formats does the API return?', a: 'Endpoints answer in JSON and the service is described by an OpenAPI 3.1 file. Exports come as JSON, CSV and an OSCAL control catalogue, and there is a download of the full bundle. Change feeds come as RSS and JSON. [Formats](#formats) explains each.' },
  { id: 'updates', category: 'Data and formats', q: 'How often is the data updated?', a: 'We aim to publish updates soon after an official change, but this is a target, not a guarantee. The pace depends on when the source publishes and on how long review takes. The change feed shows what has changed, and the licence sets what you can rely on.' },
  { id: 'review-status', category: 'Data and formats', q: 'What does the review status mean?', a: 'It says how far a person has checked an item. A machine draft was written with AI help and has not been checked. Human reviewed means a person compared it with the source. Expert verified means a subject expert signed it off. Everything in the current snapshot is a machine draft, and items in a response carry their status, so your product can show it.' },
  { id: 'history', category: 'Data and formats', q: 'Can I get historical versions?', a: 'Yes, as a design principle: versions are numbered by calendar and never edited, and you can ask for the rules as they stood on a given date. The snapshot on this site holds one version, so history builds up from here. Ask about the versions available when you request access.' },
  { id: 'offline', category: 'Data and formats', q: 'Can I get the data offline?', a: 'Yes. The full bundle is a single download of the graph for a chosen version, which you can load into your own database or work with without network access. The licence still sets what you may do with it.' },
  { id: 'feed-push', category: 'Data and formats', q: 'Is there a push notification when something changes?', a: 'Push notifications are not part of what is offered today. You read the change feed on a schedule. It comes as RSS or JSON, and a scheduled job that compares it with the last event you saw is enough.' },
  { id: 'attribution', category: 'Licence and use', q: 'Do I have to credit the source?', a: 'Attribution rules are set in the licence, so we cannot give a general answer here. The wording is agreed with you before production. Showing the review status and a link to the official source next to each rule is good practice either way.' },
  { id: 'embed', category: 'Licence and use', q: 'Can we embed the data in a commercial product?', a: 'That is the main use case, and it is set out in the licence. The licence says where the data may be shown, whether you may resell or redistribute it, and for how long. Tell us how you plan to show it when you ask for access, so the terms fit your product.' },
  { id: 'licence-basics', category: 'Licence and use', q: 'What does the data licence cover?', a: 'A licence is the written agreement for use of the data. For this API it covers the formats you get, where you may show them, rate limits, attribution, the term and what happens at its end. It is agreed per customer.' },
  { id: 'rate-limits', category: 'Licence and use', q: 'What are the rate limits?', a: 'Rate limits are set per licence. A pilot has its own limits, written into the pilot terms, and a production licence has the limits you agree. If you need the full bundle for heavy use, ask for that instead of raising request rates.' },
  { id: 'jurisdictions', category: 'Coverage', q: 'Which jurisdictions are covered, and which come next?', a: 'The coverage table above lists every instrument in the current snapshot, generated from the data. What comes next is decided with pilot partners, so tell us which markets you need. We will say whether they are planned, and we make no promise of dates.' },
  { id: 'legal-advice', category: 'Coverage', q: 'Is this legal advice?', a: 'No. The data is structured information, drafted with AI help, to prepare decisions. The review status on each item shows how far it has been checked, and no item has been signed off by a lawyer. Where you need a legal opinion, ask a qualified lawyer, and use the source link on each item to give them the original text.' },
  { id: 'accuracy', category: 'Coverage', q: 'How accurate is the data?', a: 'We cannot give a figure, and we would be wary of anyone who did. Every item is a machine draft today, so errors are possible. That is why each item carries a source link and a review status. Treat the API as a fast pointer to the right source, and have a person check what matters.' },
  { id: 'support', category: 'Getting access', q: 'What support do I get?', a: 'During the pilot you can reach us directly with questions and data problems. Support hours and any response commitments for production are agreed in the licence, and we do not state them here. Before that, ' + RESPONSE_TIME_NOTE + '.' },
  { id: 'evaluate', category: 'Getting access', q: 'How can I evaluate it before buying?', a: 'Start with this website: the [register](/register), [classifier](/classify), [crosswalk](/crosswalk) and [changes](/changes) pages show the same data in human-readable form. Then ask for a pilot, which gives you a key, the API description and sample data. It can include a bundle of the current snapshot, if agreed in the scope. The pilot starts from ' + pilot + '.' },
  { id: 'self-serve', category: 'Getting access', q: 'Can I sign up and get a key myself?', a: 'Not yet. The API is in early access, and we onboard each customer personally so that we can check the use case, agree the scope and learn what is missing. There is no public sign-up page.' },
  { id: 'cost', category: 'Getting access', q: 'How much does it cost?', a: `A pilot starts from ${pilot}, and an annual licence is expected in the range ${annual}. ${cap(FOUNDING_PRICE_NOTE)}. ${cap(VAT_NOTE)}. The final figure depends on formats, rate limits and use, and is written into the agreement.` },
  { id: 'data-protection', category: 'Getting access', q: 'Does the API process my users\' personal data?', a: 'The graph holds rules, not personal data. The applicability call takes a description of an AI system, so send facts about the system and avoid personal data about people. ' + cap(DATA_HOSTING_NOTE) + '.' },
  { id: 'stability', category: 'Getting access', q: 'Will the endpoints change?', a: 'They can. The API is in early access, and the endpoints are confirmed during onboarding. Versions of the data are immutable, but the shape of the API can still move. We aim to tell you before a change. The licence is where any commitment about endpoint changes is agreed.' },
];

export const BAND = {
  title: 'Ask about API access',
  body: 'Tell us what you would build and which jurisdictions you need first. We reply personally, and the first step is a short conversation, not a contract.',
  subject: API_SUBJECT,
  label: 'Ask about API access',
  event: 'api-band',
  fallback: [
    { label: 'See pricing', to: '/pricing' },
    { label: 'Browse the register', to: '/register' },
    { label: 'See the crosswalk', to: '/crosswalk' },
    { label: 'Read recent changes', to: '/changes' },
    { label: 'Back to For companies', to: '/for-companies' },
  ] as LinkSpec[],
};

/** Internal paths used in this file, for the link test. */
export const OTHER_LINKS = ['/for-companies', '/pricing', '/register', '/classify', '/crosswalk', '/changes', '/rules'];

export const STORY_SECTION = { id: 'story', title: 'Example story', lead: 'One way a vendor could use the API. The company is fictional.' };
export const FAQ_SECTION = { id: 'faq', title: 'Frequently asked questions', lead: 'Short answers to what developers and legal teams ask first.' };
export const ACCESS_LABEL = 'Steps to API access';
export const UPDATES_FRAME = {
  title: 'Versions and change events for the example profile',
  note: 'Each graph version is a dated snapshot. Change events are the records that sit between snapshots. The marked event moved a date for the example profile.',
};
