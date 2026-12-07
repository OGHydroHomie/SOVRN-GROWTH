// Assembles src/ into one page plus the files it loads.
//   node build.js                -> dist-local/       (for checks: fonts and images beside the page, relative addresses)
//   PRODUCTION=1 node build.js   -> dist-production/  (the tree the site serves: index.html, fonts/growth/, img/growth/)
//   PRODUCTION=1 OUT=../site-root node build.js   writes those same files into the site's root, beside its other pages
const fs = require('fs');
const path = require('path');
const scene = require('./src/js/00-scene.js');
const gen = require('./src/gen.js');

const read = (p) => fs.readFileSync(path.join(__dirname, p), 'utf8');
const list = (dir, ext) => fs.readdirSync(path.join(__dirname, dir)).filter((f) => f.endsWith(ext)).sort().map((f) => path.join(dir, f));

function words(text) {
  let i = 0;
  return text.split(' ').map((w) => {
    const em = /^\*.*\*$/.test(w);
    const inner = em ? '<em>' + w.slice(1, -1) + '</em>' : w;
    return '<span class="w" style="--i:' + (i++) + '"><span>' + inner + '</span></span>';
  }).join(' ');
}

const PROD = process.env.PRODUCTION === '1';
const FONTS = PROD ? '/fonts/growth/' : 'fonts/';
const IMG = PROD ? '/img/growth/' : '';

// Every booking button goes straight to the existing booking page. The last parameter names the button, so bookings can be read by where they began.
const BOOKING = 'https://calendly.com/elijah-sovrngrowth/30-minute-intro-call-1';
const book = (place) => BOOKING + '?utm_source=sovrngrowth.com&amp;utm_medium=website&amp;utm_content=' + place;

// Fonts ship with the page; no outside font service.
const css = read('src/fonts.local.css').replace(/url\("fonts\//g, 'url("' + FONTS) + list('src/css', '.css').map(read).join('\n');
const SITE = 'https://www.sovrngrowth.com/';
const TITLE = 'SOVRN Growth · Your expertise. Multiplied.';
const DESC = 'We build intelligent masterclass enrollment systems around your methodology, helping you attract, engage and convert more prospective students without demanding more of your time.';
const headLinks = [
  '<link rel="canonical" href="' + SITE + '">',
  '<meta name="theme-color" content="#F2EBDD">',
  '<meta property="og:type" content="website">',
  '<meta property="og:url" content="' + SITE + '">',
  '<meta property="og:site_name" content="SOVRN Growth">',
  '<meta property="og:title" content="Turn more of the audience you’ve already earned into paying clients.">',
  '<meta property="og:description" content="Intelligent masterclass enrollment systems for transformational founders. Your expertise. Multiplied.">',
  '<meta property="og:image" content="' + SITE + 'img/growth/og.jpg">',
  '<meta property="og:image:width" content="1200">',
  '<meta property="og:image:height" content="630">',
  '<meta name="twitter:card" content="summary_large_image">',
  '<meta name="twitter:image" content="' + SITE + 'img/growth/og.jpg">',
  `<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%23101010'/%3E%3Cpath d='M20 40c2 4 6 6 12 6 7 0 11-3 11-8 0-11-22-7-22-17 0-5 4-8 10-8 5 0 8 2 10 5' fill='none' stroke='%23F5F3EE' stroke-width='6' stroke-linecap='round'/%3E%3C/svg%3E">`,
  '<link rel="preload" href="' + FONTS + 'newsreader-roman.woff2" as="font" type="font/woff2" crossorigin>',
  '<link rel="preload" href="' + FONTS + 'schibsted-grotesk.woff2" as="font" type="font/woff2" crossorigin>'
].join('\n');
const js = list('src/js', '.js').map(read).join('\n');
let body = list('src/sections', '.html').map(read).join('\n');

body = body
  .replace('{{SCENE_D}}', scene.markup('d'))
  .replace('{{SCENE_M}}', scene.markup('m'))
  .replace(/\{\{WORDS:([^}]+)\}\}/g, (_, t) => words(t))
  .replace(/\{\{BOOK:([\w-]+)\}\}/g, (_, place) => book(place))
  .replace(/\{\{IMG:([\w.-]+)\}\}/g, (_, f) => IMG + f)
  .replace(/\{\{GEN:(\w+)(?::([^}]+))?\}\}/g, (_, name, arg) => {
    if (!gen[name]) throw new Error('No generator: ' + name);
    return gen[name](arg);
  });

