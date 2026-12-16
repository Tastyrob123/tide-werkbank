/* Menus & price lists · KINILAW — Reiter- und Kachelwechsel (Oberchat 05.12.2026: «Reiterwechsel flüssig, keine springenden Höhen»; Vorlage Print & feed
   haeuser/catgun/nacht/reiterwechsel.js 3517ac0f, auf Menus umgestellt). Oberchat 06.12.2026 nach Roberts Test in Safari (00:05):
   1. Ein Klick auf Kachel, Reiter oder Seitenleiste scrollt die Seite nie. Die Kachelreihe bleibt unter dem Zeiger, nur der Inhalt darunter wechselt.
   2. Der alte Inhalt ist weg, bevor der neue kommt (180 ms aus, dann der neue), nie zwei Ansichten übereinander.
   3. Das Gold trägt immer seine Schrift (die Knopfreihe steht live über dem Wechsel).
   4. Rückmeldung sofort: der gewählte Knopf zeigt sein Gold im selben Bild; die Daten kommen vorab, gewartet wird nie auf Bilder.
   6. Die Auftritte laufen bei jedem Besuch neu (auch zurück zur Overview), sie beginnen, wenn der neue Inhalt erscheint.
   Lage: ändert die Fläche ihre Höhe (Simple 5609 px ↔ Advanced 580 px), geht die Seite so mit, dass die geklickte Reihe auf ihrer Höhe im Bildschirm bleibt.
   Bei «weniger Bewegung»: dieselben Wege ohne Ausblenden (Lage, kein Sprung). Gestaltung in uebergang.css (.cg-weg). */
