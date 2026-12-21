// Figure-size report: how tall a player would appear (px, 1080p) for each camera framing in the game, against cricket's Broadcast
// figure (about 110 to 130 px). Report only for now: it does not fail on size. The cap is set by eye from this table (CAP below).
// Golf has no named shots and no golfer figure yet, so the framings below are copied by hand from the camera code in
// src/main.js (render: aim, flight, holed, the menu view, and the first frame of a hole) and the subject is a 1.8 m golfer standing
// where one would be: at the ball, or at the pin once holed. If main.js changes, update FRAMINGS. Needs engine 0.9.0; skipped before.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fovForAspect } from '@prime-time/engine/camera/lens.js';
const fs = await import('@prime-time/engine/camera/figuresize.js').catch(() => null);

const CAP = Infinity;     // set by eye from the table, then this test starts to fail on shots over it
const TWICE = 2 * 130;
const GOLFER_M = 1.8;
const HFOV = 85, VMIN = 40, VMAX = 70;   // main.js resize(): fovForAspect(aspect, 85, 40, 70)

// Camera and golfer for each framing on flat ground, ball at the origin, aiming along +z (as the camera does).
const FRAMINGS = {
  'aim (steady)':        { pos: [0, 7, -15],  look: [0, 0, 30],  golfer: [0, 0.9, 0] },    // 15 m behind the ball, 7 m up, looking 30 m down the line
  'aim (first frame)':   { pos: [0, 9, -16],  look: [0, 0, 100],  golfer: [0, 0.9, 0] },   // first frame of a hole: 16 m behind the tee, 9 m up, looking at the pin (look is a stand-in; only the distance to the golfer counts)
  'flight (settled)':    { pos: [0, 6, -20],  look: [0, 0, 0],    golfer: [0, 0.9, 0] },   // 20 m behind, 6 m up, on the ball (golfer left at the start spot)
  'holed':               { pos: [6, 3.5, -9], look: [0, 1, 0],    golfer: [0, 0.9, 0] },   // beside and short of the pin
  'menu view':           { pos: [0, 14, -30], look: [0, 2, 60],   golfer: null },           // no round: nothing to measure
};

test('figure size by camera framing (report)', { skip: fs ? false : 'engine older than 0.9.0: no camera/figuresize.js' }, () => {
  const rows = [];
  for (const [name, f] of Object.entries(FRAMINGS)) {
    if (!f.golfer) { rows.push({ name, dist: null, wide: null, portrait: null }); continue; }
    const out = {};
    for (const [k, aspect, h] of [['wide', 16 / 9, 1080], ['portrait', 9 / 16, 1920]]) {
      const vfov = fovForAspect(aspect, HFOV, VMIN, VMAX);
      const r = fs.figureHeightPx({ pos: f.pos, target: f.look, vfov }, { subject: f.golfer, heightM: GOLFER_M, shapes: { [k]: { aspect, viewportH: h } }, cap: CAP });
      out[k] = r[k]; out.dist = r.distM;
    }
    rows.push({ name, ...out });
  }
  const line = (r) => `${r.name.padEnd(18)} ${String(r.dist == null ? '-' : r.dist.toFixed(1)).padStart(6)} m  ${String(r.wide ?? '-').padStart(5)} px  ${String(r.portrait ?? '-').padStart(5)} px  ${r.wide == null ? 'no golfer' : (r.wide / 120).toFixed(1) + 'x' + (r.wide > TWICE ? '  > 2x' : '')}`;
  console.log(`\nGolf: how tall a golfer would appear, per camera framing (1080p). Cricket Broadcast = ${fs.CRICKET_BROADCAST_PX.min}-${fs.CRICKET_BROADCAST_PX.max} px.\nframing             dist   16:9      portrait  vs 120 px\n` + rows.map(line).join('\n') + '\n');
  assert.ok(rows.length === Object.keys(FRAMINGS).length);
  assert.ok(rows.every((r) => r.wide == null || Number.isFinite(r.wide)));
});
