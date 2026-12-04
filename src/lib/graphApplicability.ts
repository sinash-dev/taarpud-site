/**
 * Which Obligation Graph duties apply to a Classify answer set. Pure. It follows the graph's own
 * engine: the Observatory mapping (answers to a system profile) and its applicability rules
 * (market, role, JSON logic, dates). It never imports the graph JSON; callers pass the bundle.
 */
import jsonLogic from 'json-logic-js';
import type { Answers, Banned } from './classify';
import type { GraphBundle, GraphInstrument, GraphObligation } from './graphCore';

export type Market = 'EU' | 'UK' | 'US-other' | 'CN' | 'KR' | 'SG' | 'other' | 'US-NYC' | 'US-CO';
export type GraphRole = 'provider' | 'deployer' | 'distributor';

export interface SystemProfile {
  markets: Market[];
  roles: GraphRole[];
  prohibitedPractices: Banned[];
  safetyComponentOfRegulatedProduct: Answers['product'];
  annexIIIArea: Answers['area'];
  essentialService?: NonNullable<Answers['service']>;
  narrowProceduralTask?: boolean;
  gpai: 'none' | 'uses' | 'provides' | 'provides_systemic';
  interactions: Answers['interact'];
  processesPersonalData: boolean;
  solelyAutomatedDecisions: boolean;
  agentic: boolean;
  consequentialDecisionDomains: string[];
  aedtForHiringOrPromotion: boolean;
  frontierModelDeveloper: boolean;
}

const WHERE_TO_MARKET: Record<Answers['where'][number], Market> = { eu: 'EU', uk: 'UK', us: 'US-other', cn: 'CN', kr: 'KR', sg: 'SG', other: 'other' };
const ROLES: Record<Answers['role'], GraphRole[]> = { provider: ['provider'], deployer: ['deployer'], both: ['provider', 'deployer'], distributor: ['distributor'] };
const GPAI: Record<Answers['gpai'], SystemProfile['gpai']> = { no: 'none', yes: 'provides', systemic: 'provides_systemic' };

/**
 * The engine's list of known practices (PROHIBITED_PRACTICES) is not in the reference copy. The
 * graph's rules test exactly the nine values the classifier offers, so every `Banned` value counts as known.
 */
const KNOWN_PRACTICES: readonly string[] = ['social-scoring', 'emotion-work', 'manipulation', 'vulnerabilities', 'face-scraping', 'biometric-sensitive', 'crime-prediction', 'rbi-police', 'ncii'];

export const WARNING_US = 'US state not specified; refine markets';
export const WARNING_NO_MARKET = 'no market selected; no market-specific obligation will apply';

/** Plain-English text for the warnings above. */
export function warningText(w: string): string {
  if (w === WARNING_US) return 'You chose the US but not a state. State laws in the graph apply only to a named state.';
  if (w === WARNING_NO_MARKET) return 'No place of use was chosen, so no market-specific duty can apply.';
  return w;
}

export function fromAnswers(a: Answers): { profile: SystemProfile; warnings: string[] } {
  const warnings: string[] = [];
  const markets = [...new Set(a.where.map((w) => WHERE_TO_MARKET[w]))];
  if (a.where.includes('us')) warnings.push(WARNING_US);
  if (markets.length === 0) warnings.push(WARNING_NO_MARKET);
  const prohibitedPractices: Banned[] = [];
  for (const b of a.banned) {
    if (KNOWN_PRACTICES.includes(b)) {
      if (!prohibitedPractices.includes(b)) prohibitedPractices.push(b);
    } else warnings.push(`unknown prohibited practice "${b}" ignored`);
  }
  const profile: SystemProfile = {
    markets,
    roles: [...ROLES[a.role]],
    prohibitedPractices,
    safetyComponentOfRegulatedProduct: a.product,
    annexIIIArea: a.area,
    ...(a.service !== undefined ? { essentialService: a.service } : {}),
    ...(a.narrow !== undefined ? { narrowProceduralTask: a.narrow === 'yes' } : {}),
    gpai: GPAI[a.gpai],
    interactions: [...a.interact],
    processesPersonalData: a.personal === 'yes',
    solelyAutomatedDecisions: a.automated === 'yes',
    agentic: a.agent === 'yes',
    consequentialDecisionDomains: [],
    aedtForHiringOrPromotion: false,
    frontierModelDeveloper: false,
  };
  return { profile, warnings };
}

