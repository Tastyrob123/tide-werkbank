/* Sticker editor · KINILAW: Kopie von haeuser/catgun/feder.js aus Print & feed (23.11.2026, Effekte-Standard; Kern Schlössli imprimerie), nur die Auswahl auf die Teile des Sticker editor gestellt.
   Markiert Bühnen, Kacheln, Monatszeilen und Blätter mit data-fd; sobald eines am unteren Rand auftaucht (IntersectionObserver), bekommt es .da.
   Alles, was im selben Augenblick auftaucht, ist eine Gruppe: Staffel 100 ms in Lesereihenfolge. Nach dem Auftritt .gespielt (bleibt ruhig). */
(function () {
  'use strict';
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var SEL = '#startBereiche>.wo, #bereichListe .stueck, #bereichListe .ms-zeile, #startZuletzt>.stueck, #galerie>.stueck, #arten>.stueck, #neuVorlagen>.stueck,'
    + ' #elementRaster>.stueck, #druckListe .sk-druck, #druckListe .ms-zeile, #farbSeite>.sk-welt, #msDetail .wo, #msDetail .stueck, #startWahl .sk-leerhinweis, #startWahl .sk-bereich>.ms-leise';
  /* Wiederkehr (Robert 06.12.2026: «Ich will, dass es in beide Richtungen immer wieder passiert. Egal wie oft ich hoch oder runter scrolle. auf allen seiten.»)
     Vorlage wiederkehr.js (kopiert): spielt jedes Mal, wenn ein Stück ins Bild kommt, nach unten und nach oben; ganz aus dem Bild (160 px jenseits) geht es ohne
     Übergang auf den Anfang. Die Übersicht scrollt im eigenen Kasten (#start .ms-haupt), der Editor im Fenster: je ein Beobachter. Auch auftritt.js nutzt das. */
  window.SKWiederkehr = function (an, aus) {
    var haupt = document.querySelector('#start .ms-haupt');
    var k = Wiederkehr({ wurzel: haupt, an: an, aus: aus }), f = Wiederkehr({ wurzel: null, an: an, aus: aus });
    /* Am Rechner scrollt die Übersicht in ihrem Kasten, am Handy das Fenster: der Bezug folgt dem, was gerade scrollt */
    function kasten() { if (!haupt) return false; var o = getComputedStyle(haupt).overflowY; return o === 'auto' || o === 'scroll'; }
    var alle = new Map();   /* el → Beobachter */
    function w(el) { return haupt && haupt.contains(el) && kasten() ? k : f; }
    function beobachte(el) { var x = w(el); alle.set(el, x); x.beobachte(el); }
    var uhr = 0;
    addEventListener('resize', function () { clearTimeout(uhr); uhr = setTimeout(function () { alle.forEach(function (x, el) { if (!el.isConnected) { x.lass(el); alle['delete'](el); return; } var y = w(el); if (y !== x) { x.lass(el); alle.set(el, y); y.beobachte(el); } }); }, 200); });
    return {
      beobachte: beobachte,
      neu: function (el) { var x = alle.get(el); if (x) x.lass(el); aus(el); beobachte(el); }   // Ansicht wieder gezeigt: von vorn
    };
  };
  /* Unschärfe auf höchstens zwölf Stücken zugleich (Safari bleibt flüssig) */
  var unscharf = 0;
  /* still: Stück wurde eben neu gezeichnet (Änderung im Editor, Neuzeichnen einer Ansicht), steht sofort; beim nächsten Eintritt spielt es wieder */
  window.SKStill = function (el) { el.__fdStill = performance.now(); };
  function stillJetzt(el) { var s = el.__fdStill; el.__fdStill = 0; return s && performance.now() - s < 500; }
  function aus(el) {
    if (el.classList.contains('fd-blur') && el.classList.contains('da') && !el.classList.contains('gespielt')) unscharf = Math.max(0, unscharf - 1);
    clearTimeout(el.__fdUhr); el.classList.remove('da', 'gespielt', 'fd-blur');
  }
  function an(el, dir, i) {
    if (el.closest('[data-sk-bereit]')) return;   // vorbereitete Ansicht (karten.js bereite): Auftritt erst nach dem Tausch
    if ((window.SKUebergang && SKUebergang.ruhig && SKUebergang.ruhig()) || stillJetzt(el)) { el.classList.add('da', 'gespielt'); return; }   // beim Ankommen steht alles schon (06.12.2026)
    el.classList.remove('gespielt');
    el.style.setProperty('--wk-dir', dir); el.style.setProperty('--i', i);
    /* Unschärfe nur auf kleinen Karten (Sticker, Kacheln), höchstens 8 zugleich (Oberchat 06.12.2026, LEISTUNG.md Regel 12); Zeilen und Tafeln kommen mit gleichem Weg, Mass und Einblenden */
    var blur = unscharf < 8 && (el.classList.contains('stueck') || el.classList.contains('wo')); el.classList.toggle('fd-blur', blur); if (blur) unscharf++;
    el.classList.add('da');
    clearTimeout(el.__fdUhr); el.__fdUhr = setTimeout(function () { if (el.classList.contains('fd-blur')) unscharf = Math.max(0, unscharf - 1); el.classList.add('gespielt'); }, 3300 + i * 110);   // nach dem längsten Auftritt im Stück (Farbfelder bis 12 × 60 ms + 1,4 s, Foto 1,8 s)
  }
  var io = window.SKWiederkehr(an, aus);
  function markiere() {
    var s = document.getElementById('start'); if (s && !s.classList.contains('bereit')) return;   // erst wenn die Startseite in einem Zug dasteht (start.js)
    document.querySelectorAll(SEL).forEach(function (el) { if (el.hasAttribute('data-fd')) return; el.setAttribute('data-fd', ''); io.beobachte(el); });
    /* Farbfelder füllen sich von links nach rechts, gestaffelt 90 ms (Muster Schlössli livre/buch.js), höchstens zwölf Schritte */
    document.querySelectorAll('#farbSeite .sk-farbfelder').forEach(function (g) { if (g.hasAttribute('data-fd-farben')) return; g.setAttribute('data-fd-farben', ''); [].forEach.call(g.children, function (f, i) { f.style.setProperty('--j', Math.min(i, 12)); }); });
  }
  /* Ansicht wieder gezeigt (start.js zeichnet sie nicht mehr neu, 05.12.2026): ihre Stücke spielen den Auftritt noch einmal, wie früher nach dem Neuzeichnen (c8dd3436) */
  window.SKFeder = { wieder: function (wurzel) {
    if (!wurzel) return;
    wurzel.querySelectorAll('[data-fd]').forEach(function (el) { if (el.closest('.studio')) return; io.neu(el); });
  } };
  /* Editor am Handy (Mac 23.11.2026, wie Print & feed): unter dem Sticker stehen die Platten (Quick, Templates, Elements, Photos, Design); sie schweben beim
     ersten Erscheinen herein, Farbfelder füllen sich von links. Der Sticker selbst bewegt sich nie. Neu Gezeichnetes (jede Änderung) steht sofort still. */
  var SEL_ED = '.studio .links .tab.an > *, .studio .rechts .gruppe', edStart = 0;
  function markiereEditor() {
    var st = document.getElementById('start'); if (!document.querySelector('.studio') || (st && !st.hidden)) return;
    if (!window.SKStart || !SKStart.bereit) return;   // erst wenn Stand und Sticker stehen: vorher liegt alles im ersten Bild und gälte sofort als «aufgetreten» (26.11.2026)
    var jetzt = Date.now(); if (!edStart) edStart = jetzt;
    var still = jetzt - edStart > 5000;   // seit dem neuen Look (26.11.2026) scrollt der Editor auch am Rechner: Platten schweben überall herein
    document.querySelectorAll(SEL_ED).forEach(function (el) {
      if (el.hasAttribute('data-fd') || el.closest('#flaeche')) return;
      el.setAttribute('data-fd', '');
      if (still) window.SKStill(el);   // neu Gezeichnetes steht sofort still, spielt aber beim nächsten Eintritt wieder
      io.beobachte(el);
    });
  }
  var plan = 0;
  function los() {
    /* sticker-F63: einmal je Bild, und nicht für Änderungen im Blatt (#wirt) */
    var edPlan = 0, ed = document.querySelector('.studio'); if (ed) new MutationObserver(function (ms) { if (edPlan || ms.every(function (m) { return m.target.closest && m.target.closest('#wirt'); })) return; edPlan = requestAnimationFrame(function () { edPlan = 0; markiereEditor(); }); }).observe(ed, { childList: true, subtree: true });
    markiereEditor(); var nb = 0, wb = setInterval(function () { if ((window.SKStart && SKStart.bereit) || ++nb > 150) { clearInterval(wb); requestAnimationFrame(markiereEditor); } }, 100); var w = document.getElementById('start') || document.body; new MutationObserver(function () { if (!plan) plan = requestAnimationFrame(function () { plan = 0; markiere(); }); }).observe(w, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); markiere(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', los); else los();
})();
