// The golfer's swing as numbers: where the club is at address, at the top and through the ball.
import test from 'node:test';
import assert from 'node:assert/strict';

const g = await import('../src/golfer.js');
const { GOLFERS, defaultGolfer } = await import('../src/field.js');

test('at address the club head sits by the ball', () => {
  const head = g.swingPose(g.newPose(), 0);
  assert.ok(Math.hypot(head.x, head.y - 0.08, head.z - g.STAND) < 0.01);
});

test('the backswing goes away from the target and the finish toward it', () => {
  const top = g.newPose(), end = g.newPose();
  g.swingPose(top, g.backswing(1)); g.swingPose(end, g.swingAngle(2, g.backswing(1)));
  assert.ok(top.handL.x < -0.2 && top.handL.y > 1.3);
  assert.ok(end.handL.x > 0.2 && end.handL.y > 1.3);
});

test('the swing is back at the ball at the moment of impact, and a putt is smaller', () => {
  assert.ok(Math.abs(g.swingAngle(g.DOWNSWING_S, g.backswing(1))) < 1e-6);
  assert.ok(g.backswing(1, true) < g.backswing(1) / 2);
});

test('reactions follow the score', () => {
  assert.equal(g.moodFor(-1), 'cheer'); assert.equal(g.moodFor(0), 'nod'); assert.equal(g.moodFor(2), 'sad');
});

test('every hole-out reaction moves: cheers hop with arms up, nods wave, sad stays low', () => {
  const at = (m, t) => { const p = g.newPose(); g.reactionPose(p, m, t); return p; };
  assert.ok(at('cheer', 0.5).handR.y > 1.7 && at('cheer', 0.5).handL.y > 1.7);
  assert.ok(Math.max(...[0.1, 0.25, 0.4, 0.55].map((t) => at('cheer', t).footR.y)) > 0.05);
  assert.ok(at('nod', 0.5).handR.y > 1.4 && at('nod', 0.5).handL.y < 1);
  assert.notEqual(at('nod', 0.6).handR.x, at('nod', 0.7).handR.x);
  assert.ok(at('sad', 1).pitch > 0.3);
});

test('the weight goes to the lead foot and the trail heel comes up after a full shot, and a putt keeps both feet flat', () => {
  const top = g.newPose(), end = g.newPose(), putt = g.newPose();
  g.swingPose(top, g.backswing(1)); g.swingPose(end, g.swingAngle(2, g.backswing(1))); g.swingPose(putt, g.swingAngle(2, g.backswing(1, true), true), true);
  assert.ok(top.hipsX < 0 && end.hipsX > 0.08);
  assert.ok(end.shoeR.pitch > 0.7 && end.shoeL.pitch === 0 && end.footL.y === 0);
  assert.ok(putt.shoeR.pitch === 0 && putt.hipsX === 0);
  g.reactionPose(end, 'nod', 1); assert.ok(end.shoeR.pitch === 0 && end.hipsX === 0, 'a reaction starts from flat feet');
});

test('a left-hander is a true mirror image: the hands and feet land in mirrored places and the body is not turned inside out', async () => {
  const ctx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : () => ({ addColorStop() {} })), set: (t, k, v) => { t[k] = v; return true; } });
  globalThis.document ??= { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) };
  const THREE = await import('three'), scene = new THREE.Scene(), golfer = g.createGolfer(scene), J = golfer.figure.joints;
  const at = (lefty) => { golfer.place(lefty ? -g.STAND : g.STAND, 0, 0, 0, lefty); golfer.swing(g.backswing(0.6), false, 0); scene.updateMatrixWorld(true); return [J.armL.c, J.armR.c, J.legL.c, J.legR.c, J.armL.b].map((v) => v.clone()); };
  const r = at(false), l = at(true);
  r.forEach((v, i) => assert.ok(Math.hypot(v.x + l[i].x, v.y - l[i].y, v.z - l[i].z) < 1e-6, `joint ${i}`));
  assert.ok(golfer.figure.bones.every((b) => b.matrixWorld.determinant() > 0));
  assert.ok(Math.abs(r[0].x) < g.STAND, 'the hands are between the feet and the ball');
});

test('every golfer of the field gets the athlete frame of their tour, and a skirt is drawn over bare legs', () => {
  for (const who of GOLFERS) {
    const kit = g.kitFor(who), l = who.look;
    assert.equal(kit.figure, who.tour === 'women' ? 'athlete' : 'athleteMan', who.id);
    assert.equal(kit.legwear, l.legwear === 'skirt' ? 'bare' : l.legwear, who.id);
    assert.equal(kit.headwear, 'none', 'wardrobe.js draws the cap');
    assert.ok(!('hands' in kit), 'hands are set once, at creation');
    assert.deepEqual([kit.shirt, kit.pants, kit.trim, kit.height, kit.girth], [l.shirt, l.pants, l.trim, ...l.build], who.id);
  }
});

