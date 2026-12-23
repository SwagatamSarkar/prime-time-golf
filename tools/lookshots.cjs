// Look-test contact sheet (R2 step 1): one aim-view frame per course (and per weather if WEATHER lists several) as an emulated phone
// (low tier, 844x390, iPhone user agent, so the post-process finish is off, as on a real phone) or a desktop (DESK=1: 1280x720, standard tier),
// tiled into one image so a look change is judged on frames. Read-only: it changes no game file.
// Needs the dev server (`npm run dev -- --port 5199`) or `npm run build && npx vite preview --port 5199`, and Playwright (PLAYWRIGHT, default the
// cricket repo's copy, read-only). Software GL is slow: allow a few minutes for ten courses.
// Usage: OUT=dir node tools/lookshots.cjs   (env PORT, PLAYWRIGHT, COURSES=links,cove, WEATHER=clear,rain, TIME=midday|morning|evening, DESK=1, QS="&post=0", HOLE not used: hole 1)
const { chromium } = require(process.env.PLAYWRIGHT || '/Users/swagatamsarkar/Games/Cricket/prime-time-cricket/node_modules/playwright');
const path = require('path'), fs = require('fs');
const OUT = process.env.OUT || path.join(__dirname, '..', 'test-output'), DESK = !!process.env.DESK, PORT = process.env.PORT || 5199;
const WEATHERS = (process.env.WEATHER || 'clear').split(','), TIME = process.env.TIME || 'midday';
const W = DESK ? 1280 : 844, H = DESK ? 720 : 390;

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const frames = [];
  for (const wx of WEATHERS) {
    const url = `http://localhost:${PORT}/?quality=${DESK ? 'standard' : 'low'}&weather=${wx}&time=${TIME}${process.env.QS || ''}`;
    const ctx = await browser.newContext(DESK ? { viewport: { width: W, height: H } } : { viewport: { width: W, height: H }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148' });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => { console.error('page error:', e.message); process.exitCode = 1; });
    await page.addInitScript(() => localStorage.setItem('golf-settings', '{"tut":true}'));
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 180000 });
    await page.waitForFunction(() => window.__golf, null, { timeout: 120000 });
    const ids = (process.env.COURSES || (await page.evaluate(() => window.__golf.COURSES.map((c) => c.id)).then((a) => a.join(',')))).split(',');
    await page.waitForSelector('#splash.ready', { timeout: 120000 });
    for (const id of ids) {
      // a new page per course keeps each frame independent (the hole, the camera and the haze all rebuild)
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 180000 });
      await page.waitForFunction(() => window.__golf, null, { timeout: 120000 });
      await page.waitForSelector('#splash.ready', { timeout: 120000 });
      await page.keyboard.press('Space'); await page.waitForTimeout(600);
      await page.locator('#play').click(); await page.waitForTimeout(500);
      await page.evaluate((cid) => { const b = document.querySelector(`#courses [data-course="${cid}"]`); b.disabled = false; b.removeAttribute('disabled'); b.click(); }, id); // locked courses too
      await page.waitForTimeout(300); await page.locator('#start').click();
      await page.waitForFunction(() => window.__golf.state === 'aim', null, { timeout: 120000 });
      await page.keyboard.press('Space'); await page.waitForTimeout(DESK ? 3500 : 5000); // skip the flyover, let the camera settle
      await page.evaluate(() => document.querySelectorAll('#toast, .toast').forEach((e) => (e.style.display = 'none')));
      const file = path.join(OUT, `${id}-${wx}.png`); await page.screenshot({ path: file }); frames.push({ id, wx, file }); console.log(path.basename(file));
    }
    await ctx.close();
  }
  // the contact sheet: a grid of the frames with a label under each
  const cols = DESK ? 2 : 3, sheet = await (await browser.newContext({ viewport: { width: cols * 480, height: 400 } })).newPage();
  const html = `<body style="margin:0;background:#111;color:#ddd;font:12px sans-serif;display:grid;grid-template-columns:repeat(${cols},1fr);gap:6px;padding:6px">${frames.map((f) => `<figure style="margin:0"><img style="width:100%;display:block" src="data:image/png;base64,${fs.readFileSync(f.file).toString('base64')}"><figcaption>${f.id} · ${f.wx}</figcaption></figure>`).join('')}</body>`;
  await sheet.setContent(html); await sheet.waitForTimeout(500);
  const sheetFile = path.join(OUT, `sheet-${DESK ? 'desk' : 'phone'}.jpg`); await sheet.screenshot({ path: sheetFile, fullPage: true, type: 'jpeg', quality: 85 }); console.log(sheetFile);
  await browser.close();
})().catch((e) => { console.error('lookshots crashed:', e.message); process.exit(2); });
