/* ------------------------------------------------------------------
   The commercial opportunity. Two outcomes from the visitor's own
   numbers: revenue and time. Plain arithmetic, shown on request.
   Nothing here predicts anything, and a scenario is free to be worse.
   ------------------------------------------------------------------ */
(function () {
  'use strict';
  var form = S.$('[data-calc]');
  if (!form) return;
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  var inp = {}, lab = {}, out = {}, touched = {};
  S.$$('[data-c]', form).forEach(function (i) { var k = i.getAttribute('data-c'); inp[k] = i; lab[k] = S.$('output[for="' + i.id + '"]', form); });
  S.$$('[data-r]', form).forEach(function (el) { out[el.getAttribute('data-r')] = el; });
  var grid = S.$('[data-hours]', form), WEEKS = 52 / 12, tries = S.$$('[data-try]', form);

  function r1(n) { return Math.round(n * 10) / 10; }
  function few(n) { var v = r1(n + 1e-9); return v === Math.round(v) ? String(Math.round(v)) : v.toFixed(1); }
  function signed(n) { return (n < 0 ? '−' : '') + S.money(Math.abs(n)); }
  function read() {
    var v = {}; Object.keys(inp).forEach(function (k) { v[k] = +inp[k].value; });
    // until the visitor sets the scenario themselves, it keeps a fixed distance from today
    if (!touched.conv2) v.conv2 = Math.min(100, v.conv + 10);
    if (!touched.hours2) v.hours2 = Math.round(v.hours * 0.5);
    v.talks2 = v.talks;
    return v;
  }
  function work(v) {
    var enr0 = v.talks * v.conv / 100, enr1 = v.talks2 * v.conv2 / 100, rev0 = enr0 * v.price, rev1 = enr1 * v.price;
    var week = v.hours - v.hours2;
    return { enr0: enr0, enr1: enr1, rev0: rev0, rev1: rev1, rev: rev1 - rev0, week: week, month: Math.round(week * WEEKS) };
  }

  var cells = [];
  function drawHours(v, o) {
    var n = Math.max(v.hours, v.hours2), i;
    while (cells.length < n) { var c = document.createElement('i'); c.style.setProperty('--i', cells.length); grid.appendChild(c); cells.push(c); }
    for (i = 0; i < cells.length; i++) {
      var c2 = cells[i];
      c2.hidden = i >= n;
      // the last hours of the week are the ones that change: returned (lit) or added (dashed)
      c2.className = i >= n ? '' : i < Math.min(v.hours, v.hours2) ? 'is-kept' : o.week > 0 ? 'is-back' : 'is-more';
    }
    grid.classList.toggle('is-empty', n === 0);
  }

  var live = !S.motion;   // with motion, the outcomes arrive when the panel is first seen: the figures count up and the hours light in turn
  function render() {
    var v = read(), o = work(v), real = o;
    if (!live) o = { enr0: o.enr0, enr1: o.enr1, rev0: o.rev0, rev1: o.rev1, rev: 0, week: 0, month: 0 };
    ['conv2', 'hours2'].forEach(function (k) { if (!touched[k] && +inp[k].value !== v[k]) inp[k].value = v[k]; });
    Object.keys(inp).forEach(function (k) {
      var i = inp[k], val = +i.value;
      i.style.setProperty('--v', ((val - i.min) / (i.max - i.min) * 100) + '%');
      lab[k].textContent = k === 'price' ? S.money(val) : (k === 'conv' || k === 'conv2') ? val + '%' : String(val);
    });
    S.count(out.rev, o.rev, function (n) { return signed(Math.round(n)); });
    S.count(out.hrs, o.month, function (n) { var m = Math.round(n); return (m < 0 ? '−' : '') + Math.abs(m); });
    out.rev.parentElement.classList.toggle('is-down', o.rev < 0);
    out.hrs.closest('.rb').classList.toggle('is-down', o.month < 0);
    drawHours(live ? v : { hours: v.hours, hours2: v.hours }, o);
    o = real;
    var w = Math.abs(o.week), hw = w === 1 ? ' hour' : ' hours';
    out.cap.textContent = v.hours === 0 && v.hours2 === 0 ? 'Set your weekly hours to see them here.'
      : o.week > 0 ? w + ' of your ' + v.hours + ' weekly hours, returned to you.'
      : o.week < 0 ? 'This scenario asks for ' + w + ' more' + hw + ' of your week.'
      : 'No change to your ' + v.hours + ' weekly hours.';
    tries.forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-try') === v.conv2)); });
    return { v: v, o: o };
  }
  Object.keys(inp).forEach(function (k) {
    inp[k].addEventListener('input', function () { if (k === 'conv2' || k === 'hours2') touched[k] = true; render(); });
  });

  /* Two ready scenarios for the conversion rate. Either one becomes the visitor's own setting. */
  tries.forEach(function (b) { b.addEventListener('click', function () { inp.conv2.value = b.getAttribute('data-try'); touched.conv2 = true; render(); }); });

  /* Bring the scenario into the conversation: it is copied, and shown in the booking sheet. */
  var send = S.$('[data-scenario]', form);
  if (send) send.addEventListener('click', function () {
    var r = render(), v = r.v, o = r.o;
    var text = 'My scenario: ' + v.talks + ' sales conversations a month, ' + v.conv + '% enrolling at ' + S.money(v.price) + ', ' + v.hours + ' founder hours a week on acquisition. ' +
      'What if: ' + (v.talks2 !== v.talks ? v.talks2 + ' conversations, ' : '') + v.conv2 + '% enrolling and ' + v.hours2 + ' hours a week. ' +
      'Difference: ' + signed(o.rev) + ' a month and ' + (o.month < 0 ? '−' : '') + Math.abs(o.month) + ' founder hours a month. Hypothetical, from my own inputs.';
    var copied = function (ok) { if (S.book) S.book({ scenario: text, copied: ok }); };
    try { navigator.clipboard.writeText(text).then(function () { copied(true); }, function () { copied(false); }); } catch (e) { copied(false); }
  });

  render();
  if (!live) S.seen(S.$('.result', form), function () { live = true; render(); }, '0px 0px -22% 0px');
})();