test('an unlocked outfit changes the colours on both tours and nothing else', () => {
  const outfit = { shirt: 0x111111, pants: 0x222222, trim: 0x333333 };
  for (const tour of ['men', 'women']) {
    const who = defaultGolfer(tour), own = g.kitFor(who), worn = g.kitFor(who, outfit);
    assert.deepEqual(worn, { ...own, ...outfit });
  }
});

test('hair: women keep their style, men get a cut, a shaved head gets none, and the rig draws no curls of its own', () => {
  const men = (hairStyle) => g.hairFor({ tour: 'men', look: { hairStyle } });
  assert.equal(men('shaved'), null);
  assert.deepEqual([men('crop'), men('curly'), men('bun')], ['short', 'shortCurly', 'shortBun']);
  for (const who of GOLFERS.filter((x) => x.tour === 'women')) assert.equal(g.hairFor(who), who.look.hairStyle);
  for (const who of GOLFERS) assert.notEqual(g.kitFor(who).hairStyle, 'curly', who.id);
});

test('the club keeps to the grass in a reaction, and in a cheer is raised at its own length', () => {
  const p = g.newPose();
  g.reactionPose(p, 'nod', 1);
  assert.ok(g.reactionClub(p.handL, 'nod', 1).y < 0.1);
  g.reactionPose(p, 'cheer', 1);
  const head = g.reactionClub(p.handL, 'cheer', 1);
  assert.ok(head.y > p.handL.y + 0.5, 'held up');
  assert.ok(head.distanceTo(p.handL) < 0.9, 'not stretched down to the ground');
});

test('the glove is on the lead hand, for a left-hander too', async () => {
  const THREE = await import('three'), scene = new THREE.Scene(), golfer = g.createGolfer(scene), lead = golfer.figure.joints.armL, trail = golfer.figure.joints.armR;
  for (const who of [defaultGolfer('men'), GOLFERS.find((x) => x.hand === 'left')]) {
    golfer.dress(who); golfer.stand(0, 0, 0, 0, who.hand === 'left');
    for (let k = 0; k < 60; k++) golfer.react('nod', 1 / 60);
    scene.updateMatrixWorld(true);
    const gloves = []; golfer.figure.body.traverse((o) => { if (o.isMesh && o.material.color?.getHex() === 0xf6f6f2) gloves.push(o.getWorldPosition(new THREE.Vector3())); });
    assert.equal(gloves.length, 1, who.id);
    assert.ok(gloves[0].distanceTo(lead.c) < gloves[0].distanceTo(trail.c), who.id);
  }
});

test('at the top the hands are high over the trail side and the shoulders turn further than the hips; address and impact stay square', () => {
  const at = (a, putter = false) => { const p = g.newPose(); g.swingPose(p, a, putter); return p; };
  const top = at(g.backswing(1)), address = at(0), end = at(g.swingAngle(2, g.backswing(1))), putt = at(g.backswing(1, true), true);
  assert.ok(top.handL.y > 1.8 && top.handL.x < -0.45);
  assert.ok(Math.abs(top.yaw + top.hipTurn) > 1.2 && Math.abs(top.hipTurn) < 0.7);
  assert.ok(address.hipTurn === 0 && address.yaw === 0 && putt.hipTurn === 0);
  assert.ok(end.kneeR.x > 0.8 && end.footR.y === 0, 'the trail knee turns to the target with the toe down');
  g.reactionPose(end, 'nod', 1); assert.ok(end.hipTurn === 0 && end.kneeR.length() === 0, 'a reaction starts square');
});

test('at the top the lead arm stays long', async () => {
  const THREE = await import('three'), scene = new THREE.Scene(), golfer = g.createGolfer(scene);
  golfer.place(0, 0, 0, 0); golfer.swing(g.backswing(1), false, 0); scene.updateMatrixWorld(true);
  const j = golfer.figure.joints.armL, bend = Math.PI - j.a.clone().sub(j.b).angleTo(j.c.clone().sub(j.b));
  assert.ok(bend < 0.45, `lead elbow bent ${Math.round(bend * 180 / Math.PI)} degrees`);
});

test('at the top the lead arm passes clear of the head', async () => {
  const THREE = await import('three'), scene = new THREE.Scene(), golfer = g.createGolfer(scene);
  golfer.place(0, 0, 0, 0); golfer.swing(g.backswing(1), false, 0); scene.updateMatrixWorld(true);
  const head = golfer.figure.head.getWorldPosition(new THREE.Vector3()), j = golfer.figure.joints.armL;
  for (const [a, b] of [[j.a, j.b], [j.b, j.c]]) {
    const near = new THREE.Line3(a, b).closestPointToPoint(head, true, new THREE.Vector3());
    assert.ok(near.distanceTo(head) > 0.18, `arm ${near.distanceTo(head).toFixed(2)} m from the head`);
  }
});
