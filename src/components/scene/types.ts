/** Contract between a page's picture (pure data) and the pinned story that shows it. */
import type { Frame } from './scene';

/** A block that carries a label in a settled state. The page looks the text up by `key`. */
export interface Mark {
  block: number;
  key: string;
}
export interface PageScene {
  /** number of settled states; progress runs from 0 to states - 1 */
  states: number;
  /** Stateless: the same progress gives the same frame, so scrolling back runs it backwards. The number of blocks never changes. */
  frame(progress: number): Frame;
  marks(state: number): readonly Mark[];
  /** numbers a text of this state needs, computed from the data */
  numbers?(state: number): Readonly<Record<string, number>>;
}
