/* Karten & Preise · TIDE — Seitenleiste wie bei Edit website (Robert 27.11.2026), eine Stelle für das Werkzeug, die Anleitung und die Prüfseite.
   Aufbau wie maison/dash.css .dx-rail.dx-lack6 und bureau (dash-eigen.css): Wortmarke, Werkzeuge 1–8 mit Nummernkasten, Zeichen, Titel und Untertitel,
   Öffnungszeit und Telefon, Fussblock mit fünf Einträgen. Texte der Werkzeuge wie im Control panel (maison/index.html), Wege aus dem Kleid (WO_HAUS).
   Ab 1200 px steht die Leiste fest und scrollt für sich (look/leiste.css, Oberchat 06.12.2026); kein Skript setzt ihre Lage. */
(function () {
  'use strict';
  var IC = {
    web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 3 2.6 15 0 18M12 3c-2.6 3-2.6 15 0 18"/>',
    menu: '<path d="M7 3v8a2 2 0 0 0 2 2v8M5 3v5M9 3v5M17 3c-2 0-3 3-3 7h3v11"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/>',
    buch: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5Z"/><path d="M4 19a2 2 0 0 1 2-2h13"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.8-.9 1.8-1.8 0-1.3-1-1.6-1-2.6 0-.9.7-1.6 1.6-1.6H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3Z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
    sticker: '<path d="M15 3H6a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h6l9-9V9a6 6 0 0 0-6-6Z"/><path d="M12 21v-4a5 5 0 0 1 5-5h4"/>',
    druck: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>',
    besuch: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    uhr: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',   // TIDE: Zeichen der Zentrale (bau.py)
    boot: '<path d="M3 15l2 4h14l2-4zM6 15V9h12v6M9 9V5h6v4"/>',
    tel: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    haus: '<path d="M3 11 12 4l9 7v9H3z"/><path d="M9 20v-6h6v6"/>',
    hoch: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    auge: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    schild: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4"/>',
    guide: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3V9Z"/>'
  };
  var ic = function (n) { return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">' + (IC[n] || '') + '</svg>'; };
  var h = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var RAIL = [['website', 'Website', 'Texts, photos, opening hours', 'web'], ['karten', 'Menus', 'Dishes with prices', 'menu'], ['gaeste', 'Guests', 'Guest questions and the chat', 'chat'],
    ['marke', 'Brand book', 'Logo, colours, fonts, photos', 'buch'], ['editor', 'Brand editor', 'Keeping the brand book up to date', 'palette'], ['sticker', 'Stickers', 'Stickers with the logo', 'sticker'],
    ['druck', 'Print & feed', 'Signs, coasters, posts', 'druck'], ['besuche', 'Visitors', 'Visits to the website', 'besuch']];
  /* gemeinsam-F48 (09.12.2026): Namen der Einträge aus der einen Quelle im Kleid (WO_HAUS.leistennamen) */
  RAIL.forEach(function (r) { r[1] = ((window.WO_HAUS && WO_HAUS.leistennamen) || {})[{ website: 'bureau', karten: 'carte', gaeste: 'reception', marke: 'livre', markeneditor: 'markenbuch-editor', editor: 'markenbuch-editor', sticker: 'sticker', druck: 'imprimerie', besuche: 'registre' }[r[0]]] || r[1]; });
  /* Robert 03.12.2026 (über den Oberchat, alle neun Werkzeuge gleich, Muster Edit website 9bae970c): «ich will, dass man diese Seitenleiste links auch einklappen kann.»
     Runder Knopf ‹/› an der rechten Kante auf Höhe der Wortmarke, Taste [. Eingeklappt 88 px, nur die Symbole; der Name kommt als Hinweis beim Darüberfahren.
     Zustand bleibt beim Neuladen (localStorage, darf fehlen) und geht über die Leisten-Links in die anderen Werkzeuge mit (?leiste=zu). Unter 1200 px wie bisher. */
  var LEISTE_KEY = 'cg-leiste';
  (function () {
    var q = null; try { q = new URLSearchParams(location.search).get('leiste'); } catch (e) { q = null; }
    try { if (q === 'zu' || q === 'auf') localStorage.setItem(LEISTE_KEY, q); } catch (e) { /* ohne Speicher */ }
    var zu = q === 'zu'; if (!zu && q !== 'auf') { try { zu = localStorage.getItem(LEISTE_KEY) === 'zu'; } catch (e) { zu = false; } }
    if (zu) document.documentElement.classList.add('cg-leiste-zu');
  })();
  function istZu() { return document.documentElement.classList.contains('cg-leiste-zu'); }
  function mitZu(href, zu) {   // Leisten-Link in ein anderes Werkzeug: ?leiste=zu anhängen oder entfernen
    if (!href || href.charAt(0) === '#') return href;
    try { var u = new URL(href, location.href); if (u.origin === location.origin && u.pathname.indexOf('/tide-werkbank/werkzeuge/_werkzeuge/carte/') === 0) return href;
      if (zu) u.searchParams.set('leiste', 'zu'); else u.searchParams.delete('leiste'); return u.origin === location.origin ? u.pathname + u.search + u.hash : u.href; } catch (e) { return href; }
  }
  /* Knopf wie in der internen Zentrale (Robert 05.12.2026, zentrale.js «m-leiste__klapp», Zeichen links/rechts aus oberflaeche.js): rund, Linienpfeil, Schild Collapse/Open */
  function knopf(zu) { var t = zu ? 'Open the sidebar' : 'Collapse the sidebar';
    return '<button class="leiste-kn" type="button" data-leiste-kn="1" aria-expanded="' + (zu ? 'false' : 'true') + '" aria-label="' + t + '" data-tip="' + (zu ? 'Aufklappen' : 'Einklappen') + '">'
      + '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="' + (zu ? 'M5 12h14M13 6l6 6-6 6' : 'M19 12H5M11 6l-6 6 6 6') + '"/></svg></button>'; }
  function setzen(zu, still) {
    document.documentElement.classList.toggle('cg-leiste-zu', zu);
    if (!still) { try { localStorage.setItem(LEISTE_KEY, zu ? 'zu' : 'auf'); } catch (e) { /* ohne Speicher: gilt bis zum Neuladen */ } }
    var r = document.getElementById('rand'); if (!r) return;
    r.__cgHtml = null;   /* Knopf und Wege von Hand geändert: der nächste Bau zeichnet wieder ganz */
    var kn = r.querySelector('[data-leiste-kn]'); if (kn) kn.outerHTML = knopf(zu);
    [].forEach.call(r.querySelectorAll('[data-wz]'), function (a) { a.setAttribute('href', mitZu(a.getAttribute('href'), zu)); });
    [].forEach.call(r.querySelectorAll('nav a, nav span.wo-aus, .rfuss a, .rfuss span.wo-aus'), function (a) { var b = a.querySelector('b'); if (!b) return; if (zu) a.setAttribute('title', b.textContent); else if (!a.classList.contains('wo-aus')) a.removeAttribute('title'); else a.setAttribute('title', 'Not running on this computer'); });
  }
  var LOOK = '/tide-werkbank/werkzeuge/_werkzeuge/carte/look/';
  /* o: { wege: {schlüssel: url|''}, menus: Untertitel von Menus, imWerkzeug: true im Werkzeug selbst, rot: Prüfung meldet etwas, name, stube } */
  function html(o) {
    var w = o.wege || {}, name = o.name || 'Menus & price lists', stube = o.stube || 'Control panel', zu = !!o.imWerkzeug && istZu(), z = w.zentrale ? mitZu(w.zentrale, zu) : '';
    var guides = z ? z.split('#')[0] + '#akademie' : '';
    var zeile = function (r, n) {
      var k = r[0], eigen = k === 'karten', inn = '<kbd>' + (n + 1) + '</kbd>' + ic(r[3]) + '<span><b>' + h(r[1]) + '</b><i>' + h(((window.WO_HAUS && WO_HAUS.unterzeilen) || {})[{ website: 'bureau', karten: 'carte', gaeste: 'reception', marke: 'livre', markeneditor: 'markenbuch-editor', editor: 'markenbuch-editor', sticker: 'sticker', druck: 'imprimerie', besuche: 'registre' }[k]] || r[2])   /* sticker-F30: feste Unterzeilen aus WO_HAUS.unterzeilen */ + '</i></span>';
      var ul = eigen && o.unter ? '<ul class="r-unter" aria-label="' + h(name) + '">' + o.unter.map(function (u) { return '<li><button type="button" class="r-ur' + (u.an ? ' an' : '') + '"' + (u.an ? ' aria-current="true"' : '') + ' ' + u.attr + '><span>' + h(u.text) + '</span></button></li>'; }).join('') + '</ul>' : '';
      /* Gold als eigenes Stück im gewählten Eintrag (Vorlage Guests, uebergang.css .nl-mark): gleitet beim Werkzeugwechsel über das Tor zum neuen Eintrag */
      var mark = '<mark class="nl-mark" aria-hidden="true">' + inn + '</mark>';   /* Gold mit seiner Schrift (uebergang.css, nur beim Werkzeugwechsel sichtbar) */
      if (eigen) return o.imWerkzeug ? '<a class="jetzt" href="#uebersicht" data-akt="ueber" data-taste="' + (n + 1) + '" aria-current="page">' + mark + inn + '</a>' + ul
        : '<a class="jetzt" href="/tide-werkbank/werkzeuge/_werkzeuge/carte/" data-taste="' + (n + 1) + '">' + mark + inn + '</a>';
      return w[k] ? '<a href="' + h(mitZu(w[k], zu)) + '" data-wz="1" data-taste="' + (n + 1) + '"' + (zu ? ' title="' + h(r[1]) + '"' : '') + '>' + inn + '</a>' : '<span class="wo-aus" title="' + (zu ? h(r[1]) : 'Not running on this computer') + '" data-taste="' + (n + 1) + '">' + inn + '</span>';
    };
    var tour = o.imWerkzeug ? '<a href="?rundgang" data-akt="rundgang">' : '<a href="/tide-werkbank/werkzeuge/_werkzeuge/carte/?rundgang">';
    return '<div class="s6rahmen"><div class="marke"><a ' + (z ? 'href="' + h(z) + '" data-wz="1"' : '') + ' title="' + h(stube) + '"><img src="' + LOOK + 'wortmarke-weiss.svg" alt="TIDE · ' + h(stube) + '"></a><span class="mono">Övelgönne, Hamburg</span>' + (o.imWerkzeug ? knopf(zu) : '') + '</div>'
      + '<div class="mono rk">Tools <span>keys 1–8</span></div><nav aria-label="Tools of the house">' + RAIL.map(zeile).join('') + '</nav>'
      + '<div class="rhaus">' + (o.haus && o.haus.zeiten || []).map(function (t) { return '<span>' + ic('uhr') + h(t) + '</span>'; }).join('')
        + (o.haus && o.haus.tels || []).map(function (t) { return '<span>' + ic('tel') + h(t) + '</span>'; }).join('')
        + (o.haus && o.haus.fakten && o.haus.fakten.length ? o.haus.fakten : [['pin', 'Övelgönne, am Elbstrand'], ['boot', 'Fähre 62 bis Neumühlen/Övelgönne']]).map(function (f) { return '<span>' + ic(f[0]) + h(f[1]) + '</span>'; }).join('') + '</div>'   // TIDE: Lage und Fähre wie die Seitenleiste der Zentrale (bau.py fakten); Öffnungszeiten und Telefon der Restaurants sind nicht belegt (OFFEN-TIDE.md)   // carte-F32: aus api/status haus
      + '<div class="rfuss">'
      + (z ? '<a href="' + h(z) + '" data-wz="1"' + (zu ? ' title="' + h(stube) + '"' : '') + '>' : '<span class="wo-aus" title="' + (zu ? h(stube) : 'Not running on this computer') + '">') + ic('haus') + '<span><b>' + h(stube) + '</b><i>All tools of the house</i></span>' + (z ? '</a>' : '</span>')
      + '<a href="/tide-werkbank/werkzeuge/_werkzeuge/carte/anleitung.html"' + (o.imWerkzeug ? ' target="_blank" rel="noopener"' : '') + (o.hier === 'anleitung' ? ' aria-current="page"' : '') + '>' + ic('buch') + '<span><b>Guide</b><i>How ' + h(name) + ' works</i></span></a>'
      + tour + ic('auge') + '<span><b>Short tour</b><i>What is where in this tool</i></span></a>'
      /* gemeinsam-F44, Robert 09.12.2026 20:55: «Checks» kommt aus der Seitenleiste, in allen Werkzeugen (die Prüfseite bleibt unter /tide-werkbank/werkzeuge/_werkzeuge/carte/pruefung.html) */
      + (guides ? '<a href="' + h(guides) + '" target="_blank" rel="noopener">' : '<span class="wo-aus" aria-disabled="true">')
      + ic('guide') + '<span><b>Guides</b><i>Control panel</i></span>' + (guides ? '</a>' : '</span>')
      + '</div>'
      /* ZURUECK.md Regel 3 (Oberchat 06.12.2026): «To the top» ab 1200 px als letzte Zeile unten in der festen Leiste, Schrift der Einträge, Pfeil nach oben (Vorlage Brand book li-hoch) */
      + (o.imWerkzeug ? '<button type="button" class="r-hoch" data-hoch hidden>' + ic('hoch') + '<span><b>To the top</b></span></button>' : '')
      + '</div>';
  }
  /* Anleitung und Prüfseite: Leiste selbst zeichnen (Wege: lokal nur zu Werkzeugen, die antworten, wie im Werkzeug; Menus mit dem Stand der drei Karten) */
  function seite() {
    var el = document.getElementById('rand'); if (!el) return;
    var H = window.WO_HAUS || {}, N = H.namen || {}, wege = {}, lokal = /^(127\.0\.0\.1|localhost)$/.test(location.hostname);
    var nav = performance.getEntriesByType('navigation')[0];
    var direkt = window.SCH_DIREKT || (nav && nav.serverTiming && nav.serverTiming.some(function (t) { return t.name === 'catgun-tool' && t.description === location.port; }));
    var P = H.ports || {}, tor = lokal && !direkt && !Object.keys(P).some(function (k) { return String(P[k]) === location.port; }), weg = function (u) { return tor ? String(u || '').replace(/^https?:\/\/(127\.0\.0\.1|localhost):\d+/, '') : (u || ''); };   // Tor 9800: Wege relativ
    Object.keys(H.wege || {}).forEach(function (k) { if (k !== 'karten') wege[k] = lokal ? '' : (H.wege[k] || ''); });
    var o = { wege: wege, name: N.karten, stube: N.zentrale, hier: /pruefung\.html$/.test(location.pathname) ? 'pruefung' : /anleitung\.html$/.test(location.pathname) ? 'anleitung' : '' };   // eigene Seite in der Leiste markiert (Oberchat 06.12.2026: gewählter Unterpunkt dunkel mit feinem Rand)
    var zeichne = function () { fuelle(el, html(o)); };
    zeichne();
    var api = function (w) { return fetch('/tide-werkbank/werkzeuge/_werkzeuge/carte/api/' + w, { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); };
    Promise.all([lokal ? api('wege') : Promise.resolve(null), api('status'), api('gesund')]).then(function (a) {
      if (a[0]) Object.keys(a[0]).forEach(function (k) { wege[k] = weg(a[0][k]); });
      var l = a[1] && a[1].karten;
      if (l && l.length) { var live = l.filter(function (k) { return k.live || k.pdf_zeit; }).length, ent = l.filter(function (k) { return k.entwurf; }).length;
        o.menus = ent ? ent + (ent === 1 ? ' draft' : ' drafts') + ' waiting' : live === l.length ? l.length + ' menus, all published' : !live ? l.length + ' menus, not published yet' : live + ' of ' + l.length + ' menus published'; }
      if (a[2]) o.rot = !a[2].ok;
      if (a[1] && a[1].haus) o.haus = a[1].haus;   // carte-F32
      zeichne();
    });
  }
  /* Knopf und Taste [ (nur im Werkzeug, wo der Knopf steht); Eingaben und Tastenkürzel mit Cmd/Ctrl/Alt bleiben unberührt */
  document.addEventListener('click', function (ev) { var b = ev.target.closest && ev.target.closest('[data-leiste-kn]'); if (b) { ev.preventDefault(); setzen(!istZu()); } });
  document.addEventListener('keydown', function (ev) {
    if (ev.key !== '[' || ev.metaKey || ev.ctrlKey || ev.altKey || !document.querySelector('#rand [data-leiste-kn]')) return;
    var t = ev.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    ev.preventDefault(); setzen(!istZu());
  });
  /* Leiste neu füllen, ohne die goldene Markierung neu zu bauen (Vorlage Guests wechsel/uebergang.js Teil 3) */
  /* Oberchat 06.12.2026: die Leiste wird nur gebaut, wenn sich ihr Inhalt ändert (vorher beim Laden vier- bis sechsmal mit gleichem Inhalt) */
  function fuelle(a, h) { if (!a || a.__cgHtml === h) return; a.__cgHtml = h; var alt = a.querySelector('.nl-mark'); a.innerHTML = h; var neu = a.querySelector('.nl-mark'); if (alt && neu && alt !== neu) { alt.innerHTML = neu.innerHTML; neu.replaceWith(alt); } }
  window.CG_LEISTE = { html: html, setzen: setzen, zu: istZu, fuelle: fuelle };
  if (document.body && document.body.classList.contains('anl')) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', seite); else seite(); }
})();
