// Makes the README screenshots and the link-preview banner from the running game: the splash (Liberty Heights, a US skyline), the home screen (Kingsbridge Old Town, Europe) and an aim shot (Alpine Meadows) into docs/screenshots/, and a 1280x640 banner into docs/banner.jpg (and public/og.jpg with OG=1).
// Needs the dev server or `npm run build && npx vite preview --port 5199`, and Playwright (set PLAYWRIGHT to its folder; default: the cricket
// repo's copy, read-only). Software GL is slow, so the waits are long. Usage: node tools/shots.cjs   (env PORT, PLAYWRIGHT, OG=1, DIR=output dir)
const { chromium } = require(process.env.PLAYWRIGHT || '/Users/swagatamsarkar/Games/Cricket/prime-time-cricket/node_modules/playwright');
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..'), DIR = process.env.DIR || path.join(ROOT, 'docs/screenshots');
const URL = `http://localhost:${process.env.PORT || 5199}/?quality=standard&weather=clear&time=midday`;
const jpg = (file) => ({ path: file, type: 'jpeg', quality: 86 });

(async () => {
  fs.mkdirSync(DIR, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const open = async (w, h) => {
    const page = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage();
    page.on('pageerror', (e) => { console.error('page error:', e.message); process.exitCode = 1; });
    await page.addInitScript(() => localStorage.setItem('golf-settings', '{"tut":true}'));
    await page.goto(URL); await page.waitForFunction(() => window.__golf, null, { timeout: 120000 });
    await page.waitForSelector('#splash.ready', { timeout: 120000 });
    return page;
  };
  // the splash, then the home screen
  let page = await open(1280, 720); await page.waitForTimeout(4000);
  await page.screenshot(jpg(path.join(DIR, 'splash.jpg'))); console.log('splash.jpg');
  await page.keyboard.press('Space'); await page.waitForTimeout(6000);
  await page.screenshot(jpg(path.join(DIR, 'menu.jpg'))); console.log('menu.jpg');
  // a round: New round, Tee off, wait out the hole flyover
  await page.locator('#play').click(); await page.waitForTimeout(1000); await page.locator('#courses [data-course="alpine"]').click(); await page.locator('#start').click(); // Alpine Meadows
  await page.waitForFunction(() => window.__golf.state === 'aim', null, { timeout: 120000 }); await page.keyboard.press('Space'); await page.waitForTimeout(5000); // Space skips the hole intro
  await page.screenshot(jpg(path.join(DIR, 'aim.jpg'))); console.log('aim.jpg');
  await page.close();
  // the banner: the splash at 2:1
  page = await open(1280, 640); await page.waitForTimeout(4000);
  await page.screenshot(jpg(path.join(ROOT, 'docs/banner.jpg'))); console.log('docs/banner.jpg');
  if (process.env.OG) { fs.copyFileSync(path.join(ROOT, 'docs/banner.jpg'), path.join(ROOT, 'public/og.jpg')); console.log('public/og.jpg'); }
  await browser.close();
})().catch((e) => { console.error('shots crashed:', e.message); process.exit(2); });
