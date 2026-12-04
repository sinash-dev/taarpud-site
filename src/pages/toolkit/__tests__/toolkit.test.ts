import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { STAGES, TEMPLATES } from '../../../data/templates';
import { DocThumb } from '../DocThumb';
import { StageMap, stageCount } from '../StageMap';
import { packTone, thumbKind, type ThumbKind } from '../thumbKind';

const html = (el: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(el);

describe('thumbKind', () => {
  const expected: Record<string, ThumbKind> = {
    'ai-use-case-intake.md': 'form',
    'ai-system-inventory.csv': 'table',
    'ai-risk-assessment.md': 'table',
    'fundamental-rights-impact-assessment.md': 'form',
    'dpia-ai-supplement.md': 'form',
    'model-card.md': 'narrative',
    'human-oversight-checklist.md': 'checklist',
    'vendor-ai-questionnaire.md': 'form',
    'ai-incident-report.md': 'form',
    'agent-authorisation-matrix.md': 'table',
    'workshop-facilitator-guide.md': 'narrative',
    'evidence-checklist.md': 'checklist',
    'eu-deployer-pack-art26.md': 'checklist',
    'eu-transparency-notices-art50.md': 'narrative',
    'eu-technical-documentation-annex-iv.md': 'narrative',
    'eu-quality-management-system-art17.md': 'table',
    'eu-post-market-monitoring-plan-art72.md': 'narrative',
    'eu-declaration-of-conformity-annex-v.md': 'form',
    'iso42001-statement-of-applicability.csv': 'table',
    'nyc-ll144-notice-and-audit-summary.md': 'narrative',
    'kr-ai-basic-act-notices.md': 'narrative',
  };

  it('gives every template in the data a kind, and the table above lists exactly those templates', () => {
    expect(TEMPLATES.map((t) => t.file).sort()).toEqual(Object.keys(expected).sort());
    for (const t of TEMPLATES) expect(thumbKind(t), t.file).toBe(expected[t.file]);
  });

  it('uses all four kinds, and every spreadsheet file is a table', () => {
    expect(new Set(TEMPLATES.map(thumbKind))).toEqual(new Set(['table', 'checklist', 'form', 'narrative']));
    for (const t of TEMPLATES.filter((x) => x.file.endsWith('.csv'))) expect(thumbKind(t)).toBe('table');
  });

  it('a file that matches no rule is a narrative page', () => {
    expect(thumbKind({ file: 'something-new.md' })).toBe('narrative');
  });
});

describe('packTone', () => {
  it('gives every pack in the data a colour, and a template outside a pack none', () => {
    for (const t of TEMPLATES.filter((x) => x.pack)) expect(packTone(t.pack), t.file).toMatch(/^var\(--/);
    expect(packTone(undefined)).toBeUndefined();
  });
});

describe('DocThumb', () => {
  it('is a decoration: hidden from assistive technology, no text, not focusable', () => {
    for (const kind of ['table', 'checklist', 'form', 'narrative'] as const) {
      const s = html(h(DocThumb, { kind }));
      expect(s).toContain('aria-hidden="true"');
      expect(s).toContain(`tk-thumb--${kind}`);
      expect(s).not.toContain('<text');
      expect(s).not.toContain('tabindex');
    }
  });
});

describe('StageMap', () => {
  const s = html(h(StageMap, { onOpen: () => {} }));

  it('has the five stages in order, each with its own words and a count taken from the data', () => {
    expect((s.match(/class="tk-stage tkm-st"/g) ?? []).length).toBe(STAGES.length);
    let at = 0;
    for (const st of STAGES) {
      const i = s.indexOf(st.title, at);
      expect(i, st.title).toBeGreaterThan(at - 1);
      at = i;
      expect(s).toContain(st.q);
      expect(s).toContain(stageCount(TEMPLATES.filter((t) => t.stage === st.id).length));
    }
  });

  it('keeps every template of the five stages as a real button', () => {
    const staged = TEMPLATES.filter((t) => STAGES.some((st) => st.id === t.stage));
    expect((s.match(/<button type="button" class="tk-chip/g) ?? []).length).toBe(staged.length);
    for (const t of staged) expect(s).toContain(t.title.replace(/&/g, '&amp;'));
  });

  it('says "1 template" in the singular', () => {
    expect(stageCount(1)).toBe('1 template');
    expect(stageCount(3)).toBe('3 templates');
  });
});
