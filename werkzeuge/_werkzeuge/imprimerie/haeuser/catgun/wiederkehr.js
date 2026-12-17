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
    /* Nach dem Halt ist alles im Bild da (Oberchat 07.12.2026, Auftrag Leerbleiben: «Nach jedem Halt ist innerhalb der Auftrittsdauer alles im Bild voll da»):
       Ein Stück, das am Rand nur zu einem kleinen Teil im Bild steht (unter 15 %), spielte nie und blieb dort unsichtbar stehen. 140 ms nach dem letzten
       Scrollen fragt der Beobachter jedes wartende Stück neu; was dann im Bild ist, spielt, auch wenn nur ein Rand davon zu sehen ist. */
    var alle = new Set(), halt = false, haltT = 0;
    function nachHalt() {
      halt = true;
      alle.forEach(function (el) { if (!el.isConnected) { alle.delete(el); return; } if (stand.get(el) !== 'an') { rein.unobserve(el); rein.observe(el); } });
    }
    var rfR = 0; quelle.addEventListener('scroll', function () { if (!rfR) rfR = requestAnimationFrame(function () { rfR = 0; var y = lage(); if (y !== zuletzt) { richtung = y > zuletzt ? 1 : -1; zuletzt = y; } });   /* Richtung einmal je Bild lesen (Oberchat 16.12.2026, Ruckeln): scrollY im Scroll-Ereignis liess den Browser vor jedem Bild zusätzlich neu rechnen */
      halt = false; clearTimeout(haltT); haltT = setTimeout(nachHalt, 140); }, { passive: true });

    if (RUHIG) return {
      beobachte: function (el) { if (stand.get(el) !== 'an') { stand.set(el, 'an'); an(el, 1, 0); } },
      lass: function () {}, schon: function (el) { stand.set(el, 'an'); }
    };

    /* Zwei Beobachter. «rein» spielt ab 15 % im Bild. «raus» setzt erst zurück, wenn das Stück 160 px jenseits des Rands liegt: ein Beobachter misst
       die verschobene Startlage (48 px, .94) mit; ohne den Abstand würde ein Stück am Rand zwischen Spielen und Zurück hin und her springen. */
    /* Schnelles Scrollen (Oberchat 17.12.2026, Robert: «wenn ein Mensch … schneller scrollt», Regel 55): keine Auftritte beim Hereinscrollen.
       Was beim ersten Bericht des Beobachters schon Platz hat, aber ausserhalb des Bilds liegt, steht sofort fertig da (Auftritt gesetzt und an sein Ende gesprungen).
       Nur was im ersten Bild steht, spielt beim Öffnen. Versteckte Stücke (ohne Grösse, z. B. andere Ansicht) zählen erst, wenn sie Platz haben. */
    var gesehen = new WeakSet();
    /* Stücke ohne Platz (noch nicht auf der Seite, andere Ansicht) meldet der Beobachter erst wieder, wenn sie ins Bild kommen: sobald sie Platz haben, neu fragen */
    var platz = 'ResizeObserver' in window ? new ResizeObserver(function (l) { l.forEach(function (x) { var el = x.target;
      if (gesehen.has(el) || stand.get(el) === 'an') { platz.unobserve(el); return; }
      if (x.contentRect.width > 0 || x.contentRect.height > 0 || el.getClientRects().length) { platz.unobserve(el); rein.unobserve(el); rein.observe(el); } }); }) : null;
    function zuEnde(l) { l.forEach(function (el) { try { el.getAnimations({ subtree: true }).forEach(function (a) { try { var t = a.effect && a.effect.getComputedTiming(); if (t && isFinite(t.endTime)) a.finish(); } catch (x) {} }); } catch (x) {} }); }
    function erst(es) {
      var rest = [], fe = [], nachher = [];
      es.forEach(function (e) {
        var el = e.target, r = e.boundingClientRect;
        if (!gesehen.has(el) && !(r.width > 0 || r.height > 0) && platz && stand.get(el) !== 'an') platz.observe(el);
        if (!gesehen.has(el) && (r.width > 0 || r.height > 0)) {
          gesehen.add(el);
          if (!e.isIntersecting && stand.get(el) !== 'an') { stand.set(el, 'an'); rein.unobserve(el); an(el, 1, 0, true); fe.push(el); return;   /* viertes Zeichen «sofort»: ohne Staffel, gleich fertig */ }
          nachher.push(el);
        }
        rest.push(e);
      });
      if (fe.length) zuEnde(fe);
      /* im Bild, aber zu wenig für den Auftritt (Rand, Schwelle des Werkzeugs): spielt nicht später beim Scrollen, sondern steht gleich nach diesem Bericht fertig */
      if (nachher.length) Promise.resolve().then(function () { var l = []; nachher.forEach(function (el) { if (stand.get(el) !== 'an') { stand.set(el, 'an'); rein.unobserve(el); an(el, 1, 0, true); l.push(el); } }); if (l.length) zuEnde(l); });
      return rest;
    }
    var rein = new IntersectionObserver(function (es) {
      es = erst(es);
      var neu = [];
      es.forEach(function (e) {
        if (!e.isIntersecting || stand.get(e.target) === 'an') return;
        var rh = e.rootBounds ? e.rootBounds.height : innerHeight;
        if (e.intersectionRatio >= 0.15 || e.intersectionRect.height >= rh * 0.25 || (halt && e.intersectionRect.height > 0)) neu.push({ el: e.target, top: e.boundingClientRect.top });
      });
      if (!neu.length) return;
      /* Staffel in Leserichtung des Scrollens: nach unten von oben nach unten, nach oben von unten nach oben */
      var dir = richtung;
      neu.sort(function (a, b) { return dir === 1 ? a.top - b.top : b.top - a.top; });
      neu.forEach(function (x, k) { stand.set(x.el, 'an'); rein.unobserve(x.el); an(x.el, dir, Math.min(k, 7)); });
    }, { root: o.wurzel || null, threshold: [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.35, 0.5] });
    /* Ruhelage (wie Edit website 83ff2f3b, Oberchat 07.12.2026, Auftrag Leerbleiben): Der Beobachter misst die verschobene Lage. Ein Stück, das gerade aus seiner
       Startlage (48 px, .94) einfliegt, kann darum als «draussen» gemeldet werden, obwohl es an seinem Platz im Bild steht; dann ging es zurück und blieb nach einem
       Richtungswechsel unsichtbar stehen. Zurück geht ein Stück darum nur, wenn seine Ruhelage (ohne Verschiebung und Verkleinerung, aus offsetTop und den
       Scrollständen) 160 px jenseits des Rands liegt. Sonst wird nach 200 ms neu gefragt, bis es im Bild gemeldet wird oder wirklich draussen ist. */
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
        if (e.isIntersecting || stand.get(el) !== 'an') return;
        if (ruheDraussen(el)) { stand.set(el, 'aus'); aus(el); return; }
        nachsehen.set(el, setTimeout(function () { nachsehen.delete(el); if (stand.get(el) === 'an') { raus.unobserve(el); raus.observe(el); } }, 200));
      });
    }, { root: o.wurzel || null, rootMargin: '160px 0px 160px 0px', threshold: 0 });

    return {
      beobachte: function (el) { if (el && el.nodeType === 1) { alle.add(el); rein.observe(el);   /* einmal, dann steht er (Oberchat 16.12.2026, Ruckeln, Regel 55): kein Zurücksetzen beim Hinausscrollen */ } },
      lass: function (el) { alle.delete(el); rein.unobserve(el); raus.unobserve(el); stand.delete(el); clearTimeout(nachsehen.get(el)); nachsehen.delete(el); },
      /* schon gespielt (Print & feed, Oberchat 06.12.2026: «Kein Auftritt darf zweimal starten»): der Auftritt lief beim Wechsel sofort an, der erste Bericht des Beobachters startet ihn nicht noch einmal */
      schon: function (el) { stand.set(el, 'an'); }
    };
  };
})();
