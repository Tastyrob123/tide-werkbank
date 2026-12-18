/* kleid/catgun.js · Hauswerte für oberflaeche.js (TIDE Boutique Hotel Hamburg, Övelgönne; 22.11.2026, Sitzung «Control panel»).
   Im <head> VOR allen Stilen laden (ohne defer). Rahmen «Die Bühne»: Kopf dunkel wie das schwarze Hausschild, Raum hell wie der weisse Putz der Rundbögen.
   Liegt unter _werkzeuge/oberflaeche/ und wird von den Werkzeug-Servern unter /tide-werkbank/werkzeuge/_werkzeuge/imprimerie/_ob/ ausgeliefert (einziger Schreiber: Sitzung «Control panel»).
   Fotos und Schriften kommen aus der Website (/tide-werkbank/werkzeuge/assets/bild/<schlüssel>-<breite>.webp, /tide-werkbank/werkzeuge/assets/schrift/), Zeichen und Wortmarke aus diesem Ordner
   (unveränderte Kopien von drucksachen/zeichen/). Sprache der Oberfläche: Englisch. */
window.WO_HAUS = { kurz: 'catgun', name: 'TIDE', voll: 'TIDE Boutique Hotel Hamburg', ort: 'Övelgönne, Hamburg', welt: 'bar', rahmen: 'buehne', anrede: 'you', sprache: 'en',
  /* Foto des Startbilds: der Raum unter den weissen Rundbögen mit Bar und Tafeln (b24, Foto 24 der Sammlung; Startfoto der Website, website/bau.py KOPFALT).
     Grössen wie in der Website (website/bilder.json → b24.g): 800 und 1200 px. */
  foto: '/tide-werkbank/werkzeuge/assets/bild/b24-1200.webp', fotoKlein: '/tide-werkbank/werkzeuge/assets/bild/b24-800.webp', fotoGroessen: [800, 1200], fotoFarbe: '#948568',
  fotoAlt: 'Luftbild: TIDE am Strand, der Steg mit den Steghäusern, gegenüber der Containerterminal',
  /* Zeichen im Ring: das «&» der Wortmarke (drucksachen/zeichen/et-farbe.svg, unverändert); die ganze Wortmarke «THE / CAT & / GUN» unter wortmarke */
  zeichen: '/tide-werkbank/werkzeuge/_werkzeuge/imprimerie/_ob/kleid/catgun-zeichen.svg', zeichenMass: 2, wortmarke: '/tide-werkbank/werkzeuge/_werkzeuge/imprimerie/_ob/kleid/catgun-wortmarke.svg', wortmarkeMass: 3.107,
  /* Namen der Werkzeuge: die EINE Stelle (CLAUDE.md, Tabelle «Was gebaut wird», Spalte «Name in der Oberfläche»). Dateien, Schlüssel und Adressen bleiben (maison, bureau, carte …). */
  namen: { zentrale: 'Control panel', website: 'Edit website', karten: 'Menus & price lists', gaeste: 'Guests', marke: 'Brand book',
    markeneditor: 'Brand book editor', sticker: 'Sticker editor', druck: 'Print & feed', besuche: 'Visitors' },
  saetze: { zentrale: 'All tools in one place, each with what is waiting.',
    website: 'Change texts, photos, phone and opening hours on the website.',
    karten: 'Keep the menus and prices up to date, for the website and for print.',
    gaeste: 'Answer guest questions. Each answer then helps every guest in the chat.',
    marke: 'Logo, colours, fonts and photos of the house in one place.',
    markeneditor: 'Edit the brand book: colours, fonts, logo files and photos.',
    sticker: 'Design stickers with the logo and the colours of the house.',
    druck: 'Signs, coasters, table cards and posts for Instagram, ready to print.',
    besuche: 'Who visits the website: how many, from where, which pages.' },
  /* Reihe der Werkzeuge in Kopf und Control panel (Taste 1 bis 8), wie im Auftrag des Control panel genannt */
  reihe: ['website', 'karten', 'gaeste', 'marke', 'markeneditor', 'sticker', 'druck', 'besuche'],
  wege: { zentrale: '/tide-werkbank/werkzeuge/_werkzeuge/maison/', website: '/tide-werkbank/werkzeuge/_werkzeuge/bureau/', karten: '/tide-werkbank/werkzeuge/_werkzeuge/carte/', gaeste: '/tide-werkbank/werkzeuge/_werkzeuge/reception/', marke: '/tide-werkbank/werkzeuge/_werkzeuge/livre/',
    markeneditor: '/tide-werkbank/werkzeuge/_werkzeuge/markenbuch-editor/', sticker: '/tide-werkbank/werkzeuge/_werkzeuge/sticker/', druck: '/tide-werkbank/werkzeuge/_werkzeuge/imprimerie/', besuche: '/tide-werkbank/werkzeuge/_werkzeuge/registre/' },
  /* Eigene lokale Ports von TIDE (9800–9810; am Mac laufen auf 9081–9090 und 9790–9799 andere Häuser); Wege zwischen Werkzeugen immer 127.0.0.1, nie localhost (Fehlerbuch 10a) */
  ports: { zentrale: 9802, markeneditor: 9808, website: 9804, karten: 9801, gaeste: 9806, besuche: 9807, sticker: 9805, druck: 9809, marke: 9803, werkbank: 9810, unterbau: 9810 } };
/* Lokal (Prüfserver je Werkzeug) zeigen die Wege zu den ANDEREN Werkzeugen auf deren eigenen Server unter 127.0.0.1, nie auf den eigenen Port. Online bleiben sie relativ.
   Wer selbst schon absolute Wege setzt: nur Wege umschreiben, die noch mit «/» beginnen (WO_HAUS.wegeLokal = true zeigt, dass es hier geschah). */
