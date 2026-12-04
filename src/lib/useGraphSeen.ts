import { useEffect, useState } from 'react';
import { liteMeta } from './graphLite';
import { SEEN_EVENT, changedSinceLastVisit, markSeen } from './graphSeen';

/** True when the graph version differs from the one last seen on /changes. Imports only the lite adapter. */
export function useGraphChanged(onChanges: boolean): boolean {
  const [changed, setChanged] = useState(false);
  useEffect(() => {
    const v = liteMeta().graphVersion;
    if (onChanges) { setChanged(false); return; } // the /changes page marks the version as seen
    setChanged(changedSinceLastVisit(v));
    const off = () => setChanged(false);
    window.addEventListener(SEEN_EVENT, off);
    return () => window.removeEventListener(SEEN_EVENT, off);
  }, [onChanges]);
  return changed;
}

/** For the /changes page: whether to show the badge for this visit, then mark the version as seen. */
export function useMarkGraphSeen(): boolean {
  const [was] = useState(() => changedSinceLastVisit(liteMeta().graphVersion));
  useEffect(() => {
    markSeen(liteMeta().graphVersion);
    window.dispatchEvent(new Event(SEEN_EVENT));
  }, []);
  return was;
}
