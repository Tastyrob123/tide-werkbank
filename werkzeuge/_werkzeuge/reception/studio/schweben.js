/* Schweben für die Werkzeuge (Gefühl der Carlton-Seiten, wie in Le Registre). Gehört zu schweben.css.
   Einbinden am Ende der Seite: <script src="../studio/schweben.js" data-wurzel="#ansicht" data-blaetter="…" data-kacheln="…" data-zeilen="…" data-zahlen="…"></script>
   blaetter: einzelne Blätter, kacheln: Reihen von Kacheln (Staffel), zeilen: viele gleiche Zeilen (nur einblenden), zahlen: grosse Zahlen (Zoom).
   Tut etwas nur kurz nach dem Laden und nach einem Klick (Ansichtswechsel); alles, was beim Tippen oder Neuzeichnen später dazukommt, steht sofort ruhig da. */
(function () {
  'use strict';
  var me = document.currentScript, d = me ? me.dataset : {};
  var wurzel = d.wurzel || 'body';
  var B = d.blaetter || '', K = d.kacheln || '', Z = d.zeilen || '', N = d.zahlen || '';
  window.__swSel = [B, K, Z, N].filter(Boolean).join(',');   // buehne.js lässt diese Teile in Ruhe, damit nichts doppelt und verspätet federt (16.10.2026)
  var ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches, hat = 'IntersectionObserver' in window;
  var offen = performance.now() + 2500, plan = 0, erst = false;
  /* Wiederkehr (Robert 06.12.2026, TEMPO.md: «in beide Richtungen immer wieder … egal wie oft ich hoch oder runter scrolle»): ein gemeinsamer Beobachter
     (studio/wiederkehr.js) für alle Auftritte in Guests: Blätter und Kacheln (data-sw), Zahlen (data-swz), Karten (.re-auf, reception.js) und den Kopf
     jeder Ansicht. Kommt ein Stück ins Bild, spielt es aus der Richtung des Scrollens; hat es das Bild ganz verlassen, geht es still auf den Anfang zurück. */
  var BEOB = new Set(), UN = 0;
  /* Unschärfe nur auf kleinen Stücken (Kacheln, Karten) und höchstens 8 zugleich (LEISTUNG.md Regel 12, Safari fror ein) */
  /* Beim Scrollen hakte es (Robert 06.12.2026: «hängt die und dann lädt die so ganz schnell nach»): die Unschärfe im Auftritt zeichnete jede Kachel in jedem Bild neu
     (Questions: 3 s Rastern auf 5 s Scrollen). Für die Dauer des Auftritts bekommt die Kachel eine eigene Ebene (will-change), die Grafik legt Unschärfe, Weg und
     Deckkraft darüber, ohne neu zu zeichnen; danach wird die Ebene wieder frei. Unschärfe, Weg, Dauer und Staffel bleiben gleich. */
  function ebeneFrei(el) { if (el.__swEbene) { clearTimeout(el.__swEbene); el.__swEbene = 0; } el.style.removeProperty('will-change'); }
  function unscharf(el, i) {
    if (UN >= 8) return; UN++; el.style.willChange = 'transform, opacity, filter'; el.classList.add('sw-u'); setTimeout(function () { UN--; }, 240 + (i || 0) * 110 + 800);
    if (el.__swEbene) clearTimeout(el.__swEbene);
    el.__swEbene = setTimeout(function () { el.__swEbene = 0; ebeneFrei(el); }, 1400 + (i || 0) * 110 + 900);   /* Auftritt 1,3 s + Staffel + Vorlauf beim Bereichswechsel */
  }
  document.addEventListener('animationend', function (e) { var el = e.target; if (el && el.__swEbene && /-u$/.test(e.animationName)) ebeneFrei(el); }, true);
  function an(el, dir, i) {
    if (el.__swStill && performance.now() - el.__swStill < 400) { el.__swStill = 0; return; }   /* beim Neuzeichnen dazugekommen und gleich im Bild: steht ruhig */
    el.__swStill = 0;
    /* schon ruhig an seinem Platz (Rückfall nach 1,2 s): nicht ein zweites Mal von vorn (Flackern, Robert 06.12.2026) */
    if (el.classList.contains('sw-da') && (el.classList.contains('sw-ruhig') || el.__swFall)) return;
    /* beim Bereichswechsel Richtung des Klicks und Vorlauf (der alte Inhalt geht zuerst hinaus) je Stück, aus window.__swW (reception.js abflug);
       früher als Variablen am Wurzelelement, deren Entfernen nach 1,4 s die ganze Seite neu berechnete (FLUESSIG.md) */
    /* Stück mit Foto wartet deckend: es kommt von der Seite, auf der es wartet (aus() merkt sie sich), sonst spränge es im ersten Bild um 96 px */
    var W = window.__swW, imW = W && performance.now() < W.bis, d = imW ? W.dir : (el.classList.contains('sw-foto') ? (el.__swSeite || 1) : dir);
    if (imW && W.vor) el.style.setProperty('--sw-vor', Math.max(0, Math.round(W.vor - (performance.now() - W.t0))) + 'ms'); else el.style.removeProperty('--sw-vor');   // gemessen ab dem Klick
    if (el.classList.contains('nl-held')) { if (!el.classList.contains('nl-auftritt')) { el.style.setProperty('--held-vor', '0s'); el.classList.add('nl-auftritt'); } return; }
    if (el.classList.contains('re-auf') && !el.hasAttribute('data-sw')) { if (el.classList.contains('wk-da')) return; el.style.setProperty('--wk-dir', d); el.style.setProperty('--wk-i', i); unscharf(el, i); el.classList.add('wk-da'); return; }
    el.style.setProperty('--sw-dir', d); el.style.setProperty('--i', i);
    el.classList.remove('sw-ruhig'); if (el.hasAttribute('data-swk')) unscharf(el, i);
    el.classList.add('sw-da');
  }
  function aus(el) {
    if (el.classList.contains('nl-held')) { el.classList.remove('nl-auftritt'); return; }
    var r = el.getBoundingClientRect(); el.__swSeite = r.bottom <= 0 ? -1 : 1; el.style.setProperty('--sw-dir', el.__swSeite); el.style.setProperty('--wk-dir', el.__swSeite);   /* Wartestand auf der Seite, auf der es das Bild verlassen hat */
    el.__swFall = false; el.classList.remove('sw-da', 'sw-ruhig', 'sw-u', 'wk-da'); el.style.removeProperty('--sw-vor'); ebeneFrei(el);
  }
  /* Stücke mit Foto (Oberchat 06.12.2026, «aus dem Nichts»): deckend im Wartestand (schweben.css .sw-foto), sie spielen, sobald sie ins Bild ragen */
  function foto(el) { if (!el.classList.contains('nl-held') && !el.classList.contains('sw-foto') && el.querySelector('img')) el.classList.add('sw-foto'); }
  var WK = !ruhig && hat && window.Wiederkehr ? Wiederkehr({ an: an, aus: aus, sofort: function (el) { return el.classList.contains('sw-foto'); } }) : null;
  function beobachte(el, still) { foto(el); if (!WK || BEOB.has(el)) return; if (still) el.__swStill = performance.now(); BEOB.add(el); WK.beobachte(el); }
  function aufraeumen() { BEOB.forEach(function (el) { if (!el.isConnected) { WK.lass(el); BEOB.delete(el); } }); }
  window.SW_WK = { beobachte: beobachte, unscharf: unscharf, an: !!WK };
  function arm() { offen = performance.now() + 1500; }
  ['click', 'keydown', 'hashchange', 'popstate'].forEach(function (e) { addEventListener(e, function (ev) { if (e !== 'keydown' || ev.key === 'Enter') arm(); }, true); });
  function tag(el, art, i) {
    if (el.hasAttribute('data-sw') || el.hasAttribute('data-swz')) return null;
    el.setAttribute(art === 'n' ? 'data-swz' : 'data-sw', art === 'z' ? 'z' : '1'); foto(el);
    var W = window.__swW; if (W && performance.now() < W.bis) el.style.setProperty('--sw-dir', W.dir);   /* Bereichswechsel: wartet schon auf der Seite, von der es kommt */
    el.style.setProperty('--i', i || 0);
    return el;
  }
  /* Prüfung 07.12.2026 reception-F48: nach einem Einfügen wird nur in den neuen Teilen gesucht (früher vier Suchen über das ganze Dokument je Einfügen) */
  function lauf(wurzeln) {
    plan = 0;
    var jetzt = performance.now() <= offen || !erst, neu = [];
    var R = wurzeln && wurzeln.length ? wurzeln : [document];
    var nimm = function (sel, art, reihe) {
      if (!sel) return;
      var nimmEins = function (x) {
        if (x.hasAttribute('data-sw') || x.hasAttribute('data-swz')) return;
        var t = tag(x, art, reihe ? Math.min(Array.prototype.indexOf.call(x.parentNode.children, x), 8) : 0);
        if (t) neu.push(t);
      };
      R.forEach(function (r) { if (r !== document && r.isConnected && r.matches(sel)) nimmEins(r); if (r.querySelectorAll) r.querySelectorAll(sel).forEach(nimmEins); });
    };
    var kach = []; nimm(B, '1', false); var nb = neu.length; nimm(K, '1', true); kach = neu.slice(nb); kach.forEach(function (x) { x.setAttribute('data-swk', ''); }); nimm(Z, 'z', true); nimm(N, 'n', true);
    if (WK) { aufraeumen(); var w0 = document.querySelector(wurzel); if (w0) [].forEach.call(w0.querySelectorAll(':scope > .nl-held'), function (h) { beobachte(h, !h.classList.contains('nl-auftritt')); }); }
    if (!neu.length) return;
    if (!erst) { erst = true; offen = performance.now() + 1500; }
    if (ruhig || !hat || !jetzt) { neu.forEach(function (x) { x.classList.add('sw-da'); if (!ruhig) x.classList.add('sw-ruhig'); beobachte(x, true); }); return; }
    if (WK) { neu.forEach(function (x) { beobachte(x, false); }); }
    else { neu.forEach(function (x) { x.classList.add('sw-da'); }); return; }
    /* Rückfall (Robert 06.12.2026: nie eine leere Fläche): was nach 1,2 s im Bild steht und noch nicht gemeldet wurde (ein hohes Stück, das nur am unteren Rand
       hereinragt), kommt mit seinem gewohnten Auftritt aus dem Wartestand; vorher stand es mit einem Schlag 48 px höher da (Sprung, 06.12.2026) */
    setTimeout(function () { var h = innerHeight; neu.forEach(function (x) { if (x.classList.contains('sw-da') || x.__wkWartet || !x.isConnected) return; var r = x.getBoundingClientRect(); if (r.bottom > 0 && r.top < h && r.width) { x.style.removeProperty('--sw-vor'); x.__swFall = true; x.classList.add('sw-da'); } }); }, 1200);
  }
  function plane() { if (!plan) plan = requestAnimationFrame(lauf); }
  function los() {
    var w = document.querySelector(wurzel) || document.body;
    /* nur neue Elemente (hochzählende Zahlen ändern in jedem Bild nur Text) */
    /* neue Stücke werden vor dem ersten Zeichnen markiert (Beobachter läuft als Mikroaufgabe): vorher stand ein schwebendes Stück ein Bild lang sichtbar da,
       bevor es auf seinen Wartestand ging (Flackern, Robert 06.12.2026) */
    new MutationObserver(function (ms) {
      var r = [];
      for (var i = 0; i < ms.length; i++) for (var j = 0; j < ms[i].addedNodes.length; j++) { var n = ms[i].addedNodes[j]; if (n.nodeType === 1 && n.isConnected) r.push(n); }
      if (!r.length) return;
      if (plan) { cancelAnimationFrame(plan); plan = 0; r = [document]; }   // ein geplanter Gesamtlauf bleibt ein Gesamtlauf
      lauf(r);
    }).observe(w, { childList: true, subtree: true });
    lauf();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', los); else los();
})();
