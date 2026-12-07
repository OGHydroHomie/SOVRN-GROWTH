// Build-time drawings. Everything here is printed into the page as static SVG.
const scene = require('./js/00-scene.js');
const lamp = require('./js/04-shift.js');
const stairs = require('./js/08-build.js');

const r1 = (n) => Math.round(n * 10) / 10;

/* Closing composition: the same architecture seen from above. One sun, a ring of openings, a ring of pools. */
function crown() {
  const n = 18, c = 500;
  let s = `<svg class="crown" viewBox="0 0 1000 1000" role="img" aria-label="The same architecture seen from above: one sun at the centre, a ring of openings around it, and beyond them a ring of pools of light, each holding a person.">`;
  s += `<circle class="crown-wall" cx="${c}" cy="${c}" r="190"/>`;
  s += `<g class="crown-turn">`;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 360;
    s += `<g transform="rotate(${r1(a)} ${c} ${c})" class="petal" style="--i:${i}">`;
    s += `<line class="crown-ray" x1="${c}" y1="${c - 96}" x2="${c}" y2="${c - 300}"/>`;
    s += `<circle class="light" cx="${c}" cy="${c - 190}" r="15"/>`;
    s += `<ellipse class="light" cx="${c}" cy="${c - 372}" rx="27" ry="68"/>`;
    s += `<circle class="ink" cx="${c}" cy="${c - 372 + (i % 3 - 1) * 14}" r="6.5"/>`;
    s += `</g>`;
  }
  s += `</g>`;
  s += `<g class="crown-sun" transform="translate(${c} ${c})"><g class="sun-ring">`;
  for (let i = 0; i < 72; i++) { const a = (i / 72) * Math.PI * 2, r0 = 82, rb = i % 2 ? 89 : 96; s += `<line x1="${r1(Math.cos(a) * r0)}" y1="${r1(Math.sin(a) * r0)}" x2="${r1(Math.cos(a) * rb)}" y2="${r1(Math.sin(a) * rb)}"/>`; }
  s += `</g><circle class="light" r="70"/></g>`;
  s += `</svg>`;
  return s;
}

/* The mark of each illustrative brand, drawn in its own line. */
const GLYPH = {
  freedom: '<circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 2a10 10 0 0 1 0 20a5 5 0 0 1 0-10a5 5 0 0 0 0-10z" fill="currentColor"/>',
  vitality: '<path d="M1 21h4.2l2.2-8H3.2zM7.5 21h4.2l3.6-13h-4.2zM14 21h4.2l5-18H19z" fill="currentColor"/>',
  alignment: '<circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="54.8 8" stroke-dashoffset="-4" transform="rotate(-90 12 12)"/><circle cx="12" cy="12" r="5.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="29.2 6" stroke-dashoffset="-3" transform="rotate(40 12 12)"/><circle cx="12" cy="12" r="1.7" fill="currentColor"/>',
  coaching: '<circle cx="8.6" cy="12" r="6.9" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="15.4" cy="12" r="6.9" fill="none" stroke="currentColor" stroke-width="1.6"/>'
};
function glyph(name) { return `<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true">${GLYPH[name]}</svg>`; }

module.exports = {
  lamp: (key) => lamp.markup(key),
  stairs: () => stairs.markup(),
  crown, glyph,
  glyphs: () => `<script type="application/json" id="glyphs">${JSON.stringify(GLYPH)}</script>`,
  person: (arg) => { const [x, y, h] = arg.split(',').map(Number); return scene.person(x, y, h); }
};
