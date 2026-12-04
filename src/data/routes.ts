export type RouteMeta = { path: string; title: string; description: string; og: string; cta: string };

export const ROUTES: RouteMeta[] = [
  {
    path: '/',
    title: 'Tarpud — 1-Week High-Risk De-Scoping Sprint',
    description: 'We cut the EU AI Act obligations of one high-risk AI system in a single week, for a fixed price.',
    og: 'home',
    cta: 'Free scope check',
  },
  {
    path: '/deal-unblocker',
    title: '5-Day Enterprise Deal Unblocker',
    description: 'A five-day sprint that answers the AI compliance questions blocking an enterprise deal.',
    og: 'deal-unblocker',
    cta: 'Free questionnaire triage',
  },
  {
    path: '/crash-test',
    title: '1-Week AI Agent & GenAI Crash-Test',
    description: 'A one-week test that tries to break your AI agent or GenAI feature before customers do.',
    og: 'crash-test',
    cta: 'Free threat review',
  },
  {
    path: '/shadow-ai',
    title: '1-Week Shadow AI & LeanIX Register Discovery',
    description: 'A one-week discovery of the AI tools in use across your company, recorded in your LeanIX register.',
    og: 'shadow-ai',
    cta: 'Free sample scan',
  },
  {
    path: '/legal',
    title: 'Impressum & Privacy',
    description: 'Company details, contact information and how we handle personal data.',
    og: 'legal',
    cta: 'Free scope check',
  },
];
