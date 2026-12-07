// Walk the five-stage demonstration: node shots/demo.js <prefix> <w> <h> [arch,arch] [reduced] [scroll|click]
const path = require('path');
const { chromium } = require('playwright-core');
(async () => {
  const [name = 'dm', w = '1440', h = '900', archs = 'coaching', mode = '', how = 'click'] = process.argv.slice(2);
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--force-color-profile=srgb'] });
  const ctx = await browser.newContext({ viewport: { width: +w, height: +h }, reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference', isMobile: +w < 700, hasTouch: +w < 700 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  await page.goto((process.env.BASE || 'http://127.0.0.1:8123/'));
  await page.waitForTimeout(1200);
  const geo = () => page.evaluate(() => { const d = document.querySelector('[data-demo]'), r = d.getBoundingClientRect(); return { top: r.top + scrollY, h: d.offsetHeight, vh: innerHeight, pinned: getComputedStyle(d.querySelector('.demo-pin')).position === 'sticky' }; });
  let g = await geo();
  await page.evaluate((y) => window.scrollTo(0, y), g.top + (g.pinned ? 20 : -10));
  await page.waitForTimeout(1600);
  const report = { pinned: g.pinned, demoHeight: g.h };
  for (const a of archs.split(',')) {
    if (a !== 'coaching' || archs.split(',').indexOf(a) > 0) { await page.locator('[data-swap] [data-arch="' + a + '"]').click(); await page.waitForTimeout(1200); }
    report[a] = [];
    for (let i = 0; i < 5; i++) {
      g = await geo();
      if (how === 'scroll' && g.pinned) await page.evaluate((y) => window.scrollTo(0, y), g.top + (g.h - g.vh) * (i + 0.5) / 5);
      else if (i > 0) await page.locator('[data-next]').click();
      else await page.locator('[data-tab="0"]').click();
      await page.waitForTimeout(3300);
      const shot = path.join(__dirname, `${name}-${a}-${i}.png`);
      if (g.pinned) await page.screenshot({ path: shot }); else await page.locator('[data-demo]').screenshot({ path: shot });
      report[a].push(await page.evaluate(() => {
        const d = document.querySelector('[data-xp="demo"]'), v = d.querySelector('.xp-view'), s = d.querySelector('.xp-s:not([hidden])');
        const tab = document.querySelector('[data-tab][aria-selected="true"]').textContent.trim();
        return { tab, screen: d.getAttribute('data-screen'), fits: s.scrollHeight <= v.clientHeight + 1, need: s.scrollHeight, have: v.clientHeight, wide: d.scrollWidth <= d.clientWidth + 1, fact: document.querySelector('[data-biz-fact]').textContent, benefit: document.querySelector('[data-biz-benefit]').textContent };
      }));
    }
  }
  console.log(JSON.stringify(report, null, 1));
  console.log(errors.length ? errors.join('\n') : 'console clean');
  await browser.close();
})();
