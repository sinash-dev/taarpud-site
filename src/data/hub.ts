/** Copy for the home 3D hub (docs/blueprint-spec.md section 4). Pure data: safe for the server render. */
import { PRICES, fmtEur } from './site';

export const HUB = {
  h1: 'Taarpud is an EU AI Act engineering studio, interested in what you can stop doing.',
  h1Muted: 'Consultants get paid to add AI compliance. We get paid to delete it.',
  topRight: ['EU AI Act engineering', 'Fixed-price sprints, EU-wide'] as const,
  cta: 'Free scope check',
  scroll: 'Scroll',
  navLabel: 'Services',
};

/** The status ticker phrases, cycled every 3.2 s. */
export const HUB_STATUS: readonly string[] = [
  `currently: booking founding sprints at ${fmtEur(PRICES.descopeFounding)}`,
  'currently: deleting obligations, not adding them',
  'currently: turning one high-risk system into six controls',
  'currently: answering buyer questionnaires in five days',
];

export interface HubLabel {
  id: 'sprint' | 'deal' | 'crash' | 'shadow';
  title: string;
  lines: readonly [string, string];
  /** site path, passed through url() by the component */
  href: string;
  /** cell of the voxel map the label anchors to */
  anchor: { row: number; col: number };
  /** which side of the cluster the label sits on */
  side: 'left' | 'right';
  /** upper or lower slot on that side */
  slot: 'upper' | 'lower';
}

export const HUB_LABELS: readonly HubLabel[] = [
  {
    id: 'sprint', title: 'DE-SCOPING SPRINT',
    lines: ['Fewer high-risk obligations.', 'Five days, fixed price.'],
    href: '/#sprint', anchor: { row: 3, col: 3 }, side: 'left', slot: 'upper',
  },
  {
    id: 'deal', title: 'DEAL UNBLOCKER',
    lines: ['Stuck in a buyer questionnaire?', 'Evidence-backed answers in five days.'],
    href: '/deal-unblocker/', anchor: { row: 0, col: 10 }, side: 'right', slot: 'upper',
  },
  {
    id: 'crash', title: 'CRASH TEST',
    lines: ['Break your AI agent before others do.', 'Exploit traces, fixes as diffs.'],
    href: '/crash-test/', anchor: { row: 10, col: 0 }, side: 'left', slot: 'lower',
  },
  {
    id: 'shadow', title: 'SHADOW AI',
    lines: ['Find the AI in tools you already license.', 'A register-ready file in one week.'],
    href: '/shadow-ai/', anchor: { row: 6, col: 10 }, side: 'right', slot: 'lower',
  },
];