const left = body.match(/\{\{[^}]+\}\}/);
if (left) throw new Error('Unfilled placeholder: ' + left[0]);

const html = read('src/index.html')
  .replace('<!--TITLE-->', TITLE).replace('<!--DESC-->', DESC).replace('<!--COACH-->', IMG + 'coach.jpg')
  .replace('<!--HEAD-->', () => headLinks).replace('/*CSS*/', () => css).replace('<!--BODY-->', () => body).replace('/*JS*/', () => js);

// OUT may name the site's own root (for example ../site-root). Only this page's files are written there; nothing else is touched.
const OUT = process.env.OUT || (PROD ? 'dist-production' : 'dist-local');
const at = (...p) => path.resolve(__dirname, OUT, ...p);
if (!process.env.OUT) fs.rmSync(at(), { recursive: true, force: true });
const fontDir = PROD ? at('fonts', 'growth') : at('fonts'), imgDir = PROD ? at('img', 'growth') : at();
fs.mkdirSync(fontDir, { recursive: true }); fs.mkdirSync(imgDir, { recursive: true });
fs.writeFileSync(at('index.html'), html);
for (const f of ['founder.jpg', 'coach.jpg', 'og.jpg']) fs.copyFileSync(path.join(__dirname, 'src/assets', f), path.join(imgDir, f));
const nm = 'node_modules/';
const fonts = [
  [nm + '@fontsource-variable/newsreader/files/newsreader-latin-opsz-normal.woff2', 'newsreader-roman.woff2'],
  [nm + '@fontsource-variable/newsreader/files/newsreader-latin-opsz-italic.woff2', 'newsreader-italic.woff2'],
  [nm + '@fontsource-variable/schibsted-grotesk/files/schibsted-grotesk-latin-wght-normal.woff2', 'schibsted-grotesk.woff2'],
  [nm + '@fontsource/barlow-condensed/files/barlow-condensed-latin-700-italic.woff2', 'barlow-condensed-700i.woff2'],
  [nm + '@fontsource/barlow-condensed/files/barlow-condensed-latin-800-italic.woff2', 'barlow-condensed-800i.woff2'],
  [nm + '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-400-normal.woff2', 'cormorant-400.woff2'],
  [nm + '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-normal.woff2', 'cormorant-500.woff2'],
  [nm + '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-400-italic.woff2', 'cormorant-400i.woff2'],
  [nm + '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-italic.woff2', 'cormorant-500i.woff2'],
  [nm + '@fontsource-variable/fraunces/files/fraunces-latin-opsz-normal.woff2', 'fraunces-roman.woff2'],
  [nm + '@fontsource-variable/fraunces/files/fraunces-latin-opsz-italic.woff2', 'fraunces-italic.woff2']
];
const FONT_SRC = fs.existsSync(path.join(__dirname, 'fonts')) ? null : nm;   // inside the site's repository the font files sit in ./fonts
for (const [from, to] of fonts) fs.copyFileSync(FONT_SRC ? path.join(__dirname, from) : path.join(__dirname, 'fonts', to), path.join(fontDir, to));
console.log('built', OUT, (html.length / 1024).toFixed(1) + ' KB', 'css', (css.length / 1024).toFixed(1), 'js', (js.length / 1024).toFixed(1));
