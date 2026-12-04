/**
 * The larger search sources: offer sections and questions, rule changes, templates, quizzes, sector guide rules and
 * guide sections. They are loaded when the search dialog first opens (the dialog itself is already a lazy chunk), so
 * the first page load does not carry their data. Every result links to an anchor that exists on its page.
 */
import { registerSearchSource, type SearchItem } from './searchIndex';

const clip = (s: string, n = 110) => (s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s);

/**
 * Anchors of the pages these sources point into. Keep them in step with the pages: a page that renames a section id
 * changes the line here (the unit test checks the ids of the offer pages, the other pages own their anchors).
 */
export const ANCHORS = {
  changes: '/changes',
  toolkit: { everyday: '/toolkit#everyday', packs: '/toolkit#packs' },
  sector: { eu: 'sec-eu', other: 'sec-other' },
  /** Panels inside an offer page that are not contents items, so they are listed here to stay findable. */
  offerPanels: { deliverables: 'deliverables', terms: 'terms' },
  guide: { requirements: 'requirements', definitions: 'definitions', enforcement: 'enforcement', myths: 'myths' },
} as const;

let loading: Promise<void> | null = null;

/** Load the data of every extra source once and register it. Safe to call again; resolves when the index can be rebuilt. */
export function loadSearchSources(): Promise<void> {
  return (loading ??= (async () => {
    const [hub, assessment, trustKit, api, pricing, logic, rich, graph, templates, quizzes, sectors, frameworks, guide] = await Promise.all([
      import('../data/companies/hub'),
      import('../data/companies/assessment'),
      import('../data/companies/trustKit'),
      import('../data/companies/api'),
      import('../data/companies/pricing'),
      import('../components/companies/logic'),
      import('../components/companies/rich'),
      import('./graph'),
      import('../data/templates'),
      import('../data/quizzes'),
      import('../data/sectors'),
      import('../data/frameworks'),
      import('../data/fwGuide'),
    ]);
    const items: SearchItem[] = [];

    // offer pages: each section of the page, and each question of its FAQ
    const offers = [
      { name: 'For companies', path: '/for-companies', toc: hub.TOC, faq: hub.FAQ },
      { name: 'Cross-market assessment', path: '/services/assessment', toc: [...assessment.TOC, { id: ANCHORS.offerPanels.deliverables, label: assessment.SECTION_TITLES.deliverables }], faq: assessment.FAQ },
      { name: 'AI Trust Kit', path: '/trust-kit', toc: trustKit.TOC, faq: trustKit.FAQ },
      { name: 'Obligation Graph API', path: '/api', toc: [...api.TOC, { id: ANCHORS.offerPanels.terms, label: api.TERMS.title }], faq: api.FAQ },
      { name: 'Pricing', path: '/pricing', toc: pricing.TOC, faq: pricing.FAQ },
    ];
    for (const o of offers) {
      for (const t of o.toc) {
        if (t.id === 'faq') continue; // the questions are listed one by one below
        items.push({ type: 'Offer', title: `${o.name}: ${t.label}`, snippet: `Section of the ${o.name} page`, to: `${o.path}#${t.id}`, keys: '', bonus: -2 });
      }
      for (const f of o.faq) {
        items.push({ type: 'Question', title: f.q, snippet: clip(rich.stripRich(f.a)), to: `${o.path}#${logic.faqAnchor(f.id)}`, keys: `${o.name} · ${f.category}`, bonus: -3 });
      }
    }

    // rule changes (from the Obligation Graph)
    const inst = new Map(graph.instruments().map((i) => [i.id, i.shortName]));
    for (const c of graph.changes()) {
      items.push({ type: 'Change', title: c.title, snippet: clip(c.summary), to: `${ANCHORS.changes}#${c.id}`, keys: `${inst.get(c.instrumentId) ?? c.instrumentId} · ${c.kind}` });
    }

    // templates and quizzes
    for (const t of templates.TEMPLATES) {
      items.push({ type: 'Template', title: t.title, snippet: clip(t.desc), to: t.pack ? ANCHORS.toolkit.packs : ANCHORS.toolkit.everyday, keys: t.pack ?? '' });
    }
    for (const q of quizzes.QUIZZES) {
      items.push({ type: 'Quiz', title: `Quiz: ${q.title}`, snippet: `${q.questions.length} scenario questions with an explanation for every answer`, to: `/quiz/${q.id}`, keys: '' });
    }

    // the rules inside each sector guide; ranked below the law's own clause (-10), so "Art. 27" finds the EU AI Act first
    for (const s of sectors.SECTORS) {
      for (const r of s.eu) items.push({ type: 'Sector', title: `${s.name}: ${r.ref}`, snippet: clip(r.text), to: `/sectors/${s.id}#${ANCHORS.sector.eu}`, keys: r.ref, bonus: -12 });
      for (const r of s.other) items.push({ type: 'Sector', title: `${s.name}: ${r.ref}`, snippet: clip(r.text), to: `/sectors/${s.id}#${ANCHORS.sector.other}`, keys: r.ref, bonus: -12 });
    }

    // sections of each framework guide
    for (const f of frameworks.FRAMEWORKS) {
      const g = guide.FW_GUIDE[f.id];
      const at = (id: string) => `/rules/${f.id}#${id}`;
      for (const k of f.keyReqs) items.push({ type: 'Framework', title: `${f.short}: ${k.t}`, snippet: clip(k.d), to: at(ANCHORS.guide.requirements), keys: '', bonus: -12 });
      for (const d of g.definitions) items.push({ type: 'Framework', title: `${f.short}: ${d.t}`, snippet: clip(d.d), to: at(ANCHORS.guide.definitions), keys: '', bonus: -12 });
      for (const e of g.enforcement) items.push({ type: 'Framework', title: `${f.short}: ${e.t}`, snippet: clip(e.d), to: at(ANCHORS.guide.enforcement), keys: '', bonus: -12 });
      for (const m of g.myths) items.push({ type: 'Framework', title: `${f.short}: ${m.myth}`, snippet: clip(m.fact), to: at(ANCHORS.guide.myths), keys: '', bonus: -12 });
    }

    registerSearchSource(() => items);
  })());
}
