/** Builds the site search index and ranks results. Loaded lazily with the search dialog. */
import Fuse from 'fuse.js';
import { TOPICS } from '../data/compare';
import { FRAMEWORKS } from '../data/frameworks';
import type { IconName } from '../components/companies/types';
import { FW_DATA, LABS } from '../data/labs';
import { CASES } from '../data/cases';
import { GLOSSARY } from '../data/glossary';
import { liveNav } from '../data/routes';
import { SECTORS } from '../data/sectors';

export type HitType = 'Page' | 'Model' | 'Framework' | 'Sector' | 'Requirement' | 'Topic' | 'Term' | 'Case' | 'Template' | 'Quiz' | 'Change' | 'Offer' | 'Question';
export interface SearchItem {
  type: HitType; title: string; snippet: string; to: string; keys: string; body?: string;
  /** ranking bonus that replaces the one of the type (a section of a guide ranks below the guide itself) */
  bonus?: number;
}

/**
 * Everyday words that should find a page. Single words and short phrases are exact aliases (they rank like a title).
 * Old menu labels are aliases too: they live in `data/nav.ts` (`aliases`), plain words live here.
 */
const PAGE_ALIASES: Record<string, string[]> = {
  '/pricing': ['price', 'prices', 'cost', 'costs', 'fees', 'euro', 'quote', 'how much'],
  '/start': ['first', 'begin', 'beginner', 'new', 'where to start', 'get started', 'what do I do', 'what do I do first'],
  '/for-companies': ['free', 'NDA', 'confidentiality', 'certification', 'legal advice', 'offers', 'services'],
  '/about': ['legal advice', 'who made this', 'cite', 'accuracy'],
  '/changes': ['omnibus', 'new law', 'changed', 'amended', 'deadline', 'deadlines', 'news'],
  '/': ['examples', 'simulations', 'home'],
  '/register': ['inventory', 'my systems', 'add a system', 'list my AI'],
  '/glossary': ['terms', 'definitions', 'jargon'],
  '/classify': ['classification', 'wizard', 'risk level'],
  '/toolkit': ['templates', 'forms', 'downloads'],
  '/trust-kit': ['due diligence', 'questionnaire', 'vendor questionnaire'],
  '/services/assessment': ['applicability', 'cross-market'],
  '/api': ['obligation graph', 'json'],
  '/team': ['training', 'AI literacy'],
  '/workshop': ['slides', 'presentation'],
  '/cases': ['incidents', 'lawsuits'],
  '/crosswalk': ['controls', 'mapping'],
};
const FRAMEWORK_ALIASES: Record<string, string[]> = {
  eu: ['fines', 'penalties', 'deadline', 'deadlines', 'dates', 'omnibus', 'high-risk'],
  gdpr: ['data protection', 'privacy'],
  us: ['america', 'american', 'states'],
};
const MODEL_ALIASES: Record<string, string[]> = { cv: ['hiring', 'recruitment', 'recruiting', 'employment HR candidates'] };
/** Plain words for the sector guides: exact aliases first, then looser words that match inside a phrase. */
const SECTOR_ALIASES: Record<string, { exact: string[]; loose: string }> = {
  finance: { exact: ['banking', 'bank', 'banks', 'lending', 'loans', 'mortgage'], loose: 'fraud lenders borrowers' },
  insurance: { exact: ['insurer', 'insurers', 'underwriting', 'claims', 'premiums'], loose: 'life and health insurance' },
  employment: { exact: ['hiring', 'recruitment', 'recruiting', 'employment', 'HR', 'candidates'], loose: 'CV job applicants staff' },
  health: { exact: ['healthcare', 'hospital', 'hospitals', 'patients', 'clinical', 'medical'], loose: 'doctors nurses NHS' },
  public: { exact: ['government', 'council', 'councils', 'welfare', 'police'], loose: 'public services benefits local authority' },
  education: { exact: ['school', 'schools', 'university', 'students', 'teachers', 'exams'], loose: 'pupils teaching marking' },
};

const clip = (s: string, n = 110) => (s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s);

/**
 * Extra sources register themselves here so this file has no hard dependency on them. `lib/searchSources.ts` registers the
 * big ones (offer sections, questions, rule changes, templates, quizzes, guide sections) when the dialog first opens.
 */
const extra: (() => SearchItem[])[] = [];
export function registerSearchSource(f: () => SearchItem[]) { if (!extra.includes(f)) extra.push(f); }

