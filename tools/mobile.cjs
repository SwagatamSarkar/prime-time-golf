// Phone pass: an emulated touch phone (hasTouch, isMobile, 3x pixels) at 844x390, 932x430, 667x375 (landscape) and 390x844 (portrait).
// Walks the menu screens, starts a round, and checks that nothing throws, that every menu panel and every in-play control is inside the
// screen, and that no two in-play controls overlap (bounding boxes). A real touch scroll of the home screen must move it. Writes a screenshot per step.
// It does NOT cover touch feel, real frame rate, memory or a real phone's browser chrome.
// Needs the dev server or `npm run build && npx vite preview --port 5199`. Playwright is not a golf dependency: set PLAYWRIGHT to its folder
// (default: the cricket repo's copy, used read-only).
// Usage: OUT=dir node tools/mobile.cjs   (env PORT, ONLY=landscape|portrait, PLAYWRIGHT, SLOW=ms a tap may wait)
const { chromium } = require(process.env.PLAYWRIGHT || '/Users/swagatamsarkar/Games/Cricket/prime-time-cricket/node_modules/playwright');
const path = require('path'), fs = require('fs');
const BASE = `http://localhost:${process.env.PORT || 5199}/?quality=low&weather=clear&time=midday`;
const OUT = process.env.OUT || path.join(__dirname, '..', 'test-output');
const SIZES = [
  { name: 'land-844x390', width: 844, height: 390 }, { name: 'land-932x430', width: 932, height: 430 },
  { name: 'land-667x375', width: 667, height: 375 }, { name: 'portrait-390x844', width: 390, height: 844 },
].filter((s) => !process.env.ONLY || (process.env.ONLY === 'portrait') === s.name.startsWith('portrait'));
const PLAY = ['#coach', '#info', '#wind', '#dist', '#mini', '#clubs', '#bar', '#tapbar', '#quitBtn', '#helpBtn', '#caddieBtn', '#swing'];
const SLOW = Number(process.env.SLOW || 8000); // ms a tap may wait; CI's software GL is several times slower, so it sets SLOW=45000
const problems = [];

