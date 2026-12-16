/* Menus & price lists · KINILAW (Vorlage: Pairing-Karte im Culinarium Hannover) (über die Tafeln des Schäfli, Schlössli, Gasterntal, Ruedihus, Doldenhorn und La Carte des Carlton-Europe): Kopie von studio/auftakt.js des Grand Beau-Rivage (16.10.2026); wartet auch auf das Foto der Bühne (.buehne__foto.da). */
/* Auftakt der Werkzeuge (Robert 16.10.2026: «wenn ich sie öffne, laden die sehr unschön rein, der Bildschirm halb weiss, die meisten Sachen nicht zu sehen»).
   Die Seite bleibt beim Öffnen ruhig, bis Daten, Schriften und die Fotos im ersten Bild da sind (höchstens 2,5 s),
   dann erscheint alles auf einmal und die Auftritte (Bühne, Kacheln) laufen erst ab diesem Moment. Steht als erstes Skript im <head>. */
(function () {
  var H = document.documentElement; if (H.classList.contains('auftakt') || H.classList.contains('auftakt-da')) return;
  H.classList.add('auftakt');
  var st = document.createElement('style');
  /* Robert 05.12.2026: «wird der Bildschirm so komplett schwarz … dieser schwarze Ladebildschirm [soll] weg». Der warme Hintergrund (.bg, Foto) steht sofort da,
     der Rest ist kurz durchsichtig und blendet weich ein (0,45 s), statt schwarz zu bleiben und dann aufzuspringen. Gewartet wird nur auf das, was man sieht. */
  /* Übergang für alle Werkzeuge gleich (Oberchat 05.12.2026): Hintergrund und Seitenleiste sind sofort da, nur der Inhalt rechts (#haupt) kommt in 280 ms von 8 px unten,
     sobald die Bilder im ersten Bild geladen sind. Weggehen (carte.js gehen): Inhalt in 220 ms aus, 8 px nach unten. Mit «weniger Bewegung» nur die Deckkraft. */
  /* Werkzeugwechsel (Oberchat 05.12.2026, Vorlage Guests: «kein Schwarz, kein Dunkel»): kein eigenes Ein- und Ausblenden mehr. Hintergrund und Seitenleiste stehen im
     ersten Bild; der Inhalt rechts wartet unsichtbar, bis er fertig ist, und steht dann auf einmal da. Über das Tor bleibt solange der alte Inhalt stehen
     (uebergang.css, html.auftakt hält den Seitenübergang an), dann geht er in einer Überblendung in den neuen über. */
  st.textContent = 'html,body{overscroll-behavior:none}'
    + 'html.auftakt #haupt,html.auftakt body>*:not(.bg):not(.lay):not(#oben){opacity:0}'
    + 'html.auftakt #haupt *,html.auftakt #haupt *::before,html.auftakt #haupt *::after{animation-play-state:paused!important}';
  (document.head || H).appendChild(st);
  var t0 = Date.now(), offen = 0, fertig = false, ruhig = 0, MAX = 1200;
  var NEBEN = /\/api\/(gesund|wege|fehler|stellen)/;   // Abfragen ohne Anteil am ersten Bild (Overview-Daten werden abgewartet: nichts baut die Seite während der Auftritte neu, Oberchat 05.12.2026)
  var f = window.fetch;
  if (f) window.fetch = function () {
    var p = f.apply(this, arguments);
    var u = String((arguments[0] && arguments[0].url) || arguments[0] || '');
    if (!fertig && !NEBEN.test(u)) { offen++; var z = function () { offen--; ruhig = Date.now(); }; p.then(z, z); }
    return p;
  };
  function bilderDa() {
    var ims = document.images, h = innerHeight;
    for (var i = 0; i < ims.length; i++) {
      var im = ims[i], r = im.getBoundingClientRect();
      if (r.bottom < 0 || r.top > h || (r.width < 40 && im.complete)) continue;
      if (!im.getAttribute('src') && !im.currentSrc) continue;
      if (!im.complete) return false;
    }
    if (document.querySelector('header:empty')) return false;   // Kopfleisten, die das Werkzeug erst füllt (La Carte)
    return !document.querySelector('.buehne__foto:not(.da)');
  }
  var schrift = false;
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { schrift = true; }); else schrift = true;
  function los() {
    if (fertig) return; fertig = true;
    /* maison-F50 Runde 3 (09.12.2026): die Fotos im ersten Bild (Hintergrundbilder der Kacheln) werden vor dem Erscheinen entschlüsselt (höchstens 250 ms);
       sonst entschlüsselte WebKit sie im Bild des Erscheinens selbst (ein Bild von rund 60 ms). Zu sehen ist dasselbe, alle Bilder sofort da. */
    var h = innerHeight, urls = [], ws = [];
    try { document.querySelectorAll('#haupt [style*="background-image"]').forEach(function (e) { var r = e.getBoundingClientRect(); if (r.bottom < 0 || r.top > h || !r.width) return;
      var m = /url\(["']?([^"')]+)/.exec(e.style.backgroundImage); if (m && urls.indexOf(m[1]) < 0) urls.push(m[1]); });
      urls.forEach(function (u) { var i = new Image(); i.src = u; if (i.decode) ws.push(i.decode().catch(function () {})); }); } catch (e) { /* ohne */ }
    var zeig = function () { if (zeig.da) return; zeig.da = true; H.classList.remove('auftakt'); H.classList.add('auftakt-da'); };
    if (!ws.length || !window.Promise) return zeig();
    Promise.all(ws).then(zeig, zeig); setTimeout(zeig, 250);
  }
  function pruefe() {
    if (fertig) return;
    var t = Date.now() - t0;
    if (t > MAX) return los();
    if (document.readyState !== 'loading' && schrift && offen === 0 && Date.now() - ruhig > 60 && t > 120 && bilderDa()) return los();
    setTimeout(pruefe, 60);
  }
  ruhig = Date.now(); pruefe();
})();
/* Werkzeugwechsel über das Tor (Oberchat 05.12.2026): eine Änderung der Adresse vor dem ersten Bild (?von= wegnehmen) bricht den Seitenübergang ab, Chrome überspringt
   ihn dann. cgNachZeigen(fn) führt so etwas erst aus, wenn der Übergang fertig ist (ohne Übergang gleich nach dem ersten Bild). */
(function () {
  var da = false, q = [];
  function los() { if (da) return; da = true; q.splice(0).forEach(function (f) { try { f(); } catch (e) { /* nächste */ } }); }
  addEventListener('pagereveal', function (e) { if (e.viewTransition) e.viewTransition.finished.then(los, los); else setTimeout(los, 0); });
  if (!('onpagereveal' in window)) requestAnimationFrame(function () { setTimeout(los, 0); });
  setTimeout(los, 4000);
  window.cgNachZeigen = function (f) { if (da) f(); else q.push(f); };
})();
/* Seitenleiste eingeklappt (Robert 03.12.2026): Zustand vor dem ersten Bild setzen, sonst klappt sie beim Laden sichtbar zu (look/leiste.js) */
(function () { var c = document.documentElement.classList;
  try { var q = new URLSearchParams(location.search).get('leiste'); if (q === 'zu' || (q !== 'auf' && localStorage.getItem('cg-leiste') === 'zu')) c.add('cg-leiste-zu'); }
  catch (e) { if (/[?&]leiste=zu\b/.test(location.search)) c.add('cg-leiste-zu'); } })();
