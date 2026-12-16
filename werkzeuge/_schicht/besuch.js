/* Besuchs-Melder, Baustein für jede Website und Werkbank (Standard seit 12.11.2026, Robert: «Tracker … wegen Öffnungen … immer direkt schon als Standard»).
   Vorlage: Angelina Strelow 08.11.2026. Einbau: neu.py im Ordner _Melder setzt KANAL und PFAD ein.
   Meldet jeden Seitenaufruf an einen kostenlosen Nachrichten-Kanal; Roberts Mac holt die Meldungen ab
   (<Projekt>/_melder/melder.py) und schickt die Mail.
   Still bleiben: Prüfprogramme, Roberts Geräte (einmal ?ich geöffnet). Zeitzone Asien und Land PH melden wieder: Julie soll gemeldet werden
   (maison-F24, markenbuch-editor 2, livre-F58, Robert 08.12.2026). */
(function () {
  var KANAL = 'https://ntfy.sh/tide-w-f4a9fbc89a6c9899adc0';
  /* sticker-F83 (Runde 2, 09.12.2026): Speicher über ts-sicher (TS_SICHER.speicher, TS_SICHER.sitzung), nie direkt am Browser vorbei; ohne ts-sicher wie vorher */
  var TS = window.TS_SICHER, LS = null, SS = null;
  try { LS = TS && TS.speicher ? TS.speicher('') : window.localStorage; } catch (e) { LS = null; }
  try { SS = TS && TS.sitzung ? TS.sitzung() : window.sessionStorage; } catch (e) { SS = null; }
  try {
    var q = location.search;
    if (/[?&]ich=aus\b/.test(q)) LS.removeItem('tasty-ich');
    else if (/[?&]ich\b/.test(q)) LS.setItem('tasty-ich', '1');
  } catch (e) {}
  var probe = /[?&]probe\b/.test(location.search);
  /* gemeinsam-F04 Teil 2 (09.12.2026): die Zeitzone (Intl, beim ersten Aufruf rund 20 ms) und die Meldung des Aufrufs laufen erst in einer ruhigen Pause nach dem Start */
  var tzHol = function () { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return ''; } };
  var spaeter = function (f) { if (window.requestIdleCallback) requestIdleCallback(f, { timeout: 3000 }); else setTimeout(f, 1500); };
  var ich = false;
  try { ich = LS.getItem('tasty-ich') === '1'; } catch (e) {}
  if (!probe && (navigator.webdriver || ich ||
      /bot|crawl|spider|preview|headless|lighthouse|facebookexternalhit|whatsapp|slurp/i.test(navigator.userAgent))) return;

  function zufall() { return Math.random().toString(36).slice(2, 10); }
  var besucher = '', sitzung = '';
  /* livre-F48 (09.12.2026): Schlüssel mit dem Namen des Hauses (unter tastyrob123.github.io teilen sich alle Demos den Speicher); der alte Wert wird einmal übernommen. tasty-ich bleibt ohne Vorsilbe: Roberts Marke gilt für alle Seiten. */
  try { besucher = LS.getItem('catgun-mb-b') || LS.getItem('mb-b') || zufall(); LS.setItem('catgun-mb-b', besucher); } catch (e) { besucher = zufall(); }
  try { sitzung = SS.getItem('catgun-mb-s') || SS.getItem('mb-s') || zufall(); SS.setItem('catgun-mb-s', sitzung); } catch (e) { sitzung = zufall(); }
  var aufruf = zufall();
  var ua = navigator.userAgent;
  var geraet = /iPad|Tablet/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'Tablet'
    : /Mobi|iPhone|Android/i.test(ua) ? 'Handy' : 'Rechner';
  var browser = /Edg\//.test(ua) ? 'Edge' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'anderer Browser';
  var system = /iPhone|iPad/.test(ua) ? 'iOS' : /Android/.test(ua) ? 'Android' : /Mac OS X/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : 'anderes System';
  var pfad = location.pathname.replace(/^\/tide/, '') || '/';
  var basis = { b: besucher, s: sitzung, a: aufruf, p: pfad, pr: probe ? 1 : 0 };

  function senden(daten, beacon) {
    var text = JSON.stringify(daten);
    try {
      if (beacon && navigator.sendBeacon && navigator.sendBeacon(KANAL, text)) return;
      fetch(KANAL, { method: 'POST', body: text, keepalive: true, mode: 'cors' }).catch(function () {});
    } catch (e) {}
  }
  function mit(extra) { var o = {}, k; for (k in basis) o[k] = basis[k]; for (k in extra) o[k] = extra[k]; return o; }

  var auf = {
    art: 'auf', ti: document.title, g: geraet, br: browser, sy: system, tz: '',
    sp: navigator.language || '', bi: screen.width + 'x' + screen.height,
    ref: document.referrer && document.referrer.indexOf(location.host) < 0 ? document.referrer.slice(0, 200) : ''
  };
  var fertig = false, geplant = false;
  function aufSenden(ort) {
    if (fertig || geplant) return; geplant = true;
    spaeter(function () { aufJetzt(ort); });
  }
  function aufJetzt(ort) {
    if (fertig) return; fertig = true;
    auf.tz = tzHol();
    if (ort) { auf.st = ort.city || ''; auf.re = ort.region || ''; auf.la = ort.country || ''; auf.lc = ort.country_code || ''; auf.an = String((ort.organization || '') + ' · ' + (ort.organization_name || '')).slice(0, 120); auf.as = String(ort.asn || ''); }
    /* reception-F38 (09.12.2026): kein Land und keine Zeitzone wird mehr verworfen (das Haus und seine Gäste sind in Asien); Roberts eigene Besuche schweigen über die Marke ?ich (tasty-ich) */
    senden(mit(auf), false);
  }
  /* Ort höchstens einmal je Sitzung beim Drittdienst erfragen (markenbuch-editor-F19, 08.12.2026): das Ergebnis bleibt in sessionStorage, jeder weitere Aufruf nimmt es von dort */
  var ORT = 'mb-ort', gemerkt = null;
  try { gemerkt = JSON.parse(SS.getItem(ORT) || 'null'); } catch (e) {}
  if (gemerkt) aufSenden(gemerkt.leer ? null : gemerkt);
  else {
    var warte = setTimeout(function () { aufSenden(null); }, 2500);
    var merken = function (d) { try { SS.setItem(ORT, JSON.stringify(d ? { city: d.city, region: d.region, country: d.country, country_code: d.country_code, organization: d.organization, organization_name: d.organization_name, asn: d.asn } : { leer: 1 })); } catch (e) {} };
    try {
      fetch('https://get.geojs.io/v1/ip/geo.json').then(function (r) { return r.json(); })
        .then(function (d) { clearTimeout(warte); merken(d); aufSenden(d); }, function () { clearTimeout(warte); aufSenden(null); });
    } catch (e) { clearTimeout(warte); aufSenden(null); }
  }

  // Wie lange und wie weit gelesen: beim Verlassen oder Wegschalten
  var sichtbar = document.visibilityState === 'visible' ? Date.now() : 0, summe = 0, tiefe = 0;
  function messen() {
    var h = document.documentElement.scrollHeight - innerHeight;
    var d = h > 0 ? Math.round(Math.min(1, scrollY / h) * 100) : 100;
    if (d > tiefe) tiefe = d;
  }
  addEventListener('scroll', messen, { passive: true });
  function weg() {
    if (!basis || !fertig) return;
    if (sichtbar) { summe += Date.now() - sichtbar; sichtbar = 0; }
    messen();
    senden(mit({ art: 'zu', sek: Math.round(summe / 1000), td: tiefe }), true);
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') weg(); else sichtbar = Date.now();
  });
  addEventListener('pagehide', weg);
  // Menschen-Beweis (Robert 13.11.2026, «Es klappt nie»): gemeldet wird erst, wenn sich jemand wirklich bewegt (Maus, Finger, Rad, Taste).
  // Link-Prüfer und Vorschau-Abrufe öffnen Seiten, bewegen aber nichts; ohne diese Meldung schickt der Melder keine Mail.
  var mensch = false, ARTEN = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'keydown'];
  function bewegt(e) {
    if (mensch || (e && e.isTrusted === false)) return;
    mensch = true;
    ARTEN.forEach(function (n) { removeEventListener(n, bewegt, true); });
    (function los() { if (!basis) return; if (!fertig) { setTimeout(los, 300); return; } senden(mit({ art: 'mensch' }), false); })();
  }
  ARTEN.forEach(function (n) { addEventListener(n, bewegt, { capture: true, passive: true }); });
})();
