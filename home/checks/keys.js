const path = require('path');
const { chromium } = require('playwright-core');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const errors = [], log = [];
  const ok = (n, p, x) => log.push((p ? 'PASS ' : 'FAIL ') + n + (x ? '  ' + x : ''));
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  await page.goto((process.env.BASE || 'http://127.0.0.1:8123/'));
  await page.waitForTimeout(1200);
  // skip-style check: first Tab stops
  const stops = [];
  for (let i = 0; i < 9; i++) { await page.keyboard.press('Tab'); stops.push(await page.evaluate(() => { const a = document.activeElement; return (a.textContent || a.getAttribute('aria-label') || a.tagName).trim().replace(/\s+/g, ' ').slice(0, 28); })); }
  ok('tab order starts with brand, nav, hero actions', stops[0].startsWith('SOVRN') && stops.includes('Book a Private Conversation') && stops.includes('Experience It Yourself'), stops.join(' > '));
  await page.focus('[data-pick] [data-arch="coaching"]');
  await page.keyboard.press('ArrowDown'); await page.waitForTimeout(1100);
  await page.keyboard.press('ArrowDown'); await page.waitForTimeout(1100);
  ok('arrow keys move the brand choice', await page.evaluate(() => document.querySelector('[data-pick] [data-arch="vitality"]').getAttribute('aria-checked') === 'true' && document.querySelector('[data-xp="pv"]').getAttribute('data-arch') === 'vitality'));
  await page.focus('[data-xp-start]'); await page.keyboard.press('Enter'); await page.waitForTimeout(900);
  ok('Enter starts the practice and focus moves into it', await page.evaluate(() => document.querySelector('[data-xp="pv"]').getAttribute('data-screen') === 'play' && document.querySelector('[data-xp="pv"]').contains(document.activeElement)));
  await page.keyboard.press('Enter'); await page.waitForTimeout(300);   // first chip
  ok('a chip can be chosen from the keyboard and keeps focus', await page.evaluate(() => { const a = document.activeElement; return a.getAttribute('aria-pressed') === 'true' && a.getAttribute('data-set') === 'barrier'; }));
  await page.focus('[data-tab="0"]'); await page.keyboard.press('ArrowRight'); await page.waitForTimeout(2600);
  ok('arrow keys move between stage tabs', await page.evaluate(() => document.querySelector('[data-tab="1"]').getAttribute('aria-selected') === 'true'));
  await page.focus('[data-switch] [data-set="0"]'); await page.keyboard.press('Enter'); await page.waitForTimeout(1700);
  ok('the growth switch works from the keyboard', await page.evaluate(() => +getComputedStyle(document.querySelector('[data-lamp]')).getPropertyValue('--t') < 0.03 && document.activeElement.getAttribute('aria-pressed') === 'true'));
  await page.focus('[data-try="45"]'); await page.keyboard.press('Enter'); await page.waitForTimeout(900);
  ok('the 45% scenario can be chosen from the keyboard', await page.evaluate(() => document.querySelector('[data-c="conv2"]').value === '45' && document.querySelector('[data-try="45"]').getAttribute('aria-pressed') === 'true'));
  ok('booking buttons are links, reachable by keyboard', await page.evaluate(() => [...document.querySelectorAll('[data-book]')].every((a) => a.tagName === 'A' && a.href.startsWith('https://calendly.com/elijah-sovrngrowth/30-minute-intro-call-1') && a.tabIndex === 0)));
  await page.focus('[data-scenario]'); await page.keyboard.press('Enter'); await page.waitForTimeout(500);
  ok('the scenario sheet opens from the keyboard and takes focus', await page.evaluate(() => { const d = document.querySelector('[data-dialog]'); return d.open && d.contains(document.activeElement); }));
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  ok('Escape closes it', await page.evaluate(() => !document.querySelector('[data-dialog]').open));
  ok('every button and link has a name', await page.evaluate(() => [...document.querySelectorAll('button,a')].every((e) => (e.textContent.trim() || e.getAttribute('aria-label') || '').length > 0)));
  ok('every range input has a label', await page.evaluate(() => [...document.querySelectorAll('input[type=range]')].every((i) => i.labels && i.labels.length > 0)));
  ok('images have alternative text', await page.evaluate(() => [...document.querySelectorAll('img')].every((i) => i.alt.trim().length > 0)));
  console.log(log.join('\n')); console.log(errors.length ? errors.join('\n') : 'no page errors');
  await browser.close();
})();
