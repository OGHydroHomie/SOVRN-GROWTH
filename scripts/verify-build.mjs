import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import sharp from 'sharp';

// Home page: the dental implant landing page copied from site-root/.
const home = readFileSync(new URL('../dist/dental/index.html', import.meta.url), 'utf8');
const restorationHome = readFileSync(new URL('../dist/restoration/index.html', import.meta.url), 'utf8');
// Home page: SOVRN Growth, The Art of Multiplication (signature masterclass systems for coaching and education brands).
const coachesHome = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
assert.ok(coachesHome.includes('<span>Your expertise.</span><span>Multiplied.</span>'), 'verify-build: the Art of Multiplication home page is missing from dist/index.html');
for (const line of [
  'We turn your expertise into a signature masterclass designed to attract your ideal clients, grow your revenue and reclaim your time.',
  'Success should expand your life, not consume it.',
  'What your expertise should return.',
  'Not part of this engagement: rebranding, video production, paid media management and CRM migration.',
]) {
  assert.ok(coachesHome.includes(line), `verify-build: home is missing "${line}"`);
}
assert.ok(coachesHome.includes('href="/privacy/"') && coachesHome.includes('href="/terms/"'), 'verify-build: home must link the privacy policy and terms');
// Our engagement price and payment schedules stay on calls and in the agreement, never on the site.
for (const price of ['$6,000', '$18,000', '$10,000', '6,000', '18,000', '$6K', '$18K', '$10K', '6K/month', 'per month']) {
  assert.ok(!coachesHome.includes(price), `verify-build: home must not show ${price}`);
}
// No guarantee, revenue promise or paid-media promise in the current offer.
assert.ok(!/guarantee/i.test(coachesHome), 'verify-build: home must not mention a guarantee');
assert.ok(!/we run (your )?ads|ad management included|performance[- ]based/i.test(coachesHome), 'verify-build: paid media and performance-based pay are future scope, not promises');
assert.ok(!/placeholder/i.test(coachesHome), 'verify-build: placeholders appear only in previews, never on the home page');
// Every "Explore working together" button goes to the invitation or straight to the Calendly link.
{
  const calendly = 'https://calendly.com/elijah-sovrngrowth/30-minute-intro-call-1';
  assert.ok(coachesHome.includes(`href="${calendly}"`), 'verify-build: the invitation must use the Calendly link');
  const ctas = [...coachesHome.matchAll(/<a [^>]*href="([^"]+)"[^>]*>Explore working together<\/a>/g)].map((m) => m[1]);
  assert.ok(ctas.length >= 4, 'verify-build: the home page needs its four "Explore working together" buttons');
  for (const href of ctas) assert.ok(href === '#invitation' || href === calendly, `verify-build: "Explore working together" points to ${href}`);
  // Every in-page link lands on a section that exists.
  for (const [, id] of coachesHome.matchAll(/href="#([^"]+)"/g)) {
    assert.ok(coachesHome.includes(`id="${id}"`), `verify-build: home links to #${id}, which does not exist`);
  }
}
// Demo data stays labelled, the demo is hosted on the site (no Claude account needed) and the funnel separates booked and attended calls.
assert.ok(coachesHome.includes('Demo data for one enrollment in a fictional $12,000 program'), 'verify-build: the three numbers must stay labelled as demo data');
assert.ok((coachesHome.match(/<span class="pill">Demo<\/span>/g) || []).length === 4, 'verify-build: each demo tile must carry its Demo label');
assert.ok(coachesHome.includes('href="/demo/oriel/"') && !coachesHome.includes('claude.ai'), 'verify-build: Open the demo must point to the hosted demo, not a Claude link');
assert.ok(coachesHome.includes('<span>Booked a call</span>') && coachesHome.includes('<span>Attended the call</span>'), 'verify-build: the tracked journey must separate booked and attended calls');
assert.ok(coachesHome.includes('<p class="k">Contribution</p><p class="v">$9,252</p>'), 'verify-build: the third number is contribution after modeled delivery and fees ($9,252 on the demo enrollment)');
// The photograph, the demo tiles, the fonts and the link-preview image ship with the page.
for (const w of [768, 1152, 1536]) {
  for (const ext of ['avif', 'webp', 'jpg']) {
    assert.ok(existsSync(new URL(`../dist/img/sanctuary/sanctuary-${w}.${ext}`, import.meta.url)), `verify-build: dist/img/sanctuary/sanctuary-${w}.${ext} is missing`);
  }
}
for (const tile of ['registration', 'reminder', 'slide', 'application']) {
  assert.ok(existsSync(new URL(`../dist/img/demo/oriel-${tile}.webp`, import.meta.url)), `verify-build: the ${tile} demo tile is missing`);
}
for (const font of ['libre-caslon-display-latin-400-normal.woff2', 'schibsted-grotesk-latin-wght-normal.woff2']) {
  assert.ok(existsSync(new URL(`../dist/fonts/${font}`, import.meta.url)), `verify-build: dist/fonts/${font} is missing`);
}
assert.ok(coachesHome.includes('https://www.sovrngrowth.com/img/og-multiplied.png'), 'verify-build: home must use the Multiplied link-preview image');
{
  const og = await sharp(new URL('../dist/img/og-multiplied.png', import.meta.url).pathname).metadata();
  assert.ok(og.width === 1200 && og.height === 630, 'verify-build: the Multiplied link-preview image must be 1200x630');
}
// The hosted Oriel demo: kept out of search, simulated behaviour labelled, finance split into contribution and operating profit,
// no SOVRN Growth fee published, and every font it uses ships with it.
{
  const demo = readFileSync(new URL('../dist/demo/oriel/index.html', import.meta.url), 'utf8');
  assert.ok(demo.includes('<meta name="robots" content="noindex, nofollow">'), 'verify-build: the Oriel demo must be noindex');
  for (const label of ['Simulated email', 'Simulated booking', 'Simulated tracking', 'Nothing you enter is stored or sent.', "the calendar buttons don't create an event"]) {
    assert.ok(demo.includes(label), `verify-build: the Oriel demo must label "${label}"`);
  }
  for (const line of ["row('Contribution'", "row('Operating profit'", "row('Delivery, modeled'", "['Attended the call',18]", "['Booked a call',21]"]) {
    assert.ok(demo.includes(line), `verify-build: the Oriel demo finance is missing ${line}`);
  }
  assert.ok(!/6000|6,000|fonts\.googleapis|claude\.ai/.test(demo), 'verify-build: the public demo must not publish the engagement fee or load outside fonts');
  for (const [, font] of demo.matchAll(/url\(\/fonts\/([^)]+)\)/g)) {
    assert.ok(existsSync(new URL(`../dist/fonts/${font}`, import.meta.url)), `verify-build: the demo font ${font} is missing`);
  }
}
assert.ok(restorationHome.includes("Stop renting software that doesn't fit your shop."), 'verify-build: restoration home page missing');
assert.ok(restorationHome.includes('href="/privacy/"') && restorationHome.includes('href="/terms/"'), 'verify-build: restoration home must link the privacy policy and terms');
// Checkout asks buyers to accept the installation agreement, so the agreement page ships with the home page.
assert.ok(restorationHome.includes('href="/agreement/restoration/"'), 'verify-build: restoration home must link the installation agreement');
{
  const agreement = readFileSync(new URL('../dist/agreement/restoration/index.html', import.meta.url), 'utf8');
  assert.ok(agreement.includes('Installation Agreement') && agreement.includes('<meta name="robots" content="noindex">'), 'verify-build: the restoration installation agreement must ship and stay noindex');
  assert.ok(agreement.includes('Lux Eterna LLC'), 'verify-build: the restoration agreement must name Lux Eterna LLC');
}
assert.ok(
  home.includes('60 booked new patients in'),
  'verify-build: dental home page is missing from dist/index.html'
);
// The guarantee: one wording everywhere, matching the emails and the call script.
assert.ok(
  home.includes('we keep working for free until we do') && !home.includes('months four through six'),
  'verify-build: home page must state the free-until-60 guarantee, not the old months-four-through-six one'
);
assert.ok(!home.includes('fee stops'), 'verify-build: home page still has the old "fee stops" guarantee');
// The guarantee is 60 booked new patients of any type, the same words in the title, link preview, headline and guarantee.
assert.ok(
  home.includes('<title>SOVRN Growth: 60 booked new patients in 90 days</title>') &&
    home.includes('<meta property="og:title" content="60 booked new patients in 90 days, or we work free until you get there.">') &&
    home.includes('60 booked new patients on your calendar in 90 days.</h1>') &&
    home.includes("If we don't book you 60 new patients in your first 90 days, we keep working for free until we do."),
  'verify-build: home page must state the 60-new-patient guarantee in the title, link preview, headline and guarantee'
);
assert.ok(!/\b60 (booked )?implant consults/i.test(home), 'verify-build: home page still states the old 60-implant-consult guarantee');
// Implants-only practices get the same guarantee as everyone else: 60 booked new patients (the agreement's wording). No 30 anywhere.
const implantsOnly = 'Same guarantee: 60 booked new patients in your first 90 days.';
assert.ok(home.includes(implantsOnly), 'verify-build: home page must answer "We only do implants." with the same 60-new-patient guarantee');
assert.ok(!/\b30 booked implant consults/i.test(home), 'verify-build: the old 30-implant-consult guarantee is gone from the home page');
// The price answer never anchors the fee to a full-arch case (it reads as a ~$20K price).
assert.ok(!/less than one full-arch case|22,590/.test(home), 'verify-build: the price answer must not compare the fee to a full-arch case');
// The questions answer the objections owners don't say out loud: no-shows (reminders) and software (their own schedule).
assert.ok(home.includes('reminders before the visit'), 'verify-build: the no-show answer must promise reminders before the visit');
assert.ok(
  home.includes('Bookings land in the schedule you already use'),
  'verify-build: the software answer must say bookings land in the schedule the practice already uses'
);
// The sample Monday report is placeholder data, so it must always say so (pre-client: no fake proof).
assert.ok(
  home.includes('Names and numbers are placeholders.') && home.includes('<span class="rp-tag">Sample</span>'),
  'verify-build: the Monday report must stay labeled as a sample with placeholder names and numbers'
);
// The guarantee reads as confident free work; the legal "non-refundable" wording lives in the agreement, not on the page.
assert.ok(!home.includes('free work, not a refund'), 'verify-build: drop the defensive "free work, not a refund" line');
// The fit check lets office managers and other team members book; it never asks whether they own the practice.
assert.ok(
  !home.includes('Do you own the practice?') && !home.includes('only work with owners'),
  'verify-build: the fit check must not turn away non-owners'
);
// No empty placeholders on the live page.
assert.ok(!home.includes('Ad slot'), 'verify-build: home page still shows an empty "Ad slot" placeholder');
// No false scarcity: the CTA is about fit, not area availability.
assert.ok(!/area is open/i.test(home), 'verify-build: home page should not use "area is open" scarcity copy');
// One practice per area stays in the agreement only; the site doesn't mention it.
assert.ok(!/per area/i.test(home), 'verify-build: home page should not mention one practice per area');
// Prices are shared on the call, never on the site.
for (const price of ['$3,000', '$5,000', '$6,500', '$12,000', '$16,000', '$15,000', '$18,500', '$3K', '$5K', '$12K', '$16K']) {
  assert.ok(!home.includes(price), `verify-build: home page must not show the price ${price}`);
}
// The link-preview image ships with the page.
for (const img of ['og-home.png']) {
  assert.ok(existsSync(new URL(`../dist/img/${img}`, import.meta.url)), `verify-build: dist/img/${img} is missing`);
}
const homeOg = await sharp(new URL('../dist/img/og-home.png', import.meta.url).pathname).metadata();
assert.ok(homeOg.width === 1200 && homeOg.height === 630, 'verify-build: home link-preview image must be 1200x630');
assert.ok(
  readFileSync(new URL('../dist/demo/numbers/index.html', import.meta.url), 'utf8').includes(
    'or we keep working for free until you get there'
  ),
  'verify-build: calculator must state the free-until-you-get-there guarantee'
);
assert.ok(
  readFileSync(new URL('../dist/robots.txt', import.meta.url), 'utf8').includes('Disallow: /hvac/'),
  'verify-build: robots.txt should keep the HVAC archive out of search'
);
// Texting registration (A2P) reviewers check for a privacy policy with SMS terms.
assert.ok(home.includes('href="/privacy/"'), 'verify-build: home footer must link the privacy policy');
assert.ok(
  readFileSync(new URL('../dist/privacy/index.html', import.meta.url), 'utf8').includes('Reply STOP to opt out'),
  'verify-build: privacy policy must include the SMS consent terms'
);
assert.ok(
  readFileSync(new URL('../dist/terms/index.html', import.meta.url), 'utf8').includes('Terms of Service'),
  'verify-build: terms page is missing'
);
// The brand registered for texting is the LLC; its trade name must be tied to it on these pages.
for (const page of ['index.html', 'privacy/index.html', 'terms/index.html']) {
  assert.ok(
    readFileSync(new URL(`../dist/${page}`, import.meta.url), 'utf8').includes('Lux Eterna LLC'),
    `verify-build: ${page} must name Lux Eterna LLC`
  );
}
// Privacy discloses the Instagram assistant, sales-call transcripts and AI tools, with the no-training check and 30-day deletion.
{
  const privacy = readFileSync(new URL('../dist/privacy/index.html', import.meta.url), 'utf8');
  for (const line of ['<h2>Instagram messages</h2>', '<h2>Sales-call transcripts</h2>', '<h2>AI tools</h2>', 'keep that content out of model training', 'within 30 days after our work with that business ends', 'Reply STOP to opt out']) {
    assert.ok(privacy.includes(line), `verify-build: privacy is missing "${line}"`);
  }
}
// The legal pages serve every service line, so they describe SOVRN Growth generally and keep the health-data protections.
for (const page of ['privacy/index.html', 'terms/index.html']) {
  const text = readFileSync(new URL(`../dist/${page}`, import.meta.url), 'utf8');
  assert.ok(!/for dental practices\.|the dental practice you contacted|booked consult/.test(text), `verify-build: ${page} must describe SOVRN Growth's services generally, not as a dental-only service`);
  assert.ok(text.includes('business associate agreement'), `verify-build: ${page} must keep the business associate agreement protection`);
}
// Texting registration: the home page's opt-in chat widget is the registered consent form,
// so it must load, and the home page must not collect phone numbers any other way.
assert.ok(
  home.includes('data-widget-id="6ad53787d28aca7d19fffafb"'),
  'verify-build: home page must load the text opt-in chat widget'
);
assert.ok(!/type="tel"/.test(home), 'verify-build: home page must not have another phone field');
// Texting registration: the brand's address, phone and email must appear on these pages.
for (const page of ['index.html', 'privacy/index.html', 'terms/index.html']) {
  const text = readFileSync(new URL(`../dist/${page}`, import.meta.url), 'utf8');
  for (const detail of ['110 N Interstate 35, Suite 315-1083, Round Rock, TX 78681', '(512) 882-0814', 'elijah@sovrngrowth.com']) {
    assert.ok(text.includes(detail), `verify-build: ${page} must show ${detail}`);
  }
}
// Sales demo pages: present, and kept out of search.
for (const page of ['demo/book', 'demo/booked', 'demo/numbers']) {
  const demo = readFileSync(new URL(`../dist/${page}/index.html`, import.meta.url), 'utf8');
  assert.ok(demo.includes('<meta name="robots" content="noindex, nofollow">'), `verify-build: ${page} must be noindex`);
  assert.ok(demo.includes('This is a demo built by SOVRN Growth.'), `verify-build: ${page} must carry the demo label`);
}
// Primavera walkthrough: step 4 works the numbers out on the page and step 6 repeats them next to the prices,
// every detour page has a way back, and the booking page asks consent before texts.
{
  const read = (p) => readFileSync(new URL(`../dist/${p}/index.html`, import.meta.url), 'utf8');
  const walk = read('demo/primavera');
  assert.ok(walk.includes('id="w-value"') && walk.includes('id="s-break"'), 'verify-build: Primavera step 4 must work out the numbers on the page and step 6 must repeat them');
  for (const page of ['demo/numbers', 'demo/book', 'demo/booked', 'demo/primavera/5-things']) {
    assert.ok(read(page).includes('Back to the walkthrough'), `verify-build: ${page} must offer a way back to the walkthrough`);
  }
  assert.ok(read('demo/book').includes('Reply STOP to opt out'), 'verify-build: the booking page must ask consent before texts');
  // The Primavera proposal stays private, and the agreement it links to ships with it.
  assert.ok(read('proposal/primavera').includes('<meta name="robots" content="noindex, nofollow">'), 'verify-build: the Primavera proposal must be noindex');
  assert.ok(existsSync(new URL('../dist/proposal/primavera/SOVRN-Growth-Agreement-Primavera.pdf', import.meta.url)), 'verify-build: the Primavera agreement PDF is missing');
  assert.ok(read('proposal/primavera').includes("tel: '+15124003799'"), 'verify-build: the Primavera proposal must carry Sofia\'s demo line');
  // The reusable AI receptionist proposal shows prices, so it stays private like every /proposal/ page.
  const rec = read('proposal/ai-receptionist');
  assert.ok(rec.includes('<meta name="robots" content="noindex, nofollow">'), 'verify-build: the AI receptionist proposal must be noindex');
  assert.ok(
    rec.includes('Then $750 a month per office') && rec.includes('first three months') && rec.includes('first 14 days live'),
    'verify-build: the AI receptionist proposal must state the monthly price, the three included months and the 14-day money-back guarantee'
  );
  // Payback line: shown only when the link carries their value of one new patient (?value=), against year one
  // ($3,500 + nine months at $750 per office). No input box: the page states it, it doesn't argue it.
  assert.ok(
    rec.includes('id="payback" hidden') && rec.includes('var year = 3500 + 9 * 750 * count;') && !rec.includes('id="pay-out"'),
    'verify-build: the AI receptionist proposal must show the payback line only from the number on the link'
  );
  // The money-back guarantee is fix-first: we get to fix what they flag before any refund.
  assert.ok(rec.includes('after our fixes'), 'verify-build: the AI receptionist proposal guarantee must be fix-first');
  // The receptionist orb stays a circle when the practice name is long.
  assert.ok(rec.includes('.avatar { flex: none;'), 'verify-build: the receptionist avatar must not shrink into an oval');
  // Cold-email links carry no ?line=, so the page falls back to the live demo line the emails point to.
  assert.ok(rec.includes("var DEMO_LINE = '2108802308';"), 'verify-build: the AI receptionist proposal must fall back to the (210) 880-2308 demo line');
  // Same-day build: the timeline leads with it, and the page never states two different call lengths.
  assert.ok(rec.includes('<h2>Built the same day</h2>') && !rec.includes('about a week'), 'verify-build: the AI receptionist proposal timeline must lead with the same-day build');
  assert.ok(!/Fifteen minutes|Thirty-minute/.test(rec), 'verify-build: the AI receptionist proposal must not state two different call lengths');
  // Practice logos load by slug from this folder, so the ones we link to must ship.
  assert.ok(existsSync(new URL('../dist/proposal/ai-receptionist/logos/ctp.png', import.meta.url)), 'verify-build: the Central Texas Periodontics logo is missing');
  // The Implant Ad Pack page shows its price and takes payment, so it stays private too.
  const pack = read('proposal/ad-pack');
  assert.ok(pack.includes('<meta name="robots" content="noindex, nofollow">'), 'verify-build: the Ad Pack page must be noindex');
  assert.ok(pack.includes('$1,500') && pack.includes('five business days'), 'verify-build: the Ad Pack page must state the $1,500 price and five business days');
  assert.ok(pack.includes('https://buy.stripe.com/7sY14p8Mu9ZJd0OdI39ws0e'), 'verify-build: the Ad Pack page must link the Ad Pack payment page');
  for (let i = 1; i <= 5; i++) {
    assert.ok(existsSync(new URL(`../dist/img/samples/halden-carousel-${i}.webp`, import.meta.url)), `verify-build: sample carousel slide ${i} is missing`);
  }
}
// Home: the AI receptionist section, with its demo-line slot.
assert.ok(home.includes('Stop losing implant cases to voicemail.') && home.includes('data-demo-line="2108802308"'), 'verify-build: home page must show the AI receptionist section and its demo-line slot');
assert.ok(home.includes('Built for your practice in one afternoon'), 'verify-build: the home receptionist section must state the same-day build');