export interface Applicable {
  obligation: GraphObligation;
  instrument: GraphInstrument;
  status: 'in_effect' | 'upcoming';
  contexts: { market: string; role: string }[];
}

type Source = Pick<GraphBundle, 'instruments' | 'obligations'>;

/** `markets: ['*']` marks a voluntary framework. None is opted in here, so it never matches. */
function marketMatches(i: GraphInstrument, market: string): boolean {
  if (i.markets.length === 1 && i.markets[0] === '*') return false;
  return i.markets.includes(market);
}

function roleMatches(o: GraphObligation, role: string): boolean {
  return o.roles.includes(role) || o.roles.includes('any');
}

const cmp = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

/** Obligations that apply to `profile` on `today` (YYYY-MM-DD). Sorted by instrument, date, id. */
export function applicableObligations(profile: SystemProfile, today: string, source: Source): Applicable[] {
  const instruments = new Map(source.instruments.map((i) => [i.id, i]));
  const out: Applicable[] = [];
  for (const o of source.obligations) {
    if (o.effectiveUntil !== undefined && o.effectiveUntil <= today) continue;
    const instrument = instruments.get(o.instrumentId);
    if (!instrument) throw new Error(`obligation "${o.id}" references unknown instrument "${o.instrumentId}"`);
    const contexts: Applicable['contexts'] = [];
    for (const market of profile.markets) {
      if (!marketMatches(instrument, market)) continue;
      for (const role of profile.roles) {
        if (!roleMatches(o, role)) continue;
        if (jsonLogic.truthy(jsonLogic.apply(o.appliesWhen, { s: profile, market, role }))) contexts.push({ market, role });
      }
    }
    if (contexts.length === 0) continue;
    out.push({ obligation: o, instrument, status: o.effectiveFrom <= today ? 'in_effect' : 'upcoming', contexts });
  }
  return out.sort((x, y) => cmp(x.instrument.id, y.instrument.id) || cmp(x.obligation.effectiveFrom, y.obligation.effectiveFrom) || cmp(x.obligation.id, y.obligation.id));
}

export interface InstrumentGroup { instrument: GraphInstrument; items: Applicable[]; inEffect: number; upcoming: number }

/** Keeps the order of `items`, so groups follow the instrument sort. */
export function groupByInstrument(items: Applicable[]): InstrumentGroup[] {
  const groups: InstrumentGroup[] = [];
  for (const it of items) {
    let g = groups.find((x) => x.instrument.id === it.instrument.id);
    if (!g) groups.push((g = { instrument: it.instrument, items: [], inEffect: 0, upcoming: 0 }));
    g.items.push(it);
    if (it.status === 'in_effect') g.inEffect++;
    else g.upcoming++;
  }
  return groups;
}

const MARKET_NAME: Record<string, string> = { EU: 'the EU', UK: 'the UK', 'US-other': 'the US', CN: 'China', KR: 'South Korea', SG: 'Singapore', other: 'other places' };

/** Markets that at least one binding instrument names. `*` (voluntary frameworks) is not a market. */
export function coveredMarkets(instruments: readonly GraphInstrument[]): Set<string> {
  return new Set(instruments.flatMap((i) => i.markets).filter((m) => m !== '*'));
}

/** Plain-English names of chosen markets the graph has no instruments for. The US is left to its own note. */
export function uncoveredMarketNames(markets: readonly Market[], instruments: readonly GraphInstrument[]): string[] {
  const covered = coveredMarkets(instruments);
  return markets.filter((m) => m !== 'US-other' && !covered.has(m)).map((m) => MARKET_NAME[m] ?? m);
}

/** Short names of the US state and city laws in the graph, from instruments whose markets start with `US-`. */
export function usStateLaws(instruments: readonly GraphInstrument[]): string[] {
  return instruments.filter((i) => i.markets.some((m) => m.startsWith('US-') && m !== 'US-other')).map((i) => i.shortName);
}
