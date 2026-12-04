/**
 * Site-checked data kept until the AI Obligation Graph covers it.
 *
 * The graph has no instruments for OWASP, Singapore or the UK, and no control for least privilege
 * for agents and tools. So the crosswalk keeps two things from the earlier hand-made table:
 *   1. the OWASP, Singapore and UK cells, keyed by the graph control each old control maps to;
 *   2. the whole old "least privilege" row, shown as "Not yet in the Obligation Graph".
 * A null cell means no reference on this site supports a mapping. No clause numbers are invented.
 * Strength here uses the old Compare rubric (0 to 3), not the graph rubric, so the page shows these
 * cells with a "site" marker and no graph strength. Delete an entry when the graph covers it.
 *
 * Old control to graph control (checked against the graph names and descriptions):
 * inventory, owner, risk, fria, data, proxy, docs, logs, notice, label, oversight, robust, security,
 * monitor, incident, explain, literacy and vendor map one to one. "change" maps to ctl.qms, whose
 * description covers change control; ctl.risk-management-process already carries "risk", so a second
 * old control there would overwrite its legacy cells.
 */
import type { FwId } from './frameworks';

export type LegacyCell = readonly [ref: string, strength: 0 | 1 | 2 | 3];
export type LegacyFw = 'owasp' | 'sg' | 'uk';
export interface LegacyEntry { labs: readonly string[]; owasp?: LegacyCell; sg?: LegacyCell; uk?: LegacyCell }

export const LEGACY_FWS: readonly LegacyFw[] = ['owasp', 'sg', 'uk'];

/** Cells for the three frameworks the graph does not cover, keyed by graph control id. */
export const LEGACY_BY_CONTROL: Record<string, LegacyEntry> = {
  'ctl.ai-inventory': { labs: ['rag', 'swarm'], uk: ['Algorithmic Transparency Recording Standard (public sector)', 1] },
  'ctl.governance-roles': { labs: ['spam', 'swarm', 'staffing'], owasp: ['ASI10', 1], sg: ['Model Framework: internal governance', 1], uk: ['Accountability principle', 1] },
  'ctl.risk-management-process': { labs: ['credit', 'cv', 'benefits'], sg: ['Model Framework: human involvement', 1], uk: ['UK GDPR Art. 35', 2] },
  'ctl.fria-dpia': { labs: ['face', 'benefits', 'segments'], uk: ['UK GDPR Art. 35', 3] },
  'ctl.data-governance': { labs: ['salary', 'credit', 'lesion'], owasp: ['LLM05:2026, ML02', 1], sg: ['Model Framework: operations management', 1], uk: ['UK GDPR Art. 5(1)(d)', 3] },
  'ctl.bias-testing': { labs: ['credit', 'cv', 'segments'], sg: ['MAS FEAT: fairness', 1], uk: ['Equality Act 2010', 3] },
  'ctl.technical-documentation': { labs: ['foundation', 'lesion'], sg: ['GenAI framework: data', 1] },
  'ctl.logging': { labs: ['travel-agent', 'devops-agent'] },
  'ctl.transparency-notice': { labs: ['cv', 'credit', 'chatbot'], sg: ['Model Framework: stakeholder communication', 1], uk: ['UK GDPR Arts. 22A–22D', 2] },
  'ctl.content-labelling': { labs: ['imagegen', 'chatbot'], sg: ['GenAI framework: content provenance', 1], uk: ['Transparency principle', 1] },
  'ctl.human-oversight': { labs: ['benefits', 'cv', 'face'], owasp: ['LLM03:2026', 1], sg: ['Model Framework: human involvement', 1], uk: ['UK GDPR Arts. 22A–22D', 2] },
  'ctl.accuracy-robustness-testing': { labs: ['lesion', 'fraud', 'spam'], owasp: ['ML01', 1], sg: ['GenAI framework: testing and assurance', 1], uk: ['PRA SS1/23 (banks)', 2] },
  'ctl.adversarial-testing': { labs: ['chatbot', 'rag', 'code'], owasp: ['LLM01:2026, LLM05:2026, ML02', 1], sg: ['CSA guidelines on securing AI systems', 1], uk: ['AI Cyber Security Code of Practice (2025)', 1] },
  'ctl.post-market-monitoring': { labs: ['credit', 'fraud', 'staffing'], owasp: ['ML08', 1], sg: ['Model Framework: operations management', 1], uk: ['MHRA post-market surveillance (medical)', 2] },
  'ctl.incident-reporting': { labs: ['foundation', 'devops-agent'], sg: ['GenAI framework: incident reporting', 1], uk: ['UK GDPR Art. 33', 3] },
  'ctl.explanation-of-decisions': { labs: ['credit', 'fraud', 'benefits'], sg: ['MAS FEAT: transparency', 1], uk: ['UK GDPR Arts. 22A–22D', 2] },
  'ctl.ai-literacy-training': { labs: ['emotion', 'code'], sg: ['Model Framework: internal governance', 1] },
  'ctl.vendor-due-diligence': { labs: ['cv', 'code', 'chatbot'], owasp: ['LLM04:2026, ML06', 1] },
  'ctl.qms': { labs: ['devops-agent', 'travel-agent'], owasp: ['ASI05', 1], sg: ['Model Framework: operations management', 1] },
};

export interface LegacyRow {
  id: string;
  name: string;
  description: string;
  labs: readonly string[];
  cells: Record<FwId, LegacyCell | null>;
}

/** The old row with no graph control: every framework cell is site-checked. */
export const LEGACY_ROW: LegacyRow = {
  id: 'privilege',
  name: 'Least privilege for agents and tools',
  description: 'Giving agents only the tools, data and spending power the task needs.',
  labs: ['travel-agent', 'devops-agent'],
  cells: {
    eu: null,
    us: null,
    nist: ['MAP 3.5', 1],
    iso: ['A.4', 2],
    owasp: ['LLM03:2026, ASI03', 1],
    gdpr: ['Arts. 5, 32', 2],
    cn: null,
    kr: null,
    sg: ['CSA guidelines on securing AI systems', 1],
    uk: ['UK GDPR Arts. 5, 32', 2],
  },
};
