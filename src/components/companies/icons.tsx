import type { ReactNode } from 'react';
import type { IconName } from './types';
import './icons.css';

/** Inline line icons: 24-unit drawing grid shown at 20 px by default, 1.5 px stroke at every size, round joins, currentColor, hidden from assistive technology.
 * Always beside a word or inside a control that has its own accessible name. Directional icons mirror in right-to-left. */
const MIRROR = new Set<IconName>(['arrow', 'back', 'chevronRight']);

const PATHS: Record<IconName, ReactNode> = {
  person: <><circle cx="12" cy="8" r="3.6" /><path d="M5 20c.6-3.7 3.4-5.8 7-5.8s6.4 2.1 7 5.8" /></>,
  building: <><path d="M5 20V5.5A1.5 1.5 0 0 1 6.5 4h6A1.5 1.5 0 0 1 14 5.5V20" /><path d="M14 10h3.5A1.5 1.5 0 0 1 19 11.5V20" /><path d="M3.5 20h17" /><path d="M8.5 8h2M8.5 12h2M8.5 16h2" /></>,
  together: <><circle cx="9" cy="8.5" r="3" /><circle cx="16.5" cy="9.5" r="2.5" /><path d="M3.5 19.5c.5-3.2 2.7-5 5.5-5s5 1.8 5.5 5" /><path d="M15 14.8c2.6-.3 4.8 1.2 5.5 4.2" /></>,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  output: <><path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10A.5.5 0 0 1 7 20V3.5Z" /><path d="M14 3.5V8h4" /><path d="m9.5 14.5 2 2 3.5-4" /></>,
  clipboard: <><rect x="6" y="4.5" width="12" height="16" rx="2" /><path d="M9.5 4.5V4a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v.5" /><path d="M9 10h6M9 13.5h6M9 17h3.5" /></>,
  file: <><path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10A.5.5 0 0 1 7 20V3.5Z" /><path d="M14 3.5V8h4" /><path d="M9.5 12.5h5M9.5 16h5" /></>,
  table: <><rect x="4" y="5" width="16" height="14" rx="2" /><path d="M4 10h16M4 14.5h16M10 10v9" /></>,
  chart: <><path d="M4 20V4" /><path d="M4 20h16" /><path d="M8 16v-4M12.5 16V8M17 16v-6" /></>,
  shield: <><path d="M12 3.5 5 6v5.5c0 4.2 2.8 7.4 7 9 4.2-1.6 7-4.8 7-9V6l-7-2.5Z" /><path d="m9.2 12 2 2 3.6-4" /></>,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" /></>,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  chevron: <path d="m6 9.5 6 6 6-6" />,
  link: <><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1" /></>,
  alert: <><path d="M12 4 3.5 19h17L12 4Z" /><path d="M12 10v4M12 16.8v.2" /></>,
  globe: <><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17" /><path d="M12 3.5c2.4 2.4 3.4 5.2 3.4 8.5s-1 6.1-3.4 8.5c-2.4-2.4-3.4-5.2-3.4-8.5S9.6 5.9 12 3.5Z" /></>,
  layers: <><path d="m12 4 8.5 4.5L12 13 3.5 8.5 12 4Z" /><path d="m3.5 12.5 8.5 4.5 8.5-4.5" /><path d="m3.5 16 8.5 4.5 8.5-4.5" /></>,
  mail: <><rect x="3.5" y="5.5" width="17" height="13" rx="2" /><path d="m4 7 8 6 8-6" /></>,
  calendar: <><rect x="4" y="5.5" width="16" height="14.5" rx="2" /><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" /></>,
  route: <><circle cx="6.5" cy="17.5" r="2.2" /><circle cx="17.5" cy="6.5" r="2.2" /><path d="M8.7 17.5H15a3 3 0 0 0 0-6h-6a3 3 0 0 1 0-6h6.3" /></>,
  flag: <><path d="M6 21V4" /><path d="M6 4.5h11l-2 4 2 4H6" /></>,
  key: <><circle cx="8" cy="15" r="3.5" /><path d="m10.6 12.4 8-8M15.5 7.5l2.5 2.5M13.5 9.5l2 2" /></>,
  chat: <><path d="M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5H11l-4.5 3.5V16.5H5A1.5 1.5 0 0 1 3.5 15V7A1.5 1.5 0 0 1 5 5.5Z" /><path d="M8 10h8M8 13h5" /></>,
  question: <><circle cx="12" cy="12" r="8.5" /><path d="M9.6 9.6A2.5 2.5 0 0 1 12 8a2.4 2.4 0 0 1 1 4.6c-.7.4-1 .8-1 1.6" /><path d="M12 16.4v.1" /></>,
  box: <><path d="m12 3.5 8 4v9l-8 4-8-4v-9l8-4Z" /><path d="m4 7.5 8 4 8-4M12 11.5v9" /></>,
  book: <><path d="M5 5.5A1.5 1.5 0 0 1 6.5 4H19v13.5H6.5A1.5 1.5 0 0 0 5 19V5.5Z" /><path d="M5 19a1.5 1.5 0 0 0 1.5 1.5H19v-3" /></>,
  refresh: <><path d="M19.5 12a7.5 7.5 0 0 1-13 5" /><path d="M4.5 12a7.5 7.5 0 0 1 13-5" /><path d="M17.8 3.5v3.8h-3.8M6.2 20.5v-3.8h3.8" /></>,
  lock: <><rect x="5" y="10.5" width="14" height="9.5" rx="2" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" /></>,
  window: <><rect x="3.5" y="5" width="17" height="14" rx="2" /><path d="M3.5 9.5h17" /></>,
  arrow: <path d="M4.5 12h15M13.5 6l6 6-6 6" />,
  back: <path d="M19.5 12h-15M10.5 6l-6 6 6 6" />,
  external: <path d="M7 17 17 7M9 7h8v8" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  menu: <path d="M4.5 7h15M4.5 12h15M4.5 17h15" />,
  sun: <><circle cx="12" cy="12" r="3.8" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" /></>,
  moon: <path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10Z" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  chevronRight: <path d="m9.5 6 6 6-6 6" />,
  cross: <path d="m6.5 6.5 11 11M17.5 6.5l-11 11" />,
  sort: <path d="m8 9.5 4-4 4 4M8 14.5l4 4 4-4" />,
  sortUp: <path d="m7 14.5 5-5 5 5" />,
  sortDown: <path d="m7 9.5 5 5 5-5" />,
  swap: <path d="M5 8h14M15.5 4.5 19 8l-3.5 3.5M19 16H5M8.5 12.5 5 16l3.5 3.5" />,
  partial: <><circle cx="12" cy="12" r="8" /><path d="M12 4a8 8 0 0 1 0 16Z" /></>,
  circle: <circle cx="12" cy="12" r="8" />,
  star: <path d="m12 4 2.4 5 5.4.7-4 3.8 1 5.4L12 16.2 7.2 18.9l1-5.4-4-3.8 5.4-.7L12 4Z" />,
  info: <><circle cx="12" cy="12" r="8.5" /><path d="M12 11v5M12 7.9v.1" /></>,
};

export function Icon({ name, size = 20, className }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg className={['fc-ico', MIRROR.has(name) ? 'fc-ico-dir' : '', className].filter(Boolean).join(' ')} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {PATHS[name]}
    </svg>
  );
}

export const WHO_ICON = { you: 'person', us: 'building', together: 'together' } as const;
export const WHO_LABEL = { you: 'You', us: 'Us', together: 'Together' } as const;

export const ICON_NAMES = Object.keys(PATHS) as IconName[];
