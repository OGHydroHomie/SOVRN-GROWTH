/* ------------------------------------------------------------------
   ii. The shift. One lamp carried from room to room becomes one sun
   that lights every room. Geometry is shared with the build, which
   prints the finished (new way) drawing into the page.
   ------------------------------------------------------------------ */
(function (root) {
  'use strict';
  var L = {
    d: { id: 'ld', vb: [0, 0, 1200, 470], wall: [40, 180, 1120, 230], cx: [150, 300, 450, 600, 750, 900, 1050], hw: 46, sun: { x: 600, y: 78, r: 38 }, k: 3 },
    m: { id: 'lm', vb: [0, 0, 760, 470], wall: [20, 180, 720, 230], cx: [100, 240, 380, 520, 660], hw: 44, sun: { x: 380, y: 78, r: 38 }, k: 2 }
  };
  var FLOOR = 410, APEX = 280;
  function r1(n) { return Math.round(n * 10) / 10; }
  function room(cx, hw) { return 'M' + (cx - hw) + ' ' + FLOOR + 'V' + (APEX + hw) + 'A' + hw + ' ' + hw + ' 0 0 1 ' + (cx + hw) + ' ' + (APEX + hw) + 'V' + FLOOR + 'Z'; }
  function rayAt(g, i) { // from the rim of the sun, through the top of the wall, to the crown of the room
    var s = g.sun, dx = g.cx[i] - s.x, dy = APEX - s.y, len = Math.sqrt(dx * dx + dy * dy), t = (g.wall[1] - s.y) / dy;
    return { a: [s.x + dx / len * (s.r + 24), s.y + dy / len * (s.r + 24)], b: [s.x + dx * t, g.wall[1]], c: [g.cx[i], APEX] };
  }

  function markup(key) {
    var SC = root.SOVRN_SCENE || require('./00-scene.js'), g = L[key], id = g.id, n = g.cx.length, i, s = '';
    s += '<svg class="lamp-svg lamp-' + key + '" data-lamp-svg="' + key + '" viewBox="' + g.vb.join(' ') + '" role="img" aria-label="A long wall of arched rooms, each with a person inside. Under the old way a single lamp lights one room at a time. Under the new way one sun lights every room at once.">';
    s += '<g id="' + id + '-ring" transform="translate(' + g.sun.x + ' ' + g.sun.y + ')"><g class="sun-ring">';
    for (i = 0; i < 56; i++) { var a = i / 56 * Math.PI * 2, r0 = g.sun.r + 8, rb = g.sun.r + (i % 2 ? 13 : 18); s += '<line x1="' + r1(Math.cos(a) * r0) + '" y1="' + r1(Math.sin(a) * r0) + '" x2="' + r1(Math.cos(a) * rb) + '" y2="' + r1(Math.sin(a) * rb) + '"/>'; }
    s += '</g></g><g class="rays-sky">';
    for (i = 0; i < n; i++) { var R = rayAt(g, i); s += '<line id="' + id + '-sky' + i + '" pathLength="1" stroke-dasharray="1" stroke-dashoffset="0" x1="' + r1(R.a[0]) + '" y1="' + r1(R.a[1]) + '" x2="' + r1(R.b[0]) + '" y2="' + r1(R.b[1]) + '"/>'; }
    s += '</g><rect class="ink" x="' + g.wall[0] + '" y="' + g.wall[1] + '" width="' + g.wall[2] + '" height="' + g.wall[3] + '"/>';
    s += '<g class="rays-wall">';
    for (i = 0; i < n; i++) { var Q = rayAt(g, i); s += '<line id="' + id + '-wal' + i + '" pathLength="1" stroke-dasharray="1" stroke-dashoffset="0" x1="' + r1(Q.b[0]) + '" y1="' + r1(Q.b[1]) + '" x2="' + r1(Q.c[0]) + '" y2="' + r1(Q.c[1]) + '"/>'; }
    s += '</g>';
    for (i = 0; i < n; i++) {
      s += '<path class="room-dark" d="' + room(g.cx[i], g.hw) + '"/><path class="light" id="' + id + '-lit' + i + '" d="' + room(g.cx[i], g.hw) + '"/>';
      s += '<g class="ink">' + SC.person(g.cx[i] + 15, FLOOR - 5, 56) + '</g>';
    }
    s += '<g class="ink" id="' + id + '-founder" transform="translate(' + (g.cx[g.k] - 15) + ' 0)">' + SC.person(0, FLOOR - 5, 56) + '</g>';
    s += '<circle id="' + id + '-lamp" class="sun-disc" cx="' + g.sun.x + '" cy="' + g.sun.y + '" r="' + g.sun.r + '"/>';
    s += '</svg>';
    return s;
  }

  if (typeof module !== 'undefined' && module.exports) { module.exports = { markup: markup }; return; }

  /* ---------- on the page ---------- */
  var box = S.$('[data-lamp]');
  if (!box) return;
  var svgs = { d: S.$('.lamp-d', box), m: S.$('.lamp-m', box) };
  var btns = S.$$('[data-set]', box);
  var t = S.motion ? 0 : 1, kf = 3, manual = null, onScreen = false, played = false;

  function key() { return S.wide() ? 'd' : 'm'; }

  function apply() {
    var k = key(), g = L[k], id = g.id, svg = svgs[k], n = g.cx.length, i;
    var q = function (name) { return svg.querySelector('#' + id + '-' + name); };
    var kk = S.clamp(kf, 0, n - 1), lo = Math.floor(kk), hi = Math.min(n - 1, lo + 1), fx = S.lerp(g.cx[lo], g.cx[hi], kk - lo);
    var a = S.inOut(S.map(t, 0, 0.42)), home = { x: fx - 2, y: FLOOR - 5 - 40 };
    var lamp = q('lamp');
    lamp.setAttribute('cx', r1(S.lerp(home.x, g.sun.x, a))); lamp.setAttribute('cy', r1(S.lerp(home.y, g.sun.y, a))); lamp.setAttribute('r', r1(S.lerp(6, g.sun.r, a)));
    q('ring').style.opacity = S.map(t, 0.36, 0.5).toFixed(3);
    q('founder').setAttribute('transform', 'translate(' + r1(fx - 15) + ' 0)');
    var lit = 0;
    for (i = 0; i < n; i++) {
      var d = Math.abs(i - Math.round(kk)), rp = S.out(S.map(t, 0.4 + d * 0.035, 0.62 + d * 0.035));
      q('sky' + i).setAttribute('stroke-dashoffset', (1 - S.map(rp, 0, 0.45)).toFixed(3));
      q('wal' + i).setAttribute('stroke-dashoffset', (1 - S.map(rp, 0.45, 1)).toFixed(3));
      var own = S.clamp(1 - Math.abs(i - kk) * 1.8, 0, 1) * (1 - S.map(t, 0.75, 0.95)), sun = S.map(t, 0.56 + d * 0.035, 0.7 + d * 0.035), v = Math.max(own, sun);
      q('lit' + i).style.opacity = v.toFixed(3);
      if (v > 0.5) lit++;
    }
    box.style.setProperty('--t', t.toFixed(3));   // the switch above and the comparison below turn with the drawing
    btns.forEach(function (b) { b.setAttribute('aria-pressed', String((+b.getAttribute('data-set') === 1) === (t >= 0.5))); });
  }

  /* While the old way is on screen, the founder keeps walking: one room, then the next. */
  var dir = 1, hopFrom = 3, hopTo = 3, hopStart = 0, raf = 0;
  function ambient(now) {
    raf = 0;
    if (!onScreen) return;
    var busy = false;
    if (manual) { // animating towards a chosen side
      var m = S.clamp((now - manual.t0) / (manual.ms || 1300), 0, 1);
      t = S.lerp(manual.from, manual.to, S.inOut(m)); busy = m < 1;
      if (!busy) manual.done = true;
    }
    if (t < 0.03 && S.motion) {
      if (!hopStart) { hopStart = now + 900; hopFrom = hopTo = Math.round(kf); }
      var e = (now - hopStart) / 800;
      if (e >= 0) {
        if (e <= 1) kf = S.lerp(hopFrom, hopTo, S.inOut(e));
        if (e > 2.3) {
          var n = L[key()].cx.length; hopFrom = hopTo;
          if (hopFrom >= n - 1) dir = -1; else if (hopFrom <= 0) dir = 1;
          hopTo = hopFrom + dir; hopStart = now;
        }
      }
      busy = true;
    } else { hopStart = 0; kf = Math.round(kf); }
    apply();
    if (busy) raf = requestAnimationFrame(ambient);
  }
  function wake() { if (!raf) raf = requestAnimationFrame(ambient); }

  /* The visitor's own choice always wins, and it ends the opening play. */
  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      played = true;
      var to = +b.getAttribute('data-set');
      if (!S.motion) { t = to; apply(); return; }
      manual = { from: t, to: to, t0: performance.now() }; wake();
    });
  });

  if (!S.motion) { apply(); return; }

  /* Once, as the drawing arrives: the old way holds for a moment, then the lamp becomes the sun. After that the switch is the visitor's. */
  S.scene(S.$('.lamp-art', box), function (p) {
    var was = onScreen; onScreen = p.enter > 0.02 && p.enter < 0.98;
    if (!onScreen) return;
    var mid = (p.h / 2 - p.y) / p.vh;                 // 0 when its centre is at the top of the screen, 1 at the bottom
    if (!played && mid < 0.74) { played = true; manual = { from: 0, to: 1, t0: performance.now() + 900, ms: 2400 }; }
    if (!was || manual) wake();
  });
  apply();
})(typeof window !== 'undefined' ? window : globalThis);
