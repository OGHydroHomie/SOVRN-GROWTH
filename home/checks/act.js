// Operate the page the way a visitor would and check what it says: node shots/act.js [w] [h]
const path = require('path');
const { chromium } = require('playwright-core');
(async () => {
  const [w = '1440', h = '900'] = process.argv.slice(2);
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: +w, height: +h }, isMobile: +w < 700, hasTouch: +w < 700 });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
  const page = await ctx.newPage();
  const errors = [], log = [], booking = [];
  const ok = (name, pass, extra) => log.push((pass ? 'PASS ' : 'FAIL ') + name + (extra && !pass ? '  ' + extra : ''));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  // booking links leave the page; here they are caught so the page under test stays put
  await page.addInitScript(() => { window.__went = []; window.addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('a[href^="https://calendly.com"]'); if (a) { window.__went.push({ href: a.href, blocked: e.defaultPrevented }); e.preventDefault(); } }); });
  await page.goto((process.env.BASE || 'http://127.0.0.1:8123/'));
  await page.waitForTimeout(1200);
  const set = (sel, v) => page.evaluate(([s, val]) => { const i = document.querySelector(s); i.value = val; i.dispatchEvent(new Event('input', { bubbles: true })); }, [sel, v]);
  const txt = (sel) => page.evaluate((s) => { const e = document.querySelector(s); return e ? e.textContent.trim().replace(/\s+/g, ' ') : null; }, sel);
  const vis = (sel) => page.evaluate((s) => { const e = document.querySelector(s); return e ? e.innerText.trim().replace(/\s+/g, ' ') : null; }, sel);
  const toY = async (sel, off = 100) => { await page.evaluate(([s, o]) => { const r = document.querySelector(s).getBoundingClientRect(); window.scrollTo(0, scrollY + r.top - o); }, [sel, off]); await page.waitForTimeout(900); };
  const CAL = 'https://calendly.com/elijah-sovrngrowth/30-minute-intro-call-1';

  // ---- hero copy is word for word
  ok('hero eyebrow', (await txt('.hero-eyebrow')) === 'Intelligent acquisition for transformational founders');
  ok('hero headline', (await txt('.hero-title')) === 'Turn more of the audience you’ve already earned into paying clients.');
  ok('hero sub', (await txt('.hero-sub')) === 'We build intelligent masterclass enrollment systems around your methodology, helping you attract, engage and convert more prospective students without demanding more of your time.');
  ok('hero calls to action', (await txt('.hero-cta .btn')) === 'Book a Private Conversation' && (await txt('.hero-cta .olink')) === 'Experience It Yourself' && (await page.evaluate(() => document.querySelector('.hero-cta .olink').getAttribute('href'))) === '#preview');
  ok('brand signature', (await txt('.hero-own')) === 'Your expertise. Multiplied.');
  ok('the sun arrives quietly: no rays, pools or crowd at rest', await page.evaluate(() => { const s = document.querySelector(innerWidth >= 1100 ? '.scene-d' : '.scene-m'); return +getComputedStyle(s).getPropertyValue('--mult') === 0 && getComputedStyle(s.querySelector('.rays-sky')).opacity === '0' && getComputedStyle(s.querySelector('.sc-lit')).opacity === '0'; }));
  ok('headline and primary button are the largest things in the hero', await page.evaluate(() => { const t = parseFloat(getComputedStyle(document.querySelector('.hero-title')).fontSize), b = document.querySelector('.hero-cta .btn').getBoundingClientRect(), o = document.querySelector('.hero-cta .olink').getBoundingClientRect(); return t >= 36 && b.height >= 54 && b.width * b.height > o.width * o.height * 2.5; }));

  // ---- the flagship leads, and reads as a whole branded journey
  ok('the experience keeps the mechanism headline', (await txt('.room-copy h2')) === 'Your audience shouldn’t have to buy before they feel your method work.');
  ok('opening body', (await txt('.room-copy .body')) === 'Imagine a branded digital journey where prospective customers discover your methodology, experience its value and find the right next step — before ever speaking with your team.');
  ok('The Art of Coaching is the default and listed first', await page.evaluate(() => { const b = [...document.querySelectorAll('[data-pick] [data-arch]')]; return b[0].getAttribute('data-arch') === 'coaching' && b[0].getAttribute('aria-checked') === 'true' && b.length === 4 && document.querySelector('[data-xp="pv"]').getAttribute('data-arch') === 'coaching' && document.querySelector('[data-xp="demo"]').getAttribute('data-arch') === 'coaching'; }));
  await toY('[data-xp="pv"]', 90);
  const rail = () => page.evaluate(() => [...document.querySelectorAll('[data-xp="pv"] .xp-rail li')].map((l) => l.querySelector('span').textContent + (l.classList.contains('is-on') ? '*' : '')).join(' '));
  ok('journey rail names five parts', (await rail()) === 'The method* Practice Guidance Program Admissions', await rail());
  const land = await txt('[data-xp="pv"] .xp-land');
  ok('welcome introduces the institute, its founder and its method', land.includes('A coach training institute') && land.includes('Founder and lead teacher') && land.includes('The method') && land.includes('Listen fully') && await page.evaluate(() => { const i = document.querySelector('[data-xp="pv"] .xp-land .shot-founder img'); return i.complete && i.naturalWidth === 640 && /coach\.jpg$/.test(i.getAttribute('src')); }), land);
  ok('reveal hidden before use', await page.evaluate(() => getComputedStyle(document.querySelector('.room-after')).display === 'none'));
  await page.locator('[data-xp-start]').click(); await page.waitForTimeout(900);
  await toY('[data-xp="pv"]', 90);
  ok('no empty frames or slots anywhere in the experience', await page.evaluate(() => !document.querySelector('.shot figcaption,.xp-places,.xp-slot,.ph,.shot svg')));
  await page.locator('[data-xp="pv"] [data-set="reply"][data-val="why"]').click(); await page.waitForTimeout(600);
  ok('feedback follows the choice, in the institute’s voice', (await vis('[data-xp="pv"] .p-coaching .xp-res')) === 'Your guidance You asked why, and the client began defending the past. In our first module you practice turning “why” into “what”.', await vis('[data-xp="pv"] .p-coaching .xp-res'));
  ok('rail moves to feedback', (await rail()) === 'The method Practice Guidance* Program Admissions', await rail());
  ok('reveal shown after use', await page.evaluate(() => getComputedStyle(document.querySelector('.room-after')).display !== 'none'));
  ok('reveal copy', (await txt('.room-after p')) === 'Now imagine that experience built around your own methodology.' && (await txt('.room-after a')) === 'See the whole journey');
  ok('one discreet label, and no other disclaimers', (await txt('[data-xp="pv"] .xp-tag')) === 'Sample experience' && (await txt('[data-xp="demo"] .xp-tag')) === 'Sample experience' && await page.evaluate(() => !document.querySelector('.room .cap,.demo-cap') && !/scripted|fictional|illustrative|demonstration|placeholder/i.test(document.body.innerText)));

  // ---- continuity: the visitor's own answer is followed through all five stages
  const pinned = await page.evaluate(() => getComputedStyle(document.querySelector('.demo-pin')).position === 'sticky');
  const stage = async (i) => {
    if (pinned) await page.evaluate((n) => { const d = document.querySelector('[data-demo]'); window.scrollTo(0, d.getBoundingClientRect().top + scrollY + (d.offsetHeight - innerHeight) * (n + 0.5) / 5); }, i);
    else { await toY('[data-demo]', 10); await page.locator('[data-tab="' + i + '"]').click(); }
    await page.waitForTimeout(2900);
  };
  const AUD = ['They meet you and your method in their own time, with nothing to buy.', 'They feel your method working for themselves.', 'They are asked what they want, and choose what your team sees.', 'They are shown the one next step that fits what they told you.', 'They hear from you with something useful, never a chase.'];
  const BIZ = ['Understand where interested prospects come from.', 'Build trust before the sales conversation.', 'Protect your calendar for high-intent buyers.', 'More informed enrollment conversations.', 'Measure engagement, enrollment and collected revenue.'];
  const both = async (i) => (await txt('[data-aud-benefit]')) === AUD[i] && (await txt('[data-biz-benefit]')) === BIZ[i];
  await stage(0);
  ok('stage 1 names the human and the commercial benefit', await both(0));
  await stage(1);
  ok('stage 2 names both benefits', await both(1));
  ok('demo keeps the visitor’s own answer', (await txt('[data-xp="demo"] .p-coaching .xp-ins')).startsWith('You asked why'), await txt('[data-xp="demo"] .p-coaching .xp-ins'));
  ok('stage 2 business line withholds content', (await txt('[data-biz-fact]')).startsWith('They finished the practice. What they found stays theirs'));
  await stage(2);
  ok('stage 3 copy and both benefits', (await txt('.st.is-on h3')) === 'Meet the people who are ready for you.' && await both(2));
  await page.locator('[data-xp="demo"] [data-set="goal"][data-val="1"]').click();
  await page.locator('[data-xp="demo"] [data-set="ready"][data-val="exploring"]').click();
  await page.waitForTimeout(400);
  ok('business line follows readiness', (await txt('[data-biz-fact]')) === 'Still exploring. Your calendar stays clear.', await txt('[data-biz-fact]'));
  await page.locator('[data-biz-toggle]').click(); await page.waitForTimeout(200);
  let more = await txt('[data-biz-more]');
  ok('the brief shows only what was shared, and says so', more.startsWith('What your team sees, with the guest’s permission') && more.includes('Chose the “why” question.') && more.includes('Leading my team better') && more.includes('Just exploring'), more);
  await page.locator('[data-xp="demo"] .xp-share').click(); await page.waitForTimeout(400);
  more = await txt('[data-biz-more]');
  ok('unsharing hides answers from the business', (await txt('[data-biz-fact]')).startsWith('This guest kept their answers private') && !more.includes('Leading my team better') && !more.includes('permission') && more.includes('Kept private by the guest'), more);
  await page.locator('[data-xp="demo"] .xp-share').click(); await page.waitForTimeout(300);
  await stage(3);
  let next = await vis('[data-xp="demo"] .xp-next');
  ok('pathway follows the goal, with programme details', next.includes('Your program Coaching for Leaders Twelve weeks. Live online, in the evenings.') && next.includes('You chose “Leading my team better”, and you are still exploring.'), next);
  ok('exploring → the short guide, no call', next.includes('The Open Question') && (await txt('[data-biz-fact]')).includes('guide'), next);
  ok('stage 4 names both benefits', await both(3));
  await stage(2);
  await page.locator('[data-xp="demo"] [data-set="ready"][data-val="months"]').click(); await page.waitForTimeout(300);
  await stage(3);
  ok('months → the prospectus', (await vis('[data-xp="demo"] .co-adm')).startsWith('The prospectus Curriculum, dates and fees for the next intake.'), await vis('[data-xp="demo"] .co-adm'));
  await stage(2);
  await page.locator('[data-xp="demo"] [data-set="goal"][data-val="0"]').click();
  await page.locator('[data-xp="demo"] [data-set="ready"][data-val="now"]').click(); await page.waitForTimeout(300);
  await stage(3);
  next = await vis('[data-xp="demo"] .xp-next');
  ok('now → an admissions conversation', next.includes('Professional Coach Certification') && next.includes('Speak with admissions Twenty minutes on the path that fits you.'), next);
  await page.waitForTimeout(700);
  ok('booked, and the answers go with the guest', (await txt('[data-xp="demo"] .xp-ok')) === 'Booked for Thursday, 10:30. Your answers go with you.', await txt('[data-xp="demo"] .xp-ok'));
  more = await vis('[data-biz-more]');
  ok('the admissions brief opens by itself, with permissioned context', await page.evaluate(() => !document.querySelector('[data-biz-more]').hidden) && more.startsWith('What your team sees, with the guest’s permission') && more.includes('Program Professional Coach Certification') && more.includes('Call Thursday, 10:30') && more.includes('Timing Now'), more);
  await stage(4);
  const mail = await txt('[data-xp="demo"] .xp-mail');
  ok('follow-up continues from their own journey', mail.includes('Your guidance, and the question you chose') && mail.includes('Before we speak on Thursday'), mail);
  ok('stage 5 copy and both benefits', (await txt('.st.is-on h3')) === 'Stay connected without staying online.' && await both(4));
  ok('no invented proof in the demonstration', await page.evaluate(() => !/accredited by|ICF|testimonial|★|rated \d/i.test(document.querySelector('[data-demo]').innerText + document.querySelector('[data-room]').innerText)));

  // ---- the whole growth mechanism, in one line
  ok('seven steps of the masterclass enrollment journey', (await page.evaluate(() => [...document.querySelectorAll('.flow li b')].map((b) => b.textContent).join(' '))) === 'Attract Register Attend Qualify Re-engage Enroll Measure' && (await txt('.after-p')) === 'One enrollment asset carries the whole masterclass journey, and it is ready again for your next campaign.');

  // ---- a second example keeps its own identity and its own continuity
  await page.locator('[data-swap] [data-arch="vitality"]').click(); await page.waitForTimeout(1300);
  await stage(1); await page.waitForTimeout(600);
  ok('another brand swaps in with its own practice', (await page.evaluate(() => document.querySelector('[data-xp="demo"]').getAttribute('data-arch'))) === 'vitality' && (await page.evaluate(() => getComputedStyle(document.querySelector('[data-xp="demo"]')).getPropertyValue('--b-acc').trim())) === '#EB4320' && (await txt('[data-xp="demo"] .p-vitality .xp-step')).length > 10);
  await page.locator('[data-swap] [data-arch="coaching"]').click(); await page.waitForTimeout(1300);

  // ---- Previous / Next / tabs / Skip
  await stage(4);
  await page.locator('[data-prev]').click(); await page.waitForTimeout(1500);
  ok('Previous goes back one stage', (await txt('[data-tab][aria-selected="true"]')).includes('Enroll'));
  await page.locator('[data-tab="0"]').click(); await page.waitForTimeout(1600);
  ok('a tab jumps to its stage', (await txt('[data-tab][aria-selected="true"]')).includes('Invite') && await page.evaluate(() => document.querySelector('[data-prev]').disabled));
  await page.locator('[data-skip]').click(); await page.waitForTimeout(1800);
  ok('Skip lands on the booking line after the demonstration', await page.evaluate(() => { const r = document.querySelector('#after-demo').getBoundingClientRect(); return r.top > -40 && r.top < innerHeight * 0.6; }));

  // ---- booking is direct
  const links = await page.evaluate(() => [...document.querySelectorAll('[data-book]')].map((a) => a.tagName + ' ' + a.getAttribute('href') + ' ' + a.textContent.trim()));
  ok('six booking buttons, each a direct link to the existing event', links.length === 6 && links.every((l) => l.startsWith('A ' + CAL + '?utm_source=sovrngrowth.com&utm_medium=website&utm_content=') && l.endsWith('Book a Private Conversation')), links.join(' | '));
  await page.locator('#after-demo [data-book]').click(); await page.waitForTimeout(700);
  const went = await page.evaluate(() => window.__went);
  ok('pressing one goes to the booking page, with no sheet in between', went.length === 1 && !went[0].blocked && went[0].href.startsWith(CAL) && went[0].href.endsWith('utm_content=after-demo') && await page.evaluate(() => !document.querySelector('[data-dialog]').open), JSON.stringify(went));
  ok('no waitlist anywhere', await page.evaluate(() => !document.querySelector('[data-wait],[data-capacity],[data-full]') && !/waitlist/i.test(document.body.innerText)));

  // ---- the shift: plays once on arrival, then the switch is the visitor's
  const T = () => page.evaluate(() => +getComputedStyle(document.querySelector('[data-lamp]')).getPropertyValue('--t'));
  await toY('[data-switch]', 150);
  const first = await T();
  await page.waitForTimeout(4200);
  const played = await T();
  ok('the lamp becomes the sun once, on arrival', first < 0.3 && played > 0.97, first + ' → ' + played);
  await page.locator('[data-switch] [data-set="0"]').click(); await page.waitForTimeout(1700);
  const t0 = await T();
  ok('switch shows founder-dependent growth', t0 < 0.03 && await page.evaluate(() => document.querySelector('[data-switch] [data-set="0"]').getAttribute('aria-pressed') === 'true' && document.querySelector('[data-switch] [data-set="1"]').getAttribute('aria-pressed') === 'false'), String(t0));
  await page.evaluate(() => window.scrollBy(0, 1400)); await page.waitForTimeout(700);
  await toY('[data-switch]', 150); await page.waitForTimeout(1500);
  ok('it does not replay by itself', (await T()) < 0.03, String(await T()));
  await page.locator('[data-switch] [data-set="1"]').click(); await page.waitForTimeout(1700);
  ok('switch shows intelligent growth', (await T()) > 0.97);
  ok('the four comparisons are intact', await page.evaluate(() => [...document.querySelectorAll('.cmp-row')].map((r) => r.textContent.trim().replace(/\s+/g, ' ')).join(' / ') === 'You explain your method. Your audience experiences it. / Your team repeats the same conversations. Your team focuses on the right conversations. / Follow-up requires constant attention. Relevant follow-up continues automatically. / More growth demands more of you. Growth scales through an asset you own.'));

  // ---- calculator accuracy
  await toY('[data-calc]', 80);
  const calc = async () => page.evaluate(() => ({ rev: document.querySelector('[data-r="rev"]').textContent, hrs: document.querySelector('[data-r="hrs"]').textContent, cap: document.querySelector('[data-r="cap"]').textContent, lit: document.querySelectorAll('[data-hours] .is-back').length, more: document.querySelectorAll('[data-hours] .is-more').length, dots: document.querySelectorAll('[data-hours] i:not([hidden])').length }));
  await page.waitForTimeout(1500);
  let c = await calc();
  const vals = await page.evaluate(() => ['talks', 'conv', 'price', 'hours', 'conv2', 'hours2'].map((k) => document.querySelector('[data-c="' + k + '"]').value).join(','));
  ok('starting values 50, 25%, $8,000, 20 with a 35% and 10-hour scenario', vals === '50,25,8000,20,35,10', vals);
  ok('starting result $40,000 and about 43 hours', c.rev === '$40,000' && c.hrs === '43' && c.lit === 10 && c.dots === 20 && c.cap === '10 of your 20 weekly hours, returned to you.', JSON.stringify(c));
  ok('one line of guidance, a hypothetical label and no arithmetic toggle', (await txt('.econ-p')) === 'Explore your growth potential. Adjust the assumptions to reflect your business.' && (await txt('.result-flag')) === 'Hypothetical scenario' && await page.evaluate(() => !document.querySelector('.math,.calc-hint,[data-c="talks2"]')));
  await page.locator('[data-try="45"]').click(); await page.waitForTimeout(900);
  c = await calc();
  ok('45% scenario: 50 × (45% − 25%) × $8,000 = $80,000', c.rev === '$80,000' && c.hrs === '43', JSON.stringify(c));
  await page.locator('[data-try="35"]').click(); await page.waitForTimeout(900);
  ok('35% scenario returns to $40,000', (await calc()).rev === '$40,000');
  const cases = [
    { talks: 23, conv: 17, price: 4500, hours: 12, conv2: 31, hours2: 5 },
    { talks: 40, conv: 35, price: 12000, hours: 30, conv2: 20, hours2: 36 },   // worse on both
    { talks: 0, conv: 50, price: 5000, hours: 0, conv2: 60, hours2: 0 },
    { talks: 100, conv: 100, price: 30000, hours: 40, conv2: 100, hours2: 0 },
    { talks: 50, conv: 25, price: 8000, hours: 20, conv2: 45, hours2: 10 },
    { talks: 50, conv: 25, price: 8000, hours: 20, conv2: 10, hours2: 26 }     // negative on both
  ];
  for (const k of cases) {
    for (const key of ['talks', 'conv', 'price', 'hours', 'conv2', 'hours2']) await set('[data-c="' + key + '"]', k[key]);
    await page.waitForTimeout(800);
    c = await calc();
    const rev = Math.round(k.talks * (k.conv2 - k.conv) / 100 * k.price), month = Math.round((k.hours - k.hours2) * 52 / 12);
    const money = (n) => (n < 0 ? '−' : '') + '$' + Math.abs(n).toLocaleString('en-US');
    ok('calculator ' + JSON.stringify(k) + ' → ' + money(rev) + ' / ' + month, c.rev === money(rev) && c.hrs === (month < 0 ? '−' : '') + Math.abs(month) && c.lit === Math.max(0, k.hours - k.hours2) && c.more === Math.max(0, k.hours2 - k.hours), JSON.stringify(c) + ' expected ' + money(rev) + ' / ' + month);
  }
  ok('a worse scenario is shown as worse', c.rev === '−$60,000' && c.hrs === '−26' && c.cap === 'This scenario asks for 6 more hours of your week.', JSON.stringify(c));
  await set('[data-c="conv2"]', 35); await set('[data-c="hours2"]', 10); await page.waitForTimeout(800);
  await page.locator('[data-scenario]').click(); await page.waitForTimeout(500);
  const scn = await txt('[data-dlg-scn]');
  ok('the scenario is carried to booking', await page.evaluate(() => document.querySelector('[data-dialog]').open) && scn.includes('50 sales conversations a month, 25% enrolling at $8,000') && scn.includes('Difference: $40,000 a month and 43 founder hours a month. Hypothetical, from my own inputs.') && (await txt('[data-scenario]')) === 'Book with this scenario' && (await page.evaluate(() => document.querySelector('[data-dlg-go]').getAttribute('href'))) === CAL + '?utm_source=sovrngrowth.com&utm_medium=website&utm_content=scenario' && (await txt('[data-dlg-go]')) === 'Continue to booking', scn);
  await page.locator('[data-close]').click();

  // ---- the staircase: each chapter adds a part, and the parts close into one
  const beat = async (i) => { await page.evaluate((n) => { const t = document.querySelector('[data-build-track]'); window.scrollTo(0, t.getBoundingClientRect().top + scrollY + (t.offsetHeight - innerHeight) * n / 4); }, i); await page.waitForTimeout(1300); };
  const sys = () => page.evaluate(() => [...document.querySelectorAll('[data-sys] button')].map((l) => l.classList.contains('is-on') ? 1 : 0).join('') + (document.querySelector('[data-sys]').classList.contains('is-one') ? ' one' : '') + ' ' + ['n1', 'step', 'n3'].map((id) => +document.querySelector('#st-' + id).getAttribute('opacity') > 0.9 ? 1 : 0).join(''));
  const seen = []; for (const i of [0, 1, 2, 3, 4]) { await beat(i); seen.push(await sys()); }
  ok('parts are built in order and joined at the end', seen.join(' | ') === '000 000 | 100 100 | 110 110 | 111 111 | 111 one 111', seen.join(' | '));
  await beat(0);
  await page.locator('[data-sys] [data-go="2"]').click(); await page.waitForTimeout(1900);
  ok('each part is a control that opens its chapter, and sits directly above it', await page.evaluate(() => { const on = document.querySelector('.beat.is-on'), s = document.querySelector('[data-sys]').getBoundingClientRect(), b = on.getBoundingClientRect(); return on.getAttribute('data-beat') === '2' && document.querySelector('[data-sys] [data-go="2"]').getAttribute('aria-pressed') === 'true' && b.top - s.bottom >= 0 && b.top - s.bottom < 90 && !document.querySelector('.beat-dots'); }), await page.evaluate(() => { const on = document.querySelector('.beat.is-on'); return on.getAttribute('data-beat') + ' gap ' + (on.getBoundingClientRect().top - document.querySelector('[data-sys]').getBoundingClientRect().bottom); }));
  ok('three chapters and the parts they add', (await page.evaluate(() => [...document.querySelectorAll('.beat-n')].map((n) => n.textContent.trim()).join(' / '))) === 'IDiscover the opportunity / IIBring your method to life / IIIMake growth more intelligent' && (await vis('[data-sys]')) === 'I Opportunity II Experience III Intelligence');

  // ---- scope, founder, closing
  await toY('.scope', 200);
  ok('scope closed by default', await page.evaluate(() => !document.querySelector('.scope-d').open));
  await page.locator('.scope-d summary').click(); await page.waitForTimeout(200);
  ok('scope lists the five parts of the system', await page.evaluate(() => document.querySelectorAll('.scope-list li').length === 5 && !/30-day|14 days/.test(document.querySelector('.scope-in').innerText)));
  const founder = await page.evaluate(() => [...document.querySelectorAll('.founder-copy h2, .founder-copy .founder-lead, .founder-copy .prose p, .founder-copy .sig')].map((p) => p.innerText.trim().replace(/\s*\n\s*/g, ' / ')));
  const FOUNDER = ['I spent my career in rooms where a single conversation was worth millions.', 'Now I engineer the experiences that make those conversations possible.',
    'From closing six- and seven-figure deals to collaborating with teams at Bain & Company, Google and AWS, my career took me inside ambitious businesses across healthcare, technology and private equity.',
    'I advised founders, helped develop custom technology and infrastructure, and brought solutions to life through the AWS partner ecosystem.',
    'But the most valuable thing I learned wasn’t how to sell technology. / It was how to understand people.',
    'Every founder has a vision. What fascinated me was discovering what stood between that vision and reality — and building the right solution to close that distance.',
    'I founded SOVRN Growth to bring that understanding together with technology. To help people whose life’s work transforms others multiply their impact without sacrificing the freedom they built their businesses to create.',
    'When you book a conversation, you speak directly with me.', 'Elijah Pitts / Founder, SOVRN Growth'];
  ok('the section is About SOVRN Growth', (await txt('#about .eyebrow')) === 'About SOVRN Growth' && await page.evaluate(() => document.querySelector('.nav-links a[href="#about"]').textContent === 'About' && !document.querySelector('#founder')));
  ok('founder copy is the approved text, word for word', JSON.stringify(founder) === JSON.stringify(FOUNDER), JSON.stringify(founder));
  ok('credentials note removed; creed kept', await page.evaluate(() => !document.querySelector('.founder-note') && !/not SOVRN Growth client results/.test(document.body.innerText) && document.querySelector('[data-creed] p').textContent.trim().replace(/\s+/g, ' ') === 'AI should empower human connection, not replace it.'));
  await toY('.portrait', 120);
  ok('the supplied photograph is in place', await page.evaluate(() => { const i = document.querySelector('.portrait img'); return /founder\.jpg$/.test(i.getAttribute('src')) && i.alt === 'Elijah Pitts, founder of SOVRN Growth' && i.complete && i.naturalWidth === 928; }));
  ok('closing invitation', (await txt('.invite-h')) === 'Your expertise. Multiplied.' && (await txt('.invite-micro')) === '30 minutes. Directly with Elijah. Nothing to prepare.' && (await page.evaluate(() => document.querySelector('.invite-cta').children.length)) === 1);
  ok('every in-page link has somewhere to land', await page.evaluate(() => [...document.querySelectorAll('a[href^="#"]')].every((a) => a.getAttribute('href') === '#' || document.getElementById(a.getAttribute('href').slice(1)))));
  ok('fonts ship with the page', await page.evaluate(() => !/fonts\.googleapis|fonts\.gstatic/.test(document.documentElement.outerHTML) && ['Newsreader', 'Schibsted Grotesk'].every((f) => [...document.fonts].some((x) => x.family.replace(/"/g, '') === f && x.status === 'loaded'))));
  ok('no guarantee is published', await page.evaluate(() => !/guarantee/i.test(document.body.innerText)));
  ok('no price or payment terms on the page', await page.evaluate(() => !/\$12,000|\$6,000|12k|upfront|up front/i.test(document.body.innerText)));
  ok('no employer name on the page', await page.evaluate(() => !/nclouds|inclouds/i.test(document.body.innerHTML)));
  ok('page does not scroll sideways', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

  console.log(log.join('\n'));
  console.log(log.filter((l) => l.startsWith('PASS')).length + ' of ' + log.length + ' pass');
  console.log(errors.length ? errors.join('\n') : 'console clean');
  await browser.close();
})();
