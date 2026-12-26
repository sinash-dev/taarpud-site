/**
 * Interface words the approved copy (content/copy) has no entry for. They live apart from it, because those files are
 * byte-equal to docs/copy (npm run copy:check). Every word here exists in both languages: leaving one out fails the typecheck.
 */
import { SHOW_GERMAN } from '../data/site';
import type { Localized } from '../i18n';

export interface Ui {
  /** accessible name of the hub's list of pages */
  services: string;
  /** what one block is, said beside a sprint's picture */
  oneObligation: string;
  oneQuestion: string;
  onePart: string;
  /** labels in the pictures the copy has no word for; "Component n" and "What we may test" are approved (spec v5) */
  component: string;
  content: string;
  agent: string;
  mayTest: string;
  /** the button beside a line that is meant to be repeated or pasted */
  copy: string;
  copied: string;
  /** the disclosure over the rest of a page's questions, and over a case's two lists */
  moreQuestions: string;
  showLists: string;
}

const EN: Ui = {
  services: 'Services',
  oneObligation: 'Each small block is one obligation, each large one a component.',
  oneQuestion: 'Each block is one question from the buyer.',
  onePart: 'Each large block is one part of the agent. Flat red stones are ways an attack could take.',
  component: 'Component {n}',
  content: 'Content',
  agent: 'Agent',
  mayTest: 'What we may test',
  copy: 'Copy',
  copied: 'Copied',
  moreQuestions: 'More questions',
  showLists: 'Show both lists, item by item',
};

const DE: Ui = {
  services: 'Leistungen',
  oneObligation: 'Jeder kleine Block ist eine Pflicht, jeder große eine Komponente.',
  oneQuestion: 'Jeder Block ist eine Frage des Kunden.',
  onePart: 'Jeder große Block ist ein Teil des Agenten. Flache rote Steine sind mögliche Angriffswege.',
  component: 'Komponente {n}',
  content: 'Inhalt',
  agent: 'Agent',
  mayTest: 'Was wir testen dürfen',
  copy: 'Kopieren',
  copied: 'Kopiert',
  moreQuestions: 'Weitere Fragen',
  showLists: 'Beide Listen Punkt für Punkt zeigen',
};

// with German off the second entry is never read, and the build drops the German words
export const UI: Localized<Ui> = { en: EN, de: SHOW_GERMAN ? DE : EN };
