import { useEffect, useState } from 'react';
import { HUB_STATUS } from '../../data/hub';
import { prefersReducedMotion } from '../../lib/util';

const EVERY_MS = 3200;

/** The "currently: ..." status line, cycling the hub phrases. `first` replaces the first phrase. Static (first phrase) on the server and under reduced motion. */
export function Ticker({ className = '', first }: { className?: string; first?: string }) {
  const phrases = first ? [first, ...HUB_STATUS.slice(1)] : HUB_STATUS;
  const [i, setI] = useState(0);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const id = window.setInterval(() => setI((n) => (n + 1) % HUB_STATUS.length), EVERY_MS);
    return () => window.clearInterval(id);
  }, []);
  return (
    <p className={`bp-ticker ${className}`.trim()} aria-live="off">
      <span className="bp-ticker-glyph" aria-hidden="true" />
      <span className="sr-only">{phrases.join('. ')}</span>
      <span key={i} className="bp-ticker-text" aria-hidden="true">{phrases[i]}</span>
    </p>
  );
}
