import { Figure } from './shared';
import './journeySuggest.css';

export type JourneyStage = 'learn' | 'assess' | 'prove' | 'stay';

export interface JourneyDiagramProps {
  /** Optional link per stage; a stage without one is plain text. */
  hrefs?: Partial<Record<JourneyStage, string>>;
  /** Stage (or the API layer underneath) to mark. Without `currentLabel` it means "you are here". */
  current?: JourneyStage | 'layer';
  /** With `current`: a visible word that says why the mark is there, e.g. "Suggested for your answers". */
  currentLabel?: string;
  caption?: string;
}

interface StageDef { id: JourneyStage; step: number; name: string; offer: string; availability: string; text: string }

/** The four stages, in order. The words are product copy, not rule facts. */
export const JOURNEY_STAGES: readonly StageDef[] = [
  { id: 'learn', step: 1, name: 'Learn', offer: 'This free site', availability: 'Free', text: 'Classify your AI systems and read what each framework asks of you.' },
  { id: 'assess', step: 2, name: 'Assess', offer: 'Applicability Assessment', availability: 'Available now', text: 'Find out which rules apply to each system in each market, with dates and a control plan.' },
  { id: 'prove', step: 3, name: 'Prove', offer: 'AI Trust Kit', availability: 'Early access', text: 'Turn your evidence into answers for customer questionnaires and a trust page.' },
  { id: 'stay', step: 4, name: 'Stay current', offer: 'Alerts and re-checks', availability: 'Early access', text: 'Hear when a rule that touches your systems changes, and see what moves.' },
];

export function JourneyDiagram({ hrefs = {}, current, currentLabel, caption }: JourneyDiagramProps) {
  const text = caption ?? 'The path from learning the rules to proving you follow them. The Obligation Graph API sits underneath as the shared data layer.';
  return (
    <Figure title="From learning to staying current" caption={text} className="fcv-journey">
      <ol className="fcv-j-steps">
        {JOURNEY_STAGES.map((s) => {
          const href = hrefs[s.id];
          return (
            <li key={s.id} className={`fcv-j-step${current === s.id ? ' fcv-j-current' : ''}`} aria-current={current === s.id && !currentLabel ? 'step' : undefined}>
              {current === s.id && currentLabel && <span className="fcv-j-flag">{currentLabel}</span>}
              <span className="fcv-j-num" aria-hidden="true">{s.step}</span>
              <span className="fcv-j-name">{href ? <a href={href}>{s.name}</a> : s.name}</span>
              <span className="fcv-j-offer">{s.offer}</span>
              <span className="fcv-pill fcv-pill-avail">{s.availability}</span>
              <span className="fcv-j-text">{s.text}</span>
            </li>
          );
        })}
      </ol>
      <div className={`fcv-j-layer${current === 'layer' ? ' fcv-j-current' : ''}`}>
        {current === 'layer' && currentLabel && <span className="fcv-j-flag">{currentLabel}</span>}
        <span className="fcv-j-layer-name">Obligation Graph API</span>
        <span className="fcv-j-layer-text">One versioned data layer under all four stages: obligations, controls, evidence types, dates and change events.</span>
        <span className="fcv-pill fcv-pill-avail">Early access</span>
      </div>
    </Figure>
  );
}
