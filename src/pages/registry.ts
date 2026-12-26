/** Route path (without the language prefix) to page. "/404" is the not-found page. */
import { type ComponentType, createElement, useEffect, useState } from 'react';
import { type Lang, splitLang } from '../i18n';
import { CrashTest } from './CrashTest';
import { DealUnblocker } from './DealUnblocker';
import { DeScopingSprint } from './DeScopingSprint';
import { Home } from './Home';
import { Legal } from './Legal';
import { NotFound } from './NotFound';
import { ShadowAI } from './ShadowAI';
// in the main style sheet, so the prerendered guide is styled before and without its script
import './guide.css';

type View = ComponentType<{ lang: Lang }>;

/**
 * The guide's script and text are a chunk of their own. main.tsx loads it before it takes over the prerendered page, the
 * prerender provides it directly, and a click inside the site loads it here.
 */
let Guide: View | undefined;
export const provideGuide = (view: View) => { Guide = view; };
const loadGuide = () => import('./Guide').then((m) => provideGuide(m.Guide));

function GuidePage({ lang }: { lang: Lang }) {
  const [, setLoaded] = useState(false);
  useEffect(() => {
    // a chunk that is gone (a new publish): the full page load brings the prerendered guide
    if (!Guide) loadGuide().then(() => setLoaded(true), () => location.reload());
  }, []);
  return Guide ? createElement(Guide, { lang }) : createElement('main', { id: 'main' });
}

export const PAGES: Record<string, ComponentType<{ lang: Lang }>> = {
  '/': Home,
  '/de-scoping-sprint': DeScopingSprint,
  '/deal-unblocker': DealUnblocker,
  '/crash-test': CrashTest,
  '/shadow-ai': ShadowAI,
  '/guide': GuidePage,
  '/legal': Legal,
  '/404': NotFound,
};

/** For main.tsx and lib/pageTransition.ts: what has to be there before a page can be shown at once. */
export const loadPage = (path: string) => (splitLang(path).page === '/guide' && !Guide ? loadGuide() : Promise.resolve());
