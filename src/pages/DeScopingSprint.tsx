import { useState } from 'react';
import { SalesPage } from '../components/page/SalesPage';
import { ScopeCompressionStage, NODES_AFTER, NODES_BEFORE, type ScopeMode } from '../components/ScopeCompressionStage';
import { WorkedCases } from '../components/WorkedCases';
import { DESCOPE } from '../data/deScoping';
import { BASE } from '../lib/util';

/** /de-scoping-sprint: the former homepage sales content on the shared sales-page template. */
export function DeScopingSprint() {
  const [mode, setMode] = useState<ScopeMode>('before');
  return (
    <SalesPage
      data={DESCOPE}
      figure={
        <>
          <ScopeCompressionStage mode={mode} onModeChange={setMode} caption={`${NODES_BEFORE} obligation instances before, ${NODES_AFTER} after.`} />
          <div className="bp-demo-cta">
            {/* plain <a>: the workbench is a separate static app under BASE/workbench/, not an SPA route */}
            <a className="bp-btn bp-btn-solid" href={`${BASE}workbench/`} data-full-page>Try the workbench<span aria-hidden="true">→</span></a>
            <p>Live demo in your browser · invented example companies</p>
          </div>
        </>
      }
      extras={<WorkedCases mode={mode} />}
    />
  );
}
