import { useState } from 'react';
import { ScopeCompressionStage, NODES_AFTER, NODES_BEFORE, type ScopeMode } from '../components/ScopeCompressionStage';
import {
  CASES, CONTACT, DELIVERABLES, FAQ, FOUNDER_BLOCK, HERO, PRICING, PROBLEM, PROCESS, STAGE,
  type CaseId, type CaseSide,
} from '../data/home';
import {
  BOOKING_URL, CONTACT_EMAIL, FOUNDER, OBSERVATORY_URL, PRICES, ctaHref, fmtEur, isPlaceholderEmail, observatoryLink,
} from '../data/site';
import './home.css';

function Kicker({ n, children }: { n?: string; children: string }) {
  return (
    <p className="kicker">
      {n && <span className="kicker-n">{n}</span>}
      {n && ' / '}
      {children}
    </p>
  );
}

function Side({ side, mode, active }: { side: CaseSide; mode: ScopeMode; active: boolean }) {
  return (
    <div className="case-side" data-side={mode} data-active={active}>
      <h4 className="case-side-h">
        <span className={`tag ${mode === 'before' ? 'tag-bad' : 'tag-good'}`}>{side.heading}</span>
      </h4>
      <p className="case-lead">{side.lead}</p>
      <ul className="case-items">
        {side.items.map((it) => <li key={it}>{it}</li>)}
      </ul>
      {side.note && <p className="case-note mono">{side.note}</p>}
    </div>
  );
}

