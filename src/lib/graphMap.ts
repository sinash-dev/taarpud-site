/** Framework to graph instrument map. No JSON import, so guides can use it without the bundle. */
import type { FwId } from '../data/frameworks';

/**
 * Which graph instruments back each framework guide on this site.
 * A guide with an empty list has no graph data and keeps the site's own checked data.
 */
export const FW_INSTRUMENTS: Record<FwId, readonly string[]> = {
  eu: ['eu-ai-act'],
  gdpr: ['eu-gdpr'],
  us: ['us-ca-sb53', 'us-co-sb24-205', 'us-co-sb26-189', 'us-nyc-ll144', 'us-tx-traiga'],
  nist: ['nist-ai-rmf'],
  iso: ['iso-42001'],
  cn: ['cn-ai-labelling', 'cn-genai-measures'],
  kr: ['kr-ai-basic-act'],
  owasp: [],
  sg: [],
  uk: [],
};

/**
 * Not in graph v0.1.0. The owner decided on 2026-11-28 that these three stay out
 * until the graph covers them. Their guides keep the site's own checked data.
 */
export const NOT_IN_GRAPH: readonly FwId[] = ['owasp', 'sg', 'uk'];
