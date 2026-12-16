/* Sicherung für jedes Werkzeug, das online ohne Server läuft (Baustein seit 02.12.2026, Pflicht für jedes Werkzeug und jedes neue Kleid).
   Robert 02.12.2026: «Ich akzeptiere es nicht ein einziges Mal mehr irgendwo zu einer Zeit, dass ein Tool beim Kunden nicht angezeigt wird
   oder noch viel schlimmer, in der Präsentation bei Anna nicht angezeigt wird.»
   Auslöser: Angelina Strelow, Termin 29.11.2026, «Tischkarten & Menü» öffnete sich bei Anna (Safari) nicht.

   Alle Demos unter tastyrob123.github.io teilen sich EINEN Browser-Speicher (rund 5 MB). Ist er voll, gesperrt (Safari, privates Fenster,
   Rahmen einer anderen Seite) oder hängt IndexedDB, darf das Werkzeug trotzdem nie hängen bleiben. Darum:

   TS_SICHER.speicher(praefix, {platz})  Speicher mit derselben Bedienung wie localStorage (getItem, setItem, removeItem, key, length).
       Wahrheit liegt im Arbeitsspeicher; localStorage ist nur Ablage. Schlägt das Ablegen fehl (voll, gesperrt), läuft das Werkzeug
       ohne Unterbrechung weiter. Die Ablage wird dabei NIE geräumt: der zuletzt abgelegte Stand jedes Eintrags bleibt stehen, eigene wie
       fremde Entwürfe (Prüfung 07.12.2026, gemeinsam-F01: online teilen sich alle neun Werkzeuge einen Speicher, das Räumen löschte die
       Entwürfe des Werkzeugs, das gerade schrieb). Der volle Speicher wird gemeldet: TS_SICHER.zustand.ablage = 'voll', Ereignis
       «ts-sicher-voll» am window (detail: praefix, schluessel), api.dauerhaft() false, und einmal an den Fehler-Kanal. Jedes weitere
       setItem versucht es erneut; gelingt es wieder, gilt die Ablage wieder als dauerhaft. Wirft nie.
       leeren() räumt den eigenen Bereich nur, wenn vorher eine Sicherung in sessionStorage gelang (api.sicherung() liest sie).
       platz(): darf ältere Fassungen wegräumen, bevor aufgegeben wird; gibt true zurück, solange es etwas weggeräumt hat.
   TS_SICHER.sitzung()  Sitzungs-Speicher (getItem, setItem, removeItem) auf sessionStorage, wirft nie, gesperrt: Arbeitsspeicher der Seite.
   TS_SICHER.mitFrist(versprechen, ms, ersatz)  wartet höchstens ms, dann geht es mit dem Ersatz weiter (gegen hängendes IndexedDB in Safari;
       Print & feed öffnet seine Foto-Datenbank mit eigener Frist von 4 s, eigene.js).
   Zweites Fenster: was ein anderes Fenster unter demselben Präfix ablegt, übernimmt der Speicher hier sofort (storage-Ereignis, gemeinsam-F25).
   TS_SICHER.melden(text, mehr)  schickt einen Fehler an den Fehler-Kanal (Roberts Mac mailt ihn sofort, ~/Dienste/_Melder/fehler/).
       Still bei Prüfprogrammen (navigator.webdriver), ausser die Adresse trägt ?probe. Jeder Text nur einmal je Seite.
   TS_SICHER.wache({tuer, zuruecksetzen})  sieht beim Start nach, ob das Werkzeug seine Fehler-Tür zeigt. Läuft in JEDEM Werkzeug von selbst
       (gemeinsam-F07, Prüfung 07.12.2026): ruft ein Werkzeug wache() nicht auf, startet ts-sicher sie beim Laden der Seite ohne Zurücksetzen.
       Erkannt wird die Tür an ihrem Element, nicht an ihrer Sprache: #tuer, .tuer, .m-tuer, .start-tuer, .ti-tuer, .li-tuer, .startfehler,
       [data-ws-startfehler] oder [data-ts-tuer], sobald es sichtbar ist; [role=alert] nur mit «does not start», «could not start» oder «startet nicht».
       Wenn ja: meldet es, setzt zurück, was das Werkzeug unter zuruecksetzen angibt (sonst nichts), und lädt die Seite EINMAL neu
       (Adresse mit ts_frisch=1, nie eine Schleife).

   Einbau: <script src=".../ts-sicher.js"></script> als erstes Skript jeder Werkzeug-Seite, vor demo.js. */
