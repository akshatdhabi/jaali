// npm run audit: prints every contrast gap with the nearest passing value. Exits 1 if there are any.
import { readFileSync } from 'node:fs';
import { resolveAll } from '../src/tokens/derive.mjs';
import { audit, suggest } from '../src/tokens/audit.mjs';

const src = JSON.parse(readFileSync(new URL('../src/tokens/themes.json', import.meta.url), 'utf8'));
const fails = audit(resolveAll(src));
for (const f of fails) {
  console.log(`${f.key.padEnd(36)} ${f.ratio.toFixed(2)} (need ${f.min})  ${f.fg} on ${f.bg}  nearest passing: ${suggest(f.fg, f.bg, f.min) ?? 'none'}`);
}
console.log(fails.length ? `\n${fails.length} contrast gaps` : 'no contrast gaps');
process.exitCode = fails.length ? 1 : 0;
