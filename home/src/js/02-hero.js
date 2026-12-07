/* ------------------------------------------------------------------
   i. The promise. The sun rises once on arrival, then follows the scroll
   and, lightly, the pointer. Wherever its light moves, people appear.
   ------------------------------------------------------------------ */
(function () {
  'use strict';
  var SC = window.SOVRN_SCENE, hero = S.$('[data-hero]');
  if (!hero || !SC) return;
  var svgs = { d: S.$('.scene-d', hero), m: S.$('.scene-m', hero) };
  var intro = S.motion ? 0 : 1, scrollP = 0, ptr = { x: 0, y: 0 }, aim = { x: 0, y: 0 }, running = false, t0 = 0;

  function which() { return window.innerWidth >= 1100 ? 'd' : 'm'; }

  function draw() {
    var key = which(), g = SC.GEO[key], e = S.out(intro), sp = S.inOut(scrollP);
    var x = S.lerp(g.sunFrom.x, g.sun.x, e) + (g.sunTo.x - g.sun.x) * sp + ptr.x * 14;
    var y = S.lerp(g.sunFrom.y, g.sun.y, e) + (g.sunTo.y - g.sun.y) * sp + ptr.y * 8;
    SC.apply(svgs[key], key, { x: x, y: y }, sp);
    svgs[key].style.setProperty('--mult', S.motion ? S.inOut(S.map(scrollP, 0.03, key === 'd' ? 0.42 : 0.3)).toFixed(3) : '0');
  }

  function loop(now) {
    if (!t0) t0 = now;
    var busy = false;
    if (intro < 1) { intro = S.clamp((now - t0 - 150) / 2300, 0, 1); busy = true; }
    var dx = aim.x - ptr.x, dy = aim.y - ptr.y;
    if (Math.abs(dx) + Math.abs(dy) > 0.002) { ptr.x += dx * 0.07; ptr.y += dy * 0.07; busy = true; }
    draw();
    if (busy) requestAnimationFrame(loop); else running = false;
  }
  function wake() { if (!running) { running = true; requestAnimationFrame(loop); } }

  var art = S.$('.hero-art', hero);
  S.scene(hero, function (t) {
    var p = S.clamp(t.y / (t.h * 0.82), 0, 1);
    if (p !== scrollP) { scrollP = p; wake(); }
    // the wall sits further away than the words: it leaves the screen more slowly
    art.style.transform = S.motion && window.innerWidth >= 1100 ? 'translate3d(0,' + (Math.max(0, t.y) * 0.16).toFixed(1) + 'px,0)' : '';
  });

  if (S.motion && window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      aim.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
      aim.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
      wake();
    });
    hero.addEventListener('pointerleave', function () { aim.x = 0; aim.y = 0; wake(); });
  }
  window.addEventListener('resize', wake);
  wake();

  /* The working preview: a pool of light that opens into a product surface as it arrives. */
  var room = S.$('[data-room]'), frame = S.$('[data-frame]');
  if (room && frame && S.motion) {
    S.scene(frame, function (t) {
      var far = S.wide() ? 0.5 : 0.24;                 // on a phone the brand list sits just above, so the surface lands sooner
      frame.style.setProperty('--land', S.inOut(S.map(t.y + t.vh, t.vh * 0.04, t.vh * far)).toFixed(3));
    });
  }
})();
