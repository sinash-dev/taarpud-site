import { useEffect, useRef, useState } from 'react';
import { ROUTES } from '../data/routes';
import { OBSERVATORY_URL } from '../data/site';
import { url, useRoute } from '../lib/util';
import { BrandMark } from './BrandMark';

const SALES = new Set(['/', '/deal-unblocker', '/crash-test', '/shadow-ai']);
const LINKS = [
  { id: 'example', label: 'Example' },
  { id: 'process', label: 'Process' },
  { id: 'pricing', label: 'Pricing' },
];

export function Header() {
  const { path } = useRoute();
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const route = ROUTES.find((r) => r.path === path);
  const sales = SALES.has(path);
  const prefix = sales ? '' : url('/');
  const cta = route?.cta ?? 'Free scope check';
  const home = path === '/';
  // True in the SSR output for "/" (no white flash); after hydration an observer on #hub clears it once the hub has scrolled away.
  const [hubVisible, setHubVisible] = useState(true);
  const overHero = home && hubVisible;

  useEffect(() => {
    if (!home) return;
    const hub = document.getElementById('hub');
    if (!hub || typeof IntersectionObserver === 'undefined') return;
    // The header (64px) is over the hub's top; it turns solid once the hub no longer reaches under it.
    const io = new IntersectionObserver(([e]) => setHubVisible(e.isIntersecting), { rootMargin: '-64px 0px 0px 0px' });
    io.observe(hub);
    return () => io.disconnect();
  }, [home]);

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
    <header className="site-header" data-home={home ? 'true' : undefined} data-over-hero={overHero ? 'true' : 'false'}>
      <div className="wrap">
        <a className="brand" href={url('/')} aria-label="Taarpud, home">
          <BrandMark />
          <span>Taarpud</span>
        </a>
        <nav className="nav" aria-label="Page sections">
          {LINKS.map((l) => (
            <a key={l.id} className="nav-link" href={`${prefix}#${l.id}`}>{l.label}</a>
          ))}
          <a className="nav-link" href={OBSERVATORY_URL} target="_blank" rel="noopener">AI Risk Explorer&nbsp;↗</a>
        </nav>
        <div className="header-actions">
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