export function buildIndex(): SearchItem[] {
  const items: SearchItem[] = [];
  // "/rules/eu" is a menu entry too, but the framework entries below already cover it
  for (const n of liveNav()) {
    if (n.path.startsWith('/rules/')) continue;
    const keys = [...new Set([...(n.aliases ?? []), ...(PAGE_ALIASES[n.path] ?? [])])];
    items.push({ type: 'Page', title: n.searchLabel ?? n.label, snippet: n.desc, to: n.to ?? n.path, keys: keys.join(' · ') });
  }
  for (const s of SECTORS) {
    const a = SECTOR_ALIASES[s.id];
    items.push({ type: 'Sector', title: s.name, snippet: clip(s.intro), to: `/sectors/${s.id}`, keys: [...(a?.exact ?? []), a?.loose ?? '', ...s.uses].filter(Boolean).join(' · ') });
  }
  for (const l of LABS) {
    items.push({
      type: 'Model',
      title: `${l.model}: ${l.app}`,
      snippet: clip(l.primer),
      to: `/model/${l.id}`,
      keys: [...(MODEL_ALIASES[l.id] ?? []), l.short, l.org, ...l.stressors.map((s) => s.label), ...l.mitigations.map((m) => m.label), ...l.stressors.flatMap((s) => s.codes ?? [])].join(' · '),
      body: l.stressors.map((s) => s.desc).join(' '),
    });
  }
  for (const f of FRAMEWORKS) {
    items.push({ type: 'Framework', title: f.name, snippet: clip(f.intro), to: `/rules/${f.id}`, keys: [...(FRAMEWORK_ALIASES[f.id] ?? []), f.short, f.where, f.type, ...f.keyReqs.map((k) => k.t), ...f.cats.map((c) => c.label)].join(' · ') });
    // one entry per legal reference, e.g. "EU AI Act Art. 27"
    const seen = new Map<string, string>();
    for (const e of Object.values(FW_DATA[f.id])) for (const [text, ref] of e.reqs) if (ref && !seen.has(ref)) seen.set(ref, text);
    for (const [ref, text] of seen) items.push({ type: 'Requirement', title: `${f.short} ${ref}`, snippet: clip(text), to: `/rules/${f.id}`, keys: ref });
  }
  for (const t of TOPICS) items.push({ type: 'Topic', title: `Compare: ${t.label}`, snippet: clip(t.q), to: `/compare?topic=${t.id}`, keys: '' });
  for (const g of GLOSSARY) items.push({ type: 'Term', title: g.term, snippet: clip(g.def), to: `/glossary#${g.id}`, keys: '' });
  for (const c of CASES) items.push({ type: 'Case', title: c.title, snippet: clip(c.text), to: `/model/${c.lab.id}#cases`, keys: `${c.year} ${c.jur}` });
  for (const f of extra) items.push(...f());
  return items;
}

export const POPULAR: { title: string; to: string }[] = [
  { title: 'Logistic Regression: Credit scoring', to: '/model/credit' },
  { title: 'EU AI Act guide', to: '/rules/eu' },
  { title: 'Chatbot and prompt injection', to: '/model/chatbot' },
  { title: 'Compare frameworks', to: '/compare' },
  { title: 'The basics', to: '/basics' },
];

/* ---------- ranking (pure; used by the dialog and by the unit test) ---------- */

/** Display order of the result groups that follow "Best match". */
export const GROUP_ORDER: { type: HitType; label: string }[] = [
  { type: 'Page', label: 'Pages' },
  { type: 'Framework', label: 'Frameworks' },
  { type: 'Model', label: 'Examples' },
  { type: 'Sector', label: 'Sector guides' },
  { type: 'Topic', label: 'Topics' },
  { type: 'Term', label: 'Terms' },
  { type: 'Case', label: 'Cases' },
  { type: 'Requirement', label: 'Clauses' },
];
export const TYPE_LABEL: Record<HitType, string> = { Page: 'Page', Model: 'Example', Framework: 'Framework', Sector: 'Sector guide', Requirement: 'Clause', Topic: 'Topic', Term: 'Term', Case: 'Case', Template: 'Template', Quiz: 'Quiz', Change: 'Rule change', Offer: 'Offer section', Question: 'Question' };
export const TYPE_ICON: Record<HitType, IconName> = { Page: 'file', Model: 'box', Framework: 'layers', Sector: 'building', Requirement: 'clipboard', Topic: 'route', Term: 'chat', Case: 'alert', Template: 'table', Quiz: 'question', Change: 'refresh', Offer: 'file', Question: 'question' };
/** The fixed groups of the dialog (spec 3.2) hold the newer kinds of result too: templates, quizzes and offer sections are pages, questions and rule changes are topics. */
const GROUP_OF: Partial<Record<HitType, HitType>> = { Template: 'Page', Quiz: 'Page', Offer: 'Page', Question: 'Topic', Change: 'Topic' };
const groupOf = (t: HitType): HitType => GROUP_OF[t] ?? t;
export const MAX_PER_GROUP = 6;
export const MAX_CLAUSES = 3;

