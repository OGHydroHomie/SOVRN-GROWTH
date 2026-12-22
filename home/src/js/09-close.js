/* ------------------------------------------------------------------
   The founder's creed is inked word by word, and the closing
   composition lights its rooms one after another.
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
})();
