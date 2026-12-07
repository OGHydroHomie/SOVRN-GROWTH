/* ------------------------------------------------------------------
   The experience device. One product architecture, four illustrative
   brands. Each brand has its own practice; all of them share the same
   screens (landing, practice, questions, next step, follow-up) and the
   same state, so the opening preview and the five-stage demonstration
   always agree with what the visitor actually chose.
   ------------------------------------------------------------------ */
(function () {
  'use strict';
  var st = S.state, GL = {};
  try { GL = JSON.parse(document.getElementById('glyphs').textContent); } catch (e) { GL = {}; }
  function glyph(a) { return '<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true">' + (GL[a] || '') + '</svg>'; }

  var DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], D1 = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  var NUMW = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven'];
  var READY = S.READY = { now: 'Now', months: 'In the next few months', exploring: 'Just exploring' };
  var SLOTS = S.SLOTS = ['Thursday, 10:30', 'Friday, 2:00'];
  var BG = { freedom: '#FFFFFF', vitality: '#F6F3EC', alignment: '#16142C', coaching: '#FBF7EF' };
  var RES = '<div class="xp-res" aria-live="polite"><p class="xp-ins"></p><p class="xp-step"><b></b><span></span></p></div>';

  function joinAnd(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function chip(set, val, label) { return '<button type="button" class="chip" data-set="' + set + '" data-val="' + val + '" aria-pressed="false">' + label + '</button>'; }
  function press(el, set, val) { S.$$('[data-set="' + set + '"]', el).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-val') === String(val))); }); }
  function result(el, ins, label, step, hint) {
    var box = S.$('.xp-res', el), a = S.$('.xp-ins', el), b = S.$('.xp-step', el);
    box.classList.toggle('is-hint', !!hint);
    if (a.textContent !== ins) a.textContent = ins;
    b.hidden = !step;
    if (step) { b.firstChild.textContent = label + ' '; if (b.lastChild.textContent !== step) b.lastChild.textContent = step; }
  }

  /* ---------- the four brands ---------- */
  var A = S.ARCH = {
    freedom: {
      name: 'The Freedom Method', kind: 'Business coaching',
      head: 'What would you do with five more hours every week?', sub: 'Discover where your time goes and what you could reclaim.', cta: 'Discover my time',
      source: 'your newsletter', mix: [['Newsletter', 46], ['Podcast', 31], ['Social', 23]], team: 'the Freedom Method team',
      goalQ: 'What would you most want those hours for?', goals: ['Growing the business', 'Deeper work', 'Life outside work'],
      talk: ['A conversation with the Freedom Method team', 'Thirty minutes to look at your week together.'],
      offer: ['The Freedom Method', 'The next group begins this spring.', 'Hold my place', 'Your place is held.'],
      guide: ['The Reclaimed Week', 'A short guide, yours to keep.', 'Send it to me', 'On its way to your inbox.'],
      mail: ['Your week, saved', 'Did the one step hold?']
    },
    vitality: {
      name: 'The Vitality Method', kind: 'Health & fitness coaching',
      head: 'Build a routine that works with your life, not against it.', sub: 'Discover the first step toward a more sustainable fitness routine.', cta: 'Find my starting point',
      source: 'your social profile', mix: [['Social', 52], ['Referrals', 27], ['Newsletter', 21]], team: 'your Vitality coach',
      goalQ: 'What matters most to you right now?', goals: ['More energy', 'Getting stronger', 'A routine that lasts'],
      talk: ['A conversation with a Vitality coach', 'Twenty minutes to shape your first month.'],
      offer: ['The Vitality Method', 'Twelve weeks, built around the days you chose.', 'See the program', 'The program is open in your inbox.'],
      guide: ['Your First Two Weeks', 'Your starting point, written out day by day.', 'Send it to me', 'On its way to your inbox.'],
      mail: ['Your first week, written out', 'How did day one go?']
    },
    alignment: {
      name: 'The Alignment Method', kind: 'Spiritual & transformational coaching',
      head: 'What is standing between you and the life you want?', sub: 'Explore a pattern you are ready to change.', cta: 'Explore my next step',
      source: 'your podcast', mix: [['Podcast', 48], ['Newsletter', 30], ['Retreat guests', 22]], team: 'the Alignment team',
      goalQ: 'What kind of support feels right?', goals: ['One-to-one guidance', 'A small group', 'My own pace'],
      talk: ['A conversation with the Alignment team', 'Unhurried, and with no obligation.'],
      offer: ['The Alignment Method', 'The next circle gathers in the spring.', 'Hold my place', 'Your place is held.'],
      guide: ['Seven Days of the Practice', 'One short practice for each day.', 'Send it to me', 'On its way to your inbox.'],
      mail: ['Your practice for this week', 'Returning to the practice']
    },
    coaching: {
      name: 'The Art of Coaching', kind: 'Coach certification',
      head: 'What does it feel like to change someone’s perspective?', sub: 'Experience the power of a well-asked question before exploring the certification.', cta: 'Try the practice',
      about: 'A coach training institute', note: 'Coaching begins with a question you don’t already know the answer to.', noteBy: 'Founder and lead teacher',
      method: ['Listen fully', 'Ask openly', 'Leave room'],
      rail: ['The method', 'Practice', 'Guidance', 'Program', 'Admissions'],
      source: 'your masterclass invitation', mix: [['Masterclass', 44], ['Graduates', 33], ['Search', 23]], team: 'the admissions team',
      goalQ: 'What draws you to coaching?', goals: ['A new profession', 'Leading my team better', 'My own growth'],
      // one pathway for each answer to that question, with its programme details
      paths: [['Professional Coach Certification', 'Nine months. Live online, with two residential weekends.'], ['Coaching for Leaders', 'Twelve weeks. Live online, in the evenings.'], ['Foundations of Coaching', 'Six weeks. Self-paced, with a live practice group.']],
      talk: ['Speak with admissions', 'Twenty minutes on the path that fits you.'],
      offer: ['The prospectus', 'Curriculum, dates and fees for the next intake.', 'Send me the prospectus', 'The prospectus is in your inbox.'],
      guide: ['The Open Question', 'A short guide to asking better questions.', 'Start with the short guide', 'The guide is in your inbox.'],
      mail: ['Your guidance, and the question you chose', 'Three more open questions to try', 'When the next intake opens']
    }
  };
  var RAIL = ['Welcome', 'Practice', 'Insight', 'Next step', 'Conversation'];

  /* The institute's founder, pictured on its welcome screen. */
  var FOUNDER = '<figure class="shot shot-founder"><img src="' + (document.documentElement.getAttribute('data-coach') || 'coach.jpg') + '" width="640" height="800" alt="The institute’s founder and lead teacher" decoding="async"></figure>';

  /* ---------- practice one: where the week goes ---------- */
  var KEYS = ['creating', 'leading', 'responding', 'resting'], NAMES = { creating: 'Creating', leading: 'Leading', responding: 'Responding', resting: 'Resting' };
  var PW = { cx: 150, cy: 131, rmin: 13, rmax: 100, twist: 0.42, base: [-90, 0, 90, 180] };
  function peak(w) { return Math.max(8, w.creating, w.leading, w.responding, w.resting); }   // the largest petal always reaches the rim
  function petal(i, hours, top) {
    var r = PW.rmin + (PW.rmax - PW.rmin) * Math.sqrt(S.clamp(hours / top, 0, 1)), b = PW.base[i] * Math.PI / 180, half = Math.PI / 4 - 0.04, n = 10, pts = [], j;
    function pt(theta, rho) { var a = theta + PW.twist * (rho - r) / PW.rmax; return (PW.cx + Math.cos(a) * rho).toFixed(1) + ' ' + (PW.cy + Math.sin(a) * rho).toFixed(1); }
    for (j = 0; j <= n; j++) pts.push(pt(b - half, r * j / n));
    for (j = 1; j <= n; j++) pts.push(pt(b - half + 2 * half * j / n, r));
    for (j = n - 1; j >= 0; j--) pts.push(pt(b + half, r * j / n));
    return 'M' + pts.join('L') + 'Z';
  }
  function wheel(w) { var top = peak(w); return KEYS.map(function (k, i) { return '<path class="petal" data-p="' + k + '" d="' + petal(i, w[k], top) + '"/>'; }).join('') + '<circle class="hub" cx="' + PW.cx + '" cy="' + PW.cy + '" r="7"/>'; }
  function fRead(v) {
    var total = 0, top = KEYS[0];
    KEYS.forEach(function (k) { total += v[k]; if (v[k] > v[top]) top = k; });
    if (!total) return { kind: 'blank', total: 0 };
    return { kind: v[top] / total < 0.3 ? 'even' : top, top: top, h: v[top], total: total, q: Math.round(v[top] / 4) };
  }
  var FT = {
    responding: function (r) { return ['Responding took ' + r.h + ' of your ' + r.total + ' hours. Some of that is the work itself. Some is the same answer, given again.', 'This week, note each question you answer twice.' + (r.q >= 1 ? ' A quarter of that time would be about ' + r.q + (r.q === 1 ? ' hour.' : ' hours.') : '')]; },
    leading: function (r) { return ['Leading took ' + r.h + ' of your ' + r.total + ' hours. Some of it only you can do.', 'List the decisions you explained more than once this week. Write one of them down for good.']; },
    creating: function (r) { return ['Creating took ' + r.h + ' of your ' + r.total + ' hours: the work only you can do.', 'Protect it first. Put next week’s two best creating hours in the calendar now.']; },
    resting: function (r) { return ['Rest took the largest share of this week: ' + r.h + ' of ' + r.total + ' hours.', 'Choose the creating work you most want to return to, and give it your first hour.']; },
    even: function () { return ['Your week was close to even across all four.', 'Decide which of the four you want more of, and move one hour toward it.']; },
    blank: function () { return ['Move a slider to begin.', '']; }
  };
  function drawWheel(el, w) { var ps = S.$$('.petal', el), top = peak(w); for (var i = 0; i < 4; i++) ps[i].setAttribute('d', petal(i, w[KEYS[i]], top)); }
  function tweenWheel(el, target) {
    if (!el._w || !S.motion) { el._w = {}; KEYS.forEach(function (k) { el._w[k] = target[k]; }); drawWheel(el, el._w); return; }
    el._wt = target;
    if (el._raf) return;
    var step = function () {
      el._raf = 0; var busy = false;
      KEYS.forEach(function (k) { var d = el._wt[k] - el._w[k]; if (Math.abs(d) > 0.06) { el._w[k] += d * 0.24; busy = true; } else el._w[k] = el._wt[k]; });
      drawWheel(el, el._w);
      if (busy) el._raf = requestAnimationFrame(step);
    };
    el._raf = requestAnimationFrame(step);
  }

  var P = S.PRACTICE = {};
  P.freedom = {
    play: function (id) {
      var rows = KEYS.map(function (k) { return '<div class="pf-row"><label for="' + id + '-' + k + '">' + NAMES[k] + '</label><output for="' + id + '-' + k + '"></output><input class="rng" type="range" id="' + id + '-' + k + '" min="0" max="30" step="1" data-k="' + k + '"></div>'; }).join('');
      return '<div class="pf-ctl"><h4 class="xp-q">Roughly, where did last week go?</h4>' + rows + '</div>' +
        '<figure class="pf-fig"><span class="pf-l pf-t" data-l="creating">Creating</span><span class="pf-l pf-r" data-l="leading">Leading</span><span class="pf-l pf-b" data-l="responding">Responding</span><span class="pf-l pf-w" data-l="resting">Resting</span>' +
        '<svg viewBox="46 27 208 208" role="img" aria-label="Your week drawn as four petals, one for each kind of hour">' + wheel({ creating: 0, leading: 0, responding: 0, resting: 0 }) + '</svg></figure>' + RES;
    },
    update: function (el, v, o) {
      KEYS.forEach(function (k) {
        var inp = S.$('[data-k="' + k + '"]', el);
        if (+inp.value !== v[k]) inp.value = v[k];
        inp.style.setProperty('--v', (v[k] / 30 * 100) + '%');
        inp.previousElementSibling.textContent = v[k] + ' h';
      });
      var r = fRead(v), t = FT[r.kind](r);
      var lead = !o.hint && r.kind !== 'even' && r.kind !== 'blank' ? r.top : '';
      S.$$('.petal', el).forEach(function (p) { p.classList.toggle('is-top', p.getAttribute('data-p') === lead); });
      S.$$('.pf-l', el).forEach(function (l) { l.classList.toggle('is-top', l.getAttribute('data-l') === lead); });
      tweenWheel(el, v);
      if (o.hint) result(el, 'Move each one to match your own week.', '', '', true);
      else result(el, t[0], 'One step.', t[1]);
    },
    done: function (v) { return v.creating + v.leading + v.responding + v.resting > 0; },
    sum: function (v) { var r = fRead(v); return r.kind === 'even' ? 'An even week across all four.' : 'Largest share of their week: ' + NAMES[r.top].toLowerCase() + '.'; },
    step: function (v) { var r = fRead(v); return FT[r.kind](r)[1]; },
    reset: function (v) { v.creating = 6; v.leading = 14; v.responding = 22; v.resting = 3; },
    script: { creating: 6, leading: 14, responding: 22, resting: 3 }
  };

  /* ---------- practice two: a starting point ---------- */
  var BAR = { time: 'Time', energy: 'Energy', consistent: 'Staying consistent', start: 'Knowing where to start' };
  var VINS = { time: 'Time is the barrier, so the plan has to be short.', energy: 'Energy is the barrier, so the first step has to give some back.', consistent: 'Consistency is the barrier, so the plan has to be simple enough to repeat.', start: 'Not knowing where to start is the barrier, so the plan begins with three movements.' };
  var VPLAN = { time: '20 min', energy: '10 min', consistent: 'same hour', start: '3 moves' };
  function dayNames(days) { var a = []; days.forEach(function (d, i) { if (d) a.push(DAYS[i]); }); return a; }
  function vStep(v) {
    var d = dayNames(v.days), n = d.length, on = joinAnd(d), extra = n >= 5 ? ' Treat any day beyond three as a bonus.' : '';
    if (v.barrier === 'time') return NUMW[n] + (n === 1 ? ' session' : ' sessions') + ' of 20 minutes, on ' + on + '. Tie each one to something you already do.' + extra;
    if (v.barrier === 'energy') return 'A 10-minute walk on ' + on + ', straight after your first meal. Start smaller than feels useful.' + extra;
    if (v.barrier === 'consistent') return 'Same ' + (n === 1 ? 'day' : 'days') + ', same hour: ' + on + '. Keep that for two weeks before adding anything.' + extra;
    return 'Three movements and nothing else: squat, push, carry. Practise them on ' + on + '.' + extra;
  }
  P.vitality = {
    play: function () {
      return '<div class="pv-a"><h4 class="xp-q">What gets in your way most often?</h4><div class="xp-chips">' + Object.keys(BAR).map(function (k) { return chip('barrier', k, BAR[k]); }).join('') + '</div></div>' +
        '<div class="pv-b"><h4 class="xp-q">Which days could you honestly keep?</h4><div class="pv-week">' + D1.map(function (d, i) { return '<button type="button" class="day" data-day="' + i + '" aria-pressed="false" aria-label="' + DAYS[i] + '"><em></em><i></i><span>' + d + '</span></button>'; }).join('') + '</div></div>' + RES;
    },
    update: function (el, v) {
      press(el, 'barrier', v.barrier);
      S.$$('.day', el).forEach(function (b, i) { b.setAttribute('aria-pressed', String(!!v.days[i])); b.firstChild.textContent = v.days[i] && v.barrier ? VPLAN[v.barrier] : ''; });
      if (this.done(v)) result(el, VINS[v.barrier], 'Your starting point.', vStep(v));
      else result(el, v.barrier ? 'Now tap the days you could keep.' : 'Two taps, and your first week appears here.', '', '', true);
    },
    done: function (v) { return !!v.barrier && dayNames(v.days).length > 0; },
    sum: function (v) { var n = dayNames(v.days).length; return 'Barrier: ' + BAR[v.barrier].toLowerCase() + '. ' + NUMW[n] + (n === 1 ? ' day' : ' days') + ' a week available.'; },
    step: function (v) { return vStep(v); },
    reset: function (v) { v.barrier = null; v.days = [0, 0, 0, 0, 0, 0, 0]; },
    script: { barrier: 'time', days: [1, 0, 1, 0, 1, 0, 0] }
  };

  /* ---------- practice three: a reflection ---------- */
  var PAT = { yes: 'Saying yes when I mean no', ready: 'Waiting until I feel ready', carry: 'Carrying what isn’t mine', quiet: 'Filling every quiet moment' };
  var WORD = { honesty: 'Honesty', courage: 'Courage', ease: 'Ease', stillness: 'Stillness' };
  var PAT2 = { yes: 'saying yes when you mean no', ready: 'waiting until you feel ready', carry: 'carrying what isn’t yours', quiet: 'filling every quiet moment' };
  var CSTEP = { yes: 'Before your next yes, take one breath and ask what you would choose if no one were disappointed.', ready: 'Choose the smallest version of what you are waiting on, and begin it today, unready.', carry: 'Write down what you are carrying. Circle only what is yours. Hand one thing back this week.', quiet: 'Leave one moment unfilled each day. Two minutes, no phone. Notice what arrives.' };
  function rings() {
    return '<svg viewBox="0 0 220 220" role="img" aria-label="Three rings around a centre. Each answer turns a ring until their openings line up and a path opens."><circle class="ring r3" cx="110" cy="110" r="88" pathLength="100" stroke-dasharray="90 10" stroke-dashoffset="-5"/><circle class="ring r2" cx="110" cy="110" r="62" pathLength="100" stroke-dasharray="88 12" stroke-dashoffset="-6"/><circle class="ring r1" cx="110" cy="110" r="36" pathLength="100" stroke-dasharray="84 16" stroke-dashoffset="-8"/><line class="ray" x1="110" y1="14" x2="110" y2="103" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/><circle class="sun" cx="110" cy="9" r="6"/><circle class="you" cx="110" cy="110" r="5"/></svg>';
  }
  P.alignment = {
    play: function () {
      return '<div class="pa-ctl"><h4 class="xp-q">Which feels most familiar right now?</h4><div class="pa-list">' + Object.keys(PAT).map(function (k) { return chip('pattern', k, PAT[k]); }).join('') + '</div>' +
        '<h4 class="xp-q pa-q2">What would you like in its place?</h4><div class="xp-chips pa-words">' + Object.keys(WORD).map(function (k) { return chip('word', k, WORD[k]); }).join('') + '</div></div>' +
        '<figure class="pa-fig">' + rings() + '</figure>' + RES;
    },
    update: function (el, v) {
      press(el, 'pattern', v.pattern); press(el, 'word', v.word);
      el.setAttribute('data-k', (v.pattern ? 1 : 0) + (v.word ? 1 : 0));
      if (this.done(v)) result(el, WORD[v.word] + ', in place of ' + PAT2[v.pattern] + '.', 'A practice for this week.', CSTEP[v.pattern]);
      else result(el, v.pattern ? 'One more choice, and a path opens.' : 'There is no right answer. Choose what is true today.', '', '', true);
    },
    done: function (v) { return !!v.pattern && !!v.word; },
    sum: function (v) { return 'Working on: “' + PAT[v.pattern] + '”.'; },
    step: function (v) { return CSTEP[v.pattern]; },
    reset: function (v) { v.pattern = null; v.word = null; },
    script: { pattern: 'ready', word: 'courage' }
  };

  /* ---------- practice four: one coaching question ---------- */
  var REPLY = {
    why: { q: 'Why haven’t you left yet?', a: 'I don’t know. The money. The timing. It’s never the right moment.', fb: 'You asked why, and the client began defending the past. In our first module you practice turning “why” into “what”.', sum: 'Chose the “why” question.' },
    tell: { q: 'Have you thought about setting a deadline?', a: 'I’ve set deadlines before. They pass.', fb: 'You offered a way forward, and the client had already tried it. Coaching begins when you can hold back a good answer.', sum: 'Chose to offer advice.' },
    open: { q: 'What would leaving make possible for you?', a: 'I’d find out whether I can build something of my own.', fb: 'You asked, then left room, and the client heard their own answer. That instinct is where our training begins.', sum: 'Chose the open question.' }
  };
  var CO_STEP = 'Ask one open question today, then stay quiet for five seconds.';
  function cube() {
    return '<svg class="pc-cube" viewBox="0 0 120 120" aria-hidden="true"><path class="cb-back" d="M44 16h60v60H44z"/><path class="cb-front" d="M16 44h60v60H16z"/><path class="cb-top" d="M16 44l28-28h60l-28 28z"/><path class="cb-line" d="M44 16h60v60H44zM16 44h60v60H16zM16 44l28-28M76 44l28-28M76 104l28-28M16 104l28-28"/><circle class="cb-sun" cx="74" cy="46" r="7"/></svg>';
  }
  P.coaching = {
    play: function () {
      return '<div class="pc-scene"><div class="pc-said"><p class="xp-kick">A client says</p><blockquote class="pc-say">“I’ve wanted to leave my job for two years. I just never do.”</blockquote></div>' + cube() + '</div>' +
        '<div class="pc-ask"><h4 class="xp-q">What do you ask next?</h4><div class="pc-opts">' + Object.keys(REPLY).map(function (k) { return chip('reply', k, REPLY[k].q); }).join('') + '</div></div>' +
        '<div class="pc-back"><p class="xp-kick"><span>The client replies</span><button type="button" class="xp-again" data-act="again">Try another question</button></p><blockquote class="pc-say pc-ans"></blockquote></div>' +
        '<div class="xp-res" aria-live="polite"><p class="xp-kick">Your guidance</p><p class="xp-ins"></p><p class="xp-step"><b></b><span></span></p></div>';
    },
    update: function (el, v) {
      press(el, 'reply', v.reply);
      el.setAttribute('data-r', v.reply || '');
      S.$('.pc-ans', el).textContent = v.reply ? '“' + REPLY[v.reply].a + '”' : '';
      if (v.reply) result(el, REPLY[v.reply].fb, '', '');
      else result(el, 'Each question leads the conversation somewhere different.', '', '', true);
    },
    done: function (v) { return !!v.reply; },
    sum: function (v) { return REPLY[v.reply].sum; },
    step: function () { return CO_STEP; },
    reset: function (v) { v.reply = null; },
    script: { reply: 'open' }
  };

  /* ---------- shared screens ---------- */
  var ART = {
    freedom: function () { return '<svg viewBox="46 27 208 208" aria-hidden="true">' + wheel({ creating: 15, leading: 21, responding: 28, resting: 9 }).replace('data-p="creating"', 'data-p="creating" style="fill:var(--b-acc)"') + '</svg>'; },
    vitality: function () { var h = [34, 58, 44, 78, 52, 96, 66], s = ''; for (var i = 0; i < 7; i++) { var x = 8 + i * 30, t = h[i] * 0.3; s += '<path class="' + (i % 2 ? 'v-on' : 'v-off') + '" d="M' + x + ' 118h20l' + t.toFixed(1) + ' -' + h[i] + 'h-20z"/>'; } return '<svg viewBox="0 0 250 124" aria-hidden="true">' + s + '</svg>'; },
    alignment: function () { return rings(); },
    coaching: function () { return cube(); }
  };
  function landHTML(arch) {
    var a = A[arch];
    var text = '<div class="xp-land-t">' + (a.about ? '<p class="xp-kick">' + a.about + '</p>' : '') + '<h4 class="xp-h">' + a.head + '</h4><p class="xp-p">' + a.sub + '</p><button type="button" class="xp-cta" data-act="start">' + a.cta + '</button></div>';
    if (a.note) return FOUNDER + text +
      '<blockquote class="co-note">“' + a.note + '”<cite>' + a.noteBy + '</cite></blockquote>' +
      '<div class="co-method"><p class="xp-kick">The method</p><ol>' + a.method.map(function (m) { return '<li>' + m + '</li>'; }).join('') + '</ol></div>';
    return '<div class="xp-art">' + ART[arch]() + '</div>' + text;
  }
  function askHTML(a) {
    return '<h4 class="xp-q">' + a.goalQ + '</h4><div class="xp-chips">' + a.goals.map(function (g, i) { return chip('goal', i, g); }).join('') + '</div>' +
      '<h4 class="xp-q">When would you like to begin?</h4><div class="xp-chips">' + Object.keys(READY).map(function (k) { return chip('ready', k, READY[k]); }).join('') + '</div>' +
      '<label class="xp-share"><input type="checkbox" data-share><i aria-hidden="true"></i><span>Share my answers with ' + a.team + ', so my next step fits.</span></label>';
  }
  function nextHTML(arch) {
    var a = A[arch], path = S.path();
    if (!path) return '<p class="xp-kick">Your next step</p><p class="xp-p">Two short questions decide what comes next.</p>';
    var when = { now: 'you want to begin now', months: 'you are planning for the next few months', exploring: 'you are still exploring' }[st.ready];
    var why = st.goal != null ? 'You chose “' + a.goals[st.goal] + '”, and ' + when + '.' : when.charAt(0).toUpperCase() + when.slice(1) + '.';
    var head, line, act;
    if (path === 'talk') {
      head = a.talk[0]; line = a.talk[1];
      act = st.slot != null ? '<p class="xp-ok">Booked for ' + SLOTS[st.slot] + '.' + (a.paths && st.share ? ' Your answers go with you.' : '') + '</p>' : '<div class="xp-chips">' + SLOTS.map(function (s, i) { return chip('slot', i, s); }).join('') + '</div>';
    } else {
      var o = a[path]; head = o[0]; line = o[1];
      act = st.took ? '<p class="xp-ok">' + o[3] + '</p>' : '<button type="button" class="xp-cta" data-act="take">' + o[2] + '</button>';
    }
    if (a.paths) {
      var pw = a.paths[st.goal != null ? st.goal : 0];
      return '<div class="co-path"><div><p class="xp-kick">Your program</p><h4 class="xp-h xp-h2">' + pw[0] + '</h4><p class="xp-p">' + pw[1] + '</p></div></div>' +
        '<p class="xp-why">' + why + '</p>' +
        '<div class="co-adm"><p class="xp-q">' + head + '</p><p class="xp-p">' + line + '</p>' + act + '</div>';
    }
    return '<p class="xp-kick">Your next step</p><h4 class="xp-h xp-h2">' + head + '</h4><p class="xp-p">' + line + '</p><p class="xp-why">' + why + '</p>' + act;
  }
  function mailHTML(arch) {
    var a = A[arch], path = S.path() || 'talk', v = S.vals(arch);
    var third = path === 'talk' ? 'Before we speak' + (st.slot != null ? ' on ' + SLOTS[st.slot].split(',')[0] : '') : path === 'offer' ? (a.mail[2] || 'When the next group opens') : 'Whenever you are ready';
    var step = P[arch].done(v) ? P[arch].step(v) : '';
    return '<p class="xp-kick">Messages from ' + a.name + '</p><ol class="xp-msgs"><li class="is-open"><time>Today</time><b>' + a.mail[0] + '</b>' + (step ? '<span>' + step + '</span>' : '') + '</li><li><time>Day 3</time><b>' + a.mail[1] + '</b></li><li><time>Day 7</time><b>' + third + '</b></li></ol>';
  }

  /* ---------- what the founder is told, stage by stage ---------- */
  function rows(list) { return '<dl class="biz-rows">' + list.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('') + '</dl>'; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  S.biz = function (i) {
    var arch = st.arch, a = A[arch], v = S.vals(arch), p = P[arch], path = S.path(), done = p.done(v);
    var src = cap(a.source.replace('your ', ''));
    if (i === 0) return { fact: 'This guest arrived from ' + a.source + '.', more: '<p class="biz-ill">Where guests came from, in a sample month</p><div class="biz-bars">' + a.mix.map(function (m) { return '<div><span>' + m[0] + '</span><i style="--w:' + m[1] + '%"></i><b>' + m[1] + '%</b></div>'; }).join('') + '</div>' };
    if (i === 1) return done ? { fact: 'They finished the practice. What they found stays theirs until they choose to share it.', more: rows([['Arrived from', src], ['Practice', 'Finished'], ['Answers', st.share ? 'Shared by the guest' : 'Not shared yet']]) } : { fact: 'They have begun the practice.', more: '' };
    var known = [['Arrived from', src]];
    if (st.share) { if (done) known.push(['Practice', p.sum(v)]); if (st.goal != null) known.push(['Goal', a.goals[st.goal]]); if (st.ready) known.push(['Timing', READY[st.ready]]); if (a.paths && st.goal != null && i >= 3) known.push(['Program', a.paths[st.goal][0]]); }
    else known.push(['Answers', 'Kept private by the guest']);
    var brief = function (list) { return '<p class="biz-ill">' + (st.share ? 'What your team sees, with the guest’s permission' : 'What your team sees') + '</p>' + rows(list); };
    if (i === 2) {
      if (!st.ready) return { fact: 'Two questions in, you will know their goal and their timing.', more: '' };
      if (!st.share) return { fact: 'This guest kept their answers private. Their next step still fits them, and you see only that they are engaged.', more: brief(known) };
      return { fact: { now: 'Ready to begin now. Worth a conversation.', months: 'Planning for the next few months. No call needed yet.', exploring: 'Still exploring. Your calendar stays clear.' }[st.ready], more: brief(known) };
    }
    if (i === 3) {
      if (!path) return { fact: 'Their next step follows from their answers.', more: '' };
      if (path === 'talk') return { fact: st.slot != null ? (st.share ? 'A call is booked, and the brief is ready before it.' : 'A call is booked. Their answers stay private until they share them.') : 'Offered a conversation, because they are ready now.', more: brief(known.concat(st.slot != null ? [['Call', SLOTS[st.slot]]] : [])), open: st.slot != null };
      if (path === 'offer') return { fact: st.took ? (a.paths ? 'The prospectus is sent. Enrollment can begin without a call.' : 'A place is held. Enrollment began without a call.') : 'Sent to the program page. Enrollment can begin without a call.', more: brief(known), open: st.took };
      return { fact: st.took ? 'The guide is sent. They can return when the timing is right.' : 'Offered the guide. No call is booked, and none is needed.', more: brief(known), open: st.took };
    }
    return { fact: 'Each step is measured, from first visit to collected revenue.', more: '<p class="biz-ill">A sample month</p>' + rows([['Finished the practice', '452 of 688 guests'], ['Enrolled', '19'], ['Collected', '$95,000']]) };
  };

  /* ---------- the device ---------- */
  var devices = S.devices = {};
  function Device(root) {
    var id = root.getAttribute('data-xp'), view = S.$('[data-xp-view]', root), brand = S.$('[data-xp-brand]', root), rail = S.$('[data-xp-rail]', root), railFor = '';
    var arch = st.arch, screen = 'land', els = {}, tw = 0, self = { root: root };
    view.innerHTML = '';
    function vals() { return id === 'pv' ? st.v[arch] : S.vals(arch); }
    function ensure(scr) {
      var key = arch + ':' + scr, el = els[key];
      if (!el) {
        el = document.createElement('div'); el.className = 'xp-s xp-' + scr + (scr === 'play' ? ' p-' + arch : ''); el.hidden = true;
        el.innerHTML = scr === 'land' ? landHTML(arch) : scr === 'play' ? P[arch].play(id + '-' + arch) : scr === 'ask' ? askHTML(A[arch]) : '';
        view.appendChild(el); els[key] = el;
      }
      return el;
    }
    function paint() {
      var el = ensure(screen), keep = document.activeElement, sel = null;
      if (keep && root.contains(keep) && keep.getAttribute('data-set')) sel = '[data-set="' + keep.getAttribute('data-set') + '"][data-val="' + keep.getAttribute('data-val') + '"]';
      Object.keys(els).forEach(function (k) { els[k].hidden = els[k] !== el; });
      root.setAttribute('data-arch', arch); root.setAttribute('data-screen', screen);
      brand.innerHTML = glyph(arch) + '<b>' + A[arch].name + '</b>';
      if (rail) {
        if (railFor !== arch) { railFor = arch; rail.innerHTML = (A[arch].rail || RAIL).map(function (name, n) { return '<li><i>' + (n + 1) + '</i><span>' + name + '</span></li>'; }).join(''); }
        var at = screen === 'land' ? 0 : P[arch].done(vals()) ? 2 : 1;
        S.$$('li', rail).forEach(function (li, n) { li.className = n < at ? 'is-done' : n === at ? 'is-on' : ''; if (n === at) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
      }
      if (screen === 'play') { P[arch].update(el, vals(), { hint: id === 'pv' && !st.mine[arch] }); S.$('.xp-res', el).classList.toggle('is-wait', id !== 'pv' && st.playing === arch); }
      else if (screen === 'ask') { press(el, 'goal', st.goal); press(el, 'ready', st.ready); S.$('[data-share]', el).checked = !!st.share; }
      else if (screen === 'next') { el.innerHTML = nextHTML(arch); press(el, 'slot', st.slot); }
      else if (screen === 'mail') el.innerHTML = mailHTML(arch);
      if (sel) { var again = S.$(sel, el); if (again) again.focus({ preventScroll: true }); }
      return el;
    }
    function enter(el) { if (!S.motion) return; el.classList.remove('is-in'); void el.offsetWidth; el.classList.add('is-in'); }
    self.show = function (scr, quiet) { if (scr === screen && els[arch + ':' + scr]) { paint(); return; } screen = scr; var el = paint(); if (!quiet) enter(el); };
    self.screen = function () { return screen; };
    self.el = function () { return els[arch + ':' + screen]; };
    self.paint = paint;
    self.press = function () { var c = S.$('.xp-cta', els[arch + ':' + screen]); if (!c) return; c.classList.add('is-pressed'); setTimeout(function () { c.classList.remove('is-pressed'); }, 520); };
    function arrive() { if (id === 'pv') screen = st.mine[arch] ? 'play' : 'land'; enter(paint()); }
    function setArch(next) {
      if (next === arch) return;
      clearTimeout(tw);
      var r = root.getBoundingClientRect(), onScreen = r.bottom > 0 && r.top < window.innerHeight;
      if (!S.motion || !onScreen) { arch = next; root.classList.remove('is-wiping', 'is-clearing'); arrive(); return; }
      root.style.setProperty('--to', BG[next]); root.classList.remove('is-clearing'); root.classList.add('is-wiping');
      tw = setTimeout(function () {
        arch = next; arrive(); root.classList.remove('is-wiping'); root.classList.add('is-clearing');
        tw = setTimeout(function () { root.classList.remove('is-clearing'); }, 460);
      }, 440);
    }
    function own() { if (!st.mine[arch]) { st.v[arch] = JSON.parse(JSON.stringify(vals())); st.mine[arch] = true; } }

    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || !root.contains(b)) return;
      var act = b.getAttribute('data-act'), set = b.getAttribute('data-set'), val = b.getAttribute('data-val');
      if (act === 'start') { if (id === 'pv') { self.show('play'); var f = S.$('input,button', self.el()); if (f) f.focus({ preventScroll: true }); } else S.emit('demo-next'); return; }
      if (act === 'again') { own(); P[arch].reset(st.v[arch]); S.emit('practice'); return; }
      if (act === 'take') { st.took = true; S.emit('answer'); return; }
      if (b.hasAttribute('data-day')) { own(); var d = +b.getAttribute('data-day'); st.v[arch].days[d] = st.v[arch].days[d] ? 0 : 1; S.emit('practice'); return; }
      if (set === 'goal') { st.goal = +val; S.emit('answer'); return; }
      if (set === 'ready') { if (st.ready !== val) { st.ready = val; st.slot = null; st.took = false; } S.emit('answer'); return; }
      if (set === 'slot') { st.slot = +val; S.emit('answer'); return; }
      if (set) { own(); st.v[arch][set] = val; S.emit('practice'); }
    });
    root.addEventListener('input', function (e) {
      var t = e.target;
      if (t.hasAttribute('data-k')) { own(); st.v[arch][t.getAttribute('data-k')] = +t.value; S.emit('practice'); }
      else if (t.hasAttribute('data-share')) { st.share = t.checked; st.shareMine = true; S.emit('answer'); }
    });
    S.on(function (what) { if (what === 'arch') setArch(st.arch); else if (what !== 'demo-next') paint(); });
    paint();
    devices[id] = self;
    return self;
  }
  S.$$('[data-xp]').forEach(Device);

  /* Choosing a brand, from the opening list or from the demonstration. */
  S.setArch = function (a) {
    if (!A[a] || a === st.arch) return;
    st.arch = a; st.slot = null; st.took = false;
    S.$$('[data-pick] [data-arch]').forEach(function (b) { b.setAttribute('aria-checked', String(b.getAttribute('data-arch') === a)); });
    S.$$('[data-swap] [data-arch]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-arch') === a)); });
    S.emit('arch');
  };
  S.$$('[data-pick] [data-arch],[data-swap] [data-arch]').forEach(function (b) { b.addEventListener('click', function () { S.setArch(b.getAttribute('data-arch')); }); });
  var pick = S.$('[data-pick]');
  if (pick) pick.addEventListener('keydown', function (e) { // a radio group: arrows move the choice
    var d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    var bs = S.$$('[data-arch]', pick), i = bs.indexOf(document.activeElement); if (i < 0) return;
    e.preventDefault(); var n = bs[(i + d + bs.length) % bs.length]; n.focus(); S.setArch(n.getAttribute('data-arch'));
  });

  /* The opening preview: the section's own button starts the practice; finishing it reveals the next line. */
  var room = S.$('[data-room]'), start = S.$('[data-xp-start]');
  if (start && devices.pv) start.addEventListener('click', function () {
    var d = devices.pv, r = d.root.getBoundingClientRect();
    d.show('play');
    if (r.top < 60 || r.bottom > window.innerHeight) window.scrollTo({ top: window.scrollY + r.top - Math.max(70, (window.innerHeight - r.height) / 2), behavior: S.motion ? 'smooth' : 'auto' });
    var f = S.$('input,button', d.el()); if (f) f.focus({ preventScroll: true });
  });
  S.on(function (what) {
    if (what !== 'practice' || !room) return;
    var a = st.arch;
    if (st.mine[a] && P[a].done(st.v[a])) room.classList.add('is-used');
  });
})();
