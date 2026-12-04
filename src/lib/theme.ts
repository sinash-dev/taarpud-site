/**
 * Light and dark theme. Light is the default. index.html sets data-theme before the first paint
 * (saved choice, otherwise light); this module keeps it in sync.
 */
import { useEffect, useState } from 'react';

export type Theme = 'light' | 'dark';
const KEY = 'tarpud-theme';
const META = { light: '#f5f4f0', dark: '#0f1216' };

const current = (): Theme => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');

function apply(t: Theme) {
  document.documentElement.dataset.theme = t;
  // both media-query variants: once the visitor picks a theme in the page, it wins over the OS setting
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', META[t]));
  window.dispatchEvent(new Event('tarpud-theme'));
}

export function setTheme(t: Theme) {
  try { localStorage.setItem(KEY, t); } catch { /* the choice just will not be remembered */ }
  apply(t);
}

export function useTheme() {
  const [t, setT] = useState<Theme>('light'); // matches the prerendered HTML; the effect below picks up the real theme
  useEffect(() => {
    const h = () => setT(current());
    window.addEventListener('tarpud-theme', h);
    apply(current()); // also syncs the theme-color meta tag
    return () => window.removeEventListener('tarpud-theme', h);
  }, []);
  return t;
}

/** inline script for index.html: runs before the page paints, so there is no flash of the wrong theme */
export const THEME_BOOT = `(function(){var t;try{t=localStorage.getItem('${KEY}')}catch(e){}if(t!=='light'&&t!=='dark'){t='light'}document.documentElement.setAttribute('data-theme',t)})();`;
