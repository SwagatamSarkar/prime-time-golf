// The golfer: the engine's figure rig with golf poses and a club. View only; nothing here touches the sim.
// Figure frame: +x is the figure's left (toward the target for a right-hander), +z is forward (toward the ball), +y up.
import * as THREE from 'three';
import { createFigure, setCharacterDetail } from '@prime-time/engine/figure/rig.js';
import { defaultGolfer } from './field.js';
import { buildHair, buildHeadwear, buildSkirt, buildGlove, buildShoes } from './wardrobe.js';

export const STAND = 0.9;          // metres from the ball to the golfer's feet line
export const DOWNSWING_S = 0.22;   // release to impact; the ball is struck at the end of it
const FOLLOW_S = 0.4;              // impact to the finish
const TOP = 2.5, FINISH = -2.5;    // swing angle at a full backswing and at the finish (0 is address)
const PUTT = 0.45;                 // putting swing size as a share of those

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PIVOT = V(0, 1.38, 0.2), BALL = V(0, 0.08, STAND), GRIP0 = V(0, 0.8, 0.44), BACK = V(-1, 0, 0);
const LIFT = V(-0.35, 0.1, 0.2);   // at the top the hands go on up and out over the trail shoulder, far enough in front that the long lead arm passes the chin, not the head
const ARM = GRIP0.distanceTo(PIVOT), DOWN = GRIP0.clone().sub(PIVOT).normalize(), SHAFT = BALL.clone().sub(GRIP0);
const SHAFT_LEN = SHAFT.length(); SHAFT.normalize();
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const ease = (t) => t * t * (3 - 2 * t);

/** Swing angle for the hands and the club at time `t` seconds after release, from a backswing of `from`. */
export function swingAngle(t, from, putter = false) {
  if (t < DOWNSWING_S) return from * (1 - (t / DOWNSWING_S) ** 2);
  return FINISH * (putter ? PUTT : 1) * ease(clamp((t - DOWNSWING_S) / FOLLOW_S, 0, 1));
}
/** Backswing angle for the power bar, 0..1. */
export const backswing = (charge, putter = false) => TOP * (putter ? PUTT : 1) * clamp(charge, 0, 1);

/** The pose for swing angle `a`. Writes into `p` (from newPose) and returns the club head position. */
export function swingPose(p, a, putter = false) {
  const grip = PIVOT.clone().addScaledVector(DOWN, Math.cos(a) * ARM).addScaledVector(BACK, Math.sin(a) * ARM);
  const hinge = putter ? a : clamp(a * 1.7, -4.3, 4.3); // the wrists cock: the shaft turns further than the arms
  const head = grip.clone().addScaledVector(SHAFT, Math.cos(hinge) * SHAFT_LEN).addScaledVector(BACK, Math.sin(hinge) * SHAFT_LEN);
  // the weight goes to the trail foot going back and onto the lead foot going through, where the trail heel comes up and turns toward the target.
  // A putt keeps both feet flat and the hips still.
  const back = putter ? 0 : clamp(a / TOP, 0, 1), through = putter ? 0 : ease(clamp(a / FINISH, 0, 1));
  // nothing at address or impact, all of it at the top
  const lift = back * back; grip.addScaledVector(LIFT, lift); head.addScaledVector(LIFT, lift);
  p.hipsY = 0.892 + Math.min(0.04, Math.max(0, -a) * 0.02);
  p.pitch = 0.36 - clamp(-a / 2.5, 0, 1) * 0.3;
  // the shoulders turn fully, and the hips under them turn less going back and more going through (p.yaw is the trunk's turn on the hips)
  p.hipTurn = -0.55 * back + 0.85 * through;
  p.yaw = (putter ? -a * 0.12 : -a * (a > 0 ? 0.52 : 0.44)) - p.hipTurn; p.roll = 0;
  // the trail elbow folds down under the hands at the top; the trail knee follows the hips round to the target, not out to the side
  p.elbowR.set(-0.7 + 0.35 * back, -0.7 - 0.3 * back, -0.2);
  p.kneeR.set(-0.15 + 1.1 * through, 0.1, 1 - 0.55 * through);
  p.handR.copy(grip).add(V(-0.035, -0.02, 0)); p.handL.copy(grip).add(V(0.035, 0.02, 0));
  p.footR.set(-0.22, 0, 0); p.footL.set(0.22, 0, 0);
  p.hipsX = 0.11 * through - 0.03 * back;
  p.shoeR.pitch = 0.95 * through; p.shoeR.yaw = -0.12 + 0.75 * through;
  p.shoeL.pitch = 0; p.shoeL.yaw = 0.2;
  return head;
}

