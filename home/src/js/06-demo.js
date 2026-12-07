/* ------------------------------------------------------------------
   The five-stage demonstration. One guest, one device. Scrolling (or
   Next and Previous) moves through the stages; a short script plays the
   guest's part until the visitor touches a control, and from then on
   their answers carry through. What the founder learns appears beside
   the device as a single line, with more on request.
   ------------------------------------------------------------------ */
(function () {
  'use strict';

  /* The iris that opens the chapter. */
  var iris = S.$('[data-iris]');
  if (iris && S.motion) {
    var disc = S.$('.iris-disc', iris);
    S.scene(iris, function (t) {
      var p = S.map(t.pin, 0.02, 0.9);
      disc.style.setProperty('--iris', (0.012 + p * p * 0.99).toFixed(4));
    });
  }

  var demo = S.$('[data-demo]'), dev = S.devices && S.devices.demo;
  if (!demo || !dev) return;
  var st = S.state, P = S.PRACTICE, SCREENS = ['land', 'play', 'ask', 'next', 'mail'];
  var tabs = S.$$('[data-tab]', demo), sts = S.$$('.st', demo), prev = S.$('[data-prev]', demo), next = S.$('[data-next]', demo);
  var biz = S.$('[data-biz]', demo), bBen = S.$('[data-biz-benefit]', biz), bFact = S.$('[data-biz-fact]', biz), bTog = S.$('[data-biz-toggle]', biz), bMore = S.$('[data-biz-more]', biz);
  var wire = S.$('.wire', demo), fitEl = S.$('[data-fit]', demo), after = S.$('#after-demo'), aud = S.$('[data-aud-benefit]', demo);
  var cur = -1, timers = [], started = false, moreOpen = false, moreHTML = '', raf = 0, touched = false;

  function pinned() { return S.motion && S.desk(); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function later(ms, fn) { timers.push(setTimeout(fn, S.motion ? ms : 0)); }
  function stop() { timers.forEach(clearTimeout); timers = []; if (raf) { cancelAnimationFrame(raf); raf = 0; } st.playing = null; }

  /* ---------- the founder's side ---------- */
  function setMore(open) {
    moreOpen = open && !!moreHTML;
    bTog.setAttribute('aria-expanded', String(moreOpen));
    bTog.textContent = moreOpen ? 'Show less' : 'See more';
    bMore.hidden = !moreOpen;
    bMore.innerHTML = moreOpen ? moreHTML : '';
  }
  function pulse() {
    if (!S.motion || !started) return;
    wire.classList.remove('go'); void wire.offsetWidth; wire.classList.add('go');
    bFact.classList.remove('flash'); void bFact.offsetWidth; bFact.classList.add('flash');
  }
  function say() {
    if (cur < 0) return;
    var b = S.biz(cur);
    if (bFact.textContent !== b.fact) { bFact.textContent = b.fact; pulse(); }
    moreHTML = b.more; bTog.hidden = !b.more;
    // once the guest has taken their next step, the brief opens by itself: this is what the team receives
    setMore(moreOpen || (!!b.open && !touched));
  }
  bTog.addEventListener('click', function () { touched = true; setMore(!moreOpen); });

  /* ---------- the scripted guest ---------- */
  function mineNow(arch) { return st.mine[arch] || st.arch !== arch || cur !== 1; }
  function playPractice(arch) {
    var sc = P[arch].script;
    if (st.mine[arch] || JSON.stringify(st.sv[arch]) === JSON.stringify(sc)) return;
    if (!S.motion) { st.sv[arch] = clone(sc); S.emit('practice'); return; }
    if (arch === 'freedom') {
      var t0 = 0, keys = Object.keys(sc);
      st.playing = arch;
      var step = function (now) {
        raf = 0;
        if (mineNow(arch)) { st.playing = null; return; }
        if (!t0) t0 = now + 350;
        var t = S.clamp((now - t0) / 1300, 0, 1), e = S.inOut(t);
        keys.forEach(function (k, n) { st.sv.freedom[k] = Math.round(sc[k] * S.clamp(e * 1.5 - n * 0.16, 0, 1)); });
        S.emit('practice');
        if (t < 1) raf = requestAnimationFrame(step); else { st.sv.freedom = clone(sc); st.playing = null; S.emit('practice'); }
      };
      raf = requestAnimationFrame(step);
    } else if (arch === 'vitality') {
      later(450, function () { if (!mineNow(arch)) { st.sv.vitality.barrier = sc.barrier; S.emit('practice'); } });
      [0, 2, 4].forEach(function (d, n) { later(1000 + n * 280, function () { if (!mineNow(arch)) { st.sv.vitality.days[d] = 1; S.emit('practice'); } }); });
    } else if (arch === 'alignment') {
      later(600, function () { if (!mineNow(arch)) { st.sv.alignment.pattern = sc.pattern; S.emit('practice'); } });
      later(1500, function () { if (!mineNow(arch)) { st.sv.alignment.word = sc.word; S.emit('practice'); } });
    } else {
      later(1000, function () { if (!mineNow(arch)) { st.sv.coaching.reply = sc.reply; S.emit('practice'); } });
    }
  }
  /* Arriving at a later stage directly: everything before it has already happened. */
  function ensure(i) {
    var arch = st.arch;
    if (i > 1 && !st.mine[arch]) st.sv[arch] = clone(P[arch].script);
    if (i > 2) { if (st.goal == null) st.goal = 0; if (!st.ready) st.ready = 'now'; if (!st.shareMine) st.share = true; }
    if (i > 3) { if (S.path() === 'talk') { if (st.slot == null) st.slot = 0; } else st.took = true; }
  }
  function run(i) {
    var arch = st.arch;
    if (i === 0) later(900, function () { dev.press(); });
    else if (i === 1) playPractice(arch);
    else if (i === 2) {
      later(650, function () { if (st.goal == null) { st.goal = 0; S.emit('answer'); } });
      later(1350, function () { if (!st.ready) { st.ready = 'now'; S.emit('answer'); } });
      later(2100, function () { if (!st.shareMine && !st.share) { st.share = true; S.emit('answer'); } });
    } else if (i === 3) {
      later(1300, function () {
        var p = S.path();
        if (p === 'talk' && st.slot == null) { st.slot = 0; S.emit('answer'); }
        else if (p && p !== 'talk' && !st.took) { st.took = true; S.emit('answer'); }
      });
    }
  }

  /* ---------- moving between stages ---------- */
  function go(i) {
    i = S.clamp(i, 0, 4);
    if (i === cur) return;
    stop(); ensure(i); cur = i;
    tabs.forEach(function (t, n) { t.setAttribute('aria-selected', String(n === i)); t.tabIndex = n === i ? 0 : -1; });
    sts.forEach(function (s, n) { s.classList.toggle('is-on', n === i); });
    prev.disabled = i === 0;
    next.textContent = i === 4 ? 'Finish' : 'Next';
    bBen.textContent = S.$('.st-biz', sts[i]).textContent;
    if (aud) aud.textContent = S.$('.st-aud', sts[i]).textContent;
    moreOpen = false; touched = false;
    dev.show(SCREENS[i]);
    bFact.textContent = ''; say();
    if (S.motion) { biz.classList.remove('is-in'); void biz.offsetWidth; biz.classList.add('is-in'); }
    if (started) run(i);
  }
  function top() { return demo.getBoundingClientRect().top + window.scrollY; }
  function jump(i) {
    if (i > 4) { S.goTo(after.getBoundingClientRect().top + window.scrollY); return; }
    i = S.clamp(i, 0, 4);
    if (pinned()) { S.goTo(top() + (demo.offsetHeight - window.innerHeight) * (i + 0.5) / 5); return; }
    go(i);
    var r = demo.getBoundingClientRect();
    if (r.top < -8 || r.top > window.innerHeight * 0.45) S.goTo(window.scrollY + r.top - 70);   // leave room for the navigation, which returns when the page moves up
  }
  tabs.forEach(function (t, n) {
    t.addEventListener('click', function () { jump(n); });
    t.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault(); var to = S.clamp(n + d, 0, 4); tabs[to].focus({ preventScroll: true }); jump(to);
    });
  });
  prev.addEventListener('click', function () { jump(cur - 1); });
  next.addEventListener('click', function () { jump(cur + 1); });

  S.on(function (what) {
    if (what === 'demo-next') { jump(cur + 1); return; }
    if (what === 'arch') {
      stop();
      later(470, function () { ensure(cur); dev.paint(); say(); if (started) run(cur); });
      return;
    }
    say();
  });

  S.scene(demo, function (t) {
    if (!pinned() || t.enter <= 0.02 || t.enter >= 0.98) return;
    go(S.clamp(Math.floor(t.pin * 5), 0, 4));
  });

  function fit() { if (pinned()) S.fit(fitEl, 6); else fitEl.style.cssText = ''; }
  window.addEventListener('resize', fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

  go(0); fit();
  S.seen(demo, function () { started = true; run(cur); }, '0px 0px -35% 0px');
})();
