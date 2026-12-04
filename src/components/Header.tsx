import { availableLocales, type Locale } from '../i18n/locales';
import { setTheme, useTheme } from '../lib/theme';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Lens } from '../data/frameworks';
import { FW_LIST, FW_LIST_BY_ID } from '../data/fwList';
import { fwColor } from '../data/fwKind';
import { MENUS, groupOfPage, liveNav, type NavItem, type NavMenu } from '../data/nav';
import { setLens, useLens } from '../lib/lens';
import { useGraphChanged } from '../lib/useGraphSeen';
import { isMac, openSearch } from '../lib/searchStore';
import { url, useRoute } from '../lib/util';
import { BrandBy } from './Brand';
import { Link } from './Link';
import { Icon } from './companies/icons';

const preload = () => { void import('./Search'); };

/** Pages that react to the "View through" lens (the only ones that use useLens): the examples map, example pages and framework guides. */
export const LENS_PAGES = ['', 'model', 'lab', 'rules'];
const LENS_HELP = 'Show how one framework classifies everything';

const NEW_TEXT = 'Changed since your last visit';
const CHANGES_PATH = '/changes';

/** Is this menu item the page being shown? An item below a page ("/rules/eu") is current only on its own page. */
const isCurrent = (path: string, page: string, param?: string) => {
  const [, seg, sub] = path.split('/');
  if (path === '/') return page === '';
  return page === seg && (sub ? param === sub : seg !== 'rules' || !param);
};
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const CARET = <Icon name="chevron" size={14} />;

/** language switch; hidden until a second language is published (or preview mode is on) */
function LanguageSwitch() {
  const { hash, locale } = useRoute();
  const langs = availableLocales();
  if (langs.length < 2) return null;
  return (
    <label className="lang-switch">
      <span className="sr-only">Language</span>
      <select value={locale} onChange={(e) => { location.href = url(hash + location.search, e.target.value as Locale); }}>
        {langs.map((l) => <option key={l.code} value={l.code} lang={l.tag}>{l.native}</option>)}
      </select>
    </label>
  );
}

/** day/night switch; the label says what pressing it will do */
function ThemeToggle() {
  const t = useTheme();
  const next = t === 'dark' ? 'light' : 'dark';
  return (
    <button className="icon-btn theme-btn" onClick={() => setTheme(next)} aria-label={`Switch to ${next} theme`} title={`Switch to ${next} theme`}>
      <Icon name={t === 'dark' ? 'sun' : 'moon'} size={20} />
    </button>
  );
}

function LensSelect({ id }: { id: string }) {
  const lens = useLens();
  return (
    <label className="lens" htmlFor={id} data-tour="lens" title={LENS_HELP}>
      <span>View through</span>
      <select id={id} value={lens} onChange={(e) => setLens(e.target.value as Lens)}>
        <option value="all">All frameworks</option>
        {FW_LIST.map((f) => <option key={f.id} value={f.id}>{f.short}</option>)}
      </select>
    </label>
  );
}

/**
 * One top entry with a menu (WAI-ARIA disclosure): a button and a list of links; Esc closes, arrows move, and the
 * menu closes when focus leaves it. With `menu.to` the label is a link of its own and the menu sits on the caret.
 */
