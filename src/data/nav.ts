/** Site navigation (light: no data imports). Labels and groups only: every URL stays (UX spec 3.1, N-01). */
/** The six top entries. 'footer' holds the pages that appear only in the footer. */
export type NavGroup = 'start' | 'check' | 'rules' | 'examples' | 'learn' | 'companies' | 'footer';
export interface NavItem {
  /** route, also used to tell which item is current */
  path: string;
  /** where the link goes when it differs from the route ("/#all-examples") */
  to?: string;
  label: string;
  desc: string;
  group: NavGroup;
  /** old labels and everyday words: search finds the page under them too */
  aliases?: string[];
  /** longer title in the search results, when the short label is not enough there */
  searchLabel?: string;
}
/** A top entry. `to` makes the label itself a link (with the menu on the caret); no `to` means the label only opens the menu. */
export interface NavMenu { group: Exclude<NavGroup, 'footer'>; label: string; to?: string }

export const MENUS: NavMenu[] = [
  { group: 'start', label: 'Start here', to: '/start' },
  { group: 'check', label: 'Check my AI', to: '/register' },
  { group: 'rules', label: 'Rules & standards' },
  { group: 'examples', label: 'Examples' },
  { group: 'learn', label: 'Learn' },
  { group: 'companies', label: 'For companies' },
];
export const MENU_LABEL = Object.fromEntries(MENUS.map((m) => [m.group, m.label])) as Record<Exclude<NavGroup, 'footer'>, string>;

export const NAV: NavItem[] = [
  { path: '/start', label: 'Start here', desc: 'Where to begin for your role', group: 'start', aliases: ['start here'] },

  { path: '/register', label: 'My AI register', desc: 'Your AI systems, rules and to-dos', group: 'check', aliases: ['my AI register'] },
  { path: '/classify', label: 'Classify one AI system', desc: 'A short wizard across all frameworks', group: 'check', aliases: ['classify your system', 'classify'] },
  { path: '/toolkit', label: 'Templates', desc: 'Templates you can download and adapt', group: 'check', aliases: ['toolkit'] },

  { path: '/rules', label: 'All ten frameworks', desc: 'Laws, standards and guides by region', group: 'rules', aliases: ['frameworks', 'all frameworks'] },
  { path: '/rules/eu', label: 'EU AI Act', desc: 'The guide to the EU AI Act', group: 'rules' },
  { path: '/sectors', label: 'Sector guides', desc: 'The rules that matter in your sector', group: 'rules' },
  { path: '/changes', label: 'Rule changes', desc: 'Changes to AI rules, from the Obligation Graph', group: 'rules', aliases: ['what changed', 'changes'] },
  { path: '/compare', label: 'Compare frameworks', desc: 'Frameworks side by side', group: 'rules' },
  { path: '/crosswalk', label: 'Controls crosswalk', desc: 'Controls mapped across ten frameworks', group: 'rules' },
  { path: '/glossary', label: 'Glossary', desc: 'Plain definitions of the terms used here', group: 'rules' },

  { path: '/', to: '/#all-examples', label: 'Worked examples', desc: 'Working simulations of real kinds of AI system', group: 'examples', aliases: ['examples'] },
  { path: '/cases', label: 'Case library', desc: 'Real incidents behind the examples', group: 'examples' },
  { path: '/basics', label: 'AI basics', desc: 'How models work and where risk comes from', group: 'examples', aliases: ['basics', 'the basics'] },

  { path: '/tracks', label: 'Learning tracks', desc: 'Routes through the site by role', group: 'learn' },
  { path: '/quiz', label: 'Quizzes', desc: 'Check what you have learned', group: 'learn' },
  { path: '/certificate', label: 'Certificate', desc: 'A printable record of what you have completed', group: 'learn' },
  { path: '/team', label: 'Team training', desc: 'Plans, links and a record for your team', group: 'learn' },
  { path: '/workshop', label: 'Workshop slides', desc: 'Run a 60-minute session', group: 'learn' },

  { path: '/for-companies', label: 'Which offer fits you', desc: 'Three ways we help companies with AI rules', group: 'companies', searchLabel: 'For companies: which offer fits you', aliases: ['overview', 'for companies: overview'] },
  { path: '/services/assessment', label: 'Cross-market assessment', desc: 'Which rules may apply to your AI, and which controls meet them', group: 'companies' },
  { path: '/trust-kit', label: 'AI Trust Kit', desc: 'Answer customer due-diligence questions and keep a trust page current', group: 'companies' },
  { path: '/api', label: 'Obligation Graph API', desc: 'AI obligations across jurisdictions, as versioned data', group: 'companies' },
  { path: '/pricing', label: 'Pricing', desc: 'Founding prices for the services above', group: 'companies' },

  { path: '/about', label: 'About', desc: 'Who made this and how it is kept accurate', group: 'footer' },
  { path: '/updates', label: 'Site news', desc: 'News about this site', group: 'footer', aliases: ['site updates', 'updates'] },
];
/** Paths of the top-level pages that exist (must match STATIC_PAGES; checked by the integrity test). */
export const LIVE_PATHS = ['/', '/start', '/register', '/sectors', '/team', '/workshop', '/rules', '/compare', '/basics', '/classify', '/cases', '/crosswalk', '/toolkit', '/tracks', '/quiz', '/certificate', '/glossary', '/for-companies', '/services/assessment', '/trust-kit', '/api', '/pricing', '/about', '/changes', '/updates'];
/** Menu entries that point one level below a live page ("/rules/eu" belongs to "/rules"). */
const LIVE_CHILDREN = ['/rules/eu'];
export const liveNav = (group?: NavGroup) => NAV.filter((n) => (!group || n.group === group) && (LIVE_PATHS.includes(n.path) || LIVE_CHILDREN.includes(n.path)));

/** The menu group a page (first URL segment, "" for home) belongs to. Used for the breadcrumb and the open group in the mobile menu. */
const GROUP_OF_PAGE: Record<string, Exclude<NavGroup, 'footer'>> = {
  start: 'start',
  register: 'check', classify: 'check', toolkit: 'check',
  rules: 'rules', sectors: 'rules', changes: 'rules', compare: 'rules', crosswalk: 'rules', glossary: 'rules',
  model: 'examples', lab: 'examples', cases: 'examples', basics: 'examples',
  tracks: 'learn', quiz: 'learn', certificate: 'learn', team: 'learn', workshop: 'learn',
  'for-companies': 'companies', services: 'companies', 'trust-kit': 'companies', api: 'companies', pricing: 'companies',
};
/** Home ("") is "Worked examples" in the menu but has no breadcrumb, so `home` tells which meaning is wanted. */
export const groupOfPage = (page: string, home = false): Exclude<NavGroup, 'footer'> | undefined => (page === '' ? (home ? 'examples' : undefined) : GROUP_OF_PAGE[page]);
