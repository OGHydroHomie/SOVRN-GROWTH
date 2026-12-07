/* ------------------------------------------------------------------
   The founder's creed is inked word by word; the closing composition
   lights its rooms one after another; and the calculator's scenario
   is handed to the booking page.
   ------------------------------------------------------------------ */
(function () {
  'use strict';

  if (S.motion) {
    var creed = S.$('[data-creed] p');
    if (creed) {
      var words = creed.textContent.trim().split(/\s+/);
      creed.innerHTML = words.map(function (w) { return '<span class="cw">' + w + '</span>'; }).join(' ');
      var spans = S.$$('.cw', creed);
      S.scene(creed, function (t) {
        var p = S.map(t.y + t.vh, t.vh * 0.2, t.vh * 0.66);
        for (var i = 0; i < spans.length; i++) spans[i].classList.toggle('is-lit', p >= (i + 0.6) / spans.length);
      });
    }
    var crown = S.$('[data-crown]');
    if (crown) S.scene(crown, function (t) { crown.style.setProperty('--bloom', S.map(t.y + t.vh, t.vh * 0.12, t.vh * 0.8).toFixed(3)); });
  }

  /* Booking buttons are plain links to the existing booking page. Only the calculator's scenario opens this sheet, so the visitor can carry their numbers across. */
  var dlg = S.$('[data-dialog]');
  if (!dlg) return;
  var H = S.$('[data-dlg-h]', dlg), lead = S.$('[data-dlg-lead]', dlg), scn = S.$('[data-dlg-scn]', dlg);
  function open() { if (dlg.showModal) { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute('open', ''); }
  function close() { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }
  S.$('[data-close]', dlg).addEventListener('click', close);
  dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
  S.book = function (o) {
    o = o || {};
    H.textContent = o.copied ? 'Your scenario is copied' : 'Your scenario, to bring with you';
    lead.textContent = o.copied ? 'Paste it into the booking form, and we will start from your numbers.' : 'Copy it into the booking form, and we will start from your numbers.';
    scn.textContent = o.scenario || '';
    open();
  };
})();
