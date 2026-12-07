// Reduced motion: nothing is pinned or animated, and every state is still reachable. node shots/still.js [w] [h]
const path = require('path');
const { chromium } = require('playwright-core');
(async () => {
  const [w = '1440', h = '900'] = process.argv.slice(2);
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--force-color-profile=srgb'] });
  const ctx = await browser.newContext({ viewport: { width: +w, height: +h }, reducedMotion: 'reduce', isMobile: +w < 700, hasTouch: +w < 700 });
  const page = await ctx.newPage();
  const errors = [], log = [];
  const ok = (n, p, x) => log.push((p ? 'PASS ' : 'FAIL ') + n + (x && !p ? '  ' + x : ''));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  await page.goto((process.env.BASE || 'http://127.0.0.1:8123/'));
  await page.waitForTimeout(1000);
  const T = () => page.evaluate(() => +getComputedStyle(document.querySelector('[data-lamp]')).getPropertyValue('--t'));
  ok('page is in its still mode', await page.evaluate(() => document.documentElement.classList.contains('still')));
  ok('nothing is pinned', await page.evaluate(() => ['.demo-pin', '.build-pin', '.iris-stage'].every((s) => getComputedStyle(document.querySelector(s)).position !== 'sticky')));
  ok('no running animations', await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length === 0), String(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').map((a) => (a.animationName || a.transitionProperty) + ' on ' + (a.effect.target.className && a.effect.target.className.baseVal !== undefined ? a.effect.target.className.baseVal : a.effect.target.className)).slice(0, 6).join(', '))));
  await page.evaluate(() => { const r = document.querySelector('[data-switch]').getBoundingClientRect(); window.scrollTo(0, scrollY + r.top - 150); }); await page.waitForTimeout(600);
  ok('the shift rests on intelligent growth, without playing', (await T()) === 1);
  await page.locator('[data-switch] [data-set="0"]').click(); await page.waitForTimeout(120);
  ok('the switch changes state at once', (await T()) === 0 && await page.evaluate(() => document.querySelector('[data-switch] [data-set="0"]').getAttribute('aria-pressed') === 'true'));
  await page.locator('[data-switch] [data-set="1"]').click(); await page.waitForTimeout(120);
  ok('and back', (await T()) === 1);
  await page.screenshot({ path: path.join(__dirname, `still-${w}-shift.png`) });
  ok('the hero stays in its quiet state', await page.evaluate(() => +getComputedStyle(document.querySelector(innerWidth >= 1100 ? '.scene-d' : '.scene-m')).getPropertyValue('--mult') === 0));
  ok('calculator shows its result without counting up', await page.evaluate(() => document.querySelector('[data-r="rev"]').textContent === '$40,000' && document.querySelector('[data-r="hrs"]').textContent === '43' && document.querySelectorAll('[data-hours] .is-back').length === 10));
  await page.locator('[data-try="45"]').click(); await page.waitForTimeout(150);
  ok('45% scenario', await page.evaluate(() => document.querySelector('[data-r="rev"]').textContent === '$80,000'));
  ok('every chapter is on the page beside the finished staircase', await page.evaluate(() => [...document.querySelectorAll('.beat')].every((b) => b.classList.contains('is-on') && getComputedStyle(b).visibility === 'visible') && document.querySelector('[data-sys]').classList.contains('is-one') && document.querySelectorAll('[data-sys] button.is-on').length === 3 && ['st-n1', 'st-n3', 'st-step', 'st-base'].every((id) => document.querySelector('#' + id).getAttribute('opacity') !== '0') && document.querySelector('#st-base-l').getAttribute('stroke-dashoffset') === '0'));
  await page.evaluate(() => { const r = document.querySelector('[data-build]').getBoundingClientRect(); window.scrollTo(0, scrollY + r.top + 80); }); await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(__dirname, `still-${w}-build.png`) });
  // the demonstration is stepped by hand
  await page.evaluate(() => { const r = document.querySelector('[data-demo]').getBoundingClientRect(); window.scrollTo(0, scrollY + r.top - 10); }); await page.waitForTimeout(400);
  const seen = [];
  for (let i = 0; i < 5; i++) { if (i) await page.locator('[data-next]').click(); await page.waitForTimeout(250); seen.push(await page.evaluate(() => document.querySelector('[data-xp="demo"]').getAttribute('data-screen') + ':' + document.querySelector('[data-aud-benefit]').textContent.slice(0, 12))); }
  ok('all five stages by hand', seen.join(' ') === 'land:They meet yo play:They feel yo ask:They are ask next:They are sho mail:They hear fr', seen.join(' '));
  ok('scripted guest is already through the journey at each stage', await page.evaluate(() => document.querySelector('[data-xp="demo"] .xp-mail').textContent.includes('Before we speak on Thursday')));
  for (const a of ['freedom', 'vitality', 'alignment', 'coaching']) { await page.locator('[data-swap] [data-arch="' + a + '"]').click(); await page.waitForTimeout(200); seen.push(await page.evaluate(() => document.querySelector('[data-xp="demo"]').getAttribute('data-arch'))); }
  ok('brands swap without the wipe', seen.slice(5).join(' ') === 'freedom vitality alignment coaching');
  ok('page does not scroll sideways', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  console.log(log.join('\n')); console.log(log.filter((l) => l.startsWith('PASS')).length + ' of ' + log.length + ' pass'); console.log(errors.length ? errors.join('\n') : 'console clean');
  await browser.close();
})();
