/** npm run copy:check -- <path to docs/copy> */
import { resolve } from 'node:path';
import { copyDrift } from '../src/lib/copyCheck';

const docs = process.argv[2];
if (!docs) {
  console.error('usage: npm run copy:check -- <path to docs/copy>');
  process.exit(2);
}
const drift = copyDrift(resolve('src/content/copy'), resolve(docs));
if (drift.length) {
  console.error(drift.join('\n'));
  process.exit(1);
}
console.log('copy:check: src/content/copy is byte-equal to', resolve(docs));
