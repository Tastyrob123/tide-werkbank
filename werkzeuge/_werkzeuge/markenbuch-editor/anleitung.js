/* Guide · Brand book editor · Bild gross: Klick macht das Bild gross, ein zweiter Klick oder Esc schliesst (eigene Datei, keine eingebetteten Skripte, wie die Vorlage).
   Dazu: führt «What to do?» auf eine Meldung ohne eigenen Absatz (#lex-…), springt die Seite zu «Help». */
'use strict';
(function () {
  var g = document.getElementById('gross'), im = g.querySelector('img');
  function zu() { g.hidden = true; }
  document.addEventListener('click', function (e) { var b = e.target.closest('.bild'); if (b) { im.src = b.querySelector('img').src; im.alt = b.querySelector('img').alt; g.hidden = false; } else if (e.target.closest('#gross')) zu(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') zu(); });
  function ziel() { var h = location.hash.slice(1); if (/^lex-/.test(h) && !document.getElementById(h)) location.replace('#hilfe'); }
  ziel(); addEventListener('hashchange', ziel);
})();

/* Auftritte der Anleitung beim Zurückscrollen erneut abspielen. */
(function () {
  if (!window.Wiederkehr || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var beobachtet = new WeakSet();
  var wk = Wiederkehr({
    an: function (el, dir, i) {
      if (el.classList.contains('wo-bw-da')) return;
      el.setAttribute('data-wo-bw', el.getAttribute('data-wo-bw-art'));
      el.style.setProperty('--wo-bw-i', Math.min(i, 5));
      el.style.setProperty('--wo-bw-dir', dir);
      el.classList.add('wo-bw-da');
    },
    aus: function (el) {
      el.style.setProperty('--wo-bw-dir', el.getBoundingClientRect().bottom < 0 ? -1 : 1);
      el.classList.remove('wo-bw-da');
    }
  });
  function beobachte(el) {
    if (!el.hasAttribute('data-wo-bw-art') || beobachtet.has(el)) return;
    beobachtet.add(el);
    wk.beobachte(el);
  }
  document.querySelectorAll('[data-wo-bw-art]').forEach(beobachte);
  new MutationObserver(function (aenderungen) {
    aenderungen.forEach(function (a) { beobachte(a.target); });
  }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['data-wo-bw-art'] });
})();
