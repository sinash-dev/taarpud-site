/** What each page shows, taken from the copy files. The same code serves both languages. */
import { type AppState, SAMPLE_APPS, countSample } from '../data/sample';
import type { Lang } from '../i18n';
import { copy } from './copy';

/** A result row, as the copy files write it: "App | What we found | Evidence". */
const finding = (line: string) => {
  const [app, found, evidence] = line.split(' | ');
  // the row may say where the application comes from, after its name; its state is the sample's
  const state: AppState = SAMPLE_APPS.find((a) => app === a.name || app.startsWith(`${a.name}, `))?.state ?? 'ai';
  return { app, state, found, evidence };
};

/** Splits "Label (opens in a new tab)" so the note in brackets can be kept for screen readers. */
export const splitNote = (text: string): [string, string] => {
  const m = text.match(/^(.*?)( \(.*\))$/);
  return m ? [m[1], m[2]] : [text, ''];
};

const pageMeta = (c: ReturnType<typeof copy>) => ({ title: c.get('Page', 'Title'), description: c.get('Page', 'Meta description') });

export function shell(lang: Lang) {
  const nav = copy(lang, 'navigation');
  const foot = copy(lang, 'footer');
  const bar = (key: string) => nav.get('Top bar', key);
  const [descope, deal, crash] = nav.all('Top bar', 'Group item');
  const [scanLink, sprintsLink, labFoot, legalLink] = foot.all('Links', 'Link');
  return {
    lang,
    skip: bar('Skip link'),
    homeLabel: bar('Home link label'),
    /** the names of the four product pages */
    names: {
      '/shadow-ai': nav.all('Top bar', 'Link')[0],
      '/de-scoping-sprint': descope,
      '/deal-unblocker': deal,
      '/crash-test': crash,
    },
    explorer: splitNote(nav.all('Top bar', 'Link')[1]),
    main: bar('Main button'),
    sprints: bar('Group'),
    menu: nav.get('Controls', 'Menu button'),
    otherLanguage: nav.get('Controls', 'Language switch'),
    writeToUs: foot.get('Contact', 'Label'),
    copyButton: foot.get('Contact', 'Button'),
    copied: foot.get('Contact', 'Button after copying'),
    copiedStatus: foot.get('Contact', 'Screen reader message'),
    noBooking: foot.get('Contact', 'Text when no booking link is set'),
    position: foot.get('Statements', 'Position line'),
    privacy: foot.get('Statements', 'Privacy line'),
    notAdvice: foot.get('Statements', 'Not legal advice'),
    links: { scan: scanLink, sprints: sprintsLink, explorer: labFoot, legal: legalLink },
    copyright: foot.get('Links', 'Copyright'),
    guide: copy(lang, 'guide').get('Page', 'Link text'),
  };
}

/** The closing screen of the pages without one of their own (guide, legal notice, 404). */
export function closingDefault(lang: Lang) {
  const t = home(lang).closing;
  return { heading: t.heading, text: t.text, button: t.button, second: t.second };
}

/** The words more than one picture uses (shared.md). */
export function words(lang: Lang) {
  const c = copy(lang, 'shared');
  const counts = countSample();
  const vars = { containAi: counts.ai, scanned: counts.scanned, open: counts.ask };
  const sample = (key: string) => c.get('Sample', key, vars);
  const status = (key: string) => c.get('Status words', key);
  const picture = (key: string) => c.get('Picture labels', key);
  return {
    sample: sample('Tag'),
    block: sample('Block caption'),
    inventory: sample('Inventory caption'),
    classified: sample('Classified caption'),
    questions: sample('Questions caption'),
    register: sample('Register caption'),
    prohibited: status('Prohibited'),
    highRisk: status('High-risk'),
    ai: status('Contains AI'),
    open: status('Open question'),
    unassessed: status('Not assessed'),
    noAi: status('No AI'),
    onRegister: picture('On register'),
    notOnRegister: picture('Not on register'),
    vendor: picture('Origin vendor'),
    inHouse: picture('Origin in-house'),
    legend: picture('Legend'),
    appList: picture('Application list'),
  };
}

const numbered = <T>(n: number, item: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => item(i + 1));
/** "Point 1 title" / "Point 1 text" ... */
const pairs = (c: ReturnType<typeof copy>, section: string, stem: string, n: number, title = 'title') =>
  numbered(n, (i) => ({ title: c.get(section, `${stem} ${i} ${title}`), body: c.get(section, `${stem} ${i} text`) }));

