import { SalesPage } from '../components/page/SalesPage';
import { ExploitReplay } from '../components/figures/ExploitReplay';
import { CRASH } from '../data/crashTest';

export function CrashTest() {
  return <SalesPage data={CRASH} figure={<ExploitReplay />} />;
}