/** Whole pages and guides outrank single clauses and cases. */
const TYPE_BONUS: Record<HitType, number> = { Page: 10, Framework: 9, Model: 9, Sector: 6, Topic: 2, Term: 3, Case: -5, Requirement: -10, Template: 4, Quiz: 2, Change: 3, Offer: 0, Question: -3 };

export interface ResultGroup { key: string; label: string; items: SearchItem[]; /** clauses left out of the list */ hidden: number }

const norm = (s: string) => s.toLowerCase().replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim();
const words = (s: string) => norm(s).split(/[\s,;:()/]+/).map((w) => w.replace(/\.$/, '')).filter(Boolean);
const hasAll = (toks: string[], ws: string[]) => toks.every((t) => ws.some((w) => w.startsWith(t)));

/** Relevance of one item for a normalised query; 0 when it does not match. Exact titles and aliases beat words in text. */
export function scoreItem(it: SearchItem, q: string): number {
  const toks = words(q);
  if (!toks.length) return 0;
  const t = norm(it.title);
  let best = 0;
  if (t === q) best = 100;
  else if (t.startsWith(q)) best = 90;
  else if (hasAll(toks, words(it.title))) best = t.includes(q) ? 88 : 85;
  if (best < 90 && it.keys) {
    const segs = it.keys.split(' · ').map(norm);
    if (segs.includes(q)) best = Math.max(best, 90);
    else if (hasAll(toks, words(it.keys))) best = Math.max(best, segs.some((x) => x.includes(q)) ? 66 : 58);
  }
  if (best < 58 && hasAll(toks, words(it.snippet))) best = 38;
  if (best < 38 && it.body && hasAll(toks, words(it.body))) best = 22;
  return best ? best + (it.bonus ?? TYPE_BONUS[it.type]) : 0;
}

const fuseCache = new WeakMap<SearchItem[], Fuse<SearchItem>>();
function fuseFor(items: SearchItem[]) {
  let f = fuseCache.get(items);
  if (!f) {
    f = new Fuse(items, { keys: [{ name: 'title', weight: 3 }, { name: 'keys', weight: 1.5 }], threshold: 0.3, ignoreLocation: true, minMatchCharLength: 3, includeScore: true });
    fuseCache.set(items, f);
  }
  return f;
}

/** All matching items, best first. Ties keep index order, so the EU guide stays ahead of the others. */
export function rankItems(items: SearchItem[], query: string): SearchItem[] {
  const q = norm(query);
  if (q.length < 2) return [];
  const scored: { it: SearchItem; s: number; i: number }[] = [];
  items.forEach((it, i) => { const s = scoreItem(it, q); if (s > 0) scored.push({ it, s, i }); });
  // typo tolerance only for longer queries and only when nothing matched well; always ranked below real hits
  if (q.length >= 4 && !scored.some((r) => r.s >= 58)) {
    const seen = new Set(scored.map((r) => r.it));
    for (const r of fuseFor(items).search(q, { limit: 8 })) {
      if (!seen.has(r.item)) scored.push({ it: r.item, s: 30 - 25 * (r.score ?? 1) + (r.item.bonus ?? TYPE_BONUS[r.item.type]) / 5, i: items.indexOf(r.item) });
    }
  }
  return scored.sort((a, b) => b.s - a.s || a.i - b.i).map((r) => r.it);
}

/** Groups to show: "Best match" (one row) first, then the fixed order. Clauses stop at three unless showAllClauses. */
export function buildGroups(items: SearchItem[], query: string, showAllClauses = false): ResultGroup[] {
  const ranked = rankItems(items, query);
  if (!ranked.length) return [];
  const [best, ...rest] = ranked;
  const groups: ResultGroup[] = [{ key: 'best', label: 'Best match', items: [best], hidden: 0 }];
  for (const g of GROUP_ORDER) {
    const all = rest.filter((r) => groupOf(r.type) === g.type);
    if (!all.length) continue;
    const clauses = g.type === 'Requirement';
    const cap = clauses ? (showAllClauses ? all.length : MAX_CLAUSES) : MAX_PER_GROUP;
    groups.push({ key: g.type, label: g.label, items: all.slice(0, cap), hidden: clauses ? Math.max(0, all.length - cap) : 0 });
  }
  return groups;
}
