/* Print & feed · Reiterwechsel weich, ohne springende Höhen (Robert 05.12.2026 über den Oberchat: «zwischen den Tabs hin und her zu wechseln, das muss noch
   viel flüssiger alles sein … Und dann auch diese verschiedenen Höhen, die dann sich da einstellen, das ist auch mega nervig»).
   Jede der sieben Knopfreihen mit Goldknopf wechselt über den Seitenübergang des Browsers (gleiche Seite): der alte Inhalt blendet aus, der neue ein, die Fläche
   unter den Reitern gleitet zur neuen Höhe, alles in 640 ms wie der Goldknopf. Die Knopfreihe selbst steht als eigenes Stück darüber und zeigt den Goldknopf live.
   Die Handler der Werkzeuge bleiben: der Klick wird nur in den Übergang gelegt und dort unverändert ausgelöst. Ohne Seitenübergang (ältere Browser) oder bei
   «weniger Bewegung» bleibt alles wie bisher. Gestaltung in nacht.css (html.nl-wechsel). */
(function () {
  'use strict';
  /* Kacheln der Bereiche (Robert 06.12.2026 über den Oberchat: «dann lande ich wieder oben und sehe nicht mehr, was dann darunter ist … der Bildschirm
     komplett gestört»): ein Klick auf eine Kachel scrollt nie. Die Kachelreihe bleibt unter dem Mauszeiger stehen, die alte Ansicht ist im selben Bild weg,
     die neue kommt mit ihren eigenen Auftritten (Kreidetafel, Band, sanftes Laden) herein. Kein Seitenübergang hier: der blendete alten und neuen Kopf
     übereinander und zeigte das Gold ohne Schrift. Die Köpfe sind verschieden hoch (die Übersicht 259 px höher): wo die Lage dafür über den Anfang
     oder über das Ende der Seite hinaus müsste, hält ein Platzhalter sie. Der obere fällt weg, sobald er aus dem Bild gescrollt ist (ohne dass sich
     etwas bewegt), der untere schrumpft beim Hochscrollen wieder weg. */
  var haupt = function () { return document.querySelector('#start .ms-haupt'); };
  var platz = null, oben = null;
  function platzWeg() { if (platz) { platz.remove(); platz = null; } }
  function obenWeg(sc) { if (!oben) return; var h = oben.offsetHeight, y = sc.scrollTop; oben.remove(); oben = null; sc.scrollTop = Math.max(0, y - h); sc.__nlHalt = Math.round(sc.scrollTop); }
  /* Lage ohne die Platzhalter: kann unter null liegen */
  function lage(sc) { return sc.scrollTop - (oben ? oben.offsetHeight : 0); }
  function halte(sc, ziel) {
    platzWeg(); if (oben) { oben.remove(); oben = null; }
    /* imprimerie-F06 (Prüfung 07.12.2026, Sollsätze imprimerie-061 und alle-089): über der Tafel nie ein leerer Streifen. Müsste die Lage über den Anfang
       der Seite hinaus, steht die Seite oben; die Kachelreihe rückt dann um diesen Betrag nach unten, statt dass ein Platzhalter sie hält. */
    if (ziel < 0) { sc.scrollTop = 0; return; }
    sc.scrollTop = ziel;
    var fehlt = Math.ceil(ziel - sc.scrollTop);
    if (fehlt > 0) {
      platz = document.createElement('div'); platz.className = 'nl-platz'; platz.setAttribute('aria-hidden', 'true'); platz.style.height = fehlt + 'px';
      sc.appendChild(platz); sc.scrollTop = ziel;
      var p = platz, an = function () { if (p !== platz) return sc.removeEventListener('scroll', an); var h = Math.max(0, sc.scrollTop + sc.clientHeight - (sc.scrollHeight - p.offsetHeight)); p.style.height = h + 'px'; if (!h) platzWeg(); };
      sc.addEventListener('scroll', an, { passive: true });
    }
  }
  var still = 0, folge = 0;
  function wechsle(b, sc, vor, lauf) {
    var y = lage(sc), gesetzt = -1;
    platzWeg(); if (oben) { oben.remove(); oben = null; }
    still = 1; try { b.classList.remove('an'); b.click(); } finally { still = 0; }
    /* Lage halten: gleich, nach den Beobachtern der Hausschicht (Bühne und Kopf entstehen dort als Mikroaufgabe) und in den ersten Bildern (Schrift, Fotos) */
    var stelle = function () {
      if (lauf !== folge) return false;
      if (gesetzt >= 0 && Math.abs(sc.scrollTop - gesetzt) > 1) return false;   // selbst gescrollt: nichts mehr anfassen
      if (window.NL_NACHT) NL_NACHT.alles();
      var k = document.querySelector('#msNav button[data-ansicht="' + b.dataset.ansicht + '"]') || b, d = k.getBoundingClientRect().top - vor;
      if (Math.abs(d) >= 1) halte(sc, (gesetzt >= 0 ? lage(sc) : y) + d);
      gesetzt = sc.scrollTop; sc.__nlHalt = Math.round(gesetzt); return true;
    };
    sc.scrollTop = Math.max(0, y); sc.__nlHalt = Math.round(sc.scrollTop); stelle();
    Promise.resolve().then(function () { return Promise.resolve(); }).then(stelle);
    var t0 = performance.now(), weiterHalten = function () { if (stelle() && performance.now() - t0 < 700) requestAnimationFrame(weiterHalten); };
    requestAnimationFrame(weiterHalten);
  }
  document.addEventListener('click', function (e) {
    if (still || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var b = e.target.closest && e.target.closest('#msNav button[data-ansicht]'); if (!b || b.disabled || b.classList.contains('an')) return;
    var sc = haupt(); if (!sc) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var vor = b.getBoundingClientRect().top, lauf = ++folge;
    /* Antwort sofort (unter 100 ms, nie auf Bilder warten): der Goldknopf zieht gleich zur gewählten Kachel, die Ansicht wechselt im nächsten Bild */
    [].forEach.call(document.querySelectorAll('#msNav button[data-ansicht]'), function (x) { x.classList.toggle('an', x === b); });
    /* imprimerie-F24 (09.12.2026): «House pieces» wechselt erst, wenn die Bilder im Fenster (erste Gruppe, Band im Kopf) frisch entschlüsselt sind, höchstens 160 ms.
       Sonst entschlüsselte WebKit sie im ersten Bild der neuen Ansicht (ein Bild 55–96 ms). Der Goldknopf zieht trotzdem sofort. */
    var bereit = Promise.resolve();
    if (b.dataset.ansicht === 'stuecke') {
      [].forEach.call(document.querySelectorAll('#hsListe img[data-vsrc]'), function (i) { if (i.dataset.vsrcset) { i.srcset = i.dataset.vsrcset; delete i.dataset.vsrcset; } i.src = i.dataset.vsrc; delete i.dataset.vsrc; });   // ruhende Adressen (Vorab-Bau, Prüfpunkt 43) jetzt setzen, die Bilder sind schon entschlüsselt
      var im = [].slice.call(document.querySelectorAll('#hsListe > .hs-raster:first-of-type img, #msStuecke .nl-lauf img')).filter(function (i) { return i.decode && i.getAttribute('src'); });
      if (im.length) bereit = Promise.race([Promise.all(im.map(function (i) { return i.decode().then(function () { i.decoding = 'async'; }, function () {}); })), new Promise(function (r) { setTimeout(r, 160); })]);
    }
    bereit.then(function () { requestAnimationFrame(function () { setTimeout(function () { if (lauf === folge) wechsle(b, sc, vor, lauf); }, 0); }); });
  }, true);

  if (!document.startViewTransition || (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches)) return;
  var sichtbar = function (sel) { return [].filter.call(document.querySelectorAll(sel), function (e) { return e.offsetWidth || e.offsetHeight; })[0] || null; };
  /* Knopf · Reihe (Goldknopf) · Fläche, die wechselt */
  var REIHEN = [
    { knopf: 'nav.reiter > button', reihe: function (b) { return b.parentNode; }, flaeche: function () { return document.querySelector('main.studio aside.links'); } },
    { knopf: '#seitenwahl > button', reihe: function (b) { return b.parentNode; }, flaeche: function () { return document.getElementById('flaeche'); } },
    { knopf: '#startGruppen > button', reihe: function (b) { return b.parentNode; }, flaeche: function () { return document.getElementById('msNeu'); } },
    { knopf: '#fotoGruppen .fo-reihe > button', reihe: function (b) { return b.parentNode; }, flaeche: function () { return document.getElementById('fotoRaster'); } },
    { knopf: '#fotoFilter > button, #fotoLage > button', reihe: function (b) { return b.parentNode; }, flaeche: function () { return document.getElementById('fotos'); } }
  ];
  var weiter = 0, benannt = [];
  function nenne(el, n) { if (el) { el.style.viewTransitionName = n; benannt.push(el); } }
  function aufraeumen() { benannt.forEach(function (el) { el.style.viewTransitionName = ''; }); benannt = []; document.documentElement.classList.remove('nl-wechsel'); }

  document.addEventListener('click', function (e) {
    if (weiter || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var b = e.target.closest && e.target.closest('button'); if (!b || b.disabled || b.classList.contains('an')) return;
    var r = null; for (var i = 0; i < REIHEN.length; i++) if (b.matches(REIHEN[i].knopf)) { r = REIHEN[i]; break; }
    if (!r) return;
    var reihe = r.reihe(b);
    if (!reihe) return;
    e.preventDefault(); e.stopImmediatePropagation();
    aufraeumen();
    var html = document.documentElement; html.classList.add('nl-wechsel');
    nenne(reihe, 'nl-reihe'); nenne(r.flaeche(b), 'nl-flaeche');
    var t = document.startViewTransition(function () {
      weiter = 1; try { b.click(); } finally { weiter = 0; }
      /* Im Übergang wartet Safari mit dem nächsten Bild: die Hausschicht ordnet sofort (Reiter in den neuen Kopf), danach den neuen Stand benennen */
      if (window.NL_NACHT) NL_NACHT.alles();
      benannt.forEach(function (el) { el.style.viewTransitionName = ''; }); benannt = [];
      nenne(r.reihe(b) || reihe, 'nl-reihe'); var f = r.flaeche(b); if (f && f !== reihe) nenne(f, 'nl-flaeche');
    });
    t.finished.then(aufraeumen, aufraeumen);
  }, true);
})();
