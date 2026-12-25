/**
 * Deal Unblocker: one block is one question of the buyer; eight more blocks are the evidence each topic rests on.
 * 0 the sheet as it is today, 1 sorted by topic, 2 two topics answered, 3 most, 4 all, on their evidence,
 * 5 done, with the disclosed gaps still split. Pure: no three, no DOM.
 */
import { CELLS, type CellStatus, DOMAINS, summarize } from '../../data/dealUnblocker';
import { rng } from '../../lib/util';
import { type Spot, absent, blend, blendView, span, stepOf, uncrossed, viewOf } from './descope';
import { type Block, COLORS, type Frame, ease, mix, mixColor } from './scene';
import type { Mark, PageScene } from './types';

export const QUESTIONS = CELLS.length;
export const TOPICS = DOMAINS.length;

/* ---------- places ---------- */
/** today's sheet: rows and columns in no order of topic */
const COLS = 13;
const PITCH = 1.05;
const ROWS = Math.ceil(QUESTIONS / COLS);
const SHEET: readonly Spot[] = (() => {
  const rand = rng(29);
  const slot = CELLS.map((_, i) => i);
  for (let i = slot.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [slot[i], slot[j]] = [slot[j], slot[i]];
  }
  return slot.map((n) => ({ x: (n % COLS - (COLS - 1) / 2) * PITCH, z: (Math.floor(n / COLS) - (ROWS - 1) / 2) * PITCH }));
})();

/** the topics: three to a row, in the order of the data */
const PER_ROW = 3;
const GROUP_COLS = 6;
const COL_PITCH = 0.95;
const ROW_PITCH = 0.9;
/** the base reaches down from the ground: its questions do not move, and the still picture can draw them after it */
const BASE = { w: 6.1, h: 1.6 };
const GAP = 0.8;
const topicRows = Math.ceil(TOPICS / PER_ROW);
export const TOPIC_AT: readonly Spot[] = DOMAINS.map((_, g) => {
  const row = Math.floor(g / PER_ROW);
  const inRow = Math.min(PER_ROW, TOPICS - row * PER_ROW);
  return { x: (g % PER_ROW - (inRow - 1) / 2) * (BASE.w + GAP), z: (row - (topicRows - 1) / 2) * (BASE.w + GAP) };
});
const topicOf = CELLS.map((c) => DOMAINS.indexOf(c.domain));
/** each question's place in its topic, chosen so that the blocks of one topic do not cross on the way */
const SORTED: Spot[] = [];
/** the questions of each topic, row by row from the back */
export const MEMBERS: readonly (readonly number[])[] = DOMAINS.map((_, g) => {
  const list = CELLS.map((_, i) => i).filter((i) => topicOf[i] === g);
  const rows = Math.ceil(list.length / GROUP_COLS);
  const spots = list.map((_, k) => ({
    x: TOPIC_AT[g].x + (k % GROUP_COLS - (GROUP_COLS - 1) / 2) * COL_PITCH,
    z: TOPIC_AT[g].z + (Math.floor(k / GROUP_COLS) - (rows - 1) / 2) * ROW_PITCH,
  }));
  const place = uncrossed(list.map((i) => SHEET[i]), spots);
  const order: number[] = [];
  list.forEach((i, k) => { SORTED[i] = spots[place[k]]; order[place[k]] = i; });
  return order;
});

/* ---------- the form of each status: height, split and outline, so it never rests on colour alone ---------- */
type Look = Pick<Block, 'w' | 'h' | 'split' | 'color' | 'shadow' | 'fill' | 'edge'>;
export function lookOf(status: CellStatus): Look {
  switch (status) {
    case 'answered': return { w: 0.7, h: 0.9, split: 0, color: COLORS.ai, shadow: COLORS.aiShadow, fill: 1, edge: 0.95 };
    case 'gap': return { w: 0.7, h: 1, split: 0.3, color: COLORS.ai, shadow: COLORS.aiShadow, fill: 1, edge: 1 };
    case 'partial': return { w: 0.7, h: 0.8, split: 0.3, color: COLORS.ask, shadow: 0, fill: 1, edge: 1 };
    case 'blocking': return { w: 0.7, h: 1.8, split: 0, color: COLORS.flag, shadow: COLORS.flagShadow, fill: 1, edge: 0.85 };
    default: return { w: 0.7, h: 0.5, split: 0, color: COLORS.outline, shadow: 0, fill: 0, edge: 0.75 };
  }
}

/* ---------- which topics are answered in which state ---------- */
const id = (name: string) => DOMAINS.findIndex((d) => d.id === name);
/** the topics each state fills: role and models, then the answers of day 3, then logging and sub-processors */
const FILLS: readonly number[][] = [[], [], [id('role'), id('prov')], [id('data'), id('sec'), id('ovs'), id('trn')], [id('mon'), id('sub')], []];
const FILLED_AT: readonly number[] = DOMAINS.map((_, g) => FILLS.findIndex((list) => list.includes(g)));
export const statusAt = (state: number, i: number): CellStatus => (state >= FILLED_AT[topicOf[i]] ? CELLS[i].after : CELLS[i].before);

/* ---------- the six settled states: the questions, then one base for each topic ---------- */
function question(state: number, i: number): Block {
  const status = statusAt(state, i);
  const at = state === 0 ? SHEET[i] : SORTED[i];
  const b: Block = { ...at, y: 0, ...lookOf(status) };
  // done: the disclosed gaps stand up and apart from the settled rest
  if (state === 5 && status === 'gap') return { ...b, h: 3.2, w: 0.82, split: 0.42 };
  return b;
}
function base(state: number, g: number): Block {
  if (state < 4) return absent(TOPIC_AT[g].x, TOPIC_AT[g].z);
  return { ...TOPIC_AT[g], y: -BASE.h, w: BASE.w, h: BASE.h, split: 0, color: COLORS.list, shadow: 0, fill: state === 5 ? 0.55 : 0.9, edge: 0.8 };
}
const settled = (state: number): Block[] => [...CELLS.map((_, i) => question(state, i)), ...DOMAINS.map((_, g) => base(state, g))];