(function () {
  if (!/^(127\.0\.0\.1|localhost)$/.test(location.hostname)) return;
  /* Nur auf einem der Prüfserver des Hauses (Ports oben). Ein Server, der das ganze Haus ausliefert (am Mac z. B. 9720), führt alle Wege selbst:
     dort bleiben sie relativ, sonst landete ein Klick auf einem fremden Server desselben Ports (mac-pruefung/maison.txt, 23.11.2026). */
  var eigene = Object.keys(WO_HAUS.ports).map(function (k) { return String(WO_HAUS.ports[k]); });
  var nav = performance.getEntriesByType('navigation')[0];
  var direkt = window.SCH_DIREKT || (nav && nav.serverTiming && nav.serverTiming.some(function (t) { return t.name === 'catgun-tool' && t.description === location.port; }));
  if (!direkt && eigene.indexOf(location.port) < 0) return;
  Object.keys(WO_HAUS.wege).forEach(function (k) {
    var p = WO_HAUS.ports[k], w = WO_HAUS.wege[k];
    if (p && String(p) !== location.port && w.charAt(0) === '/' && !(direkt && location.pathname.indexOf(w) === 0)) WO_HAUS.wege[k] = 'http://127.0.0.1:' + p + w;
  });
  WO_HAUS.wegeLokal = true;
})();
document.documentElement.setAttribute('data-wo-haus', WO_HAUS.kurz);
document.documentElement.setAttribute('data-wo-rahmen', WO_HAUS.rahmen);
try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) {}
/* Bewegung der Werkzeuge: bewegung.js neben oberflaeche.js, async und mit wenig Vorrang nachgeladen, damit es nie vor dem ersten Knopf steht */
(function () {
  var me = document.currentScript, s = document.createElement('script');
  s.src = (me && me.src ? new URL('../bewegung.js', me.src).href : '/tide-werkbank/werkzeuge/_werkzeuge/imprimerie/_ob/bewegung.js') + '?v=2fe55b0302';   /* sticker-geteilt bewegung.js: Nummer = Anfang der sha1 von ../bewegung.js (nach jeder Änderung an bewegung.js neu setzen) */
  s.async = true; s.setAttribute('fetchpriority', 'low'); document.head.appendChild(s);
})();
/* Titel fliegen zeilenweise hoch. WO_ZEILEN(el) setzt jedes Wort eines Titels in <span class="wo-w"> und schreibt die Zeile als --z daran;
   die Wörter einer Zeile steigen zusammen, Zeile für Zeile gestaffelt. Ändert sich dabei der Umbruch, bleibt der Titel unberührt. */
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

/* gemeinsam-F08 (Behebung Oberchef 09.12.2026): Online gibt es /tide-werkbank/werkzeuge/_werkzeuge/imprimerie/_ob/kleid/catgun.js nur einmal (dieses Kleid). Die Angaben, die Edit website, Menus,
   Visitors und der Brand book editor bisher nur in ihrer eigenen Kopie hatten, stehen darum auch hier. Die Kopien bleiben lokal gleich. */
if (window.WO_HAUS) (function (H) {
  H.namen.editor = H.namen.markeneditor; H.wege.editor = H.wege.markeneditor; H.ports.editor = H.ports.markeneditor;   /* Menus nennt den Editor «editor» */
  H.bar = H.bar || H.name; H.telefon = H.telefon || ''; H.zeiten = H.zeiten || '';   /* TIDE: Telefon und Zeiten nicht belegt (OFFEN-TIDE.md) */   /* Visitors: Seitenleiste */
  H.guides = H.guides || { adresse: H.wege.zentrale + '#akademie', satz: 'In the control panel' };
})(window.WO_HAUS);
/* Edit website: Angaben der Übersicht (aus bureau/oberflaeche/kleid/catgun.js, unverändert) */
WO_HAUS.dash = {
  marke: '/tide-werkbank/werkzeuge/_werkzeuge/bureau/dash/wortmarke-weiss.svg', ort: 'Övelgönne, Hamburg',
  guides: WO_HAUS.guides.adresse, guidesZahl: WO_HAUS.guides.satz,
  werkzeuge: [['bureau', 'Website', 'web', ''], ['carte', 'Menus', 'menu', 'Food and drinks with prices'], ['reception', 'Guests', 'chat', 'Guest questions and the chat'],
    ['livre', 'Brand book', 'buch', 'Logo, colours, fonts, photos'], ['markenbuch-editor', 'Brand editor', 'palette', 'Keeping the brand book up to date'],
    ['sticker', 'Stickers', 'sticker', 'Stickers with the logo'], ['imprimerie', 'Print & feed', 'druck', 'Signs, coasters, posts'], ['registre', 'Visitors', 'besuch', 'Visits to the website']],
  oft: [['text', 'Change a text', 'Click it on the page', 'b14', 'text'], ['foto', 'Change a photo', 'Choose or upload', 'b16', 'foto'],
    ['uhr', 'Phone, address & hours', 'Auf allen sieben Seiten', 'b06', 'angaben'], ['megafon', 'Notice for guests', 'Top of every page, with dates', 'b10', 'hinweis'],
    ['preis', 'Times', 'Times, sizes, durations', 'b13', 'zahlen'], ['verlauf', 'Earlier versions', 'Every publish is kept', 'b31', 'verlauf']],
  seiten: { start: ['haus'], karte: ['menu', 'Dishes & prices in Menus & price lists'], siargao: ['pin'], hamburg: ['pin'], geschichte: ['buch'] }
};
