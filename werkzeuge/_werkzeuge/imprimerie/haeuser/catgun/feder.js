/* Hereinschweben nach der Uhr für Print & feed (Kern aus der Vorlage) (16.10.2026), gehört zu feder.css. Ersetzt schweben.js (Scroll-Zeitachse).
   Markiert Bühnen, Kacheln, Monatszeilen und Blätter mit data-fd; sobald eines am unteren Rand auftaucht (IntersectionObserver), bekommt es .da.
   Alles, was im selben Augenblick auftaucht, ist eine Gruppe: Staffel 100 ms in Lesereihenfolge. Nach dem Auftritt .gespielt (bleibt ruhig). */
(function () {
  'use strict';
  if (!('IntersectionObserver' in window) || !window.Wiederkehr || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var SEL = '#start .ms-bue, #startWochen>.wo, #startAbteilungen>.wo, #abListe>.wo, .ev-monat__kopf, .ev-raster>.wo, #msNewsletter .ms-wochen>.wo,'
    + ' #startZuletzt>.stueck, #bibliothek>.stueck, .fg-abt__kopf, .fg-abt .stueck, #arten>.stueck, .mit-foto'
    /* Effekte-Standard 23.11.2026 (Print & feed): auch die Teile, die noch stillstanden */
    + ', #hiRaster>.stueck, #nlRaster>.stueck, #fotoRaster>.fo, #msMarke .mb>.mb__p, #msMarke .mb-livre';
    /* imprimerie-F24 (Robert 09.12.2026 über den Oberchat): «House pieces» erscheint ohne Hereinschweben. Die 75 Karten und Gruppenzeilen standen hier
       (#hsListe>.hs-zeile, #hsListe .hs-raster>.stueck, Mac 23.11.2026); ihr Auftritt mit Unschärfe kostete beim Öffnen ein Bild über 60 ms in WebKit.
       Sie stehen jetzt vom ersten Bild an, wie im Stillstand. */
  /* Bewegung nach der gemeinsamen Vorgabe (Robert 06.12.2026 über den Oberchat, bewegung.css): ein Stück kommt, sobald 15 % davon im Bild sind,
     Staffel 110 ms, höchstens 770 ms (--i bis 7); Unschärfe nur bei höchstens zwölf Stücken, die gerade spielen (window.__nlBlur, laden.js zählt mit).
     «gespielt» erst, wenn auch der Bildzoom (1,8 s) und die Farbfelder (1,4 s nach höchstens 800 ms) fertig sind.
     Wiederkehr (Robert 06.12.2026: «Ich will, dass es in beide Richtungen immer wieder passiert. Egal wie oft ich hoch oder runter scrolle»): jedes Stück
     spielt bei jedem Eintritt neu, nach unten und nach oben (Vorlage wiederkehr.js); ganz aus dem Bild geht es auf den Anfang zurück. Beim Scrollen nach
     oben kommt es von oben (--wk-dir: -1). Übersicht und Bereiche scrollen in #start .ms-haupt, der Editor im Fenster. */
  var blur = function () { return (window.__nlBlur = window.__nlBlur || { n: 0 }); };
  function an(el, dir, i) {
    if (!el.__fdBild) bildKarte(el);   // Bilder erst nach dem Markieren gesetzt (Zuletzt, Stücke des Hauses)
    el.style.setProperty('--i', i); el.style.setProperty('--wk-dir', dir);
    var b = blur(), mit = b.n < 12; el.classList.toggle('fd-klar', !mit); if (mit) { b.n++; el.__fdBlur = 1; }
    el.classList.remove('gespielt'); el.classList.add('da');
    clearTimeout(el.__fdT); el.__fdT = setTimeout(function () { if (el.__fdBild) ganz(el); else el.classList.add('gespielt'); frei(el); }, 2300 + i * 110);
  }
  function frei(el) { if (el.__fdBlur) { el.__fdBlur = 0; var b = blur(); b.n = Math.max(0, b.n - 1); } }
  function aus(el) { clearTimeout(el.__fdT); frei(el); el.classList.remove('da', 'gespielt', 'fd-klar'); if (!el.__fdBild) bildKarte(el); else teile(el); if (el.__fdBild) nahNeu(el); }
  /* Karten mit Bild (Oberchat 07.12.2026, Klarstellung zum Auftrag Leerbleiben): «Das Bild ist ab dem ersten Bild voll sichtbar und zoomt nur. Einblenden,
     Steigen und Unschärfe laufen auf Rahmen, Text und Knöpfen der Karte, mit gleichem Weg und gleicher Dauer.» Bisher blendete die ganze Karte von Deckkraft 0
     ein, die Fotos kamen dabei aus dem Nichts (fluss.js: 96 in House pieces, 29 in Photos).
     - Die Karte steigt und wächst wie bisher als Ganzes (48 px, .94 → 1, 1,3 s, gleiche Kurve und Staffel); die Bilder sitzen fest an ihrem Platz.
     - Teile ohne Bild (Name, Format, Satz, Knöpfe) blenden ein wie bisher die Karte, mit Unschärfe, wenn die Karte sie hat (data-fd-t).
     - Der Rahmen (Verlauf, Farbe, Rand, Schatten, Milchglas) liegt während des Auftritts in einer eigenen Schicht (::before, fd-teil) und blendet genauso ein.
       Seine Werte liest teile() aus der Karte selbst, jedes Mal, wenn sie auf den Anfang geht; nach dem Auftritt trägt die Karte ihn wieder selbst (Überfahren wie bisher).
     - Karten, die ihren Inhalt beschneiden (Photos: overflow hidden), haben keine solche Schicht; ihr Schatten blendet in der Karte ein (fd-schein). */
  var BILD = 'img, .papier, .wo__bild, .fg-abt__foto, [style*="background-image"]';   // .papier: gesetzte Vorschauen (Blatt) zählen wie Fotos
  function bildKarte(el) {
    if (!el.querySelector(BILD)) return;
    el.__fdBild = 1; el.classList.add('fd-bild');
    teile(el); nahNeu(el);
  }
  /* Nah-Zone: weit weg bleibt die Karte unsichtbar wie bisher (nichts steht halb fertig ausserhalb des Bildes); 600 px vor dem Rand des Kastens stehen Bild und
     Platz der Karte schon da (fd-nah), bevor sie ins Bild kommt, Rahmen und Schrift warten auf ihren Auftritt. So kommt kein Foto aus dem Nichts. */
  var nahS = null, nahE = null;
  function nahIo(el) {
    var imStart = !!el.closest('#start');
    if (imStart && nahS) return nahS; if (!imStart && nahE) return nahE;
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) e.target.classList.add('fd-nah'); else if (!e.target.classList.contains('da')) e.target.classList.remove('fd-nah'); }); },
      { root: imStart ? document.querySelector('#start .ms-haupt') : null, rootMargin: '600px 0px 600px 0px', threshold: 0 });
    if (imStart) nahS = io; else nahE = io; return io;
  }
  function nahNeu(el) { var io = nahIo(el); el.classList.remove('fd-nah'); io.unobserve(el); io.observe(el); }
  function teile(el) {
    [].forEach.call(el.children, function (k) { if (k.matches(BILD) || k.querySelector(BILD)) { k.setAttribute('data-fd-b', ''); k.removeAttribute('data-fd-t'); } else { k.setAttribute('data-fd-t', ''); k.removeAttribute('data-fd-b'); } });
    el.classList.add('fd-ruhe'); el.classList.remove('fd-teil', 'fd-schein');
    /* imprimerie-F24 (Prüfung 07.12.2026): die Rahmenwerte einer Karte ändern sich zwischen zwei Besuchen nicht. Gelesen wird je Karte einmal (getComputedStyle
       je Karte kostete beim Wechsel zu «House pieces» rund 50 ms), danach gelten die gemerkten Werte; neue Klassen der Karte (nl-hell, nl-frei) lesen neu. */
    var schl = el.className.replace(/\b(fd-\S+|da|gespielt)\b/g, '').replace(/\s+/g, ' ').trim();
    if (!el.__fdR || el.__fdR.schl !== schl) {
      var s = getComputedStyle(el), bf0 = s.backdropFilter || s.webkitBackdropFilter || 'none';
      el.__fdR = { schl: schl, bgi: s.backgroundImage, bgc: s.backgroundColor, bs: s.boxShadow, bw: s.borderTopWidth, bst: s.borderTopStyle, bc: s.borderTopColor, bf: bf0, ov: s.overflow, pos: s.position,
        rahmen: s.backgroundImage !== 'none' || s.backgroundColor !== 'rgba(0, 0, 0, 0)' || s.boxShadow !== 'none' || parseFloat(s.borderTopWidth) > 0 || bf0 !== 'none' };
    }
    var R = el.__fdR, st = el.style;
    if (R.rahmen && R.ov === 'visible') {
      if (R.pos === 'static') st.position = 'relative';
      st.setProperty('--fd-bgi', R.bgi); st.setProperty('--fd-bgc', R.bgc); st.setProperty('--fd-bs', R.bs);
      st.setProperty('--fd-bw', R.bw); st.setProperty('--fd-bst', R.bst); st.setProperty('--fd-bc', R.bc); st.setProperty('--fd-bf', R.bf);
      el.classList.add('fd-teil');
    } else if (R.rahmen) el.classList.add('fd-schein');
    requestAnimationFrame(function () { el.classList.remove('fd-ruhe'); });
  }
  /* nach dem Auftritt: der Rahmen kehrt ohne Übergang in die Karte zurück */
  function ganz(el) { el.classList.add('fd-ruhe', 'gespielt'); el.classList.remove('fd-teil', 'fd-schein'); void el.offsetWidth; requestAnimationFrame(function () { el.classList.remove('fd-ruhe'); }); }
  var wkS = null, wkE = null;
  var wk = function (el) {
    if (el.closest('#start')) return wkS || (wkS = Wiederkehr({ wurzel: document.querySelector('#start .ms-haupt'), an: an, aus: aus }));
    return wkE || (wkE = Wiederkehr({ wurzel: null, an: an, aus: aus }));
  };
  var io = { observe: function (el) { wk(el).beobachte(el); }, unobserve: function (el) { wk(el).lass(el); } };
  var KOPF = '.ms-haupt .ws-sb, .ms-haupt .ms-bue';   // Köpfe der Bereiche: Platz der Kachelreihe (nacht.js reiter)
  /* imprimerie-F24 (09.12.2026): bekommt eine Karte in einer versteckten Ansicht neue Klassen (nacht.js: nl-hell, nl-frei), werden ihre Rahmenwerte in einer
     Ruhezeit neu gelesen. Sonst las teile() sie beim Zeigen für jede Karte einzeln nach dem Schreiben (28 Stil-Neuberechnungen beim Wechsel zu «House pieces»). */
  var spaeter = [], spaeterAn = 0;
  function rahmenLesen(el) {
    var schl = el.className.replace(/\b(fd-\S+|da|gespielt)\b/g, '').replace(/\s+/g, ' ').trim();
    if (el.__fdR && el.__fdR.schl === schl) return;
    var weg = ['fd-teil', 'fd-schein'].filter(function (c) { return el.classList.contains(c); });   // gelesen wird wie in teile(): ohne die Schicht des Auftritts
    if (weg.length && !el.closest('[hidden]')) return;   // sichtbar mitten im Auftritt: teile() liest selbst
    weg.forEach(function (c) { el.classList.remove(c); });
    var s = getComputedStyle(el), bf0 = s.backdropFilter || s.webkitBackdropFilter || 'none';
    el.__fdR = { schl: schl, bgi: s.backgroundImage, bgc: s.backgroundColor, bs: s.boxShadow, bw: s.borderTopWidth, bst: s.borderTopStyle, bc: s.borderTopColor, bf: bf0, ov: s.overflow, pos: s.position,
      rahmen: s.backgroundImage !== 'none' || s.backgroundColor !== 'rgba(0, 0, 0, 0)' || s.boxShadow !== 'none' || parseFloat(s.borderTopWidth) > 0 || bf0 !== 'none' };
    weg.forEach(function (c) { el.classList.add(c); });
  }
  function spaeterLesen(el) {
    if (spaeter.indexOf(el) < 0) spaeter.push(el); if (spaeterAn) return; spaeterAn = 1;
    var los = window.requestIdleCallback || function (f) { return setTimeout(function () { f({ timeRemaining: function () { return 8; } }); }, 80); };
    los(function weiter(dl) { while (spaeter.length && dl.timeRemaining() > 3) rahmenLesen(spaeter.shift()); if (spaeter.length) los(weiter); else spaeterAn = 0; });
  }
  window.NL_FEDER = { spaeterLesen: spaeterLesen, neu: function (wurzel) {
    if (!wurzel) return;
    /* imprimerie-F24 (Prüfung 07.12.2026): Karten in versteckten Ansichten bleiben, wie sie sind (teile() las je Karte getComputedStyle, rund 40 ms je Wechsel);
       wird ihre Ansicht gezeigt, kommt sie hier mit dem nächsten Besuch an die Reihe */
    [].forEach.call(wurzel.querySelectorAll('[data-fd]'), function (el) { if (el.closest('.studio') || el.closest('[hidden]')) return; clearTimeout(el.__fdT);
      if (el.matches(KOPF) || el.querySelector('#msNav')) { io.unobserve(el); el.removeAttribute('data-fd'); aus(el); return; } aus(el); io.unobserve(el); io.observe(el); });
  } };
  function markiere() {
    var s = document.getElementById('start'); if (s && !s.classList.contains('bereit')) return;   // erst wenn die Startseite in einem Zug dasteht (start.js)
    /* Köpfe mit der Kachelreihe federn nicht als Ganzes (die Reihe bleibt beim Wechsel unter dem Mauszeiger, reiterwechsel.js); ihre Teile kommen über laden.js */
    document.querySelectorAll(SEL).forEach(function (el) { if (el.hasAttribute('data-fd') || el.matches(KOPF) || el.querySelector('#msNav')) return; el.setAttribute('data-fd', ''); bildKarte(el); io.observe(el); });
    /* Farbfelder füllen sich von links nach rechts, gestaffelt 90 ms (Muster Schlössli livre/buch.js), höchstens zwölf Schritte */
    document.querySelectorAll('.mb__farben').forEach(function (g) { if (g.hasAttribute('data-fd-farben')) return; g.setAttribute('data-fd-farben', ''); [].forEach.call(g.children, function (f, i) { f.style.setProperty('--j', Math.min(i, 12)); }); });
  }
  /* Editor am Handy (Mac 23.11.2026, Robert öffnet «Edit» auch am Handy): unter dem Blatt stehen die Platten (Brand kit, Vorlagen, Fotos, Gestalten).
     Sie schweben beim ersten Erscheinen herein, Farbfelder füllen sich von links; das Blatt selbst bewegt sich nie. Was später neu gezeichnet wird
     (jede Änderung zeichnet die Platte neu), steht sofort still: keine Bewegung bei jedem Speichern. Am Rechner steht alles im ersten Bild, also still. */
  /* 24.11.2026: die einzelnen Teile schweben, nicht die ganze Platte (bei flachen Stücken steht die Platte schon im ersten Bild, ihre Teile weiter unten nicht) */
  var SEL_ED = '.studio .links .tab.an > :not(#bausteine):not(.vorlagen):not(.fotos):not(.ablage), .studio .links #bausteine > :not(.bs-elemente):not(.bs-schriften),'
    + ' .studio .links .bs-elemente > *, .studio .links .bs-schriften > *, .studio .links .vorlagen > *, .studio .links .fotos > *, .studio .links .ablage > *, .studio .rechts .gruppe', edStart = 0;
  function markiereEditor() {
    var st = document.getElementById('start'); if (!document.querySelector('.studio') || (st && !st.hidden)) return;
    var jetzt = Date.now(); if (!edStart) edStart = jetzt;
    var still = innerWidth > 900 || jetzt - edStart > 5000;
    document.querySelectorAll(SEL_ED).forEach(function (el) {
      if (el.hasAttribute('data-fd') || el.closest('#flaeche')) return;
      el.setAttribute('data-fd', '');
      el.querySelectorAll('.farben').forEach(function (g) { g.setAttribute('data-fd-farben', ''); [].forEach.call(g.children, function (f, i) { f.style.setProperty('--j', Math.min(i, 12)); }); });
      if (still) el.classList.add('da', 'gespielt'); else io.observe(el);
    });
  }
  var plan = 0;
  function los() {
    /* imprimerie-F38 (Prüfung 07.12.2026): einmal je Bild, und nicht für Änderungen auf dem Blatt (#flaeche), die markiereEditor ohnehin auslässt */
    var edPlan = 0, ed = document.querySelector('.studio'); if (ed) new MutationObserver(function (ms) { if (edPlan) return; for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (!(t.closest && t.closest('#flaeche'))) { edPlan = requestAnimationFrame(function () { edPlan = 0; markiereEditor(); }); return; } } }).observe(ed, { childList: true, subtree: true });
    markiereEditor(); var w = document.getElementById('start') || document.body; new MutationObserver(function (ms) { if (plan) return;   /* imprimerie-F24 Runde 3: nur bei neuen Knoten oder einer neuen .mit-foto; Klassenwechsel der Goldknöpfe und Auftritte (jedes Bild) lösten sonst je Bild ein querySelectorAll über ganz #start aus (rund 10 ms) */
      for (var i = 0; i < ms.length; i++) { var r = ms[i]; if (r.type === 'childList' ? r.addedNodes.length : (r.target.classList && r.target.classList.contains('mit-foto') && !r.target.hasAttribute('data-fd'))) { plan = requestAnimationFrame(function () { plan = 0; markiere(); }); return; } } }).observe(w, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); markiere(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', los); else los();
})();