function Menu({ menu, items, page, param }: { menu: NavMenu; items: NavItem[]; page: string; param?: string }) {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const on = groupOfPage(page) === menu.group;
  const id = `menu-${slug(menu.label)}`;
  const changed = useGraphChanged(page === 'changes') && items.some((i) => i.path === CHANGES_PATH);

  useEffect(() => { setOpen(false); }, [page]);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  const links = () => Array.from(box.current?.querySelectorAll<HTMLAnchorElement>('.menu-pop a') ?? []);
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape' && open) { e.preventDefault(); setOpen(false); btn.current?.focus(); return; }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    if (!open) { setOpen(true); setTimeout(() => links()[0]?.focus(), 0); return; }
    const l = links();
    const i = l.indexOf(document.activeElement as HTMLAnchorElement);
    const n = e.key === 'ArrowDown' ? (i + 1) % l.length : (i - 1 + l.length) % l.length;
    l[n]?.focus();
  };
  // Tab (or a click) that moves focus out of the menu closes it; a null target (the window lost focus) leaves it open
  const onBlur = (e: React.FocusEvent) => {
    const to = e.relatedTarget as Node | null;
    if (open && to && !e.currentTarget.contains(to)) setOpen(false);
  };

  if (!items.length) return null;
  const dot = changed && <><span className="nav-dot" aria-hidden /><span className="sr-only">. {NEW_TEXT} in Rule changes</span></>;
  return (
    <div className={`menu ${on ? 'on' : ''} ${menu.to ? 'menu-split' : ''}`} ref={box} onKeyDown={onKey} onBlur={onBlur}>
      {menu.to ? (
        <>
          <a className="nav-link" href={url(menu.to)} aria-current={isCurrent(menu.to, page, param) ? 'page' : undefined}>{menu.label}</a>
          <button ref={btn} className="nav-btn nav-caret" aria-expanded={open} aria-controls={open ? id : undefined} aria-label={`${menu.label} menu`} onClick={() => setOpen((o) => !o)}>
            <span className={`caret ${open ? 'up' : ''}`} aria-hidden>{CARET}</span>{dot}
          </button>
        </>
      ) : (
        <button ref={btn} className="nav-btn" aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => setOpen((o) => !o)}>
          {menu.label} <span className={`caret ${open ? 'up' : ''}`} aria-hidden>{CARET}</span>{dot}
        </button>
      )}
      <AnimatePresence>
        {open && (
          <motion.div id={id} className="menu-pop" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.12 }}>
            <ul>
              {items.map((i) => (
                <li key={i.path}>
                  <Link to={i.to ?? i.path} aria-current={isCurrent(i.path, page, param) ? 'page' : undefined} onClick={() => setOpen(false)}>
                    <span className="menu-t">{i.label}{i.path === CHANGES_PATH && changed && <span className="pill nav-new">{NEW_TEXT}</span>}</span>
                    <span className="menu-d">{i.desc}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const visible = (el: HTMLElement) => el.getClientRects().length > 0;

/** The sheet's contents: search first, then the six entries as accordions (WAI-ARIA), the current group open. */
function SheetBody({ page, param, onClose }: { page: string; param?: string; onClose: () => void }) {
  const theme = useTheme();
  const nextTheme = theme === 'dark' ? 'light' : 'dark';
  const changed = useGraphChanged(page === 'changes');
  const [openGroups, setOpenGroups] = useState<string[]>(() => { const g = groupOfPage(page); return g ? [g] : []; });
  const toggle = (g: string) => setOpenGroups((o) => (o.includes(g) ? o.filter((x) => x !== g) : [...o, g]));
  return (
    <>
      <div className="sheet-top">
        <span className="sheet-title">Menu</span>
        <button className="icon-btn" onClick={onClose} aria-label="Close menu"><Icon name="close" size={20} /></button>
      </div>
      <button className="btn sheet-search" onClick={() => { onClose(); setTimeout(openSearch, 50); }}><Icon name="search" size={18} />Search the site</button>
      <button className="btn sheet-theme" onClick={() => setTheme(nextTheme)}><Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} />Switch to {nextTheme} theme</button>
      {LENS_PAGES.includes(page) && <><LensSelect id="lens-sheet" /><p className="small muted sheet-help">{LENS_HELP}.</p></>}
      <div className="sheet-lang"><LanguageSwitch /></div>
      <div className="sheet-groups">
        {MENUS.map((m) => {
          const items = liveNav(m.group);
          if (!items.length) return null;
          if (m.group === 'start') {
            const on = isCurrent(items[0].path, page, param);
            return <Link key={m.group} to={m.to ?? items[0].path} className={`sheet-link sheet-start ${on ? 'active' : ''}`} aria-current={on ? 'page' : undefined}>{m.label}</Link>;
          }
          const isOpen = openGroups.includes(m.group);
          const id = `sheet-${slug(m.label)}`;
          const dot = changed && items.some((i) => i.path === CHANGES_PATH);
          return (
            <nav key={m.group} aria-label={m.label} className="sheet-group">
              <h3 className="sheet-h">
                <button className="sheet-acc" aria-expanded={isOpen} aria-controls={id} onClick={() => toggle(m.group)}>
                  <span>{m.label}{dot && <><span className="nav-dot" aria-hidden /><span className="sr-only">. {NEW_TEXT} in Rule changes</span></>}</span>
                  <span className={`caret ${isOpen ? 'up' : ''}`} aria-hidden>{CARET}</span>
                </button>
              </h3>
              <ul id={id} hidden={!isOpen}>
                {items.map((i) => {
                  const on = isCurrent(i.path, page, param);
                  return (
                    <li key={i.path}>
                      <Link to={i.to ?? i.path} className={`sheet-link ${on ? 'active' : ''}`} aria-current={on ? 'page' : undefined}>
                        {i.label}
                        {i.path === CHANGES_PATH && changed && <span className="pill nav-new">{NEW_TEXT}</span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          );
        })}
      </div>
    </>
  );
}

/** Full-height sheet for small screens. Focus is trapped while open. */
function Sheet({ open, onClose, page, param }: { open: boolean; onClose: () => void; page: string; param?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    setTimeout(() => ref.current?.querySelector<HTMLElement>('button, a')?.focus(), 30);
    const body = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = body; prev?.focus?.(); };
  }, [open]);
  useEffect(() => { onClose(); /* close on navigation */ }, [page]); // eslint-disable-line react-hooks/exhaustive-deps

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); onClose(); return; }
    if (e.key !== 'Tab') return;
    // links inside a closed accordion are not on the tab path
    const f = Array.from(ref.current?.querySelectorAll<HTMLElement>('a, button, select') ?? []).filter(visible);
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="sheet-backdrop" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.div
            ref={ref}
            className="sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            onKeyDown={onKey}
            initial={{ x: document.dir === 'rtl' ? '-100%' : '100%' }}
            animate={{ x: 0 }}
            exit={{ x: document.dir === 'rtl' ? '-100%' : '100%' }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            <SheetBody page={page} param={param} onClose={onClose} />
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function LensBar() {
  const lens = useLens();
  const f = lens !== 'all' ? FW_LIST_BY_ID[lens] : null;
  return (
    <AnimatePresence initial={false}>
      {f && (
        <motion.div className="lens-bar" key="lens" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22 }}>
          <div className="wrap">
            <span className="lens-dot" style={{ background: fwColor(f) }} aria-hidden />
            <span>You are viewing everything through <b>{f.name}</b>.</span>
            <Link to={`/rules/${lens}`}>About it</Link>
            <button onClick={() => setLens('all')}>Show all frameworks</button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Collapse the nav to the burger when the header row does not fit, whatever the cause: a narrow window, a wider font,
 * or WCAG text spacing applied by the visitor. Measured, not guessed from a pixel width; re-measured when the window
 * resizes, fonts load, or a part of the row changes size.
 */
function useHeaderFit(row: React.RefObject<HTMLDivElement>) {
  useLayoutEffect(() => {
    const el = row.current;
    if (!el) return;
    let raf = 0;
    const fit = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.removeAttribute('data-compact');
        if (el.scrollWidth > el.clientWidth + 1) el.setAttribute('data-compact', '');
      });
    };
    el.removeAttribute('data-compact');
    if (el.scrollWidth > el.clientWidth + 1) el.setAttribute('data-compact', '');
    window.addEventListener('resize', fit);
    void document.fonts?.ready.then(fit);
    // the parts of the row change size whenever text spacing, fonts or their content change
    const ro = new ResizeObserver(fit);
    for (const part of Array.from(el.children)) ro.observe(part);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', fit); ro.disconnect(); };
  }, [row]);
}

export function Header({ page }: { page: string }) {
  const { param } = useRoute();
  const [sheet, setSheet] = useState(false);
  const [kbd, setKbd] = useState('Ctrl K');
  const row = useRef<HTMLDivElement>(null);
  useHeaderFit(row);
  useEffect(() => { if (isMac()) setKbd('⌘K'); }, []);

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip" href="#main">Skip to content</a>
      <header className="header">
        <div className="wrap header-in" ref={row}>
          <div className="brand-wrap">
            <a href={url('/')} className="brand">AI Risk Explorer</a>
            <BrandBy className="brand-by header-by" />
          </div>
          <nav className="nav" aria-label="Main">
            {MENUS.map((m) => {
              const items = liveNav(m.group);
              if (m.group === 'start') {
                if (!items.length) return null;
                const on = isCurrent(items[0].path, page, param);
                return <a key={m.group} href={url(m.to ?? items[0].path)} className={`nav-link ${on ? 'active' : ''}`} aria-current={on ? 'page' : undefined}>{m.label}</a>;
              }
              return <Menu key={m.group} menu={m} items={items} page={page} param={param} />;
            })}
          </nav>
          <div className="header-right">
            <button className="search-btn" onClick={openSearch} onPointerEnter={preload} onFocus={preload} data-tour="search" aria-keyshortcuts="Control+K Meta+K /">
              <Icon name="search" size={18} /><span className="search-l">Search</span><kbd aria-hidden>{kbd}</kbd>
            </button>
            {LENS_PAGES.includes(page) && <div className="lens-wide"><LensSelect id="lens-header" /></div>}
            <LanguageSwitch />
            <ThemeToggle />
            <button className="icon-btn burger" onClick={() => setSheet(true)} aria-label="Open menu" aria-expanded={sheet}><Icon name="menu" size={22} /></button>
          </div>
        </div>
      </header>
      {LENS_PAGES.includes(page) && <LensBar />}
      <Sheet open={sheet} onClose={() => setSheet(false)} page={page} param={param} />
    </MotionConfig>
  );
}
