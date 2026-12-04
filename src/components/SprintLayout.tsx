import type { ReactNode } from 'react';
import type { SprintPage } from '../data/sprintTypes';
import { CONTACT_EMAIL, ctaHref, fmtEur } from '../data/site';
import { url } from '../lib/util';
import './sprint.css';

const num = (i: number) => String(i + 1).padStart(2, '0');
const isExternal = (href: string) => /^https?:\/\//.test(href);

function Kicker({ n, text }: { n: number; text: string }) {
  return (
    <p className="kicker">
      <span className="kicker-n">{num(n)}</span> / {text}
    </p>
  );
}

/* decorative isometric wireframe blocks, echoes the home hub. Hidden under 900px by CSS. */
function HeroArt() {
  const top = (cx: number, cy: number, w: number) => `${cx},${cy - w / 2} ${cx + w},${cy} ${cx},${cy + w / 2} ${cx - w},${cy}`;
  const block = (cx: number, cy: number, w: number, h: number, layers: number) => {
    const l = `M${cx - w},${cy} V${cy + h} L${cx},${cy + h + w / 2} V${cy + w / 2}`;
    const r = `M${cx + w},${cy} V${cy + h} L${cx},${cy + h + w / 2} V${cy + w / 2}`;
    const lines: string[] = [];
    for (let i = 1; i <= layers; i++) {
      const y = (h / (layers + 1)) * i;
      lines.push(`M${cx - w},${cy + y} L${cx},${cy + w / 2 + y} L${cx + w},${cy + y}`);
    }
    return (
      <g key={`${cx}-${cy}`}>
        <polygon points={top(cx, cy, w)} />
        <path d={l} />
        <path d={r} />
        <path d={lines.join(' ')} opacity="0.35" />
      </g>
    );
  };
  return (
    <svg className="sprint-hero-art" viewBox="0 0 320 300" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1" strokeLinejoin="round">
      {block(160, 40, 56, 40, 4)}
      {block(104, 98, 56, 70, 8)}
      {block(216, 98, 56, 24, 3)}
      {block(160, 156, 56, 56, 6)}
      <circle cx="160" cy="40" r="2.5" fill="currentColor" />
      <path d="M160 40 L160 14 H214" strokeOpacity="0.7" />
    </svg>
  );
}