// HVAC archive: the original site, served under /hvac/.
const dist = new URL('../dist/hvac/index.html', import.meta.url);
const html = readFileSync(dist, 'utf8');
const description =
  'SOVRN responds to missed calls, web leads, open estimates, and past customers so paid HVAC opportunities keep moving toward a booking or human handoff.';

assert.ok(
  html.includes('Every lead gets a response. Before they disappear.'),
  'verify-build: prerendered hero copy is missing from dist/hvac/index.html'
);
assert.ok(
  html.includes('<title>SOVRN Growth — The Response Layer for Residential HVAC</title>'),
  'verify-build: archive title is missing'
);
assert.ok(html.includes(`name="description"\n      content="${description}"`));
assert.ok(html.includes('<meta name="robots" content="noindex" />'), 'verify-build: archive must be noindex');
assert.ok(html.includes('src="/hvac/assets/'), 'verify-build: archive scripts must load from /hvac/assets/');
assert.ok(
  html.includes('<meta property="og:image" content="https://www.sovrngrowth.com/hvac/og.png"')
);
assert.ok(
  html.includes('<meta name="twitter:image" content="https://www.sovrngrowth.com/hvac/og.png"')
);
assert.ok(html.includes('<meta name="twitter:card" content="summary_large_image"'));
assert.ok(html.includes('href="/hvac/privacy/"'), 'verify-build: archive footer links must point under /hvac/');

// Private preview pages for prospects (site-root/p/<slug>/) ship noindex and stay out of the sitemap.
{
  const { readdirSync } = await import('node:fs');
  const pDir = new URL('../dist/p/', import.meta.url);
  const sitemap = existsSync(new URL('../dist/sitemap.xml', import.meta.url)) ? readFileSync(new URL('../dist/sitemap.xml', import.meta.url), 'utf8') : '';
  if (existsSync(pDir)) {
    for (const slug of readdirSync(pDir)) {
      const page = readFileSync(new URL(`../dist/p/${slug}/index.html`, import.meta.url), 'utf8');
      assert.ok(page.includes('<meta name="robots" content="noindex, nofollow">'), `verify-build: /p/${slug}/ must be noindex`);
      assert.ok(!sitemap.includes(`/p/${slug}`), `verify-build: /p/${slug}/ must not be in the sitemap`);
    }
  }
}
const og = await sharp(new URL('../public/og.png', import.meta.url).pathname).metadata();
assert.equal(og.width, 1200, 'verify-build: OG image width must be 1200');
assert.equal(og.height, 630, 'verify-build: OG image height must be 630');

console.log('verify-build: home page, HVAC archive, metadata, and 1200x630 OG image passed');
