import { describe, expect, it } from 'vitest';
import { caseAnchor } from '../logic';
import { CASES, OUTCOME_LABEL } from '../../../data/cases';

describe('caseAnchor', () => {
  it('makes a readable fragment', () => {
    expect(caseAnchor('Moffatt v. Air Canada')).toBe('case-moffatt-v-air-canada');
    expect(caseAnchor('Italy fines OpenAI €15 million')).toBe('case-italy-fines-openai-15-million');
  });
  it('is unique for every case and never empty', () => {
    const ids = CASES.map((c) => caseAnchor(c.title));
    expect(new Set(ids).size).toBe(CASES.length);
    expect(caseAnchor('???')).toBe('case-item');
  });
});

describe('every case can be shown as a row', () => {
  it('has a year, a summary and an outcome word', () => {
    expect(CASES).toHaveLength(51);
    for (const c of CASES) {
      expect(c.year).toBeTruthy();
      expect(c.text.length).toBeGreaterThan(20);
      expect(OUTCOME_LABEL[c.type]).toBeTruthy();
    }
  });
});
