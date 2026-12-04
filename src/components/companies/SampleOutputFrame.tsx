import { useId, type ReactNode } from 'react';
import { Icon } from './icons';
import { useScrollable } from './useDeepLink';
import { Status } from '../ui/Status';
import { DraftBadge, IllustrativeBadge } from './Notes';
import type { IconName } from './types';

/**
 * A framed "document" holding sample output: title bar, an "Example output" status and the illustrative
 * badge (always shown). `draft` adds "Draft – not yet reviewed" for content built from Obligation Graph
 * data. `note` fills the "How to read this" slot under the frame, so wide samples keep the full column.
 */
export function SampleOutputFrame({ title, icon = 'window', draft = false, note, noteTitle = 'How to read this', children }: {
  title: string; icon?: IconName; draft?: boolean; note?: ReactNode; noteTitle?: string; children: ReactNode;
}) {
  const id = useId();
  const { ref, tabIndex } = useScrollable<HTMLDivElement>();
  return (
    <div className="fc-sample">
      <div className={`fc-sample-in${note ? ' has-note' : ''}`}>
      <figure className="fc-frame" aria-labelledby={`${id}-t`}>
        <figcaption className="fc-frame-bar">
          <Icon name={icon} size={18} className="fc-frame-ico" />
          <span className="fc-frame-title" id={`${id}-t`}>{title}</span>
          <span className="fc-frame-flags">
            <Status tone="none" label="Example output" />
            <IllustrativeBadge />
            {draft && <DraftBadge />}
          </span>
        </figcaption>
        <div className="fc-frame-body" role="region" aria-labelledby={`${id}-t`} ref={ref} tabIndex={tabIndex}>{children}</div>
      </figure>
      {note && (
        <aside className="fc-howto" aria-label={`${noteTitle}: ${title}`}>
          <p className="fc-howto-t"><Icon name="info" size={16} />{noteTitle}</p>
          <div className="fc-howto-b">{note}</div>
        </aside>
      )}
      </div>
    </div>
  );
}
