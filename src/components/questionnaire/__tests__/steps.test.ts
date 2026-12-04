import { describe, expect, it } from 'vitest';
import { EMPTY, classify, type Answers } from '../../../lib/classify';
import { applicableKeys, newSystem, preselectedKeys, withAnswers, type QKey } from '../../../lib/register';
import { STEPS, STEP_QKEYS, countLabel, progressShare, showsStartAnswer, stepLabel, visibleSteps } from '../steps';

const A = (x: Partial<Answers>): Answers => ({ ...EMPTY, where: ['eu'], ...x });
const SETS: Answers[] = [
  A({}), A({ area: 'employment' }), A({ area: 'employment', narrow: 'no' }), A({ area: 'employment', narrow: 'yes' }),
  A({ area: 'services', service: 'credit', narrow: 'no' }), A({ area: 'services', service: 'fraud' }), A({ area: 'services' }),
  A({ product: 'yes', area: 'education' }), A({ product: 'unsure' }), A({ banned: ['emotion-work'], area: 'employment' }),
  A({ banned: ['ncii'], interact: ['generate'] }), A({ gpai: 'systemic', role: 'provider', where: ['eu', 'us'] }), A({ gpai: 'yes', role: 'provider' }),
  A({ interact: ['chat'] }), A({ interact: ['chat', 'deepfake'], personal: 'yes' }), A({ personal: 'yes', automated: 'yes', agent: 'yes' }),
  A({ area: 'law', narrow: 'no', where: ['eu', 'uk'] }), A({ area: 'migration', narrow: 'yes', role: 'both' }), A({ area: 'biometrics', narrow: 'no', role: 'distributor' }),
  A({ where: ['us'], area: 'employment', narrow: 'no' }),
];

describe('questionnaire steps (R-02, R-06)', () => {
  it('asks at most ten questions, and says so ("of up to 10")', () => {
    expect(STEPS).toHaveLength(10);
    expect(countLabel(0, 9, STEPS.length)).toBe('Question 1 of up to 10');
    expect(countLabel(4, 10, STEPS.length)).toBe('Question 5 of up to 10');
    expect(countLabel(10, 10, STEPS.length)).toBe('Result');
  });

  it('keeps the legal wording of the legends and hints word for word', () => {
    const by = Object.fromEntries(STEPS.map((s) => [s.id, s]));
    expect(by.product.legend).toBe('Is it a product, or a safety part of a product, covered by EU product law that needs a third-party check?');
    expect(by.narrow.legend).toBe('Does it only do a narrow procedural task, improve work a person has already done, spot patterns without replacing human judgement, or do preparatory work, and does it not profile people?');
    expect(by.narrow.hint).toBe('This is the exception in Art. 6(3). If yes, you must document this assessment and still register the system.');
    expect(by.area.hint).toBe('These are the high-risk areas in Annex III of the EU AI Act.');
    expect(by.banned.hint).toBe('The practices the EU AI Act bans, paraphrased.');
  });

  it('shows the narrow-task question only where the rules ask it, as the register does', () => {
    for (const a of SETS) {
      const ids = visibleSteps(a).map((s) => s.id);
      expect(ids.includes('narrow')).toBe(applicableKeys(a).includes('narrow'));
      // every register question that applies is confirmed by exactly one visible step (the service question rides on the area step)
      const keys = visibleSteps(a).flatMap((s) => STEP_QKEYS[s.id]).filter((k) => k !== 'service');
      expect([...keys].sort()).toEqual(applicableKeys(a).filter((k) => k !== 'service').sort());
    }
  });

  it('confirming every visible step assesses a system, and not before; the result is the classification of the same answers', () => {
    for (const a of SETS) {
      let s = { ...newSystem(), answers: a };
      const steps = visibleSteps(a);
      steps.forEach((step, i) => {
        s = withAnswers(s, {}, STEP_QKEYS[step.id]);
        const unanswered = applicableKeys(a).some((k: QKey) => (k === 'narrow' || k === 'service') && a[k] === undefined);
        // narrow and service have no starting answer: such a set can never be assessed by confirming alone
        expect(s.assessed).toBe(!unanswered && i === steps.length - 1);
      });
      expect(preselectedKeys(s)).toEqual([]);
      expect(classify(s.answers)).toEqual(classify(a));
    }
  });

  it('shows the "pre-selected" mark only for an answer that equals the start and was not chosen', () => {
    const role = STEPS.find((s) => s.id === 'role')!;
    expect(showsStartAnswer(role, EMPTY, new Set())).toBe(true);
    expect(showsStartAnswer(role, EMPTY, new Set(['role']))).toBe(false);
    expect(showsStartAnswer(role, { ...EMPTY, role: 'provider' }, new Set())).toBe(false);
    // "where" and "narrow" start empty: never pre-selected
    expect(showsStartAnswer(STEPS.find((s) => s.id === 'where')!, EMPTY, new Set())).toBe(false);
  });

  it('measures progress and names a step in the answer list', () => {
    expect(progressShare(0, 10)).toBe(0);
    expect(progressShare(5, 10)).toBe(0.5);
    expect(progressShare(12, 10)).toBe(1);
    expect(progressShare(1, 0)).toBe(0);
    expect(stepLabel('What is your role?')).toBe('What is your role');
    expect(stepLabel('Is it a product, or a safety part of a product, covered by EU product law that needs a third-party check?')).toMatch(/…$/);
  });

  it('the "Not sure" question has a help line, and only that one', () => {
    expect(STEPS.filter((s) => s.help).map((s) => s.id)).toEqual(['product']);
  });
});
