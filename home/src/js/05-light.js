/* ------------------------------------------------------------------
   Small pieces of light that recur down the page: the navigation,
   the horizon between chapters, the beam of daylight, and the
   portrait opening like an oculus.
   ------------------------------------------------------------------ */
(function () {
  'use strict';

  /* Navigation: steps aside while you read down, returns when you scroll up, takes the tone of what is under it. */
  var nav = S.$('[data-nav]'), tones = S.$$('.t-cream,.t-ink'), lastY = window.scrollY, links = S.$$('.nav-links a');
  var pins = S.$$('.iris-stage,.demo-pin,.build-pin').map(function (el) { return { el: el, box: el.parentElement, sticky: false }; });
  function readPins() { pins.forEach(function (p) { p.sticky = getComputedStyle(p.el).position === 'sticky'; }); }
  function navTick() {
    var y = window.scrollY, tone = 't-cream', here = '';
    for (var i = 0; i < tones.length; i++) {
      var r = tones[i].getBoundingClientRect();
      if (r.top <= 36 && r.bottom > 36) { tone = tones[i].classList.contains('t-ink') ? 't-ink' : 't-cream'; }
      if (tones[i].id && r.top <= window.innerHeight * 0.5) here = tones[i].id;
    }
    nav.classList.toggle('on-ink', tone === 't-ink');
    nav.classList.toggle('is-solid', y > 24);
    var pinned = false;                              // inside a pinned chapter its own controls are the navigation
    for (var j = 0; j < pins.length; j++) { if (!pins[j].sticky) continue; var pr = pins[j].box.getBoundingClientRect(); if (pr.top <= 4 && pr.bottom >= window.innerHeight - 4) pinned = true; }
    if (pinned || (y > 160 && y > lastY + 4)) nav.classList.add('is-away');
    else if (y < lastY - 4 || y <= 160) nav.classList.remove('is-away');
    lastY = y;
    links.forEach(function (a) { a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + here)); });
  }
  var navQ = false;
  window.addEventListener('scroll', function () { if (!navQ) { navQ = true; requestAnimationFrame(function () { navQ = false; navTick(); }); } }, { passive: true });
  window.addEventListener('resize', function () { readPins(); navTick(); });
  nav.addEventListener('focusin', function () { nav.classList.remove('is-away'); });
  readPins(); navTick();

  if (!S.motion) return;

  /* The horizon between two chapters flattens as it rises. */
  S.$$('[data-dome]').forEach(function (d) {
    S.scene(d, function (t) { d.style.setProperty('--dome', S.lerp(1.5, 0.35, S.map(t.enter, 0, 0.55)).toFixed(3)); });
  });

  /* A beam of daylight swings in across the dark. */
  var beam = S.$('[data-beam]');
  if (beam) S.scene(beam, function (t) { beam.style.setProperty('--r', S.out(S.map(t.enter, 0.04, 0.62)).toFixed(3)); });

  /* The portrait opens from a circle, the way the rooms do. */
  S.$$('.shot-frame').forEach(function (f) {
    S.scene(f, function (t) { f.style.setProperty('--open', S.out(S.map(t.y + t.vh, t.vh * 0.08, t.vh * 0.62)).toFixed(3)); });
  });
})();
