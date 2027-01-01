// Prime Time Golf: the browser side. The rules and the physics are in sim.js (pure and tested); this file reads the keys,
// shows the hole and the HUD, and calls the engine for the things any game needs (seeds, share links, screens, sound,
// quality, camera lens, the WebGL guard).
import { playIntro } from './intro.js';
import * as THREE from 'three';
import { seedRandom } from '@prime-time/engine/core/rng.js';
import { pixelRatioFor, normalizeTier, startsLowUa, autoStep, newAutoState, smooth } from '@prime-time/engine/render/quality.js';
import { showNoWebGL, createGlGuard } from '@prime-time/engine/render/glguard.js';
import { fovForAspect } from '@prime-time/engine/camera/lens.js';
import { esc } from '@prime-time/engine/core/esc.js';
import { COURSES, courseById, parOf, seededCourse } from './courses.js';
import * as S from './sim.js';
import { STEPS, Lesson, PRACTICE, spotsOf, stepRoundFor } from './lesson.js';
import { coachMode, shotComment, preShotTip } from './coach.js';
import { chargeStep, puttBarCap, puttBarRange, puttPower, slidOff } from './swing.js';
import { canChange } from './states.js';
import { SoundFX } from './audio.js';
import { buildHole, buildBallRig, buildSky, setPathLine, buildTracer, buildFxView, buildRain, buildSunGlow, setTreeSway } from './view.js';
import { buildBackdrop } from './backdrop.js';
import { WEATHER, weatherFor, withWeather, fogRange, makeRain, rainStep } from './weather.js';
import { createFx, sinkAmount, flagShake, landingKind } from './fx.js';
import { loadSkyImage } from './skybox.js';
import { Ambience } from './ambience.js';
import { guiding, stepLine, scoreWords, snapPower, GOLF_WORDS } from './guide.js';
import { damp } from './smooth.js';
import { NUDGE, aimStep, dragScale, makeWheel, isTapPress, groundHit, nextButton } from './desk.js';
import { startIndex } from '@prime-time/engine/core/padnav.js';
import { flyoverPose } from './flyover.js';
import { buildLife } from './life.js';
import { createPost, POST_LOOK } from '@prime-time/engine/render/post.js';
import * as M from './season.js';
import { towerCam, landingCam, zoomFov } from './broadcast.js';
import { daylight, backLight } from './daylight.js';
import { setBackLight } from '@prime-time/engine/figure/rig.js';
import { dist, distNum, speed, setYards } from './units.js';
import { golferById, defaultGolfer, tourGolfers } from './field.js';
import { loadPick, savePick, choose, picked } from './pick.js';
import { makePortraits, cardHtml } from './cards.js';
import { modsFor, forwardTee } from './ratings.js';
import { createGolfer, moodFor, backswing, swingAngle, DOWNSWING_S, STAND } from './golfer.js';
import * as R from './records.js';
import * as C from './challenges.js';
import { EventLog } from '@prime-time/engine/core/eventlog.js';
import { createBugReport, noteError } from '@prime-time/engine/core/bugreport.js';
import { dailyRound, randomRound, roundFromLink, linkFor, dateKey, shareNote } from './shareplay.js';

const BUILD = '0.5.0'; // versions share links and the daily seed; bumped (Dec 23, 2026) when the cup began to move with the round's seed and the daily round and season began to draw from all ten courses
const $ = (id) => document.getElementById(id);
const canvas = $('c');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); } catch { showNoWebGL(); throw new Error('no WebGL'); }
const params = new URLSearchParams(location.search);
const SET_KEY = 'golf-settings';
const settings = (() => { const d = { reduce: matchMedia('(prefers-reduced-motion: reduce)').matches, quality: 'auto', tut: false, volume: 100, muted: false, weather: 'auto', yards: false, lefty: false, cb: false, coach: true, haptics: true, ambience: true, music: true, helper: true }; try { const r = JSON.parse(localStorage.getItem(SET_KEY) || '{}'); return { reduce: typeof r.reduce === 'boolean' ? r.reduce : d.reduce, quality: ['auto', 'low', 'standard'].includes(r.quality) ? r.quality : 'auto', tut: !!r.tut, volume: Number.isFinite(+r.volume) ? Math.max(0, Math.min(100, +r.volume)) : 100, muted: !!r.muted, weather: ['auto', 'clear', 'overcast', 'mist', 'rain'].includes(r.weather) ? r.weather : 'auto', yards: !!r.yards, lefty: !!r.lefty, cb: !!r.cb, coach: typeof r.coach === 'boolean' ? r.coach : true, haptics: typeof r.haptics === 'boolean' ? r.haptics : true, ambience: r.ambience !== false, music: r.music !== false, helper: r.helper !== false }; } catch { return d; } })();
setYards(settings.yards);
document.body.classList.toggle('cb', settings.cb);
const needText = (t) => t.replace(/(\d+) m\b/g, (_, n) => dist(+n)); // unlock texts are written in metres
// haptics (R2): a short buzz on the strike (stronger for a harder hit) and a pattern when the ball drops; phones that have `navigator.vibrate` (not iPhone Safari), switched off in Settings
const buzz = (pattern) => { if (settings.haptics && navigator.vibrate) { try { navigator.vibrate(pattern); } catch { /* not allowed: ignore */ } } };
const saveSettings = () => { try { localStorage.setItem(SET_KEY, JSON.stringify(settings)); } catch { /* storage may be off */ } };
const autoTier = startsLowUa(navigator.userAgent) ? 'low' : 'standard';
const tier = normalizeTier(params.get('quality') || (settings.quality === 'auto' ? autoTier : settings.quality));
document.body.classList.toggle('reduce-motion', settings.reduce);
renderer.setPixelRatio(pixelRatioFor(tier, window.devicePixelRatio, startsLowUa(navigator.userAgent)));
const guard = createGlGuard(canvas, { onRestored() { if (round) loadHole(round.hole, false); } });

if (tier !== 'low') { renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12; }
// a laptop or desktop (a mouse or a trackpad is the main pointer): key names on the buttons, focus in the panels, the distance under the cursor
const DESK = matchMedia('(hover:hover) and (pointer:fine)'), deskNow = () => document.body.classList.toggle('desk', DESK.matches); deskNow(); DESK.addEventListener?.('change', deskNow);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, 1, 0.3, 2500);
// the cricket screen finish (engine render/post.js): HDR, a light bloom, then contrast, saturation and a vignette before the tone map. Standard tier on a desktop only; ?post=0 turns it off
const POST_ON = tier === 'standard' && !startsLowUa(navigator.userAgent) && params.get('post') !== '0';
Object.assign(POST_LOOK.day, { threshold: 1.0, strength: 0.14, radius: 0.55, contrast: 1.0, saturation: 1.02, vignette: 0.1, split: 0 }); // R2: was contrast 1.06, saturation 1.14, vignette 0.2, which crushed the tree greens and shadows next to the ungraded view
const post = POST_ON ? createPost(renderer, scene, camera) : null; if (post) post.setLook('day');
// Auto quality (step 6): with Graphics on Auto and no ?quality=, a slow smoothed frame time steps the live look down (no shadows, no screen finish, lower pixel ratio),
// and one step back up if it runs comfortably fast for a while. The page's own tier (set at load) is the ceiling. Looks only.
let liveTier = tier, postNow = !!post, msAvg = 16.7, autoSt = newAutoState(); const tierChanges = [];
const autoLive = () => settings.quality === 'auto' && !params.get('quality') && tier !== 'low';
const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 1.5); scene.add(sun, sun.target);
// cricket's rim light: a soft warm light from beyond the golfer, toward the camera, that outlines the shoulders and the ball line against the grass (no shadow)
const rim = new THREE.DirectionalLight(0xfff0d8, 0.3); rim.visible = tier !== 'low'; scene.add(rim, rim.target);
// real sun shadows on the standard tier: one box around the ball and golfer that follows them; the low tier skips it
const SHADOWS = tier !== 'low', SHADOW_R = 55, sunDir = new THREE.Vector3(-70, 110, -50);
if (SHADOWS) {
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.05;
  Object.assign(sun.shadow.camera, { left: -SHADOW_R, right: SHADOW_R, top: SHADOW_R, bottom: -SHADOW_R, near: 1, far: 420 });
}
function aimSun(x, y, z) { sun.target.position.set(x, y, z); sun.position.copy(sun.target.position).addScaledVector(sunDir, 1); sun.target.updateMatrixWorld(); }
const rig = buildBallRig(); scene.add(rig.group);
const tracer = buildTracer(); scene.add(tracer.mesh);
const fx = createFx(7), fxView = buildFxView(fx); scene.add(fxView.group);
const life = buildLife(); scene.add(life.group);
const rainDrops = makeRain(), rain = buildRain(rainDrops); scene.add(rain.mesh); let rainOn = false;
fx.enabled = !settings.reduce;
const crowd = () => holeView?.group.userData.stand?.userData.crowd; // the crowd at the last green, if this hole has one
let holedAt = -1, ballHide = 0; // when the ball dropped into the cup (ms), and how long the ball stays hidden after a splash (s)
const golfer = createGolfer(scene, { detail: tier !== 'low' }); golfer.setVisible(false);
// the swing in progress (release to finish) and where the golfer stands; view only, the sim is struck at impact
let swung = null, spot = null, mood = 'nod';
// the timed tap: after the power is set a marker sweeps the bar; the second tap decides the curve. null when not waiting for it
// camera: 'broadcast' follows the ball on a long lens and cuts to a landing camera; 'classic' chases it from behind
const CAM_KEY = 'golf-cam';
let camMode = (() => { try { return localStorage.getItem(CAM_KEY) === 'classic' ? 'classic' : 'broadcast'; } catch { return 'broadcast'; } })();
let landCam = null, baseFov = 60, wantFov = 60, landSide = 1;
let intro = null; const INTRO_S = 4.2, CARD_S = 6; // the first tee's flyover is longer, to read the golfer's card // the hole flyover before aiming; null when not playing it
let showGrid = true; // G toggles the putting grid
// the swing's input (src/swing.js): the bar runs back down after 100%, a putting bar reaches only as far as the putt needs, a thumb slid off the button cancels
let chargeDir = 1, puttCap = 1, cancelArmed = false, swingPtr = null, lastRecompute = 0;
const hudStats = { calls: 0, ms: 0, max: 0 }; // time spent in recompute() (the prediction and the HUD), for the phone stutter check
const guideFull = () => !round || round.rules.id !== 'pro'; // Pro shows club distances and slope arrows only: no line, no dots
const powerOf = (f) => (club === 'putter' ? puttPower(f, puttCap) : Math.max(0.04, f)); // bar fraction to the sim's power
const barOf = (power) => (club === 'putter' ? Math.min(1, power / puttCap) : power); // and back (the caddie's mark)
const htmlCache = new Map();
const setHtml = (id, html) => { if (htmlCache.get(id) === html) return false; htmlCache.set(id, html); $(id).innerHTML = html; return true; }; // rebuild only what changed
let tap = null; const TIMED_KEY = 'golf-timed';
let timed = (() => { try { return localStorage.getItem(TIMED_KEY) !== '0'; } catch { return true; } })();
const setTimed = (on) => { timed = on; try { localStorage.setItem(TIMED_KEY, on ? '1' : '0'); } catch { /* storage may be off */ } };
const sound = new SoundFX(); sound.muted = settings.muted; sound.volume = sound.volume * settings.volume / 100;
const ambience = new Ambience(sound);
// the menu has sound too, from the first key or tap (a browser will not start audio before one)
for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, () => sound.init());
let sky = null, skyTheme = null;

// ------------------------------------------------------------ state
let state = 'menu', round = null, session = null, holeView = null, course = COURSES[0], menuCourse = COURSES[0].id;
let aim = 0, club = 'driver', charge = 0, charging = false, camPos = new THREE.Vector3(0, 8, -14), camLook = new THREE.Vector3(), acc = 0, last = performance.now();
let toastTimer = 0, dirty = true, tip = null, challenge = null;
const keys = new Set();
const bestKey = (id, tour) => (tour === 'women' ? `golf-best-women-${id}` : `golf-best-${id}`);
const best = (id, tour = 'men') => { try { return Number(localStorage.getItem(bestKey(id, tour))) || null; } catch { return null; } };
const setBest = (id, tour, n) => { try { localStorage.setItem(bestKey(id, tour), String(n)); } catch { /* storage may be off */ } };

function go(next) { if (state === next) return true; if (!canChange(state, next)) { console.warn('golf: state change not in the table', state, next); } state = next; document.body.classList.toggle('inmenu', state === 'menu' || state === 'card'); document.body.classList.toggle('holed', state === 'holed'); return true; }

const BLUE_SKY = true; // clear days use the drawn sky; the photographs still give the sun's direction
// light: the theme's own, graded by the time of day for this hole (src/daylight.js); a loaded sky picture supplies the sun direction and the fog colour
let wx = WEATHER.clear; // the round's weather (the menu flyover is always clear)
let theme = null, light = daylight(4, 9), skyImg = null; const baseSunDir = new THREE.Vector3(-70, 110, -50).normalize(), tintC = new THREE.Color();
const fogTo = new THREE.Color(), horizonC = new THREE.Color(), skyTopC = new THREE.Color(), glow = buildSunGlow(); scene.add(glow);
let bd = null, bdTheme = null;
function relight() {
  const T = theme; if (!T) return;
  const L = withWeather(light, wx);
  tintC.setRGB(...L.tint);
  sun.color.set(T.sun.color).multiply(tintC); sun.intensity = T.sun.intensity * L.sun; rim.intensity = 0.3 * L.sun; hemi.intensity = T.hemi.intensity * L.ambient; setBackLight(backLight(L));
  sunDir.copy(baseSunDir); sunDir.y *= light.low; sunDir.setLength(200);
  aimSun(sun.target.position.x, sun.target.position.y, sun.target.position.z);
  // R2: the horizon colour is the theme's own (sand for the desert, blue-grey for the alpine and the coast, cream for the old town), taken a little toward its sky
  // so it has body, and (in clear weather) half-mixed with the sky picture's horizon so there is no seam where the land meets the picture. It was the picture's
  // horizon alone, near white on all three photos, which washed every course the same pale grey.
  const fog = horizonC.set(T.sky.fog).lerp(skyTopC.set(T.sky.top), 0.45);
  if (skyImg && wx.sky && !BLUE_SKY) fog.lerp(skyImg.fog, 0.5);
  // weather greys are tinted by the theme too, and darker than before, so mist and rain keep the course's hue
  scene.fog.color.copy(fog).multiply(tintC).lerp(fogTo.setRGB(...wx.fogTo).lerp(horizonC.set(T.sky.fog), 0.25), wx.grey);
  [scene.fog.near, scene.fog.far] = fogRange(T.sky.fogNear * 1.15, T.sky.fogFar * 1.45, wx);
  // clear weather shows the sky picture; any other weather is a flat grey (the picture is a sunny sky)
  const pic = skyImg && wx.sky && !BLUE_SKY;
  if (!pic) scene.background = scene.fog.color.clone();
  if (pic) { scene.background = skyImg.texture; scene.backgroundIntensity = skyImg.intensity * (0.5 + 0.5 * L.ambient); }
  if (sky) { sky.group.visible = wx.sky; sky.blend(pic ? 0.4 : 1); }
  if (bd) bd.setFog(scene.fog.color, 0.22 + 0.2 * wx.grey); // R2: was 0.55 * grey, which turned every far shape into a flat grey slab in overcast, mist and rain
  glow.visible = wx.sky; glow.material.opacity = Math.min(1, 0.85 * L.sun);
}
function applyTheme(next, lightFor = daylight(4, 9)) {
  const T = next; theme = T; light = lightFor; skyImg = null;
  scene.fog = new THREE.Fog(new THREE.Color(T.sky.fog), T.sky.fogNear, T.sky.fogFar);
  hemi.color.set(T.hemi.sky); hemi.groundColor.set(T.hemi.ground);
  baseSunDir.set(...T.sun.dir).normalize(); relight();
  if (skyTheme !== T) { if (sky) { scene.remove(sky.group); } sky = buildSky(T); scene.add(sky.group); skyTheme = T; }
  if (bdTheme !== T) { if (bd) { scene.remove(bd.group); bd.dispose(); } bd = buildBackdrop(T); scene.add(bd.group); bdTheme = T; relight(); }
  // a photographed sky replaces the drawn one once it has loaded; the drawn one stays as the fallback
  sky.group.visible = true;
  if (T.skyImage) loadSkyImage(T.skyImage).then((img) => {
    if (theme !== T) return;
    skyImg = img;
    if (SHADOWS && img.elevation > 0.35) baseSunDir.set(img.sun.x, img.sun.y, img.sun.z).normalize();
    relight();
  }).catch((e) => console.warn('golf: sky image failed, keeping the drawn sky', e));
}
let bdY = 0;
const SKY_FOLLOW = () => {
  if (sky) sky.group.position.set(camera.position.x, 0, camera.position.z);
  if (bd) bd.group.position.set(camera.position.x, bdY, camera.position.z);
  // the sun's glow sits far along the sun's direction, so it is in view only when the camera looks toward it
  glow.position.copy(camera.position).addScaledVector(sunDir, 9);
};

