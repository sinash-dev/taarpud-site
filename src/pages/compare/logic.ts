/** Pure helpers for the Compare page: the four levels, the paired rows, and the sentences. No React, no DOM. */
import { COMPARE, TOPICS, type Cell } from '../../data/compare';
import type { FwId } from '../../data/frameworks';
import { FW_BY_ID } from '../../data/frameworks';

export const LEVEL = ['Not addressed', 'Guidance only', 'Required in some cases', 'Detailed binding rule'];

/** A gap is a topic where framework B is at least this many levels firmer than framework A. */
export const GAP_MIN = 2;

export const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

export interface PairRow {
  id: string;
  label: string;
  a: Cell;
  b: Cell;
  /** B minus A, in levels. Never summed. */
  diff: number;
  gap: boolean;
}

/** One row per topic. Rows with a gap come first (largest gap first), then the others, each group in topic order. */
export function pairRows(a: FwId, b: FwId): PairRow[] {
  const rows = TOPICS.map((t, i) => {
    const ca = COMPARE[t.id][a];
    const cb = COMPARE[t.id][b];
    const diff = cb[0] - ca[0];
    return { i, row: { id: t.id, label: t.label, a: ca, b: cb, diff, gap: diff >= GAP_MIN } as PairRow };
  });
  rows.sort((x, y) => Number(y.row.gap) - Number(x.row.gap) || (x.row.gap && y.row.gap ? y.row.diff - x.row.diff : 0) || x.i - y.i);
  return rows.map((x) => x.row);
}

/** "A: guidance only. B: detailed binding rule." Written on every row, so the marks are never the only carrier. */
export function rowWords(a: number, b: number): string {
  return `A: ${LEVEL[a].toLowerCase()}. B: ${LEVEL[b].toLowerCase()}.`;
}

/** The two sentences about one topic, in the old gap-finder wording. `have` is the framework you already follow (A), `extra` the one that asks more (B). */
export function gapParts(row: PairRow, have: FwId, extra: FwId) {
  return {
    ask: `Under ${FW_BY_ID[extra].short} you must: ${row.b[1]}`,
    have: `Under ${FW_BY_ID[have].short} this is ${LEVEL[row.a[0]].toLowerCase()}${row.a[0] ? `: ${row.a[1]}` : '.'}`,
  };
}

/** The same two sentences for a topic that is not a gap: each framework's own words. */
export function levelSentence(fw: FwId, cell: Cell): string {
  return `Under ${FW_BY_ID[fw].short} this is ${LEVEL[cell[0]].toLowerCase()}${cell[0] ? `: ${cell[1]}` : '.'}`;
}

/** The gap list as plain text for the Copy button (same wording as before the redesign). */
export function gapText(have: FwId, extra: FwId): string {
  const list = pairRows(have, extra).filter((r) => r.gap);
  return list.length
    ? list.map((g) => `${g.label}: under ${FW_BY_ID[extra].short}, ${lowerFirst(g.b[1])} Under ${FW_BY_ID[have].short} this is ${lowerFirst(LEVEL[g.a[0]])}${g.a[0] ? `: ${lowerFirst(g.a[1])}` : '.'}`).join('\n\n')
    : `No topic where ${FW_BY_ID[extra].short} is two or more levels firmer than ${FW_BY_ID[have].short}.`;
}

export interface ProfileCell { id: string; label: string; level: number; word: string }

/** The firmness profile of one framework: one cell per topic, in topic order, from the same table as the strength grid. Never sorted, never added up. */
export function firmnessProfile(fw: FwId): ProfileCell[] {
  return TOPICS.map((t) => {
    const level = COMPARE[t.id][fw][0];
    return { id: t.id, label: t.label, level, word: LEVEL[level] };
  });
}
