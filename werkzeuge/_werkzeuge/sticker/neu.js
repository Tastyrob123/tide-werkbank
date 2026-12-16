/* Sticker editor · neuer Look wie das Control panel (Robert 26.11.2026).
   Vorlage: _entwurf-dashboard/stickers-bereich (index.html, bau.py, stickers.css, szenen.html) mit runde2/stil.css und runde3/zusatz.css.
   Diese Schicht legt nur Oberfläche an: Seitenleiste «Lack und Gold» mit den acht Werkzeugen (Tasten 1–8), Kopfkarten mit Foto,
   Reiter in der Kopfkarte, Tafel «A sticker draft is waiting», Abschnitte der Übersicht, im Editor Reiter Quick · Design · More tools.
   Ids, Knoten und Handler der Werkzeug-Skripte bleiben; Knoten werden nur umgehängt, Knöpfe lösen die vorhandenen Knöpfe aus.
   Inhalte nur belegt: Werkzeugnamen aus dem Kleid (WO_HAUS), Telefon und Zeiten aus der Website (rahmen.json), Sätze aus der Vorlage. */
(function () {
  'use strict';
  const $ = (s, w) => (w || document).querySelector(s), $$ = (s, w) => [].slice.call((w || document).querySelectorAll(s));
  /* nur schreiben, was sich ändert (FLUESSIG.md, 06.12.2026): auch ein gleichbleibendes Merkmal lässt WebKit alles darunter neu rechnen und weckt jeden Beobachter */
  const kl = (el, c, an) => { if (el && el.classList.contains(c) !== !!an) el.classList.toggle(c, !!an); };
  const mm = (el, n, v) => { if (!el) return; if (v == null) { if (el.hasAttribute(n)) el.removeAttribute(n); } else if (el.getAttribute(n) !== String(v)) el.setAttribute(n, v); };
  const I = {
    web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 3 2.6 15 0 18M12 3c-2.6 3-2.6 15 0 18"/>',
    menu: '<path d="M7 3v8a2 2 0 0 0 2 2v8M5 3v5M9 3v5M17 3c-2 0-3 3-3 7h3v11"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/>',
    buch: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5Z"/><path d="M4 19a2 2 0 0 1 2-2h13"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.8-.9 1.8-1.8 0-1.3-1-1.6-1-2.6 0-.9.7-1.6 1.6-1.6H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3Z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
    sticker: '<path d="M15 3H6a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h6l9-9V9a6 6 0 0 0-6-6Z"/><path d="M12 21v-4a5 5 0 0 1 5-5h4"/>',
    druck: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>',
    besuch: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    auge: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    guide: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3V9Z"/>',
    haus: '<path d="M3 11 12 4l9 7v9H3z"/><path d="M9 20v-6h6v6"/>',
    uhr: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    tel: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',   /* TIDE: Symbole der Zentrale (bau.py) */
    boot: '<path d="M3 15l2 4h14l2-4zM6 15V9h12v6M9 9V5h6v4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', pfeil: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    stift: '<path d="m14 4 6 6M17 7l-9 9H5v-3l9-9"/>',
    werkzeug: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-2.5z"/>',
    senden: '<path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/>',
    vergleich: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M12 3v18M7 10.5 5.5 12 7 13.5M17 10.5l1.5 1.5-1.5 1.5"/>',
    pruef: '<path d="M9 12l2 2 4-4"/><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
    foto: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
    schrift: '<path d="M5 20 11 4h2l6 16M8 14h8"/>', pdf: '<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    lagen: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>', stern: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    raster: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>'
  };
  const ic = (n, c) => `<svg class="${c || 'nl-ico'}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const H = window.WO_HAUS || { wege: {}, namen: {} };
  /* maison-F05 (alle-050, Prüfung 07.12.2026, wie Menus): zwischen den Ports gibt der Browser keine Herkunft mit (Referrer-Policy same-origin). Jeder Weg ins
     Control panel (Wortmarke, Eintrag in der Seitenleiste, runder Haus-Knopf) trägt darum ?von=sticker; maison.js zeigt damit «Back to Sticker editor». */
  const mitVon = w => { if (!w) return w; try { const u = new URL(w, location.href); u.searchParams.set('von', 'sticker'); return u.origin === location.origin ? u.pathname + u.search + u.hash : u.href; } catch (e) { return w; } };
  const ZENTRALE = mitVon((H.wege && H.wege.zentrale) || '/tide-werkbank/werkzeuge/_werkzeuge/maison/');
  const NAME = k => (H.namen && H.namen[k]) || k;
  /* Taste, Schlüssel im Kleid, kurzer Name (Vorlage runde2/bau.py TOOLS), Symbol */
  const TOOLS = [['1', 'website', 'Website', 'web'], ['2', 'karten', 'Menus', 'menu'], ['3', 'gaeste', 'Guests', 'chat'], ['4', 'marke', 'Brand book', 'buch'],
    ['5', 'markeneditor', 'Brand editor', 'palette'], ['6', 'sticker', 'Stickers', 'sticker'], ['7', 'druck', 'Print & feed', 'druck'], ['8', 'besuche', 'Visitors', 'besuch']];
  /* gemeinsam-F48 (09.12.2026): Namen der Einträge aus der einen Quelle im Kleid (WO_HAUS.leistennamen) */
  /* TIDE 13.12.2026: Namen der Einträge wie in der Seitenleiste der TIDE-Zentrale (AUFTRAG-TIDE.md, Tabelle «Werkzeugnamen»); das Kleid (WO_HAUS.leistennamen) hat noch die Kurznamen der Vorlage */
  const TIDE_NAMEN = { website: 'Ihre Website', karten: 'Karten & Preise', gaeste: 'Anfragen-Postfach', marke: 'Logo & Farben', markeneditor: 'Ihr Markenbuch', sticker: 'Ihre Sticker', druck: 'Druck & Instagram', besuche: 'Besucherbuch' };
  TOOLS.forEach(r => { r[2] = TIDE_NAMEN[r[1]] || ((window.WO_HAUS && WO_HAUS.leistennamen) || {})[{ website: 'bureau', karten: 'carte', gaeste: 'reception', marke: 'livre', markeneditor: 'markenbuch-editor', editor: 'markenbuch-editor', sticker: 'sticker', druck: 'imprimerie', besuche: 'registre' }[r[1]]] || r[2]; });
  const FOTO = { msArten: 'b09', msGalerie: 'b08', msDruck: 'b29', msElemente: 'b31', msFarben: 'b27', msDetail: 'b19', msNeu: 'b36' };
  let R = { telefon: '', tel_link: '', zeiten: '' };

  /* ---------- Stand des Entwurfs aus der Leiste unten (editor.js leiste()) ---------- */
  function stand() {
    const el = $('#leisteText'), t = (el || {}).textContent || '', st = el && el.dataset.stand;   // KINILAW 11.12.2026: Stand aus data-stand (der Text ist übersetzt)
    return { entwurf: st != null ? st === 'entwurf' : /^Draft:/.test(t), ungesichert: st != null ? st === 'ungesichert' : /not saved/.test(t), text: t };
  }

  /* ---------- Seitenleiste ----------
     Aufbau und Klassen wie bei Edit website (bureau: aside.wo-rand.dx-rail.dx-lack6, Regeln in leiste.css, Robert 27.11.2026).
     Untertitel der Werkzeuge wie dort (bureau oberflaeche/kleid/catgun.js › WO_HAUS.dash.werkzeuge); «Website» zeigt wie im Control panel
     den Tag der letzten Veröffentlichung (api/website), der eigene Eintrag den Stand des Entwurfs. Fussblock: nur Wege, die es im Sticker editor gibt. */
  const UNTER = { karten: 'Food and drinks with prices', gaeste: 'Guest questions and the chat', marke: 'Logo, colours, fonts, photos',
    markeneditor: 'Keeping the brand book up to date', sticker: 'Stickers with the logo', druck: 'Signs, coasters, posts', besuche: 'Visits to the website' };
  const GUIDES = SK_HAUS.guides;   // sticker-F79: Hausangaben aus ablage.js (SK_HAUS)
  let webTag = '';
  const UZ_ORDNER = { website: 'bureau', karten: 'carte', gaeste: 'reception', marke: 'livre', markeneditor: 'markenbuch-editor', sticker: 'sticker', druck: 'imprimerie', besuche: 'registre' };
  const UZ = key => ((window.WO_HAUS && WO_HAUS.unterzeilen) || {})[UZ_ORDNER[key]] || (key === 'website' ? 'Texts, photos, opening hours' : UNTER[key]);
  const eigenUnter = s => s.entwurf ? 'A draft is waiting' : s.ungesichert ? 'Changes not saved' : UNTER.sticker;
  /* Robert 05.12.2026 (über den Oberchat, Vorlage Menus look/leiste.js o.unter, r-unter / r-ur): «Kannst du bitte dafür sorgen, dass bei allem was aufklappt?»
     Unter «Stickers» stehen die Bereiche der Übersicht, genau die Reiter der Reiterleiste (#msNav), mit denselben Namen und in derselben Reihenfolge.
     Ein Klick wechselt den Bereich wie der Reiter; Reiterleiste und Seitenleiste zeigen immer denselben gewählten Bereich (unterAktiv). Im Editor der Bereich, aus dem der Sticker kam. */
  function unterHtml() {
    const l = $$('#msNav button[data-ansicht]').map(b => { const s = b.querySelector('span'); return [b.dataset.ansicht, (s ? s.textContent : b.textContent).trim()]; });
    if (!l.length) return '';
    return `<ul class="r-unter" aria-label="${esc(NAME('sticker'))}">${l.map(([a, n]) => `<li><button type="button" class="r-ur" data-nl-unter="${esc(a)}"><span>${esc(n)}</span></button></li>`).join('')}</ul>`;
  }
  function unterAktiv() {
    const st = $('#start'), offen = st && !st.hidden, an = offen && $('#msNav button.an[data-ansicht]');
    /* Im Editor bleibt der Unterpunkt der Liste markiert, aus der der Sticker kam; direkt geöffnet (aus einem anderen Werkzeug) gehört er zu «All stickers» (06.12.2026) */
    const l = !offen && window.SKStart && SKStart.liste ? SKStart.liste() : null, a = offen ? (an ? an.dataset.ansicht : '') : (l ? l.unter : 'galerie');
    $$('.dx-rail .r-ur').forEach(b => { const ja = b.dataset.nlUnter === a; kl(b, 'an', ja); mm(b, 'aria-current', ja ? 'true' : null); });
  }
  /* KINILAW 11.12.2026: zwei Standorte, je Öffnungszeit und Telefon eine Zeile wie im Kontrollpanel (rahmen.json: Listen); ein Wert wie bei The Cat & Gun geht weiter */
  /* KINILAW 11.12.2026: Hinweise der eingeklappten Leiste stehen per CSS attr(data-nl-tip) da; die Übersetzung des Hauses (HAUS_T) läuft darum hier mit */
  const TT = t => { try { return window.HAUS_T ? window.HAUS_T(t) : t; } catch (e) { return t; } };
  const liste = x => Array.isArray(x) ? x : x ? [x] : [];
  function hausHtml() {
    const tel = liste(R.telefone).length ? R.telefone : liste(R.telefon).map(t => ({ t, link: R.tel_link }));
    /* TIDE 13.12.2026: Ort und Anreise wie in der Seitenleiste der Zentrale (rahmen.json «fakten»); Zeiten und Telefon sind bei TIDE nicht belegt */
    return [...liste(R.fakten).map(f => `<span>${ic(I[f.sym] ? f.sym : 'haus', 'dx-ico')}${esc(f.t)}</span>`), ...liste(R.zeiten).map(z => `<span>${ic('uhr', 'dx-ico')}${Array.isArray(R.zeiten) ? esc(z) : 'Open daily ' + esc(z)}</span>`),
      ...tel.map(t => `<a href="${esc(t.link || 'tel:' + String(t.t).replace(/[^+0-9]/g, ''))}">${ic('tel', 'dx-ico')}${esc(t.t)}</a>`)].join('');
  }
  /* Öffnungszeit und Telefon kommen aus rahmen.json, nachdem die Leiste schon steht */
  function hausNachtragen() { const h = hausHtml(); if (!h) return; $$('.dx-rail .dx-rfuss').forEach(f => { const v = f.previousElementSibling; if (!v || !v.classList.contains('dx-rhaus')) f.insertAdjacentHTML('beforebegin', `<div class="dx-rhaus">${h}</div>`); }); }
  function railHtml() {
    const s = stand();
    const nav = TOOLS.map(([k, key, kurz, sym]) => {
      const jetzt = key === 'sticker';
      const sub = UZ(key);   /* sticker-F30 (Robert 09.12.2026): feste Unterzeile aus WO_HAUS.unterzeilen, auch für den eigenen Eintrag */   /* sticker-F30 (Robert 08.12.2026): Unterzeile «Website» in allen Werkzeugen gleich */
      return `<a class="${jetzt ? 'dx-jetzt' : ''}" href="${jetzt ? '?ansicht=start' : esc(H.wege[key] || '#')}" data-nl-tool="${key}" data-nl-tip="${esc(TT(kurz))}"${jetzt ? ' aria-current="page"' : ''}>${jetzt ? '<mark class="nl-mark" aria-hidden="true"></mark>' : ''}<kbd>${k}</kbd>${ic(sym, 'dx-ico')}<span><b>${esc(kurz)}</b><i data-nl-sub="${key}">${esc(sub)}</i></span></a>${jetzt ? unterHtml() : ''}`;
    }).join('');
    const haus = hausHtml();
    return `<div class="dx-s6rahmen"><div class="dx-marke"><a href="${esc(ZENTRALE)}" title="${esc(NAME('zentrale'))}"><img src="look/wortmarke-weiss.svg" alt="${esc(SK_HAUS.name)} · ${esc(NAME('zentrale'))}"></a><span class="dx-mono">${esc(SK_HAUS.ort)}</span><button type="button" class="nl-klapp" aria-label="Collapse the sidebar" aria-expanded="true" data-nl-tip="Collapse"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></button></div>
      <div class="dx-mono dx-rk">Tools <span>keys 1–8</span></div><nav aria-label="Tools of the house">${nav}</nav>
      ${haus ? `<div class="dx-rhaus">${haus}</div>` : ''}
      <div class="dx-rfuss">
        <a href="${esc(ZENTRALE)}" class="nl-zentrale" data-nl-tip="${esc(TT(NAME('zentrale')))}">${ic('haus', 'dx-ico')}<span><b>${esc(NAME('zentrale'))}</b><i>All tools of the house</i></span></a>
        <a href="?rundgang" class="nl-guide" data-nl-tip="${esc(TT('Short tour'))}">${ic('auge', 'dx-ico')}<span><b>Short tour</b><i>What is where in this tool</i></span></a>
        <a href="${GUIDES}" target="_blank" rel="noopener" data-nl-tip="${esc(TT('Guides'))}">${ic('guide', 'dx-ico')}<span><b>Guides</b><i>${esc(SK_HAUS.guidesZahl)}</i></span></a>
      </div></div>`;
  }
  async function webStand() {
    for (const u of ['api/website', '/tide-werkbank/werkzeuge/_werkzeuge/bureau/api/ueberblick']) {
      try {
        const r = await fetch(u, { cache: 'no-cache' }); if (!r.ok) continue;
        const j = await r.json(), z = j.zuletzt && (j.zuletzt.zeit || j.zuletzt);
        const datum = z && SK.hamburgDatum(z, { day: 'numeric', month: 'short', year: 'numeric' });
        if (datum) { webTag = 'Veröffentlicht am ' + datum; return; }
        /* 05.12.2026: hat der eigene Server geantwortet (lokal), ist das der Stand; die zweite Adresse gibt es lokal nicht (404, Prüfpunkt 7) */
        if (u === 'api/website') return;
      } catch (e) { }
    }
  }
  function railAuffrischen() {
    const s = stand();
  }
  function railEreignisse(w) {
    w.addEventListener('click', e => {
      if (e.target.closest('.nl-klapp')) { e.preventDefault(); klappen(); return; }
      const u = e.target.closest('.r-ur[data-nl-unter]'); if (u) { e.preventDefault(); if (window.SKStart) (SKStart.zeigeWeich || SKStart.zeige)(u.dataset.nlUnter); return; }
      const a = e.target.closest('a.dx-jetzt'); if (a) { e.preventDefault(); if (window.SKStart) SKStart.zeige('start'); return; }
      if (e.target.closest('.nl-guide')) { e.preventDefault(); if (window.SKRundgang) SKRundgang.start(); }   // einziger Weg in den Rundgang (Robert 06.12.2026)
    });
  }
  function rails() {
    /* Übersicht: in die Seitenleiste der Vorlage (ms-leiste), die alte Seitennavigation wandert als Reiter in die Kopfkarte */
    const ms = $('.start.ms .ms-leiste');
    if (ms && !ms.querySelector('.dx-s6rahmen')) { ms.classList.add('nl-rail', 'dx-rail', 'dx-lack6'); ms.insertAdjacentHTML('afterbegin', railHtml()); railEreignisse(ms); }
    /* Editor: eigene Seitenleiste links */
    if (!$('.nl-rail--ed')) { const a = document.createElement('aside'); a.className = 'nl-rail nl-rail--ed dx-rail dx-lack6'; a.innerHTML = railHtml(); document.body.appendChild(a); railEreignisse(a); }
    klappLinks();
    unterAktiv();
    const nav = $('#msNav'), st = $('#start');
    if (nav && !nav.dataset.nlUnterBeob) { nav.dataset.nlUnterBeob = '1'; new MutationObserver(unterAktiv).observe(nav, { subtree: true, attributes: true, attributeFilter: ['class'] }); }
    if (st && !st.dataset.nlUnterBeob) { st.dataset.nlUnterBeob = '1';  /* Merker heisst nicht data-nl-unter: sonst galt jeder Klick in der Übersicht als Klick auf einen Bereich der Liste und wurde verschluckt (Robert 05.12.2026, Safari: «dann komme ich nicht mehr raus») */ new MutationObserver(unterAktiv).observe(st, { attributes: true, attributeFilter: ['hidden'] }); }
  }

  /* ---------- Seitenleiste einklappen (Robert 03.12.2026: «ich will, dass man diese Seitenleiste links auch einklappen kann.») ----------
     Gleich in allen neun Werkzeugen (Vorgabe des Oberchats): runder Knopf ‹ / › an der rechten Kante auf Höhe der Wortmarke, eingeklappt 88 px
     mit den Symbolen, Name als Hinweis beim Darüberfahren, Taste [, Zustand in localStorage und als ?leiste=zu an die Leisten-Links. Unter 1200 px bleibt alles. */
  const KLAPP_K = 'cg-leiste';   // gemeinsam-F49: derselbe Name in allen neun Werkzeugen
  let zu = false;
  zu = SK_SPEICHER.lies(KLAPP_K) === 'zu';
  try {
    const u = new URL(location.href);
    if (u.searchParams.get('leiste') === 'zu') {
      zu = true; SK_SPEICHER.schreib(KLAPP_K, 'zu');
      u.searchParams['delete']('leiste'); history.replaceState(history.state, '', u.pathname + u.search + u.hash);
    }
  } catch (e) { }
  /* sticker-F83 (Runde 2): «cg-leiste» über ts-sicher (SK_SPEICHER → TS_SICHER.speicher('cg-leiste'), gleicher Schlüssel für Menus) */
  if (SK_SPEICHER.lies('cg-leiste') !== (zu ? 'zu' : 'auf') && SK_SPEICHER.lies(KLAPP_K)) SK_SPEICHER.schreib('cg-leiste', zu ? 'zu' : 'auf');
  document.documentElement.classList.toggle('leiste-zu', zu);
  const mitLeiste = h => { if (!zu || !h || h === '#') return h; try { const u = new URL(h, location.href); u.searchParams.set('leiste', 'zu'); return u.href; } catch (e) { return h; } };
  function klappLinks() {
    $$('.nl-rail a[data-nl-tool]:not(.dx-jetzt)').forEach(a => { const h = mitLeiste(H.wege[a.dataset.nlTool] || '#'); if (a.getAttribute('href') !== h) a.setAttribute('href', h); });
    $$('.nl-rail .nl-zentrale, .nl-rail .dx-marke a').forEach(a => { const h = mitLeiste(ZENTRALE); if (a.getAttribute('href') !== h) a.setAttribute('href', h); });
    /* Knopf wie in der internen Zentrale (Robert 05.12.2026): Linienpfeil ← aufgeklappt, → eingeklappt, Namensschild «Collapse» / «Open» */
    $$('.nl-klapp').forEach(b => { mm(b, 'aria-expanded', zu ? 'false' : 'true'); mm(b, 'aria-label', zu ? 'Open the sidebar' : 'Collapse the sidebar'); mm(b, 'data-nl-tip', TT(zu ? 'Open' : 'Collapse'));
      mm(b.querySelector('path'), 'd', zu ? 'M5 12h14M13 6l6 6-6 6' : 'M19 12H5M11 6l-6 6 6 6'); });
  }
  function klappen() {
    if (innerWidth < 1200) return;
    zu = !zu;
    const r = document.documentElement;
    r.classList.add('leiste-gleitet'); clearTimeout(klappen.t); klappen.t = setTimeout(() => r.classList.remove('leiste-gleitet'), 300);
    r.classList.toggle('leiste-zu', zu);
    SK_SPEICHER.schreib(KLAPP_K, zu ? 'zu' : 'auf');
    SK_SPEICHER.schreib('cg-leiste', zu ? 'zu' : 'auf');   // sticker-F19, F83: Menus liest den Zustand unter «cg-leiste»
    klappLinks();
    setTimeout(() => dispatchEvent(new Event('resize')), 260);
  }
  document.addEventListener('keydown', e => {
    if (e.key !== '[' || e.metaKey || e.ctrlKey || e.altKey) return;
    const a = document.activeElement; if (a && (/INPUT|TEXTAREA|SELECT/.test(a.tagName) || a.isContentEditable)) return;
    const d = $('#dialog'); if (d && !d.hidden) return;
    if (innerWidth < 1200) return;
    e.preventDefault(); klappen();
  });

  /* ---------- Seitenleiste steht fest (Oberchat 06.12.2026, LEISTE-FEST.md) ----------
     Das Mitfahren (27.11.2026) ist weg: Ein Klick, der den Inhalt nach oben setzte, zog die Leiste mit, und der geklickte Eintrag war nicht mehr zu sehen.
     Die Leiste steht fest im Fenster und scrollt für sich (neu.css); kein Skript setzt hier mehr top, scrollTop oder fängt das Mausrad ab. */

  /* ---------- Grund: Foto des Hauses, weich und dunkel (Vorlage t-glas, b16) ---------- */
  function grund() {
    if (!$('body > .nl-grund')) document.body.insertAdjacentHTML('afterbegin', '<div class="nl-grund" aria-hidden="true"></div>');
    document.documentElement.classList.add('sk-grund-fest');   // Grund der Seite liegt ab jetzt auf der festen Ebene (neu.css, Hintergrund ohne Kante 07.12.2026)
    const st = $('#start'); if (st && !st.querySelector(':scope > .nl-grund')) st.insertAdjacentHTML('afterbegin', '<div class="nl-grund" aria-hidden="true"></div>');
  }

  /* ---------- Kopfkarte der Übersicht (Vorlage A: «Stickers») ---------- */
  function heldStart() {
    const ms = $('#msStart'); if (!ms || ms.querySelector('.nl-held')) return;
    const g = ms.querySelector('.ms-gruss'); if (g) g.classList.add('nl-weg');
    const d = document.createElement('div'); d.className = 'nl-held nl-p';
    d.innerHTML = `<div class="nl-hfoto" aria-hidden="true"><img src="look/held-sticker.webp" alt="" decoding="sync" fetchpriority="high"></div>
      <div class="nl-hi"><div class="nl-mono">${ic('sticker', 'nl-mi')}${esc(TT(NAME('sticker')))} · ${esc(SK_HAUS.name)}</div><h1>Stickers</h1>
      <p>Change the stickers of the house, design new ones and get the print files. It works without AI.</p>
      <div class="nl-hst"><span class="nl-stp" data-nl-stand hidden><i class="nl-pt"></i><span>A draft is waiting</span></span>
        <button type="button" class="nl-wk gold" data-nl-zum-sticker hidden>${ic('stift')}<span>Open draft</span></button>
        <button type="button" class="nl-wk" data-akt="neu">${ic('plus')}<span>New sticker</span></button>
        <button type="button" class="nl-wk" data-nl-klick="#btnVeroeff">${ic('senden')}<span>Publish</span></button></div></div>
      <div class="nl-tabs-platz"></div>`;
    ms.insertBefore(d, ms.firstChild);
    /* Tafel «A sticker draft is waiting» entfällt (Robert 05.12.2026: «Ich glaube, das brauchen wir nicht.») */
    /* Abschnitte am Ende der Übersicht (Vorlage A: Druckprüfung und Druckdateien, ein neuer Sticker) */
    const z = document.createElement('div'); z.className = 'nl-start-ende';
    const li = (sym, b, i, extra) => `<li${extra || ''}><span class="nl-dsym">${ic(sym)}</span><div><b>${b}</b><i>${i}</i></div></li>`;
    z.innerHTML = `<div class="nl-stitel"><span class="nl-snr">${ic('druck')}</span><div><h2>Print check and print files</h2><span class="nl-mono">For the printer</span></div></div>
      <div class="nl-r2"><div class="nl-wdt nl-p"><div class="nl-mono">${ic('pruef', 'nl-mi')}Print check</div><h4>Before printing, the tool checks the sticker</h4>
        <ul class="nl-dl">${li('pruef', 'Margin', 'What to fix before printing')}${li('foto', 'Resolution', 'What to fix before printing')}${li('schrift', 'Missing text', 'Characters the font does not have, such as emoji')}</ul></div>
      <div class="nl-wdt nl-p"><div class="nl-mono">${ic('pdf', 'nl-mi')}Print files</div><h4>Ready to download after «Publish»</h4>
        <ul class="nl-dl nl-dl--wahl">${li('pdf', 'PDF for the printer', '3 mm bleed, a cut line, fonts embedded', ' data-ansicht="druck" role="button" tabindex="0"')}${li('foto', 'Picture', 'To look at or to send', ' data-nl-ausgabe="png" role="button" tabindex="0"')}${li('lagen', 'Working file', 'A copy of the sticker as a file', ' data-nl-ausgabe="json" role="button" tabindex="0"')}</ul></div></div>
      <div class="nl-stitel"><span class="nl-snr">${ic('plus')}</span><div><h2>A new sticker</h2><span class="nl-mono">From a shape or a sticker of the house</span></div></div>
      <div class="nl-sneu nl-p"><div><div class="nl-mono">${ic('plus', 'nl-mi')}New sticker</div><h4>Start from a shape</h4><div class="nl-formen" id="nlFormen"></div></div>
        <div><div class="nl-mono">${ic('stern', 'nl-mi')}Brand elements</div><h4>Or add an element</h4><div class="nl-formen" id="nlElemente"></div></div>
        <p class="nl-hin">Or copy a sticker of the house and change it. «Already used» shows when a motif is already on a sticker.</p></div>`;
    ms.appendChild(z);
    formenZeichnen();
  }
  function formenZeichnen() {
    const f = $('#nlFormen'), el = $('#nlElemente'); if (!f || !window.SK) return;
    const KL = { kreis: 'f-rund', oval: 'f-oval', eckig: 'f-quad', streifen: 'f-streifen', blase: 'f-blase' };
    f.innerHTML = Object.entries(SK.FORMEN).map(([k, F]) => `<button type="button" class="nl-fo" data-form="${esc(k)}"><i class="nl-form ${KL[k] || 'f-quad'}"></i><span>${esc(F.name)}</span></button>`).join('');
    /* Elemente wie in «Brand elements» (start.js zeichneElemente): Bild aus dem Fundus, Klick setzt es ein */
    if (el.dataset.nl || !window.Fundus) return;
    let l = []; try { l = Fundus.elemente({}).filter(e => (e.art === 'zeichen' && e.id !== 'app-logo')).slice(0, 3); } catch (e) { return; }
    if (!l.length) return; el.dataset.nl = '1';
    Promise.all(l.map(e => Fundus.element(e.id).catch(() => ''))).then(svgs => {
      el.innerHTML = l.map((e, i) => `<button type="button" class="nl-fo" data-element="${esc(e.id)}"><span class="nl-fo-bild">${svgs[i] ? `<img alt="" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgs[i])}">` : ''}</span><span>${esc(e.name)}</span></button>`).join('');
    });
  }

  /* ---------- Kopfkarten der übrigen Ansichten (dieselbe Bauart, kleiner) ---------- */
  function heldAnsichten() {
    $$('#start .ms-titel').forEach(t => {
      if (t.dataset.nl) return; t.dataset.nl = '1';
      const v = t.closest('[id^="ms"]'), fn = FOTO[v && v.id] || 'b24';
      t.classList.add('nl-held', 'nl-held--klein', 'nl-p');
      const h1 = t.querySelector('h1'), sz = t.querySelector('.ms-leise');
      const hi = document.createElement('div'); hi.className = 'nl-hi';
      hi.innerHTML = `<div class="nl-mono">${ic('sticker', 'nl-mi')}${esc(TT(NAME('sticker')))} · ${esc(SK_HAUS.name)}</div>`;
      if (h1) hi.appendChild(h1); if (sz) { hi.appendChild(sz); }
      t.textContent = '';
      t.insertAdjacentHTML('afterbegin', `<div class="nl-hfoto" aria-hidden="true"><img src="/tide-werkbank/werkzeuge/assets/bild/${fn}-800.webp" alt="" decoding="sync"></div>`);
      t.appendChild(hi); t.insertAdjacentHTML('beforeend', '<div class="nl-tabs-platz"></div>');
    });
    const neu = $('#msNeu');
    if (neu && !neu.dataset.nl) {
      neu.dataset.nl = '1';
      const h1 = neu.querySelector(':scope>h1'), sz = neu.querySelector(':scope>.start__satz');
      const t = document.createElement('div'); t.className = 'ms-titel nl-held nl-held--klein nl-p'; t.dataset.nl = '1';
      t.innerHTML = `<div class="nl-hfoto" aria-hidden="true"><img src="/tide-werkbank/werkzeuge/assets/bild/${FOTO.msNeu}-800.webp" alt="" decoding="sync"></div><div class="nl-hi"><div class="nl-mono">${ic('sticker', 'nl-mi')}${esc(TT(NAME('sticker')))} · ${esc(SK_HAUS.name)}</div></div><div class="nl-tabs-platz"></div>`;
      if (h1) t.querySelector('.nl-hi').appendChild(h1); if (sz) t.querySelector('.nl-hi').appendChild(sz);
      neu.insertBefore(t, neu.firstChild);
    }
  }
  /* Reiter (die Seitennavigation des Werkzeugs) in die Kopfkarte der sichtbaren Ansicht */
  function reiterSetzen() {
    const nav = $('#msNav'); if (!nav) return;
    kl(nav, 'nl-tabs', true);
    const v = $$('#startWahl > [id^="ms"]').find(x => !x.hidden && !x.hasAttribute('data-sk-bereit')), p = v && v.querySelector('.nl-tabs-platz');   // die vorbereitete (noch unsichtbare) Ansicht bekommt die Reiter erst beim Tausch
    if (p && nav.parentNode !== p) p.appendChild(nav);
    fotokante();
  }
  /* Reiterleiste über dem Foto deckend (Robert 05.12.2026): die deckende Schicht (neu.css, #msNav::before) bekommt die Ellipse des Fotos
     (.nl-hfoto: radial-gradient 130 % × 120 % an der rechten Kante, Mitte der Höhe), umgerechnet auf die Lage der Leiste. Ragt die Leiste nicht ins Foto, keine Schicht. */
  function fotokante() {
    /* Paare: Leiste, Foto der Karte, Farbe der Ebene (gemessen: Leiste links der Fotokante über dem dunklen Grund) */
    const nav = $('#msNav'), held = nav && nav.closest('.nl-held'), werk = $('.kopf__werk'), kopf = werk && werk.closest('.kopf');
    [[nav, held && held.querySelector(':scope > .nl-hfoto'), KANTE_F.nav], [werk, kopf && kopf.querySelector('.nl-hfoto'), KANTE_F.werk]].forEach(([l, f, farbe]) => {
      if (!f) return;
      let k = f.querySelector(':scope > .nl-kante'); if (!k) { k = document.createElement('i'); k.className = 'nl-kante'; k.setAttribute('aria-hidden', 'true'); f.appendChild(k); }
      const sicht = l && l.offsetParent !== null && f.offsetParent !== null;
      const n = sicht ? l.getBoundingClientRect() : null, b = f.getBoundingClientRect();
      const drin = n && b.width && n.width && b.left < n.right && b.right > n.left && b.top < n.bottom && b.bottom > n.top;
      /* Reiterleiste der Übersicht ohne Kasten (Robert 05.12.2026: «Aber bitte nicht mit diesem schwarzen Kasten-Hintergrund» und «… dass dieser Button nicht so nah
         an dem Bild ist»): statt deckender Fläche endet das Foto 20 px (Handy 14 px) über der Oberkante der Leiste; darunter nur der Grund (Prüfpunkt 45). */
      if (l === nav) {
        kl(k, 'an', false);
        /* Robert 05.12.2026 (zweiter Anlauf): «… wo meist abgeschnitten ist, sieht richtig scheiße aus». Das Foto wird nicht abgeschnitten, sondern endet als Ganzes
           20 px über der Leiste, mit runder Kante bis unten (mulde.css .nl-foto-ab). Am Handy steht das Foto über dem Text, dort bleibt alles. */
        if (f.style.clipPath) f.style.clipPath = '';
        const hr = held && held.getBoundingClientRect();
        if (innerWidth > 820 && n && n.width && hr) { kl(f, 'nl-foto-ab', true); const u = Math.max(0, hr.bottom - (n.top - 20)).toFixed(1) + 'px'; if (f.style.bottom !== u) f.style.bottom = u; }
        else { kl(f, 'nl-foto-ab', false); if (f.style.bottom) f.style.bottom = ''; }
        return;
      }
      kl(k, 'an', drin); if (!drin) return;
      k.style.left = (n.left - b.left).toFixed(1) + 'px'; k.style.top = (n.top - b.top).toFixed(1) + 'px';
      k.style.width = n.width.toFixed(1) + 'px'; k.style.height = n.height.toFixed(1) + 'px';
      k.style.borderRadius = getComputedStyle(l).borderRadius; k.style.setProperty('--nl-kante-f', farbe);
    });
  }
  const KANTE_F = { nav: '#29271b', werk: '#595549' };   // gemessen 05.12.2026 bei 1440: Leiste links der Fotokante (21,19,15) bzw. (74,66,55)
  let kanteUhr = 0; const kanteBald = () => { if (kanteUhr) return; kanteUhr = requestAnimationFrame(() => { kanteUhr = 0; fotokante(); }); };
  addEventListener('resize', kanteBald);
  /* sticker-F68 (Prüfung 07.12.2026): kein Scroll-Fänger mehr. Leiste und Foto liegen in derselben Karte und scrollen zusammen, ihre Lage zueinander ändert sich beim
     Scrollen nicht; gemessen wird bei Grösse (resize, ResizeObserver) und beim Wechsel der Ansicht. */
  if (window.ResizeObserver) {
    const ro = new ResizeObserver(kanteBald), beob = () => { ['#msNav', '.kopf__werk', '.kopf .nl-hfoto', '#start .nl-held'].forEach(q => $$(q).forEach(x => { if (!x.dataset.nlKante) { x.dataset.nlKante = '1'; ro.observe(x); } })); };
    addEventListener('load', () => { beob(); fotokante(); }); setTimeout(() => { beob(); fotokante(); }, 0);
    new MutationObserver(() => { beob(); kanteBald(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });   // Seitenleiste ein- und ausklappen
  }

  /* ---------- Zwischentitel der Übersicht (Vorlage .stitel) ---------- */
  function zwischentitel() {
    const SYM = { Areas: 'raster', 'Favourites and last changed': 'stern', 'Start from a sticker of the house': 'sticker',
      Bereiche: 'raster', 'Favoriten und zuletzt geändert': 'stern', 'Mit einem Sticker des Hauses starten': 'sticker' };   // KINILAW: Überschriften sind schon übersetzt
    $$('#start .ms-zeile').forEach(z => {
      if (z.dataset.nl) return; const h = z.querySelector('h2'); if (!h) return; z.dataset.nl = '1';
      z.classList.add('nl-stitel');
      h.insertAdjacentHTML('beforebegin', `<span class="nl-snr">${ic(SYM[h.textContent.trim()] || 'sticker')}</span>`);
    });
  }

  /* ---------- Übersicht: Stand in Kopfkarte und Tafel ---------- */
  /* gemeinsam-F04 Teil 2: Texte und Seite des Editors messen das Layout; solange die Übersicht steht oder kein Sticker offen ist, laufen sie erst in einer ruhigen Pause */
  const ruhe = {}, inRuhe = (k, f) => { if (ruhe[k]) return; ruhe[k] = 1; (window.requestIdleCallback ? g => requestIdleCallback(g, { timeout: 2000 }) : g => setTimeout(g, 1500))(() => { ruhe[k] = 0; f(); }); };
  const uebersicht = () => { const s0 = $('#start'); return (!!s0 && !s0.hidden) || !(window.SKEditor && SKEditor.ED && SKEditor.ED.doc); };
  const editorTexteBald = () => { if (uebersicht()) inRuhe('texte', editorTexte); else editorTexte(); };
  function standZeigen() {
    const s = stand(), offen = !!(window.SKEditor && SKEditor.doc() && (!window.SKStart || !SKStart.gewaehlt || SKStart.gewaehlt()));
    $$('[data-nl-stand]').forEach(x => { x.hidden = !s.entwurf; });
    $$('.nl-sent').forEach(x => { x.hidden = !s.entwurf; });
    $$('[data-nl-zum-sticker]').forEach(x => { x.hidden = !offen; x.querySelector('span').textContent = s.entwurf || s.ungesichert ? 'Open draft' : 'Back to the sticker'; });
    railAuffrischen();
    editorTexteBald();
  }

  /* ---------- Editor: Kopfkarte, Reiter Quick · Design · More tools, Tafel um die Fläche ---------- */
  const SATZ = {
    quick: 'The tab «Quick» changes words and colours, without opening the parts one by one.',
    design: 'Click a part of the sticker to change it. Every part can take its own colour.',
    mehr: '«More tools» opens arc text, shapes and lines, position in millimetres, lining up, a grid and the layers.'
  };
  function editor() {
    const k = $('.kopf'); if (!k || k.dataset.nl) return; k.dataset.nl = '1';
    k.classList.add('nl-p');
    k.insertAdjacentHTML('afterbegin', `<div class="nl-hfoto" aria-hidden="true"><img src="look/held-sticker.webp" alt="" decoding="sync"></div>`);
    const mitte = $('.kopf__mitte');
    mitte.insertAdjacentHTML('afterbegin', `<div class="nl-mono nl-ed-kicker">${ic('sticker', 'nl-mi')}<span>${esc(NAME('sticker'))}</span><span>·</span><span data-nl-name></span></div>`);
    mitte.insertAdjacentHTML('beforeend', `<p class="nl-ed-satz" data-nl-satz></p>`);
    /* Reiter */
    const r = document.createElement('nav'); r.className = 'nl-reiter3 nl-p'; r.setAttribute('aria-label', 'Ways to change the sticker');
    r.innerHTML = `<button type="button" data-nl-seite="quick">${ic('stift')}<span>Quick</span></button><button type="button" data-nl-seite="design">${ic('palette')}<span>Gestaltung</span></button><button type="button" data-nl-seite="mehr" aria-pressed="false">${ic('werkzeug')}<span data-nl-mehr>More tools</span></button>`;
    k.after(r);
    r.addEventListener('click', e => {
      const b = e.target.closest('[data-nl-seite]'); if (!b) return;
      const w = b.dataset.nlSeite;
      if (w === 'mehr') { $('#btnModus').click(); return; }
      seite(w, true);
    });
    /* Kopf der Fläche (Vorlage B: «Super Juices · Oval», «Drag · resize · turn») */
    const m = $('.mitte');
    m.insertAdjacentHTML('afterbegin', `<div class="nl-kk"><span class="nl-mono">${ic('sticker', 'nl-mi')}<span data-nl-name></span><span data-nl-form></span></span><span class="nl-mono nl-kk-r">Drag · resize · turn</span></div>`);
    /* Leiste unten: Haken und Tasten (Vorlage .wleist) */
    const l = $('#leiste');
    if (l && !l.querySelector('.nl-tasten')) {
      l.insertAdjacentHTML('afterbegin', `<svg class="nl-ck" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4 10-10"/></svg>`);
      $('#leisteText').insertAdjacentHTML('afterend', '<span class="nl-mono nl-tasten">⌘Z · ⇧⌘Z · ⌘D</span>');
    }
    /* Seite folgt der Auswahl: Teil gewählt → Design, Platte zu → Quick */
    const st = $('.studio');
    /* gemeinsam-F04 Teil 2: steht die Übersicht (Editor verborgen), laufen Seite und Texte des Editors erst in einer ruhigen Pause; im Editor sofort wie bisher */
    const seiteFolgt = () => seite(st.classList.contains('rechts-zu') ? 'quick' : 'design');
    new MutationObserver(() => { if (zwingt) return; if (uebersicht()) inRuhe('seite', seiteFolgt); else seiteFolgt(); }).observe(st, { attributes: true, attributeFilter: ['class'] });
    const gewaehlt = () => !!(window.SKEditor && SKEditor.ED && SKEditor.ED.sel);
    $('#wirt').addEventListener('pointerup', () => setTimeout(() => { if (gewaehlt() || !st.classList.contains('rechts-zu')) seite('design'); }, 30));
    /* «More tools»: die Platte rechts bleibt offen, also zeigt erst die Auswahl (neues oder angeklicktes Teil) den Reiter Design */
    let letzte = null;
    new MutationObserver(() => { const s = window.SKEditor && SKEditor.ED && SKEditor.ED.sel; if (s && s !== letzte) seite('design'); letzte = s; }).observe($('#rechts'), { childList: true });
    new MutationObserver(editorTexteBald).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    const fi = $('#formatInfo'); if (fi) new MutationObserver(editorTexteBald).observe(fi, { childList: true, subtree: true, characterData: true });
    $('#docName').addEventListener('input', editorTexte);
    /* Abnahme 28.11.2026: «Sign», «Photo», «Change photo» und «Brand elements» öffnen einen Reiter der linken Platte (Elements, Photos). Ist gerade
       die Seite Design zu sehen (Teil gewählt oder «More tools»), war die linke Platte ausgeblendet: die Meldung sagte «Tap one of your photos»,
       zu sehen war keins. Diese Knöpfe zeigen jetzt die linke Platte; die Auswahl bleibt, ein Klick auf ein Foto ersetzt also das gewählte. */
    document.addEventListener('click', e => {
      if (!e.target.closest || !e.target.closest('#werkzeug [data-neu="zeichen"],#werkzeug [data-neu="bild"],#rechts [data-tu="fotoTausch"],#rechtsUnter [data-tu="fotoTausch"],.kopf [data-tab-auf]')) return;
      setTimeout(() => { seite('quick'); if (innerWidth <= 1100) { const z = $('.links'); if (z) z.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }, 0);
    });
    seite(st.classList.contains('rechts-zu') ? 'quick' : 'design');
  }
  let zwingt = 0;
  /* Reiterwechsel weich (Robert 05.12.2026 über den Oberchat: «zwischen den Tabs hin und her zu wechseln, das muss noch viel flüssiger … Und dann auch diese
     verschiedenen Höhen, die dann sich da einstellen, das ist auch mega nervig»). Quick und Design zeigen rechts je eine eigene Platte (.links, #rechts), vorher
     hart umgeschaltet, die Karte sprang auf die neue Höhe. Jetzt im Takt des Goldes (640 ms): die alte Platte blendet in 200 ms aus, die neue in 440 ms ein,
     ihre Höhe gleitet dabei von der alten zur neuen. Am Handy (Platten untereinander) und mit «Bewegung reduzieren» wie bisher sofort. */
  let weichUhr = 0, weichAus = null, weichAn = null;
  const platte = w => w === 'design' ? $('#rechts') : $('.links');
  function weich(st, w) {
    const alt = st.dataset.nlSeite;
    if (weichUhr) { clearTimeout(weichUhr); weichUhr = 0; }
    if (weichAus) { weichAus.cancel(); weichAus = null; }
    if (alt === w) return;
    const ruhig = !alt || (document.getElementById('start') && !document.getElementById('start').hidden) || (window.matchMedia && matchMedia('(max-width: 1100px)').matches) ||   /* gemeinsam-F04 Teil 2: Übersicht offen = Editor nicht zu sehen, kein Messen beim Start */
      (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || !Element.prototype.animate;
    if (ruhig) { if (weichAn) weichAn.cancel(); st.dataset.nlSeite = w; return; }
    const sicht = e => !!e && e.getClientRects().length > 0, a = platte(alt), h0 = sicht(a) ? a.offsetHeight : 0;
    if (weichAn) { weichAn.cancel(); weichAn = null; }
    weichAus = a ? a.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(6px)' }], { duration: 200, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' }) : null;
    weichUhr = setTimeout(() => {
      weichUhr = 0; if (weichAus) { weichAus.cancel(); weichAus = null; }
      st.dataset.nlSeite = w; editorTexte();
      const n = platte(w); if (!sicht(n)) return;
      const h1 = n.offsetHeight, start = h0 || h1;
      /* sticker-F71 (Runde 3): Höhe gleitet über window.SKKante (scaleY auf dem Grund im ::before, editor.js), der Inhalt nur über opacity und transform */
      if (window.SKKante) SKKante(n, start, h1);
      weichAn = n.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 440, easing: 'cubic-bezier(.22,.7,.2,1)' });
      weichAn.finished.catch(() => { }).then(() => { weichAn = null; });
    }, 200);
  }
  function seite(w, vonHand) {
    const st = $('.studio'); if (!st) return;
    if (w === 'design' && vonHand && st.classList.contains('rechts-zu')) { zwingt = 1; st.classList.remove('rechts-zu'); setTimeout(() => { zwingt = 0; }, 0); }
    if (w === 'quick' && vonHand) { const a = $('.links .reiter button[data-tab="einfach"]'); if (a && !a.classList.contains('an') && st.dataset.nlSeite === 'quick') a.click(); }
    $$('.nl-reiter3 [data-nl-seite]').forEach(b => { if (b.dataset.nlSeite !== 'mehr') b.classList.toggle('an', b.dataset.nlSeite === w); });
    weich(st, w);
    editorTexte();
    if (vonHand && innerWidth <= 1100) { const z = w === 'design' ? $('#rechts') : $('.links'); if (z) z.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  }
  function editorTexte() {
    const n = ($('#docName') || {}).value || '';
    $$('[data-nl-name]').forEach(x => { x.textContent = n; });
    nameEinpassen();
    const fi = $('#formatInfo'), art = fi ? (fi.querySelector('.sk-fi-art') || {}).textContent || fi.textContent.split('·')[0] : '';
    const a2 = String(art || '').replace(/·/g, ' ').trim();
    $$('[data-nl-form]').forEach(x => { x.textContent = a2 ? '· ' + a2 : ''; });
    const erw = document.body.classList.contains('sk-erweitert'), st = $('.studio');
    /* sticker-F08 (sticker-011): «More tools» / «Simple» schaltet nur den Umfang um und ist kein eigener Reiter; das Gold bleibt allein auf der gezeigten Seite */
    const mb = $('.nl-reiter3 [data-nl-seite="mehr"]'); if (mb) { mb.classList.remove('an'); mb.setAttribute('aria-pressed', erw); const t = $('#btnModus span'); mb.querySelector('[data-nl-mehr]').textContent = t ? t.textContent : 'More tools'; }
    const s = $('[data-nl-satz]'); if (s && st) s.textContent = erw && st.dataset.nlSeite !== 'quick' ? SATZ.mehr : SATZ[st.dataset.nlSeite || 'quick'];
  }

  /* Name des Stickers als Titel: so gross wie möglich, ganz lesbar (das Feld kann nicht umbrechen) */
  /* sticker-F61 / F36 (Prüfung 07.12.2026): vorher nach jeder Änderung am Sticker eine Schleife in 2-px-Schritten (bis 28 erzwungene Layouts).
     Jetzt nur, wenn sich Name, Breite oder Stufe geändert haben, und dann als Halbierungssuche (höchstens 6 Messungen). */
  let einpassMerk = '';
  function nameEinpassen() {
    const i = $('#docName'); if (!i || !i.offsetWidth) return;
    const gross = innerWidth <= 820 ? 46 : innerWidth < 1440 ? 84 : 100, klein = innerWidth <= 820 ? 26 : 44;
    const merk = i.value + '|' + i.clientWidth + '|' + gross; if (merk === einpassMerk) return; einpassMerk = merk;
    /* Abnahme 28.11.2026: der Titel ist eine Textfläche. Erst wird die Schrift kleiner, bis der Name in eine Zeile passt; passt er auch in der
       kleinsten Grösse nicht, bricht er um und die Fläche wächst mit (vorher endete er mit «…», bei 1440 px bei 21 von 68 Stickern). */
    const zeilen = () => { i.style.setProperty('height', 'auto', 'important'); return Math.round(i.scrollHeight / (parseFloat(getComputedStyle(i).lineHeight) || f)); };
    const passt = g => { f = g; i.style.setProperty('font-size', g + 'px', 'important'); return !(zeilen() > 1 || i.scrollWidth > i.clientWidth + 1); };
    let f = gross;
    if (!passt(gross)) {
      let lo = klein, hi = gross - 2;   // gerade Grössen wie vorher; lo ist die kleinste, sie gilt auch, wenn nichts passt
      while (lo < hi) { const m = lo + Math.ceil((hi - lo) / 4) * 2; if (passt(m)) lo = m; else hi = m - 2; }
      passt(lo);
    }
    i.style.setProperty('height', 'auto', 'important'); i.style.setProperty('height', i.scrollHeight + 'px', 'important');
  }
  /* Eingabetaste im Titel schliesst die Eingabe ab (kein Zeilenumbruch im Namen) */
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target && e.target.id === 'docName') { e.preventDefault(); e.target.blur(); } });
  document.addEventListener('input', e => { if (e.target && e.target.id === 'docName' && /[\r\n]/.test(e.target.value)) e.target.value = e.target.value.replace(/\s*[\r\n]+\s*/g, ' '); });
  addEventListener('resize', () => nameEinpassen());

  /* ---------- Tasten 1–8 (Vorlage «keys 1–8») ---------- */
  function tasten() {
    document.addEventListener('keydown', e => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || !/^[1-8]$/.test(e.key)) return;
      const a = document.activeElement; if (a && (/INPUT|TEXTAREA|SELECT/.test(a.tagName) || a.isContentEditable)) return;
      if (!$('#dialog').hidden) return;
      const t = TOOLS.find(x => x[0] === e.key); if (!t) return;
      e.preventDefault();
      if (t[1] === 'sticker') { if (window.SKStart) SKStart.zeige('start'); return; }
      if (H.wege[t[1]]) { const z = mitLeiste(H.wege[t[1]]); if (window.SKUebergang) SKUebergang.gehe(z); else location.href = z; }   // Übergang wie beim Klick (Robert 05.12.2026)
    });
  }

  /* ---------- Knöpfe, die vorhandene Knöpfe auslösen ---------- */
  function klicks() {
    document.addEventListener('click', e => {
      const k = e.target.closest('[data-nl-klick]'); if (k) { e.preventDefault(); e.stopPropagation(); const z = $(k.dataset.nlKlick); if (z && !z.disabled) z.click();
        /* Abnahme 28.11.2026: «Publish» in der Kopfkarte blieb stumm, wenn der Knopf unten gesperrt ist (nichts gespeichert oder nichts zu veröffentlichen). Jetzt sagt die Meldung den Grund. */
        else if (z && z.id === 'btnVeroeff' && window.SKEditor) SKEditor.veroeffentlichen();
        return; }
      const z = e.target.closest('[data-nl-zum-sticker]'); if (z) { e.preventDefault(); e.stopPropagation(); if (window.SKStart) SKStart.zu(); return; }
      /* Abnahme 28.11.2026: «Picture» und «Working file» der Übersicht führten zur Liste der PDF, dort gibt es beides nicht.
         Sie öffnen jetzt den offenen Sticker mit dem Menü «Print file», in dem beide Ausgaben stehen. */
      const a = e.target.closest('[data-nl-ausgabe]'); if (a) { e.preventDefault(); e.stopPropagation(); if (window.SKStart && window.SKEditor && SKEditor.doc() && SKStart.gewaehlt()) { SKStart.zu(); scrollTo(0, 0); const m = $('#menueSpeichern'); if (m) m.hidden = false; } else if (window.SKStart) { SKStart.zeigeWeich('galerie'); SKEditor.melde('Choose a sticker first: open it, then «Print file», or use «Download» on its card.'); } return; }   // ohne offenen Sticker: zur Auswahl statt zu einem beliebigen Sticker
    }, true);
    document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('li[data-ansicht],li[data-nl-ausgabe]')) { e.preventDefault(); e.target.click(); } });
  }

  function alles() { grund(); rails(); heldStart(); heldAnsichten(); zwischentitel(); reiterSetzen(); heldGleichBald(); }
  /* sticker-F14 (Prüfung 07.12.2026, sticker-029): unter 1200 px war die Kopfkarte je Bereich verschieden hoch (am Handy stand die Reiterreihe bei 607, 513, 453 px),
     beim Wechsel sprang sie. Ab 1200 px gilt die feste Höhe aus neu.css. Darunter wird die höchste Kopfkarte aller Bereiche gemessen (einmal je Breite, verborgene
     Bereiche kurz unsichtbar ausgelegt) und als Mindesthöhe für alle gesetzt; die Reiter stehen unten in der Karte, also überall auf derselben Höhe. */
  let heldMerk = '', heldUhr = 0;
  function heldGleichBald() { clearTimeout(heldUhr); heldUhr = setTimeout(heldGleich, 60); }
  function heldGleich() {
    const st = $('#start'); if (!st || st.hidden) return;
    const hs = $$('#start .nl-held'); if (!hs.length) return;
    if (innerWidth >= 1200) { if (st.style.getPropertyValue('--sk-held-k')) st.style.removeProperty('--sk-held-k'); heldMerk = ''; return; }
    /* sticker-F14 (Nachprüfung 08.12.2026): versteckt gemessen war der Kopf von «Colours & fonts» bei 1024 px 28 px kürzer als sichtbar; die sichtbare Ansicht
       zählt darum mit, sobald sie gezeigt wird (der Kopf wächst dann für alle, nie zurück) */
    { const v = hs.find(h => h.offsetParent !== null && !h.closest('[hidden]')); const pk = innerWidth; heldGleich.hoch = heldGleich.hoch || {};
      if (v && heldGleich.hoch[pk]) { v.style.setProperty('min-height', '0px', 'important'); const n = v.offsetHeight; v.style.removeProperty('min-height'); if (n > heldGleich.hoch[pk]) { heldGleich.hoch[pk] = n; st.style.setProperty('--sk-held-k', n + 'px'); } } }
    const merk = innerWidth + '|' + hs.map(h => ((h.querySelector(':scope > .nl-hi') || {}).textContent || '').length).join(','); if (merk === heldMerk) return; heldMerk = merk;   // auch wenn ein Bereich seinen Text später setzt
    /* sticker-F14 (zweite Nachprüfung 08.12.2026): die Reiter stehen nur in der sichtbaren Ansicht; in den versteckten war ihr Platz leer (ohne Rand) und der
       Kopf von «Colours & fonts» wurde bei 1024 px 28 px zu kurz gemessen, die Reiterreihe sprang beim ersten Öffnen. Jetzt bekommt jeder leere Platz beim
       Messen die Höhe der Reiter, so steht das Mass von Anfang an. */
    const nav = $('#msNav'), tabsH = nav && nav.offsetParent !== null ? nav.offsetHeight : 0;
    let max = 0;
    hs.forEach(h => {
      const v = h.closest('#startWahl > [id^="ms"]'), weg = !!v && v.hidden, alt = v ? v.getAttribute('style') : null;
      if (weg) { v.hidden = false; v.style.cssText += ';position:absolute;visibility:hidden;left:0;right:0;top:0'; }
      h.style.setProperty('min-height', '0px', 'important');
      const p = h.querySelector(':scope > .nl-tabs-platz'), leer = !!p && !p.children.length && tabsH > 0;
      if (leer) { p.style.setProperty('display', 'block', 'important'); p.style.height = tabsH + 'px'; }
      max = Math.max(max, h.offsetHeight);
      if (leer) { p.style.removeProperty('display'); p.style.removeProperty('height'); }
      h.style.removeProperty('min-height');
      if (weg) { v.hidden = true; if (alt == null) v.removeAttribute('style'); else v.setAttribute('style', alt); }
    });
    /* sticker-F09 (Nachprüfung 08.12.2026): der Kopf der Übersicht wird nach dem Öffnen eines Stickers kürzer (anderer Text); ohne Merker schrumpften alle Köpfe
       beim Zurück aus dem Editor um rund 50 px und die Liste stand am Handy an anderer Stelle. Bei derselben Breite wird der Kopf nie kürzer. */
    const pk = innerWidth; heldGleich.hoch = heldGleich.hoch || {}; const k = Math.max(Math.ceil(max), heldGleich.hoch[pk] || 0); heldGleich.hoch[pk] = k;
    st.style.setProperty('--sk-held-k', k + 'px');
  }
  addEventListener('resize', () => { heldMerk = ''; heldGleichBald(); });
  async function los() {
    try { const r = await fetch('rahmen.json', { cache: 'no-cache' }); if (r.ok) R = await r.json(); } catch (e) { }
    document.documentElement.classList.add('nl');
    hausNachtragen(); alles(); editor(); tasten(); klicks(); /* webStand(): sticker-F30, die Unterzeile «Website» zeigt keinen Stand mehr */
    let lauf = 0;
    const st = $('#start');
    /* sticker-F63: alles() lief im selben Takt bei jeder Änderung der Übersicht; jetzt einmal je Bild */
    let allesPlan = 0;
    if (st) new MutationObserver(() => { if (lauf || allesPlan) return; allesPlan = requestAnimationFrame(() => { allesPlan = 0; lauf = 1; try { alles(); } finally { lauf = 0; } }); }).observe(st, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
    const lt = $('#leisteText'); if (lt) new MutationObserver(standZeigen).observe(lt, { childList: true, characterData: true, subtree: true });
    if (st) new MutationObserver(standZeigen).observe(st, { attributes: true, attributeFilter: ['hidden'] });
    /* Formen und Elemente, sobald Stand und Fundus da sind */
    let n = 0; const warte = setInterval(() => { n++; if ((window.SKStart && SKStart.bereit) || n > 100) { clearInterval(warte); formenZeichnen(); standZeigen(); } }, 100);
    standZeigen();
  }
  /* Werkzeugwechsel ohne Dunkel (Robert 05.12.2026 über den Oberchat; Vorlage wechsel/ANLEITUNG.md Punkt 4): Hintergrund und Seitenleiste stehen schon im
     ersten Bild, damit der Seitenübergang sie als stehendes Bild übernimmt. Öffnungszeit und Telefon folgen mit rahmen.json (hausNachtragen). */
  try { document.documentElement.classList.add('nl'); grund(); rails(); } catch (e) { }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', los); else los();
})();
