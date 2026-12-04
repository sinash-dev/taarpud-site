import { useEffect, useId, useState, type ReactNode } from 'react';
import { hashId } from './logic';
import './ui.css';

export interface ViewerFrame {
  /** Anchor id of the frame: its deep link. */
  id: string;
  title: string;
  /** The labels this frame carries ("Example output", "Illustrative example – fictional company", ...). Always in the DOM. */
  labels: ReactNode;
  body: ReactNode;
  /** The "How to read this" text for this frame. */
  how?: ReactNode;
}

/**
 * Sample documents one at a time: numbered contents, previous and next, and "Show all". Every frame stays in the
 * DOM (the others are only hidden, and print shows all), carries its own labels, and opens when the URL fragment
 * names it or anything inside it.
 */
export function FrameViewer({ frames, label = 'Sample report frames', howTitle = 'How to read this' }: { frames: ViewerFrame[]; label?: string; howTitle?: string }) {
  const uid = useId();
  const [active, setActive] = useState(0);
  const [all, setAll] = useState(false);
  const [jump, setJump] = useState<string | null>(null);
  const last = frames.length - 1;
  const ids = frames.map((f) => f.id).join('|');

  useEffect(() => {
    const run = () => {
      const id = hashId(location.hash);
      const target = id ? document.getElementById(id) : null;
      if (!target) return;
      const n = frames.findIndex((f) => { const el = document.getElementById(f.id); return !!el && el.contains(target); });
      if (n >= 0) { setActive(n); setJump(frames[n].id); }
    };
    run();
    window.addEventListener('hashchange', run);
    window.addEventListener('popstate', run);
    window.addEventListener('routechange', run);
    return () => {
      window.removeEventListener('hashchange', run);
      window.removeEventListener('popstate', run);
      window.removeEventListener('routechange', run);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids]);

  useEffect(() => {
    if (!jump) return;
    const reduce = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(jump)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    setJump(null);
  }, [jump]);

  const go = (n: number) => { setActive(n); setAll(false); history.replaceState(history.state, '', `#${frames[n].id}`); setJump(frames[n].id); };

  return (
    <div className="ui-fv" data-all={all || undefined}>
      <nav className="ui-fv-nav" aria-label={`${label}, contents`}>
        <ol>
          {frames.map((f, n) => (
            <li key={f.id}>
              <a href={`#${f.id}`} aria-current={!all && n === active ? 'true' : undefined} onClick={(e) => { e.preventDefault(); go(n); }}>
                <span className="ui-fv-n">{n + 1}</span>{f.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <div className="ui-fv-tools no-print" role="group" aria-label={`${label}, controls`}>
        <button type="button" className="btn" disabled={all || active === 0} onClick={() => go(active - 1)}>Previous</button>
        <span className="ui-fv-pos" role="status">{all ? `All ${frames.length} frames` : `Frame ${active + 1} of ${frames.length}`}</span>
        <button type="button" className="btn" disabled={all || active === last} onClick={() => go(active + 1)}>Next</button>
        <button type="button" className="btn ui-fv-all" aria-pressed={all} onClick={() => setAll((a) => !a)}>{all ? 'Show one at a time' : 'Show all'}</button>
      </div>
      {frames.map((f, n) => (
        <section key={f.id} id={f.id} className="ui-fv-frame" aria-labelledby={`${uid}-${n}`} hidden={!all && n !== active}>
          <header className="ui-fv-head">
            <h3 id={`${uid}-${n}`} className="ui-fv-title">{f.title}</h3>
            <div className="ui-fv-labels">{f.labels}</div>
          </header>
          <div className="ui-fv-body">{f.body}</div>
          {f.how != null && (
            <aside className="ui-fv-how" aria-label={`${howTitle}: ${f.title}`}>
              <p className="ui-note-t">{howTitle}</p>
              <div className="ui-note-b">{f.how}</div>
            </aside>
          )}
        </section>
      ))}
    </div>
  );
}
