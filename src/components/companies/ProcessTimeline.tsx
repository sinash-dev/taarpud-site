import { Icon, WHO_ICON, WHO_LABEL } from './icons';
import { stepAnchor } from './logic';
import { ProcessStrip } from './ProcessStrip';
import { RichText } from './RichText';
import { Disclosure, DISCLOSURE_GROUP, OpenAll } from '../ui/Disclosure';
import { holdsKeyFact } from '../ui/logic';
import type { ProcessStep, Who } from './types';

const GROUP = { [DISCLOSURE_GROUP]: '' };

export function WhoTag({ who }: { who: Who }) {
  return (
    <span className={`fc-who fc-who-${who}`}>
      <Icon name={WHO_ICON[who]} size={16} />
      <span className="sr-only">Who: </span>
      {WHO_LABEL[who]}
    </span>
  );
}

/**
 * The process, step by step. Vertical list on every width; a strip of links (`ProcessStrip`, the process at a glance) sits above it.
 * Each step always shows its title, who, duration and output. The rest (what happens, what
 * to prepare, details) is a native `Disclosure`: all of it is in the DOM, it opens on the step's anchor (`#<idPrefix>-<id>`),
 * on find-in-page, before printing and with "Open all steps". A step whose text holds a price, date, fine or caveat
 * starts open, so none sits only inside a closed panel.
 */
export function ProcessTimeline({ steps, idPrefix = 'step', defaultExpanded = false, label = 'Process steps', start = 0, overview = true, stepHeading: StepHeading = 'h3' }: {
  steps: ProcessStep[]; idPrefix?: string; defaultExpanded?: boolean; label?: string;
  /** Number of steps before this list, when a long process is shown in groups: the numbers continue. */
  start?: number;
  /** The strip of step links above the list. Off for a short group. */
  overview?: boolean;
  /** Heading level of each step title: `h4` when the steps sit under a group heading that is itself an `h3`. */
  stepHeading?: 'h3' | 'h4';
}) {
  return (
    <div className="fc-timeline" {...GROUP}>
      {overview && <ProcessStrip steps={steps} idPrefix={idPrefix} label={`${label}, overview`} />}
      <div className="fc-tl-tools no-print">
        <p className="small muted">{steps.length} {steps.length === 1 ? 'step' : 'steps'}. Title, who, duration and output are always shown.</p>
        <OpenAll openLabel="Open all steps" closeLabel="Close all steps" className="btn fc-expand" />
      </div>
      <ol className="fc-steps" aria-label={label}>
        {steps.map((s, n) => {
          const anchor = stepAnchor(idPrefix, s.id);
          return (
            <li key={s.id} id={anchor} className="fc-step">
              <span className="fc-step-n" aria-hidden="true">{start + n + 1}</span>
              <div className="fc-step-card">
                <StepHeading className="fc-step-h">
                  <span className="sr-only">Step {start + n + 1}: </span>
                  <span className="fc-step-title">{s.title}</span>
                </StepHeading>
                <ul className="fc-step-meta">
                  <li><WhoTag who={s.who} /></li>
                  <li className="fc-dur"><Icon name="clock" size={16} /><span className="sr-only">Typical duration: </span>{s.duration}</li>
                  <li className="fc-out"><Icon name="output" size={16} /><span className="fc-out-l">Output</span><RichText text={s.output} inline /></li>
                </ul>
                <Disclosure
                  as="span"
                  watchId={anchor}
                  summary={s.details ? 'What happens, what to prepare, more detail' : 'What happens and what to prepare'}
                  open={defaultExpanded || holdsKeyFact(s.what, s.prepare, s.details)}
                  className="fc-step-d"
                >
                  <dl className="fc-step-dl">
                    <div><dt>What happens</dt><dd><RichText text={s.what} /></dd></div>
                    <div><dt>What to prepare</dt><dd><RichText text={s.prepare} /></dd></div>
                    {s.details && <div><dt>In more detail</dt><dd><RichText text={s.details} /></dd></div>}
                  </dl>
                </Disclosure>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
