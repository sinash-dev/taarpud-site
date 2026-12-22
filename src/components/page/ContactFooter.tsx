import { useEffect, useRef, useState } from 'react';
import { CONTACT_EMAIL, ctaHref } from '../../data/site';
import { url } from '../../lib/util';
import { Ticker } from './Ticker';
import { extProps } from './util';

export interface ContactCopy {
  heading: string;
  body: string;
  freeOffer: { label: string; note?: string };
}

/** 100svh black contact footer: statement, primary + copy-email buttons, and the ticker / legal strip. Replaces the global Footer. */
export function ContactFooter({ contact, status }: { contact: ContactCopy; status?: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const href = ctaHref();
  const live = href !== '#contact';
  const { freeOffer } = contact;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
    } catch {
      const t = document.createElement('textarea');
      t.value = CONTACT_EMAIL;
      t.setAttribute('readonly', '');
      t.style.position = 'fixed';
      t.style.opacity = '0';
      document.body.appendChild(t);
      t.select();
      try { document.execCommand('copy'); } catch { /* nothing more to try */ }
      t.remove();
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <footer className="bp-contact" id="contact" data-tone="black" aria-labelledby="bp-contact-h">
      <div className="bp-contact-main">
        <h2 id="bp-contact-h" className="bp-contact-h">{contact.heading} Let’s talk.</h2>
        <p className="bp-contact-body">{contact.body}</p>
        <div className="bp-contact-cta">
          {live ? (
            <a className="bp-btn bp-btn-solid" href={href} {...extProps(href)}>{freeOffer.label}<span aria-hidden="true">→</span></a>
          ) : (
            <p className="bp-contact-email">{CONTACT_EMAIL}</p>
          )}
          <button type="button" className="bp-btn bp-btn-line" onClick={copy}>
            {copied ? 'Copied' : 'Copy email'}
          </button>
          <span className="sr-only" role="status">{copied ? 'Email address copied' : ''}</span>
        </div>
        {freeOffer.note && (
          <p className="bp-contact-note">
            {live
              ? freeOffer.note
              : `Email us to ${freeOffer.label.charAt(0).toLowerCase()}${freeOffer.label.slice(1)}. ${freeOffer.note}`}
          </p>
        )}
      </div>
      <div className="bp-contact-strip">
        <Ticker first={status} />
        <p className="bp-contact-legal">© 2026 Taarpud · <a href={url('/legal')}>Legal</a></p>
      </div>
    </footer>
  );
}
