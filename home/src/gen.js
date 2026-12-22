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

module.exports = {
  lamp: (key) => lamp.markup(key),
  stairs: () => stairs.markup(),
  crown,
  person: (arg) => { const [x, y, h] = arg.split(',').map(Number); return scene.person(x, y, h); }
};
