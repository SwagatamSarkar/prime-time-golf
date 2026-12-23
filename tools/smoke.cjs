// Smoke run: the page loads, the splash builds, the menu opens, a hole starts, a swing is struck, both cameras draw, a lost WebGL
// context does not throw, and no page error or console error shows up on the way. Exit code 1 on any problem.
// Needs the dev server (`npm run dev -- --port 5199`) or `npm run build && npx vite preview --port 5199`. Playwright is not a golf dependency:
// set PLAYWRIGHT to its folder (default: the cricket repo's copy, used read-only). Software GL is slow, so the waits are generous.
// Usage: OUT=dir node tools/smoke.cjs   (screenshots go to test-output/, git-ignored; env PORT, PLAYWRIGHT)
const { chromium } = require(process.env.PLAYWRIGHT || '/Users/swagatamsarkar/Games/Cricket/prime-time-cricket/node_modules/playwright');
const path = require('path'), fs = require('fs');
const BASE = `http://localhost:${process.env.PORT || 5199}/?quality=low&weather=clear&time=midday`;
const OUT = process.env.OUT || path.join(__dirname, '..', 'test-output');
const problems = [];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await (await browser.newContext({ viewport: { width: 960, height: 540 } })).newPage();
  const bad = (m) => { problems.push(m); console.log('  PROBLEM', m); };
  const step = (m) => console.log('•', m);
  page.on('pageerror', (e) => bad('page error: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') bad('console error: ' + m.text()); });
  await page.addInitScript(() => { localStorage.setItem('golf-settings', '{"tut":true}'); localStorage.removeItem('golf-cam'); });
  const shot = (n) => page.screenshot({ path: path.join(OUT, `smoke-${n}.png`) });
  const state = () => page.evaluate(() => window.__golf.state);
  const frames = (n = 5) => page.evaluate((k) => new Promise((r) => { let i = 0; const f = () => (++i >= k ? r(i) : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);

  step('splash');
  await page.goto(BASE);
  await page.waitForFunction(() => window.__golf, null, { timeout: 120000 });
  await page.waitForTimeout(2500); await shot('splash');
  if (!(await page.locator('#splash').isVisible())) bad('splash is not showing');
  step('menu');
  try { await page.waitForSelector('#splash.ready', { timeout: 90000 }); } catch { bad('the splash never became ready (loading bar did not fill)'); }
  await page.keyboard.press('Space'); await page.waitForTimeout(1200); await shot('menu');
  if (!(await page.locator('#play').isVisible())) bad('the menu did not open (no New round button)');
  await page.locator('#play').click(); await page.waitForTimeout(800); await shot('setup');

  step('a hole');
  await page.locator('#start').click();
  try { await page.waitForFunction(() => ['aim', 'ready', 'play', 'intro'].includes(window.__golf.state) || (window.__golf.round && window.__golf.state !== 'menu'), null, { timeout: 60000 }); } catch { bad('no hole started, state is ' + await state()); }
  await page.waitForTimeout(6000); await shot('hole'); // past the flyover
  const hole = await page.evaluate(() => { const r = window.__golf.round; return r ? { strokes: r.strokes ?? null, n: r.log ? r.log.length : null } : null; });
  if (!hole) bad('no round object after starting');
  console.log('  state', await state());

  step('a swing');
  const before = await page.evaluate(() => window.__golf.round.log.length);
  await page.keyboard.press('Space'); await page.waitForTimeout(400); await page.keyboard.press('Space'); await page.waitForTimeout(400); await page.keyboard.press('Space');
  await page.waitForTimeout(9000); await shot('after-swing');
  const after = await page.evaluate(() => window.__golf.round.log.length);
  if (after <= before) bad(`the swing did not log a stroke (${before} to ${after}), state ${await state()}`);

  step('both cameras');
  for (const cam of ['classic', 'broadcast']) {
    await page.evaluate((c) => { const b = document.getElementById('camBtn'); if (b.textContent.indexOf(c) < 0) b.click(); }, cam);
    await page.waitForTimeout(800); await frames(8); await shot('cam-' + cam);
    const t = await page.locator('#camBtn').textContent();
    if (!t.includes(cam)) bad(`camera did not switch to ${cam} (button says ${t})`);
  }

  step('lost WebGL context');
  const lost = await page.evaluate(() => { const gl = document.querySelector('canvas').getContext('webgl2') || document.querySelector('canvas').getContext('webgl'); const e = gl && gl.getExtension('WEBGL_lose_context'); if (!e) return false; window.__loseExt = e; e.loseContext(); return true; });
  if (!lost) bad('could not lose the context (no WEBGL_lose_context)');
  await page.waitForTimeout(1500);
  const alive = await page.evaluate(() => new Promise((r) => { const t = setTimeout(() => r(false), 4000); requestAnimationFrame(() => { clearTimeout(t); r(true); }); }));
  if (!alive) bad('the page stopped running frames after the context was lost');
  await shot('context-lost');
  const restored = await page.evaluate(() => { const e = window.__loseExt; if (e) e.restoreContext(); return !!e; });
  await page.waitForTimeout(2500);
  const gl2 = await page.evaluate(() => { const c = document.querySelector('canvas'); const gl = c.getContext('webgl2') || c.getContext('webgl'); return gl ? !gl.isContextLost() : false; });
  if (!(restored && gl2)) bad('the WebGL context did not come back after restoreContext');
  await frames(8);
  await shot('context-restored');

  await browser.close();
  console.log(problems.length ? `\nSMOKE FAILED: ${problems.length} problem(s)` : '\nSmoke run clean.');
  process.exit(problems.length ? 1 : 0);
})().catch((e) => { console.error('smoke crashed:', e.message); process.exit(2); });
