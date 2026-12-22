import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const manifest = readFileSync('ASSET_MANIFEST.md', 'utf8');
const rows = [...manifest.matchAll(/^\| `(public\/[^`]+)` \|/gm)].map((m) => m[1]);

test('every file in public/ has a row in ASSET_MANIFEST.md', () => {
  const missing = walk('public').filter((f) => !rows.includes(f));
  assert.deepEqual(missing, [], 'add a row (source and licence) for: ' + missing.join(', '));
});
test('every manifest row points at a file that exists, except those marked as added later', () => {
  const gone = rows.filter((f) => !existsSync(f) && !new RegExp('`' + f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '`[^\\n]*added in').test(manifest));
  assert.deepEqual(gone, []);
});
test('every third-party file is credited in CREDITS.md as CC0', () => {
  const credits = readFileSync('public/assets/CREDITS.md', 'utf8');
  for (const f of rows.filter((r) => /\/(tex|sky)\//.test(r))) assert.ok(credits.includes(f.replace('public/assets/', '')), f + ' is not in CREDITS.md');
  assert.match(credits, /CC0/);
});