/** `withIntro`: fly over the hole from the green back to the tee first (any tap or key skips it). */
function loadHole(i, withIntro = true) {
  if (holeView) { scene.remove(holeView.group); holeView.dispose(); }
  const h = course.hole(i), r = round;
  applyTheme(course.theme, params.has('time') ? daylight({ morning: 0, midday: 4, evening: 8 }[params.get('time')] ?? 4, 9) : daylight(i, course.holes.length)); // ?time= previews the light
  holeView = buildHole(h, { step: tier === 'low' ? 2.5 : 1.5, last: i === course.holes.length - 1, number: i + 1 }); scene.add(holeView.group); bdY = holeView.baseY - 2;
  swung = null; spot = null; fx.clear(); holedAt = -1; ballHide = 0;
  const lx = r.lie[0], lz = r.lie[1];
  aim = S.aimToPin(h, lx, lz); club = S.recommendClub(r); charge = 0; charging = false; tip = null; dirty = true;
  camPos.set(lx - Math.sin(aim) * 16, h.height(lx, lz) + 9, lz - Math.cos(aim) * 16); camLook.set(h.pin[0], h.height(h.pin[0], h.pin[1]), h.pin[1]);
  tracer.clear();
  // the first tee shows the golfer's card; with reduced motion the camera holds still behind the tee for it instead
  const card = i === 0 && !challenge; intro = withIntro && (card || !settings.reduce) ? { t: 0, hole: i, card, dur: card ? CARD_S : INTRO_S, still: settings.reduce } : null; showIntro(h, r);
  coachShow(null, coachTipNow());
  updateHud();
}

const pickWeather = (seed) => { const q = params.get('weather'); wx = WEATHER[q] || weatherFor(seed, settings.weather); };
function startRound(kind) {
  endLesson();
  driveNote = ''; challenge = null;
  preview = null;
  // Every round is played as a golfer, with their ratings and tee: a season or a shared link names one, otherwise it is yours.
  playing = kind.golfer ? golferById(kind.golfer) : who; applyLook();
  session = kind; session.golfer = playing.id;
  guideKey = ''; course = seededCourse(courseById(kind.course || menuCourse), kind.seed, forwardTee(playing)); session.course = course.id; // the cup is drawn from the round's seed
  round = S.newRound(course, kind.seed, kind.diff || 'standard', modsFor(playing));
  seedRandom(kind.seed); pickWeather(kind.seed);
  $('menu').style.display = 'none'; $('card').style.display = 'none';
  go('aim'); loadHole(0);
  if (!settings.tut) openTutorial();
  toast(course.name, kind.kind === 'daily' ? `Daily round ${kind.date}` : kind.kind === 'shared' ? 'Shared round' : `Seed ${kind.seed}`);
}

