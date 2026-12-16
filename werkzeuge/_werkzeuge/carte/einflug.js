/* Menus & price lists · KINILAW — Auftritte nach der Bewegungsvorgabe (Oberchat 06.12.2026, auftritt/TEMPO.md, laden/LADEN.md). Gestaltung in einflug.css.
   Wann ein Stück spielt, sagt die gemeinsame Vorlage wiederkehr.js (Robert 06.12.2026: «Ich will, dass es in beide Richtungen immer wieder passiert. Egal wie oft ich
   hoch oder runter scrolle. auf allen seiten.»): bei jedem Eintritt ins Bild ab 15 %, nach unten und nach oben, aus der Richtung des Scrollens; ganz aus dem Bild
   (160 px jenseits des Rands) zurück auf den Anfang. Staffel 110 ms in Leserichtung, höchstens 770 ms (TEMPO.md: zusammen höchstens 800 ms). Jeder neue Besuch einer Ansicht spielt neu (reiterwechsel.js ruft cgEinflug()).
   Nach dem Auftritt steht jedes Stück wieder ganz in Ruhe (Klassen weg, Titel wie vorher), damit Bearbeiten nie flackert. Mit «weniger Bewegung» steht alles still. */
(function () {
  'use strict';
  window.cgEinflug = function () {};
  if (!('IntersectionObserver' in window) || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  var H = document.documentElement;
  var SEITE = (document.currentScript && document.currentScript.getAttribute('data-seite')) || 'werkzeug';
  /* Stücke je Seite (genauere Arten zuerst): titel, bild, karte, stueck (Teil einer Karte), zeile */
  var ARTEN = SEITE === 'anleitung' ? [
    ['titel', 'main h1, main h2, main h3'],
    ['bild', 'main figure, main > img'],
    ['karte', 'main .stich > div, main .gesund, main .rep, main .pr-quit, main table, main pre, main blockquote'],
    ['stueck', 'main > .zuruck, main > p, main > h4, main > dl'],
    ['zeile', 'main li']
  ] : [
    ['titel', '#kopf h2, #ueber .stitel h3, #ueber .wve h4, #ueber .wab2 h4, #liste-kopf h4, #versionen .stitel h3, #versionen .vs-gk h4, #versionen .vs-ohne h4'],
    ['bild', '#kopf .wkb, #ueber .o2b, #ueber .mkfoto, #liste .r__b'],
    ['karte', '#ueber .o2, #ueber .mkarte, #ueber .ugk, #ueber .ugz, #ueber .ugl, #ueber .wve, #ueber .wab2, #arbeit > .vorschau, #arbeit > #liste-k, #versionen .vs-g, #versionen .vs-ohne, #versionen .vs-wand'],
    ['stueck', '#kopf .wki > :not(h2), #ueber .stitel .snr, #versionen .stitel .snr, #versionen .vs-wahl, #versionen .vs-k, #versionen .vs-rahmen, #versionen .vs-fuss'],
    ['zeile', '#liste .r, #liste .teil__k'],
    ['balken', '#ueber .sg7a > span, #ueber .sg7b > span, #ueber .tg6n, #ueber .tg6p']
  ];
  var DAUER = { titel: 1400, bild: 1800, karte: 1300, stueck: 1300, zeile: 1000, balken: 1400 };   /* TEMPO.md seit 06.12.2026 etwa 1,5-mal langsamer */
  var NIE = '[hidden], #reiter, #leiste, .tabs, #fenster, dialog, [aria-hidden="true"]';
  var lauf = 0, bis = 0, alle = [];
  /* carte-F69 (Entscheidung Robert 08.12.2026, Ankreuz-Karte 1): nach einem Klick in die Reiterleiste (#reiter, Reiter im Kopf) läuft der Auftritt des neuen Inhalts
     in etwa einer halben Sekunde: Staffel 30 ms je Stück (höchstens 90 ms), jeder Auftritt 380 ms (einflug.css .ef-kurz), auch der Zoom der Fotos (::before), den die
     gemeinsame Schicht nicht erreicht. Weg, Richtung und Art bleiben; Öffnen, Scrollen und Seitenleiste behalten ihr Tempo. reiterwechsel.js setzt KURZ. */
  var KURZ = 0, kurz = function () { return performance.now() < KURZ; };
  window.cgEinflugKurz = function () { KURZ = performance.now() + 1500; };

  function sichtbar(el) { return el.getClientRects().length && !el.closest(NIE); }

  /* Titel in Zeilen: jedes Wort messen (auch in <em>, <span>), Wörter einer Zeile in eine Maske. Gerollt wird eine Abschrift;
     die echten Knoten liegen solange beiseite und kommen danach unverändert zurück */
  /* Abschrift ohne Kennungen: sonst füllt namen.js jede Abschrift mit dem ganzen Namen, und Kennungen gäbe es doppelt */
  function blank(k) { [k].concat([].slice.call(k.querySelectorAll ? k.querySelectorAll('*') : [])).forEach(function (x) { [].slice.call(x.attributes || []).forEach(function (a) { if (a.name === 'id' || a.name.indexOf('data-') === 0) x.removeAttribute(a.name); }); }); return k; }
  function woerter(el) {
    var aus = [];
    (function geh(n, huelle) {
      [].forEach.call(n.childNodes, function (c) {
        if (c.nodeType === 3) ((window.HAUS_T ? HAUS_T(c.nodeValue) : c.nodeValue).match(/\S+\s*|\s+/g) || []).forEach(function (t) { aus.push(huelle(document.createTextNode(t))); });
        else if (c.nodeType === 1 && c.nodeName !== 'BR' && getComputedStyle(c).display === 'inline') geh(c, function (x) { var k = blank(c.cloneNode(false)); k.appendChild(x); return huelle(k); });
        else if (c.nodeType === 1) aus.push(huelle(blank(c.cloneNode(true))));
      });
    })(el, function (x) { return x; });
    return aus;
  }
  function zeilen(el) {
    if (el.__efZ) return true;
    var orig = [].slice.call(el.childNodes), teile = woerter(el);
    if (!teile.length || !/\S/.test(el.textContent)) return false;
    var hoch = getComputedStyle(el).height, vorher = el.style.height;   /* der Titel behält seine Höhe auf das Pixel (nichts darunter rückt) */
    var mess = teile.map(function (n) { var s = document.createElement('span'); s.appendChild(n); return s; });
    el.textContent = ''; mess.forEach(function (s) { el.appendChild(s); });
    var reihen = [], oben = null;
    mess.forEach(function (s, i) {
      var n = teile[i], umbruch = n.nodeName === 'BR' || (n.querySelector && n.querySelector('br') && !/\S/.test(n.textContent));
      if (umbruch) { oben = null; return; }   /* Umbruch: die nächste Zeile beginnt neu */
      if (!/\S/.test(n.textContent) && !(n.querySelector && n.querySelector('img,svg'))) { if (reihen.length) reihen[reihen.length - 1].push(n); return; }
      var t = s.offsetTop;
      if (oben === null || Math.abs(t - oben) > 4) { reihen.push([]); oben = t; }
      reihen[reihen.length - 1].push(n);
    });
    el.textContent = '';
    var masken = reihen.map(function (r) {
      var z = document.createElement('span'), inn = document.createElement('span'); z.className = 'ef-z'; z.setAttribute('data-sprache-nicht', '');   /* KINILAW: Wörter sind schon übersetzt */
      r.forEach(function (n) { inn.appendChild(n); }); z.appendChild(inn); el.appendChild(z); return inn;
    });
    el.style.height = hoch; if (getComputedStyle(el).display === 'block') el.classList.add('ef-block');
    el.__efZ = { orig: orig, masken: masken, h: vorher };
    return true;
  }
  function zeilenZurueck(el) {
    var z = el.__efZ; if (!z) return; el.__efZ = null; el.style.height = z.h;
    var unsere = [].every.call(el.childNodes, function (n) { return n.nodeType === 1 && n.classList.contains('ef-z'); });
    if (!unsere) return;   /* inzwischen neu geschrieben (Kopf neu gezeichnet): so lassen */
    el.textContent = ''; z.orig.forEach(function (n) { el.appendChild(n); });
  }

  /* Bild: das Foto liegt für die Dauer als eigene Ebene (::before) im Rahmen; der Rahmen selbst zeigt solange nur seine Farbe */
  function bildVon(el) { return el.style.backgroundImage || el.getAttribute('data-bild') || ''; }
  /* Tempo (Oberchat 06.12.2026): erst alle Stücke messen, dann alle schreiben; nie ein Mass zwischen zwei Schreibvorgängen (sonst rechnet Safari jedes Mal neu) */
  function messen(el, art) {
    var m = { flaeche: el.offsetWidth * el.offsetHeight, hoch: el.offsetHeight };
    if (art === 'bild') { var cs = getComputedStyle(el); m.bg = bildVon(el) || cs.backgroundImage; m.statisch = cs.position === 'static'; }
    /* TIDE (Robert 15.12.2026, Safari, Editor ARVE): die hellen Abschnittskarten (.r--rubrik) blitzten auf, weil ihre helle Fläche getrennt hinter dem schon vollen Foto
       einblendete. Sie kommen darum als ein Stück (Fläche, Foto, Titel zusammen, wie eine Zeile ohne Bild); die dunklen Eintragszeilen bleiben wie sie sind. */
    if ((art === 'karte' || art === 'stueck' || art === 'zeile') && !(art === 'karte' && m.hoch > innerHeight * 1.2) && !el.classList.contains('r--rubrik') && el.querySelector(BILD)) {
      var c = getComputedStyle(el);
      m.rahmen = { backgroundImage: c.backgroundImage, backgroundColor: c.backgroundColor, backgroundSize: c.backgroundSize, backgroundPosition: c.backgroundPosition, backgroundRepeat: c.backgroundRepeat,
        backdropFilter: c.backdropFilter || 'none', webkitBackdropFilter: c.webkitBackdropFilter || c.backdropFilter || 'none' };
      m.teile = teile(el);
    }
    return m;
  }
  /* Karten mit Bild (Auftrag Leerbleiben 06.12.2026, Klarstellung: «Das Bild ist ab dem ersten Bild voll sichtbar und zoomt nur. Einblenden, Steigen und Unschärfe
     laufen auf Rahmen, Text und Knöpfen der Karte, mit gleichem Weg und gleicher Dauer. Das Bild sitzt an seinem Platz in der Karte.»). Vorher blendete die ganze
     Karte von Deckkraft 0 ein; durch die Glastafel sah man dabei statt der Fotos nur den verschwommenen Hintergrund (Robert: «nur ein unscharfer Fleck»).
     Die Karte steigt und wächst als Ganzes wie bisher; ihr Grund (Verlauf und Glas) liegt für die Dauer in einer eigenen Schicht (.ef-rahmen), die einblendet,
     ihr Rand und Schatten blenden mit ein; Text und Knöpfe blenden ein wie bisher die Karte, mit Unschärfe, wo die Karte sie hat. Die Bilder stehen. */
  var BILD = 'img, iframe, video, canvas, .ef-bild, .o2b, .mkfoto, .ugf, .ugcf, .r__b, [data-bild], [style*="background-image"]';
  function teile(el) {
    var aus = [];
    [].forEach.call(el.children, function (c) {
      if (c.classList.contains('ef-rahmen') || c.matches(BILD)) return;
      if (c.querySelector(BILD)) aus = aus.concat(teile(c)); else if (!c.__efArt) aus.push(c);
    });
    return aus;
  }
  function mitBild(el, m) {
    if (!m.rahmen) return;
    var r = el.__efRahmen || document.createElement('div'); r.className = 'ef-rahmen';
    for (var k in m.rahmen) r.style[k] = m.rahmen[k];
    if (!r.isConnected) el.appendChild(r); el.__efRahmen = r;
    el.style.setProperty('background', 'none'); el.style.setProperty('backdrop-filter', 'none'); el.style.setProperty('-webkit-backdrop-filter', 'none');
    el.__efTeile = m.teile; m.teile.forEach(function (t) { t.classList.add('ef-teil'); });
    el.classList.add('ef-mitbild');
  }
  function ohneBild(el) {
    if (!el.__efRahmen && !el.__efTeile) return;
    if (el.__efRahmen) { el.__efRahmen.remove(); el.__efRahmen = null; }
    (el.__efTeile || []).forEach(function (t) { t.classList.remove('ef-teil'); }); el.__efTeile = null;
    el.style.removeProperty('background'); el.style.removeProperty('backdrop-filter'); el.style.removeProperty('-webkit-backdrop-filter');
    el.classList.remove('ef-mitbild');
  }
  function vorbereiten(el, art, m) {
    m = m || el.__efM; el.__efM = m;
    /* sehr hohe Tafeln (Liste, 5600 px) bleiben stehen: als eine Ebene verkleinert malt Safari sie nicht sicher; ihr Titel und ihre Zeilen kommen einzeln */
    if (art === 'karte' && m.hoch > innerHeight * 1.2) return false;
    if (art === 'bild') { if (!m.bg || m.bg === 'none') return false; el.style.setProperty('--ef-bg', m.bg); }
    if (art === 'titel' && !zeilen(el)) return false;
    el.classList.add('ef-' + art);
    if (art === 'bild' && m.statisch) el.classList.add('ef-rel');
    if (m.rahmen) mitBild(el, m);
    return true;
  }
  function aufraeumen(el) {
    clearTimeout(el.__efT); el.__efT = 0; el.__efStehe = false; if (el.__efBlur) { el.__efBlur = false; unscharfJetzt--; }
    if (el.__efQ) { var qi = SCHLANGE.indexOf(el.__efQ); if (qi >= 0) SCHLANGE.splice(qi, 1); el.__efQ = null; }
    el.classList.remove('ef-wart', 'ef-zur', 'ef-los', 'ef-titel', 'ef-bild', 'ef-karte', 'ef-stueck', 'ef-zeile', 'ef-balken', 'ef-blur', 'ef-rel', 'ef-block', 'ef-kurz');
    el.style.removeProperty('--ef-d'); el.style.removeProperty('--ef-bg');
    ohneBild(el);
    zeilenZurueck(el);
  }
  /* Unschärfe nur auf kleinen Karten (Kacheln), nie auf grossen Tafeln oder Fotos, höchstens acht zugleich (Safari bleibt flüssig) */
  var unscharfJetzt = 0;
  function unscharf(el) { return (el.__efM ? el.__efM.flaeche : 1e9) < 90000 && unscharfJetzt < 8; }
  function los(el, art, d, dir) {
    if (art === 'bild') { var bg = bildVon(el); if (bg && el.__efM && bg !== el.__efM.bg) { el.__efM.bg = bg; el.style.setProperty('--ef-bg', bg); } }
    if (art === 'karte' && unscharf(el)) { el.classList.add('ef-blur'); unscharfJetzt++; el.__efBlur = true; }
    el.style.setProperty('--wk-dir', dir || 1);
    el.style.setProperty('--ef-d', d + 'ms');
    var kz = kurz(), schritt = kz ? 30 : 110; if (kz) el.classList.add('ef-kurz');
    if (art === 'titel' && el.__efZ) el.__efZ.masken.forEach(function (m, i) { m.style.setProperty('--ef-d', (d + i * schritt) + 'ms'); });
    el.classList.remove('ef-wart', 'ef-zur'); el.classList.add('ef-los');
    var n = art === 'titel' && el.__efZ ? (el.__efZ.masken.length - 1) * schritt : 0;
    /* fertig: das Stück steht wieder ganz in Ruhe (Klassen weg, Titel wie vorher). Angehaltene Auftritte (Auftakt, Wechsel) zählen erst ab dem Weiterlaufen */
    var ende = function () {
      if (H.classList.contains('auftakt') || H.classList.contains('cg-halt')) { el.__efT = setTimeout(ende, 120); return; }
      el.__efT = setTimeout(function () { aufraeumen(el); el.style.removeProperty('--wk-dir');
        if (el.classList.contains('mit-alt')) { el.classList.remove('mit-alt'); el.style.removeProperty('--ef-alt'); } }, d + DAUER[art] + n + 120);   /* das bisherige Foto (Wechsel) braucht es nach dem Auftritt nicht mehr */
    };
    ende();
  }
  /* FLUESSIG.md (06.12.2026): höchstens acht Stücke beginnen im selben Bild. Jedes Stück beginnt zu seinem Zeitpunkt in der Staffel (110 ms, höchstens 770 ms)
     selbst, statt dass alle im selben Bild mit Verzögerung starten; will-change hat es erst ab dann. Die Zeiten zählen ab dem Ende eines Anhaltens (Auftakt, Wechsel). */
  var SCHLANGE = [], schlangeT = 0, GLEICH = 8;
  function anstellen(el, art, d, dir) {
    if (el.__efQ) return;
    el.__efQ = { el: el, art: art, d: d, dir: dir, t: null }; SCHLANGE.push(el.__efQ);
    if (!schlangeT) schlangeT = requestAnimationFrame(abarbeiten);
  }
  function abarbeiten() {
    schlangeT = 0; if (!SCHLANGE.length) return;
    if (!H.classList.contains('auftakt') && !H.classList.contains('cg-halt')) {
      var jetzt = performance.now(), n = 0;
      SCHLANGE.forEach(function (q) { if (q.t === null) q.t = jetzt + q.d; });
      SCHLANGE.sort(function (a, b) { return a.t - b.t; });
      while (SCHLANGE.length && n < GLEICH && SCHLANGE[0].t <= jetzt + 8) { var q = SCHLANGE.shift(); q.el.__efQ = null; if (q.el.isConnected && q.el.__efArt) { los(q.el, q.art, 0, q.dir); n++; } }
    }
    if (SCHLANGE.length) schlangeT = requestAnimationFrame(abarbeiten);
  }
  /* Wiederkehr (Vorlage wiederkehr.js): spielt bei jedem Eintritt ins Bild, nach unten und nach oben; ganz aus dem Bild (160 px jenseits) zurück auf den Anfang */
  var rollZeit = -1e9;
  addEventListener('scroll', function () { rollZeit = performance.now(); }, { passive: true, capture: true });
  function rollt() { var t = performance.now(); return t - rollZeit < 250 && t > bis; }   /* gescrollt, und nicht im Aufbau einer Ansicht (bis) */
  /* Wartezeit der nächsten Tafel um das Stück: wartet sie in der Staffel, ihre Restzeit; steht sie schon sichtbar da oder spielt sie, 0 (ihr Inhalt beginnt im
     nächsten Bild); -1, wenn es keine Tafel gibt oder sie noch unsichtbar ausserhalb der Staffel wartet */
  function mitTafel(el) {
    for (var k = el.parentElement; k && k !== document.body; k = k.parentElement) if (k.__efArt) {
      if (k.__efQ) return k.__efQ.t === null ? k.__efQ.d : Math.max(0, k.__efQ.t - performance.now());
      return k.classList.contains('ef-wart') ? -1 : 0; }
    return -1;
  }
  var wk = window.Wiederkehr ? Wiederkehr({
    /* Robert 06.12.2026 (über den Oberchat): «die großen Überschriften brauchen immer einen Moment zu lange». Titel warten nie in der Staffel: sie starten im ersten Bild
       der neuen Ansicht, mit dem übrigen Hero. Richtung, Weg, Maske und die 110 ms zwischen ihren Zeilen bleiben; alle anderen Stücke behalten ihre Staffel. */
    /* Hakeln beim Scrollen (Oberchat 06.12.2026, Robert «dann hängt die und dann … kommt alles so richtig schnell auf einmal»): was beim Scrollen ins Bild kommt,
       beginnt im nächsten Bild; die Staffel (110 ms je Stück, höchstens 770 ms) gilt beim Öffnen und beim Wechsel einer Ansicht. Vorher warteten Stücke beim schnellen
       Scrollen bis zu 775 ms unsichtbar im Bild und kamen dann gesammelt. Weg, Dauer und Art jedes Auftritts bleiben. */
    /* Leere Tafel nach dem Wechsel (Oberchat 07.12.2026, Robert in Safari, Coffee & juices, ein Stück gescrollt: «wieso hakt es immernoch so ??»): die Zeilen der Liste
       standen in der Staffel hinter ihrer Tafel und warteten bis zu 770 ms, die Tafel stand solange leer im Bild, nur mit dem Foto einer Zeile. Ein Stück in einer
       Tafel, die schon sichtbar steht, gerade auftritt oder in der Staffel wartet, beginnt jetzt mit ihr. Das gilt nur für Zeilen (Liste); Balken, Fotos und
       Karten behalten ihre Staffel. Weg, Dauer und Art jedes Auftritts bleiben. */
    an: function (el, dir, i) { if (el.__efStehe) { el.__efStehe = false; return; } if (!el.__efArt) return;
      var d = el.__efArt === 'titel' || rollt() ? 0 : kurz() ? Math.min(i * 30, 90) : Math.min(i * 110, 770), v = el.__efArt === 'zeile' ? mitTafel(el) : -1;
      anstellen(el, el.__efArt, v >= 0 ? Math.min(d, v) : d, dir); },
    /* zurückgesetzt (ganz aus dem Bild): wartet unsichtbar an seinem Platz ohne Verschiebung (ef-zur, wie Brand book editor 3cb6a1f1); woher es kommt, sagt der nächste Eintritt */
    aus: function (el) { var art = el.__efArt; if (!art) return; aufraeumen(el); if (vorbereiten(el, art)) el.classList.add('ef-wart', 'ef-zur'); }
  }) : null;
  /* neue Stücke einsammeln: in die Startlage, dann beobachten. Was im Bild ist, spielt sofort (erster Bericht des Beobachters), gestaffelt in Leserichtung */
  /* Ankunft aus einem anderen Werkzeug (Oberchat 06.12.2026, 150–1100 ms nur 30 Bilder je Sekunde): die gemeinsame Schicht bringt den Inhalt als Ganzes mit ihrem
     Übergang und setzt jeden Auftritt darin auf 1 ms (_schicht/wechsel.css, html.nl-ankunft). Was beim Ankommen im Bild steht, wird darum gar nicht erst vorbereitet
     (kein Zerlegen der Titel, keine Klassen, keine Stile): Bild für Bild sieht es gleich aus, und das lebende Bild des Übergangs muss nicht bei jeder Änderung neu
     gezeichnet werden. Es wird beobachtet wie jedes Stück; verlässt es das Bild, steht es bereit und spielt beim nächsten Eintritt. Was unter dem Bildschirm liegt,
     wird wie immer vorbereitet und spielt beim Hereinscrollen. Massstab wie wiederkehr.js: 15 % des Stücks oder ein Viertel des Fensters. */
  function imBild(el) {
    var r = el.getBoundingClientRect(), vh = innerHeight, h = Math.min(r.bottom, vh) - Math.max(r.top, 0);
    return h > 0 && r.right > 0 && r.left < innerWidth && (h >= r.height * 0.15 || h >= Math.min(vh * 0.25, 30));   /* wie wiederkehr.js (07.12.2026: auch ab 30 px) */
  }
  function sammeln() {
    if (!wk) return;
    var neu = [], ank = H.classList.contains('nl-ankunft');
    ARTEN.forEach(function (a) {
      [].forEach.call(document.querySelectorAll(a[1]), function (el) {
        if (el.__efLauf === lauf) return; el.__efLauf = lauf;
        if (sichtbar(el)) { var m = messen(el, a[0]); if (ank) m.im = imBild(el); neu.push([el, a[0], m]); }
      });
    });
    /* Titel zuerst (sie messen ihre Wörter), dann alles andere nur schreiben */
    neu.sort(function (x, y) { return (y[1] === 'titel') - (x[1] === 'titel'); });
    neu.forEach(function (x) {
      var el = x[0]; el.__efArt = x[1];
      if (x[2].im) { el.__efM = x[2]; el.__efStehe = true; alle.push(el); wk.beobachte(el); return; }
      if (!vorbereiten(el, x[1], x[2])) return;
      el.classList.add('ef-wart'); alle.push(el); wk.beobachte(el);
    });
  }
  function neu() {
    alle.forEach(function (el) { if (wk) wk.lass(el); aufraeumen(el); el.style.removeProperty('--wk-dir'); }); alle = [];
    lauf++; bis = performance.now() + 1500;
    sammeln();
  }
  /* was kurz nach dem Erscheinen noch nachgezeichnet wird (Daten der Overview, Liste, Kopf), kommt mit; danach ist Bearbeiten wieder ganz ruhig */
  var geplant = false;
  function eigen(r) { var t = r.target; return t.nodeType === 1 && (t.__efZ || t.classList.contains('ef-z') || (t.parentNode && t.parentNode.classList && t.parentNode.classList.contains('ef-z')) || t.classList.contains('ef-titel')); }
  new MutationObserver(function (recs) {
    if (performance.now() > bis && !H.classList.contains('auftakt')) return;
    if (recs.every(eigen)) return;
    if (geplant) return; geplant = true;
    /* maison-F50: bei der Ankunft aus einem anderen Werkzeug wird das, was im Bild steht, gar nicht vorbereitet (siehe oben); das Einsammeln läuft darum dort in einer
       eigenen Aufgabe nach dem Bau statt im selben Zug (vorher zusammen 74 ms, vierfach gedrosselt). Sonst wie bisher vor dem nächsten Bild. */
    if (H.classList.contains('nl-ankunft')) setTimeout(function () { geplant = false; sammeln(); }, 0);
    else Promise.resolve().then(function () { geplant = false; sammeln(); });
  }).observe(document.body, { childList: true, subtree: true });
  window.cgEinflug = neu;
  /* Goldtropfen (Oberchat 06.12.2026, 14:30): die Teile um eine geklickte Knopfreihe stehen sofort (reiterwechsel.js stehenLassen); der nächste Eintritt ins Bild spielt wieder */
  window.cgEinflugStehe = function (el) { for (; el && el !== document.body; el = el.parentElement) if (el.__efArt) { aufraeumen(el); el.__efStehe = true; } };
  /* Öffnen der Seite: während des Auftakts ist alles angehalten (auftakt.js); was bis dahin gezeichnet ist, steht bereit und läuft mit dem Erscheinen los */
  var start = function () { lauf++; bis = performance.now() + 1500; sammeln(); };
  start(); if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { bis = performance.now() + 1500; sammeln(); });
  if (SEITE === 'anleitung') try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) {}   /* jede Seite öffnet oben (wie auftritte.js) */
  if (H.classList.contains('auftakt')) new MutationObserver(function (m, o) { if (!H.classList.contains('auftakt')) { o.disconnect(); bis = performance.now() + 1500; } }).observe(H, { attributes: true, attributeFilter: ['class'] });
})();