export const newPose = () => ({ hipTurn: 0, elbowR: V(), kneeR: V(), hipsX: 0, hipsY: 0.892, pitch: 0.36, yaw: 0, roll: 0, shoeR: { pitch: 0, yaw: -0.12 }, shoeL: { pitch: 0, yaw: 0.2 }, handR: V(), handL: V(), footR: V(-0.22, 0, 0), footL: V(0.22, 0, 0), lookAt: null, dt: 1 / 60 });

/**
 * Where the club head is while reacting: on the grass beside the lead foot, or held up overhead in a cheer. The club
 * keeps its length in the raised hand.
 */
export function reactionClub(hand, mood, t) {
  const head = V(hand.x + 0.12, 0.05, hand.z + 0.35);
  if (mood !== 'cheer') return head;
  const k = ease(clamp(t / 0.35, 0, 1));
  return head.sub(hand).normalize().lerp(V(0.35, 0.93, 0.05), k).normalize().multiplyScalar(SHAFT_LEN).add(hand);
}

/** Reaction for a finished hole, `d` strokes against par: 'cheer', 'sad' or 'nod'. */
export const moodFor = (d) => (d <= -1 ? 'cheer' : d >= 2 ? 'sad' : 'nod');

/** The pose `t` seconds into a reaction. Cheer: hops with both arms up. Nod: a hop and a wave. Sad: head down. Stand (a card's portrait): upright, arms down. Writes into `p`. */
export function reactionPose(p, mood, t) {
  const k = ease(clamp(t / 0.35, 0, 1));
  p.hipTurn = 0; p.elbowR.set(0, 0, 0); p.kneeR.set(0, 0, 0); // none: the rig's own elbow and knee directions
  p.hipsX = 0; p.shoeR.pitch = p.shoeL.pitch = 0; p.shoeR.yaw = -0.12; p.shoeL.yaw = 0.12;
  p.hipsY = 0.9; p.yaw = 0; p.roll = 0; p.pitch = mood === 'sad' ? 0.35 * k : 0.04;
  p.footR.set(-0.17, 0, 0); p.footL.set(0.17, 0, 0);
  if (mood === 'cheer') {
    const hop = t < 2.6 ? Math.abs(Math.sin(t * 6.5)) * 0.2 : 0, pump = Math.sin(Math.min(t, 2.6) * 11) * 0.12;
    p.hipsY += hop; p.footR.y = hop * 0.9; p.footL.y = hop * 0.9; p.roll = Math.sin(t * 6.5) * 0.08 * (t < 2.6 ? 1 : 0);
    // nearly straight arms in a wide V, so they stay clear of the face
    p.handR.set(-0.3 - 0.3 * k, 0.8 + hop + (1.24 + pump) * k, -0.06); p.handL.set(0.3 + 0.3 * k, 0.8 + hop + (1.24 - pump) * k, -0.06);
  } else if (mood === 'nod') {
    const hop = t > 0.15 && t < 0.55 ? Math.sin((t - 0.15) / 0.4 * Math.PI) * 0.1 : 0, wave = Math.sin(t * 8) * 0.12 * (t < 2 ? 1 : 0);
    p.hipsY += hop; p.footR.y = hop; p.footL.y = hop;
    p.handR.set(-0.3 + wave, 0.8 + 0.95 * k, 0.1); p.handL.set(0.3, 0.78, 0.08); // the right arm raised, a wave
  } else {
    p.handR.set(-0.3, 0.78, 0.16); p.handL.set(0.3, 0.78, 0.16);
  }
}

