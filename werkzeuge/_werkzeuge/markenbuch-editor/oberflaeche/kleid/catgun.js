/* kleid/catgun.js · Hauswerte für oberflaeche.js · TIDE Boutique Hotel Hamburg (22.11.2026, umgestellt 13.12.2026).
   Kopie des Kleids der Vorlage (Culinarium, kleid/culinarium.js), nur die Werte des Hauses getauscht. Liegt bis zum gemeinsamen Kleid
   (Revier maison/oberflaeche) im Ordner des Brand book editor; der Server liefert es unter /tide-werkbank/werkzeuge/_werkzeuge/markenbuch-editor/_ob/ aus.
   Im <head> VOR allen Stilen laden (ohne defer). Fotos und Schriften kommen aus der Website (/tide-werkbank/werkzeuge/assets/bild/<schlüssel>-<breite>.webp, /tide-werkbank/werkzeuge/assets/schrift/).
   Namen der Werkzeuge: CLAUDE.md, Tabelle «Was gebaut wird» (Name in der Oberfläche). */
window.WO_HAUS = { kurz: 'catgun', name: 'TIDE', voll: 'TIDE Boutique Hotel Hamburg', ort: 'Övelgönne, Hamburg', welt: 'bar', rahmen: 'buehne', anrede: 'du',
  /* Foto des Startbilds: der Raum unter den weissen Rundbögen (website/bau.py, KOPFALT b24). Ein Aussenfoto ohne Schrift gibt es nicht (OFFEN.md). */
  foto: '/tide-werkbank/werkzeuge/assets/bild/b24-1200.webp', fotoKlein: '/tide-werkbank/werkzeuge/assets/bild/b24-800.webp', fotoFarbe: '#847655', fotoAlt: 'Luftbild: TIDE am Strand, der Steg mit den Steghäusern, gegenüber der Containerterminal',
  /* Zeichen im Ring: das Et-Zeichen der Wortmarke (drucksachen/zeichen/et-schwarz.svg, aus _quelle/logo/wortmarke.svg) */
  zeichen: '/tide-werkbank/werkzeuge/_werkzeuge/markenbuch-editor/_ob/kleid/catgun-zeichen.svg', zeichenMass: 2,
  namen: { zentrale: 'Control panel', website: 'Edit website', karten: 'Menus & price lists', gaeste: 'Guests', marke: 'Brand book editor', besuche: 'Visitors',
    druck: 'Print & feed', sticker: 'Sticker editor', buch: 'Brand book' },
  saetze: { marke: 'Colours, fonts, photos and lines of the house in one place. A change here holds in every tool that designs.' },
  wege: { zentrale: '/tide-werkbank/werkzeuge/_werkzeuge/maison/', website: '/tide-werkbank/werkzeuge/_werkzeuge/bureau/', karten: '/tide-werkbank/werkzeuge/_werkzeuge/carte/', gaeste: '/tide-werkbank/werkzeuge/_werkzeuge/reception/', marke: '/tide-werkbank/werkzeuge/_werkzeuge/markenbuch-editor/',
    besuche: '/tide-werkbank/werkzeuge/_werkzeuge/registre/', druck: '/tide-werkbank/werkzeuge/_werkzeuge/imprimerie/', sticker: '/tide-werkbank/werkzeuge/_werkzeuge/sticker/', buch: '/tide-werkbank/werkzeuge/_werkzeuge/livre/' },
  /* Eigene lokale Ports von KINILAW (mac-brief 23.11.2026; auf 908x/938x/947x laufen andere Häuser); Wege zwischen Werkzeugen immer 127.0.0.1, nie localhost (Fehlerbuch 10a) */
  ports: { karten: 9801, zentrale: 9802, buch: 9803, website: 9804, sticker: 9805, gaeste: 9806, besuche: 9807, marke: 9808, druck: 9809, werkbank: 9810, unterbau: 9810 } };
/* markenbuch-editor-F25 (08.12.2026): feste Wege ab der Wurzel der Website gelten nur, wenn die Website ganz oben auf der Adresse liegt. Die Wurzel wird aus der
   Adresse dieses Skripts abgeleitet (Teil vor /tide-werkbank/werkzeuge/_werkzeuge/ oder /tide-werkbank/werkzeuge/assets/); liegt die Website in einem Unterordner (z. B. GitHub Pages /<repo>/), bekommen alle
   Wege diesen Ordner vorn. Das Zeichen kommt aus dem Ordner dieses Kleids. Lokal (Wurzel /) ändert sich nichts. */
