/** Route path (without the language prefix) to page. "/404" is the not-found page. */
import type { ComponentType } from 'react';
import { type Lang, splitLang } from '../i18n';
import { CrashTest } from './CrashTest';
import { DealUnblocker } from './DealUnblocker';
import { DeScopingSprint } from './DeScopingSprint';
import { Guide } from './Guide';
import { Home } from './Home';
import { Legal } from './Legal';
import { NotFound } from './NotFound';
import { ShadowAI } from './ShadowAI';

export const PAGES: Record<string, ComponentType<{ lang: Lang }>> = {
  '/': Home,
  '/de-scoping-sprint': DeScopingSprint,
  '/deal-unblocker': DealUnblocker,
  '/crash-test': CrashTest,
  '/shadow-ai': ShadowAI,
  '/guide': Guide,
  '/legal': Legal,
  '/404': NotFound,
};

/** For lib/pageTransition.ts: every page is in the main bundle, so it is there at once. */
export const loadPage = (path: string) => Promise.resolve(PAGES[splitLang(path).page] ?? PAGES['/404']);
