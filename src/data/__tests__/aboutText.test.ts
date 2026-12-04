import { describe, expect, it } from 'vitest';
import { contactPrivacy, correctionLink, whoRuns } from '../aboutText';

describe('whoRuns', () => {
  it('names the brand when set', () => expect(whoRuns('Acme')).toContain('Acme'));
  it('stays neutral and invents no name when empty', () => {
    const t = whoRuns('');
    expect(t).toContain('author');
    expect(t).not.toContain('not named');
  });
});

describe('correctionLink', () => {
  const repo = 'https://github.com/o/r';
  it('uses the form first', () => expect(correctionLink({ form: 'https://f.example', email: 'a@b.c', repo }).href).toBe('https://f.example'));
  it('then email', () => expect(correctionLink({ form: '', email: 'a@b.c', repo }).href).toMatch(/^mailto:a@b\.c/));
  it('then GitHub issues', () => expect(correctionLink({ form: '', email: '', repo }).href).toBe(`${repo}/issues/new?template=content-error.md`));
});

describe('contactPrivacy', () => {
  const empty = { form: '', email: '', newsletter: '', formProcessor: '', newsletterProcessor: '' };
  it('says nothing when there is no form, email or newsletter', () => expect(contactPrivacy(empty)).toEqual([]));
  it('says the service is chosen by the operator until it is named', () => {
    const t = contactPrivacy({ ...empty, form: 'https://f.example', newsletter: 'https://n.example' });
    expect(t).toHaveLength(2);
    t.forEach((x) => expect(x).toContain('chosen by the operator'));
  });
  it('shows the processor names when set', () => {
    const t = contactPrivacy({ ...empty, form: 'https://f.example', formProcessor: 'FormCo', newsletter: 'https://n.example', newsletterProcessor: 'MailCo' });
    expect(t[0]).toContain('FormCo');
    expect(t[1]).toContain('MailCo');
  });
});
