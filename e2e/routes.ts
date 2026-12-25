/** German is tested only on a build that shows it (npm run e2e:de; see SHOW_GERMAN in src/data/site.ts). */
export const GERMAN = process.env.VITE_SHOW_GERMAN === '1';
export const shown = (route: string) => GERMAN || !route.startsWith('de/');
/** for a check that German's longer lines make harder, and that still has to run without German */
export const LONGEST = GERMAN ? 'de/' : '';
export const DIST = process.env.OUT_DIR || 'dist';

export const PAGES = ['', 'shadow-ai/', 'de-scoping-sprint/', 'deal-unblocker/', 'crash-test/', 'guide/', 'legal/'];
export const ROUTES = [...PAGES, ...PAGES.map((p) => `de/${p}`)].filter(shown);
export const slug = (r: string) => r.replace(/\/$/, '').replace(/\//g, '-') || 'home';
