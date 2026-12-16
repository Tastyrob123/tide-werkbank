/* Seitenleiste des Besucherbuchs · TIDE (Vorlage Visitors, Robert 27.11.2026): Aufbau und Masse genau wie bei Edit website (bureau, aside.wo-rand.dx-rail.dx-lack6),
   auf jeder Seite gleich: im Werkzeug (index.html, registre.js ruft LEISTE.setze) und im Guide (anleitung.html, <aside id="rand" data-leiste="anleitung">).
   Ab 1200 px steht sie fest im Fenster und scrollt für sich (leiste.css, 06.12.2026). Tasten 1–8 öffnen die Werkzeuge. Stile: leiste.css. */
(function () {
  'use strict';
  const H = window.WO_HAUS || {}, N = H.namen || {};
  const NAME = N.besuche || 'Visitors', ZENTRALE = N.zentrale || 'Control panel';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tipp = s => esc(window.HAUS_T ? window.HAUS_T(s) : s);
  /* lokal /tide-werkbank/werkzeuge/_werkzeuge/<werkzeug>/ (server.py leitet auf den Prüfserver weiter), online /<werkzeug>/ neben Visitors */
  const MAISON = /\/_werkzeuge\/registre\//.test(location.pathname) ? '../maison/' : '../../maison/';
  const WEG = w => MAISON.replace(/maison\/$/, w + '/');
  /* registre-F40: Angaben des Hauses aus dem Kleid (WO_HAUS: ort, telefon, zeiten, guides), nicht mehr fest hier; haus.json geht vor (hauswerte unten) */
  const GUIDES = MAISON + '#akademie';
  /* TIDE (13.12.2026): Ort und die zwei Angaben der Seitenleiste wie in der TIDE-Zentrale (bau.py «fakten»: Lage und Fähre). Telefon und Empfangszeiten
     sind nicht belegt (OFFEN-TIDE.md): sie stehen erst da, wenn haus.json («haus») sie nennt (hauswerte unten). */
  const HW = { ort: 'Övelgönne, Hamburg', lage: 'Övelgönne, am Elbstrand', faehre: 'Fähre 62 bis Neumühlen/Övelgönne', zeiten: '', telefon: '' };
  /* Symbole wie bei Edit website und im Control panel */
  const IC = {
    web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 3 2.6 15 0 18M12 3c-2.6 3-2.6 15 0 18"/>',
    menu: '<path d="M7 3v8a2 2 0 0 0 2 2v8M5 3v5M9 3v5M17 3c-2 0-3 3-3 7h3v11"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/>',
    buch: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5Z"/><path d="M4 19a2 2 0 0 1 2-2h13"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.8-.9 1.8-1.8 0-1.3-1-1.6-1-2.6 0-.9.7-1.6 1.6-1.6H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3Z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
    sticker: '<path d="M15 3H6a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h6l9-9V9a6 6 0 0 0-6-6Z"/><path d="M12 21v-4a5 5 0 0 1 5-5h4"/>',
    druck: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>',
    besuch: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    uhr: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    tel: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    haus: '<path d="M3 11 12 4l9 7v9H3z"/><path d="M9 20v-6h6v6"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    boot: '<path d="M3 15l2 4h14l2-4zM6 15V9h12v6M9 9V5h6v4"/>',
    auge: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    guide: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3V9Z"/>'
  };
  const dxi = n => `<svg class="dx-ico" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
  /* Die acht Werkzeuge wie in der Seitenleiste des Control panels: Taste, Werkzeug, Name, Satz, Symbol */
  const WERKZEUGE = [['1', 'bureau', 'Website', 'Texts, photos, opening hours', 'web'], ['2', 'carte', 'Menus', 'Food and drinks with prices', 'menu'],
    ['3', 'reception', 'Guests', 'Guest questions and the chat', 'chat'], ['4', 'livre', 'Brand book', 'Logo, colours, fonts, photos', 'buch'],
    ['5', 'markenbuch-editor', 'Brand editor', 'Keeping the brand book up to date', 'palette'], ['6', 'sticker', 'Stickers', 'Stickers with the logo', 'sticker'],
    ['7', 'imprimerie', 'Print & feed', 'Signs, coasters, posts', 'druck'], ['8', 'registre', NAME, 'Visits to the website', 'besuch']];
  /* gemeinsam-F48 (09.12.2026): Namen der Einträge aus der einen Quelle im Kleid (WO_HAUS.leistennamen) */
  WERKZEUGE.forEach(r => { r[2] = ((window.WO_HAUS && WO_HAUS.leistennamen) || {})[r[1]] || r[2]; });
  /* Die Bereiche von Visitors unter dem eigenen Eintrag schon im ersten Bild (dieselben wie BEREICHE in registre.js), gewählt nach der Adresse */
  /* registre-F41 (09.12.2026): die Bereiche von Visitors an einer Stelle. registre.js nimmt dieselbe Liste für Reiter und Titel (LEISTE.BEREICHE);
     [Schlüssel, Name, Zusatz], ohne Schlüssel = Zwischentitel. Ein neuer Bereich wird nur hier eingetragen. */
  const BEREICHE = [
    ['start', 'Overview', ''], ['', 'The guests'], ['besuche', 'Visits', 'heute'], ['herkunft', 'Origin', ''], ['zeit', 'Time', ''],
    ['', 'The website'], ['seiten', 'Pages', ''], ['verlauf', 'Trend', ''], ['buchung', 'On the way', ''], ['', 'Good to know'], ['zaehlung', 'How we count', '']];
  const UNTER = BEREICHE.filter(x => x[0]).map(([k, t]) => [k, t]);
  function unter() { const h = (location.hash || '').replace('#', '').split(/[/?]/)[0], k = UNTER.some(u => u[0] === h) ? h : 'start'; return UNTER.map(([u, text]) => ({ k: u, text, an: u === k })); }
  /* hier: 'registre' im Werkzeug (Visitors-Eintrag führt zur Übersicht, Untertitel = Stand von heute), 'anleitung' im Guide */
  /* unter: die Bereiche von Visitors unter dem eigenen Eintrag, wie in Menus (Robert 05.12.2026: «dass bei allem was aufklappt»), [{ k, text, an }] */
  function html(hier, stand, unter, alt) {
    const imWerkzeug = hier === 'registre';
    /* alt: wird nicht mehr übergeben (06.12.2026): die Ankunft aus einem anderen Werkzeug zeigt die gemeinsame Schicht am Tor (/tide-werkbank/werkzeuge/_schicht/wechsel.js) */
    const ul = imWerkzeug && unter && unter.length ? `<ul class="dx-unter" aria-label="${esc(NAME)}"${alt ? ' data-dx-zu' : ''}>${unter.map(u => `<li><a class="dx-ur${u.an ? ' an' : ''}" href="#${esc(u.k)}" data-gehe="${esc(u.k)}"${u.an ? ' aria-current="true"' : ''}><span>${esc(u.text)}</span></a></li>`).join('')}</ul>` : '';
    const altUl = alt && alt.unter && alt.unter.length ? `<ul class="dx-unter dx-unter--alt" aria-hidden="true">${alt.unter.map((t, n) => `<li><a class="dx-ur${n === alt.an ? ' an' : ''}" tabindex="-1"><span>${esc(t)}</span></a></li>`).join('')}</ul>` : '';
    const goldAuf = w => alt ? w === alt.von : w === 'registre';
    const nav = WERKZEUGE.map(([t, w, name, satz, i]) => (w === 'registre'
      ? `<a class="dx-jetzt${goldAuf(w) ? ' nl-an' : ''}" href="${imWerkzeug ? '#start' : './'}"${imWerkzeug ? ' data-gehe="start"' : ''} aria-current="page" data-dx-taste="${t}" data-tipp="${tipp(name)}"><kbd>${t}</kbd>${dxi(i)}<span><b>${esc(name)}</b><i>${esc(((window.WO_HAUS && WO_HAUS.unterzeilen) || {}).registre || satz)}</i></span></a>${ul}`
      : `<a${goldAuf(w) ? ' class="nl-an"' : ''} href="${esc(WEG(w))}" data-dx-weg data-dx-taste="${t}" data-dx-w="${w}" data-tipp="${tipp(name)}"><kbd>${t}</kbd>${dxi(i)}<span><b>${esc(name)}</b><i>${esc(((window.WO_HAUS && WO_HAUS.unterzeilen) || {})[w] || satz)}</i></span></a>`) + (alt && w === alt.von ? altUl : '')).join('');
    return `<div class="dx-s6rahmen"><div class="dx-marke"><div class="dx-mreihe"><i aria-hidden="true"></i><a href="${esc(MAISON)}" data-dx-weg title="${esc(ZENTRALE)}"><img src="look/wortmarke-weiss.svg" alt="${esc(H.name || 'TIDE')} · ${esc(ZENTRALE)}"></a><button class="dx-klapp" type="button" data-dx-klapp aria-controls="rand"></button></div><span class="dx-mono" data-hw="ort">${esc(HW.ort)}</span></div>
    <div class="dx-mono dx-rk">Tools <span>keys 1–8</span></div><nav aria-label="Tools of the house">${nav}</nav>
    <div class="dx-rhaus" data-sprache-nicht><span data-hw="lage">${dxi('pin')}${esc(HW.lage)}</span><span data-hw="faehre">${dxi('boot')}${esc(HW.faehre)}</span>${HW.zeiten ? `<span data-hw="zeiten">${dxi('uhr')}${esc(HW.zeiten)}</span>` : ''}${HW.telefon ? `<span data-hw="telefon">${dxi('tel')}${esc(HW.telefon)}</span>` : ''}</div>
    <div class="dx-rfuss">
      <a href="${esc(MAISON)}" data-dx-weg data-tipp="${tipp(ZENTRALE)}">${dxi('haus')}<span><b>${esc(ZENTRALE)}</b><i>All tools of the house</i></span></a>
      <a href="anleitung.html" data-tipp="${tipp('Guide')}"${imWerkzeug ? ' target="_blank" rel="noopener"' : ' aria-current="page"'}>${dxi('buch')}<span><b>Guide</b><i>How ${esc(NAME)} works</i></span></a>
      <a href="./?rundgang" data-dx-rundgang data-tipp="${tipp('Short tour')}">${dxi('auge')}<span><b>Short tour</b><i>What is where in this tool</i></span></a>
      <a href="${GUIDES}" target="_blank" rel="noopener" data-tipp="${tipp('Guides')}">${dxi('guide')}<span><b>Guides</b><i>In the control panel</i></span></a>
    </div></div>`;
  }
  /* mitfahren() ist weg (Oberchat 06.12.2026, LEISTE-FEST.md): ab 1200 px steht die Leiste fest im Fenster und scrollt für sich (leiste.css);
     kein Skript setzt mehr top an der Leiste, kein wheel-Handler, ein Klick in der Leiste bewegt sie nie */
  /* ---------- einklappen (Robert 03.12.2026: «ich will, dass man diese Seitenleiste links auch einklappen kann.») ----------
     Gleich in allen neun Werkzeugen: runder Knopf ‹ / › an der rechten Kante auf Höhe der Wortmarke, Taste [, eingeklappt 88 px nur mit Symbolen,
     Name als Hinweis beim Darüberfahren, Übergang 250 ms, ab 1200 px (darunter wie bisher). Der Zustand bleibt beim Neuladen (localStorage)
     und geht über die Leisten-Links ins nächste Werkzeug mit (?leiste=zu). html.leiste-zu: Breite, html.leiste-schmal: nur Symbole (leiste.css). */
  const SPEICHER = 'cg-leiste'   // gemeinsam-F49: derselbe Name in allen neun Werkzeugen
  , R = document.documentElement;
  let zu = false;
  try { zu = localStorage.getItem(SPEICHER) === 'zu'; } catch (e) {}
  try {
    const Q = new URLSearchParams(location.search);
    if (Q.get('leiste') === 'zu') {
      zu = true; try { localStorage.setItem(SPEICHER, 'zu'); } catch (e) {}
      Q.delete('leiste'); const q = Q.toString();
      history.replaceState(history.state, '', location.pathname + (q ? '?' + q : '') + location.hash);   /* gilt einmal, danach zählt der Speicher */
    }
  } catch (e) {}
  R.classList.toggle('leiste-zu', zu); R.classList.toggle('leiste-schmal', zu);
  requestAnimationFrame(() => requestAnimationFrame(() => R.classList.add('leiste-weich')));   /* beim Laden ohne Übergang */
  function wege() {
    document.querySelectorAll('#rand [data-dx-weg]').forEach(a => {
      if (!a.dataset.dxHref) a.dataset.dxHref = a.getAttribute('href');
      a.setAttribute('href', a.dataset.dxHref + (zu ? '?leiste=zu' : ''));
    });
    document.querySelectorAll('#rand [data-tipp]').forEach(a => zu ? a.setAttribute('aria-label', a.dataset.tipp) : a.removeAttribute('aria-label'));
    document.querySelectorAll('#rand [data-dx-klapp]').forEach(b => {
      /* Knopf wie in der internen Zentrale (Robert 05.12.2026): Linienpfeil 14 px, aufgeklappt ←, eingeklappt →, Namensschild Collapse / Open */
      b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${zu ? 'M5 12h14M13 6l6 6-6 6' : 'M19 12H5M11 6l-6 6 6 6'}"/></svg>`;
      b.dataset.tipp = zu ? 'Seitenleiste öffnen' : 'Seitenleiste einklappen';
      b.setAttribute('aria-expanded', String(!zu));
      b.setAttribute('aria-label', zu ? 'Open the sidebar' : 'Collapse the sidebar');
    });
  }
  let uhr = 0;
  function klappe(neu) {
    zu = neu === undefined ? !zu : !!neu;
    try { localStorage.setItem(SPEICHER, zu ? 'zu' : 'auf'); } catch (e) {}
    clearTimeout(uhr);
    R.classList.toggle('leiste-zu', zu);
    if (zu) R.classList.add('leiste-schmal');   /* zu: Texte sofort weg, die Leiste wird schmal */
    uhr = setTimeout(() => {   /* auf: Texte erst, wenn die Leiste breit ist (sonst brechen sie im Übergang um) */
      if (!zu) R.classList.remove('leiste-schmal');
      dispatchEvent(new Event('resize'));   /* Karten rechts rechnen mit der neuen Breite */
    }, 260);
    wege();
  }
  /* Gold der Seitenleiste (Robert 05.12.2026: «Die Animation an der Seitenleiste ist immer noch richtig scheiße … Der soll genauso wie die anderen auch
     weitergehen»): dieselbe Goldmasse wie die Reiter (goldtropfen.js, senkrecht), ein Körper je Liste: Werkzeuge (nav) und Bereiche darunter (ul.dx-unter).
     Die Leiste wird nur einmal gezeichnet; beim Bereichswechsel wandert die Klasse .an, goldtropfen.js sieht es und lässt die Masse fliessen. */
  const GOLD = { senkrecht: true }, NAVSEL = ':scope > a.nl-an', URSEL = ':scope > li > a.dx-ur.an';
  function gold(rail) {
    if (!window.goldTropfen || !rail) return;
    const nav = rail.querySelector('nav'); if (nav) goldTropfen(nav, NAVSEL, 'dx-leiste', GOLD);
    rail.querySelectorAll('ul.dx-unter').forEach((u, n) => goldTropfen(u, URSEL, 'dx-unter-' + n, GOLD));
  }
  function fuelle(a, h) { if (!a) return; a.innerHTML = h; }
  function setze(rail, hier, stand, unter) {
    if (!rail) return;
    rail.dataset.dxGezeichnet = '1';
    fuelle(rail, html(hier, stand, unter));
    gold(rail);
    rail.querySelectorAll('[data-dx-rundgang]').forEach(a => a.onclick = e => { if (window.rundgang) { e.preventDefault(); window.rundgang(); } });
    rail.querySelectorAll('[data-dx-klapp]').forEach(b => b.onclick = () => klappe());
    wege();
  }
  /* Bereichswechsel: nur Stand und gewählten Bereich nachführen, die Leiste bleibt stehen (der feine Rand wechselt weich, nichts springt) */
  function auffrisch(rail, stand, ansicht) {
    if (!rail) return;
    /* sticker-F30 (Robert 09.12.2026): Unterzeile bleibt fest; der Stand (auch «Test data») steht im Band und in der Leiste unten */
    rail.querySelectorAll('.dx-ur').forEach(a => { const an = a.dataset.gehe === ansicht; a.classList.toggle('an', an); if (an) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }
  /* Tasten 1–8 wie im Control panel: öffnen das Werkzeug der Seitenleiste */
  document.addEventListener('keydown', e => {
    /* Taste [ klappt die Leiste auf und zu (auch mit Alt, auf der Schweizer und deutschen Mac-Tastatur liegt [ auf Alt+5) */
    if (e.key === '[' && !e.metaKey && !e.ctrlKey && innerWidth >= 1200 && document.querySelector('#rand [data-dx-klapp]')
        && !/^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '') && !(e.target && e.target.isContentEditable)
        && !document.querySelector('.rdg-karte, .gross:not([hidden])')) { e.preventDefault(); klappe(); return; }
    if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '') || (e.target && e.target.isContentEditable)) return;
    if (document.querySelector('.rdg-karte, .gross:not([hidden])')) return;   /* nicht während der Short tour und nicht über dem grossen Bild im Guide */
    const a = document.querySelector(`#rand [data-dx-taste="${e.key}"]:not(.dx-jetzt)`); if (a) { e.preventDefault(); wechsle(a.href, a); }
  });
  /* ---------- Werkzeugwechsel (Oberchat 06.12.2026): den Wechsel zu einem anderen Werkzeug übernimmt die gemeinsame Schicht am Tor (/tide-werkbank/werkzeuge/_schicht/wechsel.js):
     Seitenübergang, Gold in der Leiste, Vorladen, ?von=<werkzeug>. Visitors hat dafür keinen eigenen Code mehr (kein Klick- oder pointerdown-Handler auf
     Einträge anderer Werkzeuge, kein Merker catgun-leiste-wechsel, keine eigenen view-transition-Namen). Wechsel innerhalb von Visitors bleibt in registre.js. */
  const VT = !!(window.CSSViewTransitionRule && document.startViewTransition);
  const REIHE = ['bureau', 'carte', 'reception', 'livre', 'markenbuch-editor', 'sticker', 'imprimerie', 'registre', 'maison', 'anleitung'];   /* Lage in der Leiste: acht Werkzeuge, dann der Fuss */
  /* Tasten 1–8 und «Back to …»: ein Klick auf den Eintrag der Leiste, so übernimmt die Schicht den Wechsel wie bei einem Klick mit der Maus */
  function wechsle(url, a) {
    let ziel = a;
    if (!ziel) { try { const u = new URL(url, location.href); ziel = [...document.querySelectorAll('#rand a[href]')].find(x => { const v = new URL(x.href); return v.origin === u.origin && v.pathname === u.pathname; }); } catch (e) {} }
    if (ziel) { ziel.click(); return; }
    location.href = url;
  }
  /* Woher man kam (Zurück-Knopf unten links, Robert 05.12.2026): das vorherige Werkzeug aus der Adresse, von der man kam.
     Online liegen alle Werkzeuge unter einer Adresse (/<werkzeug>/), lokal je auf einem eigenen Port (CLAUDE.md, Ports von KINILAW). */
  /* Rückfall, solange haus.json nicht gelesen ist (registre-F40: Ports kommen aus der Hausdatei, unten) */
  const PORTS = { 9801: 'carte', 9802: 'maison', 9803: 'livre', 9804: 'bureau', 9805: 'sticker', 9806: 'reception', 9808: 'markenbuch-editor', 9809: 'imprimerie', 9810: 'werkbank' };
  /* Woher: ?von=<werkzeug> beim Ankommen (lesen, dann aus der Adresse nehmen), sonst der gemeinsame Speicher derselben Adresse (online) */
  let VON = null;
  try { const Q = new URLSearchParams(location.search), v = Q.get('von');
    if (v) { VON = v; Q.delete('von'); const q = Q.toString(); history.replaceState(history.state, '', location.pathname + (q ? '?' + q : '') + location.hash); }
    else { const s = (window.TS_SICHER ? TS_SICHER.sitzung() : sessionStorage).getItem('catgun-von'); if (s && document.referrer && new URL(document.referrer).origin === location.origin) VON = s; }
  } catch (e) {}
  function herkunft() {
    /* 1. der Fenstername, den das vorige Werkzeug beim Weggehen setzt (catgun-von:<werkzeug>), 2. die Adresse, von der man kam */
    if (VON && VON !== 'registre') { const k = VON, w = WERKZEUGE.find(x => x[1] === k), name = k === 'maison' ? ZENTRALE : w ? w[2] : null; if (name) return { name, url: new URL(WEG(k), location.href).href }; }
    let u; try { u = new URL(document.referrer); } catch (e) { return null; }
    if (!/^https?:$/.test(u.protocol)) return null;
    /* Rest-Prüfung 09.12.2026, registre-F30 und gemeinsam-F31: nur Werkzeuge des Hauses zählen. Eine fremde Adresse mit /maison/ im Pfad (Seite, die mit referrerpolicy
       unsafe-url auf Visitors verlinkt) gab «Back to Control panel» mit Ziel auf der fremden Seite. Erlaubt: dieselbe Adresse oder, am Mac, ein Werkzeug-Port des Hauses. */
    const MAC = /^(127\.0\.0\.1|localhost|\[::1\])$/;
    if (u.origin !== location.origin && !(MAC.test(u.hostname) && MAC.test(location.hostname) && PORTS[u.port])) return null;
    const m = /\/(?:_werkzeuge\/)?(maison|carte|bureau|reception|livre|markenbuch-editor|sticker|imprimerie|werkbank)\//.exec(u.pathname);
    const k = m ? m[1] : (u.origin !== location.origin ? PORTS[u.port] : null);
    if (!k || k === 'registre') return null;
    const w = WERKZEUGE.find(x => x[1] === k), name = k === 'maison' ? ZENTRALE : k === 'werkbank' ? 'Workbench' : w ? w[2] : null;
    return name ? { name, url: u.href } : null;
  }
  /* registre-F40 (09.12.2026): die Hausdatei _werkzeuge/_haus/haus.json geht vor. Ort, Telefon und Öffnungszeit («haus»), Ports der Werkzeuge
     («werkzeuge», «ports_sonst»); was dort fehlt, bleibt aus dem Kleid. Einmal geladen, registre.js liest den Zahlen-Schalter aus derselben Antwort (LEISTE.haus). */
  const haus = fetch('../_haus/haus.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).catch(() => null).then(x => {
    if (!x || typeof x !== 'object') return null;
    const h = x.haus || {};
    ['ort', 'telefon', 'zeiten'].forEach(k => { if (typeof h[k] === 'string' && h[k].trim()) HW[k] = h[k].trim(); });
    const port = (k, p) => { p = +p; if (!p || k === 'registre') return; for (const q in PORTS) if (PORTS[q] === k) delete PORTS[q]; PORTS[p] = k; };
    Object.entries(x.werkzeuge || {}).forEach(([k, w]) => port(k, w && w.port));
    if (x.ports_sonst) port('werkbank', x.ports_sonst.werkbank);
    document.querySelectorAll('[data-hw]').forEach(el => { const v = HW[el.dataset.hw], t = el.lastChild; if (v && t && t.nodeType === 3 && t.data !== v) t.data = v; });
    return x;
  });
  window.LEISTE = { html, setze, fuelle, unter, VT, auffrisch, klappe, NAME, ZENTRALE, MAISON, herkunft, wechsle, gold, REIHE, haus, IC, BEREICHE };
  /* Guide: die Leiste setzt sich selbst */
  const los = () => { const r = document.querySelector('#rand[data-leiste="anleitung"]'); if (r) setze(r, 'anleitung'); };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', los) : los();
})();
