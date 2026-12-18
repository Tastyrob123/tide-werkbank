/* kleid/catgun.js · Hauswerte für oberflaeche.js (TIDE Boutique Hotel Hamburg; Kopie vom 22.11.2026, umgestellt 13.12.2026). Kopie der Vorlage Culinarium (kleid/culinarium.js), umgebaut.
   Im <head> VOR allen Stilen laden (ohne defer). Rahmen «Die Bühne»: Kopf dunkel wie die Tinte der Wortmarke, Raum hell wie der weisse Putz der Rundbögen.
   Liegt bis zum gemeinsamen Kleid des Control panel (_werkzeuge/oberflaeche/) im Revier von Edit website und wird unter /tide-werkbank/werkzeuge/_werkzeuge/bureau/_ob/ ausgeliefert.
   Fotos und Schriften kommen aus der Website (/tide-werkbank/werkzeuge/assets/bild/<schlüssel>-<breite>.webp, /tide-werkbank/werkzeuge/assets/schrift/), Zeichen aus drucksachen/zeichen/. */
window.WO_HAUS = { kurz: 'catgun', name: 'TIDE', voll: 'TIDE Boutique Hotel Hamburg', ort: 'Övelgönne, Hamburg', welt: 'bar', rahmen: 'buehne', anrede: 'you', sprache: 'en',
  /* Foto des Startbilds: Luftbild des Hauses mit Steg (Platz b24) */
  foto: '/tide-werkbank/werkzeuge/assets/bild/b24-1200.webp', fotoKlein: '/tide-werkbank/werkzeuge/assets/bild/b24-800.webp', fotoFarbe: '#867b64', fotoGroessen: [800, 1200], fotoAlt: 'Luftbild: TIDE am Strand, der Steg mit den Steghäusern, gegenüber der Containerterminal',
  /* Zeichen im Ring: das Et-Zeichen der Wortmarke (drucksachen/zeichen/et-schwarz.svg, aus dem Profilbild nachgezogen) */
  zeichen: '/tide-werkbank/werkzeuge/_werkzeuge/bureau/_ob/kleid/catgun-zeichen.svg', zeichenMass: 2, wortmarke: '', wortmarkeMass: 1.16,
  /* Namen der Werkzeuge: die EINE Stelle (CLAUDE.md, Tabelle «Was gebaut wird»). Dateien, Schlüssel und Adressen bleiben (maison, bureau, carte …). */
  namen: { zentrale: 'Control panel', website: 'Edit website', karten: 'Menus & price lists', gaeste: 'Guests', marke: 'Brand book', besuche: 'Visitors', druck: 'Print & feed' },
  saetze: { zentrale: 'All tools in one place, each with its state.',
    website: 'Change the website yourself: texts, photos, phone, hours, a notice for guests.',
    karten: 'Dishes, drinks and prices. The menu page and the price lists come from here.',
    gaeste: 'Questions from guests that the chat could not answer.',
    marke: 'Logo, photos, colours and fonts of the house in one place.',
    besuche: 'Who visits the website: from where, when, which pages.',
    druck: 'Signs, stickers and posts in the style of the house.' },
  wege: { zentrale: '/tide-werkbank/werkzeuge/_werkzeuge/maison/', website: '/tide-werkbank/werkzeuge/_werkzeuge/bureau/', karten: '/tide-werkbank/werkzeuge/_werkzeuge/carte/', gaeste: '/tide-werkbank/werkzeuge/_werkzeuge/reception/', marke: '/tide-werkbank/werkzeuge/_werkzeuge/livre/', besuche: '/tide-werkbank/werkzeuge/_werkzeuge/registre/', druck: '/tide-werkbank/werkzeuge/_werkzeuge/imprimerie/' },
  /* Prüfserver je Werkzeug (_werkzeuge/<schlüssel>/AUFTRAG.md); Wege zwischen Werkzeugen immer 127.0.0.1, nie localhost (Fehlerbuch 10a) */
  ports: { karten: 9801, zentrale: 9802, marke: 9803, website: 9804, sticker: 9805, gaeste: 9806, besuche: 9807, markeneditor: 9808, druck: 9809, werkbank: 9810, unterbau: 9810 } };
