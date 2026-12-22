// Replays a pasted bug report: node tools/replay.mjs report.txt   (or: pbpaste | node tools/replay.mjs -)
// Prints every shot the sim takes from the log and says whether the card matches what the player's browser recorded.
// A mismatch means the sim changed since the report was made (or the log was cut off); a match means the shots are reproducible here.
import { readFileSync } from 'node:fs';
import { createBugReport } from '@prime-time/engine/core/bugreport.js';
import { replayLog } from '../src/replay.js';

const file = process.argv[2];
if (!file) { console.error('usage: node tools/replay.mjs <report.txt | ->'); process.exit(2); }
const text = readFileSync(file === '-' ? 0 : file, 'utf8');
const bug = createBugReport({ marker: 'GOLF LOG', title: 'Prime Time Golf bug report', describeRun: () => [] });
const parsed = await bug.parseReport(text);
if (!parsed.ok) { console.error(`Cannot read the report: ${parsed.error}`); process.exit(2); }
const { log } = parsed;
console.log(`Report from build ${parsed.build || log.build || '?'}: ${log.cfg?.course}, ${log.cfg?.diff || 'standard'}, seed ${log.seed}, ${log.balls.length} shots${log.truncated ? ' (the log was cut off)' : ''}`);
const r = replayLog(log);
if (!r.ok) { console.error(r.error); process.exit(2); }
for (const s of r.shots) console.log(`  #${s.n} hole ${s.hole} ${s.club} power ${(s.power / 10).toFixed(1)}%: ${s.event || 'in flight'}, ball at ${s.end.join(', ')}, stroke ${s.strokes}`);
for (const n of r.notes) console.log(`  note: ${n}`);
console.log(`Strokes ${JSON.stringify(r.strokes)} penalties ${JSON.stringify(r.penalties)}`);
if (!r.expected) { console.log('The report has no recorded result to compare with.'); process.exit(0); }
console.log(r.matches ? 'MATCH: the sim gives the same card as the report.' : `DIFFERENT: the report recorded strokes ${JSON.stringify(r.expected.strokes)} penalties ${JSON.stringify(r.expected.penalties)}.`);
process.exit(r.matches ? 0 : 1);
