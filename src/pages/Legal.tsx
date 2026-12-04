import type { ReactNode } from 'react';
import { BOOKING_URL, COMPANY_NAME, CONTACT_EMAIL, IMPRESSUM, LINKEDIN_URL, OBSERVATORY_URL, PRIVACY, isPlaceholderEmail } from '../data/site';
import './legal.css';

/** A value from site.ts; empty or still-bracketed values show as a visible placeholder. */
function V({ v, label }: { v: string; label: string }) {
  const t = v.trim();
  if (!t) return <span className="ph">[{label} — to be added]</span>;
  if (t.includes('[')) return <span className="ph">{t}</span>;
  return <>{t}</>;
}

function Mail({ email }: { email: string }) {
  if (!email.trim()) return <span className="ph">[E-mail — to be added]</span>;
  if (isPlaceholderEmail(email)) return <span className="ph">{email}</span>;
  return <a href={`mailto:${email}`}>{email}</a>;
}

function Row({ k, children }: { k: string; children: ReactNode }) {
  return (
    <div>
      <dt>{k}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export function Legal() {
  const I = IMPRESSUM;
  return (
    <main id="main" className="legal">
      <div className="wrap">
        <header className="legal-head">
          <p className="kicker"><span className="kicker-n">§</span> / Legal</p>
          <h1>Impressum &amp; Privacy</h1>
          <nav aria-label="On this page">
            <ul className="legal-toc">
              <li><a href="#impressum"><span className="kicker-n">01</span>Impressum</a></li>
              <li><a href="#privacy"><span className="kicker-n">02</span>Privacy policy</a></li>
              <li><a href="#not-legal-advice"><span className="kicker-n">03</span>Not legal advice</a></li>
            </ul>
          </nav>
        </header>

        <div className="measure">
          <section className="legal-section" id="impressum" aria-labelledby="h-impressum">
            <h2 id="h-impressum">Impressum</h2>
            <p className="legal-sub">Angaben gemäß § 5 DDG (Digitale-Dienste-Gesetz)</p>
            <dl className="legal-dl">
              <Row k="Anbieter">
                <V v={I.legalName} label="Legal name" />, <V v={I.legalForm} label="Legal form" />
              </Row>
              <Row k="Anschrift">
                <V v={I.street} label="Street and number" />
                <br />
                <V v={I.postalCode} label="Postal code" /> <V v={I.city} label="City" />
                <br />
                {I.country}
              </Row>
              <Row k="Vertreten durch">
                <V v={I.representative} label="Managing director" />
              </Row>
              <Row k="Kontakt">
                E-mail: <Mail email={I.email} />
                <br />
                Phone: <V v={I.phone} label="Phone" />
              </Row>
              <Row k="Handelsregister">
                <V v={I.registerCourt} label="Register court" />, <V v={I.registerNumber} label="Register number" />
              </Row>
              <Row k="USt-IdNr.">
                <V v={I.vatId} label="VAT ID" />
                <br />
                <span className="legal-sub">Umsatzsteuer-Identifikationsnummer gemäß § 27a UStG</span>
              </Row>
              <Row k="Inhaltlich verantwortlich">
                <V v={I.responsibleForContent} label="Name and address" />
                <br />
                <span className="legal-sub">Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</span>
              </Row>
            </dl>
          </section>

          <section className="legal-section" id="privacy" aria-labelledby="h-privacy">
            <h2 id="h-privacy">Privacy policy</h2>
            <p className="legal-sub">Datenschutzerklärung · GDPR / DSGVO</p>
            <p>
              This site is built to need as little personal data as possible. It sets no cookies, runs no analytics, does no
              tracking and embeds nothing from third parties.
            </p>

            <h3>Controller</h3>
            <p>
              The controller under Art. 4(7) GDPR is <V v={PRIVACY.controller} label="Legal name" />,{' '}
              <V v={I.street} label="street" />, <V v={I.postalCode} label="postal code" /> <V v={I.city} label="city" />,{' '}
              {I.country}. E-mail: <Mail email={I.email} />.
            </p>

            <h3>Hosting and server logs</h3>
            <p>
              The site is hosted on {PRIVACY.host}. When you open a page, GitHub may process server log data, including your
              IP address, to deliver the site and to keep it secure. The legal basis is Art. 6(1)(f) GDPR (our legitimate
              interest in a reliable, secure website). We do not receive or evaluate these logs. See{' '}
              <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener">
                GitHub&rsquo;s privacy statement&nbsp;↗
              </a>.
            </p>

            <h3>Cookies, analytics, fonts, embeds</h3>
            <ul className="legal-list">
              <li>No cookies and no analytics or tracking tools.</li>
              <li>No third-party embeds. Fonts are self-hosted; your browser makes no request to Google Fonts or any font service.</li>
              <li>
                Your light or dark theme choice is stored only in your browser&rsquo;s localStorage. It never leaves your
                device and is never sent to us.
              </li>
            </ul>

            <h3>Contacting us by e-mail</h3>
            <p>
              If you write to us, we process what you send (for example name, address, message content) to answer you. The
              legal basis is Art. 6(1)(b) GDPR for pre-contractual enquiries and otherwise Art. 6(1)(f) GDPR. We delete it once it
              is no longer needed for that purpose, unless statutory retention duties apply.
            </p>

            {BOOKING_URL && (
              <>
                <h3>Scheduling</h3>
                <p>
                  Calls are booked on an external scheduling service. If you use it, the details you enter are processed there
                  under that service&rsquo;s own privacy policy. We receive the booking details to prepare the call.
                </p>
              </>
            )}

            <h3>External links</h3>
            <p>
              Links to the{' '}
              <a href={OBSERVATORY_URL} target="_blank" rel="noopener">AI Risk Explorer&nbsp;↗</a>
              {LINKEDIN_URL && (
                <>
                  {' '}and{' '}
                  <a href={LINKEDIN_URL} target="_blank" rel="noopener">LinkedIn&nbsp;↗</a>
                </>
              )}{' '}
              leave this site. Their operators are responsible for their own data processing.
            </p>

            <h3>Your rights</h3>
            <p>
              You have the right of access (Art. 15), rectification (Art. 16), erasure (Art. 17), restriction of processing
              (Art. 18), data portability (Art. 20) and objection (Art. 21 GDPR). You may withdraw any consent at any time. You
              also have the right to complain to a supervisory authority (Art. 77 GDPR), in particular in the Member State of
              your habitual residence, place of work or the place of the alleged infringement. To exercise your rights, write to{' '}
              <Mail email={I.email} />.
            </p>

            <p className="legal-updated">Last updated: {PRIVACY.lastUpdated}</p>
          </section>

          <section className="legal-section" id="not-legal-advice" aria-labelledby="h-nla">
            <h2 id="h-nla">Not legal advice</h2>
            <p>
              {COMPANY_NAME} provides engineering governance analysis of AI systems. We are not a law firm and do not provide
              legal advice or legal opinions.
            </p>
            <p>
              Where a question needs legal judgement, we say so and work with your counsel. Nothing on this site creates a
              client relationship.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
