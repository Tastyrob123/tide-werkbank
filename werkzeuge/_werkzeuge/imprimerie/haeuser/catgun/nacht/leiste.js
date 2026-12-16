/* Print & feed · Seitenleiste im ersten Bild (Robert 05.12.2026 über den Oberchat: «Wenn ich in der Seitenleiste … zwischen den Sachen wechsle, dann wird
   der Bildschirm dunkel …»). Vorlage Guests (wechsel/uebergang.js, html-schnipsel.html): Die Leiste wird gleich nach ihrem leeren <aside> gezeichnet
   (index.html), nicht erst nach dem Laden; nacht.js hängt danach nur noch Knöpfe und Handler daran. Lädt synchron im <head>, nach kleid/catgun.js.
   Teile: 1 Werkzeuge der Leiste · 2 Leiste zeichnen (mit goldener Markierung als eigenem Element) · 3 Seitenübergang erkennen (html.nl-vt). */
(function () {
  var SVG = function (p, c) { return '<svg class="' + (c || 'nl-ico') + '" viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>'; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  /* 1 · Werkzeuge und Unterzeilen wie in der Seitenleiste des Panels (maison/index.html), Adressen aus dem Kleid (WO_HAUS.wege; über das Tor relativ) */
  var TOOLS = [
    ['website', 'Website', 'Texts, photos, opening hours', '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 3 2.6 15 0 18M12 3c-2.6 3-2.6 15 0 18"/>'],
    ['karten', 'Menus', 'Food and drinks with prices', '<path d="M7 3v8a2 2 0 0 0 2 2v8M5 3v5M9 3v5M17 3c-2 0-3 3-3 7h3v11"/>'],
    ['gaeste', 'Guests', 'Guest questions and the chat', '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/>'],
    ['marke', 'Brand book', 'Logo, colours, fonts, photos', '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5Z"/><path d="M4 19a2 2 0 0 1 2-2h13"/>'],
    ['markeneditor', 'Brand editor', 'Keeping the brand book up to date', '<path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.8-.9 1.8-1.8 0-1.3-1-1.6-1-2.6 0-.9.7-1.6 1.6-1.6H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3Z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>'],
    ['sticker', 'Stickers', 'Stickers with the logo', '<path d="M15 3H6a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h6l9-9V9a6 6 0 0 0-6-6Z"/><path d="M12 21v-4a5 5 0 0 1 5-5h4"/>'],
    ['druck', 'Print & feed', 'Signs, labels, posts', '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>'],
    ['besuche', 'Visitors', 'Visits to the website', '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>']
  ];
  /* gemeinsam-F48 (09.12.2026): Namen der Einträge aus der einen Quelle im Kleid (WO_HAUS.leistennamen) */
  TOOLS.forEach(function (r) { r[1] = ((window.WO_HAUS && WO_HAUS.leistennamen) || {})[{ website: 'bureau', karten: 'carte', gaeste: 'reception', marke: 'livre', markeneditor: 'markenbuch-editor', editor: 'markenbuch-editor', sticker: 'sticker', druck: 'imprimerie', besuche: 'registre' }[r[0]]] || r[1]; });
  /* imprimerie-F32: Wege des Kleids beginnen mit «/» (/tide-werkbank/werkzeuge/_werkzeuge/…); relativ zum Haus gesetzt, damit sie auch unter einer Unteradresse stimmen (lokal gleiche Adresse) */
  var rel = function (w) { return typeof w === 'string' && /^\/(?!\/)/.test(w) ? (w.indexOf('/tide-werkbank/werkzeuge/') === 0 ? w : '../..' + w) : w; };
  /* Foto, Zeichen und Wortmarke des Kleids ebenso (WO_HAUS.foto, fotoKlein, zeichen, wortmarke); leiste.js läuft gleich nach kleid/catgun.js, vor allen Lesern */
  if (window.WO_HAUS) Object.keys(WO_HAUS).forEach(function (k) { if (typeof WO_HAUS[k] === 'string' && /^\/(assets|_werkzeuge)\//.test(WO_HAUS[k])) WO_HAUS[k] = rel(WO_HAUS[k]); });
  function wege() { var W = (window.WO_HAUS && WO_HAUS.wege) || {}, r = {}; Object.keys(W).forEach(function (k) { r[k] = rel(W[k]); }); return r; }
  function maison() { return wege().zentrale || '../maison/'; }
  /* 2 · Leiste: Wortmarke, Werkzeuge, Platz für Haus und Fussblock (nacht.js füllt sie). Der gewählte Eintrag trägt das Gold als <mark class="nl-mark">,
     den Wechsel zwischen den Werkzeugen samt Gold übernimmt die gemeinsame Schicht am Tor (/tide-werkbank/werkzeuge/_schicht/wechsel.js). */
  function html() {
    var W = wege(), O = window.DS_HAUS.ordner, N = window.WO_HAUS || {};   /* imprimerie-F55: Ordner, Name und Ort des Hauses aus haus.js und dem Kleid */
    var rows = TOOLS.map(function (t, i) {
      var jetzt = t[0] === 'druck';
      return '<a class="' + (jetzt ? 'nl-jetzt' : '') + '" href="' + esc(jetzt ? location.pathname : (W[t[0]] || '#')) + '"' + (jetzt ? ' aria-current="page"' : '') + '>'
        + (jetzt ? '<mark class="nl-mark" aria-hidden="true"></mark>' : '') + '<kbd>' + (i + 1) + '</kbd>'
        + SVG(t[3]) + '<span><b>' + esc(t[1]) + '</b><i>' + esc(((window.WO_HAUS && WO_HAUS.unterzeilen) || {})[{ website: 'bureau', karten: 'carte', gaeste: 'reception', marke: 'livre', markeneditor: 'markenbuch-editor', sticker: 'sticker', druck: 'imprimerie', besuche: 'registre' }[t[0]]] || t[2]) + '</i></span></a>';   /* sticker-F30 */
    }).join('');
    return '<div class="nl-marke"><div class="nl-marke__reihe"><a href="' + esc(maison()) + '" title="Zentrale"><img src="' + O + 'nacht/wortmarke-weiss.svg" alt="' + esc(N.name) + ' · Zentrale" decoding="sync"><span class="nl-marke__z"><img src="' + O + 'nacht/et-weiss.svg" alt=""></span></a>'
      + '<button class="nl-leiste-kn" type="button" data-nl-leiste="1"></button></div><span class="nl-mono">' + esc(N.ort) + '</span></div>'
      + '<div class="nl-mono nl-rk">Tools <span>keys 1–8</span></div><nav class="nl-tools" aria-label="Tools of the house">' + rows + '</nav>'
      + '<div class="nl-rhaus"></div><div class="nl-rfuss">' + fuss() + '</div>';
  }
  /* Fussblock wie bei Edit website: Control panel, Guide, Short tour, Guides; «Checks» ist weg (Robert 09.12.2026, gemeinsam-F44) (imprimerie-F22: die Schulung des Hauses, schulung/akademie/ im Haus, nicht mehr tastyrob123.github.io). «Short tour» ist der Knopf #startHilfe des Werkzeugs: nacht.js setzt ihn an die Stelle von <i data-nl-hilfe> */
  function fuss() {
    var a = function (href, ico, b, i, neu) { return '<a href="' + esc(href) + '"' + (neu ? ' target="_blank" rel="noopener"' : '') + '>' + SVG(ico) + '<span><b>' + b + '</b><i>' + i + '</i></span></a>'; };
    return a(maison(), '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', 'Control panel', 'All tools of the house')
      + a('hilfe/', '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5Z"/><path d="M4 19a2 2 0 0 1 2-2h13"/>', 'Guide', 'How Print &amp; feed works', true)
      + '<i data-nl-hilfe hidden></i>'
      + a(maison() + '#akademie', '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3V9Z"/>', 'Guides', 'In the control panel', true);
  }
  /* Unterliste der zehn Bereiche unter dem eigenen Eintrag (Vorlage Menus), aus den Knöpfen von #msNav; nacht.js unter() hält sie mit den Reitern gleich */
  function unterHtml(nav) {
    return '<ul aria-label="Print &amp; feed">' + [].map.call(nav.querySelectorAll('button[data-ansicht]'), function (b) {
      var t = b.querySelector('span'); return '<li><button type="button" class="nl-ur" data-ansicht="' + esc(b.dataset.ansicht) + '"><span>' + esc(t ? t.textContent : b.textContent) + '</span></button></li>';
    }).join('') + '</ul>';
  }
  function unter(rahmen, nav) {
    var jetzt = rahmen && rahmen.querySelector('.nl-tools a.nl-jetzt'); if (!jetzt || !nav || rahmen.querySelector('.nl-unter')) return;
    var box = document.createElement('div'); box.className = 'nl-unter'; box.innerHTML = unterHtml(nav);
    jetzt.parentNode.insertBefore(box, jetzt.nextSibling);
  }
  function zeichne(leiste) {
    if (!leiste || leiste.querySelector('.nl-rahmen')) return;
    var r = document.createElement('div'); r.className = 'nl-rahmen'; r.innerHTML = html();
    leiste.insertBefore(r, leiste.firstChild);
    unter(r, document.getElementById('msNav'));
    hilfe(r);
  }
  /* «Short tour» = Knopf #startHilfe des Werkzeugs (gleicher Knoten, start.js hängt seinen Handler per Id an) an seinem Platz im Fussblock */
  function hilfe(r) {
    var h = document.getElementById('startHilfe'), platz = r && r.querySelector('[data-nl-hilfe]'); if (!h || !platz) return;
    h.innerHTML = SVG('<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.1-2.4 3.6M12 17.2v.1"/>') + '<span><b>Short tour</b><i>What is where in this tool</i></span>';
    platz.replaceWith(h);
  }
  /* 3 · Seitenübergang (Safari ab 18.2, Chrome ab 126): kam die Seite mit Übergang, kein eigenes Einblenden dazu */
  var VT = !!(window.CSSViewTransitionRule && document.startViewTransition);
  addEventListener('pagereveal', function (e) { if (e.viewTransition) document.documentElement.classList.add('nl-vt'); });
  window.NL_LEISTE = { TOOLS: TOOLS, wege: wege, SVG: SVG, esc: esc, html: html, zeichne: zeichne, unter: unter, hilfe: hilfe, VT: VT };
})();
