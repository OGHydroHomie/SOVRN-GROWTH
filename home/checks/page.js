// Full-page walk at one size, as a sequence of viewport screenshots: node shots/page.js <w> <h> [step]
const path = require('path');
const { chromium } = require('playwright-core');
(async () => {
  const [w = '1440', h = '900', step] = process.argv.slice(2);
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--force-color-profile=srgb'] });
  const ctx = await browser.newContext({ viewport: { width: +w, height: +h }, isMobile: +w < 700, hasTouch: +w < 700 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('requestfailed', (r) => errors.push('failed: ' + r.url()));
  page.on('response', (r) => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
  await page.goto(process.env.BASE || 'http://127.0.0.1:8123/');
  await page.waitForTimeout(3200);
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  const by = +(step || Math.round(+h * 0.9));
  let n = 0;
  for (let y = 0; y < total - 10; y += by) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(__dirname, `page-${w}-${String(n++).padStart(2, '0')}.png`) });
  }
  console.log(JSON.stringify({ total, shots: n, fonts: await page.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family + ' ' + f.style).join(', ')) }));
  console.log(errors.length ? errors.join('\n') : 'console and network clean');
  await browser.close();
})();