/* Lokal (Prüfserver je Werkzeug) zeigen die Wege zu den ANDEREN Werkzeugen auf deren eigenen Server unter 127.0.0.1, nie auf den eigenen Port
   (Fund culinarium-reception 28.10.2026: der Knopf «La Maison» öffnete /tide-werkbank/werkzeuge/_werkzeuge/maison/ auf einem fremden Port ohne Stand-Wege; Fehlerbuch 10a). Online bleiben sie relativ.
   Wer selbst schon absolute Wege setzt: nur Wege umschreiben, die noch mit «/» beginnen (WO_HAUS.wegeLokal = true zeigt, dass es hier geschah). */
/* Edit website (Prüfung 23.11.2026, Punkt 19): die Wege bleiben auch lokal relativ; serve.py leitet unter /tide-werkbank/werkzeuge/_werkzeuge/<schlüssel>/ zum Port des
   Werkzeugs weiter, wenn es läuft, sonst zeigt es eine Seite «läuft auf diesem Rechner noch nicht» mit Weg zurück. So führt kein Knopf ins Leere. */
WO_HAUS.wegeLokal = true;
/* Neuer Look (Robert 24.11.2026, gewählt: _entwurf-dashboard/website-bereich/gewaehlt.html): Seitenleiste wie im Control panel (maison/index.html › dx-rail),
   Kurzsätze der Werkzeuge wie dort vor dem Laden ihrer Stände, Aufgaben und Seiten-Symbole wie in website-bereich/bau.py (OFT, PAGES). */
WO_HAUS.dash = {
  marke: '/tide-werkbank/werkzeuge/_werkzeuge/bureau/dash/wortmarke-weiss.svg', ort: 'Övelgönne, Hamburg',
  guides: '/tide-werkbank/werkzeuge/_werkzeuge/maison/#akademie', guidesZahl: 'In the control panel',
  werkzeuge: [['bureau', 'Website', 'web', ''], ['carte', 'Menus', 'menu', 'Food and drinks with prices'], ['reception', 'Guests', 'chat', 'Guest questions and the chat'],
    ['livre', 'Brand book', 'buch', 'Logo, colours, fonts, photos'], ['markenbuch-editor', 'Brand editor', 'palette', 'Keeping the brand book up to date'],
    ['sticker', 'Stickers', 'sticker', 'Stickers with the logo'], ['imprimerie', 'Print & feed', 'druck', 'Signs, coasters, posts'], ['registre', 'Visitors', 'besuch', 'Visits to the website']],
  oft: [['text', 'Change a text', 'Click it on the page', 'b14', 'text'], ['foto', 'Change a photo', 'Choose or upload', 'b16', 'foto'],
    ['uhr', 'Phone, address & hours', 'Auf allen sieben Seiten', 'b06', 'angaben'], ['megafon', 'Notice for guests', 'Top of every page, with dates', 'b10', 'hinweis'],
    ['preis', 'Times', 'Times, sizes, durations', 'b13', 'zahlen'], ['verlauf', 'Earlier versions', 'Every publish is kept', 'b31', 'verlauf']],
  seiten: { start: ['haus'], karte: ['menu', 'Dishes & prices in Menus & price lists'], siargao: ['pin'], hamburg: ['pin'], geschichte: ['buch'] }
};
(function () {
  if (WO_HAUS.wegeLokal || !/^(127\.0\.0\.1|localhost)$/.test(location.hostname)) return;
  Object.keys(WO_HAUS.wege).forEach(function (k) {
    var p = WO_HAUS.ports[k], w = WO_HAUS.wege[k];
    if (p && String(p) !== location.port && w.charAt(0) === '/') WO_HAUS.wege[k] = 'http://127.0.0.1:' + p + w;
  });
  WO_HAUS.wegeLokal = true;
})();
document.documentElement.setAttribute('data-wo-haus', WO_HAUS.kurz);
document.documentElement.setAttribute('data-wo-rahmen', WO_HAUS.rahmen);
try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) {}
/* Bewegung der Werkzeuge (29.10.2026): bewegung.js neben oberflaeche.js, async und mit wenig Vorrang nachgeladen, damit es nie vor dem ersten Knopf steht */
(function () {
  var me = document.currentScript, s = document.createElement('script');
  s.src = (me && me.src ? new URL('../bewegung.js', me.src).href : '/tide-werkbank/werkzeuge/_werkzeuge/bureau/_ob/bewegung.js') + '?v=169a56cbd0';   /* Fassung hochzählen, wenn bewegung.js sich ändert */
  s.async = true; s.setAttribute('fetchpriority', 'low'); document.head.appendChild(s);
})();
/* Titel fliegen zeilenweise hoch (Kriterium 37, 30.10.2026). WO_ZEILEN(el) setzt jedes Wort eines Titels in <span class="wo-w"> und schreibt die Zeile als --z daran;
   die Wörter einer Zeile steigen zusammen, Zeile für Zeile gestaffelt. Ändert sich dabei der Umbruch (Silbentrennung, sehr lange Wörter), bleibt der Titel unberührt.
   Hier im Kleid (ohne defer), damit der Titel des Startbilds schon vor dem ersten Bild geteilt ist; bewegung.js nutzt dieselbe Funktion für die Zwischentitel. */
