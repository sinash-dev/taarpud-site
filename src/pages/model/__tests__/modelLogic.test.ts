import { describe, expect, it } from 'vitest';
import { LABS } from '../../../data/labs';
import { FRAMEWORKS } from '../../../data/frameworks';
import { MODEL_TOC, classificationFacts, resultLine } from '../modelLogic';

const base = { active: 0, unhandled: 0, trust: 91.4, value: 50, top: { label: 'Fairness', score: 16.2 }, changes: [] };

describe('resultLine', () => {
  it('names the empty setup and the highest harm', () => {
    expect(resultLine(base).text).toBe('No problems switched on. Trust 91. Business value 50. Highest risk: Fairness 16.');
  });
  it('counts problems and those not handled', () => {
    expect(resultLine({ ...base, active: 1, unhandled: 1 }).status).toBe('1 problem on, 1 not handled.');
    expect(resultLine({ ...base, active: 3, unhandled: 0 }).status).toBe('3 problems on, all handled.');
  });
  it('shows the changed figures with their old value, at most two harms, largest move first', () => {
    const l = resultLine({
      ...base, active: 1, unhandled: 1, trust: 62,
      changes: [
        { label: 'Fairness', before: 16, after: 38 },
        { label: 'Trust', before: 91, after: 62 },
        { label: 'Accountability', before: 5, after: 60 },
        { label: 'Privacy', before: 1, after: 9 },
      ],
    });
    expect(l.rest).toBe('Trust 62 (was 91). Business value 50. Accountability 60 (was 5). Fairness 38 (was 16).');
  });
  it('status and rest make up the text, so screen and live region agree', () => {
    const l = resultLine({ ...base, active: 2, unhandled: 1 });
    expect(l.text).toBe(`${l.status} ${l.rest}`);
  });
  it('stays short enough for a sticky bar', () => {
    const l = resultLine({ ...base, active: 3, unhandled: 3, changes: [{ label: 'Accountability', before: 5, after: 60 }, { label: 'Fairness', before: 16, after: 38 }, { label: 'Trust', before: 91, after: 62 }, { label: 'Business value', before: 50, after: 58 }] });
    expect(l.text.length).toBeLessThan(150);
  });
});

describe('classificationFacts', () => {
  it('gives four facts with the data wording for every example', () => {
    for (const lab of LABS) {
      const f = classificationFacts(FRAMEWORKS.map((x) => x.id), lab.id);
      expect(f).toHaveLength(4);
      expect(f.every((x) => x.status.length > 0 && x.label.length > 0)).toBe(true);
    }
  });
});

describe('MODEL_TOC', () => {
  it('has at most ten unique items', () => {
    expect(MODEL_TOC.length).toBeLessThanOrEqual(10);
    expect(new Set(MODEL_TOC.map((t) => t.id)).size).toBe(MODEL_TOC.length);
  });
});