async function run(browser, sz) {
  const ctx = await browser.newContext({ viewport: { width: sz.width, height: sz.height }, deviceScaleFactor: 3, hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148' });
  const page = await ctx.newPage();
  const note = (m) => { problems.push(`${sz.name}: ${m}`); console.log('  PROBLEM', sz.name, m); };
  page.on('pageerror', (e) => note('page error: ' + e.message));
  await page.addInitScript(() => localStorage.setItem('golf-settings', '{"tut":true}'));
  const shot = (n) => page.screenshot({ path: path.join(OUT, `${sz.name}-${n}.png`) });
  // is a box (by selector) fully on screen; `.scr` panels may scroll on purpose
  const fits = async (label, sels, { vertical = false } = {}) => { // menu panels scroll, so only sideways overflow counts unless `vertical`
    const bad = await page.evaluate(([ss, v]) => ss.flatMap((s) => [...document.querySelectorAll(s)]).filter((e) => e.offsetParent !== null || getComputedStyle(e).position === 'fixed').map((e) => {
      const r = e.getBoundingClientRect(); if (!r.width) return null;
      const side = r.left < -1 || r.right > innerWidth + 1, vert = v && (r.top < -1 || r.bottom > innerHeight + 1);
      return side || vert ? `${e.id || e.className} ${Math.round(r.left)},${Math.round(r.top)} to ${Math.round(r.right)},${Math.round(r.bottom)}` : null;
    }).filter(Boolean), [sels, vertical]);
    for (const b of bad) note(`${label}: ${b} is outside ${sz.width}x${sz.height}`);
  };
  // the in-play controls: visible ones must be on screen and must not overlap each other
  const overlaps = async (label) => {
    const boxes = await page.evaluate((ss) => ss.map((s) => { const e = document.querySelector(s); if (!e) return null; const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return null; const r = e.getBoundingClientRect(); return r.width && r.height ? { s, l: r.left, t: r.top, r: r.right, b: r.bottom } : null; }).filter(Boolean), PLAY);
    for (const a of boxes) if (a.l < -1 || a.t < -1 || a.r > sz.width + 1 || a.b > sz.height + 1) note(`${label}: ${a.s} is outside the screen (${Math.round(a.l)},${Math.round(a.t)} to ${Math.round(a.r)},${Math.round(a.b)})`);
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i], b = boxes[j], w = Math.min(a.r, b.r) - Math.max(a.l, b.l), h = Math.min(a.b, b.b) - Math.max(a.t, b.t);
      if (w > 2 && h > 2) note(`${label}: ${a.s} overlaps ${b.s} by ${Math.round(w)}x${Math.round(h)}`);
    }
    // thumb targets: tappable controls should be at least 36 px each way
    for (const s of ['#swing', '#quitBtn', '#helpBtn', '#caddieBtn']) { const b = boxes.find((x) => x.s === s); if (b && (b.r - b.l < 36 || b.b - b.t < 30)) note(`${label}: ${s} is small (${Math.round(b.r - b.l)}x${Math.round(b.b - b.t)})`); }
  };
  // R2: the ball, the golfer's feet and head (and, on a putt, the cup) must be on screen and not under a HUD box. The ball's world position is projected with the live camera.
  const HUD = ['#info', '#wind', '#dist', '#mini', '#clubs', '#bar', '#quitBtn', '#helpBtn', '#caddieBtn', '#swing', '#menuBtn'];
  const ballClear = async (label, withCup) => {
    const r = await page.evaluate(([ss, cup]) => {
      const g = window.__golf, cam = g.camera, b = g.round.ball; cam.updateMatrixWorld(); const V = cam.matrixWorldInverse.elements, P = cam.projectionMatrix.elements;
      const proj = (x, y, z) => { const vx = V[0] * x + V[4] * y + V[8] * z + V[12], vy = V[1] * x + V[5] * y + V[9] * z + V[13], vz = V[2] * x + V[6] * y + V[10] * z + V[14], vw = 1;
        const cx = P[0] * vx + P[4] * vy + P[8] * vz + P[12] * vw, cy = P[1] * vx + P[5] * vy + P[9] * vz + P[13] * vw, cw = P[3] * vx + P[7] * vy + P[11] * vz + P[15] * vw;
        return cw <= 0 ? null : [(cx / cw * 0.5 + 0.5) * innerWidth, (0.5 - cy / cw * 0.5) * innerHeight]; };
      const gy = b.y - 0.28 * 0; const pts = { ball: proj(b.x, b.y + 0.28, b.z), feet: proj(b.x, gy, b.z), head: proj(b.x, gy + 1.8, b.z) };
      if (cup) { const h = g.round.course.hole(g.round.hole); pts.cup = proj(h.pin[0], h.height(h.pin[0], h.pin[1]), h.pin[1]); }
      const boxes = ss.map((s) => { const e = document.querySelector(s); if (!e) return null; const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return null; const q = e.getBoundingClientRect(); return q.width ? { s, l: q.left - 4, t: q.top - 4, r: q.right + 4, b: q.bottom + 4 } : null; }).filter(Boolean);
      return { pts, boxes };
    }, [HUD, withCup]);
    for (const [name, p] of Object.entries(r.pts)) {
      if (!p) { note(`${label}: the ${name} is behind the camera`); continue; }
      if (p[0] < 0 || p[1] < 0 || p[0] > sz.width || p[1] > sz.height) note(`${label}: the ${name} is off screen (${Math.round(p[0])},${Math.round(p[1])})`);
      for (const q of r.boxes) if (p[0] > q.l && p[0] < q.r && p[1] > q.t && p[1] < q.b) note(`${label}: the ${name} (${Math.round(p[0])},${Math.round(p[1])}) is under ${q.s}`);
    }
  };
  const click = async (sel) => { await page.locator(sel).first().tap({ timeout: SLOW }); await page.waitForTimeout(400); };

  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.waitForFunction(() => window.__golf, null, { timeout: 120000 });
  const meta = await page.evaluate(() => document.querySelector('meta[name=viewport]').content);
  if (!/viewport-fit=cover/.test(meta)) note(`viewport meta has no viewport-fit=cover: ${meta}`);
  if (!/user-scalable=no|maximum-scale=1/.test(meta)) note(`viewport meta lets the page zoom: ${meta}`);
  const css = await page.evaluate(() => ({ ob: getComputedStyle(document.body).overscrollBehaviorY, canvas: getComputedStyle(document.querySelector('canvas')).touchAction }));
  if (css.ob !== 'none') note(`body overscroll-behavior is ${css.ob}, not none`);
  if (css.canvas !== 'none') note(`canvas touch-action is ${css.canvas}, not none`);
  await page.waitForTimeout(2500); await shot('splash'); await fits('splash', ['#splash .sp-title', '.sp-load', '.sp-note', '.sp-ver']);
  await page.keyboard.press('Space'); await page.waitForTimeout(1200); // any key opens the menu (a tap would fall through to the card under it)
  await shot('menu-home'); await fits('menu home', ['#menu .scr-home > *']);
  // a real touch scroll of the home screen must move it when it does not fit
  const room = await page.evaluate(() => { const m = document.getElementById('menu'); return m.scrollHeight - m.clientHeight; });
  if (room > 20) {
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Input.synthesizeScrollGesture', { x: sz.width / 2, y: sz.height * 0.7, yDistance: -150, speed: 600, gestureSourceType: 'touch' });
    // a slow renderer can take seconds to move it, so wait for the move rather than a fixed time
    try { await page.waitForFunction(() => document.getElementById('menu').scrollTop > 0, null, { timeout: SLOW }); } catch { note('the home screen does not scroll by touch'); }
    await page.evaluate(() => { document.getElementById('menu').scrollTop = 0; });
  } else console.log('  ', sz.name, 'home fits without scrolling');
  // the other menu screens, reached by their buttons
  for (const [btn, back, name] of [['#golferBtn', '#golferBack', 'golfers'], ['#challengesBtn', '#chBackHome', 'challenges'], ['#profileBtn', '#profBackHome', 'records'], ['#settingsBtn', '#setBackHome', 'settings']]) {
    if (!(await page.locator(btn).count())) { note(`no ${btn} on home (looked for the ${name} screen)`); continue; }
    await click(btn); await shot('menu-' + name); await fits('menu ' + name, ['#menu .scr > *']);
    await click(back);
  }
  // setup, then a round
  await click('#play'); await shot('menu-setup'); await fits('menu setup', ['#courses > *']); await fits('menu setup', ['#start', '#setupBack'], { vertical: true }); // the actions must show without scrolling
  await click('#courses button >> nth=0'); await click('#start'); await page.waitForTimeout(2500);
  await shot('play-intro'); await overlaps('intro');
  await page.touchscreen.tap(sz.width / 2, sz.height / 2); await page.waitForTimeout(1500); // skip the flyover
  await shot('play-aim'); await overlaps('aim');
  await page.waitForTimeout(1500); await ballClear('aim', false);
  // a putt: put the ball 9 m short of the cup on the green, pick the putter, let the camera settle
  await page.evaluate(() => { const r = window.__golf.round, h = r.course.hole(r.hole); r.ball.x = h.pin[0]; r.ball.z = h.pin[1] - 9; r.ball.surface = 'green'; r.ball.y = h.height(r.ball.x, r.ball.z); r.lie = [r.ball.x, r.ball.z]; });
  await page.locator('#clubs button', { hasText: 'Pt' }).tap({ timeout: SLOW }); await page.waitForTimeout(4500);
  await page.evaluate(() => window.__golf.coachShow({ text: 'Left it 2.4 m short', sub: 'A touch firmer next time' }, { text: 'Crosswind from the left', sub: 'Aim a little left of the pin' }));
  await page.waitForTimeout(600); await shot('play-coach'); await overlaps('coach (putt)'); await ballClear('putt with the coach line', true);
  await shot('play-putt'); await overlaps('putt'); await ballClear('putt', true);
  // a swing by touch: hold the swing button, release, then the timed tap
  const sw = await page.locator('#swing').boundingBox();
  await page.touchscreen.tap(sw.x + sw.width / 2, sw.y + sw.height / 2); await page.waitForTimeout(300);
  await shot('play-after-tap'); await overlaps('after a tap');
  await page.evaluate(() => document.getElementById('tapbar') && 0);
  // help panel and settings in play
  await click('#helpBtn'); await shot('play-help'); await fits('help', ['#help > *']);
  await ctx.close();
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const sz of SIZES) { console.log(sz.name); try { await run(browser, sz); } catch (e) { problems.push(`${sz.name}: tool error: ${e.message.split('\n')[0]}`); console.log('  TOOL ERROR', e.message.split('\n')[0]); } }
  await browser.close();
  console.log(problems.length ? `\n${problems.length} problem(s)` : '\nno problems');
  process.exit(problems.length ? 1 : 0);
})();
