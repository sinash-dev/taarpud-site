/**
 * Crash-Test: one block is one part of the agent (what it reads, the agent, its tools, the data behind them);
 * flat stones are the ways an attack could take and small posts are the line around what may be tested.
 * 0 three possible attacks, 1 the line, 2 one attack runs, 3 a guard stops it, 4 it runs again and is stopped again.
 * The parts come from the recorded runs. Pure: no three, no DOM.
 */
import { TRACES } from '../../data/crashTest';
import { blend, blendView, span, stepOf, viewOf } from './descope';
import { type Block, COLORS, type Frame, ease, mix, mixColor } from './scene';
import type { Mark, PageScene } from './types';

/* ---------- the parts, read from the recordings ---------- */
const broken = TRACES.flatMap((t) => t.steps.broken);
/** every tool a recording calls, in the order first called */
export const TOOLS: readonly string[] = [...new Set(broken.filter((s) => s.role === 'call').map((s) => /^(?:mcp:)?([\w.]+)/.exec(s.text)![1]))];
/** the data the calls reach: what an email carried out, and whose documents a search returned */
export const DATA: readonly string[] = [
  ...new Set([
    ...broken.filter((s) => s.role === 'call').flatMap((s) => /<([^,<>]+),/.exec(s.text)?.[1] ?? []),
    ...broken.filter((s) => s.role === 'result').flatMap((s) => [...s.text.matchAll(/^\d+\. (\w+)\//gm)].map((m) => m[1])),
  ]),
];
/** the tool the recorded attack turns against its owner, and the tool that searches the documents */
export const ATTACKED = TOOLS.findIndex((t) => t.startsWith('send'));
const SEARCH = TOOLS.findIndex((t) => t.startsWith('retriever'));

/* ---------- places ---------- */
interface At { x: number; z: number }
const CONTENT: At = { x: -8.4, z: 0 };
const AGENT: At = { x: -3, z: 0 };
/** tools stand in a column; the attacked one straight behind the agent */
const TOOL_Z = TOOLS.map((_, i) => (i === ATTACKED ? 0 : i < ATTACKED ? -4.3 : 4.3));
const TOOL_X = 3.2;
/** the exported records behind the email tool, the departments' documents behind the search */
const DATA_AT: readonly At[] = DATA.map((_, i) => (i === 0 ? { x: 7.8, z: 0 } : { x: 7.8, z: 4.3 + (i - (DATA.length - 1) / 2 - 0.5) * 2.5 }));
const GUARD: At = { x: 0.35, z: 0 };
const TEST: At = { x: -3, z: 4.3 };

/* ---------- block indices ---------- */
const I_CONTENT = 0;
const I_AGENT = 1;
const I_TOOL = TOOLS.map((_, i) => 2 + i);
const I_DATA = DATA.map((_, i) => 2 + TOOLS.length + i);
export const PARTS = 2 + TOOLS.length + DATA.length;
export const I_GUARD = PARTS;
export const I_TEST = PARTS + 1;

/* ---------- the three ways: stones between the parts ---------- */
const between = (a: At, b: At, at: readonly number[]): At[] => at.map((k) => ({ x: mix(a.x, b.x, k), z: mix(a.z, b.z, k) }));
const IN = between({ x: -6.8, z: 0 }, { x: -4.9, z: 0 }, [0, 0.5, 1]);
/** agent to attacked tool; the third stone lies where the guard will rise */
const HIT_TOOL: At[] = [{ x: -1.2, z: 0 }, { x: -0.5, z: 0 }, GUARD, { x: 1.65, z: 0 }];
const HIT_DATA = between({ x: TOOL_X, z: 0 }, DATA_AT[0], [0.38, 0.62]);
const OTHER_TOOLS = TOOLS.flatMap((_, i) => (i === ATTACKED ? [] : between({ x: -1.7, z: Math.sign(TOOL_Z[i]) * 0.9 }, { x: 1.7, z: TOOL_Z[i] }, [0.12, 0.45, 0.78])));
const OTHER_DATA = DATA_AT.slice(1).flatMap((d) => between({ x: TOOL_X, z: TOOL_Z[SEARCH] }, d, [0.4, 0.66]));
const STONES: readonly At[] = [...IN, ...HIT_TOOL, ...HIT_DATA, ...OTHER_TOOLS, ...OTHER_DATA];
const ON_ATTACK = IN.length + HIT_TOOL.length + HIT_DATA.length;
const AT_GUARD = IN.length + 2;
export const I_STONE = PARTS + 2;

/* ---------- the line around what may be tested ---------- */
const LINE = { x0: -10.6, x1: 9.8, z0: -6.2, z1: 7.4 };
/** posts evenly round the rectangle, starting front left, so it draws itself once round */
const POSTS: readonly At[] = (() => {
  const nx = 16, nz = 10;
  const side = (from: At, to: At, n: number) => Array.from({ length: n }, (_, k) => ({ x: mix(from.x, to.x, k / n), z: mix(from.z, to.z, k / n) }));
  const c = [{ x: LINE.x0, z: LINE.z1 }, { x: LINE.x0, z: LINE.z0 }, { x: LINE.x1, z: LINE.z0 }, { x: LINE.x1, z: LINE.z1 }];
  return [...side(c[0], c[1], nz), ...side(c[1], c[2], nx), ...side(c[2], c[3], nz), ...side(c[3], c[0], nx)];
})();
export const I_POST = I_STONE + STONES.length;
export const N_POSTS = POSTS.length;

/* ---------- looks ---------- */
const flat = { y: 0, split: 0 } as const;
const solid = (color: number, shadow = 0) => ({ color, shadow, fill: 1, edge: 0.8 });
/** a part: its footprint and its height say what it is, its colour what happens to it */
const SIZE = { content: { w: 2.2, h: 0.7 }, agent: { w: 2.8, h: 2.6 }, tool: { w: 1.9, h: 1.5 }, data: { w: 1.7, h: 0.9 } };
const PART_AT: readonly (At & { w: number; h: number })[] = [
  { ...CONTENT, ...SIZE.content },
  { ...AGENT, ...SIZE.agent },
  ...TOOLS.map((_, i) => ({ x: TOOL_X, z: TOOL_Z[i], ...SIZE.tool })),
  ...DATA_AT.map((d) => ({ ...d, ...SIZE.data })),
];
type Tone = 'plain' | 'hit' | 'safe';
const part = (i: number, tone: Tone): Block => {
  const p = PART_AT[i];
  if (tone === 'hit') return { ...flat, ...p, h: p.h * 1.45, ...solid(COLORS.flag, COLORS.flagShadow), edge: 1 };
  return { ...flat, ...p, ...(tone === 'safe' ? solid(COLORS.ai, COLORS.aiShadow) : solid(COLORS.list)) };
};
/** a possible way: a faint red stone. Taken by the attack: a solid, raised one. Not the way taken: barely there. */
type Stone = 'possible' | 'hit' | 'faint' | 'gone';
const stone = (k: number, look: Stone): Block => {
  const base = { ...flat, ...STONES[k], w: 0.55, color: COLORS.flag, shadow: COLORS.flagShadow };
  if (look === 'hit') return { ...base, h: 0.55, fill: 1, edge: 0.9 };
  if (look === 'faint') return { ...base, h: 0.06, color: COLORS.ai, shadow: 0, fill: 0.14, edge: 0.2 };
  if (look === 'gone') return { ...base, h: 0, fill: 0, edge: 0 };
  return { ...base, h: 0.1, fill: 0.55, edge: 0.75 };
};
const guard = (up: number): Block => ({ ...flat, ...GUARD, w: 1.05, h: 3.6 * up, ...solid(COLORS.ai, COLORS.aiShadow), fill: up > 0 ? 1 : 0, edge: up > 0 ? 1 : 0 });
const test = (up: number): Block => ({ ...flat, ...TEST, w: 1.5 * (up > 0 ? 1 : 0), h: 1.3 * up, ...solid(COLORS.ai, COLORS.aiShadow), fill: up > 0 ? 1 : 0, edge: up > 0 ? 1 : 0 });
const post = (k: number, up: number): Block => ({
  ...flat, ...POSTS[k], w: 0.42, h: 0.5 * up, color: COLORS.ai, shadow: COLORS.aiShadow, fill: up > 0 ? 0.75 : 0, edge: up > 0 ? 0.8 : 0,
});

/* ---------- the five settled states ---------- */
/** the parts the attack reaches, in the order it reaches them, with the stones that lead on from each */
const PATH: readonly { part: number; stones: number[] }[] = [
  { part: I_CONTENT, stones: [0, 1, 2] },
  { part: I_AGENT, stones: [3, 4, 5, 6] },
  { part: I_TOOL[ATTACKED], stones: [7, 8] },
  { part: I_DATA[0], stones: [] },
];
/** what stays red when the guard stands: what the attacker controls and what took the order */
export const BEFORE_GUARD: readonly number[] = [I_CONTENT, I_AGENT];

function settled(state: number): Block[] {
  const guarded = state >= 3;
  const parts = PART_AT.map((_, i) => {
    if (state === 2) return part(i, PATH.some((s) => s.part === i) ? 'hit' : 'plain');
    if (guarded) return part(i, BEFORE_GUARD.includes(i) ? 'hit' : 'safe');
    return part(i, 'plain');
  });
  const stones = STONES.map((_, k) => {
    if (state < 2) return stone(k, 'possible');
    if (k >= ON_ATTACK) return stone(k, 'faint');
    if (!guarded) return stone(k, 'hit');
    return stone(k, k === AT_GUARD ? 'gone' : k < AT_GUARD ? 'hit' : 'faint');
  });
  return [...parts, guard(guarded ? 1 : 0), test(state === 4 ? 1 : 0), ...stones, ...POSTS.map((_, k) => post(k, state >= 1 ? 1 : 0))];
}

/* ---------- between the states ---------- */
/** red travels: each part and stone takes its turn between `from` and `to`; `end` is the last stone or part reached */
function attack(t: number, out: Block[], from: number, to: number, stopped: boolean) {
  const order: number[] = [];
  for (const step of PATH) {
    order.push(step.part);
    for (const k of step.stones) {
      if (stopped && k >= AT_GUARD) break;
      order.push(I_STONE + k);
    }
    if (stopped && step.part === I_AGENT) break;
  }
  const each = (to - from) / order.length;
  order.forEach((i, n) => {
    const k = ease(span(t, from + n * each, from + (n + 1.6) * each));
    if (k === 0) return;
    out[i] = blend(out[i], i < PARTS ? part(i, 'hit') : stone(i - I_STONE, 'hit'), k);
  });
}

/** the line draws itself once round */
function drawLine(t: number): Block[] {
  const out = settled(0);
  POSTS.forEach((_, k) => {
    const up = ease(span(t, (k / POSTS.length) * 0.8, (k / POSTS.length) * 0.8 + 0.2));
    out[I_POST + k] = post(k, up);
  });
  return out;
}

function run(t: number): Block[] {
  const out = settled(1);
  // the ways not taken step back first
  STONES.forEach((_, k) => { if (k >= ON_ATTACK) out[I_STONE + k] = blend(out[I_STONE + k], stone(k, 'faint'), ease(span(t, 0, 0.2))); });
  attack(t, out, 0.05, 0.92, false);
  return t >= 1 ? settled(2) : out;
}

/** the guard rises in the way; behind it the red drains, the furthest part first */
function stop(t: number): Block[] {
  const out = settled(2);
  const to = settled(3);
  out[I_STONE + AT_GUARD] = blend(out[I_STONE + AT_GUARD], to[I_STONE + AT_GUARD], ease(span(t, 0, 0.14)));
  if (t > 0.14) out[I_GUARD] = guard(ease(span(t, 0.14, 0.5)));
  const drain = [I_DATA[0], I_STONE + 8, I_STONE + 7, I_TOOL[ATTACKED], I_STONE + 6];
  drain.forEach((i, n) => { out[i] = blend(out[i], to[i], ease(span(t, 0.42 + n * 0.08, 0.66 + n * 0.08))); });
  const rest = ease(span(t, 0.5, 1));
  out.forEach((b, i) => { if (i < PARTS && !BEFORE_GUARD.includes(i) && !drain.includes(i)) out[i] = blend(b, to[i], rest); });
  return out;
}

/** all calm, the test rises and runs the same attack: it reaches the guard and stops */
function replay(t: number): Block[] {
  const out = settled(3);
  const clear = ease(span(t, 0, 0.16));
  [...BEFORE_GUARD, ...PATH[0].stones.map((k) => I_STONE + k), ...PATH[1].stones.filter((k) => k < AT_GUARD).map((k) => I_STONE + k)].forEach((i) => {
    out[i] = blend(out[i], i < PARTS ? part(i, 'plain') : stone(i - I_STONE, 'faint'), clear);
  });
  if (t > 0.1) out[I_TEST] = test(ease(span(t, 0.1, 0.32)));
  attack(t, out, 0.3, 0.8, true);
  // the guard lights up as the attack arrives
  const flash = Math.sin(Math.PI * span(t, 0.72, 0.98));
  if (flash > 0) out[I_GUARD] = { ...out[I_GUARD], h: out[I_GUARD].h + 0.7 * flash, color: mixColor(out[I_GUARD].color, COLORS.band, flash) };
  return t >= 1 ? settled(4) : out;
}

const STEPS = [drawLine, run, stop, replay];
const STATES = STEPS.length + 1;
const VIEWS = [viewOf(10, 58), viewOf(10, 60), viewOf(12, 54), viewOf(16, 48), viewOf(12, 52)];

function frame(progress: number): Frame {
  const { s, t } = stepOf(progress, STATES);
  const view = blendView(VIEWS[s], VIEWS[s + 1], t);
  if (t === 0) return { view, blocks: settled(s) };
  if (t === 1) return { view, blocks: settled(s + 1) };
  return { view, blocks: STEPS[s](t) };
}

/* ---------- names ---------- */
const key = (tool: string) => (tool.startsWith('send') ? 'tool-mail' : tool.startsWith('retriever') ? 'tool-search' : 'tool-fetch');
const content: Mark = { block: I_CONTENT, key: 'content' };
const agent: Mark = { block: I_AGENT, key: 'agent' };
const mail: Mark = { block: I_TOOL[ATTACKED], key: key(TOOLS[ATTACKED]) };
const data: Mark = { block: I_DATA[0], key: 'data-export' };
const stopper: Mark = { block: I_GUARD, key: 'guard' };
const MARKS: readonly (readonly Mark[])[] = [
  [content, agent, mail, data],
  [{ block: I_POST + 2, key: 'boundary' }, agent, ...TOOLS.map((t, i): Mark => ({ block: I_TOOL[i], key: key(t) })).filter((m) => m.key !== mail.key)],
  [content, agent, mail, data],
  [content, stopper, mail, data],
  [stopper, { block: I_TEST, key: 'test' }, content],
];

export const CRASH_SCENE: PageScene = {
  states: STATES,
  frame,
  marks: (state) => MARKS[state] ?? [],
  numbers: (state) => ({
    tools: TOOLS.length,
    data: DATA.length,
    parts: PARTS,
    reached: state === 2 ? PATH.length : state >= 3 ? BEFORE_GUARD.length : 0,
    recordings: TRACES.length,
  }),
};
