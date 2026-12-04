import { CONTACT_EMAIL, LINKEDIN_URL, OBSERVATORY_URL, isPlaceholderEmail } from '../data/site';
import { url, useRoute } from '../lib/util';
import { BrandMark } from './BrandMark';

const SPRINTS = [
  { path: '/', label: '1-Week High-Risk De-Scoping Sprint' },
  { path: '/deal-unblocker', label: '5-Day Enterprise Deal Unblocker' },
  { path: '/crash-test', label: '1-Week AI Agent & GenAI Crash-Test' },
  { path: '/shadow-ai', label: '1-Week Shadow AI & LeanIX Register Discovery' },
];

export function Footer() {
  const { path } = useRoute();
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <div className="footer-brand"><BrandMark /><span>Taarpud</span></div>
            <p className="footer-about">Taarpud — engineering-led AI governance. We cut EU AI Act scope instead of adding paperwork.</p>
            <p>
              {isPlaceholderEmail(CONTACT_EMAIL) ? <span className="mono">{CONTACT_EMAIL}</span> : <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>}
              {LINKEDIN_URL && <> · <a href={LINKEDIN_URL} target="_blank" rel="noopener">LinkedIn&nbsp;↗</a></>}
            </p>
          </div>
          <div>
            <h2>Other focused 1-week sprints</h2>
            <ul>
              {SPRINTS.filter((s) => s.path !== path).map((s) => (
                <li key={s.path}><a href={url(s.path)}>{s.label}</a></li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Open Lab &amp; Legal</h2>
            <ul>
              <li><a href={OBSERVATORY_URL} target="_blank" rel="noopener">AI Risk Explorer — Free Open Lab&nbsp;↗</a></li>
              <li><a href={url('/legal')}>Impressum &amp; Privacy</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-legal">
          <p>Taarpud provides engineering governance analysis, not legal advice. Where a decision needs a lawyer, we say so and work with your counsel.</p>
          <p suppressHydrationWarning>© {new Date().getFullYear()} Taarpud</p>
        </div>
      </div>
    </footer>
  );
}