(function () {
  'use strict';
  var H = document.documentElement;
  var SANFT = !(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);
  var C = function () { return window.cgCarte || {}; };
  var sichtbar = function (el) { return el && (el.offsetWidth || el.offsetHeight) ? el : null; };
  var q = function (s) { return sichtbar(document.querySelector(s)); };
  /* gewählter Knopf sofort (Gold, Kachel, Seitenleiste): die Leiste zeichnet carte.js danach neu */
  function zeigeGewaehlt(b) {
    var p = b.closest('#reiter, #kopf .tabs, #rand .r-unter, #rand nav, .umsch, .seg'); if (!p) return;
    var rd = b.closest('#rand'); if (rd) rd.__cgHtml = null;   /* von Hand gesetzt: der nächste Bau der Leiste zeichnet sie wieder ganz (look/leiste.js fuelle) */
    [].forEach.call(p.querySelectorAll('.an, [aria-current="true"], [aria-pressed="true"]'), function (x) { if (x === b) return; x.classList.remove('an'); if (x.getAttribute('aria-current') === 'true') x.setAttribute('aria-current', 'false'); if (x.hasAttribute('aria-pressed')) x.setAttribute('aria-pressed', 'false'); });
    if (b.closest('.umsch, .seg')) b.setAttribute('aria-pressed', 'true');
    else if (!b.matches('a.jetzt')) { b.classList.add('an'); if (b.closest('#reiter, #rand')) b.setAttribute('aria-current', 'true'); }
  }
  /* Arten: vorab (Daten, Seite), tun (Wechsel), reihe für die Lage, flaeche für das Gleiten der Höhe */
  var ARTEN = [
    { name: 'karte', knopf: '#kopf .tabs > button[data-z], #reiter button[data-z], #rand .r-unter button[data-z]', neu: true,
      gleich: function (b) { return C().sicht() === 'karte' && C().karte() === b.dataset.z; },
      vorab: function (b) { return C().vorladen(b.dataset.z); },
      tun: function (b) { return C().wechsel(b.dataset.z, true); },
      reihe: function (b) { return b.closest('#reiter') ? function () { return q('#reiter'); } : null; }, flaeche: function () { return q('#haupt'); } },
    { name: 'ueber', knopf: '#reiter button[data-akt="ueber"], #rand .r-unter button[data-akt="ueber"], #rand a.jetzt[data-akt="ueber"], #kopf .tabs > button[data-akt="ueber"]', neu: true,
      gleich: function () { return C().sicht() === 'ueber'; },
      vorab: function () { return C().ueberVorladen(); },
      tun: function () { return C().ueber(true); },
      reihe: function () { return null; }, flaeche: function () { return q('#haupt'); } },
    /* Robert 06.12.2026: Seite «Versions» (versionen.js); aus der Übersicht und der Seitenleiste beginnt sie oben, aus der Reiterzeile bleibt die Lage wie bei «Overview» */
    { name: 'versionen', knopf: '#reiter button[data-akt="versionen"], #rand .r-unter button[data-akt="versionen"], #kopf .tabs > button[data-akt="versionen"], #kopf .wkst > button[data-akt="versionen"], #ueber button[data-akt="versionen"]', neu: true,
      oben: function (b) { return !!b.closest('#ueber, #kopf .wkst'); },
      gleich: function () { return C().sicht() === 'versionen'; },
      vorab: function () { return C().versionenVorladen(); },
      tun: function () { return C().versionen(true); },
      reihe: function () { return null; }, flaeche: function () { return q('#haupt'); } },
    { name: 'umsch', knopf: '#arbeit .umsch > button[data-ansicht]',
      vorab: function (b) { return b.dataset.ansicht === 'website' ? C().webVorladen() : null; },
      reihe: function () { return function () { return q('#arbeit .umsch'); }; }, flaeche: function () { return q('#arbeit .vorschau'); } },
    { name: 'seg', knopf: '.seg > button[data-m]', stehen: true,
      ohne: function (b) { return b.dataset.m === 'frei' && C().handy(); },
      reihe: function () { return function () { return q('#kopf .seg') || q('#liste-kopf .seg'); }; }, flaeche: function () { return q('#haupt'); } }
  ];
  function oben(el) { return el ? el.getBoundingClientRect().top : null; }
  function anker(rf, y0) { if (!rf || y0 === null) return; var y1 = oben(rf()); if (y1 === null) return; var d = y1 - y0; if (Math.abs(d) > 1) window.scrollBy({ top: d, left: 0, behavior: 'instant' }); }

  /* Oberchat 06.12.2026 (Robert: «super hakelig … reagiert super langsam»), Vorlage Brand book livre.js › wechsle (38e69a5d): kein Seitenübergang des Browsers mehr.
     Der alte Inhalt blendet in 160 ms aus (nur opacity, will-change nur dabei); dann wird die neue Ansicht unsichtbar gebaut, ihre Auftritte stehen in der Startlage,
     und ein Bild später erscheint sie, die Auftritte laufen los. Keine Höhen-Animation, kein Messen während der Bewegung (die Lage wird einmal nach dem Bauen ausgeglichen). */
  var WEG_MS = 160, weiter = 0, lauf = 0, ruheT = 0, weg = [];
  function auftritte() {
    clearTimeout(ruheT); H.classList.remove('cg-ruhig');
    ruheT = setTimeout(function () { H.classList.add('cg-ruhig'); }, 1600);
  }
  function einflug() { if (window.cgEinflug) window.cgEinflug(); }
  /* FLUESSIG.md (06.12.2026, Robert 09:36–09:56): kein dunkles Loch. Rahmen, Hintergrund, Seitenleiste und Kopf bleiben stehen, nur Text und Inhalt blenden aus.
     Kopf: nur der Text (.wki); das Foto bleibt und das neue blendet darüber (carte.js kopf, --ef-alt). Vorschau und Liste: ihr Inhalt, die Tafeln bleiben.
     Kopf und Leiste unten werden beim Bau neu geschrieben, darum gilt dort eine Klasse an <html> (uebergang.css), die den Neubau überlebt. */
  function innen(x) {
    if (x.id === 'kopf') { H.classList.add('cg-aus-kopf'); return []; }
    if (x.id === 'leiste') { H.classList.add('cg-aus-leiste'); return []; }
    if (x.id === 'arbeit') return [].concat.apply([], [].map.call(x.children, innen));
    if (x.matches('#arbeit > .vorschau')) return [].slice.call(x.querySelectorAll(':scope > .vorschau__k, :scope > .vsf2, #vf, #web'));
    if (x.id === 'liste-k') return [].slice.call(x.children);
    return [x];
  }
  /* was ausblendet: alles in der Fläche ausser der geklickten Knopfreihe (und den Teilen, in denen sie steht) */
  var aus0 = false;
  function ausblenden(reihe, flaeche) {
    var aus = [];
    if (flaeche && reihe && flaeche.contains(reihe)) { for (var n = reihe; n && n !== flaeche && n.parentElement; n = n.parentElement) [].forEach.call(n.parentElement.children, function (x) { if (x !== n && !x.contains(reihe)) aus.push(x); }); }
    else if (flaeche) aus = [].slice.call(flaeche.children);
    aus = [].concat.apply([], aus.map(innen));
    /* Vorgehen Visitors (06.12.2026) Schritt 2: nur Sichtbares blendet aus. Stücke ausserhalb des Fensters sind sofort unsichtbar, ohne Übergang und ohne eigene Ebene;
       Bild für Bild sieht das gleich aus, weil sie niemand sieht. Erst alles messen, dann alles schreiben (ein Layout). */
    var hoch = innerHeight, ausser = aus.map(function (x) { var r = x.getBoundingClientRect(); return r.bottom < 0 || r.top > hoch || (!r.width && !r.height); });
    aus.forEach(function (x, i) { x.__cgWeg = ausser[i] ? 'cg-weg0' : 'cg-weg'; x.classList.add(x.__cgWeg); }); aus0 = true; return aus;
  }
  /* Goldtropfen (Oberchat 06.12.2026, 14:30): Simple/Advanced steht in der neuen Ansicht an anderer Stelle (Kopf ↔ Kopf der Liste) und wird neu gezeichnet.
     Die neue Knopfreihe und die Teile, in denen sie steht, sind ab dem ersten Bild da (kein Ausblenden, kein Auftritt), damit das Gold ohne Lücke weiterfliesst. */
  function stehenLassen(nb) {
    if (!nb) return;
    if (nb.closest('#kopf')) H.classList.remove('cg-aus-kopf');
    for (var n = nb; n && n !== document.body; n = n.parentElement) n.classList.remove('cg-weg', 'cg-weg0');
    if (window.cgEinflugStehe) window.cgEinflugStehe(nb);
  }
  function nachbau() { if (C().nachbau) C().nachbau(); }
  function zeigen() { nachbau(); weg.forEach(function (x) { x.classList.remove('cg-weg', 'cg-weg0'); }); weg = []; aus0 = false; H.classList.remove('cg-wechsel', 'cg-aus-kopf', 'cg-aus-leiste'); }
  /* FLUESSIG.md Punkt 2 (Robert 09:36): ein Unterpunkt der Seitenleiste, der eine andere Ansicht öffnet, zeigt sie von oben. Der Sprung geschieht sofort, zwischen dem
     Ausblenden der alten und dem Bau der neuen Ansicht (man sieht ihn nie); die Seitenleiste steht fest und bewegt sich nicht. Reiter und Kacheln bleiben, wo sie sind. */
  function nachOben() { if (window.scrollY || document.documentElement.scrollTop) window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); }

  function wechsle(art, b) {
    var meins = ++lauf, rf = art.reihe(b), y0 = rf ? oben(rf()) : null, vonOben = !!(art.neu && (b.closest('#rand') || (art.oben && art.oben(b))));
    if (art.neu && window.cgEinflugKurz && b.closest('#reiter, #kopf .tabs')) window.cgEinflugKurz();   /* carte-F69: Klick in die Reiterleiste, Auftritt in etwa 0,5 s */
    zeigeGewaehlt(b);   /* auch Simple/Advanced: das Gold fliesst ab dem Klick (Oberchat 06.12.2026, 14:30) */
    var p = art.vorab ? art.vorab(b) : null;
    var los = function () { var x; weiter = 1; try { x = art.tun ? art.tun(b) : b.click(); } finally { weiter = 0; } return Promise.resolve(x); };
    if (!SANFT) { Promise.resolve(p).catch(function () {}).then(function () { if (meins !== lauf) return; if (art.neu) auftritte(); if (vonOben) nachOben(); return los().then(function () { nachbau(); anker(rf, y0); if (art.neu) einflug(); }); }); return; }
    if (!aus0) { H.classList.add('cg-wechsel'); weg = ausblenden(rf ? rf() : null, art.flaeche ? art.flaeche(b) : null); }
    var warte = new Promise(function (ok) { setTimeout(ok, WEG_MS); });
    Promise.all([Promise.resolve(p).catch(function () {}), warte]).then(function () {
      if (meins !== lauf) return;   /* schon ein neuer Klick: gezeichnet wird nur die letzte Wahl */
      if (art.neu) auftritte();
      if (vonOben) nachOben();
      return los().then(function () {
        if (meins !== lauf) return;
        weg.forEach(function (x) { x.classList.add(x.__cgWeg || 'cg-weg'); });   /* der Kopf bekommt beim Bau seine Klassen neu (kopf()) und wäre sonst ein Bild zu früh sichtbar */
        if (art.stehen && rf) stehenLassen(rf());
        anker(rf, y0);
        /* LEISTUNG.md / FLUESSIG.md: Bau der sichtbaren Teile, Nachbau (Seitenleiste, Reiterzeile, Leiste unten), Einsammeln der Auftritte und das Sichtbarwerden
           je in einem eigenen Bild; der Nachbau als eigene Aufgabe gleich nach dem Bild */
        requestAnimationFrame(function () { setTimeout(function () { if (meins !== lauf) return; nachbau();
          requestAnimationFrame(function () { if (meins !== lauf) return; if (art.neu) einflug(); requestAnimationFrame(function () { if (meins === lauf) zeigen(); }); }); }, 0); });
      });
    }).catch(function () { if (meins === lauf) zeigen(); });
  }

  document.addEventListener('click', function (e) {
    if (weiter || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var b = e.target.closest && e.target.closest('button, a.jetzt'); if (!b || b.disabled || b.closest('#fenster')) return;
    var art = null; for (var i = 0; i < ARTEN.length; i++) if (b.matches(ARTEN[i].knopf)) { art = ARTEN[i]; break; }
    if (!art || !window.cgCarte || (art.ohne && art.ohne(b)) || C().offen() || H.classList.contains('auftakt')) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (art.gleich ? art.gleich(b) : (b.classList.contains('an') || b.getAttribute('aria-pressed') === 'true')) return;
    if (b.closest('#rand') && window.CG_LEISTE) { H.classList.remove('wo-rand-auf'); }   /* am Handy schliesst sich die Leiste nach der Wahl */
    wechsle(art, b);
  }, true);
})();
