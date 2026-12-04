/** Pure helpers for the controls crosswalk: which frameworks are columns by default, and the remembered choice. */
import { cellText, type XCell } from '../../lib/crosswalkGraph';

/** The columns shown on first load; the rest sit behind "Show all". */
export const CORE_IDS = ['eu', 'gdpr', 'nist', 'iso'] as const;
export const SHOW_ALL_KEY = 'are-crosswalk-all';

type Store = Pick<Storage, 'getItem' | 'setItem'> | null | undefined;

/** True when the visitor chose "Show all" earlier. Storage may be blocked or missing: then the default holds. */
export function readShowAll(store?: Store): boolean {
  try {
    const s = store === undefined ? globalThis.localStorage : store;
    return s?.getItem(SHOW_ALL_KEY) === '1';
  } catch {
    return false;
  }
}

export function writeShowAll(on: boolean, store?: Store): void {
  try {
    const s = store === undefined ? globalThis.localStorage : store;
    s?.setItem(SHOW_ALL_KEY, on ? '1' : '0');
  } catch {
    /* storage blocked: the choice lasts for this visit only */
  }
}

/** The framework ids to show as columns. Ids that are not in `allIds` are dropped; an empty result falls back to all. */
export function initialShown<T extends string>(allIds: readonly T[], showAll: boolean): T[] {
  if (showAll) return [...allIds];
  const core = allIds.filter((id) => (CORE_IDS as readonly string[]).includes(id));
  return core.length ? core : [...allIds];
}

/** Label of the button that switches between the default columns and every column. */
export function showAllLabel(total: number, all: boolean, core: number): string {
  return all ? `Show only ${core}` : `Show all ${total}`;
}

/**
 * One sentence of text for a row about the frameworks that are not columns right now, so a screen reader still
 * gets every cell. Empty when nothing is hidden.
 */
export function hiddenSummary(cells: Record<string, XCell>, hidden: readonly { id: string; short: string }[]): string {
  if (!hidden.length) return '';
  return `Also, not shown as columns: ${hidden.map((f) => `${f.short}: ${cells[f.id] ? cellText(cells[f.id]) : 'no mapping'}`).join('. ')}.`;
}

/** The two looks of the crosswalk. The table is the default; the heat view is the same table, coloured by strength. */
export type XwView = 'table' | 'heat';
export const XW_VIEWS: readonly { id: XwView; label: string }[] = [{ id: 'table', label: 'Table' }, { id: 'heat', label: 'Heat' }];

/** The word beside each strength mark in the heat view: filled for 3, half for 2, empty ring for 1, a dash for none. */
export const HEAT_SHAPE = ['dash', 'ring', 'half', 'full'] as const;

/**
 * Where an arrow key moves between cells of the heat view. `grid[r][c]` is true where the cell holds a button.
 * Left and right follow the reading direction (`rtl` swaps them), and skip cells without a button. Null when the key
 * does nothing. Home and End go to the first and last button of the row; with ctrl, of the whole grid.
 */
export function stepCell(key: string, grid: readonly (readonly boolean[])[], r: number, c: number, ctrl = false, rtl = false): [number, number] | null {
  const right = rtl ? 'ArrowLeft' : 'ArrowRight';
  const left = rtl ? 'ArrowRight' : 'ArrowLeft';
  const row = grid[r] ?? [];
  const along = (from: number, d: 1 | -1): number => { for (let i = from + d; i >= 0 && i < row.length; i += d) if (row[i]) return i; return -1; };
  const across = (d: 1 | -1): [number, number] | null => { for (let i = r + d; i >= 0 && i < grid.length; i += d) if (grid[i]?.[c]) return [i, c]; return null; };
  switch (key) {
    case right: { const i = along(c, 1); return i < 0 ? null : [r, i]; }
    case left: { const i = along(c, -1); return i < 0 ? null : [r, i]; }
    case 'ArrowDown': return across(1);
    case 'ArrowUp': return across(-1);
    case 'Home': case 'End': {
      const end = key === 'End';
      if (ctrl) {
        for (let i = end ? grid.length - 1 : 0; i >= 0 && i < grid.length; i += end ? -1 : 1) {
          const j = end ? grid[i].lastIndexOf(true) : grid[i].indexOf(true);
          if (j >= 0) return [i, j];
        }
        return null;
      }
      const j = end ? row.lastIndexOf(true) : row.indexOf(true);
      return j < 0 ? null : [r, j];
    }
    default: return null;
  }
}