window.WO_ZEILEN = function (el) {
  if (!el || el.hasAttribute('data-wo-zl')) return !!(el && el.classList.contains('wo-zl'));
  var h0 = el.offsetHeight; if (!h0) return false;   /* verborgen: später, wenn er zu sehen ist */
  el.setAttribute('data-wo-zl', '');
  var w0 = Math.max(el.scrollWidth, el.clientWidth), roh = el.innerHTML, tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), t, ts = [];
  while ((t = tw.nextNode())) if (/\S/.test(t.data) && !t.parentNode.closest('svg')) ts.push(t);
  if (!ts.length) return false;
  ts.forEach(function (t) {
    var f = document.createDocumentFragment();
    t.data.split(/(\s+)/).forEach(function (s) {
      if (!s) return;
      if (/^\s+$/.test(s)) { f.appendChild(document.createTextNode(s)); return; }
      var w = document.createElement('span'); w.className = 'wo-w'; w.textContent = s; f.appendChild(w);
    });
    t.parentNode.replaceChild(f, t);
  });
  if (el.offsetHeight !== h0 || el.scrollWidth > w0 + 1) { el.innerHTML = roh; return false; }
  var z = -1, oben = -1e9, halb = parseFloat(getComputedStyle(el).fontSize) * 0.5;
  el.querySelectorAll('.wo-w').forEach(function (w) { var y = w.getBoundingClientRect().top; if (y > oben + halb) { z++; oben = y; } if (z) w.style.setProperty('--z', z); });
  el.classList.add('wo-zl');
  return true;
};
/* Der Titel des Startbilds: geteilt, sobald er im Dokument steht (vor dem ersten Bild, der Auftritt beginnt erst nach 0,18 s) */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('MutationObserver' in window)) return;
  var plan = 0, ro = null, warten = [];
  /* gemeinsam-F34 Rest (Runde 2, 09.12.2026): ein verborgener Titel (Print & feed: 8 von 9, in anderen Ansichten) wartet nicht mehr darauf, dass irgendwo im Dokument
     ein Knoten dazukommt (vorher bei jedem Schub eine Suche über die ganze Seite, 63 je Aufruf). Ein ResizeObserver meldet ihn, sobald er eine Grösse bekommt,
     noch vor dem Zeichnen; dann wird nur er geteilt. */
  function eins(h) {
    if (!h.isConnected || h.hasAttribute('data-wo-zl') || document.documentElement.classList.contains('still')) return;
    var a = h.getAnimations ? h.getAnimations() : [];
    if (a.some(function (x) { return (x.currentTime || 0) > 120; })) { h.setAttribute('data-wo-zl', ''); return; }   /* läuft schon: bleibt ein Block, nie zurückspringen */
    if (!h.offsetHeight && !h.hasAttribute('data-wo-zl')) { if (!ro && 'ResizeObserver' in window) ro = new ResizeObserver(function (es) { es.forEach(function (e) { if (e.target.offsetHeight) { ro.unobserve(e.target); eins(e.target); } }); }); if (ro) ro.observe(h); return; }
    WO_ZEILEN(h);
  }
  function teile() {
    plan = 0; var l = warten; warten = [];
    l.forEach(eins);
  }
  var SEL = '.wo-sb__h:not([data-wo-zl])';
  function sammle(ms) {
    for (var i = 0; i < ms.length; i++) {
      var t = ms[i].target, n = ms[i].addedNodes, c;
      if (t.nodeType === 1 && (c = t.closest(SEL)) && warten.indexOf(c) < 0) warten.push(c);
      for (var j = 0; j < n.length; j++) if (n[j].nodeType === 1) {
        if (n[j].matches(SEL)) { if (warten.indexOf(n[j]) < 0) warten.push(n[j]); }
        else if (n[j].firstElementChild) n[j].querySelectorAll(SEL).forEach(function (h) { if (warten.indexOf(h) < 0) warten.push(h); });
      }
    }
    return warten.length > 0;
  }
  [].forEach.call(document.querySelectorAll(SEL), function (h) { warten.push(h); });
  if (warten.length) { plan = 1; Promise.resolve().then(teile); }
  new MutationObserver(function (ms) { if (sammle(ms) && !plan) { plan = 1; Promise.resolve().then(teile); } })
    .observe(document.documentElement, { childList: true, subtree: true });
})();

