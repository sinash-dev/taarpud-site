import { SprintLayout } from '../components/SprintLayout';
import { ExploitReplay } from '../components/figures/ExploitReplay';
import { CRASH } from '../data/crashTest';

export function CrashTest() {
  return <SprintLayout page={CRASH} figure={<ExploitReplay />} />;
}
