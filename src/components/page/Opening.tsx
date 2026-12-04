import { useRef } from 'react';
import type { SprintPage } from '../../data/sprintTypes';
import { ctaHref } from '../../data/site';
import { scrollToId, useScrollProgress } from '../../lib/scroll';
import { extProps } from './util';

/** Static stand-in for the page figure (the live figure sits in the Steps). Decorative, so hidden from assistive tech. */
function Poster({ page }: { page: SprintPage }) {
  return (
    <div className="bp-poster" aria-hidden="true">
      <div className="bp-poster-bar">
        <span className="bp-poster-dots"><i /><i /><i /></span>
        <span className="bp-poster-label">{page.example.kicker}</span>
      </div>
      <div className="bp-poster-body">
        <p className="bp-poster-h">{page.example.heading}</p>
        <div className="bp-poster-lines"><i /><i /><i /><i /></div>
      </div>
    </div>
  );
}

/** 100svh royal-blue opening: the page's only h1 (two-tone), the lead, two buttons, and the figure panel peeking from the bottom. */
export function Opening({ page }: { page: SprintPage }) {
  const ref = useRef<HTMLElement>(null);
  useScrollProgress(ref, { mode: 'pin' });
  const href = ctaHref();
  const { opening } = page;
  return (
    <section className="bp-opening" ref={ref} data-tone="blue" aria-labelledby="bp-h1">
      <div className="bp-open-stage">
        <div className="bp-open-copy">
          <p className="bp-eyebrow bp-rise">{page.eyebrow}</p>
          <h1 id="bp-h1" className="bp-h1 bp-rise">
            <span className="bp-h1-muted">{opening.muted}</span>{' '}
            <span className="bp-h1-white">{opening.white}</span>
          </h1>
          <p className="bp-open-lead bp-rise">{page.lead}</p>
          <div className="bp-open-cta bp-rise">
            <a className="bp-btn bp-btn-solid" href={href} {...extProps(href)}>{page.freeOffer.label}<span aria-hidden="true">→</span></a>
            <a className="bp-btn bp-btn-line" href="#pricing" onClick={(e) => { e.preventDefault(); scrollToId('pricing'); }}>
              See pricing<span aria-hidden="true">↓</span>
            </a>
          </div>
        </div>
        <div className="bp-open-panel">
          <Poster page={page} />
        </div>
      </div>
    </section>
  );
}
