import { useRef } from 'react';
import type { SprintPage } from '../../data/sprintTypes';
import { ctaHref } from '../../data/site';
import { scrollToId, useScrollProgress } from '../../lib/scroll';
import { extProps } from './util';

/** 100svh royal-blue opening: the page's only h1 (two-tone), the lead, two buttons, and a scroll cue. The live figure sits in the Steps. */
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
        <div className="bp-scroll-cue" aria-hidden="true"><span>Scroll</span><i /></div>
      </div>
    </section>
  );
}
