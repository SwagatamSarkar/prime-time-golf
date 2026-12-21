// The view needs a browser to draw, but building it must not throw: this stubs the canvas with a recorder.
import test from 'node:test';
import assert from 'node:assert/strict';

const calls = [];
const ctx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : k === 'createImageData' ? (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : (...a) => { calls.push(String(k)); }), set: (t, k, v) => { t[k] = v; return true; } });
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) };
const { buildHole, buildBallRig, buildSky, paintHole, setPathLine } = await import('../src/view.js');
const { COURSES } = await import('../src/courses.js');

test('every hole of every course paints and builds a scene without throwing', () => {
  for (const c of COURSES) for (let i = 0; i < c.holes.length; i++) {
    const h = c.hole(i), cv = paintHole(h);
    assert.ok(cv.width > 100 && cv.height > 100);
    const v = buildHole(h, { step: 3 });
    assert.ok(v.group.children.length >= 6, `${c.id} ${i}`);
    v.dispose();
  }
  assert.ok(calls.includes('stroke') && calls.includes('fill'));
});

test('the ground mesh follows the height function', () => {
  const h = COURSES[1].hole(0), v = buildHole(h, { step: 3 }), pos = v.group.children[0].geometry.attributes.position;
  for (let k = 0; k < pos.count; k += 97) assert.ok(Math.abs(pos.getY(k) - h.height(pos.getX(k), pos.getZ(k))) < 1e-4);
  v.dispose();
});

test('a sky builds for each theme', () => {
  for (const c of COURSES) { const s = buildSky(c.theme); assert.ok(s.group.children.length >= 3); s.update(0); }
});

test('the ball rig has the ball, the shadow and the aim guide, and the line takes a path', () => {
  const r = buildBallRig();
  assert.equal(r.group.children.length, 5);
  setPathLine(r.line, [[0, 0, 0], [0, 5, 10], [0, 0, 20]]);
  assert.equal(r.line.geometry.drawRange.count, 3);
});