(function () {
  var me = document.currentScript; if (!me || !me.src) return;
  var u = new URL(me.src), p = u.pathname, i = p.indexOf('/tide-werkbank/werkzeuge/_werkzeuge/'); if (i < 0) i = p.indexOf('/tide-werkbank/werkzeuge/assets/'); if (i < 0) return;
  var wurzel = p.slice(0, i + 1);
  var z = WO_HAUS.zeichen; if (z && z.indexOf('/tide-werkbank/werkzeuge/_werkzeuge/markenbuch-editor/_ob/kleid/') === 0) WO_HAUS.zeichen = new URL(z.slice('/tide-werkbank/werkzeuge/_werkzeuge/markenbuch-editor/_ob/kleid/'.length), u).pathname;
  if (wurzel === '/') return;
  var vorn = function (w) { return typeof w === 'string' && /^\/(assets|_werkzeuge)\//.test(w) ? wurzel + w.slice(1) : w; };
  ['foto', 'fotoKlein', 'zeichen'].forEach(function (k) { WO_HAUS[k] = vorn(WO_HAUS[k]); });
  Object.keys(WO_HAUS.wege).forEach(function (k) { WO_HAUS.wege[k] = vorn(WO_HAUS.wege[k]); });
})();
/* Lokal zeigen die Wege zu den ANDEREN Werkzeugen auf deren eigenen Server unter 127.0.0.1. Der Weg zum eigenen Werkzeug bleibt relativ
   (gleich, auf welchem Port der Prüfserver läuft). Online bleiben alle Wege relativ. */
(function () {
  if (!/^(127\.0\.0\.1|localhost)$/.test(location.hostname)) return;
  Object.keys(WO_HAUS.wege).forEach(function (k) {
    var p = WO_HAUS.ports[k], w = WO_HAUS.wege[k];
    if (!p || w.charAt(0) !== '/' || location.pathname.indexOf(w) === 0) return;
    WO_HAUS.wege[k] = 'http://127.0.0.1:' + p + w;
  });
  WO_HAUS.werkbankLokal = 'http://127.0.0.1:' + WO_HAUS.ports.werkbank + '/';
  WO_HAUS.wegeLokal = true;
})();
document.documentElement.setAttribute('data-wo-haus', WO_HAUS.kurz);
document.documentElement.setAttribute('data-wo-rahmen', WO_HAUS.rahmen);
try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) {}
/* Bewegung der Werkzeuge: bewegung.js neben oberflaeche.js, async und mit wenig Vorrang nachgeladen */
(function () {
  var me = document.currentScript, s = document.createElement('script');
  s.src = (me && me.src ? new URL('../bewegung.js', me.src).href : '/tide-werkbank/werkzeuge/_werkzeuge/markenbuch-editor/_ob/bewegung.js') + '?v=2fe55b0302';
  s.async = true; s.setAttribute('fetchpriority', 'low'); document.head.appendChild(s);
})();
/* Titel fliegen zeilenweise hoch (wie die Vorlage): WO_ZEILEN(el) setzt jedes Wort in <span class="wo-w"> mit seiner Zeile --z */
window.WO_ZEILEN = function (el) {
  if (!el || el.hasAttribute('data-wo-zl')) return !!(el && el.classList.contains('wo-zl'));
  var h0 = el.offsetHeight; if (!h0) return false;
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
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('MutationObserver' in window)) return;
  var plan = 0;
  function teile() {
    plan = 0;
    document.querySelectorAll('.wo-sb__h:not([data-wo-zl])').forEach(function (h) {
      if (document.documentElement.classList.contains('still')) return;
      var a = h.getAnimations ? h.getAnimations() : [];
      if (a.some(function (x) { return (x.currentTime || 0) > 120; })) { h.setAttribute('data-wo-zl', ''); return; }
      WO_ZEILEN(h);
    });
    offen = !!document.querySelector(SEL);
  }
  /* gemeinsam-F34 (09.12.2026): nicht mehr bei jedem Schub neuer Knoten das ganze Dokument durchsuchen. Geprüft werden nur die neuen Knoten und der Knoten,
     in dem sich etwas geändert hat; nur solange ein Titel noch ungeteilt wartet (offen), zählt wie vorher jede Änderung. */
  var SEL = '.wo-sb__h:not([data-wo-zl])', offen = !!document.querySelector(SEL);
  function trifft(ms) {
    for (var i = 0; i < ms.length; i++) {
      var t = ms[i].target, n = ms[i].addedNodes;
      if (t.nodeType === 1 && t.closest(SEL)) return true;
      for (var j = 0; j < n.length; j++) if (n[j].nodeType === 1 && (n[j].matches(SEL) || n[j].querySelector(SEL))) return true;
    }
    return false;
  }
  new MutationObserver(function (ms) { if (!plan && (offen ? document.querySelector(SEL) : trifft(ms))) { plan = 1; Promise.resolve().then(teile); } })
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
