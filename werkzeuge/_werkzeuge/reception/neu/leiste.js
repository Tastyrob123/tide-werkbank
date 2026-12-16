/* Seitenleiste von Guests (Robert 27.11.2026): sieht aus wie die Leiste von Edit website (bureau, «dx-rail dx-lack6», 280 px) und fährt beim Scrollen mit.
   Eine Quelle für das Werkzeug (reception.js) und für Anleitung und Prüfseite. Im Werkzeug baut reception.js sie mit NL_LEISTE.html();
   auf Anleitung und Prüfseite füllt sie sich selbst (<aside id="rand" class="nl-rail" data-nl-selbst>) mit dem Stand aus api/ueberblick und api/wissen. */
(function () {
  'use strict';
  var I = {
    web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 3 2.6 15 0 18M12 3c-2.6 3-2.6 15 0 18"/>',
    menu: '<path d="M7 3v8a2 2 0 0 0 2 2v8M5 3v5M9 3v5M17 3c-2 0-3 3-3 7h3v11"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/>',
    buch: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5Z"/><path d="M4 19a2 2 0 0 1 2-2h13"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.8-.9 1.8-1.8 0-1.3-1-1.6-1-2.6 0-.9.7-1.6 1.6-1.6H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3Z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
    sticker: '<path d="M15 3H6a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h6l9-9V9a6 6 0 0 0-6-6Z"/><path d="M12 21v-4a5 5 0 0 1 5-5h4"/>',
    druck: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>',
    besuch: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    guide: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3V9Z"/>',
    haus: '<path d="M3 11 12 4l9 7v9H3z"/><path d="M9 20v-6h6v6"/>',
    uhr: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    tel: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    auge: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    check: '<path d="m5 12 4 4 10-10"/>',
    karte: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Z"/><path d="M9 4v14M15 6v14"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',   // TIDE: Zeichen der Zentrale (bau.py), wie carte und registre
    boot: '<path d="M3 15l2 4h14l2-4zM6 15V9h12v6M9 9V5h6v4"/>'
  };
  /* Einklappen (Robert 03.12.2026: «ich will, dass man diese Seitenleiste links auch einklappen kann.»), gleich in allen neun Werkzeugen:
     eingeklappt 88 px, nur Symbole; Knopf ‹ / › an der rechten Kante, Taste [ ; Zustand in localStorage und beim Werkzeugwechsel als ?leiste=zu. Ab 1200 px. */
  var KLAPP = 'cg-leiste'   /* gemeinsam-F49: derselbe Name in allen neun Werkzeugen */, HTML = document.documentElement;
  /* eigener Name: die zweite «function merke» weiter unten (Merker für den Werkzeugwechsel) überdeckte diese, der Zustand wurde nie gespeichert (reception-F13) */
  function merkeKlapp(zu) { try { localStorage.setItem(KLAPP, zu ? 'zu' : 'auf'); } catch (e) { /* ohne Speicher läuft die Seite weiter */ } }
  var zu = false;
  try { zu = localStorage.getItem(KLAPP) === 'zu'; } catch (e) { zu = false; }
  try {
    var q = new URLSearchParams(location.search);
    var von = q.get('von');
    if (von === null && !lokal()) { try { var sv = (window.TS_SICHER ? TS_SICHER.sitzung() : sessionStorage).getItem('catgun-von'); if (sv && sv !== 'reception') von = sv; (window.TS_SICHER ? TS_SICHER.sitzung() : sessionStorage).removeItem('catgun-von'); } catch (x) { } }
    if (von !== null) { q.delete('von'); var rest0 = q.toString(); var st0 = Object.assign({}, history.state || {}); if (/^[a-z][a-z-]{1,30}$/.test(von)) st0.nlVon = von; history.replaceState(st0, '', location.pathname + (rest0 ? '?' + rest0 : '') + location.hash); }
    if (q.get('leiste') === 'zu') { zu = true; merkeKlapp(true); q.delete('leiste'); var rest = q.toString(); history.replaceState(history.state, '', location.pathname + (rest ? '?' + rest : '') + location.hash); }
  } catch (e) { /* alte Browser: Anhang bleibt stehen */ }
  HTML.classList.toggle('nl-leiste-zu', zu);
  /* ---------- Merker für den Werkzeugwechsel (Vorlage Visitors leiste.js «MERK», Robert 05.12.2026) ----------
     Beim Weggehen: welches Werkzeug, welche Bereiche offen waren (Namen), welcher gewählt war, und die Richtung in der Leiste (1 = Ziel weiter unten).
     Beim Ankommen liest das neue Werkzeug ihn einmal (sessionStorage gilt über das Tor für alle Werkzeuge), zeichnet die Leiste im ersten Bild wie die alte
     und lässt das Gold von dort fliessen. Die Richtung bestimmt, wohin der alte Inhalt gleitet: Ziel weiter unten, der alte nach oben, der neue von unten. */
  var MERK = 'catgun-leiste-wechsel';
  var REIHE = ['bureau', 'carte', 'reception', 'livre', 'markenbuch-editor', 'sticker', 'imprimerie', 'registre', 'maison', 'anleitung'];   /* Lage in der Leiste: acht Werkzeuge, dann der Fuss */
  var ANKUNFT = null, RICHTUNG = 0, GEZEICHNET = false;
  var RUHIG = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  try {
    var mk = JSON.parse(sessionStorage.getItem(MERK) || 'null');
    sessionStorage.removeItem(MERK);
    if (mk && mk.von && Date.now() - mk.t < 8000 && REIHE.indexOf(mk.von) > -1) {
      RICHTUNG = mk.dir || 1;
      if (mk.von !== 'reception' && REIHE.indexOf(mk.von) < 8 && !RUHIG) ANKUNFT = { von: mk.von, unter: Array.isArray(mk.unter) ? mk.unter.slice(0, 12).map(String) : [], an: +mk.an };
    }
  } catch (e) { /* ohne Speicher ohne Merker */ }
  if (!RICHTUNG && typeof von === 'string') { var vi = REIHE.indexOf(von === 'zentrale' ? 'maison' : von); if (vi > -1) RICHTUNG = vi < 2 ? 1 : -1; }
  HTML.classList.add(RICHTUNG < 0 ? 'nl-hoch' : 'nl-runter');
  function mitZu(href) { return zu ? href + (href.indexOf('?') < 0 ? '?' : '&') + 'leiste=zu' : href; }
  function klappe(neu) {
    if (innerWidth < 1200) return;
    zu = typeof neu === 'boolean' ? neu : !zu; merkeKlapp(zu);
    HTML.classList.add('nl-leiste-gleitet'); HTML.classList.toggle('nl-leiste-zu', zu);
    [].forEach.call(document.querySelectorAll('.nl-rail [data-nl-weg]'), function (a) { a.href = mitZu(a.getAttribute('data-nl-weg')); });
    [].forEach.call(document.querySelectorAll('.nl-rail [data-nl-klapp]'), function (b) { b.outerHTML = klappKnopf(); });
    clearTimeout(klappe.t); klappe.t = setTimeout(function () { HTML.classList.remove('nl-leiste-gleitet'); dispatchEvent(new Event('resize')); }, 260);
  }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-nl-klapp]'); if (b) { e.preventDefault(); klappe(); } });
  document.addEventListener('keydown', function (e) {
    if (e.key !== '[' || e.metaKey || e.ctrlKey) return;   /* Alt bleibt erlaubt: auf der deutschen Mac-Tastatur ist [ Wahl+5 */
    var t = e.target; if (t && t.closest && t.closest('input,textarea,select,[contenteditable]')) return;
    var f = document.getElementById('fenster'); if (f && !f.hidden) return;
    if (innerWidth < 1200) return;
    e.preventDefault(); klappe();
  });
  /* Knopf wie in der internen Zentrale (Robert 05.12.2026): rund 30 px im Kopf neben der Wortmarke, Linienpfeil ← / →, Namensschild «Collapse» / «Open» */
  function klappKnopf() {
    var d = zu ? 'M5 12h14M13 6l6 6-6 6' : 'M19 12H5M11 6l-6 6 6 6', n = zu ? 'Ausklappen' : 'Einklappen';
    return '<button class="nl-klapp" type="button" data-nl-klapp aria-expanded="' + (zu ? 'false' : 'true') + '" aria-label="' + (zu ? 'Open the sidebar' : 'Collapse the sidebar') + '" data-tip="' + n + '"><svg class="nl-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg></button>';
  }
  function ic(n) { return '<svg class="nl-ico" viewBox="0 0 24 24" aria-hidden="true">' + (I[n] || '') + '</svg>'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function tipp(s) { return esc(window.HAUS_T ? window.HAUS_T(s) : s); }
  function mal(n, eins, viele) { return n === 1 ? eins : n + ' ' + viele; }
  /* Die acht Werkzeuge wie in der Seitenleiste des Control panels (Reihenfolge, Namen, Zeilen darunter, Symbole aus maison/index.html) */
  var LISTE = [['website', 'Website', 'Texte und Fotos', 'web', '/tide-werkbank/werkzeuge/_werkzeuge/bureau/'], ['karten', 'Menus', 'Food and drinks with prices', 'menu', '/tide-werkbank/werkzeuge/_werkzeuge/carte/'],
    ['gaeste', 'Guests', '', 'chat', ''], ['marke', 'Brand book', 'Logo, colours, fonts, photos', 'buch', '/tide-werkbank/werkzeuge/_werkzeuge/livre/'],
    ['markeneditor', 'Brand editor', 'Keeping the brand book up to date', 'palette', '/tide-werkbank/werkzeuge/_werkzeuge/markenbuch-editor/'], ['sticker', 'Stickers', 'Stickers with the logo', 'sticker', '/tide-werkbank/werkzeuge/_werkzeuge/sticker/'],
    ['druck', 'Print & feed', 'Signs, coasters, posts', 'druck', '/tide-werkbank/werkzeuge/_werkzeuge/imprimerie/'], ['besuche', 'Visitors', 'Visits to the website', 'besuch', '/tide-werkbank/werkzeuge/_werkzeuge/registre/']];
  /* gemeinsam-F48 (09.12.2026): Namen der Einträge aus der einen Quelle im Kleid (WO_HAUS.leistennamen) */
  LISTE.forEach(function (r) { r[1] = ((window.WO_HAUS && WO_HAUS.leistennamen) || {})[{ website: 'bureau', karten: 'carte', gaeste: 'reception', marke: 'livre', markeneditor: 'markenbuch-editor', editor: 'markenbuch-editor', sticker: 'sticker', druck: 'imprimerie', besuche: 'registre' }[r[0]]] || r[1]; });
  function unterzeile(x) {
    if (x[0] === 'website') return x[2];
    return ((window.WO_HAUS && WO_HAUS.unterzeilen) || {})[ordner(x)] || x[2];
  }
  function lokal() { return /^(127\.0\.0\.1|localhost|\[::1\])$/.test(location.hostname); }
  /* Tor (Robert 05.12.2026): am Mac liegen alle neun Werkzeuge auch unter einer Adresse, http://127.0.0.1:9800/_werkzeuge/<werkzeug>/ (~/Cloud-Haeuser/catgun-ansicht/_tor/tor.py).
     Läuft die Seite dort (lokal, aber nicht auf einem der eigenen Ports aus WO_HAUS.ports), führen alle Wege relativ unter dieselbe Adresse, nie auf andere Ports.
     Nur so kann der Browser den Wechsel als Seitenübergang zeigen (gleiche Adresse). Ohne Tor bleibt alles wie vorher. */
  var TOR = (function () { var P = (window.WO_HAUS || {}).ports || {}; if (window.SCH_DIREKT || !lokal()) return false; for (var k in P) if (String(P[k]) === location.port) return false; return true; })();
  /* Prüfung 07.12.2026 reception-F66: liegt das Werkzeug unter einer Unteradresse (z. B. /<repo>/_werkzeuge/reception/), gilt der Teil davor für jeden festen Weg */
  function wurzel() { var p = location.pathname, i = p.indexOf('/tide-werkbank/werkzeuge/_werkzeuge/'); return i > 0 ? p.slice(0, i) : ''; }
  function weg(k, pfad) {
    var H = window.WO_HAUS || {}, W = H.wege || {}, P = H.ports || {};
    var w = W[k] || (lokal() && !TOR && P[k] ? 'http://127.0.0.1:' + P[k] + pfad : pfad);
    return w.charAt(0) === '/' ? wurzel() + w : w;
  }
  /* reception-F66/F73: Adressen auf anderen Ports nur am eigenen Rechner; online führt der Weg unter dieselbe Adresse */
  function stube() { var P = (window.WO_HAUS || {}).ports || {}; if (TOR || !lokal()) return wurzel() + '/tide-werkbank/werkzeuge/_werkzeuge/maison/'; return /\/_werkzeuge\//.test(location.pathname) && P.zentrale ? 'http://127.0.0.1:' + P.zentrale + '/tide-werkbank/werkzeuge/_werkzeuge/maison/' : '/maison/'; }
  function zname() { return window.WO && WO.name ? WO.name('zentrale') : 'Control panel'; }
  function fakt(W, fid) {
    var bs = (W && W.steckbrief) || [];
    for (var i = 0; i < bs.length; i++) for (var j = 0; j < bs[i].gruppen.length; j++) { var zs = bs[i].gruppen[j].zeilen; for (var k = 0; k < zs.length; k++) if (zs[k].fid === fid) { var t = (W.team || {})[fid]; return t && t.angabe ? t.angabe : zs[k].angabe; } }
    return '';
  }
  /* o: { ue, wissen, imWerkzeug } · im Werkzeug führt «Guests» zur Übersicht und «Try the chat» öffnet das Fenster, sonst sind beides Wege ins Werkzeug */
  /* Bereiche von Guests links unter «Guests», wie die Bereiche von Menus unter «Menus» (Robert 05.12.2026; Vorlage ueb-carte look/leiste.js «r-unter», look/leiste.css) */
  var BEREICHE = [['start', 'Overview'], ['eingang', 'Inbox'], ['gefragt', 'Questions'], ['nachgetragen', 'Your answers'], ['wissen', 'What the chat knows'], ['chat', 'How the chat works']];
  function unter(o, zu) {
    var jetzt = o.ansicht || (location.hash.slice(1) || 'start');
    return '<ul class="r-unter" aria-label="Guests"' + (zu ? ' data-nl-zu' : '') + '>' + BEREICHE.map(function (b) { var an = b[0] === jetzt;
      return '<li><button type="button" class="r-ur' + (an ? ' an' : '') + '"' + (an ? ' aria-current="true"' : '') + ' data-gehe="' + b[0] + '"><span>' + esc(b[1]) + '</span></button></li>'; }).join('') + '</ul>';
  }
  /* Ordnername des Werkzeugs einer Zeile (für Merker und Richtung), Guests = reception */
  function ordner(x) { return x[0] === 'gaeste' ? 'reception' : (x[4].match(/\/_werkzeuge\/([^/]+)\//) || [])[1] || ''; }
  function html(o) {
    var u = o.ue || {}, imW = !!o.imWerkzeug, S = stube(), n = u.anfragen_offen || 0;
    /* alt: Ankunft aus einem anderen Werkzeug (Merker, siehe ANKUNFT), nur beim ersten Zeichnen: im ersten Bild steht das Gold auf dem alten Eintrag, dessen
       Bereiche offen, die eigenen zu; dann fliesst das Gold und beide Untermenüs klappen gleichzeitig (Vorlage Visitors leiste.js, Robert 05.12.2026) */
    var alt = !GEZEICHNET && ANKUNFT ? ANKUNFT : null;
    var goldAuf = function (w) { return alt ? w === alt.von : w === 'reception'; };
    var altUl = alt && alt.unter.length ? '<ul class="r-unter r-unter--alt" aria-hidden="true">' + alt.unter.map(function (t, k) { return '<li><button type="button" tabindex="-1" class="r-ur' + (k === alt.an ? ' an' : '') + '"><span>' + esc(t) + '</span></button></li>'; }).join('') + '</ul>' : '';
    var rows = LISTE.map(function (x, i) {
      var w = ordner(x), nach = alt && w === alt.von ? altUl : '';
      if (x[0] === 'gaeste') return '<a class="nl-jetzt' + (goldAuf(w) ? ' nl-an' : '') + '" href="' + (imW ? '#start" data-gehe="start' : './') + '" aria-current="page" data-tip="' + tipp(x[1]) + '" data-nl-w="reception"><kbd>' + (i + 1) + '</kbd>' + ic(x[3]) + '<span><b>' + esc(x[1]) + '</b><i>' +
        esc(((window.WO_HAUS && WO_HAUS.unterzeilen) || {}).reception || 'Guest questions and the chat') /* sticker-F30 (Robert 09.12.2026): feste Unterzeile in allen Werkzeugen, der Stand steht in Reiter und Seite «Questions» */ + '</i></span>' + (n ? '<em>' + n + '</em>' : '') + '</a>' + (imW ? unter(o, !!alt) : '') + nach;
      return '<a' + (goldAuf(w) ? ' class="nl-an"' : '') + ' href="' + esc(mitZu(weg(x[0], x[4]))) + '" data-nl-weg="' + esc(weg(x[0], x[4])) + '" data-nl-w="' + w + '" data-tip="' + tipp(x[1]) + '" data-taste="' + (i + 1) + '"><kbd>' + (i + 1) + '</kbd>' + ic(x[3]) + '<span><b>' + esc(x[1]) + '</b><i>' + esc(unterzeile(x)) + '</i></span></a>' + nach;
    }).join('');
    var z = fakt(o.wissen, 'zeiten'), tel = ((o.wissen || {}).kontakt || {}).telefon;
    var haus = (z ? '<span>' + ic('uhr') + esc(String(z).replace(/\.$/, '')) + '</span>' : '') + (tel ? '<span>' + ic('tel') + esc(tel).replace(/ /g, ' ') + '</span>' : '') +
      /* TIDE: Lage und Fähre wie die Seitenleiste der Zentrale (haus.json leiste_fakten); Zeiten und Telefon sind nicht belegt (OFFEN-TIDE.md) */
      (((window.RE_HAUS || {}).leiste_fakten) || []).map(function (f) { return '<span>' + ic(f[0]) + esc(f[1]) + '</span>'; }).join('');
    var f = function (href, ico, b, i, extra) { return '<a href="' + href + '"' + (extra || '') + ' data-tip="' + tipp(b) + '">' + ic(ico) + '<span><b>' + esc(b) + '</b><i>' + i + '</i></span></a>'; };
    return '<div class="nl-s6">' +
      '<div class="nl-marke"><div class="nl-marke__w"><a href="' + esc(mitZu(S)) + '" data-nl-weg="' + esc(S) + '" title="' + esc(zname()) + '"><img src="neu/wortmarke-weiss.svg" alt="TIDE · ' + esc(zname()) + '" width="118" height="101"></a><span class="nl-mono">Övelgönne, Hamburg</span></div>' + klappKnopf() + '</div>' +
      '<div class="nl-mono nl-rk">Tools <span>keys 1–8</span></div><nav aria-label="Tools of the house">' + rows + '</nav>' +
      '<div class="nl-rhaus"' + (haus ? '' : ' hidden') + '>' + haus + '</div>' +
      '<div class="nl-rfuss wo-rand__wege">' +
        f(esc(mitZu(S)), 'haus', zname(), 'All tools of the house', ' data-nl-weg="' + esc(S) + '"') +
        (imW ? '<button type="button" data-probe data-tip="' + tipp('Try the chat') + '">' + ic('chat') + '<span><b>Try the chat</b><i>With your draft</i></span></button>' : f('./?probe#start', 'chat', 'Try the chat', 'With your draft')) +
        f('chat/probe.html', 'web', 'The chat as on the website', 'Test page, opens a new tab', ' target="_blank" rel="noopener"') +
        f('/tide-werkbank/werkzeuge/index.html', 'auge', 'View website', 'Opens a new tab', ' target="_blank" rel="noopener"') +
        f('anleitung.html', 'buch', 'Guide', 'How Guests works', /anleitung\.html$/.test(location.pathname) ? ' aria-current="page"' : '') +
        f('./?rundgang#start', 'karte', 'Short tour', 'What is where in this tool', ' class="rdg-wieder"') +
        f(esc(S + '#akademie'), 'guide', 'Guides', 'In the control panel', ' target="_blank" rel="noopener"') +
      '</div></div>' + '<button type="button" class="nl-hochz" data-nl-hoch data-tip="' + tipp('To the top') + '"><svg class="nl-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg><span><b>To the top</b></span></button>';
  }
  /* mitfahren() ist weg (Oberchat 06.12.2026, LEISTE-FEST.md; Vorlage Visitors b14561ad): ab 901 px steht die Leiste fest im Fenster und scrollt für sich
     (neuer-look.css). Kein Skript setzt mehr top an der Leiste, ein Klick in der Leiste bewegt sie nie. Die Funktion bleibt als leerer Name für alte Aufrufe. */
  function mitfahren() {}
  /* Werkzeugwechsel weich (Robert 05.12.2026: «zwischen allen Tools, egal in welcher Kombination, so richtig smooth, elegante Übergänge»):
     Weg in eine andere Seite (Seitenleiste, Kacheln, Tasten 1–8): der Inhalt rechts blendet in 220 ms aus (8 px nach unten), erst dann der Wechsel.
     Die Seitenleiste und der Hintergrund bleiben stehen. Beim Darüberfahren lädt der Browser die Zielseite schon vor. Die Speicher-Frage kommt vorher
     (reception.js hält den Klick in der Einfangphase an). Mit «weniger Bewegung» nur die Deckkraft. */
  var gehtSchon = false, wenig = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Seitenübergang des Browsers (Robert 05.12.2026, «richtig fliessend»): neuer-look.css «@view-transition { navigation: auto }» (Safari ab 18.2, Chrome ab 126).
     Greift er (gleiche Adresse, etwa über das Tor), steht die Seitenleiste still, die Markierung gleitet zum neuen Eintrag, der Inhalt geht in einer Überblendung über.
     Dann fällt das Ausblenden per Skript weg, damit nichts doppelt läuft. Ohne diese Funktion bleibt das Ausblenden wie vorher. */
  var VT = !!(window.CSSViewTransitionRule && document.startViewTransition);
  var VT_ENDE = null;
  /* reception-F06: mit dem Zurück- oder Vor-Knopf des Browsers kommt Guests ohne Seitenübergang (WebKit stürzte dabei ab, nachgestellt 09.12.2026 in Playwright-WebKit:
     zurück von Visitors oder dem Control panel nach Guests beendete die Seite); Guests lädt dann ohnehin neu (pageshow in reception.js) */
  function zurueckVor() { try { var a = window.navigation && navigation.activation; if (a && a.navigationType) return a.navigationType === 'traverse'; var n = performance.getEntriesByType('navigation')[0]; return !!n && n.type === 'back_forward'; } catch (x) { return false; } }
  addEventListener('pagereveal', function (e) { if (!e.viewTransition) return; if (zurueckVor()) { try { e.viewTransition.skipTransition(); } catch (x) { /* */ } return; } document.documentElement.classList.add('nl-vt'); VT_ENDE = e.viewTransition.finished; });   // kam mit Seitenübergang: kein eigenes Einblenden dazu
  function fremd(a) {
    var u; try { u = new URL(a.getAttribute('href'), location.href); } catch (x) { return null; }
    if (!/^https?:$/.test(u.protocol) || (u.origin === location.origin && u.pathname === location.pathname)) return null;
    return u;
  }
  function inhalt() { return document.querySelector('.nl-main') || document.querySelector('.nl-lay main') || document.querySelector('main'); }
  function merke(url, a) {
    try {
      var rail = document.getElementById('rand'), jetzt = rail && rail.querySelector('nav > a.nl-jetzt'), dir = 1;
      if (a && jetzt && a.closest && a.closest('#rand')) dir = a.getBoundingClientRect().top >= jetzt.getBoundingClientRect().top ? 1 : -1;
      else { var m = /\/(maison|carte|bureau|livre|markenbuch-editor|sticker|imprimerie|registre)\//.exec(new URL(url, location.href).pathname); dir = m && REIHE.indexOf(m[1]) < 2 ? -1 : 1; }
      var ur = rail ? [].slice.call(rail.querySelectorAll('ul.r-unter:not(.r-unter--alt) .r-ur')) : [];
      sessionStorage.setItem(MERK, JSON.stringify({ von: 'reception', unter: ur.map(function (x) { return x.textContent.trim(); }), an: ur.findIndex(function (x) { return x.classList.contains('an'); }), dir: dir, t: Date.now() }));
    } catch (e) { /* ohne Merker */ }
  }
  function gehe(url, a) {
    if (gehtSchon) return; gehtSchon = true;
    merke(url, a);
    /* Herkunft für den Zurück-Knopf der Zielseite (Robert 05.12.2026): Werkzeuge auf anderen Ports bekommen keinen Referrer, Safari leert window.name.
       Muster für alle Werkzeuge wie ?leiste=zu: ?von=<Schlüssel aus WO_HAUS.ports>; die Zielseite nimmt es aus der Adresse und merkt es in history.state.nlVon */
    try { var zu2 = new URL(url, location.href); if (zu2.origin !== location.origin || zu2.pathname.indexOf(wurzel() + '/tide-werkbank/werkzeuge/_werkzeuge/reception/') !== 0) { zu2.searchParams.set('von', 'reception'); url = zu2.href; } if (!lokal()) (window.TS_SICHER ? TS_SICHER.sitzung() : sessionStorage).setItem('catgun-von', 'reception'); } catch (x) { /* ohne Zusatz kein Knopf auf der Zielseite */ }
    var m = inhalt();
    if (VT && new URL(url, location.href).origin === location.origin) { location.href = url; setTimeout(function () { gehtSchon = false; }, 4000); return; }   // Seitenübergang des Browsers übernimmt
    if (m) { m.style.animation = 'none'; m.style.transition = 'opacity .22s ease' + (wenig ? '' : ',transform .22s ease'); m.style.opacity = '0'; if (!wenig) m.style.transform = 'translateY(8px)'; }
    setTimeout(function () { location.href = url; }, m ? 220 : 0);
    setTimeout(function () { gehtSchon = false; }, 4000);
  }
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    var u = fremd(a); if (!u) return;
    e.preventDefault(); gehe(u.href, a);
  });
  /* gemeinsam-R2-N03 (08.12.2026): kein eigenes Vorladen beim Vorbeifahren mehr; die gemeinsame Schicht (_schicht/wechsel.js) lädt nur bei Absicht (150 ms Verweilen, Fokus, Drücken) */
  /* Zurück-Knopf: kommt die Seite aus dem Zwischenspeicher des Browsers, steht der Inhalt noch ausgeblendet da; dann wieder einblenden */
  addEventListener('pageshow', function (e) {
    if (!e.persisted) return; gehtSchon = false; var m = inhalt(); if (!m) return;
    m.style.transition = 'opacity .28s ease' + (wenig ? '' : ',transform .28s ease'); m.style.opacity = ''; m.style.transform = '';
  });
  /* Leisten beim Scrollen und Zurück-Knopf unten links (Robert 05.12.2026: «wenn ich scrolle, dass die obere und untere Leiste verschwinden und wenn ich
     zurückscrolle, kommen sie wieder … unten links immer noch so einen Button …, wo ich dann schnell dahin zurückgehen kann, wo ich herkomme»).
     html.nl-leisten-weg beim Runterscrollen (ab 8 px), weg beim Hochscrollen und ganz oben/unten. Ziel des Knopfs: im Werkzeug die vorherige Ansicht
     (reception.js setzt sie mit NL_LEISTE.zurueck), sonst die Seite, von der man kam (anderes Werkzeug, Control panel, Anleitung), sonst kein Knopf. */
  var hy = window.scrollY || 0, weg2 = false;
  function oben() { var e = document.documentElement, y = window.scrollY || 0; return y <= 12 || y >= e.scrollHeight - innerHeight - 12; }
  function leisten(v) { if (v === weg2) return; weg2 = v; document.documentElement.classList.toggle('nl-leisten-weg', v); }
  var tief = null;
  function tiefPruef() { var t = (window.scrollY || 0) >= 400; if (t !== tief) { tief = t; document.documentElement.classList.toggle('nl-tief', t); } }
  /* Prüfung 07.12.2026 reception-F47: höchstens einmal je Bild gerechnet; die Klassen an <html> wechseln nur, wenn sich ihr Wert ändert */
  var scrollBild = 0;
  function scrollPruef() {
    scrollBild = 0;
    var y = window.scrollY || 0; tiefPruef();
    if (oben()) { leisten(false); hy = y; return; }
    if (Math.abs(y - hy) < 8) return;
    leisten(y > hy); hy = y;
  }
  addEventListener('scroll', function () { if (!scrollBild) scrollBild = requestAnimationFrame(scrollPruef); }, { passive: true });
  function nameVon(u) {
    var P = (window.WO_HAUS || {}).ports || {}, k, i;
    if (u.origin === location.origin) {
      if (/anleitung\.html$/.test(u.pathname)) return 'Guide';
      if (/pruefung\.html$/.test(u.pathname)) return 'Checks';
      if (/\/_werkzeuge\/reception\/(index\.html)?$/.test(u.pathname)) return 'Guests';
    }
    for (k in P) if (String(P[k]) === u.port) { if (k === 'zentrale') return zname(); for (i = 0; i < LISTE.length; i++) if (LISTE[i][0] === k) return LISTE[i][1]; }
    if (/\/maison\//.test(u.pathname)) return zname();
    for (i = 0; i < LISTE.length; i++) if (LISTE[i][4] && u.pathname.indexOf(LISTE[i][4]) === 0) return LISTE[i][1];
    return '';
  }
  function herkunft() {
    var k = history.state && history.state.nlVon;
    if (k) { var zen = k === 'zentrale' || k === 'maison', nn = zen ? zname() : '', ww = zen ? stube() : '';
      for (var j = 0; j < LISTE.length; j++) if ((LISTE[j][0] === k || LISTE[j][4] === '/tide-werkbank/werkzeuge/_werkzeuge/' + k + '/') && LISTE[j][0] !== 'gaeste') { nn = LISTE[j][1]; ww = weg(LISTE[j][0], LISTE[j][4]); }
      if (nn && ww) return { name: nn, tun: function () { gehe(ww); } }; }
    var r = document.referrer; if (!r) return null;
    var u; try { u = new URL(r); } catch (x) { return null; }
    if (u.origin === location.origin && u.pathname === location.pathname) return null;
    if (!/^(127\.0\.0\.1|localhost|\[::1\])$/.test(u.hostname) && u.origin !== location.origin) return null;
    var n = nameVon(u); return n ? { name: n, tun: function () { gehe(u.href); } } : null;
  }
  /* «Back to …» in der Kennzeile (Oberchat 06.12.2026, ZURUECK.md: Knöpfe liegen nie übereinander): rechts in der Zeile über dem Titel, in deren Schrift (13 px mono),
     gold, Pfeil links, eine Zeile; am Handy eine eigene zweite Zeile. Auf Anleitung und Prüfseite in der Kopfzeile. Nie mehr als Pille über dem Inhalt. */
  var ziel = null;
  function lege() {}
  function kennzeile() { return document.querySelector('#ansicht > .nl-held .nl-mono') || document.querySelector('.nl-seite > .kopf'); }
  function zeichneZurueck() {
    var z = ziel || herkunft(), k = kennzeile();
    [].forEach.call(document.querySelectorAll('.nl-zk'), function (x) { if (x.closest('.wx-geist-rahmen')) return; if (!k || x.parentNode !== k) x.remove(); });   // reception-F07: der Knopf im Geist der alten Ansicht bleibt, sonst rückt der ausgleitende Inhalt am Handy 29 px nach oben
    if (!k) return;
    var b = k.querySelector(':scope > .nl-zk');
    if (!z) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'nl-zk'; var tz = k.classList.contains('kopf') && k.querySelector(':scope > b, :scope > div:not(.re)'); if (tz) tz.after(b); else k.appendChild(b); b.addEventListener('click', function () { var z2 = ziel || herkunft(); if (z2) z2.tun(); }); }
    var name = window.HAUS_T ? window.HAUS_T(z.name) : z.name;
    var beschriftung = 'Back to ' + name;
    if (window.HAUS_T) beschriftung = window.HAUS_T(beschriftung);
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg><span>' + esc(beschriftung) + '</span>';
    b.setAttribute('aria-label', beschriftung);
  }
  /* still: nur das Ziel merken, die Kennzeile bleibt, bis die neue Ansicht steht (reception-F07, 390: kein Umbruch in der ausgleitenden Ansicht) */
  function zurueck(z, still) { ziel = z || null; if (!still) zeichneZurueck(); }
  /* jede neu gezeichnete Ansicht hat eine neue Kennzeile: der Knopf kommt gleich wieder hinein */
  function zurueckWache() { zeichneZurueck(); var A = document.getElementById('ansicht'); if (A) new MutationObserver(function () { var k = kennzeile(); if (k && !k.querySelector(':scope > .nl-zk')) zeichneZurueck(); }).observe(A, { childList: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', zurueckWache); else zurueckWache();
  /* To the top (Oberchat 06.12.2026, ZURUECK.md; Vorlage Visitors b14561ad): ab 901 px letzte Zeile der Seitenleiste, schmal in der Kopfleiste. Erscheint ab 400 px
     gescrollt (html.nl-tief, überlebt das Nachführen der Leiste), Klick führt weich nach oben. Nie mehr als Pille über dem Inhalt. */
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-nl-hoch]')) window.scrollTo({ top: 0, behavior: wenig ? 'auto' : 'smooth' }); });
  function hochKopf() {
    var k = document.querySelector('.nl-seite > .kopf'); if (!k || k.querySelector('[data-nl-hoch]')) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'nl-kopfhoch'; b.setAttribute('data-nl-hoch', '');
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg><span>To the top</span>';
    var r = k.querySelector(':scope > nav, :scope > .re'); (r || k).appendChild(b);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { hochKopf(); tiefPruef(); }); else { hochKopf(); tiefPruef(); }
  /* Leiste füllen, ohne die goldene Markierung neu zu bauen: Der Seitenübergang kennt sie vom ersten Bild an (index.html, anleitung.html und pruefung.html
     zeichnen die Leiste gleich beim Laden). Wird die Leiste später mit dem Stand aus den Daten neu gefüllt, bleibt dieselbe Markierung stehen und gleitet weiter. */
  /* Gold der Seitenleiste (Robert 05.12.2026: «Venom-Gold … in der Seitenleiste»; Vorlage Visitors leiste.js «gold»): dieselbe Goldmasse wie die Reiter
     (neu/goldtropfen.js, senkrecht), ein Körper je Liste: Werkzeuge (nav) und Bereiche darunter (ul.r-unter). Die Leiste wird nur beim ersten Mal ganz gezeichnet,
     danach nur nachgeführt (fuelle): beim Bereichswechsel wandert die Klasse .an, goldtropfen.js sieht es und lässt die Masse fliessen. */
  var GOLD = { senkrecht: true }, NAVSEL = ':scope > a.nl-an', URSEL = ':scope > li > .r-ur.an';
  function gold(rail) {
    if (!window.goldTropfen || !rail) return;
    var nav = rail.querySelector('nav'); if (nav) goldTropfen(nav, NAVSEL, 'reception-leiste', GOLD);
    [].forEach.call(rail.querySelectorAll('ul.r-unter'), function (u, k) { goldTropfen(u, URSEL, 'reception-unter-' + k, GOLD); });
  }
  /* Untermenü auf- oder zuklappen, gleich lang und gleich weich wie der Flug des Goldes (640 ms, Kosinus); nur die Höhe gleitet, die Einträge bleiben deckend */
  var KLAPPEN = { duration: 640, easing: 'cubic-bezier(.37,0,.63,1)' };
  function klappUl(ul, auf) {
    var h = ul.scrollHeight, cs = getComputedStyle(ul), mt = cs.marginTop, mb = cs.marginBottom;
    ul.style.overflow = 'hidden';
    var an = ul.animate(auf ? [{ height: '0px', marginTop: '0px', marginBottom: '0px' }, { height: h + 'px', marginTop: mt, marginBottom: mb }]
      : [{ height: h + 'px', marginTop: mt, marginBottom: mb }, { height: '0px', marginTop: '0px', marginBottom: '0px' }], KLAPPEN);
    return an.finished.catch(function () {});
  }
  /* Ankunft aus einem anderen Werkzeug: das Gold startet im ersten Bild beim alten Eintrag und fliesst zu «Guests», während das alte Untermenü zuklappt und
     das eigene aufklappt, alles gleichzeitig */
  function ankunft(rail) {
    var nav = rail.querySelector('nav'), neu = rail.querySelector('nav > a.nl-jetzt'), altA = rail.querySelector('nav > a.nl-an:not(.nl-jetzt)');
    var altUl = rail.querySelector('ul.r-unter--alt'), eigenUl = rail.querySelector('ul.r-unter[data-nl-zu]');
    if (eigenUl) { eigenUl.style.height = '0px'; eigenUl.style.marginTop = eigenUl.style.marginBottom = '0px'; eigenUl.style.overflow = 'hidden'; }
    gold(rail);
    if (!nav || !neu || !altA) return;
    var los = function () {
      altA.classList.remove('nl-an'); neu.classList.add('nl-an');
      if (eigenUl) { eigenUl.removeAttribute('data-nl-zu'); eigenUl.style.height = eigenUl.style.marginTop = eigenUl.style.marginBottom = ''; klappUl(eigenUl, true).then(function () { eigenUl.style.overflow = ''; }); }
      if (altUl) klappUl(altUl, false).then(function () { altUl.remove(); });
      goldTropfen(nav, NAVSEL, 'reception-leiste', GOLD);
    };
    /* das erste Bild zeigt den alten Stand; kam die Seite mit Seitenübergang, beginnt die Bewegung, wenn er fertig ist (vorher liegt das Bild der alten Leiste darüber) */
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      if (VT_ENDE) { var fertig = false, einmal = function () { if (!fertig) { fertig = true; los(); } }; VT_ENDE.then(einmal, einmal); setTimeout(einmal, 4000); } else los();
    }); });
  }
  /* Leiste füllen: das erste Mal ganz, danach nur nachführen, was sich geändert hat (Zahlen, Öffnungszeit, gewählter Bereich). So bleiben die Einträge,
     das Gold und laufende Bewegungen stehen; die Schrift über dem Gold (.nl-da, goldtropfen.js) bleibt erhalten. */
  function attr(x, y) {
    var keep = x.classList.contains('nl-da'), i, n;
    for (i = x.attributes.length - 1; i >= 0; i--) { n = x.attributes[i].name; if (n !== 'style' && !y.hasAttribute(n)) x.removeAttribute(n); }
    for (i = 0; i < y.attributes.length; i++) { n = y.attributes[i].name; if (x.getAttribute(n) !== y.attributes[i].value) x.setAttribute(n, y.attributes[i].value); }
    if (keep && !x.classList.contains('nl-da')) x.classList.add('nl-da');
  }
  function nachfuehren(a, h) {
    var t = document.createElement('div'); t.innerHTML = h;
    var nav = a.querySelector('nav'), nn = t.querySelector('nav'), s6 = a.querySelector('.nl-s6'), t6 = t.querySelector('.nl-s6');
    if (!nav || !nn || !s6 || !t6 || s6.children.length !== t6.children.length) return false;
    var ra = nav.querySelectorAll(':scope > a'), rb = nn.querySelectorAll(':scope > a');
    if (ra.length !== rb.length) return false;
    [].forEach.call(ra, function (x, i) { var y = rb[i]; attr(x, y); if (x.innerHTML !== y.innerHTML) x.innerHTML = y.innerHTML; });
    var ua = nav.querySelector(':scope > ul.r-unter:not(.r-unter--alt)'), ub = nn.querySelector(':scope > ul.r-unter');
    if (ua && ub) { var ba = ua.querySelectorAll('.r-ur'), bb = ub.querySelectorAll('.r-ur'); if (ba.length !== bb.length) return false; [].forEach.call(ba, function (x, i) { attr(x, bb[i]); if (x.innerHTML !== bb[i].innerHTML) x.innerHTML = bb[i].innerHTML; }); }
    else if (!ua && ub) { var g = nav.querySelector(':scope > a.nl-jetzt'); if (g) g.after(ub); }
    else if (ua && !ub) ua.remove();
    [].forEach.call(t6.children, function (y, i) { var x = s6.children[i]; if (x !== nav && x.tagName === y.tagName && y.tagName !== 'NAV' && x.outerHTML !== y.outerHTML) x.replaceWith(y.cloneNode(true)); });
    return true;
  }
  function fuelle(a, h) {
    if (!a) return;
    if (a.querySelector('nav') && nachfuehren(a, h)) { gold(a); return; }
    var mitAnkunft = !GEZEICHNET && !!ANKUNFT;
    a.innerHTML = h; GEZEICHNET = true;
    if (mitAnkunft) ankunft(a); else gold(a);
  }
  window.NL_LEISTE = { html: html, fuelle: fuelle, mitfahren: mitfahren, gehe: gehe, zurueck: zurueck, lege: lege, tor: TOR, uebergang: VT, gold: gold, REIHE: REIHE };
  /* Anleitung und Prüfseite: selbst füllen */
  function selbst() {
    var a = document.querySelector('aside#rand[data-nl-selbst]'); if (!a) return;
    fuelle(a, html({}));
    var o = { cache: 'no-store' };
    Promise.all([fetch('api/ueberblick', o).then(function (r) { return r.ok ? r.json() : null; }), fetch('api/wissen', o).then(function (r) { return r.ok ? r.json() : null; })])
      .then(function (d) { if (d[0] || d[1]) fuelle(a, html({ ue: d[0] || undefined, wissen: d[1] || undefined })); }).catch(function () { /* Leiste bleibt mit den festen Angaben */ });
    document.addEventListener('keydown', function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey || !/^[1-8]$/.test(e.key) || (e.target && e.target.closest && e.target.closest('input,textarea,select,[contenteditable]'))) return;
      var l = a.querySelector('a[data-taste="' + e.key + '"][href]'); if (l) { e.preventDefault(); gehe(l.href, l); } else if (e.key === '3') { e.preventDefault(); gehe(new URL('./', location.href).href); }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', selbst); else selbst();
})();
