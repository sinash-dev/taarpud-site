import { useEffect, useRef, useState } from 'react';
import { ROUTES } from '../data/routes';
import { OBSERVATORY_URL } from '../data/site';
import { setTheme, useTheme } from '../lib/theme';
import { url, useRoute } from '../lib/util';
import { BrandMark } from './BrandMark';

const SALES = new Set(['/', '/deal-unblocker', '/crash-test', '/shadow-ai']);
const LINKS = [
  { id: 'example', label: 'Example' },
  { id: 'process', label: 'Process' },
  { id: 'pricing', label: 'Pricing' },
];

function ThemeIcon({ dark }: { dark: boolean }) {
  return dark ? (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" />
    </svg>
  );
}

export function Header() {
  const { path } = useRoute();
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const route = ROUTES.find((r) => r.path === path);
  const sales = SALES.has(path);
  const prefix = sales ? '' : url('/');
  const cta = route?.cta ?? 'Free scope check';

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); btn.current?.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const close = () => { setOpen(false); btn.current?.focus(); };

  return (
    <header className="site-header">
      <div className="wrap">
        <a className="brand" href={url('/')} aria-label="Tarpud, home">
          <BrandMark />
          <span>Tarpud</span>
        </a>
        <nav className="nav" aria-label="Page sections">
          {LINKS.map((l) => (
            <a key={l.id} className="nav-link" href={`${prefix}#${l.id}`}>{l.label}</a>
          ))}
          <a className="nav-link" href={OBSERVATORY_URL} target="_blank" rel="noopener">AI Risk Explorer&nbsp;↗</a>
        </nav>
        <div className="header-actions">
          <button
            type="button" className="theme-toggle" aria-pressed={theme === 'dark'}
            aria-label="Dark theme" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          >
            <ThemeIcon dark={theme === 'dark'} />
          </button>
          <a className="btn" href={`${prefix}#contact`}>{cta}</a>
          <button
            ref={btn} type="button" className="menu-btn" aria-expanded={open} aria-controls="site-drawer"
            aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((o) => !o)}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 8h16M4 16h16" />}
            </svg>
          </button>
        </div>
      </div>
      <div id="site-drawer" className="drawer" data-open={open}>
        {LINKS.map((l) => (
          <a key={l.id} href={`${prefix}#${l.id}`} onClick={close}>{l.label}</a>
        ))}
        <a href={OBSERVATORY_URL} target="_blank" rel="noopener" onClick={close}>AI Risk Explorer&nbsp;↗</a>
        <a className="btn btn-lg" href={`${prefix}#contact`} onClick={close}>{cta}</a>
      </div>
    </header>
  );
}
