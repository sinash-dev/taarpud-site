/**
 * Shadow AI opening: one block is one app of the sample list. In front stands the small register ("on your AI register"),
 * behind it the field ("everything else you run", bought and built). 0 the bought apps all look alike, dark; 1 the ones with AI light up light blue,
 * one after the other (a feature arrives with an update); 2 the two that score or judge people rise red.
 * Pure: no three, no DOM.
 */
import { IN_COUNT, SAMPLE_APPS } from '../../data/sample';
import { type Spot, blend, blendView, span, stepOf, viewOf } from './descope';
import { type Block, COLORS, type Frame, ease, lookOf, mixColor } from './scene';
import type { Mark, PageScene } from './types';

/** What the register already lists: the own models that were declared. `bought` below is everything else. */
export const BUILT: readonly string[] = ['Ticket routing model', 'Support triage model', 'Demand forecast'];
const isBuilt = SAMPLE_APPS.map((a) => BUILT.includes(a.name));
/** bought apps with AI: they light up */
export const MISSING: readonly number[] = SAMPLE_APPS.map((_, i) => i).filter((i) => !isBuilt[i] && IN_COUNT.ai(SAMPLE_APPS[i].state));

const COLS = 8;
const PITCH = 1.4;
const bought = SAMPLE_APPS.map((_, i) => i).filter((i) => !isBuilt[i]);
const ROWS = Math.ceil(bought.length / COLS);
const SPOTS: Spot[] = [];
bought.forEach((app, k) => { SPOTS[app] = { x: (k % COLS - (COLS - 1) / 2) * PITCH, z: (Math.floor(k / COLS) - (ROWS - 1) / 2) * PITCH }; });
/** the register stands apart, in front of the field */
const FRONT = (ROWS / 2) * PITCH + 2;
SAMPLE_APPS.map((_, i) => i).filter((i) => isBuilt[i]).forEach((app, k) => { SPOTS[app] = { x: (k - (BUILT.length - 1) / 2) * PITCH, z: FRONT }; });

/** the in-house case that waits for its owner's answer */
const OPEN_CASE = 'Credit limit module';
const DARK = { h: 0.45, split: 0, color: COLORS.none, shadow: 0, fill: 1, edge: 0.5 } as const;
const isFlag = (i: number) => SAMPLE_APPS[i].state === 'flag';

function app(state: number, i: number): Block {
  const at = { ...SPOTS[i], y: 0, w: 0.9 };
  // one meaning per form: built or found is light blue, a red flag is tall and red
  if (isBuilt[i]) return { ...at, ...lookOf('ai') };
  // the third case of the page: an open question, in the form of one
  if (state === 2 && SAMPLE_APPS[i].name === OPEN_CASE) return { ...at, ...lookOf('ask') };
  if (state > 0 && MISSING.includes(i)) return { ...at, ...lookOf(state === 2 && isFlag(i) ? 'flag' : 'ai') };
  return { ...at, ...DARK };
}
const settled = (state: number) => SAMPLE_APPS.map((_, i) => app(state, i));

/** left to right across the field */
const TURN: readonly number[] = [...MISSING].sort((a, b) => SPOTS[a].x - SPOTS[b].x || SPOTS[a].z - SPOTS[b].z);
const FLAGS: readonly number[] = TURN.filter(isFlag);

/** each block that changes does so at its own moment, with a flash on the way */
function between(s: number, t: number, turn: readonly number[], length: number): Block[] {
  const a = settled(s);
  const b = settled(s + 1);
  return a.map((from, i) => {
    const n = turn.indexOf(i);
    if (n < 0) return from;
    const start = (n / Math.max(1, turn.length - 1)) * (1 - length);
    const k = ease(span(t, start, start + length));
    if (k === 0) return from;
    const out = blend(from, b[i], k);
    const light = Math.sin(Math.PI * k);
    if (light > 0) out.color = mixColor(out.color, COLORS.band, light * 0.6);
    return out;
  });
}

const VIEWS = [viewOf(16, 46), viewOf(20, 46), viewOf(20, 42)];

const named = (name: string) => SAMPLE_APPS.findIndex((a) => a.name === name);

function frame(progress: number): Frame {
  const { s, t } = stepOf(progress, VIEWS.length);
  const view = blendView(VIEWS[s], VIEWS[s + 1], t);
  if (t === 0 || t === 1) return { view, blocks: settled(s + t) };
  return { view, blocks: s === 0 ? between(0, t, TURN, 0.3) : between(1, t, [...FLAGS, named(OPEN_CASE)], 0.6) };
}

const built: Mark = { block: named(BUILT[1]), key: 'register' };
const MARKS: readonly (readonly Mark[])[] = [
  [built, { block: bought[bought.length - COLS / 2 - 3], key: 'bought' }],
  [built, { block: named('Procurement chat'), key: 'found-procurement' }],
  [
    { block: named('Meetivar meeting analytics'), key: 'flag-meetivar' },
    { block: named('HR Suite, Talent Match add-on'), key: 'flag-hrsuite' },
    { block: named(OPEN_CASE), key: 'ask-credit' },
  ],
];

export const REGISTER_SCENE: PageScene = {
  states: VIEWS.length,
  frame,
  marks: (state) => MARKS[state] ?? [],
  numbers: (state) => ({
    apps: SAMPLE_APPS.length,
    registered: BUILT.length,
    bought: bought.length,
    lit: state > 0 ? MISSING.length : 0,
    flags: state === 2 ? FLAGS.length : 0,
  }),
};
