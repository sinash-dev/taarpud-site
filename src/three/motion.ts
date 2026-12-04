/** "Pause motion" choice for the 3D scenes, kept for the browser session (sessionStorage, may be unavailable). */
export const PAUSE_KEY = 'scene-motion-paused';

export function readPaused(storage?: Pick<Storage, 'getItem'>): boolean {
  try {
    return (storage ?? window.sessionStorage).getItem(PAUSE_KEY) === '1';
  } catch {
    return false;
  }
}

export function writePaused(paused: boolean, storage?: Pick<Storage, 'setItem' | 'removeItem'>): void {
  try {
    const s = storage ?? window.sessionStorage;
    if (paused) s.setItem(PAUSE_KEY, '1');
    else s.removeItem(PAUSE_KEY);
  } catch {
    /* storage blocked: the choice only lasts until the page closes */
  }
}

/** Drops the inertia an orbit control still carries, so Pause stops the scene at once instead of coasting. */
export function haltDamping(c: { enableDamping: boolean; update: () => unknown }): void {
  const d = c.enableDamping;
  c.enableDamping = false;
  c.update();
  c.enableDamping = d;
}

/** Ambient rotation runs only when the visitor has not paused it and focus is not inside the scene. */
export const motionStopped = (paused: boolean, focused: boolean) => paused || focused;