/** Engine v0.22: one continuous body in a man's build, a loose polo with a collar and buttons, belted trousers. */
export const GOLFER_KIT = { build: 'smooth', figure: 'man', neck: 'polo', sleeves: 'short', legwear: 'long', fit: 'loose', face: 'sculpted', hands: 'fist', shirtTrim: 'plain', wristbands: false };

/**
 * The rig's kit for a golfer of `field.js`. `outfit` is an unlocked outfit's colours (shirt, pants, trim), worn over the
 * golfer's own on either tour; null for their own. The rig's own cap is always off: wardrobe.js draws the headwear.
 */
export function kitFor(who, outfit = null) {
  const l = who.look, c = outfit || l, woman = who.tour === 'women';
  // `hands` is set once at creation: sending it again would put the rig's older, flat hands back.
  const { hands, ...base } = GOLFER_KIT;
  return {
    ...base, figure: woman ? 'athlete' : 'athleteMan', fit: 'loose', headwear: 'none',
    legwear: l.legwear === 'skirt' ? 'bare' : l.legwear, sleeves: l.sleeves, design: l.design, height: l.build[0], girth: l.build[1],
    // the rig's own curls stand out past wardrobe.js's curly shape, beside the face
    skin: l.skin, hair: l.hair, hairStyle: l.hairStyle === 'curly' ? 'crop' : l.hairStyle, shirt: c.shirt, pants: c.pants, trim: c.trim,
  };
}

/** Which of wardrobe.js's hair shapes a golfer wears over the rig's close cap; null for a shaved head. */
const CUTS = { shaved: null, curly: 'shortCurly', bun: 'shortBun', crop: 'short' };
export const hairFor = (who) => (who.tour === 'women' ? who.look.hairStyle : CUTS[who.look.hairStyle]);

