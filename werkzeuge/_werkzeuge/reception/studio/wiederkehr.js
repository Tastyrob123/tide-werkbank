/* wiederkehr.js · Auftritte kommen bei jedem Scrollen wieder, nach unten und nach oben (Robert 06.12.2026: «Ich will, dass es in beide
   Richtungen immer wieder passiert. Egal wie oft ich hoch oder runter scrolle. auf allen seiten.»)
   Gemeinsame Vorlage für alle neun KINILAW-Werkzeuge. Das Werkzeug behält seine eigenen Auftritte (Klassen, Keyframes, Werte nach TEMPO.md);
   dieses Stück sagt ihm nur, WANN ein Stück spielt und WANN es auf den Anfang zurückgeht, und aus welcher Richtung es kommt.

   Gebrauch:
     var wk = Wiederkehr({
       wurzel: null,                         // null = Fenster; sonst der scrollende Kasten des Werkzeugs (z. B. document.querySelector('main'))
       an:  function (el, dir, i) { ... },   // spielen: dir 1 = kommt von unten (Scrollen nach unten), -1 = kommt von oben (Scrollen nach oben);
                                             // i = Platz in der Staffel (0..7), für animation-delay: i * 110 ms (TEMPO.md)
       aus: function (el) { ... }            // auf den Anfang: unsichtbar, Startlage, ohne Übergang (das Stück ist dann ganz aus dem Bild)
     });
     wk.beobachte(el);   // jedes Stück mit Auftritt, auch später nachgeladene
     wk.lass(el);        // nicht mehr beobachten (Stück entfernt oder Ansicht zu)

   Ohne eigene Funktionen (an/aus weggelassen) setzt es: Klasse «wk-da» zum Spielen, CSS-Variable --wk-dir (1 / -1), --wk-i (0..7).
   Regeln: spielt, sobald 15 % sichtbar sind (sehr hohe Stücke: ein Viertel der Fensterhöhe). Geht erst zurück, wenn das Stück ganz aus dem Bild ist,
   mit 160 px Abstand zum Rand (kein Flackern am Rand). Nur Klassen und Variablen, kein Messen von Layout im Scrollen; das scroll-Ereignis merkt sich nur die Richtung. Platz bleibt reserviert.
   «Bewegung reduzieren»: alles steht, an() wird sofort mit i = 0 gerufen und aus() nie. */
