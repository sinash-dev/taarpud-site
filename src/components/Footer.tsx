import { useEffect, useState } from 'react';
import { FW_LIST } from '../data/fwList';
import { MENUS, liveNav } from '../data/nav';
import { NEWSLETTER_URL, SITE, fmtDate } from '../data/site';
import { useRoute } from '../lib/util';
import { BrandBy } from './Brand';
import { NewsletterLink } from './Cta';
import { Link } from './Link';
import { startTour } from './Tour';
import { Icon } from './companies/icons';

const GC = 'https://ai-risk-explorer.goatcounter.com';

/** Pages where the visitor is working with a tool: the footer shrinks to one row and keeps its links in a disclosure. */
export const TOOL_PAGES = ['register', 'classify', 'crosswalk', 'compare', 'toolkit'];

type FooterLink = { to: string; label: string; ext?: boolean };

/** One group per menu entry (same names, same order), then About with the footer-only links. */
export function footerGroups(): [string, FooterLink[]][] {
  const groups: [string, FooterLink[]][] = MENUS.filter((m) => m.group !== 'start').map((m) => [m.label, liveNav(m.group).map((n) => ({ to: n.to ?? n.path, label: n.label }))]);
  groups.push([
    'About',
    [
      ...liveNav('footer').map((n) => ({ to: n.path, label: n.label })),
      { to: SITE.repo, label: 'Source on GitHub', ext: true },
      { to: `${SITE.repo}/issues/new?title=Error%20report`, label: 'Report an error', ext: true },
    ],
  ]);
  return groups.filter(([, l]) => l.length);
}

/** Public total from GoatCounter. Hidden if the counter is unavailable. */
function VisitCount() {
  const [n, setN] = useState<string | null>(null);
  useEffect(() => {
    fetch(`${GC}/counter/TOTAL.json`).then((r) => (r.ok ? r.json() : null)).then((d) => d?.count && setN(String(d.count).trim())).catch(() => {});
  }, []);
  return n && n !== '0' ? <span className="mono">{n} visits so far</span> : null;
}

export function Footer() {
  const { page } = useRoute();
  const compact = TOOL_PAGES.includes(page);
  const cols = footerGroups();
  const count = cols.reduce((n, [, l]) => n + l.length, 0);
  const grid = (
    <div className="footer-grid">
      {cols.map(([h, links]) => (
        <nav key={h} aria-label={h}>
          <div className="footer-h">{h}</div>
          <ul>
            {links.map((l) => (
              <li key={l.to}>{l.ext ? <a href={l.to} target="_blank" rel="noopener noreferrer">{l.label} <Icon name="external" size={16} className="ico-end" /></a> : <Link to={l.to}>{l.label}</Link>}</li>
            ))}
          </ul>
        </nav>
      ))}
    </div>
  );
  return (
    <footer className={`footer ${compact ? 'footer-compact' : ''}`}>
      <div className="wrap">
        <div className="footer-brand">
          <div className="brand">AI Risk Explorer</div>
          <BrandBy />
          <p className="muted">Working simulations of how AI systems fail, and what {FW_LIST.length} governance frameworks say about them.</p>
          <p className="footer-actions">
            <Link to="/start">Start here</Link>
            <button className="link-btn" onClick={startTour}>Take the 60-second tour</button>
            {NEWSLETTER_URL && <NewsletterLink event="footer-newsletter" />}
          </p>
        </div>
        {compact ? (
          <details className="footer-more">
            <summary>All pages and links ({count})</summary>
            {grid}
          </details>
        ) : grid}
        <div className="footer-fine">
          <p>AI Risk Explorer is a training resource. The organisation “Meridian” and the people and headlines in the simulations are fictional; the real cases are summarised from public reporting.</p>
          <p>Legal summaries cover {FW_LIST.length} frameworks, are simplified, and were last reviewed on {fmtDate(SITE.reviewed)}. They are not legal advice; check official sources before relying on them.</p>
          <p className="footer-meta">
            <span>Content <a href={`${SITE.repo}/blob/main/CONTENT_LICENSE.md`} target="_blank" rel="noopener noreferrer">CC BY 4.0</a>, code <a href={`${SITE.repo}/blob/main/LICENSE`} target="_blank" rel="noopener noreferrer">MIT</a></span>
            <VisitCount />
          </p>
        </div>
      </div>
    </footer>
  );
}
