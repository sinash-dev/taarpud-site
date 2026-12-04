import { useEffect, useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';

/**
 * Mounts a figure that sits below the first screen only when it is near the viewport (or when the page is printed), and
 * keeps a box of the estimated height in its place until then, so nothing jumps. It is used for pictures that repeat text
 * the page already has. Where there is no IntersectionObserver (and in the server-side tests) it renders at once.
 */
export function LazyFigure({ minBlock, children, margin = '700px 0px' }: { minBlock: number; children: ReactNode; margin?: string }) {
  const [shown, setShown] = useState(() => typeof IntersectionObserver === 'undefined');
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (shown) return;
    const show = () => flushSync(() => setShown(true));
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) show(); }, { rootMargin: margin });
    if (box.current) io.observe(box.current);
    window.addEventListener('beforeprint', show);
    return () => { io.disconnect(); window.removeEventListener('beforeprint', show); };
  }, [shown, margin]);
  if (shown) return <>{children}</>;
  return <div ref={box} aria-hidden="true" style={{ minBlockSize: minBlock }} />;
}
