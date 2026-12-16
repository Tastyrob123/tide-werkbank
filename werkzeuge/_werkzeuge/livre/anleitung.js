/* Guide · Brand book TIDE (Kopie aus der Vorlage) · Bild gross: Klick macht das Bild gross, ein zweiter Klick oder Esc schliesst (eigene Datei, keine eingebetteten Skripte, Falle 9). */
'use strict';
(function () {
  var g = document.getElementById('gross'), im = g.querySelector('img');
  var ausloeser, hintergrund;
  function zu() {
    g.hidden = true;
    hintergrund.forEach(function (el) { el.inert = false; });
    ausloeser.focus({ preventScroll: true });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.bild');
    if (b && g.hidden) {
      ausloeser = b;
      hintergrund = [].slice.call(document.body.children).filter(function (el) { return el !== g && !el.inert; });
      hintergrund.forEach(function (el) { el.inert = true; });
      var bild = b.querySelector('img');
      im.src = bild.currentSrc || bild.src; im.alt = bild.alt;
      g.hidden = false; g.focus({ preventScroll: true });
    } else if (!g.hidden && e.target.closest('#gross')) zu();
  });
  document.addEventListener('keydown', function (e) {
    if (g.hidden) return;
    if (e.key === 'Tab') e.preventDefault();
    if (['Escape', 'Enter', ' '].includes(e.key)) { e.preventDefault(); zu(); }
  });
})();

/* Auftritte nach TEMPO.md mit Wiederkehr beim Scrollen (Robert 06.12.2026: «… in beide Richtungen immer wieder … auf allen seiten»; wiederkehr.js, gemeinsame
   Vorlage, unverändert kopiert). Jedes Stück spielt bei jedem Eintritt, nach unten und nach oben, und geht 160 px jenseits des Rands auf den Anfang zurück.
   Klassen: wk (beobachtet, vor dem Auftritt unsichtbar), wk-k (Zeile, Satz, Knöpfe), wk-t (Titel, Wörter in Masken), wk-c (Karten und Tafeln), da (spielt),
   wk-b (Unschärfe, nur Inhaltskarten, höchstens acht zugleich). Beim Öffnen kommt alles von unten. Werte in anleitung.vorlage.html. */
(function () {
  if (!window.Wiederkehr) return;
  document.documentElement.classList.add('an');
  var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Wörter der Titel in Masken (Vorlage Sticker editor auftritt.js); Kinder wie <span style="white-space:nowrap"> bleiben, nur ihr Text wird geteilt */
  function woerter(el) {
    var gehe = function (k) {
      [].slice.call(k.childNodes).forEach(function (n) {
        if (n.nodeType === 1) { if (!/^(svg|i|img)$/i.test(n.tagName)) gehe(n); return; }
        if (n.nodeType !== 3 || !n.nodeValue.trim()) return;
        var f = document.createDocumentFragment();
        /* KINILAW 11.12.2026: erst übersetzen (sprache.js), dann in Wörter teilen; sonst übersetzte die Sprachschicht jedes Wort einzeln */
        var roh = (window.HAUS_T && !(n.parentNode.closest && n.parentNode.closest('[data-sprache-nicht]'))) ? window.HAUS_T(n.nodeValue) : n.nodeValue, trenn = (window.LI_HAUS && window.LI_HAUS.trenn) || {};
        roh.replace(/\S+/g, function (w) { return trenn[w] || w; }).split(/([ \t\n]+)/).forEach(function (x) {
          if (!x) return;
          if (/^[ \t\n]+$/.test(x)) { f.appendChild(document.createTextNode(x)); return; }
          var m = document.createElement('span'), i = document.createElement('span');
          m.className = 'fd-w'; m.setAttribute('data-sprache-nicht', ''); i.textContent = x;   /* schon übersetzt: die Sprachschicht prüft die einzelnen Wörter nicht noch einmal */ m.appendChild(i); f.appendChild(m);
        });
        n.parentNode.replaceChild(f, n);
      });
    };
    gehe(el);
  }
  /* Zeile und Platz in der Zeile je Wort, gemessen beim Auftritt */
  function zeilen(el) {
    var oben = null, z = -1, w = 0;
    [].slice.call(el.querySelectorAll('.fd-w')).forEach(function (m) { var y = m.offsetTop; if (oben === null || Math.abs(y - oben) > 4) { oben = y; z++; w = 0; } m.firstChild.style.setProperty('--z', Math.min(z, 7)); m.firstChild.style.setProperty('--w', Math.min(w++, 10)); });
  }
  var unscharf = new Set(), seit = new Map();
  var wk = Wiederkehr({
    an: function (el, dir, i) {
      if (performance.now() - (seit.get(el) || 0) < 600) dir = 1;
      el.style.setProperty('--wk-dir', dir); el.style.setProperty('--i', i);
      if (el.classList.contains('wk-t')) zeilen(el);
      el.classList.remove('wk-b');
      if (el.classList.contains('thema')) { unscharf.forEach(function (x) { if (!x.isConnected) unscharf.delete(x); }); if (unscharf.size < 8) { unscharf.add(el); el.classList.add('wk-b'); } }
      el.classList.add('da');
    },
    aus: function (el) { el.classList.remove('da', 'wk-b'); unscharf.delete(el); }
  });
  addEventListener('animationend', function (e) { if (e.animationName === 'wk-karte-b') unscharf.delete(e.target); });
  var t0 = performance.now();
  [['.kopf__in > nav, .kopf__in > p, .kopf__in > .kopf__kn', 'wk-k'], ['.kopf__in > h1, .kap__t h2', 'wk-t'], ['.thema, .kap__t, .kap__b', 'wk-c']].forEach(function (g) {
    [].slice.call(document.querySelectorAll(g[0])).forEach(function (el) {
      if (g[1] === 'wk-t' && !ruhig) woerter(el);
      el.classList.add('wk', g[1]); seit.set(el, t0); wk.beobachte(el);
    });
  });
})();
