import { useState } from 'react';
import { SalesPage } from '../components/page/SalesPage';
import { ScopeCompressionStage, NODES_AFTER, NODES_BEFORE, type ScopeMode } from '../components/ScopeCompressionStage';
import { WorkedCases } from '../components/WorkedCases';
import { DESCOPE } from '../data/deScoping';

/** /de-scoping-sprint: the former homepage sales content on the shared sales-page template. */
export function DeScopingSprint() {
  const [mode, setMode] = useState<ScopeMode>('before');
  return (
    <SalesPage
      data={DESCOPE}
      figure={<ScopeCompressionStage mode={mode} onModeChange={setMode} caption={`${NODES_BEFORE} obligation instances before, ${NODES_AFTER} after.`} />}
      extras={<WorkedCases mode={mode} />}
    />
  );
}
