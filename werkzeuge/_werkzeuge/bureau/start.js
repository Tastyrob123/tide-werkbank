/* Edit website · erstes Skript im Seitenkopf (Robert 05.12.2026: «wird der Bildschirm so komplett schwarz … smooth, elegante Übergänge»).
   Klasse ws-js sofort (der Inhalt rechts wartet ausgeblendet, bis die Bilder im ersten Bild da sind) und gemerkter Zustand der Seitenleiste vor dem ersten Bild,
   damit sie sofort an ihrer Stelle steht. Hier statt im Seitenkopf, weil online keine eingebetteten Skripte laufen dürfen. Ohne Skript bleibt alles sichtbar. */
'use strict';
(function (d) {
  d.classList.add('ws-js');
  try {
    var q = new URLSearchParams(location.search).get('leiste');
    if (q === 'zu' || (!q && (window.CG_LS || localStorage).getItem('cg-leiste') === 'zu')) d.classList.add('dx-leiste-zu');
  } catch (e) { if (/[?&]leiste=zu\b/.test(location.search)) d.classList.add('dx-leiste-zu'); }
  setTimeout(function () { if (document.body) document.body.classList.add('ws-bereit'); }, 4000);   // Sicherung: nie länger als 4 s ohne Inhalt
  /* Werkzeugwechsel ohne dunklen Moment (Robert 05.12.2026, Vorlage Guests): html.auftakt hält den Seitenübergang an, bis der Inhalt da ist (website.js nimmt sie mit ws-bereit weg),
     höchstens 2,5 s; pagereveal merkt, ob die Seite mit dem Übergang kam. */
  d.classList.add('auftakt');
  setTimeout(function () { d.classList.remove('auftakt'); }, 2500);
  addEventListener('pagereveal', function (e) { if (e.viewTransition) d.classList.add('nl-vt'); });
})(document.documentElement);
/* bureau-F46 (Prüfung 07.12.2026): die zwei Skripte, die vorher eingebettet im Seitenkopf standen, laufen von hier (online gilt script-src 'self').
   Leistung 29.10.2026: die Daten der Übersicht sofort und zugleich holen, während Stil und Skripte noch laden (website.js nimmt sie einmal auf). */
window.__vorab = {};
/* bureau-F26: online (Modul «bureau» im Worker) unter /tide-werkbank/werkzeuge/_werkzeuge/bureau/api/…, wie website.js X() */
var vor = (window.HAUS_UNTERBAU && (window.HAUS_UNTERBAU.module || []).indexOf('bureau') >= 0) ? '/tide-werkbank/werkzeuge/_werkzeuge/bureau' : '';
[vor + '/tide-werkbank/werkzeuge/api/x/website/haus/catgun', vor + '/tide-werkbank/werkzeuge/api/x/website/stand/catgun'].forEach(function (w) {
  try {
    var abruf = fetch(w, { cache: 'no-store' });
    // Beim schnellen Wegwechsel läuft website.js möglicherweise noch nicht.
    abruf.catch(function () {});
    window.__vorab[w] = abruf;
  } catch (e) { /* website.js holt selbst */ }
});
/* Name im Titel aus WO_HAUS.namen (die eine Stelle), sobald das Kleid geladen ist */
document.addEventListener('DOMContentLoaded', function () { try { if (window.WO_HAUS) document.title = (WO_HAUS.namen.website || 'Edit website') + ' · ' + WO_HAUS.name; } catch (e) { /* Titel bleibt */ } });
