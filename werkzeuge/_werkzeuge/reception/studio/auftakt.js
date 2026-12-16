/* Auftakt der Werkzeuge (Robert 16.10.2026: «wenn ich sie öffne, laden die sehr unschön rein, der Bildschirm halb weiss, die meisten Sachen nicht zu sehen»).
   Die Seite bleibt beim Öffnen ruhig, bis Daten, Schriften und die Fotos im ersten Bild da sind (höchstens 2,5 s),
   dann erscheint alles auf einmal und die Auftritte (Bühne, Kacheln) laufen erst ab diesem Moment. Steht als erstes Skript im <head>. */
(function () {
  var H = document.documentElement; if (H.classList.contains('auftakt') || H.classList.contains('auftakt-da')) return;
  H.classList.add('auftakt');
  /* reception-N13: mit Zurück oder Vor des Browsers (ohne Seitenübergang, siehe neu/leiste.js) wartet die ganze Seite, auch Leiste und Hintergrund,
     und steht dann in einem Bild ganz da, ohne Einblenden und ohne Auftritt des Titels (Roberts Regel «erster Blick komplett»).
     Kommt Guests aus dem Zwischenspeicher, lädt reception.js neu und merkt das in sessionStorage «re-zurueck». */
  var zurueck = false;
  try { var na = window.navigation && navigation.activation; zurueck = na && na.navigationType ? na.navigationType === 'traverse' : ((performance.getEntriesByType('navigation')[0] || {}).type === 'back_forward'); } catch (x) { /* */ }
  try { if (sessionStorage.getItem('re-zurueck')) { zurueck = true; sessionStorage.removeItem('re-zurueck'); } } catch (x) { /* */ }
  if (zurueck) H.classList.add('nl-zurueck');
  var st = document.createElement('style');
  /* Werkzeugwechsel (Robert 05.12.2026: «nie schwarz»): Hintergrund (.nl-bg) und Seitenleiste (.nl-rail) bleiben stehen, nur der Inhalt rechts wartet und blendet dann ein */
  st.textContent = 'html.auftakt body>*:not(.nl-bg):not(.nl-lay){visibility:hidden}html.auftakt .nl-lay>*:not(.nl-rail){visibility:hidden}html.auftakt *,html.auftakt *::before,html.auftakt *::after{animation-play-state:paused!important}html.auftakt.nl-zurueck body{opacity:0}';
  (document.head || H).appendChild(st);
  var t0 = Date.now(), offen = 0, fertig = false, ruhig = 0, MAX = 1000;   // Guests: höchstens 1 s (Robert 06.12.2026: nie sekundenlang eine leere, verschwommene Fläche)
  var f = window.fetch;
  if (f) window.fetch = function () {
    var p = f.apply(this, arguments);
    if (!fertig) { offen++; var z = function () { offen--; ruhig = Date.now(); }; p.then(z, z); }
    return p;
  };
  function bilderDa() {
    var ims = document.images, h = innerHeight;
    /* Prüfung 07.12.2026 reception-F64: fertig geladene Bilder werden nicht mehr vermessen, nur die, die noch laden (früher alle 60 ms die Lage aller Bilder) */
    for (var i = 0; i < ims.length; i++) {
      var im = ims[i];
      if (im.complete) continue;
      if (!im.getAttribute('src') && !im.currentSrc) continue;
      var r = im.getBoundingClientRect();
      if (r.bottom < 0 || r.top > h) continue;
      return false;
    }
    if (document.querySelector('header:empty')) return false;
    if (document.querySelector('#ansicht:empty')) return false;   // Guests: erst einblenden, wenn die Ansicht gezeichnet ist (Werkzeugwechsel 05.12.2026)   // Kopfleisten, die das Werkzeug erst füllt (La Carte)
    return !document.querySelector('.buehne__foto:not(.da)');
  }
  var schrift = false;
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { schrift = true; }); else schrift = true;
  /* Prüfung 07.12.2026 reception-F04: hell.css (im Kopf mit media="print", data-nach-auftakt) gilt in der Startansicht für nichts Sichtbares
     (Vergleich aller berechneten Stile und Animationen mit und ohne, 09.12.2026), kostet beim Öffnen aber das längste Bild.
     Sie wird darum erst eingeschaltet: gleich beim Aufdecken, wenn eine andere Ansicht als die Startansicht öffnet; sonst bei der ersten Eingabe
     (Zeiger, Taste, Wechsel der Ansicht über die Adresse) oder 1,8 s nach dem Aufdecken, wenn die Auftritte vorbei sind. Vor jeder anderen Ansicht ist sie also da. */
  function hellAn() {
    var l = document.querySelectorAll('link[data-nach-auftakt]');
    for (var i = 0; i < l.length; i++) if (l[i].media !== 'all') l[i].media = 'all';
  }
  ['pointerdown', 'keydown', 'touchstart', 'hashchange', 'popstate'].forEach(function (e) { addEventListener(e, hellAn, { capture: true, passive: true }); });
  function los() {
    if (fertig) return; fertig = true;
    if ((location.hash.slice(1) || 'start') !== 'start') hellAn(); else setTimeout(hellAn, 1800);
    H.classList.remove('auftakt'); H.classList.add('auftakt-da');
  }
  function pruefe() {
    if (fertig) return;
    var t = Date.now() - t0;
    if (t > MAX) return los();
    if (document.readyState !== 'loading' && schrift && offen === 0 && Date.now() - ruhig > 180 && t > 250 && bilderDa()) return los();
    setTimeout(pruefe, 60);
  }
  ruhig = Date.now(); pruefe();
})();