(function () {
  'use strict';
  if (window.TS_SICHER) return;
  var KANAL = 'https://ntfy.sh/tasty-fehler-a01deab72d92180303fc';
  var adresse = location.search || '';
  var probe = /[?&]probe\b/.test(adresse);
  var gemeldet = {}, anzahl = 0;
  var zustand = { ablage: 'ja', grund: '' };   // ja | nur-hier (Ablage voll oder gesperrt)

  function melden(text, mehr) {
    text = String(text || '').slice(0, 600);
    if (!text || gemeldet[text] || anzahl >= 6) return;
    gemeldet[text] = 1; anzahl++;
    try { console.warn('[TS_SICHER] ' + text); } catch (e) { /* */ }
    if (navigator.webdriver && !probe) return;
    var ua = navigator.userAgent, tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { /* */ }
    var d = { art: 'fehler', text: text, seite: location.href.slice(0, 300), titel: document.title.slice(0, 120), zeit: new Date().toISOString(),
      browser: ua.slice(0, 200), tz: tz, bi: screen.width + 'x' + screen.height, ablage: zustand.ablage + (zustand.grund ? ' (' + zustand.grund + ')' : ''),
      rahmen: window.top !== window ? 1 : 0, pr: probe ? 1 : 0 };
    if (mehr) for (var k in mehr) d[k] = String(mehr[k]).slice(0, 600);
    try {
      var s = JSON.stringify(d);
      if (!(navigator.sendBeacon && navigator.sendBeacon(KANAL, s))) fetch(KANAL, { method: 'POST', body: s, keepalive: true, mode: 'cors' }).catch(function () { /* */ });
    } catch (e) { /* */ }
  }

  function speicher(praefix, opt) {
    opt = opt || {};
    var MEM = Object.create(null), LS = null, aus = false;
    try {
      LS = window.localStorage;
      var t = praefix + '__probe'; LS.setItem(t, '1'); LS.removeItem(t);
    } catch (e) {
      // gesperrt oder schon voll: lesen geht vielleicht noch, schreiben nicht
      zustand.ablage = 'nur-hier'; zustand.grund = (e && e.name) || 'gesperrt';
      try { if (LS && LS.length >= 0) { /* lesbar */ } else LS = null; } catch (x) { LS = null; }
      aus = true;
    }
    if (LS) {
      try {
        for (var i = 0; i < LS.length; i++) { var k = LS.key(i); if (k && k.indexOf(praefix) === 0) MEM[k] = LS.getItem(k); }
      } catch (e) { LS = null; aus = true; }
    }
    var SKEY = 'ts-sicherung:' + praefix, voll = false;
    /* gemeinsam-F25: schreibt ein zweites Fenster desselben Werkzeugs, gilt sein Stand auch hier (nur übernehmen, nie zurückschreiben).
       Vorher kannte jedes Fenster nur den Stand von seinem Start, getItem gab im älteren Fenster den alten Wert. */
    try {
      window.addEventListener('storage', function (ev) {
        try {
          if (ev.storageArea !== LS) return;
          if (ev.key === null) { Object.keys(MEM).forEach(function (k) { if (k.indexOf(praefix) === 0) delete MEM[k]; }); return; }
          if (ev.key.indexOf(praefix) !== 0 || ev.key === praefix + '__probe') return;
          if (ev.newValue === null) delete MEM[ev.key]; else MEM[ev.key] = ev.newValue;
        } catch (x) { /* */ }
      });
    } catch (e) { /* */ }
    function eigene() { var o = {}; try { for (var i = 0; i < LS.length; i++) { var k = LS.key(i); if (k && k.indexOf(praefix) === 0) o[k] = LS.getItem(k); } } catch (e) { /* */ } return o; }
    function raeumen() {   // nur auf ausdrücklichen Wunsch des Werkzeugs (leeren) und nur mit Sicherung; nie bei vollem Speicher
      if (!LS) return true;
      var alt = eigene(), keys = Object.keys(alt);
      if (!keys.length) return true;
      try { window.sessionStorage.setItem(SKEY, JSON.stringify({ zeit: new Date().toISOString(), eintraege: alt })); }
      catch (e) { melden('Ablage nicht geleert, Sicherung gelang nicht: ' + praefix); return false; }
      try { keys.forEach(function (k) { LS.removeItem(k); }); } catch (e) { /* */ }
      return true;
    }
    function aufgeben(e) {   // Speicher voll oder gesperrt: nichts räumen, melden
      var neu = !voll;
      voll = true; zustand.ablage = 'voll'; zustand.grund = (e && e.name) || 'voll';
      if (!neu) return;
      melden('Browser-Speicher voll: ' + praefix + ' kann nicht mehr ablegen', { grund: zustand.grund });
      try { window.dispatchEvent(new CustomEvent('ts-sicher-voll', { detail: { praefix: praefix, grund: zustand.grund } })); } catch (x) { /* */ }
    }
    function ablegen(k, v) {
      if (aus || !LS) return;
      for (var n = 0; n < 60; n++) {
        try { LS.setItem(k, v); if (voll) { voll = false; zustand.ablage = 'ja'; zustand.grund = ''; } return; } catch (e) {
          var weiter = false;
          try { weiter = !!(opt.platz && opt.platz()); } catch (x) { weiter = false; }
          if (!weiter) { aufgeben(e); return; }
        }
      }
      aufgeben({ name: 'voll' });
    }
    var api = {
      getItem: function (k) { k = String(k); return k in MEM ? MEM[k] : null; },
      setItem: function (k, v) { k = String(k); v = String(v); MEM[k] = v; ablegen(k, v); },
      removeItem: function (k) { k = String(k); delete MEM[k]; if (LS && !aus) { try { LS.removeItem(k); } catch (e) { /* */ } } },   // vom Werkzeug gewollt
      key: function (i) { return Object.keys(MEM)[i] || null; },
      // ältere Fassung wegräumen, ohne erneut platz() auszulösen
      still: function (k, v) { k = String(k); v = String(v); MEM[k] = v; if (LS && !aus) { try { LS.setItem(k, v); } catch (e) { /* */ } } },
      alle: function () { return Object.keys(MEM); },
      leeren: function () { Object.keys(MEM).forEach(function (k) { if (k.indexOf(praefix) === 0) delete MEM[k]; }); return raeumen(); },
      sicherung: function () { try { return JSON.parse(window.sessionStorage.getItem(SKEY) || 'null'); } catch (e) { return null; } },
      dauerhaft: function () { return !aus && !voll; }
    };
    Object.defineProperty(api, 'length', { get: function () { return Object.keys(MEM).length; } });
    return api;
  }

  function mitFrist(p, ms, ersatz) {
    return new Promise(function (ok) {
      var fertig = false;
      var uhr = setTimeout(function () { if (!fertig) { fertig = true; ok(ersatz); } }, ms);
      Promise.resolve(p).then(function (x) { if (!fertig) { fertig = true; clearTimeout(uhr); ok(x); } },
        function () { if (!fertig) { fertig = true; clearTimeout(uhr); ok(ersatz); } });
    });
  }

  // Fehler-Tür sichtbar? Erkannt am Element, unabhängig von der Sprache (gemeinsam-F07); [role=alert] allein ist zu allgemein, dort zählt der Satz
  var TUER = '#tuer, .tuer, .m-tuer, .start-tuer, .ti-tuer, .li-tuer, .startfehler, [data-ws-startfehler], [data-ts-tuer]';
  function sichtbar(el) {
    if (!el || el.hidden || el.closest('[hidden]')) return false;
    var r = el.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0)) return false;
    var st = getComputedStyle(el); return st.visibility !== 'hidden' && st.display !== 'none';
  }
  function tuerOffen() {
    var kand = document.querySelectorAll(TUER), i, el;
    for (i = 0; i < kand.length; i++) { el = kand[i]; if (sichtbar(el)) return (el.textContent || '').replace(/\s+/g, ' ').trim() || 'Tür ohne Text'; }
    kand = document.querySelectorAll('[role="alert"]');
    for (i = 0; i < kand.length; i++) {
      el = kand[i];
      if (/does not start|could not start|startet nicht/i.test(el.textContent || '') && sichtbar(el)) return (el.textContent || '').replace(/\s+/g, ' ').trim();
    }
    return '';
  }

  var W = null;   // eine Wache je Seite; ein späterer Aufruf des Werkzeugs gibt nur Tür und Zurücksetzen dazu
  function wache(o) {
    o = o || {};
    if (W) { if (o.tuer) W.o.tuer = o.tuer; if (o.zuruecksetzen) W.o.zuruecksetzen = o.zuruecksetzen; return; }
    W = { o: { tuer: o.tuer, zuruecksetzen: o.zuruecksetzen } };
    var frisch = /[?&]ts_frisch=1\b/.test(adresse), los = Date.now(), fertig = false;
    function pruefen() {
      if (fertig) return;
      var t = '';
      try { t = (W.o.tuer && W.o.tuer()) || tuerOffen(); } catch (e) { t = ''; }
      if (t) {
        fertig = true;
        melden((frisch ? 'Tür nach Neustart: ' : 'Tür beim Start: ') + t.slice(0, 300));
        if (frisch) return;
        Promise.resolve().then(W.o.zuruecksetzen).catch(function () { /* */ }).then(function () {
          var u = new URL(location.href); u.searchParams.set('ts_frisch', '1'); location.replace(u.toString());
        });
        return;
      }
      if (Date.now() - los < 25000) setTimeout(pruefen, 500);
      else if (frisch) {   // nach dem Neustart wieder die gewohnte Adresse
        try { var u = new URL(location.href); u.searchParams.delete('ts_frisch'); history.replaceState(history.state, '', u.toString()); } catch (e) { /* */ }
      }
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pruefen); else pruefen();
  }
  // Von selbst in jedem Werkzeug (gemeinsam-F07): ohne eigenen Aufruf startet die Wache beim Laden, nur mit Melden und einmal Neuladen
  if (document.readyState === 'complete') setTimeout(wache, 0); else window.addEventListener('load', function () { wache(); });

  window.addEventListener('error', function (ev) {
    if (ev.target && ev.target !== window) return;
    /* gemeinsam-F45 (09.12.2026): «ResizeObserver loop …» meldet der Browser, wenn eine Beobachtung erst im nächsten Bild zugestellt wird; harmlos, kein Fehler des Werkzeugs, keine Mail */
    if (/ResizeObserver loop/.test(ev.message || '')) return;
    melden('Skriptfehler: ' + (ev.message || '?'), { wo: (ev.filename || '') + ':' + (ev.lineno || '') });
  });

  /* gemeinsam-F50 (10.12.2026, werkzeug_sicher_pruefen.js: Sticker editor «Safari alter-stand», Print & feed «Safari frisch»): Wird die Seite verlassen oder neu
     geladen, während ein Abruf noch läuft, bricht der Browser ihn ab. WebKit schreibt das als Skriptfehler in die Konsole («… due to access control checks»,
     «Load failed»), auch wenn das Werkzeug den Abruf abfängt. Wie die Schicht bei ihren Vorlade-Abrufen (bureau-N05) bricht ts-sicher darum jeden noch
     laufenden lesenden Abruf (GET/HEAD, ohne keepalive) selbst ab, sobald die Seite geht (beforeunload, pagehide, pageswap). Das Werkzeug bekommt dann einen
     AbortError, den ts-sicher nie meldet. Schreibende Abrufe (Speichern, Veröffentlichen) und keepalive laufen weiter. Andere Fehler bleiben, wie sie sind. */
  (function () {
    var echt = window.fetch, AC = window.AbortController;
    if (typeof echt !== 'function' || typeof AC !== 'function') return;
    var laufend = [];
    function weg(c) { var i = laufend.indexOf(c); if (i >= 0) laufend.splice(i, 1); }
    var abgebrochen = false;
    function gehen() { window.TS_GEHT = true; var l = laufend.splice(0); if (l.length) abgebrochen = true; for (var i = 0; i < l.length; i++) { try { l[i].abort(); } catch (e) { /* */ } } }
    ['beforeunload', 'pagehide', 'pageswap'].forEach(function (t) { window.addEventListener(t, gehen); });
    /* gemeinsam-F51 (Robert 10.12.2026, online in Safari: Menus leer, Sticker editor «does not start»): Holt Safari die Seite beim Zurückgehen aus seinem
       Zwischenspeicher, waren ihre Abrufe beim Verlassen abgebrochen worden und die Seite blieb halb geladen. Dann lädt sie einmal neu. */
    window.addEventListener('pageshow', function (ev) { if (ev && ev.persisted) window.TS_GEHT = false; if (ev && ev.persisted && abgebrochen) { abgebrochen = false; try { location.reload(); } catch (e) { /* */ } } });
    var neu = function (eingabe, opt) {
      var r = null, m, sig, c, o, k, p;
      try {
        r = typeof Request === 'function' && eingabe instanceof Request ? eingabe : null;
        m = String((opt && opt.method) || (r && r.method) || 'GET').toUpperCase();
        if ((m !== 'GET' && m !== 'HEAD') || (opt && opt.keepalive) || (r && r.keepalive)) return echt.apply(window, arguments);
        sig = opt && 'signal' in opt ? opt.signal : r && r.signal;
        if (sig && sig.aborted) return echt.apply(window, arguments);
        c = new AC(); o = {};
        if (opt) for (k in opt) o[k] = opt[k];
        o.signal = c.signal;
        if (sig) sig.addEventListener('abort', function () { try { c.abort(sig.reason); } catch (e) { c.abort(); } });
      } catch (e) { return echt.apply(window, arguments); }
      laufend.push(c);
      p = echt.call(window, eingabe, o);
      p.then(function () { setTimeout(function () { weg(c); }, 30000); }, function () { weg(c); });   // 30 s: der Inhalt (json, text) kommt nach der Antwort
      return p;
    };
    try { window.fetch = neu; } catch (e) { /* */ }
  })();

  window.addEventListener('unhandledrejection', function (ev) {   // Prüfung 07.12.2026, gemeinsam-F24
    var g = ev && ev.reason, n = g && g.name;
    if (n === 'AbortError') return;
    if (window.TS_GEHT && n === 'TypeError') { try { ev.preventDefault(); } catch (e) { /* */ } return; }   // gemeinsam-F52: Safari meldet beim Neuladen abgebrochene Abrufe als TypeError
    melden('Abgelehntes Versprechen: ' + String((g && (g.message || g)) || '?').slice(0, 300));
  });

  /* sticker-F83 (Runde 2, 09.12.2026): TS_SICHER.sitzung() ist der Sitzungs-Speicher mit derselben Bedienung (getItem, setItem, removeItem), für den Rückweg
     «catgun-von» und den Besuchs-Melder. sessionStorage ist nur Ablage; ist er gesperrt oder voll, gilt der Wert im Arbeitsspeicher dieser Seite. Wirft nie. */
  var SITZ = null;
  function sitzung() {
    if (SITZ) return SITZ;
    var MEM = Object.create(null), SS = null;
    try { SS = window.sessionStorage; SS.setItem('ts__probe', '1'); SS.removeItem('ts__probe'); } catch (e) { SS = null; }
    SITZ = {
      getItem: function (k) { k = String(k); if (k in MEM) return MEM[k]; if (!SS) return null; try { return SS.getItem(k); } catch (e) { return null; } },
      setItem: function (k, v) { k = String(k); v = String(v); if (SS) { try { SS.setItem(k, v); delete MEM[k]; return; } catch (e) { /* voll */ } } MEM[k] = v; },
      removeItem: function (k) { k = String(k); delete MEM[k]; if (SS) { try { SS.removeItem(k); } catch (e) { /* */ } } }
    };
    return SITZ;
  }

  window.TS_SICHER = { speicher: speicher, sitzung: sitzung, mitFrist: mitFrist, melden: melden, wache: wache, tuerOffen: tuerOffen, zustand: zustand };
})();
