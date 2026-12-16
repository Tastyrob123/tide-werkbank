/* Besucherbuch · TIDE: Zählung auf der Website (Unterbau, 06.12.2026; TIDE 13.12.2026). Kopie von messung.js des Culinarium Hannover (Besucherbuch), Ereignisse von TIDE.
   Liegt im Worker unter /_unterbau/messung.js; jede Seite der Website bekommt vor </body> <script src="/_unterbau/messung.js" defer></script>
   (eingesetzt beim Vorbereiten der Website für Cloudflare Pages und bei jeder Veröffentlichung aus Edit website, website.js zaehlerEinsetzen).

   Je Seite geht eine Zeile an /tide-werkbank/werkzeuge/api/registre (Worker, zaehlung.js):
       r1 <seitenaufruf> <datei> <sprache> <geraet> <sekunden> <ereignisse|-> <herkunft|->
   einmal beim Öffnen (0 Sekunden), bei jedem gezählten Klick und beim Verlassen (Sekunden, in denen die Seite sichtbar war).
   Ohne Cookie und ohne Kennung im Gerät: «seitenaufruf» ist eine Zufallsfolge, die nur in dieser Variablen lebt und mit der Seite endet.
   Dass die Seiten eines Besuchs zusammenfinden, Land und Ort bestimmt der Worker aus der Verbindung; die Adresse speichert er nicht.
   «herkunft» ist nur der Name der Website, von der der Gast kam (zum Beispiel l.instagram.com), nie die ganze Adresse.
   «sprache» ist die Sprache des Browsers, sonst «xx».
   Nicht gezählt: automatische Browser (Prüfläufe), Seiten im Rahmen (Edit website, Vorschauen), die Werkzeuge, Wahl- und Vorschauseiten, film.html
   und Geräte mit der Marke «catgun-nicht-zaehlen» im localStorage (setzt die Anmeldung zu den Werkzeugen: das Team des Hauses zählt nicht mit).

   Ereignisse (Schlüssel wie in allen Häusern, Bedeutung bei TIDE wie registre.py und registre/OFFEN-TIDE.md, Entscheidung 1):
     anruf   Zimmer angefragt: Formular «Anfrage» (kontakt.html, form#af) mit der Art «Zimmer» abgeschickt
     route   Tisch angefragt: dasselbe Formular mit der Art «Tisch» abgeschickt
   Gezählt wird nur ein Absenden, das die Website annimmt (Name und Kontakt ausgefüllt, Falle «website» leer, wie assets/tide.js).
   mail und chat kommen bei TIDE nicht vor (kein belegter Weg). */
(function () {
  'use strict';
  var n = navigator, d = document, w = window;
  if (w.__registre || !n.sendBeacon || n.webdriver || w.self !== w.top) return;
  try { if (w.localStorage.getItem('catgun-nicht-zaehlen') === '1') return; } catch (e) { /* privat: zählt normal */ }
  var teile = location.pathname.split('/'), datei = teile.pop() || 'index.html';
  if (/^[a-z0-9-]{1,55}$/.test(datei)) datei += '.html';   /* Cloudflare Pages zeigt /zimmer statt /tide-werkbank/werkzeuge/zimmer.html */
  if (teile.length > 1 && teile[1]) return;   /* nur Seiten an der Wurzel: Werkzeuge und Unterordner zählen nie */
  if (!/^[a-z0-9-]{1,60}\.html$/.test(datei) || /wahl|varianten|^vorschau|^404|^film/.test(datei)) return;
  w.__registre = 1;
  var SPRACHEN = ' en tl de fr it nl es pt fi zh ja ko ar he ru ';   /* fi: Finnisch (registre-F16) */
  var sp = String(n.language || 'en').slice(0, 2).toLowerCase();
  if (sp === 'fi' && /^fil/i.test(n.language || '')) sp = 'tl';   /* Filipino (fil) wie Tagalog */
  if (SPRACHEN.indexOf(' ' + sp + ' ') < 0) sp = 'xx';
  var breit = function (px) { return !!(w.matchMedia && w.matchMedia('(max-width:' + px + 'px)').matches); };
  var geraet = breit(700) ? 'handy' : breit(1060) ? 'tablet' : 'rechner';
  var her = '-';
  try { var r = d.referrer ? new URL(d.referrer).hostname.toLowerCase() : ''; if (r && r !== location.hostname && /^[a-z0-9.-]{3,60}$/.test(r)) her = r; } catch (e) {}
  var pv, war, liste, sichtbar, seit, gesendet;
  function neu() {
    pv = (Math.random().toString(36) + '000000').slice(2, 8);
    war = {}; liste = []; sichtbar = 0; gesendet = '';
    seit = d.visibilityState === 'hidden' ? 0 : Date.now();
    sende();
  }
  function sek() { return Math.min(1800, Math.round((sichtbar + (seit ? Date.now() - seit : 0)) / 1000)); }
  function sende() {
    var zeile = 'r1 ' + pv + ' ' + datei + ' ' + sp + ' ' + geraet + ' ' + sek() + ' ' + (liste.length ? liste.join(',') : '-') + ' ' + her;
    if (zeile === gesendet) return;
    gesendet = zeile;
    try { n.sendBeacon('/tide-werkbank/werkzeuge/api/registre', zeile); } catch (e) {}   /* wartet auf keine Antwort */
  }
  function zaehle(was) {
    if (war[was]) return;
    war[was] = 1; liste.push(was);
    sende();
  }
  function weg() { if (seit) { sichtbar += Date.now() - seit; seit = 0; } sende(); }
  neu();
  d.addEventListener('visibilitychange', function () { if (d.visibilityState === 'hidden') weg(); else if (!seit) seit = Date.now(); });
  w.addEventListener('pagehide', weg);
  w.addEventListener('pageshow', function (e) { if (e.persisted) neu(); });   /* zurück aus dem Seitenspeicher des Browsers: neuer Aufruf */

  d.addEventListener('submit', function (e) {
    var f = e.target; if (!f || f.id !== 'af' || !f.elements) return;
    var el = f.elements, wert = function (n) { return el[n] && typeof el[n].value === 'string' ? el[n].value.trim() : ''; };
    if (wert('website') || !wert('name') || !wert('kontakt')) return;
    var a = f.getAttribute('data-gewaehlt');
    if (a === 'zimmer') zaehle('anruf');
    else if (a === 'tisch') zaehle('route');
  }, true);
})();
