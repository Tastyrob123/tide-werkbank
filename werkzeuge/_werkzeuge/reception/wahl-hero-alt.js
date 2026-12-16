/* Wahlseite Hero von Guests (Robert 05.12.2026: «15 verschiedene Variationsmöglichkeiten für den Hero geben»).
   Leiste unten wie auf den Wahlseiten des Control panel (maison/wahl.js): ← → oder die Pfeile schalten, ?f=<Nummer> merkt sich die Fassung, 0 = heute.
   Die Fassung steht als data-held an <html>; wahl-hero.css zeichnet sie. Für Fassung 4 (drei Fotos) und 14 (Fotoreihe) legt das Skript die Fotos in den Hero. */
(function () {
  'use strict';
  var NAMEN = ['Today', 'Photo full, text at the bottom', 'Dark left, photo right', 'Paper with a photo frame', 'Three photos side by side',
    'Pool table red', 'Title across the width', 'Chat card instead of the phone', 'Tilted phone with a photo card', 'Photo in a gold frame',
    'Tabs on a paper band', 'Gold with juices', 'Café photo, glass panel', 'Palm green, round photo', 'Row of six photos', 'Black and white, gold title'];
  var bar = document.querySelector('.dx-wbar'), n = bar.querySelector('.dx-wbn'), H = document.documentElement;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var a = parseInt(new URLSearchParams(location.search).get('f') || '1', 10); if (isNaN(a)) a = 1;
  a = Math.max(0, Math.min(NAMEN.length - 1, a));
  var bild = function (k) { return '<img src="/tide-werkbank/werkzeuge/assets/bild/' + k + '-800.webp?w=800" alt="" width="800" height="1067" decoding="sync">'; };
  function fotos() {
    var h = document.querySelector('#ansicht .nl-held--start'); if (!h || h.querySelector('.hw-drei')) return;
    h.insertAdjacentHTML('afterbegin', '<div class="hw-drei" aria-hidden="true">' + ['b11', 'b14', 'b20'].map(bild).join('') + '</div>');
    var t = h.querySelector('.nl-tabr');
    if (t) t.insertAdjacentHTML('beforebegin', '<div class="hw-reihe" aria-hidden="true">' + ['b13', 'b16', 'b22', 'b26', 'b32', 'b36'].map(bild).join('') + '</div>');
  }
  new MutationObserver(fotos).observe(document.getElementById('ansicht'), { childList: true, subtree: true });
  function zeige(i) {
    a = (i + NAMEN.length) % NAMEN.length;
    H.setAttribute('data-held', a);
    n.innerHTML = '<b>' + a + '</b><span>' + esc(NAMEN[a]) + '</span><small>' + a + ' / ' + (NAMEN.length - 1) + '</small>';
    var u = new URL(location.href); u.searchParams.set('f', a); history.replaceState(history.state, '', u);
    dispatchEvent(new Event('resize'));
  }
  [].forEach.call(bar.querySelectorAll('button'), function (b) { b.addEventListener('click', function () { zeige(a + (+b.getAttribute('data-d'))); }); });
  addEventListener('keydown', function (e) {
    if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.isContentEditable) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); zeige(a + 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); zeige(a - 1); }
  });
  /* Fotos der Fassungen 4, 5, 11, 12, 13 und 14 gleich mitladen, damit beim Umschalten alles sofort da ist */
  ['b11', 'b14', 'b20', 'b13', 'b16', 'b21', 'b22', 'b26', 'b32', 'b36'].forEach(function (k) { new Image().src = '/tide-werkbank/werkzeuge/assets/bild/' + k + '-800.webp?w=800'; });
  ['b24', 'b19'].forEach(function (k) { new Image().src = '/tide-werkbank/werkzeuge/assets/bild/' + k + '-1800.webp'; });
  zeige(a); fotos();
})();
