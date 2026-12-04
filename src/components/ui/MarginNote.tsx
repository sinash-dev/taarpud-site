import type { ReactNode } from 'react';
import './ui.css';

/** A short note under a 2 px rule. Put it inside `WithMargin`, so it sits in the right column from 1200 px. */
export function MarginNote({ title, children }: { title: ReactNode; children?: ReactNode }) {
  return (
    <aside className="ui-note">
      <p className="ui-note-t">{title}</p>
      <div className="ui-note-b">{children}</div>
    </aside>
  );
}

/**
 * Lays a block out with its notes in a right column from 1200 px. The notes come first in the DOM, so below 1200 px
 * each note sits directly before the block it belongs to, and a caveat never ends up at the page end.
 */
export function WithMargin({ notes, children, className }: { notes: ReactNode; children?: ReactNode; className?: string }) {
  return (
    <div className={['ui-margin', className].filter(Boolean).join(' ')}>
      <div className="ui-margin-notes">{notes}</div>
      <div className="ui-margin-main">{children}</div>
    </div>
  );
}
