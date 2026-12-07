// Walk the opening experience for all four brands: node shots/xp.js <prefix> <w> <h> [reduced]
const path = require('path');
const { chromium } = require('playwright-core');
(async () => {
  const [name = 'xp', w = '1440', h = '900', mode = ''] = process.argv.slice(2);
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--force-color-profile=srgb'] });
  const ctx = await browser.newContext({ viewport: { width: +w, height: +h }, reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference', isMobile: +w < 700, hasTouch: +w < 700 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  await page.goto((process.env.BASE || 'http://127.0.0.1:8123/'));
  await page.waitForTimeout(1500);
  const dev = page.locator('[data-xp="pv"]');
  await dev.scrollIntoViewIfNeeded();
  await page.evaluate(() => { const r = document.querySelector('[data-xp="pv"]').getBoundingClientRect(); window.scrollBy(0, r.top - 120); });
  await page.waitForTimeout(1200);
  const acts = {
    freedom: async () => { await page.evaluate(() => { const i = document.querySelector('[data-xp="pv"] [data-k="responding"]'); i.value = 26; i.dispatchEvent(new Event('input', { bubbles: true })); }); },
    vitality: async () => { await dev.locator('[data-set="barrier"][data-val="time"]').click(); for (const d of [0, 2, 4]) await dev.locator('.p-vitality [data-day="' + d + '"]').click(); },
    alignment: async () => { await dev.locator('[data-set="pattern"][data-val="ready"]').click(); await dev.locator('[data-set="word"][data-val="courage"]').click(); },
    coaching: async () => { await dev.locator('[data-set="reply"][data-val="open"]').click(); }
  };
  const report = {};
  for (const a of ['coaching', 'freedom', 'vitality', 'alignment']) {
    await page.locator('[data-pick] [data-arch="' + a + '"]').click();
    await page.waitForTimeout(700);
    await page.evaluate(() => { const r = document.querySelector('[data-xp="pv"]').getBoundingClientRect(); window.scrollBy(0, r.top - 90); });
    await page.waitForTimeout(900);
    await dev.screenshot({ path: path.join(__dirname, `${name}-${a}-1land.png`) });
    await dev.locator('.xp-s:not([hidden]) [data-act="start"]').click();
    await page.waitForTimeout(900);
    await dev.screenshot({ path: path.join(__dirname, `${name}-${a}-2play.png`) });
    await acts[a]();
    await page.waitForTimeout(2300);
    await dev.screenshot({ path: path.join(__dirname, `${name}-${a}-3done.png`) });
    report[a] = await page.evaluate(() => {
      const d = document.querySelector('[data-xp="pv"]'), s = d.querySelector('.xp-s:not([hidden])');
      const over = [...s.querySelectorAll('*')].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== 'visible').map((e) => e.className).slice(0, 5);
      return { ins: s.querySelector('.xp-ins').textContent, step: s.querySelector('.xp-step').textContent, h: d.offsetHeight, w: d.offsetWidth, sw: d.scrollWidth, used: document.querySelector('[data-room]').classList.contains('is-used'), over };
    });
  }
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(__dirname, `${name}-after.png`) });
  console.log(JSON.stringify(report, null, 1));
  console.log(errors.length ? errors.join('\n') : 'console clean');
  await browser.close();
})();