(function () {
  'use strict';
  if (window.Wiederkehr) return;
  var RUHIG = matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window);

  /* Sprung (Visitors, FLUESSIG.md Punkt 2, 06.12.2026): springt das Werkzeug selbst an den Anfang der Seite (neue Ansicht beginnt oben), gilt der Sprung
     nicht als Scrollen nach oben; die neue Ansicht kommt aus der Richtung des Klicks. Wiederkehr.sprung(dir) direkt nach dem Sprung rufen. */
  var ALLE = [];
  var sprung = function (dir) { ALLE.forEach(function (f) { f(dir); }); };
  window.Wiederkehr = function (o) {
    o = o || {};
    var an = o.an || function (el, dir, i) {
      el.style.setProperty('--wk-dir', dir); el.style.setProperty('--wk-i', i); el.classList.add('wk-da');
    };
    var aus = o.aus || function (el) { el.classList.remove('wk-da'); };
    var stand = new WeakMap();   /* el → 'an' | 'aus' */
    /* Richtung = Richtung des Scrollens (nach unten 1, nach oben -1). Das scroll-Ereignis merkt sich nur die Lage, es misst nichts. */
    var quelle = o.wurzel || window, richtung = 1;
    function lage() { return o.wurzel ? o.wurzel.scrollTop : (window.scrollY || document.documentElement.scrollTop); }
    var zuletzt = lage();
    quelle.addEventListener('scroll', function () { var y = lage(); if (y !== zuletzt) { richtung = y > zuletzt ? 1 : -1; zuletzt = y; } }, { passive: true });
    ALLE.push(function (dir) { zuletzt = lage(); richtung = dir < 0 ? -1 : 1; });

    if (RUHIG) return {
      beobachte: function (el) { if (stand.get(el) !== 'an') { stand.set(el, 'an'); an(el, 1, 0); } },
      lass: function () {}
    };

    /* Zwei Beobachter. «rein» spielt ab 15 % im Bild. «raus» setzt erst zurück, wenn das Stück 160 px jenseits des Rands liegt: ein Beobachter misst
       die verschobene Startlage (48 px, .94) mit; ohne den Abstand würde ein Stück am Rand zwischen Spielen und Zurück hin und her springen. */
    var rein = new IntersectionObserver(function (es) {
      var neu = [];
      es.forEach(function (e) {
        if (!e.isIntersecting || stand.get(e.target) === 'an') return;
        var rh = e.rootBounds ? e.rootBounds.height : innerHeight;
        if (e.intersectionRatio >= 0.15 || e.intersectionRect.height >= rh * 0.25 || (o.sofort && o.sofort(e.target))) neu.push({ el: e.target, top: e.boundingClientRect.top });
      });
      if (!neu.length) return;
      /* Staffel in Leserichtung des Scrollens: nach unten von oben nach unten, nach oben von unten nach oben */
      var dir = richtung;
      neu.sort(function (a, b) { return dir === 1 ? a.top - b.top : b.top - a.top; });
      neu.forEach(function (x, k) { stand.set(x.el, 'an'); an(x.el, dir, Math.min(k, 7)); });
    }, { root: o.wurzel || null, threshold: [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.35, 0.5] });
    /* Ruhelage (übernommen aus Edit website 83ff2f3b, Oberchat 06.12.2026): Der Beobachter misst die verschobene Lage. Ein Stück, das gerade aus seiner Startlage
       (48 px, .94) einfliegt, kann als «draussen» gemeldet werden, obwohl es an seinem Platz im Bild steht. Zurück geht es darum nur, wenn seine Ruhelage (ohne
       Verschiebung und Verkleinerung, aus offsetTop und den Scrollständen) 160 px jenseits des Rands liegt; sonst wird nach 200 ms neu gefragt. */
    function ruheDraussen(el) {
      if (!el.isConnected || !el.offsetParent) return true;
      var y = 0, x, a;
      for (x = el; x; x = x.offsetParent) y += x.offsetTop;
      for (a = el.parentNode; a && a.nodeType === 1; a = a.parentNode) y -= a.scrollTop;
      var oben = o.wurzel ? o.wurzel.getBoundingClientRect().top : 0;
      var hoehe = o.wurzel ? o.wurzel.clientHeight : innerHeight;
      return y + el.offsetHeight < oben - 160 || y > oben + hoehe + 160;
    }
    var nachsehen = new WeakMap();
    var raus = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var el = e.target;
        clearTimeout(nachsehen.get(el)); nachsehen.delete(el);
        if (e.isIntersecting) nah.add(el); else nah.delete(el);
        if (e.isIntersecting || stand.get(el) !== 'an') return;
        if (ruheDraussen(el)) { stand.set(el, 'aus'); aus(el); return; }
        nachsehen.set(el, setTimeout(function () { nachsehen.delete(el); if (stand.get(el) === 'an') { raus.unobserve(el); raus.observe(el); } }, 200));
      });
    }, { root: o.wurzel || null, rootMargin: '160px 0px 160px 0px', threshold: 0 });

    /* Nach dem Halt nie ein leeres Stück (Oberchat 06.12.2026, Robert: «Die Sachen laden einfach nicht. Wenn ich hoch und runter gehe»): Der Beobachter meldet nur,
       wenn ein Stück eine Schwelle überschreitet. Wurde es zurückgesetzt und steht danach still im Bild, kam keine Meldung mehr, es blieb unsichtbar. 120 ms nach dem
       letzten Scrollen wird darum einmal nachgesehen: Was zurückgesetzt im Bild steht, spielt jetzt mit seinem gewohnten Auftritt (ein Messen je Halt, nicht im Scrollen). */
    /* Prüfung 07.12.2026 reception-F46: nachgesehen wird nur bei Stücken, die der Beobachter «raus» gerade als nah am Bild meldet (Bild plus 160 px),
       nicht mehr bei allen beobachteten Stücken */
    var alle = new Set(), nah = new Set(), halt = 0;
    function nachHalt() {
      halt = 0; var rh = o.wurzel ? o.wurzel.clientHeight : innerHeight, ob = o.wurzel ? o.wurzel.getBoundingClientRect().top : 0, neu = [];
      nah.forEach(function (el) {
        if (!el.isConnected) { nah.delete(el); alle.delete(el); return; }
        if (stand.get(el) === 'an') return;
        var r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
        var sicht = Math.min(r.bottom, ob + rh) - Math.max(r.top, ob);
        if (sicht > 0 && (sicht / r.height >= 0.15 || sicht >= rh * 0.25 || (o.sofort && o.sofort(el)))) neu.push({ el: el, top: r.top });
      });
      neu.sort(function (a, b) { return richtung === 1 ? a.top - b.top : b.top - a.top; });
      neu.forEach(function (x, k) { stand.set(x.el, 'an'); an(x.el, richtung, Math.min(k, 7)); });
    }
    quelle.addEventListener('scroll', function () { clearTimeout(halt); halt = setTimeout(nachHalt, 120); }, { passive: true });

    return {
      beobachte: function (el) { if (el && el.nodeType === 1) { alle.add(el); rein.observe(el); raus.observe(el); } },
      lass: function (el) { alle.delete(el); nah.delete(el); rein.unobserve(el); raus.unobserve(el); stand.delete(el); clearTimeout(nachsehen.get(el)); nachsehen.delete(el); }
    };
  };
  window.Wiederkehr.sprung = sprung;
})();
