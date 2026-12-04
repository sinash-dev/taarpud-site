import { describe, expect, it } from 'vitest';
import { describeChange, lowerFirst } from '../toolsLogic';

describe('lowerFirst', () => {
  it('lower-cases a normal first letter', () => { expect(lowerFirst('Salary setting')).toBe('salary setting'); });
  it('keeps an acronym intact', () => {
    expect(lowerFirst('CV screening')).toBe('CV screening');
    expect(lowerFirst('HR chatbot')).toBe('HR chatbot');
  });
});

describe('describeChange', () => {
  it('names each changed figure with its old value', () => {
    expect(describeChange([
      { label: 'Fairness', before: 16, after: 38 },
      { label: 'Privacy', before: 20, after: 20 },
      { label: 'Trust', before: 91, after: 62 },
    ])).toBe('Fairness 38, was 16. Trust 62, was 91.');
  });
  it('rounds before comparing, so a tiny drift is not announced', () => {
    expect(describeChange([{ label: 'Trust', before: 61.6, after: 62.4 }])).toBe('');
    expect(describeChange([{ label: 'Trust', before: 61.4, after: 62.6 }])).toBe('Trust 63, was 61.');
  });
  it('is empty when nothing moved', () => { expect(describeChange([])).toBe(''); });
});
