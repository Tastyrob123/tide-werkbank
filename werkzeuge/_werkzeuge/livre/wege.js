/* Brand book · Wege zu den anderen Werkzeugen (Prüfung 23.11.2026, A1 Punkt 19: Knöpfe führten ins Leere, wenn ein anderes Werkzeug nicht lief).
   Läuft direkt nach kleid/catgun.js. Lokal zeigen die Knöpfe auf /tide-werkbank/werkzeuge/_werkzeuge/<werkzeug>/ dieses Servers: server.py leitet zum Prüfserver des
   Werkzeugs weiter, wenn er antwortet, sonst zeigt er eine ruhige Seite «… is not open on this computer». Online sind die Wege ohnehin relativ. */
(function () {
  var H = window.WO_HAUS;
  if (!H) return;
  /* 10.12.2026: auf dem eigenen Port (9803 oder einem freien Prüfport) bleiben die Wege aus kleid/catgun.js auf den Servern der anderen Werkzeuge
     (127.0.0.1:9801–9809), wie in den übrigen Werkzeugen (ead022f3, 1def030d). Über das Tor setzt das Kleid keine Ports, die Wege bleiben relativ. */
  /* livre-F61 (09.12.2026): Wege ab der Wurzel aus kleid/catgun.js (Wege, Startfoto, Zeichen, Wortmarke) an die Wurzel der Adresse hängen
     (Stück vor /tide-werkbank/werkzeuge/_werkzeuge/), damit sie auch unter einer Unteradresse stimmen. Unter / ändert sich nichts. */
  var p = location.pathname, i = p.indexOf('/tide-werkbank/werkzeuge/_werkzeuge/'), w = i > 0 ? p.slice(0, i + 1) : '';
  if (!w) return;
  var ab = function (x) { return typeof x === 'string' && /^\/(?!\/)/.test(x) ? w + x.slice(1) : x; };
  ['foto', 'fotoKlein', 'zeichen', 'wortmarke'].forEach(function (k) { H[k] = ab(H[k]); });
  if (H.wege) Object.keys(H.wege).forEach(function (k) { H.wege[k] = ab(H.wege[k]); });
})();