/* sticker-F30 (Robert 09.12.2026: feste Beschreibung je Werkzeug, in allen neun Werkzeugen gleich): eine Quelle für die Unterzeilen der Seitenleiste.
   Wortlaut wie im Sticker editor; Stände (Entwürfe, Zahlen, Veröffentlicht) stehen nicht mehr in der Unterzeile. */
if (window.WO_HAUS) window.WO_HAUS.unterzeilen = { bureau: 'Texts, photos, opening hours', carte: 'Food and drinks with prices', reception: 'Guest questions and the chat',
  livre: 'Logo, colours, fonts, photos', 'markenbuch-editor': 'Keeping the brand book up to date', sticker: 'Stickers with the logo',
  imprimerie: 'Signs, coasters, posts', registre: 'Visits to the website' };

/* gemeinsam-F48 (09.12.2026): die Namen der Werkzeuge in der Seitenleiste, eine Quelle für alle neun Werkzeuge (Wortlaut wie heute in allen Leisten) */
if (window.WO_HAUS) window.WO_HAUS.leistennamen = { bureau: 'Ihre Website', carte: 'Karten & Preise', reception: 'Anfragen-Postfach', livre: 'Logo & Farben', 'markenbuch-editor': 'Ihr Markenbuch',
  sticker: 'Ihre Sticker', imprimerie: 'Druck & Instagram', registre: 'Besucherbuch' };   /* TIDE: Namen wie in der Zentrale */

/* sticker-F31: Zahl der Unterpunkte je Werkzeug, geschrieben von oberflaeche/kleid/unterzahl.py aus dem Stand der Werkzeuge */
if (window.WO_HAUS) window.WO_HAUS.unterzahl = {"bureau": 5, "carte": 5, "livre": 6, "reception": 6, "sticker": 7};
