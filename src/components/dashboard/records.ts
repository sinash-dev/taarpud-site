/** What the detail view, the email and the register file say about one row. Pure, so tests read it directly. */
import { ROWS, type Row } from './data';
import { APPS, ATTESTED_EVIDENCE, BPO, CLASSES, DETAIL, EMAIL, HISTORY, NEXT, NO_AI_USE, ORIGINS, OWNER_ANSWER, REGISTER } from './text';

export const SCREENED = '21 Dec 2026';
/** the same day as the product writes it into a file */
export const AS_OF = '2026-12-21';
const VERIFIED = '22 Dec 2026';
const REQUESTED = '23 Dec 2026';
const ATTESTED = '24 Dec 2026';

export const bpoOf = (r: Row) => BPO(r.process);
const waitingInSample = (name: string) => ROWS.some((r) => r.name === name && r.attestation === 'requested');
/** A red flag the sources document: nothing to ask about it, a person confirms it. */
export const isRedFlag = (r: Row) => r.state === 'flag';
export const useText = (r: Row) => APPS[r.name]?.use ?? (r.cls === 'unassessed' ? NO_AI_USE.unassessed : NO_AI_USE.use);
export const whatText = (r: Row) => APPS[r.name]?.what ?? useText(r);

/** `by`: how the entry is backed, in words; null while nobody has checked it */
export interface EvidenceItem { source: string; date: string; summary: string; by: string | null }

export function evidenceOf(r: Row): EvidenceItem[] {
  if (r.cls === 'unassessed') return [];
  // a vendor page behind an open question is collected, not yet verified
  const by = r.cls === 'open' ? null : r.origin === 'inhouse' ? DETAIL.answered('the application owner') : DETAIL.verified;
  // bought software: the vendor's documentation; a tool built in-house: what its application owner answered
  const own = APPS[r.name]?.evidence ?? [r.origin === 'inhouse'
    ? [OWNER_ANSWER.source, OWNER_ANSWER.noAi]
    : [`${r.vendor.toLowerCase().replace(/[^a-z]/g, '')}.example/documentation`, NO_AI_USE.summary]];
  const items: EvidenceItem[] = own.map(([source, summary]) => ({ source, summary, date: SCREENED, by }));
  if (r.attestation === 'attested') items.push({ ...ATTESTED_EVIDENCE, date: ATTESTED, by: DETAIL.answered(bpoOf(r)) });
  return items;
}
export const isVerified = (r: Row) => evidenceOf(r).some((e) => e.by !== null);

/** `sent` emails, a confirmed flag and `added` are what the visitor did: those entries are dated today. */
export function historyOf(r: Row, did: { sent: number; confirmed: boolean; added: boolean }): [date: string, event: string][] {
  const out: [string, string][] = [[SCREENED, HISTORY.imported]];
  if (isVerified(r) && r.cls !== 'none') out.push([VERIFIED, HISTORY.classified]);
  // a request the sample already holds stays where it was; what is sent after it is a reminder
  const before = waitingInSample(r.name);
  if (before || r.attestation === 'attested') out.push([REQUESTED, HISTORY.requested(bpoOf(r))]);
  for (let n = 0; n < did.sent; n++) out.push([HISTORY.today, (before || n > 0 ? HISTORY.reminded : HISTORY.requested)(bpoOf(r))]);
  if (did.confirmed) out.push([HISTORY.today, HISTORY.confirmed]);
  if (r.attestation === 'attested') out.push([ATTESTED, HISTORY.answered(bpoOf(r))]);
  if (r.inRegister) out.push([did.added ? HISTORY.today : ATTESTED, HISTORY.registered]);
  return out;
}

export function nextStep(r: Row): string {
  if (r.cls === 'prohibited') return NEXT.prohibited;
  if (r.cls === 'high') return NEXT.high;
  if (r.cls === 'none') return NEXT.none;
  if (r.attestation === 'requested') return NEXT.wait;
  if (!r.ai) return NEXT.clarify;
  if (r.attestation === 'open') return NEXT.contact;
  if (!r.inRegister) return NEXT.register;
  return r.cls === 'transparency' ? NEXT.notice : NEXT.keep;
}

/** A point that is open, and so goes to the BPO: not yet attested, not one without AI, and not a documented red flag. */
export const canContact = (r: Row) => r.cls !== 'none' && r.attestation !== 'attested' && !isRedFlag(r);

export function emailOf(r: Row) {
  const to = EMAIL.address(r.process.toLowerCase().replace(/[^a-z]+/g, '-'));
  const subject = r.ai ? EMAIL.subjectAttest(r.name) : EMAIL.subjectClarify(r.name);
  const why = r.ai ? EMAIL.attest : r.origin === 'inhouse' ? EMAIL.clarifyOwn : EMAIL.clarify;
  const body = ['Hello,', why(r.name, r.id), EMAIL.finding(useText(r), CLASSES[r.cls]), EMAIL.ask, EMAIL.link, EMAIL.signature].join('\n\n');
  const href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.split('\n').join('\r\n'))}`;
  return { to, subject, body, href };
}

/**
 * One row of the register update: the inventory's identifier and the classification with its date. A tool built in-house
 * has no vendor source to be found in: the product writes that its AI was stated, not checked.
 */
export function registerLine(r: Row): [id: string, classification: string] {
  const kind = r.cls === 'prohibited' || r.cls === 'high' ? r.cls : r.origin === 'inhouse' ? 'stated' : r.declared ? 'declared' : 'undeclared';
  return [r.id, REGISTER.value[kind](AS_OF)];
}
