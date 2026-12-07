/* ------------------------------------------------------------------
   What we build. One drawing, five beats: a staircase with a missing
   step (the journey as it is), a beam that finds the gap (discover),
   the founder's knowledge becoming the missing step (bring the method
   to life), then the whole stair lit and climbing on its own while the
   founder flies a kite (make growth more intelligent).
   Geometry is shared with the build, which prints the finished drawing.
   ------------------------------------------------------------------ */
(function (root) {
  'use strict';
  var G = { ground: 620, x0: 300, W: 92, H: 62, n: 6, gap: 3, sun: { x: 912, y: 116, low: 302, r: 46 }, src: { x: 470, y: 34 }, isle: { x: 170, y: 252 }, kite: { x: 300, y: 104 } };
  function r1(n) { return Math.round(n * 10) / 10; }
  function topY(i) { return G.ground - G.H * (i + 1); }
  function leftX(i) { return G.x0 + G.W * i; }
  function midX(i) { return leftX(i) + G.W / 2; }
  var NOTCH = { x: leftX(G.gap), y: topY(G.gap), cx: midX(G.gap), cy: topY(G.gap) + G.H / 2 };
  /* Where a climber stands: along the ground, up each step, then across the terrace. */
  var WAY = [[36, 620], [150, 620], [258, 620]];
  for (var w = 0; w < G.n; w++) WAY.push([midX(w), topY(w)]);
  WAY.push([912, topY(5)], [988, topY(5)]);
  function at(u) { // u from 0 to 1 along the way; people stand, then step
    var f = u * (WAY.length - 1), i = Math.min(WAY.length - 2, Math.floor(f)), t = f - i;
    t = t < 0.55 ? 0 : (t - 0.55) / 0.45; t = t * t * (3 - 2 * t);
    var a = WAY[i], b = WAY[i + 1], lift = a[1] !== b[1] ? Math.sin(t * Math.PI) * 14 : 0;
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - lift];
  }
  var N = 9, BASE = G.ground + 34, BASE_X0 = 40, BASE_X1 = 1100;

  function markup() {
    var SC = root.SOVRN_SCENE || require('./00-scene.js'), s = '', i;
    var mass = 'M' + G.x0 + ' ' + G.ground;
    for (i = 0; i < G.n; i++) { if (i !== G.gap) mass += 'V' + topY(i); mass += 'H' + leftX(i + 1); }
    mass += 'H3200V720H0V' + G.ground + 'Z';
    s += '<svg class="stairs" viewBox="0 0 1000 720" role="img" aria-label="A staircase climbing toward the sun. One step was missing; it has been replaced by a white step, and people now climb the whole stair on their own while a figure on a floating island flies a kite.">';
    s += '<g id="st-beam" opacity="0"><polygon class="st-cone" points="470,34 560,440 690,380"/><circle class="st-lamp" cx="' + G.src.x + '" cy="' + G.src.y + '" r="9"/></g>';
    s += '<g id="st-sun" transform="translate(' + G.sun.x + ' ' + G.sun.y + ')"><g id="st-ring" class="sun-ring">';
    for (i = 0; i < 48; i++) { var a = i / 48 * Math.PI * 2, r0 = G.sun.r + 8, rb = G.sun.r + (i % 2 ? 13 : 19); s += '<line x1="' + r1(Math.cos(a) * r0) + '" y1="' + r1(Math.sin(a) * r0) + '" x2="' + r1(Math.cos(a) * rb) + '" y2="' + r1(Math.sin(a) * rb) + '"/>'; }
    s += '</g><circle class="sun-disc" r="' + G.sun.r + '"/></g>';
    // people who never arrived: outlines on the steps beyond the gap
    s += '<g id="st-ghosts" class="st-ghost" opacity="0">' + SC.person(midX(4), topY(4), 56) + SC.person(midX(5), topY(5), 56) + SC.person(900, topY(5), 56) + '</g>';
    s += '<path class="ink" d="' + mass + '"/>';
    s += '<rect id="st-light" class="st-light" x="' + NOTCH.x + '" y="' + NOTCH.y + '" width="' + G.W + '" height="' + G.H + '" opacity="0"/>';
    s += '<rect id="st-need" class="st-need" x="' + (NOTCH.x + 1) + '" y="' + (NOTCH.y + 1) + '" width="' + (G.W - 2) + '" height="' + (G.H - 2) + '" opacity="0"/>';
    s += '<g id="st-step"><rect class="st-new" x="' + NOTCH.x + '" y="' + NOTCH.y + '" width="' + G.W + '" height="' + G.H + '"/><text class="st-num st-num-k" x="' + NOTCH.cx + '" y="' + (NOTCH.cy + 12) + '" text-anchor="middle">II</text></g>';
    // the foundation: the journey measured from end to end, with the opening it found. Everything else is built on it.
    s += '<g id="st-base"><path id="st-base-l" class="st-rail" d="M' + BASE_X0 + ' ' + BASE + 'H' + BASE_X1 + '" pathLength="1" stroke-dasharray="1" stroke-dashoffset="0"/><path id="st-base-r" class="st-rail" d="M' + BASE_X1 + ' ' + BASE + 'H3200"/>';
    for (i = 0; i <= G.n; i++) s += '<path class="st-rail" data-tick="' + leftX(i) + '" d="M' + leftX(i) + ' ' + BASE + 'v9"/>';
    s += '<circle id="st-found" class="st-found" cx="' + NOTCH.cx + '" cy="' + BASE + '" r="6"/><text id="st-n1" class="st-num" x="' + (BASE_X0 + 4) + '" y="' + (BASE + 46) + '">I</text></g>';
    // a line of light through the whole stair, once everything is connected
    var rail = 'M312 ' + BASE;
    for (i = 0; i < G.n; i++) rail += 'V' + (topY(i) + 12) + 'H' + (leftX(i + 1) + 12);
    rail += 'H3200';
    s += '<path id="st-rail" class="st-rail" d="' + rail + '" pathLength="1" stroke-dasharray="1" stroke-dashoffset="0"/>';
    s += '<g id="st-nodes" class="st-node">' + [0, 2, 4].map(function (k) { return '<circle cx="' + (leftX(k) + 12) + '" cy="' + (topY(k) + 12) + '" r="5"/>'; }).join('') + '<circle cx="880" cy="' + (topY(5) + 12) + '" r="5"/></g>';
    s += '<text id="st-n3" class="st-num" x="900" y="' + (topY(5) + 62) + '">III</text>';
    // the founder's knowledge, waiting on the ground: pages and frameworks
    s += '<g id="st-ip" class="st-ip" opacity="0"><g data-ip><rect x="52" y="604" width="84" height="11"/></g><g data-ip><rect x="58" y="590" width="84" height="11" transform="rotate(-3 100 596)"/></g><g data-ip><rect x="50" y="576" width="84" height="11" transform="rotate(2 92 582)"/></g><g data-ip><path d="M150 615l25-50 25 50z"/></g><g data-ip><circle cx="108" cy="552" r="14"/></g></g>';
    // the journey as it is: people gather below the gap; the founder stands at it with the only lamp
    s += '<g id="st-queue" class="ink" opacity="0">' + [[232, 620], [276, 620], [midX(0), topY(0)], [midX(1), topY(1)], [498, topY(2)], [530, topY(2)], [560, topY(2)]].map(function (p) { return SC.person(p[0], p[1], 56); }).join('') + '</g>';
    s += '<g id="st-held" opacity="0"><g class="ink">' + SC.person(630, topY(2), 60) + '</g><circle class="st-lamp" cx="646" cy="' + (topY(2) - 38) + '" r="6"/></g>';
    s += '<g id="st-walk" class="ink">';
    for (i = 0; i < N; i++) { var p = at((i + 0.5) / N); s += '<g data-w transform="translate(' + r1(p[0]) + ' ' + r1(p[1]) + ')">' + SC.person(0, 0, 56) + '</g>'; }
    s += '</g>';
    // the founder, free
    s += '<g id="st-isle"><path class="ink" d="M58 ' + G.isle.y + 'H282A112 36 0 0 1 58 ' + G.isle.y + 'Z"/><g class="ink">' + SC.person(150, G.isle.y, 58) + '</g><g id="st-kite"><path class="st-string" d="M161 217Q226 206 ' + G.kite.x + ' ' + (G.kite.y + 20) + '"/><path class="st-sail" d="M' + G.kite.x + ' ' + (G.kite.y - 18) + 'l13 18-13 22-13-22z"/><path class="st-string" d="M' + G.kite.x + ' ' + (G.kite.y + 22) + 'q8 10 0 18t0 16"/></g></g>';
    s += '</svg>';
    return s;
  }

  if (typeof module !== 'undefined' && module.exports) { module.exports = { markup: markup }; return; }

  /* ---------- on the page ---------- */
  var S = root.S, box = S.$('[data-build]');
  if (!box) return;
  var track = S.$('[data-build-track]', box), svg = S.$('.stairs', box), beats = S.$$('.beat', box), dots = S.$$('[data-go]', box), fitEl = S.$('[data-fit]', box);
  var q = function (id) { return svg.querySelector('#st-' + id); };
  var el = { beam: q('beam'), cone: svg.querySelector('.st-cone'), sun: q('sun'), ring: q('ring'), ghosts: q('ghosts'), light: q('light'), need: q('need'), step: q('step'), rail: q('rail'), nodes: q('nodes'), ip: q('ip'), queue: q('queue'), held: q('held'), walk: q('walk'), isle: q('isle'), kite: q('kite') };
  var ticks = S.$$('[data-tick]', svg), sys = S.$('[data-sys]', box), parts = sys ? S.$$('button', sys) : [];
  el.baseL = q('base-l'); el.baseR = q('base-r'); el.found = q('found'); el.n1 = q('n1'); el.n3 = q('n3');
  var ips = S.$$('[data-ip]', svg), walkers = S.$$('[data-w]', svg), IPHOME = [[94, 610], [100, 596], [92, 582], [175, 598], [108, 552]];
  var p = 4, beat = -1, onScreen = false, raf = 0, clock = 0, last = 0;

  function show(n, v) { n.setAttribute('opacity', v.toFixed(3)); }
  function apply() {
    var m = S.map, i;
    // I. a beam swings along the journey and settles on the gap
    var a = S.inOut(m(p, 0.3, 0.95)), tx = S.lerp(170, NOTCH.cx, a), ty = S.lerp(626, NOTCH.cy, a);
    var dx = tx - G.src.x, dy = ty - G.src.y, len = Math.sqrt(dx * dx + dy * dy), nx = -dy / len * 62, ny = dx / len * 62, ex = G.src.x + dx * 1.16, ey = G.src.y + dy * 1.16;
    el.cone.setAttribute('points', G.src.x + ',' + G.src.y + ' ' + r1(ex + nx) + ',' + r1(ey + ny) + ' ' + r1(ex - nx) + ',' + r1(ey - ny));
    show(el.beam, m(p, 0.18, 0.45) * (1 - m(p, 2.45, 2.95)));
    // ...and leaves the journey measured: the foundation everything else is built on
    var reach = m(p, 0.3, 0.96), rx = S.lerp(BASE_X0, BASE_X1, reach);
    el.baseL.setAttribute('stroke-dashoffset', (1 - reach).toFixed(3));
    show(el.baseR, m(p, 0.9, 0.98));
    for (i = 0; i < ticks.length; i++) show(ticks[i], m(rx, +ticks[i].getAttribute('data-tick') - 6, +ticks[i].getAttribute('data-tick') + 14));
    show(el.found, m(p, 0.82, 0.96));
    show(el.n1, m(p, 0.78, 0.96));
    show(el.light, m(p, 0.82, 0.98) * (1 - m(p, 1.78, 1.96)));
    show(el.need, m(p, 0.86, 0.98) * (1 - m(p, 1.78, 1.94)));
    show(el.ghosts, (0.3 + 0.7 * m(p, 0.85, 1.1)) * (1 - m(p, 2.4, 2.75)));
    // II. knowledge lifts off the ground and becomes the missing step
    var g = S.inOut(m(p, 1.2, 1.9));
    show(el.ip, 1 - m(p, 1.8, 1.94));
    for (i = 0; i < ips.length; i++) {
      var gi = S.clamp(g * 1.25 - i * 0.06, 0, 1), hx = IPHOME[i][0], hy = IPHOME[i][1];
      var x = (NOTCH.cx - hx) * gi, y = (NOTCH.cy - hy) * gi - Math.sin(gi * Math.PI) * (120 + i * 16);
      ips[i].setAttribute('transform', 'translate(' + r1(x) + ' ' + r1(y) + ') rotate(' + r1(gi * (i % 2 ? -50 : 40)) + ' ' + hx + ' ' + hy + ')');
    }
    show(el.step, m(p, 1.78, 1.96));
    show(el.held, 1 - m(p, 1.6, 1.8));   // the method takes the founder's place at the gap
    el.step.setAttribute('transform', 'translate(0 ' + r1((1 - S.out(m(p, 1.74, 1.98))) * -30) + ')');
    // III. the stair is connected, people climb on their own, the sun comes up, the founder is elsewhere
    el.rail.setAttribute('stroke-dashoffset', (1 - m(p, 2.4, 2.96)).toFixed(3));
    show(el.nodes, m(p, 2.8, 2.98));
    show(el.n3, m(p, 2.82, 2.97));
    // each chapter adds one part; at the end the three close into a single system
    if (sys) {
      parts[0].classList.toggle('is-on', p > 0.9); parts[1].classList.toggle('is-on', p > 1.94); parts[2].classList.toggle('is-on', p > 2.94);
      sys.classList.toggle('is-one', p > 3.5); svg.classList.toggle('is-one', p > 3.5);
    }
    show(el.queue, 1 - m(p, 2.4, 2.75));

    show(el.walk, m(p, 2.55, 2.95));
    el.sun.setAttribute('transform', 'translate(' + G.sun.x + ' ' + r1(S.lerp(G.sun.low, G.sun.y, S.inOut(m(p, 2.45, 3)))) + ')');
    el.ring.style.opacity = m(p, 2.9, 3.2).toFixed(3);
    show(el.isle, m(p, 2.75, 3.15));
    el.isle.setAttribute('transform', 'translate(0 ' + r1((1 - S.out(m(p, 2.75, 3.3))) * 26) + ')');
  }
  function live(now) { // people keep climbing and the kite keeps flying while the finished stair is on screen
    raf = 0;
    if (!onScreen || p < 2.5) { last = 0; return; }
    if (last) clock += Math.min(64, now - last); last = now;
    for (var i = 0; i < walkers.length; i++) {
      var pos = at(((i + 0.5) / N + clock / 26000) % 1);
      walkers[i].setAttribute('transform', 'translate(' + r1(pos[0]) + ' ' + r1(pos[1]) + ')');
    }
    el.kite.setAttribute('transform', 'rotate(' + r1(Math.sin(clock / 1700) * 3.2) + ' 161 217)');
    raf = requestAnimationFrame(live);
  }
  function setBeat(b) {
    if (b === beat) return; beat = b;
    beats.forEach(function (n, i) { n.classList.toggle('is-on', i === b); if ('inert' in n) n.inert = i !== b; });
    dots.forEach(function (d) { d.setAttribute('aria-pressed', String(+d.getAttribute('data-go') === b)); });
  }

  var pinned = S.motion;
  function fit() { if (pinned) S.fit(fitEl, 6); }
  if (!pinned) {   // without motion every beat is simply on the page, under the finished drawing, and each part leads to its chapter
    beats.forEach(function (n) { n.classList.add('is-on'); });
    dots.forEach(function (d) { d.addEventListener('click', function () { var to = beats[+d.getAttribute('data-go')]; S.goTo(to.getBoundingClientRect().top + window.scrollY - 96); }); });
    return;
  }

  S.scene(track, function (t) {
    onScreen = t.enter > 0.02 && t.enter < 0.98;
    p = t.pin * 4;
    apply(); setBeat(Math.round(p));
    if (onScreen && p >= 2.5 && !raf) raf = requestAnimationFrame(live);
  });
  dots.forEach(function (d) {
    d.addEventListener('click', function () { S.goTo(track.getBoundingClientRect().top + window.scrollY + (track.offsetHeight - window.innerHeight) * +d.getAttribute('data-go') / 4); });
  });
  window.addEventListener('resize', fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  p = 0; apply(); setBeat(0); fit();
})(typeof window !== 'undefined' ? window : globalThis);
