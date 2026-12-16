/* Sticker editor · Auftritte im neuen Look (Robert 05.12.2026: «… mir fehlt da dieser luxuriöse Effekt, dass die Sachen hochgeschwebt kommen, die Texte
   hochrollen, die Dinger rein … auf der ganzen Seite überall»).
   feder.js bewegt die Stücke der alten Ansichten (Kacheln, Sticker, Listen). Hier kommt dazu, was der neue Look gebracht hat:
   - Titel (gross in der Kopfkarte, Zwischentitel der Abschnitte): die Wörter rollen einzeln von unten aus einer Maske hoch, gestaffelt 70 ms.
   - Kopfkarte: Zeile über dem Titel, Satz und Knöpfe steigen gestaffelt herauf, das Foto zoomt von 1,08 auf 1.
   - Tafeln, Ateliers, «Make your own sticker»: schweben mit derselben Feder wie feder.js (2,7 s) herein, sobald sie am unteren Rand auftauchen.
   Jede Ansicht spielt das einmal, beim ersten Zeigen. Was eine Ansicht danach neu zeichnet (Bereich gewählt, gespeichert), steht sofort still.
   prefers-reduced-motion: nichts bewegt sich. Nur translate und scale, Gestaltung in auftritt.css. */
(function () {
  'use strict';
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var ARTEN = [
    ['t', '#start .nl-held h1, #start .nl-stitel h2'],
    ['a', '#start .nl-held .nl-hi > :not(h1)'],
    ['z', '#start .nl-held .nl-hfoto'],
    ['k', '#start .sk-eigen, #start .nl-start-ende .nl-wdt, #start .nl-sneu, #start .sk-ateliers > .sk-atelier, #start .nl-stitel .nl-snr']
  ];
  /* Wiederkehr (06.12.2026): wie feder.js über die Vorlage wiederkehr.js, jedes Mal beim Eintritt, nach unten und nach oben, Richtung --wk-dir */
  var unscharf = 0;
  function aus(el) {
    clearTimeout(el.__fdUhr);
    if (el.classList.contains('fd-blur') && el.classList.contains('da') && !el.classList.contains('gespielt')) unscharf = Math.max(0, unscharf - 1);
    el.classList.remove('da', 'gespielt', 'fd-blur');
  }
  function an(el, dir, i) {
    if (el.closest('[data-sk-bereit]')) return;   // vorbereitete Ansicht (karten.js bereite): Auftritt erst nach dem Tausch
    var still = el.__fdStill && performance.now() - el.__fdStill < 500; el.__fdStill = 0;
    if ((window.SKUebergang && SKUebergang.ruhig && SKUebergang.ruhig()) || still) { el.classList.add('da', 'gespielt'); return; }   // beim Ankommen steht alles schon (06.12.2026)
    clearTimeout(el.__fdUhr); el.classList.remove('gespielt');
    el.style.setProperty('--wk-dir', dir); el.style.setProperty('--i', i);
    if (el.hasAttribute('data-fd-t')) zeilen(el);
    if (el.hasAttribute('data-fd-k')) { var b = unscharf < 4; el.classList.toggle('fd-blur', b); if (b) unscharf++; }
    el.classList.add('da');
    if (el.parentElement && !el.parentElement.hasAttribute('data-fd-schon')) el.parentElement.setAttribute('data-fd-schon', Date.now());
    el.__fdUhr = setTimeout(function () { if (el.classList.contains('fd-blur')) unscharf = Math.max(0, unscharf - 1); el.classList.add('gespielt'); }, 2900 + i * 110);   // längster Auftritt: Titel 1,4 s + 6 Zeilen × 110 ms, Foto 1,8 s
  }
  var io = window.SKWiederkehr(an, aus);

  /* Zeilen eines Titels: Wörter derselben Zeile rollen zusammen, jede weitere Zeile 80 ms später (Bewegungsvorgabe 06.12.2026) */
  function zeilen(el) {
    var oben = null, z = -1;
    [].forEach.call(el.querySelectorAll('.fd-w'), function (w) { var t = w.offsetTop; if (oben === null || Math.abs(t - oben) > 4) { z++; oben = t; } w.firstChild && w.firstChild.style && w.firstChild.style.setProperty('--z', Math.min(z, 6)); });
  }

  /* Wörter eines Titels in Masken legen; Zeichen (svg) und andere Kinder bleiben, wie sie sind */
  function woerter(el) {
    var w = 0, gehe = function (k) {
      [].slice.call(k.childNodes).forEach(function (n) {
        if (n.nodeType === 1) { if (!/^(svg|i|img)$/i.test(n.tagName)) gehe(n); return; }
        if (n.nodeType !== 3 || !n.nodeValue.trim()) return;
        var f = document.createDocumentFragment();
        n.nodeValue.split(/(\s+)/).forEach(function (s) {
          if (!s) return;
          if (/^\s+$/.test(s)) { f.appendChild(document.createTextNode(s)); return; }
          var m = document.createElement('span'), i = document.createElement('span');
          m.className = 'fd-w'; i.textContent = s; i.style.setProperty('--w', Math.min(w++, 10)); m.appendChild(i); f.appendChild(m);
        });
        n.parentNode.replaceChild(f, n);
      });
    };
    gehe(el);
  }

  /* Die Trennstellen stehen vor dem ersten Auftritt. Das längste Teilwort bestimmt die Schriftgrösse. */
  function passe(el) {
    var cw = el.clientWidth; if (!cw) return;
    el.style.removeProperty('font-size');
    var mx = 0; [].forEach.call(el.querySelectorAll('.fd-w'), function (w) { mx = Math.max(mx, w.offsetWidth); });
    if (mx > cw) el.style.setProperty('font-size', Math.floor(parseFloat(getComputedStyle(el).fontSize) * cw / mx) + 'px', 'important');
  }
  var passeRO = window.ResizeObserver ? new ResizeObserver(function (l) { l.forEach(function (e) { var el = e.target, cw = el.clientWidth; if (el._passeB === cw) return; el._passeB = cw; requestAnimationFrame(function () { passe(el); }); }); })   /* nur bei neuer Breite, nach dem Malen: keine RO-Schleife */ : null;
  if (document.fonts) document.fonts.ready.then(function () { document.querySelectorAll('.nl-held h1[data-fd-t]').forEach(passe); });

  function markiere() {
    var s = document.getElementById('start'); if (s && !s.classList.contains('bereit')) return;
    ARTEN.forEach(function (p) {
      document.querySelectorAll(p[1]).forEach(function (el) {
        if (el.hasAttribute('data-fd-' + p[0]) || el.closest('[data-fd]')) return;
        el.setAttribute('data-fd-' + p[0], '');
        /* die allgemeine Bewegung der Oberfläche (oberflaeche/bewegung.js, Wörter steigen ohne Maske) hier nicht doppelt: ihre Wörter zurück in Text */
        if (el.hasAttribute('data-wo-bw-art')) {
          el.querySelectorAll('.wo-w').forEach(function (w) { w.replaceWith(document.createTextNode(w.textContent)); }); el.normalize();
          el.removeAttribute('data-wo-bw'); el.removeAttribute('data-wo-bw-art'); el.classList.remove('wo-zl', 'wo-bw-da');
        }
        el.setAttribute('data-wo-bw-nie', '');
        /* neu gezeichnet in einer Ansicht, die schon gespielt hat: steht still */
        var schon = el.parentElement && +el.parentElement.getAttribute('data-fd-schon'); if (schon && Date.now() - schon > 800) el.__fdStill = performance.now();
        if (p[0] === 't') {
          woerter(el);
          if (el.matches('.nl-held h1')) { passe(el); if (passeRO) passeRO.observe(el); }
        }
        io.beobachte(el);
      });
    });
  }
  /* Ansicht wieder gezeigt (start.js, 06.12.2026): Titel, Kopfzeilen, Foto und Tafeln spielen den Auftritt bei jedem Besuch, auch zurück zur Übersicht */
  window.SKAuftritt = { wieder: function (wurzel) {
    if (!wurzel) return;
    wurzel.querySelectorAll('[data-fd-t],[data-fd-a],[data-fd-z],[data-fd-k]').forEach(function (el) { io.neu(el); });
  } };
  /* Stücke der gemeinsamen Bewegung der Oberfläche (oberflaeche/bewegung.js, z. B. Zwischentitel im Editor): sie spielte nur einmal. Hier kommen sie mit
     auf die Wiederkehr: beim Eintritt wo-bw-da mit Richtung und Staffel, ganz aus dem Bild zurück auf den Anfang (06.12.2026). */
  var wo = window.SKWiederkehr(function (el, dir, i) {
    if (window.SKUebergang && SKUebergang.ruhig && SKUebergang.ruhig()) return;
    var art = el.getAttribute('data-wo-bw-art'); if (art) el.setAttribute('data-wo-bw', art);
    el.style.setProperty('--wk-dir', dir); el.style.setProperty('--wo-bw-i', i); el.classList.add('wo-bw-da');
  }, function (el) { var art = el.getAttribute('data-wo-bw-art'); if (art) { el.setAttribute('data-wo-bw', art); el.classList.remove('wo-bw-da'); } });
  function woMit() { document.querySelectorAll('[data-wo-bw-art]:not([data-wk])').forEach(function (el) { el.setAttribute('data-wk', ''); wo.beobachte(el); }); }
  /* sticker-F73 (Prüfung 07.12.2026): statt jede Sekunde das ganze Dokument zu durchsuchen, nur wenn etwas dazukommt (gebündelt, 300 ms), und einmal nach dem Laden */
  var woUhr = 0; function woBald() { if (!woUhr) woUhr = setTimeout(function () { woUhr = 0; woMit(); }, 300); }
  new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { if (ms[i].addedNodes.length && !(ms[i].target.closest && ms[i].target.closest('#wirt'))) { woBald(); return; } } }).observe(document.documentElement, { childList: true, subtree: true });
  woBald(); addEventListener('load', woBald);
  var plan = 0;
  function los() {
    var w = document.getElementById('start') || document.body;
    new MutationObserver(function () { if (!plan) plan = requestAnimationFrame(function () { plan = 0; markiere(); }); }).observe(w, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    markiere();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', los); else los();
})();
