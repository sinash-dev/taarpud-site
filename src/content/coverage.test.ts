/** Every approved line is on a page of its language, and nothing that was struck from the copy is. */
import { describe, expect, it } from 'vitest';
import { ROUTES, notFoundRoute } from '../data/routes';
import { countSample } from '../data/sample';
import { render } from '../entry-server';
import { LANGS, type Lang } from '../i18n';
import { copy, fill } from './copy';
import { guideBody } from './guidePage';
import { plain } from './guideText';

const decode = (s: string) => s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const squash = (s: string) => s.replace(/\s+/g, ' ');

/** all text of all pages of one language: element text, aria labels, titles and descriptions */
function site(lang: Lang) {
  const routes = [...ROUTES.filter((r) => r.lang === lang), notFoundRoute(lang)];
  return routes
    .map((r) => {
      const html = render(r.path).replace(/<!-- -->/g, '').replace(/<br\/?>/g, ' ');
      const labels = [...html.matchAll(/aria-label="([^"]*)"/g)].map((m) => m[1]);
      return squash(decode([html.replace(/<[^>]*>/g, ''), ...labels, r.title, r.description].join(' \n ')));
    })
    .join(' \n ');
}

/**
 * Lines that no prerendered page shows, with the reason. Anything else that is missing fails.
 * `file` or `file/section`, then the keys (no keys: the whole section or file).
 */
const NOT_PRERENDERED: [string, RegExp, string][] = [
  ['figures/Before-and-after stage', /^(Intro|Figure title|Legend|Screen reader text|Announcement)/, 'words of the dot graph; blueprint v5 replaced it with the block picture'],
  ['shared/Picture labels', /^(Scroll|Filter)$/, 'words for controls the pictures do not have (the dashboard brings its filter)'],
  ['shared/Timeline names', /^Day [23]$/, 'no sprint has single days 2 and 3 next to each other'],
  ['figures/Worked cases/Life and health insurance', /./, 'second tab, shown on click'],
  ['figures/Before-and-after stage', /^(Link|Line next to the link)$/, 'the link to the older demo under /workbench/ is off the marketing pages'],
  ['figures/Question matrix', /^(Status|Panel heading|Before text|Evidence line|Bill of materials state)/, 'shown for the selected question'],
  ['figures/Question matrix/Questions', /./, 'one question at a time, on click'],
  ['figures/Question matrix/Evidence titles', /./, 'one at a time, on click'],
  ['figures/Attack replay', /^(Screen reader label|Result tag|Note under the code, protected|Button|Role)/, 'other run of the replay'],
  ['figures/Attack replay/Recording 1', /protected$|^Protection line$/, 'protected run, on click'],
  ['figures/Attack replay/Recording 2', /./, 'second tab, on click'],
  ['figures/Attack replay/Recording 3', /^(?!Tab$)/, 'third tab, on click'],
  ['navigation/Controls', /^(Close button|Theme switch)/, 'the menu button toggles itself, and there is one theme'],
  ['footer/Contact', /^(Button after copying|Screen reader message)$/, 'after copying'],
  ['legal/Privacy policy: browser storage', /^Date of the policy$/, 'the date is set when the site is published'],
  ['legal/Frame', /^Placeholder|^Section heading$/, 'template with a placeholder; headings are checked on the page itself'],
];

const skipped = (file: string, section: string, key: string) =>
  NOT_PRERENDERED.some(([where, keys]) => where === `${file}/${section}` && keys.test(key));

const FILES = ['shared', 'guide', 'home', 'shadow-ai', 'de-scoping-sprint', 'deal-unblocker', 'crash-test', 'navigation', 'footer', 'not-found', 'legal', 'figures'];

for (const lang of LANGS) {
  describe(`${lang} pages`, () => {
    const text = site(lang);
    for (const name of FILES) {
      it(`show every line of ${name}.md`, () => {
        const c = copy(lang, name);
        const count = countSample();
        const vars = { containAi: count.ai, scanned: count.scanned, open: count.ask, total: 145 };
        const missing: string[] = [];
        for (const [section, entries] of c.sections) {
          for (const [key, value] of entries) {
            if (skipped(name, section, key)) continue;
            // the header menu is gone: the closing screen links the lab under its footer label
            if (name === 'navigation' && key === 'Link' && value.startsWith('AI Risk Explorer')) continue;
            if (lang === 'de' && section === 'Privacy policy: browser storage') continue;
            for (const part of value.split(' | ')) {
              // a value with a placeholder for something picked at run time is checked by the browser tests
              if (/\{(id|title|tab|file|label|dropped|before|after)\}/.test(part)) continue;
              const want = squash(fill(part, lang, vars));
              if (!text.includes(want)) missing.push(`${section} / ${key}: ${want}`);
            }
          }
        }
        expect(missing).toEqual([]);
      });
    }

    it('show the guide line by line', () => {
      // without their marks: headings, list and box signs, quote signs, the rule under a table's header, links and bold
      const lines = guideBody(lang).split(/\r?\n/)
        .filter((l) => !/^\|[-| :]+\|$/.test(l))
        .flatMap((l) => (l.startsWith('|') ? l.replace(/^\||\|$/g, '').split('|') : [l.replace(/^(#+|- \[ \]|-|\d+\.|>) ?/, '')]))
        .map((l) => plain(l.trim()))
        .filter(Boolean);
      // the first sentence of the text stands in the head of the page, the rest of its paragraph in the column
      lines.splice(1, 1, ...lines[1].match(/^(.+?\.) (.+)$/)!.slice(1));
      expect(lines.length).toBeGreaterThan(lang === 'en' ? 300 : 50);
      expect(lines.filter((l) => !text.includes(squash(l)))).toEqual([]);
    });

    // the hidden German texts are unchanged and still have it: nothing German ships
    it.runIf(lang === 'en')('use the marketing sign-off wording', () => {
      expect(text).not.toMatch(/best[- ]effort|sign-off required/i);
    });

    it('carry none of the struck claims', () => {
      for (const claim of [/day we find them/i, /80k|€150k/, /on Monday/, /does not care/, /48 hours|24 hours/, /100 to 200/, /over-engineering/]) {
        expect(text).not.toMatch(claim);
      }
    });
  });
}
