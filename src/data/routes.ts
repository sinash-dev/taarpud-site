export type RouteMeta = { path: string; title: string; description: string; og: string; cta: string };

export const ROUTES: RouteMeta[] = [
  {
    path: '/',
    title: 'Taarpud — EU AI Act engineering sprints',
    description: 'Fixed-price engineering sprints that make EU AI Act obligations smaller: de-scoping, buyer questionnaires, agent crash-tests and shadow-AI discovery.',
    og: 'home',
    cta: 'Free scope check',
  },
  {
    path: '/de-scoping-sprint',
    title: 'Taarpud — 1-Week EU AI Act High-Risk De-Scoping Sprint',
    description: 'A fixed-price, five-day engineering sprint that re-scopes one high-risk AI system so fewer EU AI Act obligations apply, with the reasoning for each cut.',
    og: 'de-scoping-sprint',
    cta: 'Free scope check',
  },
  {
    path: '/deal-unblocker',
    title: '5-Day Enterprise AI Deal Unblocker',
    description: 'Stalled in an EU enterprise AI questionnaire? Five days to evidence-backed answers, an AI-BOM and a reusable pack for the next buyer. Fixed price.',
    og: 'deal-unblocker',
    cta: 'Free questionnaire triage',
  },
  {
    path: '/crash-test',
    title: '1-Week AI Agent & GenAI Crash-Test',
    description: 'One week of adversarial testing on your staging AI agent or GenAI app: replayable exploit traces and guardrails as code diffs, mapped to OWASP LLM Top 10.',
    og: 'crash-test',
    cta: 'Free threat review',
  },
  {
    path: '/shadow-ai',
    title: '1-Week Shadow AI & LeanIX Register Discovery',
    description: 'Find the AI features hidden in tools you already license. Read-only review of your app inventory, returned as a register-ready file with EU AI Act classes.',
    og: 'shadow-ai',
    cta: 'Free sample scan',
  },
  {
    path: '/legal',
    title: 'Impressum & Privacy',
    description: 'Legal notice (Impressum), contact details and privacy policy for the Taarpud website, including how personal data is handled.',
    og: 'legal',
    cta: 'Free scope check',
  },
];