export function home(lang: Lang) {
  const c = copy(lang, 'home');
  const get = (section: string) => (key: string) => c.get(section, key);
  const o = get('Opening');
  const d = get('Dashboard');
  const t = get('Three stages');
  const w = get('Why it matters');
  const x = get('Expert sprints');
  const pages = ['/de-scoping-sprint', '/deal-unblocker', '/crash-test', '/shadow-ai'] as const;
  return {
    meta: pageMeta(c),
    opening: {
      h1: o('Heading'),
      lead: o('Lead'),
      button: o('Main button'),
      under: o('Line under the button'),
      offer: o('Offer line'),
      second: o('Second button'),
    },
    coreLine: c.get('Core line', 'Line'),
    steps: numbered(4, (n) => ({
      mark: String(n),
      title: c.get('Four steps', `Step ${n} title`),
      text: c.get('Four steps', `Step ${n} text`),
      outcome: c.get('Four steps', `Step ${n} outcome`),
    })),
    outcomeLabel: c.get('Four steps', 'Outcome label'),
    dashboard: {
      heading: d('Heading'),
      lead: d('Lead'),
      button: d('Button'),
      second: d('Second link'),
      sample: d('Sample tag'),
      signOff: d('Sign-off line'),
    },
    stages: {
      heading: t('Heading'),
      lead: t('Lead'),
      list: pairs(c, 'Three stages', 'Stage', 3),
      inHouse: { title: t('In-house title'), body: t('In-house text') },
    },
    why: {
      heading: w('Heading'),
      lead: w('Lead'),
      points: pairs(c, 'Why it matters', 'Point', 3),
      stake: w('Stake line'),
      frameworksHeading: w('Frameworks heading'),
      frameworks: w('Frameworks').split(' | '),
      boardLabel: w('Board label'),
      boardLine: w('Board line'),
    },
    sprints: {
      heading: x('Heading'),
      text: x('Lead'),
      items: pages.map((page, i) => {
        const item = (key: string) => x(`Item ${i + 1} ${key}`);
        return { page, hash: page === '/shadow-ai' ? '#pricing' : '', finding: item('finding'), title: item('title'), text: item('text'), price: item('price'), link: item('link') };
      }),
      priceNote: x('Price note'),
    },
    closing: {
      heading: c.get('Closing', 'Heading'),
      text: c.get('Closing', 'Paragraph'),
      button: c.get('Closing', 'Main button'),
      second: c.get('Closing', 'Second link'),
    },
  };
}

export function product(lang: Lang) {
  const c = copy(lang, 'shadow-ai');
  const w = words(lang);
  const get = (section: string) => (key: string) => c.get(section, key);
  const offer = (section: string) => {
    const has = (key: string) => c.entries(`Offers/${section}`).some(([k]) => k === key);
    const opt = (key: string) => (has(key) ? c.get(`Offers/${section}`, key) : undefined);
    return {
      name: c.get(`Offers/${section}`, 'Name'),
      label: opt('Label'),
      price: c.get(`Offers/${section}`, 'Price'),
      text: c.get(`Offers/${section}`, 'Paragraph'),
      points: c.series(`Offers/${section}`, 'Included'),
      limit: opt('Limit'),
      scope: opt('Scope'),
      scopeLabel: opt('Scope label'),
      button: opt('Button'),
    };
  };
  const o = get('Opening');
  const a = get('Three applications');
  /** a status word of the copy, as the state its block has */
  const stateOf = (status: string): AppState => (status === w.open ? 'ask' : 'flag');
  return {
    meta: pageMeta(c),
    opening: { h1: o('Heading'), lead: o('Lead'), button: o('Main button'), second: o('Second link') },
    cases: {
      heading: a('Heading'),
      lead: a('Lead'),
      sample: a('Sample tag'),
      items: numbered(3, (n) => {
        const k = (key: string) => a(`Case ${n} ${key}`);
        return {
          title: k('title'), application: k('application'), origin: k('origin'), status: k('status'), state: stateOf(k('status')),
          text: k('text'), reason: k('reason'), question: k('question'),
        };
      }),
      reasonLabel: a('Reason label'),
      questionLabel: a('Question label'),
      closingLine: a('Closing line'),
      boardLabel: a('Board label'),
      boardLine: a('Board line'),
    },
    why: { heading: c.get('Why it gets missed', 'Heading'), points: pairs(c, 'Why it gets missed', 'Point', 4) },
    differently: {
      heading: c.get('What we do differently', 'Heading'),
      lead: c.get('What we do differently', 'Lead'),
      points: pairs(c, 'What we do differently', 'Point', 4),
    },
    offers: {
      heading: c.get('Offers', 'Heading'),
      text: c.get('Offers', 'Lead'),
      free: offer('Free screening'),
      full: offer('Full service'),
      watch: offer('Continuous watch'),
    },
    faq: {
      heading: c.get('Questions', 'Heading'),
      items: c.entries('Questions').filter(([k]) => /^Q\d+$/.test(k)).map(([k]) => ({ q: c.get('Questions', k), a: c.get('Questions', `A${k.slice(1)}`) })),
    },
    closing: {
      heading: c.get('Closing', 'Heading'),
      text: c.get('Closing', 'Paragraph'),
      button: c.get('Closing', 'Main button'),
      second: c.get('Closing', 'Second button'),
    },
  };
}
export type SprintId = 'de-scoping-sprint' | 'deal-unblocker' | 'crash-test';