/* ---------- between the states ---------- */
/** each topic flies at its own height, low and small, so no two blocks can meet */
const FLIGHT = { h: 0.24, w: 0.46, gap: 0.42 };
function sorting(t: number): Block[] {
  const a = settled(0);
  const b = settled(1);
  const shrink = ease(span(t, 0, 0.12));
  const up = ease(span(t, 0.12, 0.3));
  const across = ease(span(t, 0.3, 0.72));
  const down = ease(span(t, 0.72, 0.9));
  const grow = ease(span(t, 0.9, 1));
  return a.map((from, i) => {
    if (i >= QUESTIONS) return from;
    const to = b[i];
    const high = 0.1 + topicOf[i] * FLIGHT.gap;
    return {
      ...from,
      x: mix(from.x, to.x, across), z: mix(from.z, to.z, across), y: high * up * (1 - down),
      h: mix(mix(from.h, FLIGHT.h, shrink), to.h, grow),
      w: mix(mix(from.w, FLIGHT.w, shrink), to.w, grow),
      split: from.split * (1 - shrink) + to.split * grow,
    };
  });
}

/** the topics of the next state fill row by row, each block lighting as its answer lands */
function filling(s: number, t: number): Block[] {
  const a = settled(s);
  const b = settled(s + 1);
  const topics = FILLS[s + 1];
  return a.map((from, i) => {
    if (i >= QUESTIONS || !topics.includes(topicOf[i])) return from;
    const g = topicOf[i];
    const start = 0.05 + (topics.indexOf(g) / topics.length) * 0.3 + (MEMBERS[g].indexOf(i) / MEMBERS[g].length) * 0.45;
    const k = ease(span(t, start, start + 0.18));
    const out = blend(from, b[i], k);
    const light = Math.sin(Math.PI * k);
    if (light > 0) out.color = mixColor(out.color, COLORS.band, light * 0.6);
    return out;
  });
}

/** the last two topics fill, then the evidence grows in under every topic */
function proving(t: number): Block[] {
  const filled = filling(3, span(t, 0, 0.5));
  const b = settled(4);
  return filled.map((from, i) => {
    if (i < QUESTIONS) return from;
    const g = i - QUESTIONS;
    const k = ease(span(t, 0.3 + g * 0.05, 0.62 + g * 0.05));
    return k === 0 ? from : { ...b[i], y: -BASE.h * k, w: BASE.w * k, h: BASE.h * k };
  });
}

function done(t: number): Block[] {
  const a = settled(4);
  const b = settled(5);
  const k = ease(span(t, 0.1, 0.9));
  return a.map((from, i) => blend(from, b[i], k));
}

const STEPS = [sorting, (t: number) => filling(1, t), (t: number) => filling(2, t), proving, done];
const STATES = STEPS.length + 1;
/** the last two views look down steeply enough that the still picture draws each base under its questions */
const VIEWS = [viewOf(14, 52), viewOf(12, 56), viewOf(12, 56), viewOf(12, 56), viewOf(12, 62), viewOf(12, 62)];

function frame(progress: number): Frame {
  const { s, t } = stepOf(progress, STATES);
  const view = blendView(VIEWS[s], VIEWS[s + 1], t);
  if (t === 0) return { view, blocks: settled(s) };
  if (t === 1) return { view, blocks: settled(s + 1) };
  return { view, blocks: STEPS[s](t) };
}

/* ---------- names ---------- */
/** a block in the middle of a topic's back row */
const topic = (name: string): Mark => ({ block: MEMBERS[id(name)][2], key: `topic-${name}` });
const GAP_BLOCK = CELLS.findIndex((c) => c.after === 'gap');
const gap: Mark = { block: GAP_BLOCK, key: 'gap' };
/** the base under a topic of the front row: its front edge shows below the questions */
const evidence: Mark = { block: QUESTIONS + id('sub'), key: 'evidence' };
const MARKS: readonly (readonly Mark[])[] = [
  // the triage: no labels; the count table beside it, with its small block icons, explains the blocks
  [],
  [topic('role'), topic('data'), topic('prov'), topic('sec')],
  [topic('role'), topic('prov')],
  [topic('data'), topic('sec'), topic('mon'), topic('sub')],
  [evidence, topic('mon'), topic('sub')],
  [gap, evidence],
];

/** what a state's text may count, read from the blocks' statuses */
function numbers(state: number) {
  if (state < 2 || state >= 4) {
    const s = summarize(state < 2 ? 'before' : 'after');
    return { total: QUESTIONS, answered: s.answered - s.gaps, partial: s.partial, blocking: s.blocking, unanswered: s.tbd, gaps: s.gaps };
  }
  const n = (status: CellStatus) => CELLS.filter((_, i) => statusAt(state, i) === status).length;
  return { total: QUESTIONS, answered: n('answered'), partial: n('partial'), blocking: n('blocking'), unanswered: n('tbd'), gaps: n('gap') };
}

export const DEAL_SCENE: PageScene = {
  states: STATES,
  frame,
  marks: (state) => MARKS[state] ?? [],
  numbers: (state) => ({ ...numbers(state), topics: TOPICS }),
};
