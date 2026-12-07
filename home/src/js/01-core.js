/* ------------------------------------------------------------------
   Core: helpers, the scroll engine, and the one piece of shared state
   (the guest's week and answers) that every part of the page reads.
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

  /* Count a number up or down to a new value. Answers a change; never runs on its own. */
  S.count = function (el, to, fmt, ms) {
    var from = el._v == null ? to : el._v; el._v = to;
    if (!S.motion || from === to) { el.textContent = fmt(to); return; }
    var t0 = performance.now(), d = ms || 520; el._t = t0;
    (function step(now) {
      if (el._t !== t0) return;
      var t = S.clamp((now - t0) / d, 0, 1);
      el.textContent = fmt(from + (to - from) * S.out(t));
      if (t < 1) requestAnimationFrame(step);
    })(t0);
  };

  /* Shared state: one example brand and one guest, followed through the whole page.
     v holds the visitor's own answers; sv holds the scripted guest's. Once the visitor answers
     an example themselves, the page follows their answers and the script stops speaking for them. */
  S.state = {
    arch: 'coaching',
    v: { freedom: { creating: 6, leading: 14, responding: 22, resting: 3 }, vitality: { barrier: null, days: [0, 0, 0, 0, 0, 0, 0] }, alignment: { pattern: null, word: null }, coaching: { reply: null } },
    sv: { freedom: { creating: 0, leading: 0, responding: 0, resting: 0 }, vitality: { barrier: null, days: [0, 0, 0, 0, 0, 0, 0] }, alignment: { pattern: null, word: null }, coaching: { reply: null } },
    mine: {}, goal: null, ready: null, share: false, shareMine: false, slot: null, took: false
  };
  S.vals = function (arch) { arch = arch || S.state.arch; return S.state.mine[arch] ? S.state.v[arch] : S.state.sv[arch]; };
  S.path = function () { var r = S.state.ready; return r === 'now' ? 'talk' : r === 'months' ? 'offer' : r === 'exploring' ? 'guide' : null; };
  var subs = [];
  S.on = function (fn) { subs.push(fn); };
  S.emit = function (what) { for (var i = 0; i < subs.length; i++) subs[i](what); };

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
