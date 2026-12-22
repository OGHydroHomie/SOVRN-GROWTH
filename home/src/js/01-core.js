/* ------------------------------------------------------------------
   Core: helpers and the scroll engine that every part of the page reads.
   ------------------------------------------------------------------ */
var S = (function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var S = {};
  S.motion = root.classList.contains('motion');
  S.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  S.lerp = function (a, b, t) { return a + (b - a) * t; };
  S.map = function (v, a, b) { return S.clamp((v - a) / (b - a), 0, 1); };
  S.out = function (t) { return 1 - Math.pow(1 - t, 3); };
  S.inOut = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  S.$ = function (s, c) { return (c || doc).querySelector(s); };
  S.$$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  S.money = function (n) { return '$' + Math.round(n).toLocaleString('en-US'); };
  S.num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  S.wide = function () { return window.innerWidth >= 1000; };
  S.desk = function () { return window.innerWidth >= 1080; };

  /* Scroll engine. Each scene is told where it is; nothing takes over the scrollbar.
     Scrubbed values glide a little behind the wheel so motion reads as film, not as steps. */
  var scenes = [], vh = window.innerHeight, vw = window.innerWidth, queued = false, ys = window.scrollY;
  S.scene = function (el, fn) { var s = { el: el, fn: fn, top: 0, h: 0, away: false }; scenes.push(s); return s; };
  function measure() {
    vh = window.innerHeight; vw = window.innerWidth;
    var y = window.scrollY;
    for (var i = 0; i < scenes.length; i++) { var r = scenes[i].el.getBoundingClientRect(); scenes[i].top = r.top + y; scenes[i].h = r.height; }
  }
  function frame() {
    queued = false;
    var y = window.scrollY;
    ys = S.motion ? ys + (y - ys) * 0.2 : y;
    if (Math.abs(y - ys) < 0.4) ys = y;
    for (var i = 0; i < scenes.length; i++) {
      var s = scenes[i];
      var enter = (ys + vh - s.top) / (s.h + vh);
      var gone = enter < -0.12 || enter > 1.12;
      if (gone && s.away) continue;
      s.away = gone;
      var span = s.h > vh ? s.h - vh : s.h;
      s.fn({ enter: S.clamp(enter, 0, 1), pin: S.clamp((ys - s.top) / span, 0, 1), y: ys - s.top, h: s.h, vh: vh, vw: vw });
    }
    if (ys !== y) S.kick();
  }
  S.kick = function () { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  S.measure = function () { measure(); S.kick(); };
  S.vh = function () { return vh; };
  window.addEventListener('scroll', S.kick, { passive: true });
  window.addEventListener('resize', S.measure);
  window.addEventListener('load', S.measure);
  if (window.ResizeObserver) new ResizeObserver(S.measure).observe(doc.body);
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(S.measure);

  /* Run something once, the first time an element is on screen. */
  S.seen = function (el, fn, margin) {
    if (!('IntersectionObserver' in window)) { fn(); return; }
    var io = new IntersectionObserver(function (es) {
      for (var i = 0; i < es.length; i++) if (es[i].isIntersecting) { io.disconnect(); fn(); break; }
    }, { rootMargin: margin || '0px 0px -18% 0px' });
    io.observe(el);
  };

  /* A pinned frame that is taller than a short window is scaled down to fit it, never cut off. */
  S.fit = function (el, pad) {
    el.style.cssText = '';
    var room = window.innerHeight - (pad || 0), need = el.scrollHeight;
    var k = Math.min(1, room / need);
    if (k < 1) el.style.cssText = 'width:' + (100 / k).toFixed(3) + '%;margin-left:' + (-(100 / k - 100) / 2).toFixed(3) + '%;margin-bottom:' + (-need * (1 - k)).toFixed(1) + 'px;transform:scale(' + k.toFixed(4) + ');transform-origin:50% 0';
    return k;
  };
  S.goTo = function (y) { window.scrollTo({ top: Math.round(y), behavior: S.motion ? 'smooth' : 'auto' }); };
  return S;
})();
