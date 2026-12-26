/** The three offers as three volumes of blocks at one scale: a handful, a whole portfolio, an outline for what is planned. */
import { SAMPLE_APPS } from '../../data/sample';
import { Blocks } from '../scene/Picture';
import { type Block, type Frame, COLORS, FRAME_DEG, bounds, lookOf } from '../scene/scene';

const VIEW = { yaw: 24 * FRAME_DEG, pitch: 38 * FRAME_DEG };
const grid = (cols: number, count: number, look: (i: number) => Omit<Block, 'x' | 'y' | 'z' | 'w'>): Frame => ({
  view: VIEW,
  blocks: Array.from({ length: count }, (_, i) => ({
    x: ((i % cols) - (cols - 1) / 2) * 1.25, y: 0, z: (Math.floor(i / cols) - (Math.ceil(count / cols) - 1) / 2) * 1.25, w: 0.9, ...look(i),
  })),
});
const listed = { h: 0.55, split: 0, color: COLORS.list, shadow: 0, fill: 1, edge: 0.8 };

const VOLUMES: Record<'free' | 'full' | 'watch', Frame> = {
  // one block for each of the 25 applications
  free: grid(5, 25, () => listed),
  full: grid(7, SAMPLE_APPS.length, (i) => lookOf(SAMPLE_APPS[i].state)),
  watch: grid(3, 9, () => ({ h: 0.55, split: 0, color: COLORS.ask, shadow: 0, fill: 0, edge: 0.8 })),
};
const widest = bounds(VOLUMES.full);
const tallest = widest.bottom - widest.top;

export function Volume({ of }: { of: keyof typeof VOLUMES }) {
  const own = bounds(VOLUMES[of]);
  const mid = (own.left + own.right) / 2;
  const half = (widest.right - widest.left) / 2;
  // one box size for all three, their feet on one line
  return <Blocks frame={VOLUMES[of]} box={{ left: mid - half, right: mid + half, top: own.bottom - tallest, bottom: own.bottom }} />;
}
