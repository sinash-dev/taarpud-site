import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

/** Load the modules fresh with the switch set one way or the other. */
async function load(on: boolean) {
  vi.resetModules();
  vi.stubEnv('VITE_SHOW_DRAFT_LABELS', on ? 'true' : 'false');
  return {
    badge: await import('../../components/ReviewBadge'),
    notes: await import('../../components/companies/Notes'),
    hwk: await import('../../components/companies/HowWeKnow'),
    api: await import('../../data/companies/api'),
    hub: await import('../../data/companies/hub'),
    about: await import('../../pages/About'),
    changes: await import('../../pages/Changes'),
    switchModule: await import('../draftLabels'),
  };
}

const html = (el: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(el);
const LABEL = 'Draft – not yet reviewed';
const PLAIN = 'Everything in the Obligation Graph is currently a machine draft, which means it was prepared with AI help and has not yet been checked by a person.';
const LAST = 'Its items were drafted with AI help and have not yet been checked by a person.';

vi.setConfig({ testTimeout: 60_000 }); // each case loads whole pages afresh, slow on a busy machine

afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); });

describe('SHOW_DRAFT_LABELS', () => {
  it('follows VITE_SHOW_DRAFT_LABELS', async () => {
    expect((await load(true)).switchModule.SHOW_DRAFT_LABELS).toBe(true);
    expect((await load(false)).switchModule.SHOW_DRAFT_LABELS).toBe(false);
  });

  it('is off by default (no env value)', async () => {
    vi.resetModules();
    vi.stubEnv('VITE_SHOW_DRAFT_LABELS', '');
    vi.stubEnv('MODE', 'production'); // unit tests themselves run with the label on
    expect((await import('../draftLabels')).SHOW_DRAFT_LABELS).toBe(false);
  });

  it('OFF: ReviewBadge and DraftBadge render nothing', async () => {
    const m = await load(false);
    expect(html(createElement(m.badge.ReviewBadge, { status: 'machine_draft' }))).toBe('');
    expect(html(createElement(m.notes.DraftBadge))).toBe('');
  });

  it('ON: ReviewBadge and DraftBadge show the label', async () => {
    const m = await load(true);
    expect(html(createElement(m.badge.ReviewBadge, { status: 'machine_draft' }))).toContain(LABEL);
    expect(html(createElement(m.notes.DraftBadge))).toContain(LABEL);
    expect(html(createElement(m.badge.ReviewBadge, { status: 'human_reviewed' }))).toBe('');
  });

  it('OFF: the five sentences no longer promise the label', async () => {
    const m = await load(false);
    const level = m.api.DATA.review.find((r) => r.id === 'machine_draft')!.body;
    expect(level).toContain('Everything in the current snapshot is at this level. Treat each item');
    expect(level).not.toContain('and the site shows it as');
    const how = m.hub.HOW_ITEMS.find((i) => i.id === 'review')!.body;
    expect(how).not.toContain(LABEL);
    expect(how).not.toContain('The badge you see on a page');
    expect(how).toContain('by a person.\n- **Human reviewed**');
    expect(how).toContain('as a further step.\n\nIn the assessment, a person also checks');
    expect(m.hwk.MOSTLY_DRAFT).toBe(PLAIN);
    expect(html(createElement(m.about.default))).toContain(LAST);
    expect(html(createElement(m.about.default))).not.toContain('Items marked');
    expect(html(createElement(m.changes.default))).toContain(LAST);
  });

  it('ON: the five sentences read as before', async () => {
    const m = await load(true);
    const level = m.api.DATA.review.find((r) => r.id === 'machine_draft')!.body;
    expect(level).toContain('Everything in the current snapshot is at this level, and the site shows it as "Draft – not yet reviewed". Treat each item');
    const how = m.hub.HOW_ITEMS.find((i) => i.id === 'review')!.body;
    expect(how).toContain('You see it as "Draft – not yet reviewed".');
    expect(how).toContain('so a draft is never presented as checked. In the assessment');
    expect(m.hwk.MOSTLY_DRAFT).toContain('Because the graph is still drafted, expect "Draft – not yet reviewed"');
    expect(html(createElement(m.about.default))).toContain('Items marked “Draft – not yet reviewed” were drafted with AI help and have not yet been checked by a person.');
    expect(html(createElement(m.changes.default))).toContain('Items that a person has not yet checked are labelled as drafts.');
  });
});
