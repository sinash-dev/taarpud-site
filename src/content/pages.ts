/** What each page shows, taken from the copy files. The same code serves both languages. */
import { type Count, countSample } from '../data/sample';
import type { Lang } from '../i18n';
import { copy, file } from './copy';
import { finding } from './finding';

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

export function home(lang: Lang) {
  const c = copy(lang, 'home');
  const counts = countSample();
  const sample = { containAi: counts.ai, scanned: counts.scanned };
  const s = (key: string) => c.get('Sample result', key, sample);
  const names = s('Count labels').split(' | ');
  const countLabels = Object.fromEntries((['scanned', 'ai', 'flag', 'ask'] as const).map((k, i) => [k, names[i]])) as Record<Count, string>;
  const states = ['flag', 'flag', 'ai', 'unchecked'] as const;
  const step = (n: number) => ({ mark: String(n), title: c.get('How it works', `Step ${n} title`), text: c.get('How it works', `Step ${n} text`) });
  const pages = ['/de-scoping-sprint', '/deal-unblocker', '/crash-test', '/shadow-ai'] as const;
  return {
    meta: pageMeta(c),
    opening: {
      h1: c.get('Opening', 'Heading'),
      text: c.get('Opening', 'Paragraph'),
      button: c.get('Opening', 'Main button'),
      under: c.get('Opening', 'Line under the button'),
      note: c.get('Opening', 'Note'),
    },
    position: { line: c.get('Position line', 'Line'), text: c.get('Position line', 'Paragraph') },
    sample: {
      label: s('Label above the sample'),
      heading: s('Heading'),
      text: s('Paragraph'),
      note: s('Note under the counts'),
      counts,
      countLabels,
      columns: s('Column headings').split(' | '),
      rows: states.map((state, i) => finding(s(`Row ${i + 1}`), state)),
      explain: [
        [finding(s('Row 1'), 'flag').evidence, s('Explanation of Known')],
        [finding(s('Row 4'), 'unchecked').evidence, s('Explanation of Not checked')],
      ],
      button: s('Button'),
    },
    how: { heading: c.get('How it works', 'Heading'), steps: [1, 2, 3, 4].map(step), note: c.get('How it works', 'Note') },
    sprints: {
      heading: c.get('Expert sprints', 'Heading'),
      text: c.get('Expert sprints', 'Paragraph'),
      items: pages.map((page, i) => {
        const item = (key: string) => c.get('Expert sprints', `Item ${i + 1} ${key}`);
        return { page, hash: page === '/shadow-ai' ? '#pricing' : '', finding: item('finding'), title: item('title'), text: item('text'), link: item('link') };
      }),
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
      excluded: opt('Not included'),
      excludedLabel: opt('Not included label'),
      button: opt('Button'),
    };
  };
  const look = (key: string) => c.get('What a result looks like', key);
  const states = ['flag', 'flag', 'ai', 'unchecked'] as const;
  const register = 'What the full register contains';
  return {
    meta: pageMeta(c),
    opening: {
      h1: c.get('Opening', 'Heading'),
      text: c.get('Opening', 'Paragraph'),
      button: c.get('Opening', 'Main button'),
      second: c.get('Opening', 'Second link'),
    },
    result: {
      heading: look('Heading'),
      text: look('Paragraph'),
      columns: look('Column headings').split(' | '),
      rows: states.map((state, i) => finding(look(`Row ${i + 1}`), state)),
    },
    register: {
      heading: c.get(register, 'Heading'),
      items: [1, 2, 3, 4].map((n) => ({ title: c.get(register, `Item ${n} title`), body: c.get(register, `Item ${n} text`) })),
    },
    why: {
      heading: c.get('Why it gets missed', 'Heading'),
      text: c.get('Why it gets missed', 'Paragraph'),
      points: [1, 2].map((n) => ({ title: c.get('Why it gets missed', `Point ${n} title`), body: c.get('Why it gets missed', `Point ${n} text`) })),
    },
    offers: {
      heading: c.get('Offers', 'Heading'),
      text: c.get('Offers', 'Paragraph'),
      free: offer('Free scan'),
      full: offer('Full register'),
      watch: offer('Monthly watch'),
    },
    faq: {
      heading: c.get('Questions', 'Heading'),
      items: [1, 2, 3, 4, 5].map((n) => ({ q: c.get('Questions', `Q${n}`), a: c.get('Questions', `A${n}`) })),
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
  const idea = c.sections.has('The idea') ? 'The idea' : 'The problem';
  const days = 'How the five days run';
  // the copy keys carry the order; the names shown come from the shared timeline texts
  const dayName = (stem: string) => {
    const key = stem === 'Before we start' ? 'Step before day 1' : stem === 'Days 2 and 3' ? 'Days 2 and 3 together' : stem;
    return copy(lang, 'shared').get('Timeline names', key);
  };
  const cost = 'What it costs';
  const questions: { q: string; a: string }[] = [];
  for (let n = 1; has('Questions', `Q${n}`); n++) questions.push({ q: c.get('Questions', `Q${n}`), a: c.get('Questions', `A${n}`) });
  const row = opt('Opening', 'Finding row');
  return {
    id,
    meta: pageMeta(c),
    opening: {
      label: c.get('Opening', 'Label'),
      h1: c.get('Opening', 'Heading'),
      findingLabel: c.get('Opening', 'Finding label'),
      row: row ? finding(row, id === 'crash-test' ? 'ai' : 'flag') : undefined,
      lines: c.series('Opening', 'Finding line'),
      text: c.get('Opening', 'Paragraph'),
      status: opt('Opening', 'Status line'),
      button: c.get('Opening', 'Main button'),
      second: c.get('Opening', 'Second link'),
    },
    idea: {
      heading: c.get(idea, 'Heading'),
      text: c.get(idea, 'Paragraph'),
      points: [1, 2, 3].map((n) => ({ title: c.get(idea, `Point ${n} title`), body: c.get(idea, `Point ${n} text`) })),
    },
    items: {
      heading: c.get('What you get', 'Heading'),
      list: [1, 2, 3, 4].map((n) => ({ title: c.get('What you get', `Item ${n} title`), body: c.get('What you get', `Item ${n} text`) })),
    },
    days: {
      heading: c.get(days, 'Heading'),
      steps: c
        .entries(days)
        .filter(([key]) => key.endsWith(' title'))
        .map(([key]) => {
          const stem = key.slice(0, -' title'.length);
          return { mark: dayName(stem), span: stem.startsWith('Days ') ? 2 : 1, title: c.get(days, key), text: c.get(days, `${stem} text`) };
        }),
    },
    cost: {
      heading: c.get(cost, 'Heading'),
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

/* ---------- the guide ---------- */
export type Block =
  | { type: 'h2' | 'h3'; text: string; id: string }
  | { type: 'p'; text: string }
  | { type: 'ul' | 'ol'; items: string[] };

const slug = (text: string) =>
  text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** The guide uses headings, paragraphs and two kinds of list, nothing else. */
export function parseGuide(markdown: string) {
  let title = '';
  const blocks: Block[] = [];
  for (const line of markdown.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const heading = line.match(/^(#{1,3}) (.+)$/);
    const item = line.match(/^(-|\d+\.) (.+)$/);
    if (heading) {
      if (heading[1] === '#') title = heading[2];
      else blocks.push({ type: heading[1] === '##' ? 'h2' : 'h3', text: heading[2], id: slug(heading[2]) });
    } else if (item) {
      const type = item[1] === '-' ? 'ul' : 'ol';
      const last = blocks.at(-1);
      if (last && last.type === type) last.items.push(item[2]);
      else blocks.push({ type, items: [item[2]] });
    } else blocks.push({ type: 'p', text: line });
  }
  return { title, blocks };
}

export function guide(lang: Lang) {
  const frame = copy(lang, 'guide');
  const body = parseGuide(file(lang, 'guide-body'));
  // the language switch keeps the anchor, so a German heading takes the id of the English heading at its position
  const ids = parseGuide(file('en', 'guide-body')).blocks.flatMap((b) => ('id' in b ? [b.id] : []));
  let n = 0;
  const blocks = body.blocks.map((b) => ('id' in b ? { ...b, id: ids[n++] } : b));
  return { ...body, blocks, meta: pageMeta(frame), contents: frame.get('Page', 'Contents label') };
}
