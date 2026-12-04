/** Server entry for the prerender (scripts/postbuild.ts). Pages are imported directly: nothing lazy is rendered here. */
import { renderToString } from 'react-dom/server';
import type { ComponentType } from 'react';
import { Layout } from './App';
import { setServerPath } from './lib/util';
import { CrashTest } from './pages/CrashTest';
import { DeScopingSprint } from './pages/DeScopingSprint';
import { DealUnblocker } from './pages/DealUnblocker';
import { Home } from './pages/Home';
import { Legal } from './pages/Legal';
import { NotFound } from './pages/NotFound';
import { ShadowAI } from './pages/ShadowAI';

const PAGES: Record<string, ComponentType> = {
  '/': Home,
  '/de-scoping-sprint': DeScopingSprint,
  '/deal-unblocker': DealUnblocker,
  '/crash-test': CrashTest,
  '/shadow-ai': ShadowAI,
  '/legal': Legal,
};

/** HTML for the inside of <div id="root"> at a route path ("/", "/crash-test", or "/404" for the not-found page). */
export function render(path: string): string {
  setServerPath(path);
  const Page = PAGES[path] ?? NotFound;
  return renderToString(
    <Layout>
      <Page />
    </Layout>,
  );
}
