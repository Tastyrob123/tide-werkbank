/* Menus & price lists · KINILAW. Die Zeilen der Liste kommen seit der Bewegungsvorgabe (Oberchat 06.12.2026) aus einflug.js. */

/* Empfang (carte.css): die Karten links und ihr Foto bewegen sich nur beim ersten Erscheinen. Ist der Auftakt durch (html.auftakt-da), läuft der
   Empfang knapp 2 s; danach html.cg-ruhig, damit ein Kartenwechsel die Leiste ruhig neu zeichnet. Das Farbfeld im Design-Fenster füllt sich nur
   beim ersten Öffnen von links (html.cg-farben-erst für 2 s), bei jedem weiteren Klick steht es still. */
(function () {
  'use strict';
  var H = document.documentElement;
  var ruhe = function () { setTimeout(function () { H.classList.add('cg-ruhig'); }, 1200); };
  if (H.classList.contains('auftakt-da') || !H.classList.contains('auftakt')) ruhe();
  else new MutationObserver(function (m, o) { if (H.classList.contains('auftakt-da')) { o.disconnect(); ruhe(); } }).observe(H, { attributes: true, attributeFilter: ['class'] });
  var farbe = false;
  new MutationObserver(function (m, o) {
    if (farbe || !document.querySelector('#gst:not([hidden]) .gst-farben')) return;
    farbe = true; o.disconnect();
    H.classList.add('cg-farben-erst');
    setTimeout(function () { H.classList.remove('cg-farben-erst'); }, 1300);
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
})();
