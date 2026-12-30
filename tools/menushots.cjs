// Makes the pictures on the home screen's tiles (public/menu/*.jpg) and the course picker's cards (public/courses/*.jpg), 480x270, from the running game, with the HUD hidden.
// Needs the dev server or a preview on port 5199, and Playwright as tools/shots.cjs does. Usage: node tools/menushots.cjs   (env PORT, PLAYWRIGHT)
const { chromium } = require(process.env.PLAYWRIGHT || '/Users/swagatamsarkar/Games/Cricket/prime-time-cricket/node_modules/playwright');
const path = require('path'), fs = require('fs');
const PUB = path.join(__dirname, '..', 'public');
const URL = `http://localhost:${process.env.PORT || 5199}/?quality=standard&weather=clear&time=midday`;
// file under public/, course, whether to show a putt at the cup rather than the tee
const SHOTS = [['menu/round', 'cliffs'], ['menu/daily', 'links'], ['menu/majors', 'parkland'], ['menu/challenges', 'metro', true],
  ...['links', 'parkland', 'desert', 'magnolia', 'cliffs', 'alpine', 'cove', 'hollow', 'metro', 'oldtown'].map((c) => ['courses/' + c, c])];
const BARE = '.hud,.panel,#caddieBtn,#lowBtns,#swing,#vig{display:none !important}';

(async () => {
  for (const d of ['menu', 'courses']) fs.mkdirSync(path.join(PUB, d), { recursive: true });
  const browser = await chromium.launch({ args: process.platform === 'darwin' ? ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const [name, course, putt] of SHOTS) {
    const page = await (await browser.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 0.5 })).newPage();
    page.on('pageerror', (e) => { console.error('page error:', e.message); process.exitCode = 1; });
    await page.addInitScript(() => { localStorage.setItem('golf-settings', '{"tut":true}'); localStorage.setItem('golf-diff', 'pro'); localStorage.setItem('golf-profile-v1', '{"rounds":2}'); }); // Pro: no aim line in the picture; two rounds opens Magnolia
    await page.goto(URL); await page.waitForSelector('#splash.ready', { timeout: 120000 });
    await page.keyboard.press('Space'); await page.waitForTimeout(600);
    await page.locator('#play').click(); await page.locator(`#courses [data-course="${course}"]`).click(); await page.locator('#start').click();
    await page.waitForTimeout(1500); await page.keyboard.press('Space'); await page.waitForTimeout(2500); // Space skips the hole intro
    if (putt) {
      await page.evaluate(() => { const r = window.__golf.round, h = r.course.hole(r.hole); r.ball.x = h.pin[0]; r.ball.z = h.pin[1] - 7; r.ball.surface = 'green'; r.ball.y = h.height(r.ball.x, r.ball.z); r.lie = [r.ball.x, r.ball.z]; });
      await page.keyboard.press('8'); await page.waitForTimeout(4500); // 8: the putter
    }
    await page.addStyleTag({ content: BARE }); await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(PUB, name + '.jpg'), type: 'jpeg', quality: 82 }); console.log(name); await page.close();
  }
  await browser.close();
})().catch((e) => { console.error('menushots crashed:', e.message); process.exit(2); });
