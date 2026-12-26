import { useEffect, useRef, useState } from 'react';
import { shell } from '../../content/pages';
import { BOOKING_URL, CONTACT_EMAIL, OBSERVATORY_URL } from '../../data/site';
import type { Lang } from '../../i18n';
import { extProps, pageHref } from '../../site/links';

export interface Action {
  label: string;
  href: string;
}
export interface Closing {
  heading: string;
  text: string;
  button: Action;
  second?: Action;
}

/**
 * The black closing screen: the page's statement and buttons, the address (id="contact", where the scan buttons lead
 * while no scan is published) and the links.
 */
export function ContactFooter({ lang, closing }: { lang: Lang; closing: Closing }) {
  const t = shell(lang);
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
    } catch {
      return; // the address stays on screen to be selected by hand
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1800);
  };
  return (
    <footer className="bp-contact" id="contact" data-tone="black" aria-labelledby="bp-contact-h">
      <div className="bp-contact-main">
        <h2 id="bp-contact-h" className="bp-contact-h">{closing.heading}</h2>
        <p className="bp-contact-body">{closing.text}</p>
        <div className="bp-contact-cta">
          <a className="bp-btn bp-btn-solid" href={closing.button.href} {...extProps(closing.button.href)}>{closing.button.label}</a>
          {closing.second && (
            <a className="bp-btn bp-btn-line" href={closing.second.href} {...extProps(closing.second.href)}>{closing.second.label}</a>
          )}
        </div>
        <div className="bp-write">
          <h3 className="bp-write-h">{t.writeToUs}</h3>
          {!BOOKING_URL && <p>{t.noBooking}</p>}
          <p className="bp-write-row">
            <span className="bp-contact-email">{CONTACT_EMAIL}</span>
            <button type="button" className="bp-btn bp-btn-line" onClick={copy}>{copied ? t.copied : t.copyButton}</button>
            <span className="sr-only" role="status">{copied ? t.copiedStatus : ''}</span>
          </p>
        </div>
      </div>
      <div className="bp-contact-strip">
        <ul className="bp-foot-links">
          <li><a href={pageHref('/shadow-ai', lang)}>{t.links.scan}</a></li>
          <li><a href={pageHref('/', lang, '#sprints')}>{t.links.sprints}</a></li>
          <li><a href={OBSERVATORY_URL} target="_blank" rel="noopener noreferrer">{t.links.explorer}<span className="sr-only">{t.explorer[1]}</span></a></li>
          <li><a href={pageHref('/guide', lang)}>{t.guide}</a></li>
          <li><a href={pageHref('/legal', lang)}>{t.links.legal}</a></li>
        </ul>
      </div>
      <div className="bp-contact-base">
        <ul>
          <li>{t.position}</li>
          <li>{t.privacy}</li>
          <li>{t.notAdvice}</li>
        </ul>
        <p>{t.copyright}</p>
      </div>
    </footer>
  );
}
