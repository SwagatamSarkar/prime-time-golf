// Contact sheets of the sixteen golfers (tools/golfers.html): one image per tour, view and pose. Read-only: it changes no game file.
// Needs the dev server (`npm run dev -- --port 5199`) and Playwright (PLAYWRIGHT, default the cricket repo's copy, read-only).
// Usage: OUT=dir node tools/golfersheet.cjs   (env PORT, TOURS=men,women, VIEWS=front,side,back, POSES=address,top,finish,putt,cheer,nod,sad, QS="&outfit=navy" or "&ids=ashby,marlowe" for big frames)
const { chromium } = require(process.env.PLAYWRIGHT || '/Users/swagatamsarkar/Games/Cricket/prime-time-cricket/node_modules/playwright');
const path = require('path'), fs = require('fs');
const OUT = process.env.OUT || path.join(__dirname, '..', 'test-output'), PORT = process.env.PORT || 5199;
const list = (v, d) => (process.env[v] || d).split(',');

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
  page.on('pageerror', (e) => { console.error('page error:', e.message); process.exitCode = 1; });
  for (const tour of list('TOURS', 'men,women')) for (const view of list('VIEWS', 'front')) for (const pose of list('POSES', 'address')) {
    await page.goto(`http://localhost:${PORT}/tools/golfers.html?tour=${tour}&view=${view}&pose=${pose}${process.env.QS || ''}`, { waitUntil: 'domcontentloaded', timeout: 180000 });
    await page.waitForFunction(() => window.__done, null, { timeout: 180000 });
    const file = path.join(OUT, `golfers-${tour}-${view}-${pose}.jpg`); await page.screenshot({ path: file, type: 'jpeg', quality: 88 }); console.log(file);
  }
  await browser.close();
})().catch((e) => { console.error('golfersheet crashed:', e.message); process.exit(2); });
