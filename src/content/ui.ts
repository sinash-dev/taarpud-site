/**
 * Interface words the approved copy (content/copy) has no entry for. They live apart from it, because those files are
 * byte-equal to docs/copy (npm run copy:check). Every word here exists in both languages: leaving one out fails the typecheck.
 */
import { SHOW_GERMAN } from '../data/site';
import type { Localized } from '../i18n';

export interface Ui {
  scroll: string;
  /** home page: the sentence under the heading */
  lead: string;
  /** home page: what the blocks of the list are; {n} is counted */
  appsOnList: string;
  /** home page register: the apps in the AI group that also wait for an answer; {n} is counted */
  alsoAsk: string;
  /** accessible name of the hub's list of pages */
  services: string;
  /** radar: filter group, legend, scroll area */
  filter: string;
  legend: string;
  appList: string;
  /** radar: what a dot means */
  noAi: string;
  aiFound: string;
  redFlag: string;
  needsAnswer: string;
  /** page pictures: what one block is, said beside the picture */
  oneApp: string;
  oneObligation: string;
  oneQuestion: string;
  onePart: string;
  /** shadow AI opening: the two groups of the picture */
  built: string;
  bought: string;
  /** labels in the pictures the copy has no word for; "Component n" and "What we may test" are approved (spec v5) */
  component: string;
  content: string;
  agent: string;
  mayTest: string;
}

const EN: Ui = {
  lead: 'Drop your list of apps. See which ones need attention, and where each fact comes from.',
  appsOnList: '{n} apps on this list, one block each',
  alsoAsk: '{n} of them need an answer',
  scroll: 'Scroll',
  services: 'Services',
  filter: 'Filter apps',
  legend: 'Legend',
  appList: 'Apps in the example',
  noAi: 'No AI feature found',
  aiFound: 'AI found',
  redFlag: 'Red flag',
  needsAnswer: 'Needs an answer',
  oneApp: 'Each block is one app.',
  oneObligation: 'Each small block is one obligation, each large one a component.',
  oneQuestion: 'Each block is one question from the buyer.',
  onePart: 'Each large block is one part of the agent. Flat red stones are ways an attack could take.',
  built: 'What you built',
  bought: 'What you bought',
  component: 'Component {n}',
  content: 'Content',
  agent: 'Agent',
  mayTest: 'What we may test',
};

const DE: Ui = {
  lead: 'Legen Sie Ihre App-Liste ab. Sie sehen, welche Apps Aufmerksamkeit brauchen und woher jede Angabe stammt.',
  appsOnList: '{n} Apps auf dieser Liste, je ein Block',
  alsoAsk: '{n} davon brauchen eine Antwort',
  scroll: 'Scrollen',
  services: 'Leistungen',
  filter: 'Apps filtern',
  legend: 'Legende',
  appList: 'Apps im Beispiel',
  noAi: 'Keine KI-Funktion gefunden',
  aiFound: 'KI gefunden',
  redFlag: 'Warnsignal',
  needsAnswer: 'Antwort fehlt',
  oneApp: 'Jeder Block ist eine App.',
  oneObligation: 'Jeder kleine Block ist eine Pflicht, jeder große eine Komponente.',
  oneQuestion: 'Jeder Block ist eine Frage des Kunden.',
  onePart: 'Jeder große Block ist ein Teil des Agenten. Flache rote Steine sind mögliche Angriffswege.',
  built: 'Was Sie gebaut haben',
  bought: 'Was Sie gekauft haben',
  component: 'Komponente {n}',
  content: 'Inhalt',
  agent: 'Agent',
  mayTest: 'Was wir testen dürfen',
};

// with German off the second entry is never read, and the build drops the German words
export const UI: Localized<Ui> = { en: EN, de: SHOW_GERMAN ? DE : EN };