// ------------------------------------------------------------ HUD
const SURFACE_LABEL = { tee: 'tee', fairway: 'fairway', fringe: 'fringe', rough: 'first cut', deep: 'deep rough', sand: 'bunker', green: 'green' };
function slopeText(l) {
  const up = Math.round(Math.abs(l.along) * 100), side = Math.round(Math.abs(l.across) * 100);
  return (up >= 2 ? (l.along > 0 ? 'uphill ' : 'downhill ') + up + '%' : 'flat') + (side >= 3 ? ' · ' + (l.across > 0 ? 'ball above feet' : 'ball below feet') : '');
}
function updateHud() {
  if (!round) return;
  const h = S.holeOf(round), t = S.totals(round), b = round.ball;
  const strokes = S.strokesOn(round) + (state === 'aim' ? 1 : 0);
  setHtml('info', `<div class="bug"><span class="hn">${round.hole + 1}</span><span class="ht"><b>${esc(h.name)}</b><small><span class="cn">${esc(course.name)} · </span>Par ${h.par} · ${dist(h.length)}${round.diff !== 'standard' ? `<i class="df"> · ${round.rules.label}</i>` : ''}</small></span><span class="st"><i>${challenge ? 'ATTEMPT' : 'STROKE'}</i>${challenge ? `${challenge.k + 1}/${challenge.plan.length}` : strokes}</span><span class="st"><i>${challenge ? 'SCORE' : 'ROUND'}</i>${challenge ? (challenge.scores.length ? C.format(challenge.id, C.total(challenge.id, challenge.scores)) : '–') : t.played ? S.toParText(t.toPar) : '–'}</span></div>`);
  const w = round.wind, sp = Math.hypot(w.x, w.z), arrow = Math.atan2(w.x, w.z) - aim;
  setHtml('wind', `Wind<br><span id="windArrow" style="transform:rotate(${arrow}rad)">↑</span><br>${speed(sp)}${round.rules.gust ? '<br>gusts' : ''}`);
  const clubsNew = setHtml('clubs', S.CLUBS.map((c, i) => `<button type="button" data-club="${c.id}" title="${c.label}" class="${c.id === club ? 'on' : ''}"><kbd>${i + 1}</kbd><span class="full">${c.label}</span><span class="short">${c.short}</span></button>`).join(''));
  if (clubsNew) btnKey = ''; // the buttons were rebuilt: let syncButtons set them again
  if (state === 'aim') {
    const rise = S.pinRise(round), l = S.lieInfo(h, b, aim), putt = club === 'putter', pro = !guideFull();
    // what the player is told: Easy and Standard get the predicted landing once they charge (or ask the caddie); Pro gets the club's distance, and on the green the slope arrows only
    const bits = [], est = tip;
    if (!(pro && putt)) bits.push(slopeText(l));
    if (pro) { if (!putt) { const f = S.flatShot(club, 1, round.mods); bits.push(`${S.clubById(club).label} at full power: carries ${dist(f.carry)}, runs to ${dist(f.total)}`); } }
    else if (est) {
      const viaCaddie = tipPower !== null && !(charge > 0);
      if (!helping() && (charge > 0 || tipPower !== null)) { if (!putt && est.carry) bits.push('carry ' + dist(Math.hypot(est.carry[0] - b.x, est.carry[1] - b.z))); bits.push(`ends ~${dist(est.dist)} at ${Math.round((viaCaddie ? barOf(tipPower) : charge) * 100)}%${viaCaddie ? ' (caddie)' : ''}`); }
      if (est.treeHits) bits.push('TREES in the way');
      if (est.end.state === 'water') bits.push('WATER');
    }
    const level = pro && putt ? '' : ` · pin ${Math.abs(rise) < 0.5 ? 'level' : dist(Math.abs(rise)) + ' ' + (rise > 0 ? 'above' : 'below')}`;
    setHtml('dist', `To pin ${dist(S.distToPin(round))}${level} · ${esc(SURFACE_LABEL[b.surface] || b.surface)}<br><small>${bits.map(esc).join(' · ')}</small>`);
  } else setHtml('dist', '');
  const fillW = `${Math.round(charge * 100)}%`; if (htmlCache.get('fillW') !== fillW) { htmlCache.set('fillW', fillW); $('fill').style.width = fillW; }
  const markL = tipPower === null ? '-10px' : `${Math.round(barOf(tipPower) * 100)}%`; if (htmlCache.get('markL') !== markL) { htmlCache.set('markL', markL); $('mark').style.left = markL; }
}
let tipPower = null;
function toast(text, sub = '', ms = 2200) {
  const el = $('toast'); el.innerHTML = `${esc(text)}${sub ? `<small>${esc(sub)}</small>` : ''}`; el.style.opacity = 1;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.style.opacity = 0; }, ms);
}
// the coach line (src/coach.js): a comment after a shot and a tip before one; Easy gets both, Standard the comment, Pro nothing (and Settings can switch it off)
let coachLines = null, lastComment = null, guideKey = '';
// first-timer help (src/guide.js): on Easy the caddie sets each shot up, the coach box says what to do, and a near miss of the gold mark counts
const helping = () => !!round && guiding(round.rules.id, settings.helper, !!challenge);
/** Once per shot, as soon as the player is free to aim: set the club, the aim and the gold mark. */
function setUpShot() {
  if (!helping() || state !== 'aim' || intro || paused) return;
  const key = `${round.hole}:${S.strokesOn(round)}`; if (key === guideKey) return;
  guideKey = key; const c = S.caddie(round); if (!c) return;
  club = c.club; aim = c.aim; tipPower = c.power; dirty = true; updateHud(); coachShow(lastComment, null);
}
const coachOn = () => coachMode(round && round.rules.id, settings.coach);
const fmtM = (m) => dist(m, m < 10 ? 1 : 0);
function coachShow(c, tip) {
  lastComment = c; const lines = [];
  if (c) { lines.push(`<b>${esc(c.text)}</b>`); if (c.sub) lines.push(`<span>${esc(c.sub)}</span>`); }
  if (helping() && !tap && !(swung && !swung.struck)) { const st = stepLine({ putt: club === 'putter', strokes: S.strokesOn(round), par: S.holeOf(round).par, swingWord: DESK.matches ? 'Hold Space' : 'Hold the swing button' }); lines.push(`<i>${esc(st.text)}. ${esc(st.sub)}</i>`); }
  else if (tip && coachOn() === 'full') lines.push(`<i>Tip: ${esc(tip.text)}. ${esc(tip.sub)}</i>`);
  coachLines = (coachOn() === 'off' && !helping()) || !lines.length ? null : lines.join('');
  const el = $('coach'); el.innerHTML = coachLines || ''; coachVis = '';
}
const coachTipNow = () => { if (!round || coachOn() !== 'full') return null; const h = S.holeOf(round), b = round.ball; return preShotTip({ surface: b.surface, club, putt: club === 'putter', aim, wind: round.wind, along: S.lieInfo(h, b, aim).along }); };
let coachVis = '';
function recompute() {
  if (!round || state !== 'aim') return;
  const t0 = performance.now(), h = S.holeOf(round);
  puttCap = club === 'putter' ? (guideFull() ? puttBarCap : puttBarRange)(S.distToPin(round), round.rules) : 1; // Pro: three fixed bar lengths
  if (guideFull()) {
    // before the player touches anything the line shows the caddie's power if it was asked, else a plain default
    const bar = charge > 0 ? charge : tipPower !== null ? barOf(tipPower) : 0.7, p = club === 'putter' ? puttPower(bar, puttCap) : Math.max(0.05, bar);
    tip = S.predictShot(h, round.ball, { club, power: p, aim }, { wind: round.wind, every: 3, rules: round.rules });
    setPathLine(rig.line, tip.path);
    const e = tip.end; rig.total.position.set(e.x, e.y + 0.1, e.z);
    if (tip.carry) { rig.carry.position.set(tip.carry[0], h.height(tip.carry[0], tip.carry[1]) + 0.1, tip.carry[1]); rig.carry.visible = club !== 'putter'; } else rig.carry.visible = false;
  } else tip = null; // Pro: no line, no dots (render hides them while tip is null)
  dirty = false; lastRecompute = t0; updateHud();
  const ms = performance.now() - t0; hudStats.calls++; hudStats.ms += ms; hudStats.max = Math.max(hudStats.max, ms);
}
function drawMini() {
  const c = $('mini'), g = c.getContext('2d'); if (!holeView || !round) return;
  const h = S.holeOf(round), b = h.bounds, W = b.maxX - b.minX, H = b.maxZ - b.minZ, k = Math.min(c.width / W, c.height / H);
  const ox = (c.width - W * k) / 2, oy = (c.height - H * k) / 2, X = (x) => ox + (x - b.minX) * k, Y = (z) => oy + (b.maxZ - z) * k;
  g.clearRect(0, 0, c.width, c.height); g.drawImage(holeView.canvas, ox, oy, W * k, H * k);
  g.fillStyle = '#e8453c'; g.beginPath(); g.arc(X(h.pin[0]), Y(h.pin[1]), 3.5, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = 1.5; g.beginPath(); g.arc(X(round.ball.x), Y(round.ball.z), 3.5, 0, 7); g.fill(); g.stroke();
  g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(X(round.ball.x), Y(round.ball.z)); g.lineTo(X(round.ball.x + Math.sin(aim) * 40), Y(round.ball.z + Math.cos(aim) * 40)); g.stroke();
}
function showCard() {
  go('card');
  if (session && session.season) { showTournamentCard(); return; }
  const t = S.totals(round), tour = playing.tour, prev = best(course.id, tour), daily = session.kind === 'daily';
  if (!prev || t.strokes < prev) setBest(course.id, tour, t.strokes);
  const cards = course.holes.map((_, i) => S.cardScore(round, i)), { imp, fresh } = logRound({ strokes: cards, toPar: t.toPar, daily });
  const streak = daily ? R.liveStreak(profile, session.date) : 0;
  const rows = course.holes.map((hs, i) => `<tr><td>${i + 1}</td><td>${esc(hs.name)}</td><td>${hs.par}</td><td>${cards[i]}</td><td>${esc(S.scoreName(cards[i], hs.par))}</td><td>${R.holeBest(book(), course.id, i)}${imp.get(i) ? ' ★' : ''}</td></tr>`).join('');
  const link = location.origin + location.pathname + linkFor({ seed: session.seed, build: BUILD, course: course.id, diff: round.diff, golfer: session.golfer });
  $('card').style.display = 'flex'; focusPanel();
  $('card').innerHTML = `<h1>${S.toParText(t.toPar)} · ${t.strokes} strokes</h1><div class="hint">${esc(course.name)}</div><table><tr><th>#</th><th>Hole</th><th>Par</th><th>Score</th><th></th><th>Best</th></tr>${rows}</table>
    <div class="hint">Par ${parOf(course)} · best ${Math.min(prev || 999, t.strokes)}${!prev || t.strokes < prev ? ' (new best)' : ''}</div><div class="hint">${esc(driveNote)}${driveNote ? ' · ' : ''}${esc(recordsLine(tour))}</div>${streak > 1 ? `<div class="hint gold">Daily streak: ${streak} days</div>` : ''}${freshHtml(fresh)}
    <div class="row"><button id="again" type="button" class="primary">New round</button><button id="same" type="button">Same round again</button><button id="copy" type="button">Copy round link</button><button id="copyRes" type="button">Copy result</button><button id="tomenu" type="button">Menu</button></div>
    <div class="hint" id="cardNote"></div>`;
  $('again').onclick = () => startRound({ ...randomRound(), course: course.id, diff: session.diff });
  $('same').onclick = () => startRound({ ...session });
  $('tomenu').onclick = () => { go('menu'); preview = null; $('card').style.display = 'none'; $('menu').style.display = 'flex'; setScreen('home'); renderMenu(); };
  $('copyRes').onclick = () => copyText(R.shareText({ title: daily ? `Daily ${session.date}` : 'Round', course: `${course.name}${round.diff !== 'standard' ? ' (' + round.rules.label + ')' : ''}`, toPar: t.toPar, strokes: t.strokes, diffs: cards.map((n, i) => n - course.holes[i].par), streak, url: daily ? location.origin + location.pathname : link }), $('cardNote'));
  $('copy').onclick = async () => { try { await navigator.clipboard.writeText(link); $('cardNote').textContent = 'Link copied. It opens this round (same course and seed).'; } catch { $('cardNote').textContent = link; } };
}
// ------------------------------------------------------------ difficulty and the Majors season
const DIFF_KEY = 'golf-diff';
const SEASON_KEYS = { men: 'golf-season-v1', women: 'golf-season-women-v1' }; // one saved season per tour
// Who is playing: the golfer picked on the home screen (src/pick.js); `?golfer=<id>` overrides it for one visit.
let pick = loadPick(localStorage, params.get('golfer')), who = picked(pick);
let playing = who; // the golfer of the round in play: a season or a shared link may name another
const book = () => R.tourBook(profile, playing.tour);
let menuDiff = (() => { try { const d = localStorage.getItem(DIFF_KEY); return S.DIFFS[d] ? d : 'easy'; } catch { return 'easy'; } })(); // Easy for a new player; a saved choice is kept
function renderDiffs() { $('diffs').innerHTML = Object.values(S.DIFFS).map((d) => `<button type="button" data-diff="${d.id}" class="${d.id === menuDiff ? 'on' : ''}" title="${d.id === 'easy' ? 'Gentler wind, a wider sweet spot' : d.id === 'pro' ? 'Gusting wind, faster greens, a narrow sweet spot' : 'The original game'}">${d.label}</button>`).join(''); }
$('diffs').addEventListener('click', (e) => { const b = e.target.closest('[data-diff]'); if (!b) return; menuDiff = b.dataset.diff; try { localStorage.setItem(DIFF_KEY, menuDiff); } catch { /* storage may be off */ } renderDiffs(); });
const slim = (s) => ({ v: s.v, seed: s.seed, diff: s.diff, golfer: s.golfer, results: s.results.map((r) => ({ strokes: r.strokes })) });
const storedSeason = () => { try { return JSON.parse(localStorage.getItem(SEASON_KEYS[who.tour]) || 'null'); } catch { return null; } };
function saveSeason(s = season) { try { localStorage.setItem(SEASON_KEYS[M.seasonGolfer(s).tour], JSON.stringify(slim(s))); } catch { /* storage may be off */ } }
// a season from before golfer ratings cannot be finished (the rivals would score differently): say so when a new one is made
let season = null, oldSeason = false;
const loadSeason = () => { season = M.cleanSeason(storedSeason()); oldSeason = !season && Number(storedSeason()?.v) < M.SEASON_VERSION; };
loadSeason();
// ------------------------------------------------------------ profile: records, bests, streak, unlocks (step 5)
const profile = R.load(localStorage);
const saveProfile = () => R.save(localStorage, profile);
(() => { // players from before the profile existed keep what they had earned
  try { const o = JSON.parse(localStorage.getItem('golf-records-v1') || '{}'); profile.drive = Math.max(profile.drive, Math.min(1000, +o.drive || 0)); profile.aces = Math.max(profile.aces, Math.floor(+o.aces) || 0); } catch { /* ignore */ }
  if (!profile.rounds && COURSES.some((c) => best(c.id))) profile.rounds = 2;
  if (season) profile.rounds = Math.max(profile.rounds, season.results.length);
  R.claim(profile); saveProfile();
})();
// Today's golfer follows the handedness setting; any other golfer has their own.
const isLefty = () => (playing === defaultGolfer('men') ? settings.lefty : playing.hand === 'left');
function applyLook() {
  const o = R.OUTFITS.find((x) => x.id === profile.outfit), t = R.TRACERS.find((x) => x.id === profile.tracer);
  golfer.dress(playing, o.id === 'club' ? null : o); tracer.mesh.material.color.set(t.color);
}
applyLook();

// ------------------------------------------------------------ the golfer picker and the cards (W5)
const portrait = makePortraits({ detail: tier !== 'low' });
const wornOutfit = () => R.OUTFITS.find((x) => x.id === profile.outfit && x.id !== 'club') || null;
function renderWho() {
  for (const b of [...$('tours').children, ...$('golferTours').children]) b.classList.toggle('on', b.dataset.tour === who.tour);
  const url = portrait(who, wornOutfit());
  $('golferBtn').innerHTML = `${url ? `<img alt="" src="${url}" width="36" height="48">` : ''}<span><b>${who.name}</b><small>${who.style} · change golfer</small></span>`;
}
function renderGolfers() {
  renderWho();
  const o = wornOutfit();
  $('golferNote').textContent = `${who.tour === 'women' ? "Women's tour: every hole is played from a forward tee. " : ''}${o ? `Shown in your ${o.label} outfit.` : ''}`;
  $('golferCards').innerHTML = tourGolfers(who.tour).map((g) => `<button type="button" data-golfer="${g.id}" class="golfer ${g === who ? 'on' : ''}" aria-pressed="${g === who}">${cardHtml(g, portrait(g, o))}</button>`).join('');
  $('golferDone').innerHTML = `Play as ${who.name}`;
}
/** A new pick: everything kept per tour (the season, the records line) follows it. */
function setPick(next) {
  pick = next; who = picked(pick); playing = who; savePick(localStorage, pick);
  loadSeason(); applyLook(); renderWho(); renderMajorsCard(); $('menuNote').textContent = homeNote();
}
$('tours').addEventListener('click', (e) => { const b = e.target.closest('[data-tour]'); if (b) { setPick({ ...pick, tour: b.dataset.tour }); if ($('menu').dataset.screen === 'golfers') renderGolfers(); } });
$('golferTours').addEventListener('click', (e) => { const b = e.target.closest('[data-tour]'); if (b) { setPick({ ...pick, tour: b.dataset.tour }); renderGolfers(); } });
$('golferCards').addEventListener('click', (e) => { const b = e.target.closest('[data-golfer]'); if (!b) return; const id = b.dataset.golfer; setPick(choose(pick, id)); sound.ui(); renderGolfers(); $('golferCards').querySelector(`[data-golfer="${id}"]`).focus({ preventScroll: true }); });
$('golferBtn').onclick = () => setScreen('golfers');
for (const id of ['golferDone', 'golferBack']) $(id).onclick = () => setScreen('home');
let driveNote = '';
const DRIVE_NEWS = 150; // metres: a longest drive is announced only from here
const HOLD_OFF = 10, BALL_FULL = 24; // metres from the camera
/** A driver shot that came to rest: how far it went from where it was hit. Putts, chips and penalty drops do not count. */
function noteDrive(b) {
  const l = round && round.last; if (!l || l.club !== 'driver') return;
  const m = Math.round(Math.hypot(b.x - l.from[0], b.z - l.from[1]));
  if (m > book().drive) { book().drive = m; saveProfile(); if (m >= DRIVE_NEWS) { driveNote = `New longest drive: ${dist(m)}`; if (!challenge) toast('Longest drive', dist(m), 1800); } } // a first 8 m top is recorded, not announced
}
let linkNote = null; // set when the page was opened from a shared link
const homeNote = () => (linkNote ? linkNote() : recordsLine());
function recordsLine(tour = who.tour) {
  const bits = [], rec = R.tourBook(profile, tour);
  if (rec.drive) bits.push(`longest drive ${dist(rec.drive)}`);
  if (rec.aces) bits.push(`holes in one ${rec.aces}`);
  const st = R.liveStreak(profile, dateKey()); if (st > 0) bits.push(`daily streak ${st}`);
  return bits.length ? `${tour === 'women' ? "Women's records" : 'Records'}: ${bits.join(' · ')}` : '';
}
/** Everything a finished round changes in the profile: hole bests, rounds, the daily streak, wins, unlocks. */
function logRound({ strokes, toPar, daily = false, win = false, seasonDone = false }) {
  const imp = new Map(R.noteHoles(book(), course.id, strokes).map((x) => [x.index, x.was]));
  R.noteRound(profile, toPar);
  if (daily) R.noteDaily(profile, session.date);
  if (win) book().wins++;
  if (seasonDone) book().seasons++;
  const fresh = R.claim(profile); saveProfile(); applyLook();
  return { imp, fresh };
}
const freshHtml = (fresh) => (fresh.length ? `<div class="hint gold">Unlocked: ${fresh.map((u) => esc(`${u.label}${u.kind === 'Course' ? '' : ' ' + u.kind.toLowerCase()}`.replace(/^magnolia$/, 'Magnolia National'))).join(', ')}</div>` : '');
const copyText = async (text, el) => { try { await navigator.clipboard.writeText(text); el.textContent = 'Copied to the clipboard.'; } catch { el.textContent = text; } };
const ord = (n) => n + (['th', 'st', 'nd', 'rd'][n % 100 >= 11 && n % 100 <= 13 ? 0 : n % 10 < 4 ? n % 10 : 0]);
const sumOf = (a) => a.reduce((n, v) => n + v, 0);
const majorsTitle = (tour) => (tour === 'women' ? "Women's majors" : 'Majors season');
function renderMajorsCard() {
  const el = $('majors'); if (!el) return;
  const sub = !season ? 'Four tournaments vs rivals' : M.isDone(season) ? 'Season complete: see the results' : `Continue: tournament ${M.nextIndex(season) + 1} of 4`;
  el.querySelector('span').innerHTML = `<b>${majorsTitle(who.tour)}</b><small>${sub}</small>`;
}
function showSeason(note = '') {
  $('menu').style.display = 'none'; $('card').style.display = 'none'; $('season').style.display = 'flex'; focusPanel();
  const st = M.standings(season), next = M.nextIndex(season), done = M.isDone(season), res = M.seasonResult(season), df = S.diffById(season.diff);
  const tours = M.tournaments(season), cards = tours.map((t, i) => {
    const r = season.results[i], c = courseById(t.course), cls = r ? '' : i === next ? 'next' : 'lock';
    const right = r ? `${ord(r.place)}${M.leaderboard(season, i).find((x) => x.you).tied ? '=' : ''}<br><small>${S.toParText(sumOf(r.strokes) - parOf(c))} · ${r.points} pts</small>` : i === next ? 'Next' : '';
    return `<div class="tcard ${cls}"><div><b>${i + 1}. ${esc(t.name)}</b><small>${esc(c.name)} · par ${parOf(c)}</small></div><div class="pts">${right}</div></div>`;
  }).join('');
  const rows = st.map((e) => `<tr class="${e.you ? 'you' : ''}"><td>${e.place}</td><td>${esc(e.name)}</td><td>${e.points}</td><td>${e.wins}</td></tr>`).join('');
  const banner = done ? { champion: 'Season champion!', podium: 'On the podium', finished: 'Season complete' }[res] : '';
  const nt = tours[Math.min(next, 3)];
  const me = M.seasonGolfer(season);
  $('season').innerHTML = `<h1>${majorsTitle(me.tour)} · ${esc(df.label)}</h1>${me === defaultGolfer('men') && me === who ? '' : `<div class="hint">You play as ${esc(me.name)}${me === who ? '' : ` (a new season takes ${esc(who.name)})`}</div>`}${banner ? `<div class="hint"><b>${banner}</b> · ${st.find((e) => e.you).points} points</div>` : ''}
    ${cards}
    <div class="row">${done ? '' : `<button id="sPlay" type="button" class="mode primary">Play ${esc(nt.name)}<small>${esc(courseById(nt.course).name)} · ${esc(df.label)}</small></button>`}</div>
    <table><tr><th>#</th><th>Player</th><th>Points</th><th>Wins</th></tr>${rows}</table>
    <div class="row opts"><button id="sCopy" type="button">Copy save code</button><button id="sLoad" type="button">Load a code</button><button id="sNew" type="button">New season</button><button id="sMenu" type="button">Menu</button></div>
    <div class="hint" id="sNote">${esc(note)}</div>`;
  if (!done) $('sPlay').onclick = () => { sound.init(); $('season').style.display = 'none'; startRound({ kind: 'season', seed: M.tournamentSeed(season, next), course: nt.course, diff: season.diff, golfer: season.golfer, season: true, tIndex: next }); };
  $('sCopy').onclick = async () => { const code = M.seasonCode(season); try { await navigator.clipboard.writeText(code); $('sNote').textContent = 'Save code copied. Paste it with "Load a code" on another device.'; } catch { $('sNote').textContent = code; } };
  $('sLoad').onclick = () => { const text = prompt('Paste your season code'); if (!text) return; const r = M.seasonFromCode(text); if (!r.ok) { $('sNote').textContent = r.error; return; }
    const tour = M.seasonGolfer(r.season).tour; saveSeason(r.season);
    if (tour !== who.tour) { $('sNote').textContent = `That code is a ${tour}'s tour season. It is saved: choose the ${tour}'s tour on the home screen to play it.`; return; }
    season = r.season; showSeason('Season loaded.'); };
  $('sNew').onclick = () => { if (season.results.length && !done && !confirm('Start a new season? This one will be lost.')) return; season = M.newSeason({ seed: randomRound().seed, diff: menuDiff, golfer: who.id }); saveSeason(); showSeason('New season started.'); };
  $('sMenu').onclick = () => { $('season').style.display = 'none'; go('menu'); preview = null; $('menu').style.display = 'flex'; setScreen('home'); renderMenu(); };
}
function showTournamentCard() {
  go('card');
  const strokes = course.holes.map((_, i) => S.cardScore(round, i));
  const first = season && season.results.length === session.tIndex;
  if (first) { season = M.finishTournament(season, strokes); saveSeason(); }
  const lb = M.leaderboard(season, session.tIndex), t = M.tournaments(season)[session.tIndex], mine = lb.find((r) => r.you);
  const fresh = first ? logRound({ strokes, toPar: S.totals(round).toPar, win: mine.place === 1, seasonDone: M.isDone(season) }).fresh : [];
  const rows = lb.map((r) => `<tr class="${r.you ? 'you' : ''}"><td>${r.place}${r.tied ? '=' : ''}</td><td>${esc(r.name)}</td><td>${S.toParText(r.toPar)}</td><td>${r.total}</td><td>${r.points}</td></tr>`).join('');
  $('card').style.display = 'flex'; focusPanel();
  $('card').innerHTML = `<h1>${esc(t.name)}</h1><div class="hint">${esc(course.name)} · you finished ${ord(mine.place)}${mine.tied ? ' (tied)' : ''} · ${mine.points} points</div>${freshHtml(fresh)}
    <table><tr><th>Pos</th><th>Player</th><th>To par</th><th>Strokes</th><th>Pts</th></tr>${rows}</table>
    <div class="row"><button id="toSeason" type="button" class="mode primary">${M.isDone(season) ? 'Season results' : 'Standings and next tournament'}</button><button id="tomenu" type="button">Menu</button></div>`;
  $('toSeason').onclick = () => showSeason();
  $('tomenu').onclick = () => { go('menu'); preview = null; $('card').style.display = 'none'; $('menu').style.display = 'flex'; setScreen('home'); renderMenu(); };
}
$('majors').onclick = () => {
  sound.init(); let note = '';
  if (!season) { season = M.newSeason({ seed: randomRound().seed, diff: menuDiff, golfer: who.id }); saveSeason(); if (oldSeason) { note = 'Golfer ratings now shape how rivals score, so your season starts again. Your records are kept.'; oldSeason = false; } }
  showSeason(note);
};


// ------------------------------------------------------------ challenges: closest to the pin, longest drive, putting contest
const toMenuHome = () => { endLesson(); go('menu'); preview = null; challenge = null; $('card').style.display = 'none'; $('menu').style.display = 'flex'; setScreen('home'); renderMenu(); };
function startChallenge(id) {
  endLesson();
  const c = courseById(menuCourse); if (!R.courseOpen(profile, c.id)) return;
  sound.init(); preview = null; driveNote = '';
  playing = who; applyLook();
  const seed = randomRound().seed; course = seededCourse(c, seed, forwardTee(playing));
  session = { kind: 'challenge', challenge: id, seed, course: c.id, diff: menuDiff, golfer: playing.id };
  round = S.newRound(course, seed, menuDiff, modsFor(playing)); seedRandom(seed); pickWeather(seed);
  challenge = { id, plan: C.plan(id, course, seed), k: 0, scores: [], notes: [], wait: 0 };
  $('menu').style.display = 'none'; $('card').style.display = 'none';
  go('aim'); loadAttempt();
}
function loadAttempt() {
  const a = challenge.plan[challenge.k], ch = C.CHALLENGES[challenge.id];
  S.startHole(round, a.hole); round.strokes[a.hole] = 0; round.penalties[a.hole] = 0;
  round.ball = S.newBall(S.holeOf(round), a.lie); round.lie = a.lie.slice();
  loadHole(a.hole, false);
  club = challenge.id === 'putt' ? 'putter' : challenge.id === 'drive' ? 'driver' : S.recommendClub(round);
  tipPower = null; dirty = true;
  toast(ch.name, `Attempt ${challenge.k + 1} of ${ch.attempts}${a.dist ? ` · ${dist(a.dist)} to the pin` : ''}`, 2400); updateHud();
}
function attemptDone(ev) {
  const b = round.ball, h = S.holeOf(round), a = challenge.plan[challenge.k], id = challenge.id;
  const holed = ev === 'holed' || b.state === 'holed', penalty = ev === 'water' || ev === 'oob';
  const res = { holed, penalty, toPin: Math.hypot(b.x - h.pin[0], b.z - h.pin[1]), carried: Math.hypot(b.x - a.lie[0], b.z - a.lie[1]) };
  const sc = C.scoreAttempt(id, res); challenge.scores.push(sc);
  if (ev === 'rest') noteDrive(b);
  const note = holed ? 'Holed' : penalty ? (ev === 'water' ? 'Water' : 'Out of bounds') : id === 'drive' ? dist(sc) : `${dist(res.toPin, 1)} from the pin`;
  challenge.notes.push(note); swung = null; challenge.wait = 2.2;
  if (holed) { sound.cup(); buzz([30, 40, 70]); } else if (penalty) sound.splash();
  toast(holed ? 'Holed!' : penalty ? (ev === 'water' ? 'Splash!' : 'Out of bounds') : id === 'drive' ? dist(sc) : id === 'putt' && sc ? 'Tap-in leave: 1 point' : `${dist(res.toPin, 1)} from the pin`, `Score ${C.format(id, C.total(id, challenge.scores))}`, 2000);
  updateHud();
}
function nextAttempt() {
  challenge.k++;
  if (challenge.k >= challenge.plan.length) { finishChallenge(); return; }
  go('aim'); loadAttempt();
}
function finishChallenge() {
  const id = challenge.id, ch = C.CHALLENGES[id], tot = C.total(id, challenge.scores), key = `${id}:${course.id}`, prevBest = book().ch[key] ? book().ch[key].best : null;
  const isBest = R.noteChallenge(book(), id, course.id, tot, ch.higher);
  const fresh = R.claim(profile); saveProfile(); applyLook();
  go('holed'); go('card');
  const rows = challenge.scores.map((v, i) => `<tr><td>${i + 1}</td><td>${challenge.plan[i].dist ? dist(challenge.plan[i].dist) : esc(courseById(course.id).hole(challenge.plan[i].hole).name)}</td><td>${esc(challenge.notes[i])}</td><td>${C.format(id, v)}</td></tr>`).join('');
  const text = `Prime Time Golf · ${ch.name}\n${course.name}${round.diff !== 'standard' ? ' (' + round.rules.label + ')' : ''}: ${C.format(id, tot)}${isBest ? ' (new best)' : prevBest !== null ? ` (best ${C.format(id, prevBest)})` : ''}\n${location.origin + location.pathname}`;
  $('card').style.display = 'flex'; focusPanel();
  $('card').innerHTML = `<h1>${esc(ch.name)}: ${C.format(id, tot)}</h1><div class="hint">${esc(course.name)} · ${isBest ? (prevBest === null ? 'first score on this course' : 'new best, was ' + C.format(id, prevBest)) : 'best ' + C.format(id, prevBest)}</div>
    <table><tr><th>#</th><th>${id === 'drive' ? 'Hole' : 'From'}</th><th>Result</th><th>Score</th></tr>${rows}</table>${freshHtml(fresh)}
    <div class="row"><button id="chAgain" type="button" class="mode primary">Play again</button><button id="chBack" type="button">Challenges</button><button id="chCopy" type="button">Copy result</button><button id="tomenu" type="button">Menu</button></div><div class="hint" id="cardNote"></div>`;
  $('chAgain').onclick = () => startChallenge(id);
  $('chBack').onclick = () => { toMenuHome(); setScreen('challenges'); };
  $('chCopy').onclick = () => copyText(text, $('cardNote'));
  $('tomenu').onclick = toMenuHome;
  challenge = null;
}
function renderChallenges() {
  const open = (c) => R.courseOpen(profile, c.id);
  $('chCourses').innerHTML = COURSES.map((c) => `<button type="button" data-course="${c.id}" class="${c.id === menuCourse ? 'on' : ''}" ${open(c) ? '' : 'disabled title="Locked"'}>${esc(c.name)}</button>`).join('');
  $('chList').innerHTML = C.ORDER.map((id) => { const ch = C.CHALLENGES[id], b = R.tourBook(profile, who.tour).ch[`${id}:${menuCourse}`]; return `<button type="button" class="course" data-ch="${id}"><span class="ct"><b>${esc(ch.name)}</b><small>${esc(ch.blurb)}</small><small>${b ? `Best ${C.format(id, b.best)} · played ${b.plays}` : 'Not played on this course yet'}</small></span></button>`; }).join('');
}
function renderProfile() {
  const rec = R.tourBook(profile, who.tour), today = dateKey(), hb = COURSES.map((c) => `<tr><td>${esc(c.name)}</td><td>${best(c.id, who.tour) || '–'}</td><td>${course_aces(c.id)}</td></tr>`).join('');
  const item = (kind, list, cur) => list.map((x) => { const id = `${kind}:${x.id}`, ok = R.isEarned(profile, id); return `<button type="button" data-pick="${id}" class="${x.id === cur ? 'on' : ''} ${ok ? '' : 'lock'}" ${ok ? '' : 'disabled'} title="${esc(needText(x.need))}">${esc(x.label)}${ok ? '' : `<small>${esc(needText(x.need))}</small>`}</button>`; }).join('');
  const mag = R.courseOpen(profile, 'magnolia');
  $('profile').innerHTML = `${who.tour === 'women' ? `<div class="hint">Women's tour records (rounds and streaks count for both tours)</div>` : ''}<table><tr><th>Longest drive</th><td>${rec.drive ? dist(rec.drive) : '–'}</td><th>Holes in one</th><td>${rec.aces}</td></tr>
    <tr><th>Rounds finished</th><td>${profile.rounds}</td><th>Under par</th><td>${profile.under}</td></tr>
    <tr><th>Daily streak</th><td>${R.liveStreak(profile, today)}</td><th>Best streak</th><td>${profile.streak.best}</td></tr>
    <tr><th>Majors won</th><td>${rec.wins}</td><th>Seasons finished</th><td>${rec.seasons}</td></tr></table>
    <table><tr><th>Course</th><th>Best round</th><th>Holes in one</th></tr>${hb}</table>
    <div class="hint">Outfit</div><div class="row unl">${item('outfit', R.OUTFITS, profile.outfit)}</div>
    <div class="hint">Ball tracer</div><div class="row unl">${item('tracer', R.TRACERS, profile.tracer)}</div>
    <div class="hint">Magnolia National: ${mag ? 'open' : 'locked. ' + R.COURSE_UNLOCKS.magnolia.need}</div>`;
}
const course_aces = (id) => { const c = courseById(id); let n = 0; c.holes.forEach((_, i) => { if (R.holeBest(R.tourBook(profile, who.tour), id, i) === 1) n++; }); return n ? n + ' ace' + (n > 1 ? 's' : '') : '–'; };
$('chCourses').addEventListener('click', (e) => { const b = e.target.closest('[data-course]'); if (b && !b.disabled) { menuCourse = b.dataset.course; renderChallenges(); } });
$('chList').addEventListener('click', (e) => { const b = e.target.closest('[data-ch]'); if (b) startChallenge(b.dataset.ch); });
$('profile').addEventListener('click', (e) => {
  const b = e.target.closest('[data-pick]'); if (!b || b.disabled) return;
  const [kind, id] = b.dataset.pick.split(':'); if (kind === 'outfit') profile.outfit = id; else profile.tracer = id;
  saveProfile(); applyLook(); renderProfile();
});
$('challengesBtn').onclick = () => setScreen('challenges');
$('profileBtn').onclick = () => setScreen('profile');
for (const id of ['chBackHome', 'profBackHome']) $(id).onclick = () => setScreen('home');

// ------------------------------------------------------------ Learn to play (src/lesson.js): hands-on steps on a practice hole
// Its round has its own seed, no wind and no scatter; nothing here goes to the records, the season, a replay or a share link.
const LESSONS_KEY = 'golf-lessons';
const lessonsDone = () => { try { const a = JSON.parse(localStorage.getItem(LESSONS_KEY) || '[]'); return new Set(Array.isArray(a) ? a : []); } catch { return new Set(); } };
const markLesson = (id) => { try { localStorage.setItem(LESSONS_KEY, JSON.stringify([...lessonsDone().add(id)])); } catch { /* storage may be off */ } };
let lesson = null, lessonWait = 0, lessonBar = 0, pinAim = 0, markBar = 0;
function endLesson() {
  if (!lesson) return;
  lesson = null; lessonWait = 0; tipPower = null; round = null; document.body.classList.remove('lesson'); $('lesson').style.display = 'none'; pointOut();
}
function startLesson({ start, single = false } = {}) {
  endLesson(); sound.init(); preview = null; challenge = null; driveNote = '';
  playing = who; applyLook();
  course = PRACTICE; session = { kind: 'lesson', seed: 1, course: course.id, diff: 'standard', golfer: playing.id };
  lesson = new Lesson({ start, single }); round = stepRoundFor(lesson.step); wx = WEATHER.clear;
  for (const id of ['menu', 'card', 'lessons']) $(id).style.display = 'none';
  paused = false; last = performance.now(); document.body.classList.add('lesson'); go('aim'); loadHole(0, false); placeStep();
}
/** Put the ball, the club, the aim and the camera where the current step starts. */
function placeStep() {
  const step = lesson.step; stepRoundFor(step, round);
  const h = S.holeOf(round), b = round.ball;
  go('aim'); swung = null; tap = null; charging = false; latched = false; charge = 0; chargeDir = 1; lessonWait = 0; holedAt = -1; ballHide = 0; spot = null;
  pinAim = S.aimToPin(h, b.x, b.z); club = step.club; aim = pinAim + (step.off || 0);
  // the gold mark: the step's own, or the caddie's (who then aims too, on the short putt only the power)
  const c = step.mark === 'caddie' ? S.caddie(round) : null;
  tipPower = c ? c.power : step.mark ?? null; markBar = tipPower ?? 0; dirty = true; tip = null;
  camPos.set(b.x - Math.sin(aim) * 9, h.height(b.x, b.z) + 4.2, b.z - Math.cos(aim) * 9); camLook.set(b.x + Math.sin(aim) * 30, h.height(b.x, b.z), b.z + Math.cos(aim) * 30);
  landCam = null; tracer.clear(); coachShow(null, null); btnKey = ''; updateHud(); showLesson();
}
function showLesson() {
  if (!lesson || lesson.done) return;
  const s = lesson.step, el = $('lesson');
  el.style.display = 'block';
  $('lessonStep').textContent = `Step ${lesson.at + 1} of ${STEPS.length}${s.need > 1 ? ` · ${Math.min(lesson.count, s.need)} of ${s.need}` : ''}`;
  $('lessonName').textContent = s.name;
  $('lessonText').textContent = DESK.matches ? s.keys : s.touch;
  $('lessonSaid').textContent = lesson.said;
  $('lessonTip').textContent = lesson.misses >= 2 ? `Tip: ${s.tip}` : '';
  pointOut();
}
/** A pulsing ring round the control the step teaches. */
function pointOut() {
  const p = lesson && !lesson.done && !lesson.passed ? lesson.step.point : null;
  const el = !p ? null : p === 'swing' ? $('swing') : p === 'caddie' ? $('caddieBtn') : $('clubs').querySelector(`[data-club="${p}"]`);
  for (const old of document.querySelectorAll('.teach')) if (old !== el) old.classList.remove('teach');
  el?.classList.add('teach');
}
/** A verdict from the lesson: show it, and after a moment move on or set the shot up again. */
function judged(v, wait = 2) {
  if (!v) return;
  if (v.ok) sound.clap(5, 0.8); else sound.ui();
  if (lesson.passed) markLesson(lesson.step.id);
  toast(v.ok ? (lesson.passed ? 'Step done' : 'Good') : 'Try again', v.msg, wait * 900);
  lessonWait = wait; showLesson();
}
function lessonNext() {
  const single = lesson.single;
  lesson.advance();
  if (!lesson.done) { placeStep(); return; }
  settings.tut = true; saveSettings(); // the lessons have covered what the first-round cards say
  endLesson(); toMenuHome(); openLessons(single ? '' : 'All the steps are done. Time for a round.');
}
/** The shot of a step has come to rest (or found water): judge it. */
function lessonResult(ev) {
  const b = round.ball, h = S.holeOf(round), fromPin = Math.hypot(round.last.from[0] - h.pin[0], round.last.from[1] - h.pin[1]);
  const v = lesson.result({ event: ev, surface: b.surface, toPin: Math.hypot(b.x - h.pin[0], b.z - h.pin[1]), fromPin, mark: round.last.club === 'putter' ? markBar / puttCap : markBar }, { pinAim });
  swung = null; if (v) judged(v, 2.4); else lessonWait = 1.2;
  updateHud();
}
function lessonTick(dt) {
  if (!lesson || lessonWait <= 0) return;
  lessonWait -= dt; if (lessonWait > 0) return;
  if (lesson.passed) lessonNext(); else { const { count, misses, said } = lesson; placeStep(); Object.assign(lesson, { count, misses, said }); showLesson(); }
}
function openLessons(note = '') {
  const done = lessonsDone(), next = STEPS.find((s) => !done.has(s.id));
  if (lesson) paused = true;
  $('lessons').style.display = 'flex';
  $('lessons').innerHTML = `<h1>Learn to play</h1><div class="hint">${esc(note || 'Hands-on steps on a practice hole. Nothing counts towards your records.')}</div>
    <div class="row"><button id="lsGo" type="button" class="mode primary">${done.size && next ? 'Carry on' : 'Start from step 1'}</button></div>
    <div id="lsList">${STEPS.map((s, i) => `<button type="button" data-step="${s.id}"><span>${i + 1}. ${esc(s.name)}</span><i>${done.has(s.id) ? '✓' : ''}</i></button>`).join('')}</div>
    <div class="row"><button id="lsBack" type="button" class="mode">Back</button></div>`;
  $('lsGo').onclick = () => startLesson({ start: done.size && next ? next.id : STEPS[0].id });
  $('lsBack').onclick = closeLessons;
  for (const b of $('lsList').children) b.onclick = () => startLesson({ start: b.dataset.step, single: true });
  focusPanel();
}
function closeLessons() { $('lessons').style.display = 'none'; paused = false; last = performance.now(); focusPanel(); }
$('lessonSkip').onclick = () => { if (lesson) { lessonWait = 0; lessonNext(); } };
$('lessonList').onclick = () => openLessons();
$('lessonLeave').onclick = () => toMenuHome();
$('learnBtn').onclick = () => openLessons();
$('learnFirst').onclick = () => startLesson();

// ------------------------------------------------------------ help, pause, bug report, settings, first-run tutorial (step 6)
const errorsSeen = [];
addEventListener('error', (e) => noteError(errorsSeen, e.message || 'error'));
addEventListener('unhandledrejection', (e) => noteError(errorsSeen, (e.reason && e.reason.message) || String(e.reason)));
const bug = createBugReport({
  marker: 'GOLF LOG', title: 'Prime Time Golf bug report',
  describeRun: (log, info) => [`Playing: ${info.playing}`, log ? `Shots logged: ${log.balls.length}${log.truncated ? ' (truncated)' : ''}` : 'No round played yet'],
});
function frameStats() {
  if (!frames.length) return {};
  const a = frames.slice().sort((x, y) => x - y);
  return { avgMs: frames.reduce((n, v) => n + v, 0) / frames.length, p99Ms: a[Math.min(a.length - 1, Math.floor(a.length * 0.99))], frames: frames.length };
}
async function buildReport() {
  let log = null;
  if (round && session) {
    log = new EventLog({ seed: session.seed, build: BUILD, mode: session.kind, game: 'golf', cfg: { course: course.id, diff: round.diff, challenge: session.challenge || null, golfer: session.golfer === defaultGolfer('men').id ? null : session.golfer, version: __APP_VERSION__ } });
    for (const [hole, club, power, aimMilli, timing] of round.log) log.ball({ hole, club, power, aim: aimMilli, timing: timing ?? null });
    log.finish({ strokes: round.strokes, penalties: round.penalties }, round.log.length);
  }
  const d = frameStats();
  return bug.formatReport({
    version: __APP_VERSION__, build: BUILD, when: new Date().toISOString(), browser: navigator.userAgent, screen: `${innerWidth}x${innerHeight}`, graphics: liveTier, query: location.search.replace(/^\?/, ''),
    state: state, tick: round ? round.log.length : 0, camera: camMode, errors: errorsSeen,
    playing: round ? `${course.name}, hole ${round.hole + 1}, ${session.kind}${session.challenge ? ' ' + session.challenge : ''}, ${round.diff}, seed ${session.seed}` : 'menu',
    device: { ...d, tier: liveTier, tierStart: tier, tierChanges, pixelRatio: renderer.getPixelRatio(), dpr: window.devicePixelRatio, screen: `${screen.width}x${screen.height}`, window: `${innerWidth}x${innerHeight}`, touch: navigator.maxTouchPoints > 0, gamepad: (navigator.getGamepads ? [...navigator.getGamepads()].some(Boolean) : false) },
  }, log);
}
const KEYS = [['Space, three presses', 'Start the bar, set the power, time the swing'], ['Space, hold and let go', 'The same with a hold: let go to set the power, then press to time it'], ['Click the course', 'Aim at that spot (its distance shows by the cursor)'], ['← →, A D, or drag', 'Aim. One press is a nudge; hold to turn faster, with Shift to turn slowly'], ['1 to 8, ↑ ↓, W S, or the wheel', 'Choose a club'], ['C', 'Ask the caddie'], ['V', 'Camera: broadcast or classic'], ['G', 'Putting slope grid'], ['Space, Enter or a click', 'Next hole, after holing out'], ['Esc', 'Cancel a swing in progress, or pause'], ['H', 'This panel (the game pauses)']];
function openHelp() {
  if (paused || state === 'menu' || state === 'card') return;
  paused = true; $('help').style.display = 'flex'; focusPanel();
  $('help').innerHTML = `<h1>Help</h1><table>${KEYS.map(([k, t]) => `<tr><td>${esc(k)}</td><td>${esc(t)}</td></tr>`).join('')}</table>
    <h2>Golf words</h2><table>${GOLF_WORDS.map(([k, t]) => `<tr><td>${esc(k)}</td><td>${esc(t)}</td></tr>`).join('')}</table>
    <div class="hint">Timed tap: after the power is set a marker sweeps the bar. Tap as it crosses the zone between the two white marks (the green or blue middle) for a straight shot; early hooks, late slices. Putts are not timed, and neither is anything on Easy. On a phone: drag to aim, tap a club, hold the swing button and let go; slide off it to cancel.</div>
    <div class="row"><button id="hResume" type="button" class="mode primary">Resume</button><button id="hTut" type="button">Show the tutorial</button>${lesson ? '' : '<button id="hLearn" type="button">Learn to play</button>'}<button id="hBug" type="button">Copy bug report</button></div><div class="hint" id="hNote"></div>`;
  $('hResume').onclick = closeHelp; if ($('hLearn')) $('hLearn').onclick = () => { closeHelp(); toMenuHome(); openLessons(); }; $('hTut').onclick = () => { closeHelp(); openTutorial(); };
  $('hBug').onclick = async () => { const t = await buildReport(); try { await navigator.clipboard.writeText(t); $('hNote').textContent = 'Copied. Paste it into a message and say what went wrong. Nothing is sent by the game.'; } catch { $('hNote').textContent = t.slice(0, 1500); } };
}
function closeHelp() { $('help').style.display = 'none'; paused = false; last = performance.now(); }
$('helpBtn').addEventListener('click', openHelp);
const TUT_PHONE = [
  ['Aim', 'Drag across the screen, or use ← →, to point the shot. The white line is where the shot will go (Pro shows club distances instead).'],
  ['Pick a club', 'Tap a club below, or use ↑ ↓. The caddie (press C) picks the club and, on Easy and Standard, marks the aim and the power in gold; on Pro it names the club only.'],
  ['Set the power', 'Hold the swing button (or Space) to charge the bar, then let go. The bar runs back down after 100%, so let go in time. Slide your thumb off the button to cancel. On the green the bar is scaled to the putt.'],
  ['Time the tap', 'A marker sweeps across a bar. Tap again as it crosses the zone between the two white marks (the green or blue middle) for a straight shot. Early hooks, late slices. (On Easy there is no tap: the shot is struck as soon as you release.)'],
  ['On the green', 'Choose the putter. Putts are not timed; the arrows point downhill, and a longer arrow means a steeper slope. Watch for the break. On Pro the putting bar has three fixed lengths (short, medium, long), so judge the distance yourself.'],
];
const TUT_DESK = [
  ['Aim', 'Click the course where you want the ball to go, or use ← →. One press is a small nudge; hold the key to turn further. The white line is where the shot will go (Pro shows club distances instead).'],
  ['Pick a club', 'Press 1 to 8, or ↑ ↓. C asks the caddie, who picks the club and, on Easy and Standard, marks the aim and the power in gold; on Pro it names the club only.'],
  ['Set the power', 'Press Space to start the bar and press it again to set the power. (Or hold Space and let go.) The bar runs back down after 100%. Esc cancels. On the green the bar is scaled to the putt.'],
  ['Time the swing', TUT_PHONE[3][1].replace('Tap again', 'Press Space or click anywhere').replace('there is no tap', 'there is no timing').replace('as soon as you release', 'as soon as the power is set')],
  ['On the green', TUT_PHONE[4][1].replace('Choose the putter.', 'The putter is 8.')],
];
const TUT = DESK.matches ? TUT_DESK : TUT_PHONE;
let tutStep = 0;
function openTutorial() {
  if (!round) return; paused = true; tutStep = 0; $('tut').style.display = 'flex'; drawTutorial();
}
function drawTutorial() {
  const [t, x] = TUT[tutStep], last = tutStep === TUT.length - 1;
  $('tut').innerHTML = `<div class="step"><b>${esc(t)}</b>${esc(x)}</div><div class="dots">${TUT.map((_, i) => `<i class="${i === tutStep ? 'on' : ''}"></i>`).join('')}</div>
    <div class="row"><button id="tNext" type="button" class="mode primary">${last ? 'Start playing' : 'Next'}</button><button id="tSkip" type="button">Skip</button></div>`;
  $('tNext').onclick = () => { if (last) endTutorial(); else { tutStep++; drawTutorial(); } };
  $('tSkip').onclick = endTutorial; focusPanel();
}
function endTutorial() { $('tut').style.display = 'none'; paused = false; last = performance.now(); settings.tut = true; saveSettings(); }
function renderSettings() {
  const seg = (id, opts, cur) => opts.map(([v, l]) => `<button type="button" data-set="${id}" data-v="${v}" class="${String(cur) === String(v) ? 'on' : ''}">${l}</button>`).join('');
  $('settings').innerHTML = `<div class="set"><span class="hint">Sound</span>${seg('muted', [[false, 'On'], [true, 'Off']], settings.muted)}<input id="vol" type="range" min="0" max="100" value="${settings.volume}" aria-label="Volume"></div>
    <div class="set"><span class="hint">Nature sounds (breeze, birds, surf)</span>${seg('ambience', [[true, 'On'], [false, 'Off']], settings.ambience)}</div>
    <div class="set"><span class="hint">Music</span>${seg('music', [[true, 'On'], [false, 'Off']], settings.music)}</div>
    <div class="set"><span class="hint">Reduced motion (no hole flyover, no dust and splash effects)</span>${seg('reduce', [[false, 'Off'], [true, 'On']], settings.reduce)}</div>
    <div class="set"><span class="hint">Distances</span>${seg('yards', [[false, 'Metres'], [true, 'Yards']], settings.yards)}</div>
    <div class="set"><span class="hint">Golfer</span>${seg('lefty', [[false, 'Right-handed'], [true, 'Left-handed']], settings.lefty)}</div>
    <div class="set"><span class="hint">Colour-blind palette (blue and orange instead of green and red; the tap bar and power bar also carry marks)</span>${seg('cb', [[false, 'Off'], [true, 'On']], settings.cb)}</div>
    <div class="set"><span class="hint">Beginner helper (Easy only: sets up each shot, says what to do, and counts a release near the gold mark as on it)</span>${seg('helper', [[true, 'On'], [false, 'Off']], settings.helper)}</div>
    <div class="set"><span class="hint">Coach line (a short comment after each shot; tips too on Easy; never on Pro)</span>${seg('coach', [[true, 'On'], [false, 'Off']], settings.coach)}</div>
    <div class="set"><span class="hint">Vibration on the strike and the cup (phones that support it)</span>${seg('haptics', [[true, 'On'], [false, 'Off']], settings.haptics)}</div>
    <div class="set"><span class="hint">Weather</span>${seg('weather', [['auto', 'Auto'], ['clear', 'Clear'], ['overcast', 'Overcast'], ['mist', 'Mist'], ['rain', 'Rain']], settings.weather)}</div>
    <div class="set"><span class="hint">Graphics</span>${seg('quality', [['auto', 'Auto'], ['low', 'Low'], ['standard', 'Standard']], settings.quality)}<span class="hint">${settings.quality === 'auto' ? `Auto picked ${autoTier}` : ''} (a choice applies when the page reloads; now ${liveTier})</span></div>
    <div class="set"><button id="setTut" type="button">Show the tutorial on the next round</button><button id="setReload" type="button">Reload to apply graphics</button></div>`;
}
$('settings').addEventListener('click', (e) => {
  const b = e.target.closest('[data-set]'); if (b) {
    const k = b.dataset.set, v = b.dataset.v; settings[k] = k === 'quality' || k === 'weather' ? v : v === 'true';
    if (k === 'coach' || k === 'helper') { guideKey = ''; coachShow(null, coachTipNow()); } if (k === 'muted') sound.muted = settings.muted; if (k === 'cb') { document.body.classList.toggle('cb', settings.cb); tapSweet = 0; } if (k === 'yards') { setYards(settings.yards); updateHud(); } if (k === 'reduce') { fx.enabled = !settings.reduce; document.body.classList.toggle('reduce-motion', settings.reduce); }
    saveSettings(); renderSettings(); return;
  }
  if (e.target.id === 'setTut') { settings.tut = false; saveSettings(); e.target.textContent = 'Tutorial will show on the next round'; }
  if (e.target.id === 'setReload') location.reload();
});
$('settings').addEventListener('input', (e) => { if (e.target.id === 'vol') { settings.volume = +e.target.value; sound.setVolume(settings.volume); saveSettings(); } });
$('settingsBtn').onclick = () => setScreen('settings'); $('setBackHome').onclick = () => setScreen('home');

/** A course's picture on the picker: a frame of its first tee (public/courses/, made by tools/menushots.cjs). */
const picture = (c) => `./courses/${c.id}.jpg`;
/** The chosen course in large type, over its flyover. */
function renderHero() {
  const c = courseById(menuCourse);
  $('courseHero').innerHTML = `<b>${esc(c.name)}</b><small>${esc(c.theme.label)} · par ${parOf(c)}</small><span>${esc(c.theme.blurb)}</span>`;
}
function renderMenu() {
  $('courses').innerHTML = COURSES.map((c) => { const open = R.courseOpen(profile, c.id); return `<button type="button" data-course="${c.id}" class="course ${c.id === menuCourse ? 'on' : ''} ${open ? '' : 'lock'}" aria-pressed="${c.id === menuCourse}" ${open ? '' : 'disabled'}><img alt="" src="${picture(c)}" width="480" height="270"><span class="ct"><b>${esc(c.name)}</b><small class="facts">${esc(c.theme.label)} · par ${parOf(c)}</small><small class="line">${open ? esc(c.theme.blurb) : 'Locked: ' + esc(R.COURSE_UNLOCKS[c.id].need)}</small></span></button>`; }).join('');
  renderHero();
  renderDiffs(); renderMajorsCard(); renderWho();
  // a newcomer gets one button that goes straight to the first tee
  { const fresh = !profile.rounds; $('first').style.display = fresh ? '' : 'none'; $('learnFirst').style.display = fresh && !lessonsDone().size ? '' : 'none'; $('play').classList.toggle('primary', !fresh); }
  showPreview();
}

// ------------------------------------------------------------ menu splash: a flight over the chosen course
let preview = null; // { course id, hole, t }
let showcase = 'metro'; // the splash flies over Liberty Heights (a US skyline) and the home screen over Kingsbridge Old Town (Europe), as do the README shots; setup and challenges follow the chosen course
const PV_LIFT = 12; // the menu's flight looks this far up (m), so the sky shows behind the title
const FLY_S = 26;   // seconds per hole
const pvPos = new THREE.Vector3(), pvLook = new THREE.Vector3(), tmpA = new THREE.Vector3();
function showPreview() {
  if (state !== 'menu') return;
  const c = courseById(showcase || menuCourse);
  if (preview && preview.id === c.id && holeView) return;
  preview = { id: c.id, hole: 0, t: 0, fresh: true };
  buildPreviewHole(c, 0);
}
function buildPreviewHole(c, i) {
  if (holeView) { scene.remove(holeView.group); holeView.dispose(); }
  const h = c.hole(i); course = c; wx = WEATHER.clear;
  applyTheme(c.theme, daylight(4, 9));
  holeView = buildHole(h, { step: tier === 'low' ? 2.5 : 1.5 }); scene.add(holeView.group); bdY = holeView.baseY - 2;
}
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let venueDrawn = false;
function previewFrame(dt, now) {
  if (!preview || !holeView) return;
  // behind the intro's logo the flight drifts at half pace, and holds still under reduced motion
  if (document.body.classList.contains('ptg-live')) dt *= calm.matches || settings.reduce ? 0 : 0.5;
  preview.t += dt;
  if (preview.t >= FLY_S) { preview.t = 0; preview.hole = (preview.hole + 1) % course.holes.length; preview.fresh = true; buildPreviewHole(course, preview.hole); }
  const h = course.hole(preview.hole), u = preview.t / FLY_S, e = u * u * (3 - 2 * u) * 0.6 + u * 0.4; // gentle ease
  const f = flyoverPose(h, e, { height: 22, lead: 70, side: 14 });
  // glide toward the pose rather than jumping to it, so small steps in the ground or path never show as a bump; snap on a new hole
  if (preview.fresh) { pvPos.set(...f.pos); pvLook.set(...f.look); preview.fresh = false; }
  else { const k = damp(0.12, dt); pvPos.lerp(tmpA.set(...f.pos), k); pvLook.lerp(tmpA.set(...f.look), k); }
  camera.position.copy(pvPos); camera.lookAt(pvLook.x, pvLook.y + PV_LIFT, pvLook.z);
  holeView.update(now); holeView.slope.visible = false;
}

// ------------------------------------------------------------ input
function showIntro(h, r) {
  const el = $('intro'); if (!intro) { el.classList.remove('show'); return; }
  const w = r.wind, sp = Math.hypot(w.x, w.z);
  el.innerHTML = `<small>HOLE ${r.hole + 1} · PAR ${h.par}</small><b>${esc(h.name)}</b><span>${dist(h.length)} · wind ${speed(sp)}${wx.id === 'clear' ? '' : ' · ' + wx.label}</span>`;
  if (intro.card) el.innerHTML += `<div class="golfer">${cardHtml(playing, portrait(playing, wornOutfit()))}</div>`;
  el.classList.toggle('card', !!intro.card);
  el.classList.add('show');
}
function skipIntro() { if (!intro) return false; intro = null; $('intro').classList.remove('show'); return true; }
let latched = false; // the bar was started by a short press and runs until the next one
function swingStart() {
  if (charging && latched) { swingRelease(); return; }
  if (skipIntro()) return;
  if (state === 'aim' && tap) { resolveTap(); return; }
  if (state !== 'aim' || charging || (swung && !swung.struck) || lessonWait > 0) return; sound.init(); charging = true; charge = 0; chargeDir = 1; cancelArmed = false; latched = false;
}
/** The second tap (or the marker reaching the end): fix the timing and start the downswing. */
function resolveTap() {
  const timing = tap.t >= S.TAP_S ? 1 : S.tapTiming(-1 + (2 * tap.t) / S.TAP_S, round.rules.sweet), power = tap.power;
  swung = { t: 0, struck: false, putter: false, from: backswing(power, false), shot: { club, power, aim, timing } };
  tap = null; updateHud();
}
const timingWords = (t) => (t === 0 ? 'Pure strike' : `${Math.abs(t) < 0.35 ? 'Slight ' : Math.abs(t) < 0.7 ? '' : 'Big '}${t < 0 ? 'hook' : 'slice'}`);
/** Let go of Space or the mouse. A short press leaves the bar running (three presses: start, power, timing); a held one sets the power, as on a phone. */
function letGo() { if (charging && !latched && isTapPress(charge, chargeDir)) { latched = true; swingPtr = null; return; } if (!latched) swingRelease(); }
function swingRelease() {
  if (!charging) return; charging = false; latched = false;
  const mark = helping() && tipPower !== null ? barOf(tipPower) : null, bar = snapPower(charge, mark), power = powerOf(bar);
  lessonBar = bar;
  if (mark !== null && bar === mark) toast('Great timing!', '', 900);
  if (state === 'aim') {
    if (lesson ? lesson.step.tap : timed && club !== 'putter' && round.rules.id !== 'easy') tap = { t: 0, power }; // putts are not timed, nor is anything on Easy
    else swung = { t: 0, struck: false, putter: club === 'putter', from: backswing(power, club === 'putter'), shot: { club, power, aim } };
  }
  charge = 0; chargeDir = 1; cancelArmed = false; swingPtr = null; tipPower = null; coachShow(null, null); updateHud();
}
/** Back out of a swing before the power is set (Esc, or the thumb slid off the button): nothing is struck. */
function cancelCharge() { if (lesson && (charging || tap) && !lessonWait) judged(lesson.event('cancel'), 1.6); charging = false; latched = false; charge = 0; chargeDir = 1; cancelArmed = false; swingPtr = null; tap = null; dirty = true; updateHud(); }
function nextAfterHole() {
  if (state !== 'holed') return;
  S.nextHole(round);
  if (round.phase === 'done') { showCard(); return; }
  go('aim'); loadHole(round.hole);
}
// while the club is coming down, the shot is fixed
const committed = () => (!!swung && !swung.struck) || !!tap || !!intro;
const clubStep = (d) => { if (committed() || onlyClub()) return; const i = S.CLUBS.findIndex((c) => c.id === club); club = S.CLUBS[(i + d + S.CLUBS.length) % S.CLUBS.length].id; sound.ui(); tipPower = null; dirty = true; updateHud(); };
function askCaddie() {
  if (state !== 'aim' || !round || committed() || lessonWait > 0) return;
  const c = S.caddie(round); if (!c) return;
  if (!guideFull()) { // Pro: the club only, no aim and no power mark
    club = c.club; tipPower = null; dirty = true;
    toast(`Caddie: ${S.CLUBS.find((x) => x.id === c.club).label}`, 'Club only: aim and power are yours', 2200); updateHud(); return;
  }
  club = c.club; aim = c.aim; tipPower = c.power; markBar = c.power; dirty = true;
  toast(`Caddie: ${S.CLUBS.find((x) => x.id === c.club).label}`, `Aim marked, power about ${Math.round(c.power * 100)}% (the gold mark on the bar)`, 2200);
  updateHud();
  if (lesson) judged(lesson.event('caddie'), 3.2);
}
// Panels by keyboard: arrows move between the buttons, Enter or Space presses one, Esc goes back. On a laptop the main button has the focus when a panel opens.
const PANELS = ['tut', 'help', 'lessons', 'season', 'card', 'menu'];
const openPanel = () => PANELS.map($).find((el) => el.style.display === 'flex') || null;
const DIRS = { arrowleft: 'left', arrowright: 'right', arrowup: 'up', arrowdown: 'down' };
const panelButtons = (el) => [...el.querySelectorAll('button:not(:disabled),input,summary')].filter((b) => b.offsetParent !== null);
const mainButton = (all) => all[startIndex(all.map((b) => b.classList.contains('primary')))];
/** After the key or click that opened the panel is over, so that it does not press the button too. */
function focusPanel() { if (!DESK.matches) return; setTimeout(() => { const el = openPanel(); if (el && !panelButtons(el).includes(document.activeElement)) mainButton(panelButtons(el))?.focus({ preventScroll: true }); }, 0); }
function panelKey(e, k, el) {
  if (k === 'escape') {
    if (el.id === 'tut') endTutorial(); else if (el.id === 'help') closeHelp(); else if (el.id === 'lessons') closeLessons();
    else panelButtons(el).find((b) => /Back(Home)?$|^sMenu$/.test(b.id))?.click();
  } else if (k === 'h' && el.id === 'help') closeHelp();
  else if (DIRS[k]) {
    const all = panelButtons(el), cur = all.indexOf(document.activeElement);
    if (cur >= 0 && all[cur].type === 'range' && (DIRS[k] === 'left' || DIRS[k] === 'right')) return;
    e.preventDefault();
    const boxes = all.map((b) => { const q = b.getBoundingClientRect(); return { x: q.x, y: q.y, w: q.width, h: q.height }; });
    (cur < 0 ? mainButton(all) : all[nextButton(boxes, cur, DIRS[k])])?.focus();
  }
}
const TURN = { arrowleft: -1, a: -1, arrowright: 1, d: 1 };
let turnHeld = 0;
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return; // the browser's own shortcuts
  const k = e.key.toLowerCase(), el = openPanel();
  if ($('splash').style.display === 'flex') return;
  if (el) { panelKey(e, k, el); return; }
  if (paused) return;
  if (k === ' ' || DIRS[k]) e.preventDefault();
  if (k === 'h' && !e.repeat) { openHelp(); return; }
  if (state === 'aim' && intro && !e.repeat) { skipIntro(); return; }
  if (e.repeat) return;
  keys.add(k);
  if (guard.blocked) return;
  if (TURN[k] && state === 'aim' && !committed()) { turnHeld = 0; aim += TURN[k] * NUDGE * (e.shiftKey ? 0.25 : 1); dirty = true; }
  if (k === ' ' || k === 'enter') { if (state === 'holed') nextAfterHole(); else if (state === 'aim' && k === ' ') swingStart(); }
  else if (k === 'arrowup' || k === 'w' || k === 'e') clubStep(1);
  else if (k === 'arrowdown' || k === 's' || k === 'q') clubStep(-1);
  else if (k >= '1' && k <= String(S.CLUBS.length)) chooseClub(S.CLUBS[+k - 1].id);
  else if (k === 'c') askCaddie();
  else if (k === 'v') { setCam(camMode === 'broadcast' ? 'classic' : 'broadcast'); toast(`Camera: ${camMode}`, '', 900); }
  else if (k === 'g') { showGrid = !showGrid; toast(`Putting grid ${showGrid ? 'on' : 'off'}`, '', 900); }
  else if (k === 'escape') { if (charging || tap) cancelCharge(); else openHelp(); }
});
addEventListener('keyup', (e) => { keys.delete(e.key.toLowerCase()); if (e.key === ' ' && state === 'aim') letGo(); });
// a window that loses the focus never hears the key come up: let everything go, or the aim would turn for ever
addEventListener('blur', () => { keys.clear(); if (charging) cancelCharge(); });
// a button clicked in play gives the focus back, so that Space swings and does not press it again
document.addEventListener('click', (e) => { if (!openPanel()) e.target.closest?.('button')?.blur(); });
const swing = $('swing');
swing.addEventListener('pointerdown', (e) => { e.preventDefault(); if (paused) return; if (state === 'holed') nextAfterHole(); else { const fresh = !charging; swingStart(); if (charging && fresh) swingPtr = e.pointerId; } });
// slide the thumb (or the mouse) off the swing button before letting go and the swing is cancelled
addEventListener('pointermove', (e) => { if (charging && swingPtr !== null && e.pointerId === swingPtr) cancelArmed = slidOff(e.clientX, e.clientY, swing.getBoundingClientRect()); });
addEventListener('pointerup', (e) => { if (!charging || swingPtr === null || e.pointerId !== swingPtr) return; if (cancelArmed) cancelCharge(); else if (e.pointerType === 'mouse') letGo(); else swingRelease(); });
addEventListener('pointercancel', (e) => { if (charging && swingPtr !== null && e.pointerId === swingPtr) cancelCharge(); });
$('caddieBtn').addEventListener('click', askCaddie);
let quitAt = 0; const quitBtn = $('quitBtn');
const resetQuit = () => { quitAt = 0; quitBtn.textContent = 'Menu'; quitBtn.classList.remove('on'); };
quitBtn.addEventListener('click', () => {
  if (quitAt && performance.now() - quitAt < 3000) { resetQuit(); swung = null; tap = null; charging = false; charge = 0; skipIntro(); $('toast').style.opacity = 0; toMenuHome(); return; }
  quitAt = performance.now(); quitBtn.textContent = 'Quit round?'; quitBtn.classList.add('on'); setTimeout(() => { if (quitAt && performance.now() - quitAt >= 2900) resetQuit(); }, 3000);
});
const chooseClub = (id) => { if (state !== 'aim' || committed() || (onlyClub() && onlyClub() !== id)) return; club = id; tipPower = null; dirty = true; updateHud(); };
$('clubs').addEventListener('click', (e) => { const c = e.target.closest('[data-club]'); if (c && !c.disabled) chooseClub(c.dataset.club); });
const camBtn = $('camBtn'), showCam = () => { camBtn.textContent = `Camera: ${camMode}`; camBtn.classList.toggle('on', camMode === 'broadcast'); };
const setCam = (m) => { camMode = m; try { localStorage.setItem(CAM_KEY, m); } catch { /* storage may be off */ } showCam(); };
camBtn.addEventListener('click', () => setCam(camMode === 'broadcast' ? 'classic' : 'broadcast')); showCam();
const timedBtn = $('timedBtn'), showTimed = () => { timedBtn.textContent = `Timed tap: ${timed ? 'on' : 'off'} (not on Easy)`; timedBtn.classList.toggle('on', timed); };
timedBtn.addEventListener('click', () => { setTimed(!timed); showTimed(); }); showTimed();
$('courses').addEventListener('click', (e) => { const c = e.target.closest('[data-course]'); if (c && !c.disabled) { menuCourse = c.dataset.course; renderMenu(); $('startNote').textContent = `${courseById(menuCourse).name} · ${S.DIFFS[menuDiff].label}`; } });
let drag = null, mouse = null; // mouse: where a mouse rests over the course, for the distance label
canvas.addEventListener('pointerdown', (e) => {
  if (paused || skipIntro()) return;
  if (state === 'holed' && e.pointerType === 'mouse') { nextAfterHole(); return; }
  if (tap || (charging && latched)) { swingStart(); return; } // the second and third presses can be anywhere, so the eyes stay on the bar
  if (charging && e.pointerType === 'mouse') return;
  drag = { x: e.clientX, y: e.clientY, aim, far: false, mouse: e.pointerType === 'mouse' };
});
addEventListener('pointermove', (e) => {
  mouse = e.pointerType === 'mouse' && e.target === canvas ? { x: e.clientX, y: e.clientY } : null;
  if (!drag || state !== 'aim' || committed()) return;
  if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 5) drag.far = true;
  if (drag.far || !drag.mouse) { aim = drag.aim + (e.clientX - drag.x) * (drag.mouse ? dragScale(camera.fov, innerWidth, innerHeight) : 0.004); dirty = true; }
});
addEventListener('pointerup', (e) => { // a click (not a drag) aims at the spot
  const d = drag; drag = null;
  if (!d || !d.mouse || d.far || state !== 'aim' || committed() || charging) return;
  const p = pointAt(e.clientX, e.clientY); if (p) { aim = Math.atan2(p[0] - round.ball.x, p[1] - round.ball.z); dirty = true; }
});
document.documentElement.addEventListener('pointerleave', () => { mouse = null; });
const wheel = makeWheel();
canvas.addEventListener('wheel', (e) => { if (state === 'aim') { const d = wheel.feed(e.deltaY * (e.deltaMode === 1 ? 33 : 1), performance.now()); if (d) clubStep(d); } }, { passive: true });
/** The point on the course under the cursor, or null (the sky, or right by the ball). */
function pointAt(x, y) {
  const h = S.holeOf(round), d = tmpA.set((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2, 0.5).unproject(camera).sub(camera.position).normalize();
  const p = groundHit([camera.position.x, camera.position.y, camera.position.z], [d.x, d.y, d.z], (a, b) => h.height(a, b));
  return p && Math.hypot(p[0] - round.ball.x, p[1] - round.ball.z) > 0.6 ? p : null;
}
let atText = '';
function showPointer() {
  const p = mouse && state === 'aim' && !intro && !charging && !committed() && !paused ? pointAt(mouse.x, mouse.y) : null, m = p ? Math.hypot(p[0] - round.ball.x, p[1] - round.ball.z) : 0;
  const text = p ? dist(m, m < 20 ? 1 : 0) : ''; if (text !== atText) { atText = text; $('at').textContent = text; }
  $('at').style.display = p ? 'block' : 'none';
  if (p) $('at').style.transform = `translate(${Math.min(innerWidth - 80, mouse.x + 16)}px,${mouse.y - 26}px)`;
}
const setScreen = (n) => { $('menu').dataset.screen = n; if (n === 'golfers') { renderGolfers(); $('menu').scrollTop = 0; } if (n === 'home') renderWho(); focusPanel(); showcase = n === 'setup' || n === 'challenges' ? null : 'oldtown'; if (state === 'menu') showPreview(); if (n === 'challenges') renderChallenges(); if (n === 'profile') renderProfile(); if (n === 'settings') renderSettings(); if (n === 'home') $('menuNote').textContent = homeNote(); if (n === 'setup') { $('startNote').textContent = `${courseById(menuCourse).name} · ${S.DIFFS[menuDiff].label}`; $('menu').scrollTop = 0; } };
$('play').onclick = () => setScreen('setup');
$('start').onclick = () => { sound.init(); startRound({ ...randomRound(), course: menuCourse, diff: menuDiff }); };
$('setupBack').onclick = () => setScreen('home');
// first time: Meridian Links on Easy with the helper on; the in-play steps stand in for the tutorial cards
$('quick').onclick = () => { sound.init(); settings.helper = true; settings.tut = true; saveSettings(); startRound({ ...randomRound(), course: COURSES[0].id, diff: 'easy', golfer: defaultGolfer(who.tour).id }); };
$('daily').onclick = () => { sound.init(); const d = dailyRound(dateKey(), BUILD); startRound({ ...d, course: COURSES[d.seed % COURSES.length].id }); };

// ------------------------------------------------------------ frame
function applyLive(t) {
  tierChanges.push(`${liveTier} to ${t}`); liveTier = t;
  sun.castShadow = SHADOWS && t !== 'low'; postNow = !!post && t !== 'low';
  renderer.setPixelRatio(pixelRatioFor(t, window.devicePixelRatio, startsLowUa(navigator.userAgent))); resize();
}
function resize() { renderer.setSize(innerWidth, innerHeight, false); if (post) post.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; baseFov = fovForAspect(camera.aspect, 85, 40, 70); camera.fov = baseFov;
  // R2: on a short landscape screen the power bar and club row cover the bottom band where the ball and golfer's feet sit, so the picture is shifted up 14% (the top of the sky is under the hole panel anyway)
  if (innerWidth > innerHeight && innerHeight < 520) camera.setViewOffset(innerWidth, innerHeight, 0, Math.round(innerHeight * 0.14), innerWidth, innerHeight); else camera.clearViewOffset();
  camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

function simStep() {
  if (state === 'aim' && charging) { const c = chargeStep({ v: charge, dir: chargeDir }, S.STEP); charge = c.v; chargeDir = c.dir; dirty = true; }
  if (tap) { tap.t += S.STEP; if (tap.t >= S.TAP_S) resolveTap(); } // no tap: the worst timing
  if (swung) {
    swung.t += S.STEP;
    if (!swung.struck && swung.t >= DOWNSWING_S) {
      swung.struck = true;
      if (state === 'aim' && S.takeShot(round, swung.shot)) { lesson?.strike({ club: swung.shot.club, bar: lessonBar, aim: swung.shot.aim, timing: swung.shot.timing }); tracer.clear(); sound.strike(swung.shot.power, swung.shot.club); buzz(Math.round(10 + 22 * swung.shot.power)); if (swung.shot.timing !== undefined) toast(timingWords(swung.shot.timing), '', 1100); go('flight'); return; }
    }
  }
  if (state === 'aim' && !committed()) {
    const turn = [...keys].reduce((t, k) => t + (TURN[k] || 0), 0);
    if (turn) { const d = aimStep(turnHeld, S.STEP, keys.has('shift')); turnHeld += S.STEP; if (d) { aim += Math.sign(turn) * d; dirty = true; } } else turnHeld = 0;
  }
  if (state === 'flight' && challenge && challenge.wait > 0) { challenge.wait -= S.STEP; if (challenge.wait <= 0) nextAttempt(); return; }
  if (state === 'flight' && lessonWait > 0) return; // the verdict is up; lessonTick moves on
  if (state === 'flight') {
    const b = round.ball, wasBounces = b.bounces, wasTrees = b.treeHits, px = b.x, py = b.y, pz = b.z, hh = S.holeOf(round);
    const ev = S.stepRound(round);
    if (b.bounces > wasBounces && ev !== 'water' && ev !== 'oob') { const l = landingKind(b.surface, b.bounces === 1); if (l) fx.burst(l.kind, b.x, hh.height(b.x, b.z) + 0.08, b.z, l.k); }
    if (ev === 'water') { fx.burst('water', px, py, pz, 1); ballHide = 1.1; }
    else if (ev === 'oob') fx.burst('dust', px, hh.height(px, pz) + 0.1, pz, 1);
    if (ev === 'holed') { holedAt = performance.now(); fx.burst('cup', hh.pin[0], hh.height(hh.pin[0], hh.pin[1]) + 0.15, hh.pin[1], 1); if (!settings.reduce) crowd()?.cheer(holedAt, S.strokesOn(round) < hh.par ? 1.5 : 1); } // R2: the gallery at the last green cheers (a roar for a birdie or better)
    if (b.treeHits > wasTrees) { sound.thud(1); toast('Tree!', '', 900); }
    else if (b.bounces > wasBounces) sound.thud(Math.min(1, 0.3 + (b.bounces < 2 ? 0.7 : 0.2)));
    if (lesson) { if (ev === 'holed') { sound.cup(); buzz([30, 40, 70]); } else if (ev === 'water') sound.splash(); if (ev === 'holed' || ev === 'rest' || ev === 'water' || ev === 'oob' || round.phase === 'holed') lessonResult(ev === 'tree' || !ev ? 'rest' : ev); return; }
    if (challenge) { if (ev === 'holed' || ev === 'rest' || ev === 'water' || ev === 'oob' || round.phase === 'holed') attemptDone(ev); return; }
    if (ev === 'holed' || round.phase === 'holed') { sound.cup(); buzz([30, 40, 70]); finishHole(); }
    else if (ev === 'water' || ev === 'oob') { swung = null; sound.splash(); coachShow(null, null); toast(ev === 'water' ? 'Splash! +1 stroke' : 'Out of bounds! +1 stroke', 'Replay from the same spot', 1800); go('aim'); club = S.recommendClub(round); tipPower = null; dirty = true; updateHud(); }
    else if (ev === 'rest') { noteDrive(b); const sh = swung && swung.shot; swung = null; go('aim'); club = S.recommendClub(round); aim = S.aimToPin(S.holeOf(round), b.x, b.z); tipPower = null; dirty = true; updateHud();
      if (sh && round.last && coachOn() !== 'off') coachShow(shotComment({ club: sh.club, putt: sh.club === 'putter', from: round.last.from, to: [b.x, b.z], surface: b.surface, pin: hh.pin, aim: sh.aim, wind: round.wind, fmt: fmtM }), coachTipNow()); }
  }
}
function finishHole() {
  go('holed'); swung = null;
  if (round.strokes[round.hole] === 1 && !round.penalties[round.hole]) { book().aces++; const fresh = R.claim(profile); saveProfile(); applyLook(); setTimeout(() => toast('Hole in one!', `${book().aces} in total${fresh.length ? ' · unlocked ' + fresh.map((u) => u.label).join(', ') : ''}`, 2600), 900); }
  const i = round.hole, h = S.holeOf(round), n = S.cardScore(round, i), name = S.scoreName(n, h.par), d = n - h.par;
  mood = moodFor(d);
  toast(name, helping() ? scoreWords(n, d) : `${n} stroke${n === 1 ? '' : 's'} · Space for the next hole`, 6000);
  if (d <= -1) { sound.cheer(Math.min(1, 0.5 - d * 0.25)); sound.clap(10, 1.4); } else if (d >= 2 && !helping()) sound.groan(); else sound.clap(5, 0.8);
  updateHud();
}

function drawGolfer(h, b, dt) {
  golfer.setVisible(true);
  if (state === 'holed') {
    const x = h.pin[0] - 1.3, z = h.pin[1] - 1.0;
    golfer.stand(x, h.height(x, z), z, Math.atan2(camera.position.x - x, camera.position.z - z), isLefty()); // faces the camera
    golfer.react(mood, dt); return;
  }
  if (state === 'aim') spot = { x: b.x, z: b.z, aim: swung ? swung.shot.aim : aim };
  if (!spot) { golfer.setVisible(false); return; }
  const side = isLefty() ? -STAND : STAND, x = spot.x + Math.cos(spot.aim) * side, z = spot.z - Math.sin(spot.aim) * side;
  golfer.place(x, h.height(x, z), z, spot.aim, isLefty());
  const putter = swung ? swung.putter : club === 'putter';
  const angle = swung ? swingAngle(swung.t, swung.from, putter) : charging ? backswing(powerOf(charge), putter) : tap ? backswing(tap.power, false) : 0;
  // eyes on the ball until it is struck, then follow it
  golfer.setClub(swung ? swung.shot.club : club);
  golfer.swing(angle, putter, dt, new THREE.Vector3(b.x, b.y, b.z));
}

const tapbar = $('tapbar'), tapmark = $('tapmark'), swingBtn = $('swing');
/** The swing button's words and, on a laptop, the key that does the same. */
function swingLabel(last) {
  if (state === 'holed') return [last ? 'Finish round' : 'Next hole', 'Space'];
  if (state === 'flight') return ['Ball in flight', ''];
  if (intro) return [DESK.matches ? 'Skip intro' : 'Tap to skip intro', 'any key'];
  if (tap) return [DESK.matches ? 'Now!' : 'Tap now!', 'Space or click'];
  if (charging && !cancelArmed && !latched && helping() && tipPower !== null) return ['Let go at the gold mark', ''];
  if (charging) return cancelArmed ? ['Release to cancel', ''] : latched ? ['Set power', 'Space or click'] : ['Release to set power', ''];
  return DESK.matches ? ['Swing', 'press or hold Space'] : ['Hold to swing', ''];
}
let tapSweet = 0;
function showTap() {
  tapbar.style.display = tap ? 'block' : 'none';
  if (tap && round && tapSweet !== round.rules.sweet) { // the green middle is as wide as this difficulty's sweet spot
    tapSweet = round.rules.sweet; const a = 50 - 50 * tapSweet, z = 50 + 50 * tapSweet;
    const [bad, mid, good] = settings.cb ? ['#ff9a1f99', '#e9edf266', '#2f80edcc'] : ['#ef6a4c88', '#f6d84e66', '#7be0a0cc'];
    tapbar.style.background = `linear-gradient(90deg,${bad},${mid} ${Math.max(5, a - 14)}%,${good} ${a}%,${good} ${z}%,${mid} ${Math.min(95, z + 14)}%,${bad})`;
    $('edgeA').style.left = `${a}%`; $('edgeB').style.left = `${z}%`;
  }
  if (tap) tapmark.style.left = `${Math.min(1, tap.t / S.TAP_S) * 100}%`;
  const fillW = `${Math.round(charge * 100)}%`; if (htmlCache.get('fillW') !== fillW) { htmlCache.set('fillW', fillW); $('fill').style.width = fillW; } // the bar moves every frame; the prediction only some
  $('bar').classList.toggle('cancel', charging && cancelArmed);
  if (!round || state === 'menu' || state === 'card') return;
  const last = round.hole + 1 >= round.course.holes.length;
  const [label, sub] = swingLabel(last);
  setHtml('swing', `${label}${DESK.matches && sub ? `<small>${sub}</small>` : ''}`);
  swingBtn.classList.toggle('idle', state === 'flight'); swingBtn.classList.toggle('cancel', charging && cancelArmed);
  const cv = state === 'aim' && !intro && !charging && coachLines ? 'v' : 'h'; if (cv !== coachVis) { coachVis = cv; $('coach').style.visibility = cv === 'v' ? 'visible' : 'hidden'; }
  syncButtons();
}
// Club and caddie buttons follow the game: live only while aiming and free to choose; the contests fix the club
let btnKey = '';
const onlyClub = () => (challenge ? (challenge.id === 'putt' ? 'putter' : challenge.id === 'drive' ? 'driver' : null) : null);
function syncButtons() {
  const locked = state !== 'aim' || committed(), only = onlyClub(), key = `${locked}|${only}|${club}`;
  if (key === btnKey) return; btnKey = key;
  for (const b of $('clubs').children) { const off = locked || (only && b.dataset.club !== only); b.disabled = !!off; b.classList.toggle('dim', !!off); }
  $('caddieBtn').disabled = locked; $('caddieBtn').classList.toggle('dim', locked);
  if (lesson) pointOut();
}
let miniT = 0;
const frames = []; let paused = false;
function render(now) {
  const raw = now - last; frames.push(raw); if (frames.length > 240) frames.shift();
  const dt = paused ? 0 : Math.min(0.1, Math.max(0, raw / 1000)); acc += dt; last = now;
  if (autoLive() && !document.hidden && !paused && raw > 0 && raw < 250) { // a long gap is a hidden tab or a pause, not a slow frame
    msAvg = smooth(msAvg, raw); const a = autoStep(autoSt, { dt: raw / 1000, ms: msAvg, tier: liveTier, ceiling: tier }); autoSt = a.state; if (a.changed) applyLive(a.tier);
  }
  if (!guard.blocked) while (acc >= S.STEP) { if (round) simStep(); acc -= S.STEP; }
  const inMenu = state === 'menu' || !round;
  if (!inMenu) setUpShot();
  if (lesson) lessonTick(dt);
  rig.group.visible = !inMenu; if (inMenu) { golfer.setVisible(false); $('at').style.display = 'none'; }
  if (inMenu) previewFrame(dt, now);
  if (!inMenu) {
    const b = round.ball, h = S.holeOf(round), gy = (x, z) => h.height(x, z);
    // a smaller ball beside the golfer; in flight it grows to the usual size only as the camera gets far from it, so a short shot never shows a big blank ball
    const size = state === 'aim' ? 0.35 : Math.max(0.35, Math.min(1, camera.position.distanceTo(rig.ball.position) / BALL_FULL)); rig.ball.scale.setScalar(size); rig.shadow.visible = state !== 'aim';
    const sink = state === 'holed' || b.state === 'holed' ? sinkAmount((now - holedAt) / 1000) : 0, embed = b.surface === 'sand' && b.state === 'rest' ? 0.1 : 0;
    rig.ball.position.set(b.x, 0.28 * size + b.y - sink * 0.5 - embed, b.z); ballHide = Math.max(0, ballHide - dt); rig.ball.visible = ballHide <= 0; rig.shadow.position.set(b.x, gy(b.x, b.z) + 0.04, b.z); rig.shadow.scale.setScalar(Math.max(0.4, 1.2 - (b.y - gy(b.x, b.z)) * 0.04));
    const aiming = state === 'aim';
    for (const m of [rig.line, rig.carry, rig.total]) m.visible = aiming && !!tip && !intro;
    drawGolfer(h, b, dt); showPointer();
    if (SHADOWS) aimSun(b.x, gy(b.x, b.z), b.z);
    rim.target.position.set(b.x, gy(b.x, b.z), b.z); rim.position.set(b.x + Math.sin(aim) * 30, gy(b.x, b.z) + 16, b.z + Math.cos(aim) * 30); rim.target.updateMatrixWorld();
    if (aiming) {
      if (dirty && (!charging || now - lastRecompute > 66)) recompute(); // while the bar moves, re-predict about 15 times a second, not every step
      const dx = Math.sin(aim), dz = Math.cos(aim), gb = gy(b.x, b.z);
      // R2: with the putter the camera drops behind the ball (a low, close view along the line, as on a broadcast putt) and looks at the cup, not 30 m down the aim
      const putting = club === 'putter', pd = putting ? Math.min(40, S.distToPin(round)) : 0, back = putting ? Math.max(5, Math.min(9, 4 + 0.35 * pd)) : 9, up = putting ? back * 0.34 : 4.2, ahead = putting ? Math.max(4, Math.min(pd + 1, 16)) : 30;
      // a long putt: slide the camera a little to the side (growing from 3 m to 9 m, up to 1.4 m) so the golfer, who stands at the ball, does not hide the cup
      const nudge = putting ? 1.4 * Math.max(0, Math.min(1, (pd - 3) / 6)) : 0;
      const wx = b.x - dx * back + dz * nudge, wz = b.z - dz * back - dx * nudge;
      const want = new THREE.Vector3(wx, Math.max(gb, gy(wx, wz)) + up, wz), look = new THREE.Vector3(b.x + dx * ahead, gy(b.x + dx * ahead, b.z + dz * ahead), b.z + dz * ahead);
      if (landCam) { camPos.copy(want); camLook.copy(look); } // back from the landing camera: cut, a glide would pass right over the ball
      camPos.lerp(want, damp(0.08, dt)); camLook.lerp(look, damp(0.08, dt));
    } else if (state === 'flight' && swung && swung.t < 0.9) {
      // hold the camera through the follow-through, watching the ball leave
      camLook.lerp(new THREE.Vector3(b.x, b.y, b.z), damp(0.08, dt));
    } else if (state === 'flight' && camMode === 'broadcast') {
      if (b.bounces === 0 && !landCam) { // the tower, on a long lens
        camPos.lerp(new THREE.Vector3(...towerCam(round.lie, aim, gy)), damp(0.1, dt));
      } else { // the ball has landed: cut to a camera ahead of it, and stay there
        if (!landCam) { landSide = -landSide; landCam = new THREE.Vector3(...landingCam(b, aim, gy, { side: landSide })); camPos.copy(landCam); }
        camPos.lerp(landCam, 0.5);
      }
      camLook.lerp(new THREE.Vector3(b.x, b.y, b.z), damp(landCam ? 0.25 : 0.16, dt));
      wantFov = zoomFov(camPos.distanceTo(camLook), baseFov);
    } else if (state === 'flight') {
      const wx = b.x - Math.sin(aim) * 20, wz = b.z - Math.cos(aim) * 20;
      camPos.lerp(new THREE.Vector3(wx, Math.max(b.y * 0.6, gy(wx, wz)) + 6, wz), damp(0.06, dt)); camLook.lerp(new THREE.Vector3(b.x, b.y * 0.6 + gy(b.x, b.z) * 0.4, b.z), damp(0.1, dt));
    } else if (state === 'holed') {
      const py = gy(h.pin[0], h.pin[1]);
      camPos.lerp(new THREE.Vector3(h.pin[0] + 0.9, py + 1.9, h.pin[1] - 5.2), damp(0.06, dt)); camLook.lerp(new THREE.Vector3(h.pin[0] - 0.8, py + 2.3, h.pin[1] - 0.8), damp(0.1, dt)); // close enough to read the face; the golfer sits low in frame, under the score toast
    }
    if (state !== 'flight') landCam = null;
    if (Math.abs(camera.fov - wantFov) > 0.05) { camera.fov += (wantFov - camera.fov) * damp(0.12, dt); camera.updateProjectionMatrix(); }
    wantFov = baseFov;
    if (intro) {
      intro.t += dt; const u = intro.still ? 1 : Math.min(1, intro.t / intro.dur), e = u * u * (3 - 2 * u), f = flyoverPose(h, e, { back: true, height: 20, lead: 60, side: 12 });
      camPos.set(...f.pos); camLook.set(...f.look);
      if (intro.t >= intro.dur) skipIntro();
    }
    // never closer to a moving ball than HOLD_OFF (a putt is watched from its own low view, closer in)
    if (state === 'flight' && !swung?.putter) { const d = camPos.distanceTo(rig.ball.position); if (d > 0.01 && d < HOLD_OFF) camPos.sub(rig.ball.position).multiplyScalar(HOLD_OFF / d).add(rig.ball.position); }
    const floor = gy(camPos.x, camPos.z) + 1.2; if (camPos.y < floor) camPos.y = floor;
    camera.position.copy(camPos); camera.lookAt(camLook);
    // keep the golfer, the ball and the next stretch of the line in sight
    if (holeView) holeView.clearView(camPos, { x: b.x + Math.sin(aim) * (aiming ? 25 : 0), z: b.z + Math.cos(aim) * (aiming ? 25 : 0) });
    tracer.mesh.visible = state === 'flight' || state === 'holed';
    if (tracer.mesh.visible) { tracer.push(b.x, b.y + 0.3, b.z); tracer.update(camera.position); }
    setTreeSway(now, round.wind, settings.reduce);
    crowd()?.update(now);
    if (holeView) { holeView.update(now, Math.hypot(round.wind.x, round.wind.z)); holeView.slope.visible = showGrid && aiming && club === 'putter'; }
    if (holeView) { holeView.flag.rotation.y = Math.sin(now / 400) * 0.15 + Math.atan2(round.wind.x, round.wind.z) * 0.3; holeView.flag.rotation.z = holedAt > 0 && (state === 'holed' || round.ball.state === 'holed') ? flagShake((now - holedAt) / 1000) : 0; }
    if (now - miniT > 100) { miniT = now; drawMini(); }
  }
  fx.step(dt); fxView.update();
  if (theme) ambience.update({ theme: theme.id, on: settings.ambience, music: settings.music, rain: !inMenu && wx.rain > 0 });
  { const wet = !inMenu && wx.rain > 0 && !settings.reduce; rain.mesh.visible = wet; if (wet) { rainStep(rainDrops, dt, { slant: Math.atan2(round.wind.x, 6) * 0.08 + 0.1 }); rain.update(camera.position, camera.position.y - 22); }
    const hear = !inMenu && wx.rain > 0; if (hear !== rainOn) { rainOn = hear; sound.rain(hear); } }
  showTap();
  if (sky) { sky.update(now); SKY_FOLLOW(); }
  life.update(dt, camera, { calm: !(wx.rain > 0) && !settings.reduce });
  if (postNow) post.render(dt); else renderer.render(scene, camera);
  if (!venueDrawn && holeView) { venueDrawn = true; document.body.classList.add('ptg-venue'); } // the intro may now show the course behind its logo
  requestAnimationFrame(render);
}
document.body.classList.add('inmenu');
const linked = roundFromLink(location.hash);
const note = $('menuNote'); note.textContent = homeNote();
renderMenu(); if (!holeView) applyTheme(COURSES[0].theme); // not after the menu's flight has built its own course: that put the first course's sky and backdrop behind another course's hole
// Splash: the title builds over the course flyover; the menu opens on a tap or key once the bar is full.
{
  const sp = $('splash'), t = $('spTitle'); $('menu').style.display = 'none'; sp.style.display = 'flex';
  let n = 0; t.innerHTML = ['PRIME TIME', 'GOLF'].map((w, wi) => `<span class="sp-w${wi ? ' gold' : ''}">${[...w].map((ch) => `<span class="sp-l" style="transition-delay:${(n++ * 0.05).toFixed(2)}s">${ch === ' ' ? '&nbsp;' : ch}</span>`).join('')}</span>`).join('');
  $('spVer').textContent = `v${__APP_VERSION__}`;
  requestAnimationFrame(() => requestAnimationFrame(() => t.querySelectorAll('.sp-l').forEach((l) => l.classList.add('in'))));
  const t0 = performance.now(); let ready = false;
  const tick = () => { const u = Math.min(1, (performance.now() - t0) / 1800); $('spBar').style.width = `${Math.round(u * 100)}%`; if (u < 1) setTimeout(tick, 60); else { ready = true; sp.classList.add('ready'); $('spPrompt').textContent = matchMedia('(pointer:coarse)').matches ? 'Tap to start' : 'Press any key or click'; } };
  tick();
  const open = () => { if (!ready || sp.style.display === 'none') return; sp.style.display = 'none'; $('menu').style.display = 'flex'; setScreen('home'); sound.init(); };
  sp.addEventListener('pointerdown', open); addEventListener('keydown', open);
  playIntro('golf', () => { ready = true; open(); });
}
if (linked) {
  const c = courseById(linked.course);
  // a link with no golfer is the men's default's round (or an older `?golfer=` link's), whoever is picked here
  const linkGolfer = linked.golfer || golferById(params.get('golfer')).id;
  // the link's line stays on the home screen (the records line used to replace it as the splash closed), and follows the golfer picked
  linkNote = () => `${c.name}. ${shareNote({ kind: 'shared', seed: linked.seed, build: linked.build }, BUILD)}${linkGolfer !== who.id ? ` · you play as ${golferById(linkGolfer).name}` : ''}`;
  note.textContent = homeNote(); $('play').querySelector('b').textContent = 'Play shared round';
  $('play').onclick = () => { sound.init(); startRound({ ...linked, course: c.id, golfer: linkGolfer }); };
}
window.__golf = { startLesson, get lesson() { return lesson; }, coachShow, loadHole, crowd, hudStats, fx, life, camera, get liveTier() { return liveTier; }, tierChanges, get round() { return round; }, get challenge() { return challenge; }, get state() { return state; }, S, COURSES, finishHole, setMood: (m) => { mood = m; } };
requestAnimationFrame(render);