export function SprintLayout({ page, figure }: { page: SprintPage; figure: ReactNode }) {
  const href = ctaHref();
  const cta = href !== '#contact';
  const ext = isExternal(href);
  const { problem, example, process, deliverables, pricing, faq, contact } = page;
  const lab = example.lab;

  return (
    <main id="main" className="sprint">
      {/* hero */}
      <header className="sprint-hero">
        <div className="wrap sprint-hero-grid">
          <div className="sprint-hero-text">
          <p className="sprint-eyebrow">{page.eyebrow}</p>
          <h1 className="sprint-title">{page.title}</h1>
          <p className="lead sprint-lead">{page.lead}</p>
          <div className="sprint-cta">
            <a className="btn btn-lg" href={href} {...(ext ? { target: '_blank', rel: 'noopener' } : {})}>
              {page.freeOffer.label}
              <span aria-hidden="true">→</span>
            </a>
            <p className="sprint-cta-note">{page.freeOffer.note}</p>
          </div>
          </div>
          <HeroArt />
        </div>
        <div className="wrap">
          <ul className="sprint-proof" aria-label="At a glance">
            {page.proof.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      </header>

      {/* 01 problem */}
      <section className="section" aria-labelledby="sp-problem">
        <div className="wrap sprint-split">
          <div>
            <Kicker n={0} text={problem.kicker} />
            <h2 id="sp-problem">{problem.heading}</h2>
            {problem.body.map((b) => (
              <p key={b} className="measure">{b}</p>
            ))}
          </div>
          <ol className="sprint-points">
            {problem.points.map((p) => (
              <li key={p.title}>
                <h3>{p.title}</h3>
                <p>{p.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 02 example */}
      <section className="section" id="example" aria-labelledby="sp-example">
        <div className="wrap">
          <Kicker n={1} text={example.kicker} />
          <h2 id="sp-example">{example.heading}</h2>
          <p className="lead">{example.intro}</p>
          <div className="sprint-figure">{figure}</div>
          {(example.note || lab) && (
            <div className="sprint-example-foot">
              {example.note && <p className="measure">{example.note}</p>}
              {lab && (
                <p>
                  <a href={lab.href} {...(isExternal(lab.href) ? { target: '_blank', rel: 'noopener' } : {})}>
                    {lab.label}{isExternal(lab.href) && <span aria-hidden="true">&nbsp;↗</span>}
                  </a>
                </p>
              )}
            </div>
          )}
        </div>
      </section>

      {/* 03 process */}
      <section className="section" id="process" aria-labelledby="sp-process">
        <div className="wrap sprint-split">
          <div className="sprint-sticky">
            <Kicker n={2} text={process.kicker} />
            <h2 id="sp-process">{process.heading}</h2>
          </div>
          <ol className="sprint-timeline">
            {process.steps.map((s) => (
              <li key={s.marker + s.title}>
                <span className="sprint-marker">{s.marker}</span>
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 04 deliverables */}
      <section className="section" aria-labelledby="sp-deliverables">
        <div className="wrap">
          <Kicker n={3} text={deliverables.kicker} />
          <h2 id="sp-deliverables">{deliverables.heading}</h2>
          <ol className="sprint-deliv">
            {deliverables.items.map((d, i) => (
              <li key={d.title}>
                <span className="sprint-numeral" aria-hidden="true">{num(i)}</span>
                <h3>{d.title}</h3>
                <p>{d.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 05 pricing */}
      <section className="section" id="pricing" aria-labelledby="sp-pricing">
        <div className="wrap">
          <Kicker n={4} text={pricing.kicker} />
          <h2 id="sp-pricing">{pricing.heading}</h2>
          <div className="sprint-price-block">
            <div className="price">
              <span className="price-label">{pricing.primary.label}</span>
              <span className="price-amount">
                {fmtEur(pricing.primary.amount)}
                {pricing.primary.was != null && (
                  <>
                    {' '}
                    <span className="price-was sprint-was">
                      <span className="sr-only">was </span>{fmtEur(pricing.primary.was)}
                    </span>
                  </>
                )}
              </span>
              <span className="price-note">fixed price, excl. VAT</span>
            </div>
            {pricing.extras.length > 0 && (
              <ul className="sprint-extras">
                {pricing.extras.map((e) => (
                  <li key={e.label}>
                    <span className="sprint-extra-amount">
                      {fmtEur(e.amount)}{e.suffix && <small> {e.suffix}</small>}
                    </span>
                    <span>{e.label}</span>
                  </li>
                ))}
              </ul>
            )}
            {pricing.terms.length > 0 && (
              <ul className="sprint-terms">
                {pricing.terms.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            )}
          </div>

          <div className="sprint-scope">
            <div className="sprint-scope-col">
              <h3 className="sprint-scope-h">Included</h3>
              <ul className="sprint-scope-list sprint-in">
                {pricing.included.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
            <div className="sprint-scope-col">
              <h3 className="sprint-scope-h">Explicitly out of scope</h3>
              <ul className="sprint-scope-list sprint-out">
                {pricing.excluded.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          </div>
          <p className="sprint-disclaimer">
            Engineering governance analysis, not legal advice — we work alongside your counsel.
          </p>
        </div>
      </section>

      {/* 06 faq */}
      <section className="section" aria-labelledby="sp-faq">
        <div className="wrap sprint-split">
          <div className="sprint-sticky">
            <Kicker n={5} text={faq.kicker} />
            <h2 id="sp-faq">{faq.heading}</h2>
          </div>
          <div>
            {faq.items.map((f) => (
              <details className="faq" key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* final CTA */}
      <section className="section sprint-final" id="contact" aria-labelledby="sp-contact">
        <div className="wrap sprint-split">
          <div>
            <h2 id="sp-contact">{contact.heading}</h2>
            <p className="lead">{contact.body}</p>
          </div>
          <div className="sprint-final-cta">
            {cta ? (
              <a className="btn btn-lg" href={href} {...(ext ? { target: '_blank', rel: 'noopener' } : {})}>
                {page.freeOffer.label}
                <span aria-hidden="true">→</span>
              </a>
            ) : (
              <p className="sprint-email">
                <span className="mono">{CONTACT_EMAIL}</span>
              </p>
            )}
            <p className="sprint-cta-note">
              {cta ? page.freeOffer.note : `Email us to ${page.freeOffer.label.charAt(0).toLowerCase()}${page.freeOffer.label.slice(1)}. ${page.freeOffer.note}`}
            </p>
          </div>
        </div>
        <div className="wrap">
          <p className="sprint-flagship">
            Our flagship: <a href={url('/')}>1-Week High-Risk De-Scoping Sprint <span aria-hidden="true">→</span></a>
          </p>
        </div>
      </section>
    </main>
  );
}
