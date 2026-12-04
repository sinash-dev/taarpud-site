import { useSyncExternalStore } from 'react';
import { Icon } from '../../components/companies/icons';
import type { IconName } from '../../components/companies/types';
import { Path, type PathNode } from '../../components/stage';
import { setLens } from '../../lib/lens';
import { url } from '../../lib/util';
import { pathStateOf, type StepState } from './startLogic';
import './startPath.css';

export interface StartStep { t: string; d: string; to: string; lens?: 'eu'; icon?: IconName }

/** From 1200 px a role's steps run across; below that they run down. */
const WIDE = '(min-width: 1200px)';
function useWide(): boolean {
  return useSyncExternalStore(
    (cb) => {
      if (typeof matchMedia !== 'function') return () => {};
      const m = matchMedia(WIDE);
      m.addEventListener('change', cb);
      return () => m.removeEventListener('change', cb);
    },
    () => (typeof matchMedia === 'function' ? matchMedia(WIDE).matches : false),
    () => false,
  );
}

/** The label of a step: its icon, then the link (the link keeps the `start-step` class the page has always had). */
export function stepLabel(s: StartStep, withIcon = true) {
  return (
    <span className="start-lab">
      {withIcon && s.icon && <span className="start-ico" aria-hidden="true"><Icon name={s.icon} size={20} /></span>}
      <a href={url(s.to)} className="start-step" onClick={() => { if (s.lens) setLens(s.lens); }}>{s.t}</a>
    </span>
  );
}

/** The nodes of a path: the step's text is the node's line under the label. `states` makes it a progress path. */
export function stepNodes(steps: readonly StartStep[], states?: readonly StepState[], withIcon = true): PathNode[] {
  return steps.map((s, i) => ({
    id: s.t,
    label: stepLabel(s, withIcon),
    meta: s.d,
    ...(states ? { state: pathStateOf(states[i] ?? 'open') } : {}),
  }));
}

/** The main steps: done, next and to do come from the register in this browser. */
export function MainPath({ steps, states, label }: { steps: readonly StartStep[]; states: readonly StepState[]; label: string }) {
  return <Path className="start-steps start-path" label={label} nodes={stepNodes(steps, states)} />;
}

/** One role's steps in order: across from 1200 px, down below. Numbers, not states: nothing here is done or to do. */
export function RolePath({ steps, label }: { steps: readonly StartStep[]; label: string }) {
  const wide = useWide();
  return <Path className="start-list start-path start-path--seq" variant="sequence" orientation={wide ? 'horizontal' : 'vertical'} label={label} nodes={stepNodes(steps, undefined, false)} />;
}
