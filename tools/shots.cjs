// Makes the README screenshots and the link-preview banner from the running game into docs/screenshots/: blue-sky views of a drive (Sea Cliffs), a backswing (Palm Cove),
// a ball in flight (Meridian Links), an aim shot (Alpine Meadows) and the home screen; and a 1280x640 banner from the splash into docs/banner.jpg (and public/og.jpg with OG=1).
// Needs the dev server or `npm run build && npx vite preview --port 5199`, and Playwright (set PLAYWRIGHT to its folder; default: the cricket
// repo's copy, read-only). Software GL is slow, so the waits are long. Usage: node tools/shots.cjs   (env PORT, PLAYWRIGHT, OG=1, DIR=output dir)
const { chromium } = require(process.env.PLAYWRIGHT || '/Users/swagatamsarkar/Games/Cricket/prime-time-cricket/node_modules/playwright');
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..'), DIR = process.env.DIR || path.join(ROOT, 'docs/screenshots');
const URL = `http://localhost:${process.env.PORT || 5199}/?quality=standard&weather=clear&time=midday`;
const jpg = (file) => ({ path: file, type: 'jpeg', quality: 86 });

(async () => {
  fs.mkdirSync(DIR, { recursive: true });
  const browser = await chromium.launch({ args: process.platform === 'darwin' ? ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const open = async (w, h, scale = 2, query = '') => { // screenshots at 2x so they stay sharp
    const page = await (await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale })).newPage();
    page.on('pageerror', (e) => { console.error('page error:', e.message); process.exitCode = 1; });
    await page.addInitScript(() => localStorage.setItem('golf-settings', '{"tut":true}'));
    await page.goto(URL + query); await page.waitForFunction(() => window.__golf, null, { timeout: 120000 });
    await page.waitForSelector('#splash.ready', { timeout: 120000 });
    return page;
  };
  const shot = async (page, name) => { await page.screenshot(jpg(path.join(DIR, name))); console.log(name); };
  const tee = async (course, query = '') => { // a new round on one course, past the hole flyover
    const page = await open(1280, 720, 2, query); await page.keyboard.press('Space'); await page.waitForTimeout(600);
    await page.locator('#play').click(); await page.waitForTimeout(1000); await page.locator(`#courses [data-course="${course}"]`).click(); await page.locator('#start').click();
    await page.waitForFunction(() => window.__golf.state === 'aim', null, { timeout: 120000 });
    await page.waitForTimeout(800); await page.keyboard.press('Space'); await page.waitForTimeout(2500); return page; // Space skips the hole intro
  };
  // the ball-flight frames are timed for a real GPU; in software GL they come out earlier in the shot
  const drive = async (course, name, ms) => {
    const page = await tee(course);
    await page.keyboard.down('Space'); await page.waitForTimeout(1150); await page.keyboard.up('Space');
    await page.waitForTimeout(ms); await shot(page, name); await page.close();
  };
  let page = await open(1280, 720); await page.keyboard.press('Space'); await page.waitForTimeout(6000); await shot(page, 'menu.jpg'); await page.close();
  await drive('cliffs', 'drive.jpg', 700);
  await drive('links', 'flight.jpg', 3000);
  // the top of a woman golfer's backswing: hold the swing button and take the frame before letting go
  page = await tee('cove', '&golfer=marlowe'); await page.keyboard.down('Space'); await page.waitForTimeout(1100); await shot(page, 'cove.jpg'); await page.close();
  page = await tee('alpine'); await shot(page, 'aim.jpg'); await page.close();
  // the banner: the splash at 2:1
  page = await open(1280, 640, 1); await page.waitForTimeout(4000);
  await page.addStyleTag({ content: '.sp-ver{display:none}' }); // no version number: the banner is not re-made for every release
  await page.screenshot(jpg(path.join(ROOT, 'docs/banner.jpg'))); console.log('docs/banner.jpg');
  if (process.env.OG) { fs.copyFileSync(path.join(ROOT, 'docs/banner.jpg'), path.join(ROOT, 'public/og.jpg')); console.log('public/og.jpg'); }
  await browser.close();
})().catch((e) => { console.error('shots crashed:', e.message); process.exit(2); });
