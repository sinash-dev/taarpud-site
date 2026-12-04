/** Pure logic of the one-page print sheet (V-06). No DOM, so the node test environment runs it. */
import { REG_LABEL, STATUS_LABEL, categoryOf, euCell, progressOf, resultOf, sortForReport, summary, type Deadline, type RegCat, type RegSystem } from '../../lib/register';

/** Most systems listed on the sheet; the pages after it have every system in full. */
export const SHEET_ROWS = 10;
/** Categories in the order the register uses: not yet assessed first, then the most restricted. */
export const CAT_ORDER = Object.keys(REG_LABEL) as RegCat[];

export interface SheetRow { id: string; name: string; cat: RegCat; eu: string; status: string; done: number; total: number; assessed: boolean }
export interface SheetModel {
  systems: number;
  unassessed: number;
  counts: { cat: RegCat; label: string; n: number }[];
  done: number;
  total: number;
  next: Deadline[];
  rows: SheetRow[];
  /** systems that do not fit on the sheet */
  more: number;
}

/**
 * Everything the sheet shows, from the same functions as the Markdown report: the order from `sortForReport` (systems
 * not yet assessed first), the next dates from `summary()`, the counts from `progressOf()`. Insertion point
 * `export.board-pack` (src/lib/register.ts): a board-ready pack would start from this model.
 */
export function sheetModel(list: readonly RegSystem[], today = new Date()): SheetModel {
  const ordered = sortForReport(list);
  const all = ordered.map((s): SheetRow => {
    const p = progressOf(s);
    return { id: s.id, name: s.name.replace(/\s+/g, ' ').trim() || 'Unnamed system', cat: categoryOf(s), eu: euCell(s, resultOf(s)), status: STATUS_LABEL[s.status], done: p.done, total: p.total, assessed: s.assessed };
  });
  const n = new Map<RegCat, number>();
  for (const r of all) n.set(r.cat, (n.get(r.cat) ?? 0) + 1);
  return {
    systems: all.length,
    unassessed: all.filter((r) => !r.assessed).length,
    counts: CAT_ORDER.filter((c) => n.has(c)).map((c) => ({ cat: c, label: REG_LABEL[c], n: n.get(c)! })),
    done: all.reduce((a, r) => a + r.done, 0),
    total: all.reduce((a, r) => a + r.total, 0),
    next: summary([...list], today).next,
    rows: all.slice(0, SHEET_ROWS),
    more: Math.max(0, all.length - SHEET_ROWS),
  };
}
