/* Menus & price lists · KINILAW — Seitenleiste im ersten Bild (Oberchat 05.12.2026, Vorlage Guests wechsel/html-schnipsel.html).
   Steht direkt nach <aside id="rand"> und zeichnet die Leiste, bevor die Seite zum ersten Mal erscheint (index.html: <link rel="expect" href="#rand-da">).
   Wege, Untertitel von Menus und die Unterpunkte kommen aus dem letzten Besuch (carte.js rand() merkt sie in sessionStorage), sonst aus dem Kleid.
   Über das Tor (127.0.0.1:9800) führen die Wege relativ unter derselben Adresse. carte.js füllt die Leiste danach mit den Daten (CG_LEISTE.fuelle). */
(function () {
  'use strict';
  var el = document.getElementById('rand'); if (!el || !window.CG_LEISTE) return;
  var H = window.WO_HAUS || {}, N = H.namen || {}, P = H.ports || {};
  var lokal = /^(127\.0\.0\.1|localhost)$/.test(location.hostname), tor = lokal && !window.SCH_DIREKT && !Object.keys(P).some(function (k) { return String(P[k]) === location.port; });
  var weg = function (u) { return tor ? String(u || '').replace(/^https?:\/\/(127\.0\.0\.1|localhost):\d+/, '') : (u || ''); };
  var m = null; try { m = JSON.parse(sessionStorage.getItem('carte-leiste') || 'null'); } catch (e) { m = null; }
  var wege = {};
  Object.keys(H.wege || {}).forEach(function (k) { if (k !== 'karten') wege[k] = weg(H.wege[k]); });
  if (m && m.wege) Object.keys(m.wege).forEach(function (k) { wege[k] = weg(m.wege[k]); });
  var z = location.hash.slice(1), jetzt = !z || z === 'uebersicht' ? 'data-akt="ueber"' : 'data-z="' + z + '"';
  var unter = m && m.unter ? m.unter.map(function (u) { return { attr: u[0], text: u[1], an: u[0] === jetzt }; }) : null;
  CG_LEISTE.fuelle(el, CG_LEISTE.html({ wege: wege, menus: m && m.menus, imWerkzeug: true, rot: !!(m && m.rot), haus: m && m.haus, name: N.karten, stube: N.zentrale, unter: unter }));
})();
