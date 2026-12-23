import test from 'node:test';
import assert from 'node:assert/strict';
import { createBugReport } from '@prime-time/engine/core/bugreport.js';
import { EventLog } from '@prime-time/engine/core/eventlog.js';
import { courseById, seededCourse } from '../src/courses.js';
import * as S from '../src/sim.js';
import { replayLog } from '../src/replay.js';

// play a few shots the way main.js does, log them the way buildReport() does, then replay the log
function play(courseId, seed, diff, shots) {
  const round = S.newRound(seededCourse(courseById(courseId), seed), seed, diff);
  for (const sh of shots) { if (round.phase === 'holed') S.nextHole(round); S.takeShot(round, sh); let n = 0; while (round.phase === 'flying' && n++ < 60000) S.stepRound(round); }
  const log = new EventLog({ seed, cfg: { course: courseId, diff }, game: 'golf' });
  for (const [hole, club, power, aim, timing] of round.log) log.ball({ hole, club, power, aim, timing: timing ?? null });
  log.finish({ strokes: round.strokes, penalties: round.penalties }, round.log.length);
  return { round, log };
}
const shots = [{ club: 'driver', power: 0.9, aim: 0.02, timing: 0.1 }, { club: 'iron', power: 0.7, aim: -0.01 }, { club: 'wedge', power: 0.5, aim: 0 }, { club: 'putter', power: 0.4, aim: 0 }];

test('a logged round replays to the same card', () => {
  const { round, log } = play('links', 4242, 'standard', shots);
  const r = replayLog(JSON.parse(JSON.stringify(log)));
  assert.ok(r.ok && r.matches, JSON.stringify(r.notes));
  assert.deepEqual(r.strokes, round.strokes); assert.equal(r.shots.length, shots.length);
});

test('a changed shot is reported as different', () => {
  const { log } = play('links', 4242, 'standard', shots), j = JSON.parse(JSON.stringify(log));
  j.balls[0].aim = 2500; j.balls[0].power = 1000;
  assert.equal(replayLog(j).matches, false);
});

test('a challenge report is refused, and a pasted report text round-trips', async () => {
  const { log } = play('links', 7, 'standard', shots), j = JSON.parse(JSON.stringify(log));
  assert.equal(replayLog({ ...j, cfg: { ...j.cfg, challenge: 'pin' } }).ok, false);
  const bug = createBugReport({ marker: 'GOLF LOG', title: 't', describeRun: () => [] });
  const text = await bug.formatReport({ version: 'x', build: '0.4.0', when: 'now', browser: 'b', screen: '1x1', graphics: 'standard', query: '', state: 'aim', tick: 0, camera: 'broadcast', errors: [] }, log);
  const parsed = await bug.parseReport(`  > ${text.split('\n').join('\n  > ')}`); // chat apps indent and quote
  assert.ok(parsed.ok); assert.equal(replayLog(parsed.log).matches, true);
});
