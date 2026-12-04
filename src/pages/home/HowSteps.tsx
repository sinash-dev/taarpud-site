import { useEffect, useRef, useState, type ComponentType } from 'react';
import type { PathNode } from '../../components/stage/Path';
import { url } from '../../lib/util';

type PathProps = { nodes: PathNode[]; label: string; orientation?: 'vertical' | 'horizontal'; variant?: 'progress' | 'sequence'; className?: string };

/**
 * "Your first three steps" as a Path. The Path and its styles load when the steps come within 400 px of the viewport
 * (they sit below the fold and are not needed for the first screen); until then the same steps, words and links show as
 * a plain ordered list. The Path draws its line once on view, as before.
 */
export function HowSteps({ nodes, label }: { nodes: { id: string; label: string; to: string; meta: string }[]; label: string }) {
  const [Path, setPath] = useState<ComponentType<PathProps> | null>(null);
  const box = useRef<HTMLOListElement>(null);
  useEffect(() => {
    let live = true;
    const load = () => { import('../../components/stage/Path').then((m) => { if (live) setPath(() => m.Path); }).catch(() => { /* the plain list stays */ }); };
    const el = box.current;
    if (!el || typeof IntersectionObserver === 'undefined') { load(); return () => { live = false; }; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); load(); } }, { rootMargin: '400px' });
    io.observe(el);
    return () => { live = false; io.disconnect(); };
  }, []);
  if (Path) return <Path className="home-how" variant="sequence" orientation="horizontal" label={label} nodes={nodes} />;
  return (
    <ol ref={box} className="home-how-plain" aria-label={label}>
      {nodes.map((n) => (
        <li key={n.id}>
          <span className="pth-label"><a href={url(n.to)}>{n.label}</a></span>
          <span className="pth-meta">{n.meta}</span>
        </li>
      ))}
    </ol>
  );
}
