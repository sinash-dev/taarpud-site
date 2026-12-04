import type { ReactNode } from 'react';
import { Icon } from '../companies/icons';
import type { IconName } from '../companies/types';
import './ui.css';

export type StatusTone = 'now' | 'next' | 'check' | 'none' | 'draft';

/** Each tone has its own pattern and icon beside the word, so no state is told by colour alone. */
export const STATUS_ICON: Record<StatusTone, IconName> = { now: 'check', next: 'clock', check: 'question', none: 'info', draft: 'alert' };

/**
 * One label style for every honesty and availability label ("Available now", "Early access", "Draft – not yet
 * reviewed", ...). The word is passed in and is never replaced by a mark. One line, 13 px, no fill inside table cells.
 */
export function Status({ tone, label, title, className }: { tone: StatusTone; label: ReactNode; title?: string; className?: string }) {
  return (
    <span className={['ui-status', `ui-status--${tone}`, className].filter(Boolean).join(' ')} title={title}>
      <Icon name={STATUS_ICON[tone]} size={14} className="ui-status-ico" />
      <span className="ui-status-word">{label}</span>
    </span>
  );
}