export function sprint(lang: Lang, id: SprintId) {
  const c = copy(lang, id);
  const has = (section: string, key: string) => c.entries(section).some(([k]) => k === key);
  const opt = (section: string, key: string) => (has(section, key) ? c.get(section, key) : undefined);
  const days = 'How the five days run';
  // the copy keys carry the order; the names shown come from the shared timeline texts
  const dayName = (stem: string) => {
    const key = stem === 'Before we start' ? 'Step before day 1' : stem === 'Days 2 and 3' ? 'Days 2 and 3 together' : stem;
    return copy(lang, 'shared').get('Timeline names', key);
  };
  const cost = 'What it costs';
  const why = 'Why Taarpud';
  const points = (section: string) => ({
    heading: c.get(section, 'Heading'),
    text: opt(section, 'Paragraph'),
    points: pairs(c, section, 'Point', 3),
  });
  const questions: { q: string; a: string }[] = [];
  for (let n = 1; has('Questions', `Q${n}`); n++) questions.push({ q: c.get('Questions', `Q${n}`), a: c.get('Questions', `A${n}`) });
  return {
    id,
    meta: pageMeta(c),
    opening: {
      label: c.get('Opening', 'Label'),
      h1: c.get('Opening', 'Heading'),
      findingLabel: c.get('Opening', 'Finding label'),
      rows: has('Opening', 'Finding row') ? [finding(c.get('Opening', 'Finding row'))] : [],
      lines: c.series('Opening', 'Finding line'),
      text: c.get('Opening', 'Paragraph'),
      status: opt('Opening', 'Status line'),
      button: c.get('Opening', 'Main button'),
      figureLink: c.get('Opening', 'Figure link'),
      second: c.get('Opening', 'Second link'),
    },
    problem: c.sections.has('The problem') ? points('The problem') : undefined,
    idea: c.sections.has('The idea') ? points('The idea') : undefined,
    items: {
      heading: c.get('What you get', 'Heading'),
      list: pairs(c, 'What you get', 'Item', 4),
    },
    days: {
      heading: c.get(days, 'Heading'),
      inHandLabel: c.get(days, 'In hand label'),
      steps: c
        .entries(days)
        .filter(([key]) => key.endsWith(' title'))
        .map(([key]) => {
          const stem = key.slice(0, -' title'.length);
          return {
            mark: dayName(stem), span: stem.startsWith('Days ') ? 2 : 1, title: c.get(days, key), text: c.get(days, `${stem} text`),
            inHand: c.get(days, `${stem} in hand`),
          };
        }),
    },
    cost: {
      heading: c.get(cost, 'Heading'),
      text: c.get(cost, 'Paragraph'),
      prices: [
        { label: c.get(cost, 'Price label'), value: c.get(cost, 'Price'), main: true },
        ...(has(cost, 'Standard price') ? [{ label: c.get(cost, 'Standard price label'), value: c.get(cost, 'Standard price'), main: false }] : []),
        { label: c.get(cost, 'Extra label'), value: c.get(cost, 'Extra price'), main: false },
      ],
      terms: c.get(cost, 'Terms'),
      includedHeading: c.get(cost, 'Included heading'),
      included: c.series(cost, 'Included'),
      excludedHeading: c.get(cost, 'Excluded heading'),
      excluded: c.series(cost, 'Excluded'),
    },
    why: {
      heading: c.get(why, 'Heading'),
      points: pairs(c, why, 'Point', 3),
    },
    faq: { heading: c.get('Questions', 'Heading'), items: questions },
    closing: { heading: c.get('Closing', 'Heading'), text: c.get('Closing', 'Paragraph'), button: c.get('Closing', 'Main button') },
  };
}

export function legal(lang: Lang) {
  const c = copy(lang, 'legal');
  const [impressum, privacy, notAdvice] = c.all('Frame', 'Contents link');
  const scan = 'Privacy policy: the scan page and the answer page';
  return {
    meta: pageMeta(c),
    label: c.get('Frame', 'Label above the heading'),
    h1: c.get('Frame', 'Heading'),
    intro: c.get('Frame', 'Introduction'),
    onThisPage: c.get('Frame', 'Contents label'),
    contents: { impressum, privacy, notAdvice },
    headings: c.all('Frame', 'Section heading'),
    placeholder: c.raw('Frame', 'Placeholder for a missing value'),
    notice: c.sections.has('Notice above the English legal text') ? c.get('Notice above the English legal text', 'Sentence') : undefined,
    scanPages: { heading: c.get(scan, 'Heading'), text: c.get(scan, 'Paragraph') },
    // the legal text of the page is English, so both languages take the English sentence
    storage: copy('en', 'legal').entries('Privacy policy: browser storage')[0][1],
  };
}

export function notFound(lang: Lang) {
  const c = copy(lang, 'not-found');
  return {
    meta: pageMeta(c),
    h1: c.get('Content', 'Heading'),
    text: c.get('Content', 'Paragraph'),
    button: c.get('Content', 'Button'),
    second: c.get('Content', 'Second link'),
  };
}
