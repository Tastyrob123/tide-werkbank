/* fehlermelder.js · Le Bureau (Culinarium, aus dem Vorbild Schäfli), Master Werkzeug-Bau R03: vor allem anderen geladen. Skriptfehler gehen an den Server des Werkzeugs
   (/tide-werkbank/werkzeuge/_werkzeuge/bureau/api/fehler, dort unter einem Schloss angehängt) und in den Browser (localStorage «ws-fehler», liest die Prüfseite).
   Netzfehler werden nie gemeldet, höchstens 20 je Seite, ein eigener Fehlschlag wird nie erneut gemeldet (Safari-Schleife 15.10.: 9'969 Fehler). */
(function () {
  var n = 0, still = false;
  function sende(text, quelle) {
    if (still || n >= 20 || !text) return;
    if (/Failed to fetch|NetworkError|Load failed|Netzwerk|network/i.test(text)) return;
    n++;
    try {
      var LS = window.CG_LS || localStorage, l = JSON.parse(LS.getItem('ws-fehler') || '[]');
      l.push({ zeit: new Date().toISOString(), text: String(text).slice(0, 400), stichwort: 'skript', wo: location.hash || 'start', haus: (window.Welt && Welt.haus) || '' });   // bureau-F47: Kennung des Hauses aus data-haus (welt.js), nie fest
      LS.setItem('ws-fehler', JSON.stringify(l.slice(-30)));
    } catch (e) { /* gesperrter Speicher */ }
    /* bureau-F50 (Prüfung 07.12.2026): online (statische Dateien, kein Server des Werkzeugs) geht der Fehler über ts-sicher an den Fehler-Kanal des Hauses;
       den Weg /tide-werkbank/werkzeuge/_werkzeuge/bureau/api/fehler gibt es nur am lokalen Server. Antwortet der lokale Weg nicht, geht der Fehler ebenfalls an den Kanal. */
    var kanal = function () { try { if (window.TS_SICHER && window.TS_SICHER.melden) window.TS_SICHER.melden('Edit website: ' + String(text).slice(0, 400), { quelle: String(quelle || '').slice(0, 200), wo: location.pathname + location.hash }); } catch (e) { /* */ } };
    if (!/^(127\.0\.0\.1|localhost|\[::1\])$/.test(location.hostname)) { kanal(); return; }
    try {
      fetch('/tide-werkbank/werkzeuge/_werkzeuge/bureau/api/fehler', { method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true,
        body: JSON.stringify({ text: String(text).slice(0, 400), quelle: String(quelle || '').slice(0, 200), wo: location.pathname + location.hash, stichwort: 'skript' }) })
        .then(function (r) { if (!r.ok) { still = true; kanal(); } })
        .catch(function () { still = true; kanal(); });
    } catch (e) { still = true; kanal(); }
  }
  window.addEventListener('error', function (ev) { if (ev && ev.message && !/^ResizeObserver loop/.test(ev.message)) sende(ev.message, (ev.filename || '') + ':' + (ev.lineno || '')); });   // harmlose Safari-Meldung beim Nachmessen
  window.addEventListener('unhandledrejection', function (ev) {
    var r = ev && ev.reason;
    if (r && r.stichwort) return;   // erwartete Meldungen des Servers (mit Stichwort) zeigt das Werkzeug selbst als Quittung
    sende((r && (r.message || r.fehler)) || String(r), 'promise');
  });
})();