export function Home() {
  const [mode, setMode] = useState<ScopeMode>('before');
  const [caseId, setCaseId] = useState<CaseId>('cv');
  const study = CASES.find((c) => c.id === caseId) ?? CASES[0];
  const href = ctaHref();
  const noLink = href === '#contact';
  const emailSet = !!CONTACT_EMAIL.trim();
  const emailLive = emailSet && !isPlaceholderEmail(CONTACT_EMAIL);
  const founding = fmtEur(PRICES.descopeFounding);
  const external = /^https?:/.test(href);

  return (
    <main id="main" className="home">
      {/* Hero */}
      <section className="section hero" aria-labelledby="hero-h">
        <div className="wrap hero-grid">
          <div className="hero-main">
            <h1 id="hero-h">{HERO.h1}</h1>
            <p className="lead">{HERO.lead}</p>
            <div className="hero-actions">
              <a className="btn btn-lg" href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                {HERO.cta}
              </a>
              <a className="quiet-link" href={OBSERVATORY_URL} target="_blank" rel="noopener noreferrer">
                {HERO.secondary} <span aria-hidden="true">{'\u2197'}</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>
          </div>
          <ul className="proof mono" aria-label="Offer at a glance">
            <li><span className="proof-v">{founding}</span> {HERO.proof[0]}</li>
            <li><span className="proof-v">{HERO.proof[1]}</span></li>
            <li><span className="proof-v">{HERO.proof[2]}</span></li>
          </ul>
        </div>
      </section>

      {/* 01 problem */}
      <section className="section" aria-labelledby="problem-h">
        <div className="wrap">
          <Kicker n="01">{PROBLEM.kicker}</Kicker>
          <div className="split problem">
            <div>
              <h2 id="problem-h">{PROBLEM.title}</h2>
              <div className="measure problem-text">
                {PROBLEM.statement.map((s) => <p key={s}>{s}</p>)}
              </div>
            </div>
            <div>
              <p className="side-label mono">What an engineer can do</p>
              <ol className="rule-list">
                {PROBLEM.points.map((p) => (
                  <li key={p.title}><strong>{p.title}</strong>{p.text}</li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* 02 before & after */}
      <section className="section" id="example" aria-labelledby="example-h">
        <div className="wrap">
          <Kicker n="02">Before &amp; after</Kicker>
          <h2 id="example-h" className="example-h">{STAGE.title}</h2>
          <ScopeCompressionStage mode={mode} onModeChange={setMode} caption={`${NODES_BEFORE} obligations before, ${NODES_AFTER} after. ${STAGE.caption}`} />

          <div className="case">
            <div className="case-bar">
              <p className="side-label mono" id="case-label">Two worked cases</p>
              <div className="seg" role="group" aria-labelledby="case-label">
                {CASES.map((c) => (
                  <button key={c.id} type="button" aria-pressed={c.id === caseId} onClick={() => setCaseId(c.id)}>
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="case-panel" key={study.id}>
              <div className="case-head">
                <h3>{study.title}</h3>
                <p className="mono case-annex">{study.annex}</p>
              </div>
              <div className="case-cols">
                <Side side={study.before} mode="before" active={mode === 'before'} />
                <Side side={study.after} mode="after" active={mode === 'after'} />
              </div>
              <div className="case-foot">
                <p className="case-cites">
                  {study.cite.map((c) => <span className="cite" key={c}>{c}</span>)}
                </p>
                <a href={observatoryLink(study.linkPath)} target="_blank" rel="noopener noreferrer">
                  {study.linkLabel} <span aria-hidden="true">{'\u2197'}</span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 03 process */}
      <section className="section" id="process" aria-labelledby="process-h">
        <div className="wrap split process">
          <div className="process-intro">
            <Kicker n="03">{PROCESS.kicker}</Kicker>
            <h2 id="process-h">{PROCESS.title}</h2>
          </div>
          <ol className="timeline">
            {PROCESS.steps.map((s) => (
              <li key={s.day}>
                <span className="timeline-day mono">{s.day}</span>
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 04 deliverables */}
      <section className="section" aria-labelledby="deliv-h">
        <div className="wrap">
          <Kicker n="04">{DELIVERABLES.kicker}</Kicker>
          <h2 id="deliv-h">{DELIVERABLES.title}</h2>
          <ol className="deliv">
            {DELIVERABLES.items.map((d, i) => (
              <li key={d.title}>
                <span className="deliv-n mono" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <h3>{d.title}</h3>
                <p>{d.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 05 pricing */}
      <section className="section" id="pricing" aria-labelledby="pricing-h">
        <div className="wrap">
          <Kicker n="05">{PRICING.kicker}</Kicker>
          <div className="split pricing">
            <div>
              <h2 id="pricing-h">{PRICING.title}</h2>
              <p className="measure">{PRICING.disclaimer}</p>
            </div>
            <div className="price pricing-block">
              <span className="price-label">{PRICING.founding}, {PRICING.per}</span>
              <span className="price-amount">{founding}</span>
              <p className="price-note">
                <span className="mono">{PRICING.standardLabel}: </span>
                <span className="price-was">{fmtEur(PRICES.descopeStandard)}</span>
              </p>
              <p className="price-note"><span className="mono">{PRICING.additionalLabel}: </span>{fmtEur(PRICES.descopeAdditional)}</p>
              <ul className="terms mono">
                {PRICING.terms.map((t) => <li key={t}>{t}</li>)}
              </ul>
            </div>
          </div>
          <div className="scope-grid">
            <div>
              <h3 className="scope-h"><span className="tag tag-good">Included</span></h3>
              <ul className="scope-list">{PRICING.included.map((t) => <li key={t}>{t}</li>)}</ul>
            </div>
            <div>
              <h3 className="scope-h"><span className="tag tag-bad">Explicitly out of scope</span></h3>
              <ul className="scope-list">{PRICING.out.map((t) => <li key={t}>{t}</li>)}</ul>
            </div>
          </div>
        </div>
      </section>

      {/* 06 founder */}
      <section className="section" aria-labelledby="founder-h">
        <div className="wrap split founder">
          <div>
            <Kicker n="06">{FOUNDER_BLOCK.kicker}</Kicker>
            <h2 id="founder-h">{FOUNDER_BLOCK.title}</h2>
          </div>
          <div>
            {FOUNDER.name && (
              <p className="founder-name">
                <strong>{FOUNDER.name}</strong>
                <span className="mono"> {FOUNDER.role}</span>
                {FOUNDER.linkedin && (
                  <> <a href={FOUNDER.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn <span aria-hidden="true">{'\u2197'}</span></a></>
                )}
              </p>
            )}
            <ul className="facts">
              {FOUNDER_BLOCK.facts.map((f) => <li key={f}>{f}</li>)}
            </ul>
            <p>
              <a href={OBSERVATORY_URL} target="_blank" rel="noopener noreferrer">
                {FOUNDER_BLOCK.linkLabel} <span aria-hidden="true">{'\u2197'}</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </p>
          </div>
        </div>
      </section>

      {/* 07 faq */}
      <section className="section" aria-labelledby="faq-h">
        <div className="wrap split faq-wrap">
          <div>
            <Kicker n="07">{FAQ.kicker}</Kicker>
            <h2 id="faq-h">{FAQ.title}</h2>
          </div>
          <div>
            {FAQ.items.map((f) => (
              <details className="faq" key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* contact */}
      <section className="section final" id="contact" aria-labelledby="contact-h">
        <div className="wrap">
          <h2 id="contact-h" className="final-h">{CONTACT.title}</h2>
          <p className="lead">{CONTACT.text}</p>
          {noLink ? (
            <>
              {emailSet && (
                <p className="final-mail mono">
                  {emailLive ? <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> : CONTACT_EMAIL}
                </p>
              )}
              <p className="price-note">{CONTACT.noBooking}</p>
            </>
          ) : (
            <>
              <p>
                <a className="btn btn-lg" href={href} {...(BOOKING_URL ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                  {CONTACT.cta}
                </a>
              </p>
              {emailLive && <p className="final-mail mono"><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>}
            </>
          )}
        </div>
      </section>
    </main>
  );
}
