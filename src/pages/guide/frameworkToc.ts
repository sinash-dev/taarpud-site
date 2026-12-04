import { FW_GUIDE } from '../../data/fwGuide';
import { FW_BY_ID, type FwId } from '../../data/frameworks';
import { guideToc } from './guideModel';

/** Contents of a guide: the seven questions, in order, full labels. A slot without content is not listed. */
export function frameworkToc(f: { id: string }): { id: string; label: string }[] {
  const fw = FW_BY_ID[f.id as FwId];
  return fw ? guideToc(fw, FW_GUIDE[fw.id]) : [];
}