export function createGolfer(scene, { detail = true } = {}) {
  setCharacterDetail(detail);
  const fig = createFigure(scene, { shoes: 0xf2f2f2 });
  fig.setKit(GOLFER_KIT);
  const headwear = buildHeadwear(fig.head), shoes = buildShoes(fig), skirt = buildSkirt(fig.hips), hair = buildHair(fig.head), glove = buildGlove(fig);
  function dress(who, outfit = null) {
    const kit = kitFor(who, outfit), l = who.look;
    fig.setKit(kit);
    hair(hairFor(who), l.hat === 'cap', l.hair);
    headwear(l.hat, outfit || l.hatColor === null ? kit.shirt : l.hatColor, kit.trim, hairFor(who));
    shoes(kit.height);
    fig.head.scale.setScalar(1.11); // the rig's head is a touch large for a golfer seen close up
    skirt.mesh.visible = l.legwear === 'skirt'; if (skirt.mesh.visible) skirt.colour(kit.pants, kit.trim);
  }
  dress(defaultGolfer());
  const club = new THREE.Group();
  const steel = new THREE.MeshPhongMaterial({ color: 0xcfd6dc, shininess: 80, specular: 0x666666 }), dark = new THREE.MeshPhongMaterial({ color: 0x20242a, shininess: 60, specular: 0x444444 }), rubber = new THREE.MeshLambertMaterial({ color: 0x18181a });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.008, 1, 6), steel);
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.014, 1, 8), rubber); // the top 0.25 m of the shaft
  // heads are modelled with the shaft along +y ending at the origin, and the clubface toward +x (the way the swing travels)
  const bit = (geo, mat, x, y, z, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.z = rz; m.castShadow = true; return m; };
  const heads = {
    driver: new THREE.Group().add(bit(new THREE.SphereGeometry(0.5, 12, 8).scale(0.085, 0.07, 0.11), dark, 0.02, -0.035, 0.05), bit(new THREE.CylinderGeometry(0.012, 0.012, 0.05, 6), steel, 0, -0.02, 0)),
    iron: new THREE.Group().add(bit(new THREE.BoxGeometry(0.014, 0.065, 0.1), steel, 0.012, -0.03, 0.045, -0.5), bit(new THREE.CylinderGeometry(0.012, 0.012, 0.05, 6), steel, 0, -0.012, 0)),
    wedge: new THREE.Group().add(bit(new THREE.BoxGeometry(0.016, 0.06, 0.1), steel, 0.02, -0.03, 0.045, -0.9), bit(new THREE.CylinderGeometry(0.012, 0.012, 0.05, 6), steel, 0, -0.012, 0)),
    putter: new THREE.Group().add(bit(new THREE.BoxGeometry(0.035, 0.04, 0.12), steel, 0.005, -0.02, 0.05), bit(new THREE.BoxGeometry(0.01, 0.012, 0.1), dark, 0.026, -0.02, 0.05)),
  };
  for (const h of Object.values(heads)) { h.visible = false; club.add(h); }
  const headFor = (id) => ({ driver: 'driver', wood: 'driver', iron5: 'iron', iron: 'iron', iron9: 'iron', wedge: 'wedge', sand: 'wedge', putter: 'putter' }[id] || 'iron');
  let kind = 'driver'; heads.driver.visible = true;
  shaft.castShadow = true; club.add(shaft, grip); fig.root.add(club);
  const pose = newPose(), UP = V(0, 1, 0), dir = V(), look = V();
  let t = 0, mode = 'swing';

  const UPSHAFT = V();
  function setClub(headAt, hand) {
    dir.subVectors(headAt, hand); const len = dir.length(); dir.normalize();
    shaft.position.copy(hand).addScaledVector(dir, len * 0.5); shaft.scale.y = len; shaft.quaternion.setFromUnitVectors(UP, dir);
    grip.position.copy(hand).addScaledVector(dir, 0.125); grip.scale.y = 0.25; grip.quaternion.copy(shaft.quaternion);
    const h = heads[kind]; h.position.copy(headAt); h.quaternion.setFromUnitVectors(UP, UPSHAFT.copy(dir).negate()); // the model's +y runs up the shaft
  }
  // The rig mirrors a left-hander itself (setMirror), which the one-piece body needs: a negative scale on the root would turn it inside out.
  function stand(x, y, z, heading, lefty = false) { fig.setMirror(lefty); fig.root.position.set(x, y, z); fig.root.rotation.y = heading; }
  function update() { fig.hips.rotation.y = pose.hipTurn; fig.update(pose); glove(); if (skirt.mesh.visible) skirt.drape(fig.joints, fig.torso.rotation.x); }
  return {
    figure: fig,
    /** Draw this golfer of `field.js`, in an unlocked outfit's colours or (null) their own. */
    dress,
    /** Feet position in the world (y = ground height) and the direction the ball will be hit. A left-hander is the mirror image across the aim line (the caller puts them on the other side of the ball). */
    place(x, y, z, aim, lefty = false) { stand(x, y, z, Math.atan2(-Math.cos(aim), Math.sin(aim)) + (lefty ? Math.PI : 0), lefty); },
    /** Stand at a spot facing `heading`, off the swing (a finished hole). */
    stand,
    /** Stand at `angle` of the swing (0 = address). */
    swing(angle, putter, dt, lookAt = null) {
      mode = 'swing'; t = 0;
      const headAt = swingPose(pose, angle, putter);
      pose.dt = dt; pose.lookAt = lookAt;
      setClub(headAt, pose.handL);
      fig.setFace('neutral'); update();
    },
    react(mood, dt) {
      if (mode !== mood) { mode = mood; t = 0; }
      t += dt; reactionPose(pose, mood, t); pose.dt = dt;
      // a sad golfer looks at the grass just ahead
      pose.lookAt = mood === 'sad' ? fig.root.localToWorld(look.set(0, 0, 2.6)) : null;
      // the club is in the left (lead) hand
      setClub(reactionClub(pose.handL, mood, t), pose.handL);
      fig.setFace(mood === 'sad' ? 'sad' : mood === 'stand' ? 'neutral' : 'joy'); update();
    },
    /** Which club is in hand: 'driver', 'iron', 'wedge' or 'putter'. */
    setClub(id) { const next = headFor(id); if (next === kind) return; heads[kind].visible = false; kind = next; heads[kind].visible = true; },
    setVisible: (on) => fig.setVisible(on),
  };
}
