import { useEffect, useState } from 'react';
import { HUB_STATUS } from '../../data/hub';
import { prefersReducedMotion } from '../../lib/util';

const EVERY_MS = 3200;

/** The "currently: ..." status line, cycling the hub phrases. Static (first phrase) on the server and under reduced motion. */
export function Ticker({ className = '' }: { className?: string }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const id = window.setInterval(() => setI((n) => (n + 1) % HUB_STATUS.length), EVERY_MS);
    return () => window.clearInterval(id);
  }, []);
  return (
    <p className={`bp-ticker ${className}`.trim()} aria-live="off">
      <span className="bp-ticker-glyph" aria-hidden="true" />
      <span className="sr-only">{HUB_STATUS.join('. ')}</span>
      <span key={i} className="bp-ticker-text" aria-hidden="true">{HUB_STATUS[i]}</span>
    </p>
  );
}
