/** Pure helpers for the pictures on the example page: the harm fingerprint, the coverage matrix, the safeguard stack. No sums, no scores. */
import { FW_BY_ID, type FwId } from '../../data/frameworks';
import { fwEntry } from '../../data/labs';
import { RISKS, STAGES, isCountered } from '../../data/risks';
import type { LabDef, RiskKey } from '../../data/types';
import { reqStatus, type ReqState } from './modelLogic';

/* ---- 1. the fingerprint: eight spokes, one scale (0 to 100), fixed order ---- */

export const FP_SIZE = 280;
export const FP_CENTRE = FP_SIZE / 2;
/** the radius of a score of 100 */
export const FP_RADIUS = 100;
/** where the numbered badge of each spoke sits (outside the largest possible shape) */
export const FP_BADGE_AT = 118;

/** The point of a spoke at a radius, spoke 0 at the top and then clockwise. */
export function spokePoint(i: number, n: number, radius: number): { x: number; y: number } {
  const a = (Math.PI * 2 * i) / n - Math.PI / 2;
  return { x: +(FP_CENTRE + Math.cos(a) * radius).toFixed(2), y: +(FP_CENTRE + Math.sin(a) * radius).toFixed(2) };
}

const clamp = (v: number) => Math.min(100, Math.max(0, v));

/** The `points` of the polygon for a set of scores: every spoke on the same 0 to 100 scale, in the fixed order of RISKS. */
export function polygonPoints(scores: Record<RiskKey, number>): string {
  return RISKS.map((r, i) => { const p = spokePoint(i, RISKS.length, (clamp(scores[r.key]) / 100) * FP_RADIUS); return `${p.x},${p.y}`; }).join(' ');
}

/** The `points` of a ring at one score (a guide, never labelled as a total). */
export const ringPoints = (score: number) => polygonPoints(Object.fromEntries(RISKS.map((r) => [r.key, score])) as Record<RiskKey, number>);

/* ---- 2. the coverage matrix: one column per framework, one cell per requirement ---- */

export interface CoverageCell { ref: string; text: string; state: ReqState | null }
export interface CoverageColumn { id: FwId; short: string; name: string; cells: CoverageCell[] }

/** The same requirements, in the same order, and the same state logic as the text list in "How the rules apply". */
export function coverageColumns(order: FwId[], labId: string, on: Set<string>): CoverageColumn[] {
  return order.map((id) => ({
    id,
    short: FW_BY_ID[id].short,
    name: FW_BY_ID[id].name,
    cells: fwEntry(id, labId).reqs.map(([text, ref, sgs]) => ({ ref: ref ?? '', text, state: reqStatus(sgs, on) })),
  }));
}

/* ---- 3. the safeguard stack: one layer per stage, equal size ---- */

export interface StackFix { id: string; label: string; /** the problem is switched on */ on: boolean; /** and a safeguard handles it */ handled: boolean }
export interface StackItem { id: string; label: string; on: boolean; fixes: StackFix[] }
export interface StackLayer { id: string; label: string; items: StackItem[] }

/** All five stages, always (an empty stage stays in the stack), each with the safeguards of that stage and the problems they counter. */
export function stackLayers(lab: LabDef, s: Set<string>, m: Set<string>): StackLayer[] {
  return STAGES.map((st) => ({
    id: st.id,
    label: st.label,
    items: lab.mitigations.filter((x) => x.stage === st.id).map((mit) => ({
      id: mit.id,
      label: mit.label,
      on: m.has(mit.id),
      fixes: mit.counters.flatMap((c) => {
        const p = lab.stressors.find((x) => x.id === c);
        return p ? [{ id: p.id, label: p.label, on: s.has(p.id), handled: isCountered(lab, p.id, m) }] : [];
      }),
    })),
  }));
}
