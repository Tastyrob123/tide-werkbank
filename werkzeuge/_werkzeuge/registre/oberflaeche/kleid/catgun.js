/* kleid/catgun.js · Hauswerte für oberflaeche.js (TIDE Boutique Hotel Hamburg, 13.12.2026; Vorlage The Cat & Gun 22.11.2026). Kopie von kleid/catgun.js
   (Culinarium Hannover, abgenommen), nur die Werte des Hauses getauscht. Im <head> VOR allen Stilen laden (ohne defer). Rahmen «Die Bühne»:
   Kopf dunkel wie die Tinte der Wortmarke, Raum hell wie der weisse Putz der Rundbögen.
   Liegt im Revier von Visitors (_werkzeuge/registre/oberflaeche/), bis die gemeinsame Oberfläche des Hauses (_werkzeuge/oberflaeche/, Revier Control panel) steht;
   der Server von Visitors liefert sie unter /tide-werkbank/werkzeuge/_werkzeuge/registre/_ob/ aus. Fotos und Schriften kommen aus der Website (/tide-werkbank/werkzeuge/assets/bild/<schlüssel>-<breite>.webp, /tide-werkbank/werkzeuge/assets/schrift/). */
/* registre-F33 (Runde 2): Zeichen, Wortmarke und Foto relativ zu dieser Datei (…/_werkzeuge/registre/_ob/kleid/), damit sie auch unter einem Unterordner laden */
var WO_KLEID = (function () { var me = document.currentScript; try { return me && me.src ? new URL('./', me.src).href : '/tide-werkbank/werkzeuge/_werkzeuge/registre/_ob/kleid/'; } catch (e) { return '/tide-werkbank/werkzeuge/_werkzeuge/registre/_ob/kleid/'; } })();
window.WO_HAUS = { kurz: 'catgun', name: 'TIDE', voll: 'TIDE Boutique Hotel Hamburg', ort: 'Övelgönne, Hamburg', bar: 'TIDE', welt: 'bar', rahmen: 'buehne', anrede: 'du',
  /* registre-F40 (09.12.2026): Angaben des Hauses für die Seitenleiste. TIDE: Telefon und Empfangszeiten sind nicht belegt (OFFEN-TIDE.md), darum leer;
     die Seitenleiste zeigt Lage und Fähre wie die TIDE-Zentrale (leiste.js). Stehen telefon, zeiten oder ort in _werkzeuge/_haus/haus.json («haus»), gelten die. */
  telefon: '', zeiten: '', guides: { adresse: '/tide-werkbank/werkzeuge/_werkzeuge/maison/#akademie', satz: 'In the control panel' },
  /* Foto des Startbilds: Fotoplatz b24 der TIDE-Website (Luftbild von Övelgönne, website/bilder.json). fotoFarbe = Mittelwert des Fotos */
  foto: WO_KLEID + '../../bild/b24-1200.webp', fotoKlein: WO_KLEID + '../../bild/b24-800.webp', fotoFarbe: '#a38f7a',
  /* Zeichen im Ring: das «&» der Wortmarke (drucksachen/zeichen/et-farbe.svg, unverändert); die ganze Wortmarke: drucksachen/zeichen/wortmarke-farbe.svg */
  zeichen: WO_KLEID + 'catgun-zeichen.svg', zeichenMass: 2, wortmarke: WO_KLEID + 'catgun-zeichen.svg', wortmarkeMass: 1.19,
  /* Namen der Werkzeuge: die EINE Stelle (CLAUDE.md, Tabelle «Was gebaut wird», Namen in der Oberfläche). Dateien, Schlüssel und Adressen bleiben (maison, bureau, carte …). */
  namen: { zentrale: 'Control panel', website: 'Edit website', karten: 'Menus & price lists', gaeste: 'Guests', marke: 'Brand book', besuche: 'Visitors', druck: 'Print & feed' },
  saetze: { zentrale: 'All tools of the house, each with its state.',
    website: 'Change texts and photos on the website yourself.',
    karten: 'Keep the menu and the prices up to date.',
    gaeste: 'Questions from guests and the answers of the house.',
    marke: 'Wordmark, photos, colours and fonts of the house in one place.',
    besuche: 'Who visits the website: from where, when, which pages.',
    druck: 'Stickers, signs and posts in the style of the house.' },
  wege: { zentrale: '/tide-werkbank/werkzeuge/_werkzeuge/maison/', website: '/tide-werkbank/werkzeuge/_werkzeuge/bureau/', karten: '/tide-werkbank/werkzeuge/_werkzeuge/carte/', gaeste: '/tide-werkbank/werkzeuge/_werkzeuge/reception/', marke: '/tide-werkbank/werkzeuge/_werkzeuge/livre/', besuche: '/tide-werkbank/werkzeuge/_werkzeuge/registre/', druck: '/tide-werkbank/werkzeuge/_werkzeuge/imprimerie/' },
  /* Prüfserver je Werkzeug (AUFTRAG.md je Revier); Wege zwischen Werkzeugen immer 127.0.0.1, nie localhost (Fehlerbuch 10a) */
  ports: { zentrale: 9802, website: 9804, karten: 9801, gaeste: 9806, marke: 9803, besuche: 9807, druck: 9809, website_lokal: 9807 } };
/* Wege zu den anderen Werkzeugen bleiben auch lokal relativ (/tide-werkbank/werkzeuge/_werkzeuge/<werkzeug>/): der Server von Visitors leitet auf den Prüfserver des Werkzeugs
   (Port oben, immer 127.0.0.1), wenn es dort antwortet, sonst zeigt er eine Seite «not open on this computer» (Mac-Prüfung 23.11.2026, Punkt 19:
   feste Ports führten ins Leere, wenn das Werkzeug nicht lief oder ein anderes Haus auf dem Port antwortete). Online liegen alle unter derselben Adresse. */
if (/^(127\.0\.0\.1|localhost)$/.test(location.hostname)) WO_HAUS.wegeLokal = true;
document.documentElement.setAttribute('data-wo-haus', WO_HAUS.kurz);
document.documentElement.setAttribute('data-wo-rahmen', WO_HAUS.rahmen);
try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) {}
/* Bewegung der Werkzeuge (29.10.2026): bewegung.js neben oberflaeche.js, async und mit wenig Vorrang nachgeladen, damit es nie vor dem ersten Knopf steht */
(function () {
  var me = document.currentScript, s = document.createElement('script');
  s.src = (me && me.src ? new URL('../bewegung.js', me.src).href : '/tide-werkbank/werkzeuge/_werkzeuge/registre/_ob/bewegung.js') + '?v=2c1a8758c0';   /* Fassung hochzählen, wenn bewegung.js sich ändert */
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
/* TIDE (13.12.2026): Website und Sticker mit den Namen, die die Sprachschicht wie die Zentrale übersetzt («Ihre Website», «Ihre Sticker») */
if (window.WO_HAUS) window.WO_HAUS.leistennamen = { bureau: 'Ihre Website', carte: 'Karten & Preise', reception: 'Anfragen-Postfach', livre: 'Logo & Farben', 'markenbuch-editor': 'Ihr Markenbuch',
  sticker: 'Ihre Sticker', imprimerie: 'Druck & Instagram', registre: 'Besucherbuch' };   /* TIDE: Namen wie in der Zentrale */

/* sticker-F31: Zahl der Unterpunkte je Werkzeug, geschrieben von oberflaeche/kleid/unterzahl.py aus dem Stand der Werkzeuge */
if (window.WO_HAUS) window.WO_HAUS.unterzahl = {"bureau": 5, "carte": 5, "livre": 6, "reception": 6, "sticker": 7};
