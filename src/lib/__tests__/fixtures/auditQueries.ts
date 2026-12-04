import type { SearchItem } from '../../searchIndex';

export const to = (...paths: string[]) => (r: SearchItem) => paths.includes(r.to);
export const title = (re: RegExp) => (r: SearchItem) => re.test(r.title);

/** The 27 queries from the UX audit (lens 2, section 4): the expected page must be in the first two rows. */
export const QUERIES: [string, (r: SearchItem) => boolean][] = [
  ['price', to('/pricing')],
  ['pricing', to('/pricing')],
  ['cost', to('/pricing')],
  ['fines', to('/rules/eu')],
  ['penalties', to('/rules/eu')],
  ['recruitment', (r) => r.to === '/sectors/employment' || r.to === '/model/cv'],
  ['hiring', (r) => r.to === '/sectors/employment' || r.to === '/model/cv'],
  ['employment', to('/sectors/employment')],
  ['CV', to('/model/cv')],
  ['high-risk deadline', to('/rules/eu')],
  ['omnibus', to('/rules/eu', '/changes')],
  ['deadline', to('/rules/eu', '/changes')],
  ['quote', to('/pricing')],
  ['free', to('/for-companies')],
  ['NDA', to('/for-companies')],
  ['legal advice', to('/for-companies', '/about')],
  ['what do I do first', to('/start')],
  ['GDPR', to('/rules/gdpr')],
  ['DPIA', title(/DPIA/i)],
  ['trust kit', to('/trust-kit')],
  ['api', to('/api')],
  ['assessment', to('/services/assessment')],
  ['register', to('/register')],
  ['start', to('/start')],
  ['conformity', (r) => /conformity/i.test(r.title) || r.to === '/rules/eu'],
  ['impact assessment', (r) => /impact assessment/i.test(r.title) || r.to === '/rules/eu'],
  ['changed', to('/changes')],
];
