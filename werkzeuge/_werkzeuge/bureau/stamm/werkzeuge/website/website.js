/* website.js · das Werkzeug «website» (Le Bureau · Der Schreibtisch). Ein Bau für jedes Haus: ?haus=<kennung>.
   Aufbau und Ablauf sind aus dem ersten Le Bureau abgeleitet (dort website/studio/studio.js, siehe STAND.md): Übersicht, die Website Bereich für
   Bereich (Stellen links, Seite rechts), Zeiten und Preise, Hinweis, Sprachen, Entwurf mit Vorher/nachher, frühere Fassungen.
   Was ein Haus hat, kommt vom Server aus seiner Beschreibung (/tide-werkbank/werkzeuge/api/x/website/haus/<haus>: haeuser/<haus>.json, dazu Vorwahl, Uhr, fertige Hinweise und
   Preis-Zeichen aus der Hausdatei _werkzeuge/bureau/haus-bureau.json) und aus dem Kleid des Hauses (WO_HAUS: Name, Wortmarke, Leiste); die Kennung aus
   data-haus von welt.js (Vorsilbe der Speicher-Schlüssel). bureau-F47 (09.12.2026): Im Code steht kein Wert eines bestimmten Hauses; Namen von Häusern,
   Personen und Fotos stehen nur in Kommentaren, als Beleg, woher eine Regel kommt.

   Nichts speichert still: Eingaben warten in Z.offen (die Leiste unten zählt sie), “Speichern” legt sie in den Entwurf und antwortet mit
   einer Quittung (vorher, nachher, “Rückgängig”). Auf die Website kommt erst, was veröffentlicht wird.
   Fehler landen zusätzlich im Browser (localStorage “ws-fehler”), dort liest sie die Prüfung (pruefung.html). */
(() => {
'use strict';
const HAUS = (window.Welt && Welt.haus) || '';
const W = 'website';
/* Anrede (29.10.2026): Ein Haus, dessen Kleid WO_HAUS.anrede = 'du' setzt (Culinarium), duzt sein Team. Alle anderen Häuser behalten «Sie», Wort für Wort wie bisher. */
const DU = !!(window.WO_HAUS && window.WO_HAUS.anrede === 'du');
const A = (sie, du) => DU ? du : sie;
/* bureau-F26 (09.12.2026): online (weg.js setzt window.HAUS_UNTERBAU, Modul «bureau» im Worker aktiv) gehen die Wege an das Werkzeug-Modul im Worker
   (/tide-werkbank/werkzeuge/_werkzeuge/bureau/api/…, unterbau/worker/src/wege/bureau.js); am Rechner und in der Demo bleibt alles wie bisher (/tide-werkbank/werkzeuge/api/…).
   Ausnahme «hochladen»: das Foto setzt online weiter die Regel in weg.js im Browser neu (vier Grössen), der Worker kann das nicht. */
const VOR = (window.HAUS_UNTERBAU && (window.HAUS_UNTERBAU.module || []).indexOf('bureau') >= 0) ? '/tide-werkbank/werkzeuge/_werkzeuge/bureau' : '';
const X = weg => (/^hochladen\//.test(weg) ? '' : VOR) + '/tide-werkbank/werkzeuge/api/x/' + W + '/' + weg;
/* Rahmen des Hauses (oberflaeche.js, 17.10.2026): Lädt ein Haus sein Werkzeug-Paket (kleid/<haus>.js + oberflaeche.js), zeichnet das Werkzeug Kopf, Rand,
   Startbild, Leiste und Übersicht mit WO.* wie die anderen Werkzeuge desselben Hauses; ohne Paket bleibt alles wie im Stamm (ws-…). */
const WOM = !!window.WO;
const wnameW = () => (Z && Z.info && Z.info.dash && Z.info.dash.name) || wname(W);   // TIDE: Name des Werkzeugs wie in der Zentrale («Ihre Website»)
const wname = (k, w) => WOM ? ((WO.haus.namen || {})[k] || WO.name(k)) : Welt.name(k, w);   // Namen der Werkzeuge an einer Stelle: kleid/<haus>.js › namen
/* Oberchat 06.12.2026 («Pages und Notice im DOM»): gebaute Ansichten Pages und Notice bleiben versteckt in #ws-mitte liegen (data-ws-park, ohne ids).
   Suchen ohne eigenen Rahmen finden nur die gezeigte Ansicht. */
const PARK = new Map(), PARK_SEL = '[data-ws-park]';
const frei_ = r => !PARK.size || !(r === document || !r.closest(PARK_SEL));
const $ = (s, r = document) => { const e = r.querySelector(s); if (!e || frei_(r) || !e.closest(PARK_SEL)) return e; for (const x of r.querySelectorAll(s)) if (!x.closest(PARK_SEL)) return x; return null; };
const $$ = (s, r = document) => { const a = [...r.querySelectorAll(s)]; return frei_(r) ? a : a.filter(e => !e.closest(PARK_SEL)); };
const PF = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12 12 4M5.5 4H12v6.5"/></svg>';
const HAKEN = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3.5 8.5 3 3 6-7"/></svg>';
const ZU = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3 3 13"/></svg>';
const LUPE = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3.5 3.5"/></svg>';
const WINKEL = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg>';
const TAGNAME = { h1: 'Title', h2: 'Heading', h3: 'Subheading', h4: 'Subheading', p: 'Paragraph', li: 'List item', a: 'Link', button: 'Button', span: 'Text', b: 'Text', small: 'Small print',
  figcaption: 'Caption', dt: 'Term', dd: 'Detail', td: 'Cell', th: 'Column heading', label: 'Field', em: 'Text', strong: 'Text', address: 'Address', blockquote: 'Quote', q: 'Quote', i: 'Text' };

const Z = { info: null, stand: null, ansicht: 'start', seite: '', sprache: 'de', breite: 'rechner', offen: {}, vs: [], fotos: null, wahl: null, lauf: 0, zl: 0,
            auf: new Set(), gr: new Set(), filter: '', zArt: 'alle', spFilter: 'alle', vgl: { seite: '', sprache: 'de', sicht: 'nachher' }, gesp: 0 };

// ---------------------------------------------------------------- kleine Helfer
function el(tag, attrs, ...kinder) {
  const e = document.createElement(tag);
  if (attrs && attrs['data-ws-zeigt']) e.setAttribute('data-sprache-nicht', '');   // KINILAW 11.12.2026: Text der Website (deutsch) geht nicht durch die Sprachschicht
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === false || v == null) continue;
    if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kinder.flat()) if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(String(k)));
  return e;
}
let parkBald = null;   // Robert 06.12.2026 (Bild blitzt): die alte Ansicht wird erst versteckt, wenn die neue zeichnet
const leere = e => { if (e && e.id === 'ws-mitte' && parkBald) { const f = parkBald; parkBald = null; f(); } if (PARK.size && e && e.id === 'ws-mitte') { [...e.childNodes].forEach(n => { if (!(n.nodeType === 1 && n.hasAttribute('data-ws-park'))) n.remove(); }); return e; } e.textContent = ''; return e; };   // geparkte Ansichten bleiben liegen (PARK)
const kn = (text, tun, art = '', attrs = {}) => el('button', Object.assign({ class: 'kn ' + art, type: 'button', onclick: tun }, attrs), el('span', {}, text), el('i', { 'aria-hidden': 'true', html: PF }));
const taste = (text, tun, attrs = {}) => el('button', Object.assign({ class: 'ws-taste', type: 'button', onclick: tun }, attrs), text);
const link = (text, tun, attrs = {}) => el('button', Object.assign({ class: 'ws-link', type: 'button', onclick: tun }, attrs), text);
const mono = text => el('span', { class: 'ws-mono' }, text);
const mz = (n, eins, viele) => n + ' ' + (n === 1 ? eins : viele);
const kurz = (t, n = 90) => { t = String(t || ''); return t.length > n ? t.slice(0, n - 1) + '…' : t; };
const anf = t => '“' + t + '”';
const deT = t => (window.HAUS_T ? window.HAUS_T(t) : t);   // KINILAW 11.12.2026: einzelne Wörter selbst übersetzen, wo der Satz Werte der Website enthält
const schmal = () => window.innerWidth < 1180;
const MONAT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];   // Datum wie auf der Website: 22 Nov 2026, 2:05PM
const DE24 = !!(window.HAUS_SPRACHE && window.HAUS_SPRACHE.sprache === 'de');   // KINILAW 11.12.2026: Uhrzeiten mit 24 Stunden («18:12»), die Sprachschicht übersetzt den Rest
const NICHTS = DE24 ? '(nichts)' : '(nothing)';   // KINILAW: steht neben Text der Website, wird deshalb nicht von der Sprachschicht übersetzt
const DATUM_BEISPIEL = DE24 ? '24.12.2026' : '24 Dec 2026';
const DATUM_WARNUNG = DE24 ? 'Geben Sie das Datum so ein: ' + DATUM_BEISPIEL : 'Write a date like this: ' + DATUM_BEISPIEL;
const FENSTER_DE = { 'Two people|changed this at once.': ['Zwei Personen', 'haben gleichzeitig geändert.'], 'Change|the dish': ['Gericht', 'ändern'],
  'Add|a dish like this': ['Gericht wie dieses', 'hinzufügen'], 'Change|photo.': ['Foto', 'ändern.'], 'Discard the|whole draft?': ['Den ganzen Entwurf', 'verwerfen?'],
  'Put it on|the website.': ['Auf die Website', 'stellen.'], 'Restore|this version?': ['Diese Fassung', 'zurückholen?'],
  /* Fehlerjagd TIDE 13.12.2026: «Abschnitt/Karte wie diesen hinzufügen» zeigte «Neu section» */
  'New|section': ['Neuer', 'Abschnitt'], 'Change the|section': ['Abschnitt', 'ändern'], 'New|card': ['Neue', 'Karte'], 'Change the|card': ['Karte', 'ändern'],
  'New|line': ['Neue', 'Zeile'], 'Change the|line': ['Zeile', 'ändern'], 'New|picture': ['Neues', 'Bild'], 'Change the|picture': ['Bild', 'ändern'] };
const NOTIZ = DE24 ? 'Notiz: ' : 'Note: ';   // KINILAW: die Notiz ist Text des Hauses, der Satz drumherum steht deshalb ohne Übersetzung
function zeit(iso) { const m = /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)/.exec(iso || ''); if (!m) return iso || ''; const h = +m[4]; return DE24 ? `${+m[3]} ${MONAT[+m[2] - 1]} ${m[1]}, ${h}:${m[5]}` : `${+m[3]} ${MONAT[+m[2] - 1]} ${m[1]}, ${h % 12 || 12}:${m[5]}${h < 12 ? 'AM' : 'PM'}`; }
const tag = iso => zeit(iso).split(',')[0];
/* R25: jeder Speicherzugriff über ts-sicher (speicher.js, CG_LS wirft nie); ohne Baustein localStorage nur in try */
const LS_ = window.CG_LS || { getItem: k => { try { return window.localStorage.getItem(k); } catch (e) { return null; } }, setItem: (k, v) => { try { window.localStorage.setItem(k, v); } catch (e) { /* voll oder gesperrt */ } }, removeItem: k => { try { window.localStorage.removeItem(k); } catch (e) { /* gesperrt */ } } };
function wer() { let w = ''; try { w = LS_.getItem('ws-wer') || ''; } catch (e) { /* ohne Merken */ } return w || (fn('team_wer') ? 'Team ' + Z.info.name : ''); }   // Fehlerbuch 10a (20.10.2026): keine «Wer arbeitet hier?»-Abfrage, fester Eintrag im Protokoll
const klarText = e => e.textContent.replace(/\s+/g, ' ').trim();
const bild = adr => Z.info.basis + adr;
const fn = k => !!(Z.info && (Z.info.funktionen || []).includes(k));
/* Eigene Ansichten eines Hauses (28.10.2026, Master 4.2 L19: z. B. Termine, die die Website aus Daten zeichnet). Nur wo der Rahmen eines Hauses window.WS_EIGEN setzt,
   sonst leer und ohne Wirkung. Je Ansicht: {name, gruppe, zeichne(ort, hilfe), offen() Eingaben, speichern() → true/false, wartet() Entwurf, veroeffentlichen(notiz), zeilen() für das Fenster}. */
const EIGEN = window.WS_EIGEN || {};
const eigen = () => Object.keys(EIGEN).map(k => Object.assign({ key: k }, EIGEN[k]));
const eigenZahl = was => eigen().reduce((n, e) => n + (e[was] ? e[was]() : 0), 0);   // Funktionen, die ein Haus in seiner Beschreibung einschaltet (21.10.2026)
const kartenAdresse = ziel => {
  const weg = WOM && WO.haus.wege && WO.haus.wege.karten ? WO.haus.wege.karten : '/tide-werkbank/werkzeuge/werkzeuge/karten/?haus=' + encodeURIComponent(HAUS);
  return ziel ? weg.split('#')[0] + '#' + ziel : weg;
};

function merke(text, stichwort) {
  try {
    const l = JSON.parse(LS_.getItem('ws-fehler') || '[]');
    l.push({ zeit: new Date().toISOString(), text: String(text).slice(0, 400), stichwort: stichwort || '', wo: Z.ansicht, haus: HAUS });
    LS_.setItem('ws-fehler', JSON.stringify(l.slice(-30)));
  } catch (e) { /* voller oder gesperrter Speicher: die Meldung steht trotzdem auf der Seite */ }
}
let unterwegs = 0;   // laufende Anfragen, steht als data-ws-laeuft am <html> (der Prüflauf wartet darauf)
function zaehle(n) { unterwegs += n; document.documentElement.setAttribute('data-ws-laeuft', unterwegs); }
/* Prüfung 23.11.2026: Firefox bricht beim Verlassen der Seite laufende Anfragen ab; die Seite meldete dann «server not answering» als unbehandelten Fehler.
   Beim Weggehen endet eine abgebrochene Anfrage still (es gibt niemanden mehr, dem man es zeigen könnte). */
let gehtWeg = false;
addEventListener('beforeunload', () => { gehtWeg = true; });
addEventListener('pagehide', () => { gehtWeg = true; });
addEventListener('pageshow', () => { gehtWeg = false; });
async function ruf(methode, weg, daten) {
  let r, j = null;
  zaehle(1);
  try {
    const vorab = methode === 'GET' && !daten && window.__vorab && window.__vorab[weg]; if (vorab) delete window.__vorab[weg];   /* Leistung 29.10.2026: nur wenn die Seite des Hauses die Daten schon beim Laden holt (window.__vorab, z. B. Culinarium); sonst wie bisher */
    r = await (vorab || fetch(weg, { method: methode, headers: daten ? { 'Content-Type': 'application/json' } : {}, body: daten ? JSON.stringify(daten) : undefined, cache: 'no-store' }));
    try { j = await r.json(); } catch (e) { /* keine lesbare Antwort */ }
  } catch (e) { if (gehtWeg) return new Promise(() => {}); throw { stichwort: 'keine-verbindung', fehler: 'The tool’s server is not answering.' }; } finally { zaehle(-1); }
  if (r.status === 429) throw Object.assign({ status: 429, stichwort: 'unerwartet', fehler: 'Too many saves in one minute. Wait a minute, then save again. What you typed stays here.' }, j || {});   // Prüfung 23.11.2026: verständlich statt «(429)»
  if (!r.ok || j == null) throw Object.assign({ status: r.status, stichwort: 'unerwartet', fehler: 'Unexpected answer from the server (' + r.status + ').' }, j || {});
  return j;
}

// ---------------------------------------------------------------- Meldung, Quittung, Fenster
function pruefLink(stichwort) { return '/tide-werkbank/werkzeuge/_werkzeuge/bureau/pruefung.html?haus=' + encodeURIComponent(HAUS) + (stichwort ? '#lex-' + stichwort : ''); }
function quit(titel, text, knoepfe = [], attrs = {}) {
  const k = el('div', Object.assign({ class: 'ws-quit', role: 'status' }, attrs),
    el('div', { class: 'ws-quit__t' }, el('b', {}, titel), text ? el('span', {}, text) : null), knoepfe,
    el('button', { class: 'ws-rund', type: 'button', 'aria-label': 'Close', html: ZU, onclick: () => k.remove() }));
  leere($('#ws-quittung')).append(k);
  return k;
}
function melde(text, opt = {}) {
  return quit(text, opt.mehr || '', opt.stichwort ? [el('a', { class: 'ws-taste', href: pruefLink(opt.stichwort) }, 'What to do?')] : [], { 'data-ws-meldung': opt.stichwort || 'hinweis', role: opt.fehler ? 'alert' : 'status' });
}
function fehler(e) {
  const text = (e && e.fehler) || (e && e.message) || String(e);
  merke(text, e && e.stichwort);
  melde(text, { fehler: true, stichwort: (e && e.stichwort) || 'unerwartet' });
}
function quittung(titel, zeilen, vorherDaten) {
  const z = zeilen[0], erwartet = Z.stand.kennung;
  const wert = (t, adr, q) => { const w = aenderungswert({ w: t }, 'w'); return el('span', { 'data-ws-q': q, 'data-sprache-nicht': DE24 && !adr }, adr ? 'Photo' : kurz(w, 170) || (DE24 ? 'nichts' : 'nothing')); };   // Fehlerjagd TIDE: «shown» → «sichtbar»
  const text = el('span', {}, z.was + ' · ' + z.wo + ': “', wert(z.vorher, z.vorher_bild, 'vorher'), '” becomes “', wert(z.nachher, z.nachher_bild, 'nachher'), DE24 ? '»' : '”',   /* Fehlerjagd TIDE: ein Zeichen ohne Buchstaben übersetzt die Sprachschicht nicht («ausgeblendet”») */
    zeilen.length > 1 ? ' and ' + mz(zeilen.length - 1, 'other spot', 'other spots') : '');
  const k = quit(titel, '', [
    taste('View before/after', () => { k.remove(); geh('entwurf', { seite: (z.key || '').split('|')[1] || '' }); }),
    vorherDaten ? taste('Undo', () => rueckgaengig(vorherDaten, k, erwartet)) : null], { 'data-ws-quittung': zeilen.length });
  $('.ws-quit__t', k).append(text);
}
let fensterSchliessen = null;
function fenster(titel, akzent, inhalt, knoepfe, opt = {}) {
  /* KINILAW 11.12.2026: deutsche Wortstellung («Foto ändern.» statt «Ändern Foto.»), Titel steht dann ohne Übersetzung */
  const de = DE24 && FENSTER_DE[titel + '|' + akzent];
  if (de) { titel = de[0]; akzent = de[1]; }
  const ort = $('#ws-fenster');
  fensterSchliessen?.();
  const zurueck = document.activeElement;
  const zu = (entschieden = false) => {
    if (fensterSchliessen !== zu) return;
    fensterSchliessen = null;
    leere(ort);
    document.removeEventListener('keydown', taste_);
    if (zurueck?.isConnected) zurueck.focus({ preventScroll: true });
    if (entschieden !== true) opt.abbruch?.();
  };
  fensterSchliessen = zu;
  const taste_ = ev => { if (ev.key === 'Escape') zu(); };
  const blatt = el('div', { class: 'ws-fenster__blatt', role: 'dialog', tabindex: '-1', 'aria-modal': 'true', 'aria-label': titel + ' ' + akzent, 'data-ws-fenster': opt.name || '1' },
    el('h2', de ? { 'data-sprache-nicht': '' } : {}, titel + ' ', el('span', { class: 't-akzent' }, akzent)), inhalt,
    el('div', { class: 'ws-fenster__kn' }, knoepfe.filter(Boolean).map(k => k.haupt ? kn(k.text, ev => {   // Fehlerjagd TIDE 13.12.2026: ein Doppelklick auf «Publish now» schickte zwei Anfragen (die zweite bekam 409)
      const b = ev.currentTarget; if (b.dataset.wsLaeuft) return; b.dataset.wsLaeuft = '1';
      Promise.resolve().then(() => k.tun(zu)).catch(fehler).finally(() => { delete b.dataset.wsLaeuft; }); }, 'kn--d kn--klein') : link(k.text, () => (k.tun ? k.tun(zu) : zu())))));
  leere($('#ws-quittung'));   /* Prüfung 07.12.2026, bureau-F16: eine Meldung von vorher lag über dem Link «Remove this dish» im neuen Fenster; mit dem Fenster geht sie weg */
  leere(ort).append(el('div', { class: 'ws-fenster' }, el('button', { class: 'ws-fenster__grund', type: 'button', 'aria-label': 'Close', onclick: zu }), blatt));
  document.addEventListener('keydown', taste_);
  blatt.focus({ preventScroll: true });
  return zu;
}

// ---------------------------------------------------------------- Auswahl und Wahl im Stil des Hauses
function auswahl(optionen, wert, beiWahl, name, dunkel) {
  const jetzt = () => optionen.find(o => o.wert === wert) || optionen[0] || { text: '' };
  const kopf_ = el('span', {}, jetzt().text);
  const knopf = el('button', { class: 'ws-auswahl__knopf', type: 'button', 'aria-haspopup': 'listbox', 'aria-expanded': 'false', 'aria-label': name }, kopf_, el('span', { html: WINKEL, 'aria-hidden': 'true' }));
  const liste = el('div', { class: 'ws-auswahl__liste', role: 'listbox', hidden: true, 'aria-label': name });
  const k = el('div', { class: 'ws-auswahl' + (dunkel ? ' ws-auswahl--dunkel' : ''), 'data-ws-auswahl': name }, knopf, liste);
  let zeiger = -1;
  const zeig = i => { zeiger = Math.max(0, Math.min(optionen.length - 1, i)); [...liste.children].forEach((c, n) => c.classList.toggle('ws-zeiger', n === zeiger)); liste.children[zeiger].scrollIntoView({ block: 'nearest' }); };
  const zu = () => { liste.hidden = true; knopf.setAttribute('aria-expanded', 'false'); document.removeEventListener('click', aussen, true); };
  const aussen = ev => { if (!k.contains(ev.target)) zu(); };
  const waehle = i => { const o = optionen[i]; zu(); knopf.focus(); if (o.wert !== wert) { wert = o.wert; kopf_.textContent = o.text; beiWahl(o.wert); } };
  const auf = () => {
    leere(liste);
    optionen.forEach((o, i) => liste.append(el('div', { role: 'option', 'aria-selected': o.wert === wert ? 'true' : 'false', 'data-unter': o.unter ? '1' : null, 'data-wert': o.wert, onclick: () => waehle(i) },
      el('span', {}, o.text), o.zusatz ? mono(o.zusatz) : null)));
    liste.hidden = false; knopf.setAttribute('aria-expanded', 'true');
    zeig(Math.max(0, optionen.findIndex(o => o.wert === wert)));
    document.addEventListener('click', aussen, true);
  };
  knopf.addEventListener('click', () => (liste.hidden ? auf() : zu()));
  k.addEventListener('keydown', ev => {
    if (liste.hidden) { if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { ev.preventDefault(); auf(); } return; }
    if (ev.key === 'Escape') { ev.stopPropagation(); zu(); knopf.focus(); }
    else if (ev.key === 'ArrowDown') { ev.preventDefault(); zeig(zeiger + 1); }
    else if (ev.key === 'ArrowUp') { ev.preventDefault(); zeig(zeiger - 1); }
    else if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); waehle(zeiger); }
  });
  return k;
}
function wahl2(optionen, wert, beiWahl, name, hell) {
  const k = el('div', { class: 'ws-wahl2' + (hell ? ' ws-wahl2--hell' : ''), role: 'group', 'aria-label': name, 'data-ws-wahl': name });
  optionen.forEach(o => k.append(el('button', { type: 'button', 'aria-pressed': o.wert === wert ? 'true' : 'false', 'data-wert': o.wert, onclick: ev => {
    if (ev.currentTarget.getAttribute('aria-pressed') === 'true') return;
    [...k.children].forEach(c => c.setAttribute('aria-pressed', c === ev.currentTarget ? 'true' : 'false'));
    beiWahl(o.wert);
  } }, o.text)));
  return k;
}

// ---------------------------------------------------------------- Kopf, Rand, Leiste
const TITEL = { start: 'Overview', zahlen: 'Times', angaben: 'Phone, address & hours', google: 'Google texts', hinweis: 'Notice for guests', sprachen: 'Languages', entwurf: 'Draft & compare', verlauf: 'Earlier versions' };
const webBereich = key => Z.info.website.find(b => b.key === key);
const bereichVon = seite => Z.info.website.find(b => b.seiten.some(s => s.datei === seite));
function ansichtName(a) {
  if (a.startsWith('b:')) return (webBereich(a.slice(2)) || {}).name || '';
  if (a.startsWith('haus:')) return (Z.info.bereiche.find(b => b.key === a.slice(5)) || {}).name || '';
  if (a.startsWith('e:')) return (EIGEN[a.slice(2)] || {}).name || '';
  return TITEL[a] || '';
}
const offenZahl = () => Object.keys(Z.offen).length + eigenZahl('offen');
const aend = () => (Z.stand && Z.stand.offen ? Z.stand.aenderungen : []);
function zeichenBild(klein) {
  const k = Z.info.kleid;
  if (!k.zeichen || (klein && k.zeichen_art === 'maske')) return null;
  return k.zeichen_art === 'maske' ? el('span', { class: 'ws-zeichen ws-zeichen--maske', style: `--ws-zeichen:url('${k.zeichen}')` }) : el('img', { decoding: 'async', src: k.zeichen, alt: '' });
}
function stilLaden() {
  /* Kleid des Hauses (Farben, Schriften, Anordnung), falls das Haus eins hat. Die Ansicht wird erst gezeichnet, wenn es da ist (höchstens 2,5 s), damit nichts in fremden Farben aufblitzt. */
  document.documentElement.setAttribute('data-haus', HAUS);
  if (WOM) return document.fonts ? document.fonts.ready : Promise.resolve();   // das Paket des Hauses bringt sein Kleid selbst mit
  const neu = (Z.info.kleid.stil || []).filter(h => !document.querySelector(`link[data-ws-stil="${h.split('?')[0]}"]`));
  return Promise.race([Promise.all(neu.map(h => new Promise(fertig => {
    const l = el('link', { rel: 'stylesheet', href: h, 'data-ws-stil': h.split('?')[0] });
    l.addEventListener('load', fertig); l.addEventListener('error', fertig);
    document.head.append(l);
  })).concat(Z.info.kleid.foto ? [new Promise(fertig => { const i = new Image(); i.onload = i.onerror = fertig; i.src = bild(Z.info.kleid.foto); })] : [])),
    new Promise(fertig => setTimeout(fertig, 2500))]).then(() => document.fonts && document.fonts.ready);
}
function kleid() {
  if (WOM) { document.title = wnameW() + ' · ' + Z.info.name; return; }   // Zeichen, Tapete und Kopf kommen aus dem Paket des Hauses
  /* Zeichen und Tapete gehören dem Haus. Die Tapete liegt nur in der Welt des Hauses auf dem Grund: in der anderen Welt passt sie nicht zu den Farben. */
  const k = Z.info.kleid, an = k.tapete && Welt.welt() === Z.info.welt;
  document.body.style.backgroundImage = an ? `url('${k.tapete}')` : '';
  document.body.style.backgroundSize = an ? k.tapete_breite + 'px auto' : '';
  const z = zeichenBild(false);
  leere($('#ws-zeichen')).className = z && Z.info.kleid.zeichen_art !== 'maske' ? 'ws-zeichen' : '';
  if (z) $('#ws-zeichen').append(z);
  $('#ws-haus').textContent = 'Website · ' + Z.info.name;
  document.title = wnameW() + ' · ' + Z.info.name;
}
function kopf() {
  const a = aend().length + eigenZahl('wartet'), z = Z.stand && Z.stand.zuletzt;   // eigene Ansichten (Termine) zählen mit
  if (WOM) {
    const k = $('#ws-kopf');
    k.innerHTML = WO.kopf({ werkzeug: W, unter: 'Website', titel: ansichtName(Z.ansicht) || wnameW(), stand: a ? a + ' in the draft' : z ? 'Published ' + tag(z.zeit) : 'As built',
      pruefung: pruefLink(''), anleitung: Z.info.anleitung || '', website: Z.info.online + (Z.ansicht.startsWith('b:') ? Z.seite : Z.info.seiten[0].datei), marke: 'data-ws-marke', markeHref: '?ansicht=start' });
    const m = k.querySelector('[data-ws-marke]');
    if (m) m.addEventListener('click', ev => { ev.preventDefault(); if (Z.info) geh('start'); });
    k.querySelectorAll('.wo-wz, .wo-kopf__r a').forEach(x => { const n = Object.keys(WO.namen).find(s => x.textContent === WO.name(s) || x.title === WO.name(s)); if (n && wname(n) !== WO.name(n)) { if (x.textContent === WO.name(n)) x.textContent = wname(n); x.title = x.title && wname(n); x.setAttribute('aria-label', x.getAttribute('aria-label') ? wname(n) : ''); } });
    const b = k.querySelector('.wo-marke-w b'); if (b) b.textContent = wnameW();
    if (DX) { const kb = k.querySelector('[data-wo-rand-knopf]'); if (kb) kb.remove(); }   // neuer Look: der Knopf «Tools» steht in der Seitenleiste
    const rk = k.querySelector('[data-wo-rand-knopf]'); if (rk) rk.setAttribute('aria-expanded', document.documentElement.classList.contains('wo-rand-auf') ? 'true' : 'false');   // Kopf neu gezeichnet: Knopf sagt, ob der Rand offen ist
    return;
  }
  $('#ws-ansicht-name').textContent = ansichtName(Z.ansicht) || wnameW();
  $('#ws-lage').textContent = a ? a + ' in the draft' : z ? 'Published ' + tag(z.zeit) : 'As built';
  $('#ws-ansehen').href = Z.info.online + (Z.ansicht.startsWith('b:') ? Z.seite : Z.info.seiten[0].datei);
  $('#ws-zur-pruefung').href = pruefLink('');
}
function rand() {
  if (DX) return dxRand();
  const r = leere($('#ws-rand')), ae = aend();
  if (WOM) {
    const nw = (a, name, zahl, extra) => ({ text: name || ansichtName(a), zahl: zahl || 0, an: Z.ansicht === a, attr: `data-ws-nav="${a}"`, extra: extra ? `<em class="wo-rand__z">${WO.esc(extra)}</em>` : '' });
    const g = [{ eintraege: [nw('start')] }, { titel: 'The website', eintraege: Z.info.website.map(b => nw('b:' + b.key, b.name, ae.filter(x => b.seiten.some(s => s.datei === x.seite)).length)) }];
    const alle = [Z.info.angaben ? nw('angaben') : null, Z.info.google ? nw('google') : null, Z.info.hinweis ? nw('hinweis') : null, Z.info.sprachen.length ? nw('sprachen', '', 0, Z.stand && Z.stand.fehlt ? Z.stand.fehlt + ' missing' : '') : null].filter(Boolean);
    if (alle.length) g.push({ titel: 'All pages', eintraege: alle });
    if (Z.info.bereiche.length) g.push({ titel: 'The house', eintraege: Z.info.bereiche.map(b => nw('haus:' + b.key, b.name)) });
    eigen().forEach(e => { const t = e.gruppe || 'The house', z = (e.offen ? e.offen() : 0) + (e.wartet ? e.wartet() : 0); let gr = g.find(x => x.titel === t); if (!gr) g.push(gr = { titel: t, eintraege: [] }); gr.eintraege.unshift(nw('e:' + e.key, e.name, z)); });
    if (Z.info.karten) g.push({ titel: 'Menus', eintraege: [{ text: wname('karten'), href: kartenAdresse(), attr: 'data-ws-nav="karten"', extra: '<em class="wo-rand__z">own tool</em>' }] });
    g.push({ titel: 'Draft', eintraege: [nw('entwurf', '', ae.length), nw('verlauf')] });
    r.innerHTML = WO.rand(g, { website: Z.info.online + Z.info.seiten[0].datei, pruefung: pruefLink(''), anleitung: Z.info.anleitung || '' });
    r.querySelectorAll('button[data-ws-nav]').forEach(b => b.addEventListener('click', () => geh(b.getAttribute('data-ws-nav'))));
    return;
  }
  const nw = (a, name, zahl, extra) => el('button', { class: 'ws-nw', type: 'button', 'aria-current': Z.ansicht === a ? 'page' : null, 'data-ws-nav': a, onclick: () => geh(a) },
    el('span', {}, name || ansichtName(a)), zahl ? el('i', {}, zahl) : null, extra ? el('em', {}, extra) : null);
  const nav = el('nav', { class: 'ws-nav', 'aria-label': 'Sections' }, nw('start'));
  nav.append(el('p', {}, 'The website'));
  Z.info.website.forEach(b => nav.append(nw('b:' + b.key, b.name, ae.filter(x => b.seiten.some(s => s.datei === x.seite)).length)));
  nav.append(el('p', {}, 'All pages'));
  if (Z.info.angaben) nav.append(nw('angaben'));
  if (Z.info.hinweis) nav.append(nw('hinweis'));
  if (Z.info.sprachen.length) nav.append(nw('sprachen', '', 0, Z.stand && Z.stand.fehlt ? Z.stand.fehlt + ' missing' : ''));
  if (Z.info.bereiche.length || eigen().length) { nav.append(el('p', {}, 'The house')); eigen().forEach(e => nav.append(nw('e:' + e.key, e.name))); Z.info.bereiche.forEach(b => nav.append(nw('haus:' + b.key, b.name))); }
  if (Z.info.karten) nav.append(el('p', {}, 'Menus'), el('a', { class: 'ws-nw', href: kartenAdresse(), 'data-ws-nav': 'karten' }, el('span', {}, wname('karten')), el('em', {}, 'own tool')));
  nav.append(el('p', {}, 'Draft'), nw('entwurf', '', ae.length), nw('verlauf'));
  r.append(el('button', { class: 'ws-rand__auf', id: 'ws-menue-knopf', type: 'button', 'aria-expanded': 'false', onclick: menue }, el('span', {}, 'Sections: ' + (ansichtName(Z.ansicht) || '')), el('span', { html: WINKEL, 'aria-hidden': 'true' })), nav,
    el('div', { class: 'ws-wege' },
      el('a', { href: Z.info.online + Z.info.seiten[0].datei, target: '_blank', rel: 'noopener' }, 'View website', el('span', { html: PF }))));   // gemeinsam-F44: «Checks» nicht in der Seitenleiste (Robert 09.12.2026)
}
function menue() {
  const auf = $('#ws-rand').classList.toggle('ws-offen');
  $('#ws-menue-knopf').setAttribute('aria-expanded', auf ? 'true' : 'false');
}
function leiste() {
  const l = leere($('#ws-leiste')), s = Z.stand;
  if (!s) return;
  entwurfMerken();
  const n = offenZahl(), a = aend().length + eigenZahl('wartet'), z = s.zuletzt, gesp = !n && Z.gesp > Date.now();
  l.setAttribute('data-ws-offen', String(a));
  if (DX) return dxLeiste();
  if (WOM) {
    l.innerHTML = WO.leiste({
      titel: n ? mz(n, 'entry', 'entries') + ' not saved yet' : a ? 'Draft: ' + mz(a, 'change waiting', 'changes waiting') : 'Everything is published',
      satz: n ? 'Save puts them in the draft. Only what you publish appears on the website.' : a ? 'Saved. Not on the website yet.' + (s.fehlt ? ' ' + mz(s.fehlt, 'translation missing', 'translations missing') + '.' : '') :
        z ? 'Last published ' + zeit(z.zeit) + (z.notiz ? ' · ' + z.notiz : '') + '.' : 'The website is as built.',
      entwurf: !!a && !n,
      knoepfe: (fn('leiste_klar') && !(a || n) ? '' : WO.knopf('Before/After', 'auge', 'glas', { id: 'ws-vgl', klein: true, disabled: !(a || n) }))
        + WO.knopf(gesp ? 'Saved' : 'Save', gesp ? 'haken' : 'pfeil', n ? 'wartet' : gesp ? 'fertig' : 'glas', { id: 'ws-speichern', klein: true, attr: `data-ws-lage="${n ? 'offen' : gesp ? 'gespeichert' : 'ruhig'}"` })
        + (fn('leiste_klar') && !(a && !n) ? '' : WO.knopf('Publish', 'hoch', 'gold', { id: 'ws-raus', klein: true, disabled: !(a && !n), titel: n ? 'Save first' : '' }))
    });
    const sp = $('#ws-speichern'); sp.querySelector('span').id = 'ws-speichern-text';
    sp.addEventListener('click', speichern);
    if ($('#ws-vgl')) $('#ws-vgl').addEventListener('click', () => geh(vglZiel()));
    if ($('#ws-raus')) $('#ws-raus').addEventListener('click', veroeffentlichen);
    return;
  }
  l.append(el('div', { class: 'ws-leiste__t' },
    el('b', {}, a && !n ? el('span', { class: 'marke' }, 'Draft') : null,
      el('span', {}, n ? mz(n, 'entry', 'entries') + ' not saved yet' : a ? 'Draft: ' + mz(a, 'change waiting', 'changes waiting') : 'Everything is published')),
    el('span', {}, n ? 'Save puts them in the draft. Only what you publish appears on the website.' :
      a ? ['Saved. Not on the website yet.', s.fehlt ? el('span', { 'data-ws-fehlt': s.fehlt }, ' ' + mz(s.fehlt, 'translation missing', 'translations missing') + '.') : null] :
      z ? 'Last published ' + zeit(z.zeit) + (z.notiz ? ' · ' + z.notiz : '') + '.' : 'The website is as built.')));
  const sp = el('button', { class: 'kn ws-speichern' + (n ? ' ws-zu-tun' : ''), id: 'ws-speichern', type: 'button', 'data-ws-lage': n ? 'offen' : gesp ? 'gespeichert' : 'ruhig', onclick: speichern },
    el('span', { id: 'ws-speichern-text' }, gesp ? 'Saved' : 'Save'), el('i', { 'aria-hidden': 'true', html: gesp ? HAKEN : PF }));
  l.append(sp, kn('Before/After', () => geh(vglZiel()), 'kn--d', { id: 'ws-vgl', disabled: !(a || n) }),
    kn('Publish', veroeffentlichen, 'ws-kn-metall', { id: 'ws-raus', disabled: !(a && !n), title: n ? 'Save first' : null }));
}
function allesNeu() { kopf(); rand(); leiste(); }
function vglZiel() {   // «Vorher, nachher»: der Vergleich des Stamms; warten nur eigene Ansichten, deren Ansicht (dort steht vorher und nachher)
  const e = eigen().find(x => (x.offen && x.offen()) || (x.wartet && x.wartet()));
  return !Object.keys(Z.offen).length && !aend().length && e ? 'e:' + e.key : 'entwurf';
}

// ---------------------------------------------------------------- Vormerken, Speichern, Rückgängig, Konflikt
/* Robert 06.12.2026, 10:49: statt der Frage beim Weggehen bleiben ungespeicherte Eingaben (Z.offen) von selbst liegen: bei jeder Änderung und beim
   Weggehen (pagehide) im Speicher des Browsers, zurück beim nächsten Öffnen. Speicher fehlt, ist voll oder gesperrt: still weiter (Art von ts-sicher, wirft nie).
   «Save» und «Publish» wie bisher; der Stand «… not saved» zählt die zurückgeholten Eingaben mit. */
/* bureau-F21 (Prüfung 07.12.2026): jeder Tab legt seine ungespeicherten Eingaben unter eigenem Schlüssel ab (…:entwurf:<haus>:<tab>). Ein zweiter Tab
   löscht sie nicht mehr und übernimmt sie nur von einem Tab, der zu ist (beim Schliessen als «zu» vermerkt, oder seit 150 s ohne Lebenszeichen,
   etwa nach einem Absturz). Vorher teilten sich alle Tabs einen Schlüssel: Tab B löschte beim ersten Zeichnen die Eingaben von Tab A. */
const SPEICHER_VOR = HAUS + '-bureau';   // bureau-F47: Vorsilbe der Speicher-Schlüssel aus der Kennung des Hauses (bei KINILAW «catgun-bureau», wie bisher)
const TAB_ID = (() => { try { let t = sessionStorage.getItem(SPEICHER_VOR + '-tab'); if (!t) { t = Math.random().toString(36).slice(2, 10); sessionStorage.setItem(SPEICHER_VOR + '-tab', t); } return t; } catch (e) { return Math.random().toString(36).slice(2, 10); } })();
const ENTWURF_VOR = () => SPEICHER_VOR + ':entwurf:' + HAUS;
const ENTWURF_KEY = () => ENTWURF_VOR() + ':' + TAB_ID;
const ENTWURF_STILL = 150000;
function entwurfMerken() {
  try { if (!HAUS || !Z.stand || !entwurfHolen.fertig) return; const o = Z.offen || {};   // erst nach dem Zurückholen (sonst löscht das erste Zeichnen den Entwurf)
    if (Object.keys(o).length) LS_.setItem(ENTWURF_KEY(), JSON.stringify({ t: Date.now(), zu: entwurfMerken.weg, offen: o })); else LS_.removeItem(ENTWURF_KEY()); } catch (e) { /* nie blockieren */ }
}
function entwurfHolen() {
  entwurfHolen.fertig = true;
  let schluessel = [];
  try { schluessel = typeof LS_.alle === 'function' ? LS_.alle(SPEICHER_VOR + ':') : Object.keys(window.localStorage || {}); } catch (e) { schluessel = []; }
  const vor = ENTWURF_VOR(), jetzt = Date.now();
  const da = new Set(((Z.info && Z.info.seiten) || []).map(s => s.datei).concat(Array.isArray(Z.info && Z.info.neue_seiten) ? Z.info.neue_seiten.map(s => s.datei || s) : []));
  const tab = ENTWURF_KEY(), eingaben = [];
  const arten = new Set(['angabe', 'hinweis', 'hinweise', 'link', 'seo', 'sprache', 'text', 'woche', 'zusatz']);
  for (const key of new Set([tab, vor, ...schluessel.filter(k => k.startsWith(vor + ':'))])) {
    try {
      const d = JSON.parse(LS_.getItem(key) || 'null');
      if (!d || !d.offen || typeof d.offen !== 'object') continue;
      if (key !== tab && key !== vor && !d.zu && d.t > jetzt - ENTWURF_STILL) continue;
      eingaben.push({ key, d });
    } catch (e) { LS_.removeItem(key); }
  }
  eingaben.sort((a, b) => Number(b.key === tab) - Number(a.key === tab) || (Number(b.d.t) || 0) - (Number(a.d.t) || 0));
  for (const { key, d } of eingaben) {
    for (const [feld, op] of Object.entries(d.offen)) {
      if (feld in Z.offen || !op || !arten.has(op.art) || (op.seite && da.size && !da.has(op.seite))) continue;
      Z.offen[feld] = op;
    }
    if (key !== tab) LS_.removeItem(key);
  }
  entwurfMerken();
}
entwurfMerken.weg = false;   // Tab wird geschlossen oder verlassen (Chrome meldet visibilitychange erst nach pagehide: dann nicht mehr als offen überschreiben)
addEventListener('pagehide', () => { entwurfMerken.weg = true; entwurfMerken(); });
addEventListener('pageshow', ev => { entwurfMerken.weg = false; if (ev.persisted) entwurfMerken(); });
document.addEventListener('visibilitychange', () => { if (!entwurfMerken.weg) entwurfMerken(); });
setInterval(() => { if (Z.offen && Object.keys(Z.offen).length) entwurfMerken(); }, 30000);   // Lebenszeichen, solange Eingaben offen sind
let eingabeStand = 0;
function vormerken(key, op) { Z.offen[key] = op; eingabeStand++; leiste(); }
function vergessen(key) { if (key in Z.offen) { delete Z.offen[key]; eingabeStand++; leiste(); } }
let speicherEingaben = new Map();
function eingabe(key, op, gleich) {
  if (gleich && !speicherEingaben.has(key)) vergessen(key);
  else vormerken(key, op);
}
function gespeicherteEingabenEntfernen(eingaben = []) {
  for (const [key, op] of eingaben) {
    if (Z.offen[key] === op) delete Z.offen[key];
    if (speicherEingaben.get(key) === op) speicherEingaben.delete(key);
  }
}
async function ladeStand() { Z.stand = await ruf('GET', X('stand/' + HAUS)); allesNeu(); dxAngNeu(); return Z.stand; }
/* Abnahme 28.11.2026: Öffnungszeit und Telefon in der Seitenleiste standen nach dem Speichern noch auf dem alten Wert, bis die Übersicht geöffnet wurde.
   Nach jedem Speichern, Zurücknehmen, Verwerfen und Zurückholen neu holen (nur wenn sie schon einmal geholt sind: beim Start holt dxRand sie selbst). */
function dxAngNeu() { if (DX && dxAng) dxAngaben(true).then(x => { if (x) dxRand(); }); }

async function sende(ops, opt = {}) {
  let a;
  try {
    a = await ruf('POST', X('aendern/' + HAUS), { ops, erwartet: Z.stand.kennung, wer: wer() });
  } catch (e) {
    if (e.status === 409) return konflikt(ops, opt);
    fehler(e); return false;
  }
  Z.stand = a.stand;
  dxAngNeu();
  const seitenOp = ops.some(o => o.art === 'seite' || (o.art === 'weg' && String(o.key || '').startsWith('seite|')));
  if (seitenOp) await infoNeu();   // neue Seite: Liste der Seiten und Bereiche neu, die Ansicht ganz neu (Reiter)
  gespeicherteEingabenEntfernen(opt.eingaben);
  if (a.nichts) { melde(a.meldung); allesNeu(); await zeichne({ halten: true }); return true; }
  Z.gesp = Date.now() + 6000;
  setTimeout(leiste, 6100);
  allesNeu();
  quittung(opt.titel || 'Saved', a.quittung, a.vorher_daten);
  await zeichne(seitenOp ? {} : { halten: true, neuLaden: true });
  return true;
}
async function speichern() {
  // bureau-F27: Doppelklick auf «Save» oder zweimal Cmd+S schickt nur eine Anfrage (sonst bekam die zweite 409 «Two people changed this at once»)
  if (speichern.laeuft) {
    if (speichern.eingabeStand !== eingabeStand) speichern.nochmal = true;
    return;
  }
  speichern.laeuft = true;
  try {
    do {
      speichern.nochmal = false;
      speichern.eingabeStand = eingabeStand;
      if (!await speichernJetzt()) break;
    } while (speichern.nochmal && offenZahl());
  } catch (e) {
    fehler(e);
  } finally {
    speichern.laeuft = false;
    speicherEingaben.clear();
  }
}
async function speichernJetzt() {
  const eig = eigen().filter(e => e.offen && e.offen());
  if (!Object.keys(Z.offen).length && !eig.length) { melde('Nothing changed, nothing saved.'); return; }
  for (const e of eig) { if (!(await e.speichern())) return; }
  const eingaben = Object.entries(Z.offen);
  const fehlerhaft = ([, op]) => datumFehler(op) || wocheFehler(op);
  const halt = eingaben.find(fehlerhaft);
  const bereit = eingaben.filter(e => !fehlerhaft(e));
  speicherEingaben = new Map(bereit);
  if (bereit.length && !await sende(bereit.map(([, op]) => op), { eingaben: bereit })) return;
  if (halt) {
    const [, op] = halt, feld = datumFehler(op);
    const meldung = feld ? 'The notice is not saved yet' : DE24 ? 'Die abweichenden Zeiten sind noch offen.' : 'The different hours are not saved yet.';
    const mehr = feld ? deT(feld) + ' · ' + DATUM_WARNUNG : DE24 ? 'Tragen Sie für den gewählten Wochentag beide Uhrzeiten ein.' : 'Enter opening and closing times for the selected day.';
    melde(meldung, { mehr, stichwort: feld ? 'datum' : undefined, fehler: true });
  } else if (!bereit.length) {
    Z.gesp = Date.now() + 6000; setTimeout(leiste, 6100); allesNeu();
  }
  return !halt;
}
async function rueckgaengig(vorherDaten, karte, erwartet) {
  try {
    await ruf('POST', X('rueckgaengig/' + HAUS), { daten: vorherDaten, erwartet, wer: wer() });   // bureau-F40: eigener, geprüfter Weg
  } catch (e) {
    if (e.status === 409) { await ladeStand(); melde('Someone else saved in the meantime.', { mehr: 'Undo would have overwritten their change, so it was not done. You can undo single changes under “Draft & compare”.', stichwort: 'konflikt' }); return; }
    fehler(e); return;
  }
  if (karte) karte.remove();
  Z.gesp = 0;
  try { await ladeStand(); } catch (e) { return fehler(e); }
  const vorS = JSON.stringify(Z.info.seiten);
  await infoNeu();
  melde('Undone', { mehr: 'The draft is back to how it was before this save.' });
  await zeichne(JSON.stringify(Z.info.seiten) !== vorS ? {} : { halten: true, neuLaden: true });
}
async function konflikt(ops, opt) {
  const vorher = aend();
  try { await ladeStand(); } catch (e) { fehler(e); return false; }
  const alt = new Map(vorher.map(a => [a.key, a.nachher]));
  const fremd = aend().filter(a => alt.get(a.key) !== a.nachher);
  const meine = new Set(ops.flatMap(o => (o.orte || [{ seite: o.seite, n: o.n }]).map(x => [o.art, x.seite, o.h || o.b, x.n].join('|'))));
  const gleiche = fremd.filter(a => meine.has(a.key));
  const inhalt = el('div', { class: 'ws-form' },
    el('p', {}, 'Someone else saved in another window in the meantime. Your entry is not lost and nothing was overwritten.'),
    fremd.length ? el('div', {}, mono('New from the other window'), el('div', { class: 'ws-liste-klein' }, fremd.slice(0, 6).map(a => el('p', {}, a.wo + ': ' + anf(kurz(a.nachher, 260)))))) : null,
    gleiche.length ? el('p', { 'data-ws-gleiche': '1' }, 'Careful: this spot was also changed in the other window. It now says ' + anf(kurz(gleiche[0].nachher, 110)) + '. If you save, your entry replaces this text.') :
      el('p', {}, 'Your entry is for a different spot. You can save it on top of the new version. Both changes stay.'));
  return new Promise(fertig => {
    fenster('Two people', 'changed this at once.', inhalt, [
      { text: 'Discard my entry', tun: zu => { zu(true); gespeicherteEingabenEntfernen(opt.eingaben); allesNeu(); zeichne({ halten: true, neuLaden: true }); fertig(false); } },
      { text: 'Save my entry', haupt: true, tun: async zu => { zu(true); try { fertig(await sende(ops, opt)); } catch (e) { fehler(e); fertig(false); } } }
    ], { name: 'konflikt', abbruch: () => fertig(false) });
  });
}

// ---------------------------------------------------------------- Navigation und Titel
function aktuelleAnsicht(ansicht) {
  if (ansicht === 'vergleich') return 'entwurf';
  if ((ansicht === 'sprachen' && !(Z.info && Z.info.sprachen && Z.info.sprachen.length)) || (ansicht === 'google' && !(Z.info && Z.info.google))) return 'start';   // Fehlerjagd TIDE: ?ansicht=sprachen/google öffnete eine englische Seite, die das Haus nicht hat
  if (ansicht === 'zahlen') return 'angaben';
  return ansicht;
}
async function geh(ansicht, opt = {}) {
  $('#ws-rand').classList.remove('ws-offen');
  ansicht = aktuelleAnsicht(ansicht);
  Z.ansicht = ansicht;
  Z.wahl = opt.zeige || null;
  Z.breite = 'rechner';   // Robert 01.12.2026: Anzeigeeinstellungen je Seite auf die Grundeinstellung (Computer)
  if (opt.seite) { if (ansicht === 'entwurf') Z.vgl.seite = opt.seite; else Z.seite = opt.seite; }
  allesNeu();
  window.__wsUnscharf = 0;   // Bewegungsvorgabe 06.12.2026: Unschärfe höchstens an zwölf Stücken je Ansicht (auftritt.js, schweben.js)
  window.__wsWechsel = performance.now();   // Wiederkehr 06.12.2026: nach einem Ansichtswechsel kommt alles von unten, auch wenn das Fenster dabei nach oben rollt (auftritt.js, schweben.js)
  wechselKurz();
  GEZEIGT.clear();   // Robert 05.12.2026, 23:55: jede Ansicht spielt ihre Auftritte bei jedem Besuch; nur Neuzeichnen in derselben Ansicht steht still
  /* Robert 05.12.2026 (über den Oberchat): der Zurück-Knopf des Browsers führt in die vorige Ansicht, nicht aus dem Werkzeug. Die Adresse bleibt,
     wie sie ist (neu laden beginnt weiter mit Overview, Punkt 33). */
  if (!opt.verlauf) { tiefe += 1; WEGE.length = tiefe; WEGE[tiefe] = { ansicht: Z.ansicht, seite: Z.seite }; try { history.pushState({ ws: 1, ansicht: Z.ansicht, seite: Z.seite, tiefe }, '', location.href); } catch (e) { /* ohne Verlauf */ } }
  await weich(async halte => { await zeichne(opt); if (halte) halte(); else if (!opt.halten) window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); });   // FLUESSIG.md Punkt 2: neue Ansicht beginnt oben, Sprung sofort, während die alte schon weg ist
}
/* bureau-F12 (Robert 08.12.2026, «Beim Wechsel kürzer»): Beim Wechsel zwischen Reitern ist der Inhalt nach etwa einer halben Sekunde ganz da. Der erste Auftritt
   beim Öffnen des Werkzeugs läuft unverändert im ruhigen Tempo (geh() läuft nur nach einem Klick). Die gemeinsamen Dauern in auftritt.css, schweben.css und
   auftritte.css bleiben; jeder Auftritt, der nach dem Klick im Inhalt rechts beginnt, läuft schneller ab (gleicher Weg, gleiche Kurve, gleiche Reihenfolge),
   so dass er spätestens 500 ms nach dem Klick fertig ist. Was erst später beim Scrollen ins Bild kommt, behält sein Tempo. */
let kurzNr = 0;
/* bureau-N07 (Übergabe A, 09.12.2026): Beim Werkzeugwechsel und beim Zurück stürzte der Tab in Safari/WebKit in document.getAnimations() ab, gerufen aus
   requestAnimationFrame. Die Schleife hier hört auf, sobald die Seite geht (pageswap, pagehide) oder verdeckt ist, und beginnt erst nach pageshow wieder. */
addEventListener('pageswap', () => { wechselKurz.weg = true; });
addEventListener('pagehide', () => { wechselKurz.weg = true; });
addEventListener('pageshow', () => { wechselKurz.weg = false; });
function wechselKurz() {
  if (!document.getAnimations) return;
  const nr = ++kurzNr, t0 = performance.now(), ZIEL = 500, FENSTER = 1500, m = $('#ws-mitte');
  const alt = new Set(document.getAnimations());
  const schau = () => {
    if (nr !== kurzNr || wechselKurz.weg || document.visibilityState !== 'visible') return;   // bureau-N07: nie Animationen abfragen, während die Seite geht (Safari/WebKit stürzte in getAnimations() ab)
    const jetzt = performance.now();
    document.getAnimations().forEach(a => {
      if (alt.has(a)) return; alt.add(a);
      const e = a.effect, z = e && e.target;
      if (!z || !m || !m.contains(z)) return;   // auch ::before und ::after der Karten
      const ende = e.getComputedTiming().endTime, rest = Math.max(120, t0 + ZIEL - jetzt);
      if (ende > rest && isFinite(ende)) a.playbackRate = ende / rest;
    });
    if (jetzt - t0 < FENSTER) requestAnimationFrame(schau);
  };
  requestAnimationFrame(schau);
}
/* Reiterwechsel weich (Robert 05.12.2026: «viel flüssiger und eleganter … diese verschiedenen Höhen … mega nervig»), Vorlage Print & feed nacht/reiterwechsel.js:
   jeder Wechsel der Ansicht läuft im Seitenübergang des Browsers (gleiche Seite). Der Inhalt rechts (#ws-mitte) blendet über und gleitet zur neuen Höhe,
   die Knopfreihe, aus der geklickt wurde, steht live darüber und zeigt den Goldknopf, die Seitenleiste ebenso. Ohne Seitenübergang oder bei «weniger Bewegung»
   wird wie bisher sofort gezeichnet. Gestaltung in dash-eigen.css (html.nl-wechsel). */
const REIHEN_SEL = '.dx-tabs, .dx-reiter, .ws-wahl2';
let letzteReihe = null;
/* Robert 06.12.2026, 00:05: jeder Klick wirkt sofort, auch mitten im Wechsel. Während des Seitenübergangs trifft der Browser nur die Seite selbst (html);
   der Übergang wird dann sofort beendet und der Klick geht an den Knopf unter dem Mauszeiger. */
document.addEventListener('click', ev => {
  if (!weichLauf || ev.target !== document.documentElement || !ev.isTrusted) return;
  ev.stopPropagation(); ev.preventDefault();
  const x = ev.clientX, y = ev.clientY, t = weichLauf;
  try { t.skipTransition(); } catch (e) { /* schon vorbei */ }
  const weiter = () => { const z = document.elementFromPoint(x, y), k = z && z.closest('button, a[href], [role="button"], summary, label, input, select'); if (k && k !== document.documentElement) k.click(); };
  t.finished.then(weiter, weiter);
}, true);
document.addEventListener('click', ev => { const k = ev.target.closest && ev.target.closest('button'); letzteReihe = k && k.closest(REIHEN_SEL); }, true);
const reiheArt = r => r.classList.contains('dx-tabs') ? '.dx-tabs' : r.classList.contains('dx-reiter') ? '.dx-reiter' : `.ws-wahl2[data-ws-wahl="${CSS.escape(r.getAttribute('data-ws-wahl') || '')}"]`;
let weichLauf = null;
/* Robert 06.12.2026, 00:05 (Safari): ein Klick in einer Reiterreihe rollt die Seite nie. Die Reihe bleibt unter dem Mauszeiger, nur der Inhalt darunter wechselt.
   Ist die neue Ansicht kürzer, hält #ws-mitte so lange Platz frei, bis man wieder hinaufrollt (haltPlatz). */
let haltRest = 0;
function haltPlatz() {
  const m = $('#ws-mitte'); if (!m || !haltRest) return;
  const voll = document.documentElement.scrollHeight, frei = voll - (scrollY + innerHeight);
  if (frei <= 0) return;
  const weg = Math.min(frei, haltRest); haltRest -= weg;
  m.style.minHeight = haltRest ? (parseFloat(m.style.minHeight) - weg) + 'px' : '';
}
/* Fund bureau-F11 (Prüfung 07.12.2026, Korrekturliste alle-114): höchstens einmal je Bild und nur, solange Platz gehalten wird (vorher bei jedem Scroll-Ereignis
   Seitenhöhe gelesen und min-height gesetzt) */
let haltBild = 0;
addEventListener('scroll', () => { if (haltRest && !haltBild) haltBild = requestAnimationFrame(() => { haltBild = 0; haltPlatz(); }); }, { passive: true });
function halter(reihe) {
  if (!reihe) return null;
  const art = reiheArt(reihe), oben = reihe.getBoundingClientRect().top;
  return () => {
    const m = $('#ws-mitte'), r = [...document.querySelectorAll(art)].find(e => e.offsetWidth || e.offsetHeight); if (!m || !r) return;
    m.style.minHeight = ''; haltRest = 0;
    const ziel = scrollY + (r.getBoundingClientRect().top - oben), fehlt = ziel + innerHeight - document.documentElement.scrollHeight;
    if (fehlt > 0) { haltRest = Math.ceil(fehlt); m.style.minHeight = (m.offsetHeight + haltRest) + 'px'; }
    window.scrollTo(0, Math.max(0, ziel));
  };
}
/* FLUESSIG.md (Robert 06.12.2026, 09:36–09:56: 60 Bilder pro Sekunde): kein View Transition mehr. Er fotografierte die ganze Seite zweimal ab
   (Bilder bis 150 ms) und blendete Kopfkarte und Foto über Schwarz. Jetzt wechseln nur Text und Inhalt: raus in 160 ms (nur opacity), dann baut die
   neue Ansicht und kommt mit ihren Auftritten. Hintergrund, Kopf-Rahmen, Seitenleiste, Reiterzeile und Leiste bleiben stehen. Das Foto blendet nie nach
   Schwarz: das alte bleibt in der Kopfkarte liegen (.fd-alt), bis das neue mit seinem Zoom darüber eingeblendet ist. */
let weichNr = 0;
function weich(tun) {
  const m = $('#ws-mitte');
  const reihe = letzteReihe && letzteReihe.isConnected ? letzteReihe : null; letzteReihe = null;
  const halte = halter(reihe);
  if (m && !halte) { m.style.minHeight = ''; haltRest = 0; }
  if (!DX || !m || !document.body.classList.contains('ws-bereit') || matchMedia('(prefers-reduced-motion:reduce)').matches) return tun(halte);
  const nr = ++weichNr, kopf = [...m.children].find(e => e.classList.contains('dx-wkopf') && !e.hasAttribute('data-ws-park')), wkb = kopf && $('.dx-wkb', kopf);
  const foto = wkb ? (wkb.style.backgroundImage || '') : '';
  const raus = [...m.children].filter(e => e !== kopf && !e.hasAttribute('data-ws-park'));
  if (kopf) raus.push(...kopf.querySelectorAll(':scope > .dx-wki'));
  /* FLUESSIG-VORGEHEN-VISITORS Punkt 2: nur Sichtbares blendet aus; Stücke ausserhalb des Fensters sind sofort weg (sieht niemand, spart die Übergänge im Klick-Bild) */
  const H = innerHeight, aussen = raus.filter(e => { const r = e.getBoundingClientRect(); return r.bottom < 0 || r.top > H; });
  aussen.forEach(e => { e.style.transition = 'none'; });
  raus.forEach(e => e.classList.add('nl-raus'));
  return new Promise(r => setTimeout(r, raus.length ? 160 : 0)).then(async () => {
    if (nr !== weichNr) return;   // ein neuerer Klick baut selbst
    await tun(halte);
    const neu = $('#ws-mitte > .dx-wkopf .dx-wkb');
    if (neu && foto && foto !== 'none') {
      const alt = el('i', { class: 'fd-alt', 'aria-hidden': 'true', style: 'background-image:' + foto });
      neu.prepend(alt); setTimeout(() => alt.remove(), 2000);
    }
  });
}
/* Die Kopfkarte ist in jedem Reiter gleich hoch (Robert 05.12.2026, «diese verschiedenen Höhen»): gemessen wird die natürliche Höhe jeder gezeigten Kopfkarte,
   die höchste je Breite gilt für alle (dash-eigen.css, --ws-kopf-h). So bleibt die Reiterleiste beim Wechsel an ihrem Platz. */
const KOPF_H = {};
/* FLUESSIG-VORGEHEN-VISITORS Punkt 6 (Robert 06.12.2026, «flüssiges Umschalten bei allen»): die natürliche Höhe wird je Kopfkarte und Breite nur einmal gemessen.
   Das Messen (Höhe frei, lesen, zurücksetzen) erzwang bei jedem Wechsel ein zweites Layout im Bild des Erscheinens. */
const KOPF_N = new Map();
if (document.fonts) document.fonts.addEventListener('loadingdone', () => KOPF_N.clear());   // Schrift nachgeladen: Höhen neu messen
function kopfGleich() {
  const k = $('#ws-mitte .dx-wkopf'); if (!k || !k.querySelector(':scope > .dx-tabs')) return;
  const breite = innerWidth, sk = breite + '|' + k.className + '|' + k.textContent.length;
  let h = KOPF_N.get(sk);
  if (h == null) { const alt = k.style.minHeight; k.style.minHeight = '0px'; h = Math.ceil(k.offsetHeight); k.style.minHeight = alt; KOPF_N.set(sk, h); }
  if (h > (KOPF_H[breite] || 0)) KOPF_H[breite] = h;
  document.documentElement.style.setProperty('--ws-kopf-h', KOPF_H[breite] + 'px');
}
addEventListener('resize', () => { document.documentElement.style.removeProperty('--ws-kopf-h'); kopfGleich(); });
addEventListener('popstate', ev => {
  const st = ev.state;
  if (!st || !st.ws || !Z.info) return;
  fensterSchliessen?.();
  tiefe = st.tiefe || 0; WEGE[tiefe] = { ansicht: st.ansicht, seite: st.seite };
  geh(st.ansicht, { seite: st.seite, verlauf: true });
});
function titel(klein, a, b, satz, knoepfe, knapp, foto) {
  if (DX) return dxKopf({ mono: wnameW() + ' · ' + klein, h: ansichtName(Z.ansicht) || [a, b].filter(Boolean).join(' '), satz, foto: dxFoto(null), klein: true, knoepfe: knoepfe || [] });
  if (WOM) {   // Startbild des Hauses: Übersicht «voll» mit dem Aussenfoto, jede andere Ansicht «buehne» (UMSTELLUNG.md)
    const h = el('div', { class: 'ws-titel ws-titel--wo', html: WO.startbild({ werkzeug: W, zier: WO.esc(klein), h1: WO.esc(a ? a + ' ' : '') + (b ? '<em>' + WO.esc(b) + '</em>' : ''), satz: satz ? WO.esc(satz) : '',
      knoepfe: knoepfe && knoepfe.length ? ' ' : '', art: Z.ansicht === 'start' ? 'voll' : 'buehne', foto: Z.ansicht === 'start' ? '' : titelFoto() }) });
    const kn = h.querySelector('.wo-sb__kn'); if (kn) { kn.textContent = ''; kn.append(...knoepfe); }
    return h;
  }
  const z = zeichenBild(true);
  return el('header', { class: 'ws-titel' + (knapp ? ' ws-titel--knapp' : '') + (foto ? ' ws-titel--foto' : '') },
    el('div', { class: 'ws-titel__t' }, el('span', { class: 'ws-zier' }, knapp ? null : el('i'), z, el('span', {}, klein), el('i')),
      el('h1', {}, a ? a + ' ' : '', b ? el('em', {}, b) : null), satz ? el('p', { class: 'ws-satz' }, satz) : null,
      foto && knoepfe && knoepfe.length ? el('div', { class: 'ws-titel__kn' }, knoepfe) : null),
    !foto && knoepfe && knoepfe.length ? el('div', { class: 'ws-titel__kn' }, knoepfe) : null,
    foto ? el('figure', { class: 'ws-titel__foto' }, el('img', { src: bild(foto), alt: '', decoding: 'async' })) : null);
}
function titelFoto() {   // Bühne einer Ansicht: das Foto ihres Bereichs der Website, sonst das Aussenfoto des Hauses
  const b = Z.ansicht.startsWith('b:') ? webBereich(Z.ansicht.slice(2)) : null;
  return b && b.foto_gross ? bild(b.foto_gross) : '';
}
function zweiteilig(name) { const m = /^(\S+)\s+(.*)$/.exec(name); return m ? [m[1], m[2]] : ['', name]; }

// ---------------------------------------------------------------- Neuer Look (Robert 24.11.2026): Bausteine der gewählten Fassung im Look des Control panel
/* Gewählt: _entwurf-dashboard/website-bereich/gewaehlt.html. A = Übersicht wie Fassung 1 (Kopf mit Reitern, Often used, Pages, On every page, Leiste),
   B = in einer Seite wie Fassung 17 (Seiten als Reiter, Vorschau links, Abschnitte rechts). Klassen mit Vorsilbe dx- (dash.css, gebaut aus den Bausteinen der Vorlage).
   Nur wo das Kleid des Hauses WO_HAUS.dash setzt; Ids, data-Attribute und Klick-Wege des Werkzeugs bleiben wie vorher. */
const DX = WOM && !!(window.WO_HAUS && WO_HAUS.dash);
const DXC = DX ? WO_HAUS.dash : {};
/* TIDE 13.12.2026: Werte der Übersicht aus der Beschreibung des Hauses (catgun.json «dash»): Name wie in der Zentrale, «Oft genutzt», Zeichen der Seitenkarten.
   Das gemeinsame Kleid trägt noch die Werte von KINILAW (Wunsch an gemeinsame Teile in STAND-TIDE.md). */
function dashHaus() {
  const d = (Z.info && Z.info.dash) || {};
  if (DX && d.oft) DXC.oft = d.oft;
  if (DX && d.seiten) DXC.seiten = d.seiten;
  if (d.name && window.WO_HAUS) (WO_HAUS.leistennamen = WO_HAUS.leistennamen || {}).bureau = d.name;
}
const DI = {
  plus: '<path d="M12 5v14M5 12h14"/>',
  rechts: '<path d="M5 12h14M13 6l6 6-6 6"/>',   // Zeichen wie in der internen Zentrale (oberflaeche.js Z. 29)
  links: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  glocke: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4l2-2Z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  sonne: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  mond: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/>',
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
  pfeil: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  megafon: '<path d="M3 11v2a1 1 0 0 0 1 1h3l6 4V6L7 10H4a1 1 0 0 0-1 1Z"/><path d="M17 8a5 5 0 0 1 0 8"/>',
  uhr: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  foto: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
  auge: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  check: '<path d="m5 12 4 4 10-10"/>',
  pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
  tel: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  stift: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  text: '<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',
  kalender: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  verlauf: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
  vergleich: '<rect x="3" y="4" width="8" height="16" rx="2"/><rect x="13" y="4" width="8" height="16" rx="2"/><path d="M6 9h2M6 13h2M16 9h2M16 13h2"/>',
  speichern: '<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v5h7V3M8 21v-7h8v7"/>',
  senden: '<path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/>',
  preis: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.4"/>',
  glas: '<path d="M6 3h12l-1.5 8a4.5 4.5 0 0 1-9 0z"/><path d="M12 15.5V21M8 21h8"/>',
  rutsche: '<path d="M4 20h16M6 20V7l4-3 4 3v13M14 7l6 9"/>',
  kugel: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.6"/>',
  zurueck: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
  pfeill: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  lupe: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  verbergen: '<path d="M3 3l18 18M10.6 6.1A10 10 0 0 1 12 6c6.4 0 10 6 10 6a17 17 0 0 1-3 3.6M6.6 6.6C3.9 8.3 2 12 2 12s3.6 7 10 7c1.7 0 3.2-.4 4.5-1"/>',
  schild: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4"/>',
  menue: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  winkel: '<path d="m6 9 6 6 6-6"/>'
};
const E_ = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const dic = (n, c) => `<svg class="${c || 'dx-ico'}" viewBox="0 0 24 24" aria-hidden="true">${DI[n] || DI.pfeil}</svg>`;
const dpf = () => `<span class="dx-pf">${dic('pfeil')}</span>`;
const dxWk = (text, ic, art, attrs = {}) => el(attrs.href ? 'a' : 'button', Object.assign(attrs.href ? {} : { type: 'button' }, { class: 'dx-wk' + (art ? ' dx-' + art : '') }, attrs), el('span', { html: dic(ic), 'aria-hidden': 'true', class: 'dx-wk__i' }), el('span', {}, text));
const dxSt = (ic, t, s) => el('div', { class: 'dx-stitel' }, el('span', { class: 'dx-snr', html: dic(ic) }), el('div', {}, el('h3', {}, t), el('span', { class: 'dx-mono' }, s)));
let dxAng = null;   // Angaben (Telefon, Adresse, Zeiten) für Rand und Übersicht, einmal geholt und nach jedem Speichern neu
async function dxAngaben(neu) {
  if (!DX || !Z.info.angaben) return null;
  if (dxAng && !neu) return dxAng;
  try { const d = await ruf('GET', X('angaben/' + HAUS)); dxAng = Object.fromEntries(d.angaben.map(a => [a.key, a])); } catch (e) { /* ohne Angaben: Rand ohne diese Zeilen */ }
  return dxAng;
}
const dxStunden = a => a && a.auf && a.zu ? a.auf.wert + ' – ' + a.zu.wert : '';
/* KINILAW 11.12.2026: zwei Standorte (catgun.json «standorte»: Siargao, Hamburg), je Standort Zeiten, Telefon und Adresse auf seiner Seite.
   Zeiten ohne AM/PM sind 24 Stunden: «10–21 Uhr». Texte mit Werten der Website stehen deutsch und ausserhalb der Sprachschicht (data-sprache-nicht). */
const uhrText = (x, y) => /Uhr|Mitternacht/i.test(x + y) ? barZeit(x, y) : x + '–' + y + (/[AP]M/i.test(x + y) ? '' : ' Uhr');   // TIDE: «16 Uhr bis Mitternacht»
const uhrWert = v => v + (/^\s*\d{1,2}(?:[:.]\d{2})?\s*$/.test(v || '') ? ' Uhr' : '');
const barZeit = (x, y) => uhrWert(x) + ' bis ' + uhrWert(y);   // TIDE: «16 Uhr bis Mitternacht», wie auf der Website
function dxOrte(a) { return ((Z.info && Z.info.standorte) || []).map(o => ({ o, auf: a && a[o.auf], zu: a && a[o.zu], tel: a && a[o.telefon], adr: a && a[o.adresse] })); }
function dxRandHaus(a, std) {
  const orte = dxOrte(a);
  if (orte.length) {   // wie im Kontrollpanel: «Siargao · 10–21 Uhr», «Hamburg · 11–22 Uhr», darunter die zwei Telefonnummern
    const z = orte.filter(x => x.auf && x.zu).map(x => `<span>${dic('uhr')}${E_(x.o.name + ' · ' + uhrText(x.auf.wert, x.zu.wert))}</span>`).join('')
      + orte.filter(x => x.tel).map(x => `<span>${dic('tel')}${E_(x.tel.wert)}</span>`).join('');
    return z ? `<div class="dx-rhaus" data-sprache-nicht>${z}</div>` : '';
  }
  if (DE24 && Z.info && Z.info.stunden_name) {   // TIDE 13.12.2026: die Zeiten gehören zur Bar am Steg; Telefon und Adresse erst, wenn eingetragen
    const z = (a && a.auf && a.zu ? `<span>${dic('uhr')}${E_(Z.info.stunden_name + ' · ' + barZeit(a.auf.wert, a.zu.wert))}</span>` : '')
      + (a && a.telefon && a.telefon.wert ? `<span>${dic('tel')}${E_(a.telefon.wert)}</span>` : '') + (a && a.adresse && a.adresse.wert ? `<span>${dic('pin')}${E_(a.adresse.wert)}</span>` : '');
    return z ? `<div class="dx-rhaus" data-sprache-nicht>${z}</div>` : '';
  }
  return std || (a && a.telefon) ? `<div class="dx-rhaus">${std ? `<span>${dic('uhr')}Open daily ${E_(std)}</span>` : ''}${a && a.telefon ? `<span>${dic('tel')}${E_(a.telefon.wert)}</span>` : ''}</div>` : '';
}
/* Robert 05.12.2026 («Warum ist … die Seitenleiste etwas weiter rechts als die anderen?»): bei 900 px und schmaler wie Menus (carte.js › oben, carte-look.css 285–297).
   Oben eine Kopfzeile mit Wortmarke, Name des Werkzeugs, Weg zum Control panel und rundem Knopf; die Leiste selbst ist ausgeblendet und fährt als Schublade herein
   (left 10, top 10, Breite min(300px, 100vw - 20px)). Inhalt der Leiste unverändert. Klick ausserhalb oder Escape schliesst sie. */
function dxOben(r) {
  let o = $('#ws-oben');
  if (!o) { o = el('header', { class: 'ws-oben', id: 'ws-oben' }); r.parentNode.insertBefore(o, r); }
  o.innerHTML = `<img class="ws-oben__wm" src="${E_(DXC.marke)}" alt="${E_((window.WO_HAUS && WO_HAUS.name) || '')}"><span class="dx-mono">Edit website</span>`
    + `<a class="dx-wk" href="/tide-werkbank/werkzeuge/_werkzeuge/maison/" data-dx-zentrale="1">${dic('pfeill')}<span>Control panel</span></a>`
    + `<button class="dx-wk ws-oben__rund" type="button" aria-expanded="${document.documentElement.classList.contains('wo-rand-auf')}" aria-label="Tools and links" data-wo-rand-knopf>${dic('menue')}</button>`;
}
document.addEventListener('click', ev => {   // Schublade schliessen: Klick neben die Leiste (der Knopf selbst schaltet über oberflaeche.js)
  const h = document.documentElement;
  if (!h.classList.contains('wo-rand-auf') || innerWidth > 900 || !ev.target.closest || ev.target.closest('#ws-rand, [data-wo-rand-knopf], .rdg-karte, .rdg-schild')) return;
  h.classList.remove('wo-rand-auf'); document.querySelectorAll('[data-wo-rand-knopf]').forEach(k => k.setAttribute('aria-expanded', 'false'));
});
/* Robert 05.12.2026 (über den Oberchat, Vorlage Menus look/leiste.js › o.unter, leiste.css 28–34): der Eintrag «Website» klappt auf und zeigt die Bereiche von
   Edit website, genau die Reiter der Kopfkarte in derselben Reihenfolge. Ein Klick wechselt wie der Reiter; beide zeigen denselben gewählten Bereich.
   Eingeklappte Leiste (88 px): Liste weg. */
function dxUnter() {
  const z = dxBereiche();
  return `<ul class="r-unter" aria-label="Edit website" data-sig="${E_(z.map(x => x[0]).join('|'))}">` + z.map(([a, t]) => { const an = dxBereichAn(a);
    return `<li><button type="button" class="r-ur${an ? ' an' : ''}"${an ? ' aria-current="true"' : ''} data-ws-ber="${E_(a)}"><span>${E_(t)}</span></button></li>`; }).join('') + '</ul>';
}
document.addEventListener('click', ev => { const k = ev.target.closest && ev.target.closest('#ws-rand .r-ur'); if (k) geh(k.dataset.wsBer); });
/* Werkzeugwechsel ohne dunklen Moment (Robert 05.12.2026, Vorlage Guests wechsel/uebergang.js Teil 3, html-schnipsel.html): erst = die Leiste schon im ersten Bild,
   ohne Daten (website.js ruft das vor dem Laden der Daten; index.html wartet mit dem ersten Bild darauf, #rand-da). Die goldene Markierung ist ein eigenes Element
   im gewählten Eintrag (mark.nl-mark) und bleibt beim Neufüllen dasselbe, sonst verliert der Seitenübergang sie. */
const NL_MARK = '<mark class="nl-mark" aria-hidden="true"></mark>';
function dxRand(erst) {
  const altUnter = $('#ws-rand .r-unter');   // vor dem Leeren merken (gleiche Bereiche: Liste bleibt stehen)
  const altMark = $('#ws-rand .nl-mark');    // dieselbe goldene Markierung bleibt stehen
  const r = $('#ws-rand'), ae = erst ? [] : aend(), z = Z.stand && Z.stand.zuletzt, n = erst ? 0 : ae.length + eigenZahl('wartet');
  const eigenStand = erst ? '' : n ? mz(n, 'change', 'changes') + ' in the draft' : z ? 'Published ' + tag(z.zeit) : 'As built';
  const reihen = (DXC.werkzeuge || []).map((w, i) => {
    const hier = w[0] === 'bureau';
    return `<a class="${hier ? 'dx-jetzt' : ''}" href="${hier ? '?ansicht=start' : '/tide-werkbank/werkzeuge/_werkzeuge/' + w[0] + '/'}"${hier ? ' aria-current="page" data-dx-hier="1"' : ''} data-dx-taste="${i + 1}">${hier ? NL_MARK : ''}<kbd>${i + 1}</kbd>${dic(w[2])}<span><b>${E_(((window.WO_HAUS && WO_HAUS.leistennamen) || {})[w[0]] || w[1])}</b><i>${E_(((window.WO_HAUS && WO_HAUS.unterzeilen) || {})[w[0]] || (hier ? 'Texts, photos, opening hours' : w[3]))}</i></span>${hier && n ? `<em>${n}</em>` : ''}</a>` + (hier && !erst ? dxUnter() : '');
  }).join('');
  const a = dxAng, std = dxStunden(a);
  const html = `<div class="dx-s6rahmen"><div class="dx-marke"><div class="dx-marke__reihe"><a href="/tide-werkbank/werkzeuge/_werkzeuge/maison/" title="Control panel" data-dx-zentrale="1"><img src="${E_(DXC.marke)}" alt="${E_((window.WO_HAUS && WO_HAUS.name) || '')} · Control panel">${WOM && WO.zeichen ? '<span class="dx-marke__z">' + WO.zeichen() + '</span>' : ''}</a><button class="dx-leiste-kn" type="button" data-dx-leiste="1"></button></div><span class="dx-mono">${E_(DXC.ort || '')}</span>
      <button class="dx-rmenue" type="button" aria-expanded="false" data-wo-rand-knopf>${dic('menue')}<span>Tools</span></button></div>
    <div class="dx-mono dx-rk">Tools <span>keys 1–8</span></div><nav aria-label="Tools of the house">${reihen}</nav>
    ${dxRandHaus(a, std)}
    <div class="dx-rfuss">
      <a href="/tide-werkbank/werkzeuge/_werkzeuge/maison/" data-dx-zentrale="1">${dic('haus')}<span><b>Control panel</b><i>All tools of the house</i></span></a>
      ${Z.info && Z.info.anleitung ? `<a href="${E_(Z.info.anleitung)}" target="_blank" rel="noopener" data-ws-anleitung="1">${dic('buch')}<span><b>Guide</b><i>How Edit website works</i></span></a>` : ''}
      <a href="?rundgang" class="rdg-wieder" data-dx-rundgang="1">${dic('auge')}<span><b>Short tour</b><i>What is where in this tool</i></span></a>
      ${DXC.guides ? `<a href="${E_(DXC.guides)}" target="_blank" rel="noopener">${dic('guide')}<span><b>Guides</b><i>${E_(DXC.guidesZahl || '')}</i></span></a>` : ''}
    </div></div>`;
  /* Fund bureau-F09 (Prüfung 07.12.2026, Korrekturliste alle-066): die Leiste wurde bei jedem Reiterwechsel ganz neu geschrieben (innerHTML, Klassen, Kopfleiste),
     im selben Bild, in dem die neue Ansicht entsteht. Ist sie bis auf den gewählten Bereich gleich, bleibt sie stehen; nur der gewählte Bereich wechselt. */
  const schl = html.replace(/ class="r-ur an" aria-current="true"/g, ' class="r-ur"');
  if (!erst && r.firstElementChild && r._dxSchl === schl) {
    r.querySelectorAll('.r-ur').forEach(k => { const an = dxBereichAn(k.dataset.wsBer); if (k.classList.contains('an') !== an) k.classList.toggle('an', an); if (an) k.setAttribute('aria-current', 'true'); else k.removeAttribute('aria-current'); });
    if (!dxAng && Z.info.angaben) dxAngaben().then(x => { if (x) dxRand(); });
    return;
  }
  r._dxSchl = schl;
  leere(r);
  r.className = 'wo-rand dx-rail dx-lack6';
  dxOben(r);
  r.innerHTML = html;
  const neuMark = r.querySelector('.nl-mark');
  if (altMark && neuMark && altMark !== neuMark) neuMark.replaceWith(altMark);
  const neuUnter = r.querySelector('.r-unter');   // gleiche Bereiche: die alte Liste bleibt stehen, nur der gewählte wechselt (Übergang 0,3 s statt Neuzeichnen)
  if (altUnter && neuUnter && altUnter.dataset.sig === neuUnter.dataset.sig) {
    neuUnter.replaceWith(altUnter);
    altUnter.querySelectorAll('.r-ur').forEach(k => { const an = dxBereichAn(k.dataset.wsBer); k.classList.toggle('an', an); if (an) k.setAttribute('aria-current', 'true'); else k.removeAttribute('aria-current'); });
  }
  const rdg = r.querySelector('[data-dx-rundgang]');
  if (rdg) rdg.addEventListener('click', ev => { if (!window.rundgang) return; ev.preventDefault(); document.documentElement.classList.remove('wo-rand-auf'); window.rundgang(); });
  const hier = r.querySelector('[data-dx-hier]');
  if (hier) hier.addEventListener('click', ev => { ev.preventDefault(); geh('start'); });
  if (!erst && !dxAng && Z.info.angaben) dxAngaben().then(x => { if (x) dxRand(); });
  r.querySelector('[data-dx-leiste]').addEventListener('click', () => leisteSetzen(!leisteZu()));
  leisteSetzen(leisteZu(), true);
  /* mitfahren() fällt weg (LEISTE-FEST.md, Robert 06.12.2026): ab 1200 px steht die Leiste fest und scrollt für sich (dash-eigen.css); kein Skript setzt mehr top an der Leiste */
}
/* Robert 05.12.2026: schmale Leiste über dem Foto genau dort deckend, wo das Foto hinter ihr liegt. Gemessen wird die Lage der Leiste im Foto;
   dash-eigen.css legt dort im Foto eine deckende Fläche (.dx-wkb::after), die die Bogen-Maske des Fotos beschneidet. Ohne Foto unter der Leiste: keine Fläche. */
/* Goldener Knopf in jeder Reiterleiste (Robert 05.12.2026): fliesst als Goldmasse von Knopf zu Knopf, 760 ms (goldtropfen.js, Vorlage Visitors 0e8d9771,
   unverändert übernommen). Je Leiste ein fester Name, weil Edit website die Leisten bei jedem Wechsel neu zeichnet: die neue Leiste fliesst von der Lage der alten weiter. */
function goldGleiter() {
  if (!window.goldTropfen) return;
  document.querySelectorAll('.dx-tabs, .dx-reiter, .ws-wahl2').forEach(nav => {
    const art = nav.classList.contains('dx-tabs') ? 'tabs' : nav.classList.contains('dx-reiter') ? 'reiter' : 'wahl:' + (nav.getAttribute('data-ws-wahl') || '');
    if (!nav.querySelector(':scope > .ws-gold')) nav.prepend(el('span', { class: 'ws-gold nl-knopf', 'aria-hidden': 'true' }));
    goldTropfen(nav, ':scope > .dx-an, :scope > [aria-pressed="true"]', 'bureau-' + art);
    goldNamen(nav);
  });
}
/* Robert 06.12.2026, 00:05: das Gold trägt immer seinen Namen, nie eine leere Goldfläche. Das Gold liegt über der ganzen Reihe; in ihm liegen die Namen aller
   Knöpfe dunkel an genau ihrer Stelle. Wo das Gold gerade fliesst, steht darauf der Name des Knopfs darunter, der Knopf selbst zeigt seinen hellen Namen,
   bis das Gold ihn erreicht. goldtropfen.js bleibt die Vorlage; hier wird nur die Ebene .ws-gold__t gegen die Lage des Golds verschoben. */
function goldNamen(nav) {
  const g = nav.querySelector(':scope > .ws-gold'); if (!g) return;
  const kn = [...nav.children].filter(x => x.tagName === 'BUTTON' && x.offsetWidth);
  const sig = kn.map(b => [b.textContent.trim(), b.offsetLeft, b.offsetTop, b.offsetWidth, b.offsetHeight].join(':')).join('|') + '|' + nav.offsetWidth;
  let t = g.querySelector(':scope > .ws-gold__t');
  if (!t || t.dataset.sig !== sig) {
    if (!t) { t = el('span', { class: 'ws-gold__t' }); g.append(t); }
    t.dataset.sig = sig;
    t.replaceChildren(...kn.map(b => {
      const c = getComputedStyle(b), w = el('span', { class: 'ws-gold__w' });
      w.innerHTML = b.innerHTML;
      w.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'));
      Object.assign(w.style, { left: b.offsetLeft + 'px', top: b.offsetTop + 'px', width: b.offsetWidth + 'px', height: b.offsetHeight + 'px',
        padding: c.padding, fontFamily: c.fontFamily, fontSize: c.fontSize, fontWeight: c.fontWeight, letterSpacing: c.letterSpacing, lineHeight: c.lineHeight,
        textTransform: c.textTransform, gap: c.gap, justifyContent: c.justifyContent === 'normal' ? (/^(left|start)$/.test(c.textAlign) ? 'flex-start' : 'center') : c.justifyContent });
      /* Robert 06.12.2026, 12:25 (Seitenknöpfe unter Pages: «dieses Schleimi drüber … man sieht … den Schriftzug nicht mehr»): das Foto in der Kopie behält
         Grösse und Form des Fotos im Knopf (die Regel .dx-rt img greift in der Goldebene nicht), der Name steht wie im Knopf links neben dem Foto. */
      const ib = [...b.querySelectorAll('img')]; w.querySelectorAll('img').forEach((im, i) => { const o = ib[i]; if (!o) return; const ci = getComputedStyle(o);
        Object.assign(im.style, { width: ci.width, height: ci.height, objectFit: ci.objectFit, borderRadius: ci.borderRadius, flex: '0 0 auto' }); });
      return w;
    }));
  }
  if (!g.__namen) {
    const folge = () => { const m = /translate3d\(([-\d.]+)px,\s*([-\d.]+)px/.exec(g.style.transform || ''); const tt = g.querySelector(':scope > .ws-gold__t'); if (tt) tt.style.transform = m ? `translate3d(${-m[1]}px,${-m[2]}px,0)` : ''; };
    g.__namen = new MutationObserver(folge); g.__namen.observe(g, { attributes: true, attributeFilter: ['style'] });
    folge();
  } else { const m = /translate3d\(([-\d.]+)px,\s*([-\d.]+)px/.exec(g.style.transform || ''); t.style.transform = m ? `translate3d(${-m[1]}px,${-m[2]}px,0)` : ''; }
}
(function () {
  let plan = 0;
  const bald = () => { cancelAnimationFrame(plan); plan = requestAnimationFrame(goldGleiter); };
  new MutationObserver(bald).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'aria-pressed'] });
  addEventListener('resize', bald);
})();
function leisteFoto() {
  /* Robert 05.12.2026 (über den Oberchat): nie ein Reiter allein in einer Reihe. Bricht die Leiste um (1024 px: 5 + «Earlier versions»), stehen die Reiter
     in einem Raster mit gleich vielen je Reihe (6 = 3 + 3). */
  document.querySelectorAll('.dx-tabs').forEach(l => {
    l.classList.remove('dx-tabs--raster');
    const k = [...l.children].filter(x => x.tagName === 'BUTTON');
    if (k.length < 3 || innerWidth <= 760 || new Set(k.map(x => Math.round(x.offsetTop))).size < 2) return;
    l.style.setProperty('--tn', String(Math.ceil(k.length / 2)));
    l.classList.add('dx-tabs--raster');
  });
  document.querySelectorAll('.dx-tabs').forEach(l => {
    const k = l.closest('.dx-wkopf'), f = k && k.querySelector('.dx-wkb');
    if (!f) return;
    const a = l.getBoundingClientRect(), b = f.getBoundingClientRect();
    if (!a.width || !b.width) return;   /* Oberchat 06.12.2026: geparkte Ansicht (ohne Grösse) behält ihren Schnitt, sonst fehlt er im ersten Bild nach dem Zurückholen */
    if (a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom) { f.style.setProperty('--ld-w', '0px'); f.classList.remove('ws-schnitt'); return; }
    const sx = b.width / (f.offsetWidth || b.width), sy = b.height / (f.offsetHeight || b.height);   // während eines Einflugs (scale) in Massen des Fotos rechnen
    f.style.setProperty('--ld-unten', Math.max(0, f.offsetHeight - (a.top - b.top) / sy).toFixed(1) + 'px'); f.classList.add('ws-schnitt');   // Robert 05.12.2026: ohne Kasten endet das Foto an der Oberkante der Leiste
    f.style.setProperty('--ld-x', ((a.left - b.left) / sx).toFixed(1) + 'px');
    f.style.setProperty('--ld-y', ((a.top - b.top) / sy).toFixed(1) + 'px');
    f.style.setProperty('--ld-w', (a.width / sx).toFixed(1) + 'px');
    f.style.setProperty('--ld-h', (a.height / sy).toFixed(1) + 'px');
    f.style.setProperty('--ld-r', getComputedStyle(l).borderRadius);
  });
  /* Die Statuszeile der Kopfkarte (Stand, «View website», Knöpfe) hat keine Fläche: sie bricht vor der Fotokante um, statt ins Foto zu laufen */
  document.querySelectorAll('.dx-wkst').forEach(z => {
    z.style.removeProperty('max-width');
    const k = z.closest('.dx-wkopf'), f = k && k.querySelector('.dx-wkb');
    if (!f || !f.getBoundingClientRect().width) return;
    const a = z.getBoundingClientRect(), b = f.getBoundingClientRect();
    if (a.right > b.left && a.bottom > b.top && a.top < b.bottom) z.style.maxWidth = Math.max(160, Math.floor(b.left - a.left - 16)) + 'px';
  });
}
(function () {
  let plan = 0;
  const bald = () => { cancelAnimationFrame(plan); plan = requestAnimationFrame(leisteFoto); };
  addEventListener('resize', bald);
  addEventListener('load', bald);
  document.addEventListener('load', e => { if (e.target && e.target.tagName === 'IMG') bald(); }, true);
  document.addEventListener('transitionend', bald, true);
  const start = () => { const m = document.getElementById('ws-mitte'); if (!m) return setTimeout(start, 200);
    /* Oberchat 06.12.2026: eine neue Kopfkarte bekommt den Fotoschnitt vor dem ersten Zeichnen, sonst liegt ein Bild lang das ganze Foto unter der Leiste */
    const kopfNeu = n => n.nodeType === 1 && (n.matches('.dx-wkopf, .dx-wkb, .dx-tabs') || n.querySelector('.dx-wkb, .dx-tabs'));
    new MutationObserver(l => { if (l.some(r => [...r.addedNodes].some(kopfNeu))) leisteFoto(); bald(); }).observe(m, { childList: true, subtree: true });
    if (window.ResizeObserver) new ResizeObserver(bald).observe(m);
    bald(); };
  start();
})();
/* Robert 03.12.2026 (über den Oberchat, für alle neun Werkzeuge gleich): «ich will, dass man diese Seitenleiste links auch einklappen kann.»
   Runder Knopf ‹/› an der rechten Kante auf Höhe der Wortmarke, Taste [. Eingeklappt 88 px, nur die Symbole; der Name kommt als Hinweis beim Darüberfahren.
   Der Zustand bleibt beim Neuladen (localStorage, darf fehlen) und geht über die Leisten-Links in die anderen Werkzeuge mit (?leiste=zu). Unter 1200 px wie bisher. */
const LEISTE_KEY = 'cg-leiste';
(function () {
  try { const q = new URLSearchParams(location.search).get('leiste'); if (q === 'zu' || q === 'auf') LS_.setItem(LEISTE_KEY, q); } catch (e) { /* ohne Speicher */ }
  let zu = false;
  try { zu = new URLSearchParams(location.search).get('leiste') === 'zu' || LS_.getItem(LEISTE_KEY) === 'zu'; } catch (e) { zu = /[?&]leiste=zu\b/.test(location.search); }
  if (zu) document.documentElement.classList.add('dx-leiste-zu');
})();
/* Robert 05.12.2026 (über den Oberchat, alle Werkzeuge): «… dann bin ich wieder ganz am Anfang … Wenn ich irgendwas geändert habe … dann werde ich gefragt,
   ob ich es gespeichert haben möchte, bevor ich den Abschnitt verlasse.» Edit website merkt sich keine Ansicht (Start immer «Overview», Eingaben nur
   in diesem Besuch). Holt der Browser die Seite beim Zurück-Knopf aus dem Zwischenspeicher, wird sie neu geladen. Klick auf einen Weg der Seitenleiste
   mit ungespeicherten Eingaben dieses Besuchs: früher Tafel «Save your changes?» und Frage des Browsers. Robert 06.12.2026, 10:49 («Warum werde ich … immer noch
   gefragt, ob ich die Seite wirklich verlassen will?»): kein Werkzeug fragt das. Ungespeicherte Eingaben bleiben von selbst als Entwurf liegen (entwurfMerken). */
addEventListener('pageshow', ev => { if (ev.persisted) location.reload(); });
/* Übergang zwischen den Werkzeugen (Robert 05.12.2026, gleiches Muster in allen neun Werkzeugen): Weggehen wechselt sofort (seit 05.12.2026 ohne eigenes Ausblenden,
   über das Tor mit dem Seitenübergang des Browsers); Darüberfahren lädt die Zielseite vor. Wege in ein anderes Werkzeug tragen ?von=bureau, damit dort «Back to Edit website» erscheint. */
const VON = 'bureau';
function wegUrl(a) {
  if (!a || !a.href || a.target === '_blank' || a.hasAttribute('download')) return null;
  let u; try { u = new URL(a.href, location.href); } catch (e) { return null; }
  if (!/^https?:$/.test(u.protocol) || (u.origin === location.origin && u.pathname === location.pathname)) return null;
  if (u.hostname !== location.hostname && !(/^(localhost|127\.0\.0\.1)$/.test(u.hostname) && /^(localhost|127\.0\.0\.1)$/.test(location.hostname))) return null;   // fremde Seiten: kein Übergang
  if (/\/_werkzeuge\/|\/werkbank/.test(u.pathname) || u.origin !== location.origin) u.searchParams.set('von', VON);
  return u;
}
function wegZu(url) {   // Robert 05.12.2026 (Vorlage Guests): kein eigenes Ausblenden mehr, kein dunkler Moment. Über das Tor (eine Adresse) übernimmt der Seitenübergang des Browsers.
  if (wegZu.los) return;
  wegZu.los = true;
  location.href = url;
}
document.addEventListener('click', ev => {
  if (ev.defaultPrevented || ev.button || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
  const u = wegUrl(ev.target.closest && ev.target.closest('a[href]'));
  if (!u) return;
  ev.preventDefault(); wegZu(u.href);
});
/* gemeinsam-R2-N03 (08.12.2026): kein eigenes Vorladen beim Vorbeifahren mehr; die gemeinsame Schicht (_schicht/wechsel.js) lädt nur bei Absicht (150 ms Verweilen, Fokus, Drücken) */
addEventListener('pageshow', () => { wegZu.los = false; });
/* Robert 05.12.2026: «… wenn ich scrolle, dass die obere und untere Leiste verschwinden und wenn ich zurückscrolle, kommen sie wieder … unten links immer noch so
   einen Button …, wo ich dann schnell dahin zurückgehen kann, wo ich herkomme.» Die untere Leiste gleitet beim Runterscrollen in 250 ms aus dem Bild und kommt beim
   Hochscrollen zurück (ganz oben und ganz unten immer da, unter 8 px nichts). Der Zurück-Knopf unten links kommt und geht mit ihr und führt in die vorige Ansicht,
   sonst ins Werkzeug, aus dem man kam (?von=), sonst zur Overview; in der ersten Ansicht ohne Vorgänger steht er nicht. */
const WEGE = [];
let tiefe = 0;
const VON_NAMEN = { maison: 'zentrale', carte: 'karten', reception: 'gaeste', livre: 'marke', registre: 'besuche', imprimerie: 'druck', sticker: 'sticker', 'markenbuch-editor': 'markeneditor' };
function vonLesen() {
  const q = new URLSearchParams(location.search);
  let v = q.get('von');
  if (v) {
    try { (window.TS_SICHER ? TS_SICHER.sitzung() : sessionStorage).setItem(HAUS + '-von', v); } catch (e) { /* ohne Speicher */ }
    q.delete('von');
    try { history.replaceState(history.state, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash); } catch (e) { /* Adresse bleibt */ }
  } else {
    const art = ((performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {}).type;
    if (art === 'reload' || art === 'back_forward') try { v = (window.TS_SICHER ? TS_SICHER.sitzung() : sessionStorage).getItem(HAUS + '-von'); } catch (e) { /* ohne Speicher */ }
  }
  Z.von = v && v !== VON ? v : '';
}
/* Robert 06.12.2026, 23:43 (über den Oberchat, gleich in allen neun Werkzeugen): «Back to …» deckt nie Inhalt zu. Er steht oben in der Kennzeile über dem Titel, rechtsbündig,
   in Schrift und Grösse der Kennzeile, und nur, wenn man aus einem anderen Werkzeug kam (?von=…, setzt die Schicht am Tor). Keine Pille, nichts in der unteren Leiste. */
function zurueckZiel() {
  if (Z.von) {
    const a = [...document.querySelectorAll('#ws-rand a[href]')].find(x => x.href.includes('/tide-werkbank/werkzeuge/_werkzeuge/' + Z.von + '/'));
    const name = (a && a.querySelector('b') && a.querySelector('b').textContent) || (window.WO_HAUS && WO_HAUS.namen && WO_HAUS.namen[VON_NAMEN[Z.von]]) || '';
    if (a) return { text: 'Back to ' + (name || 'the last tool'), tun: () => wegZu(a.href) };
  }
  return null;
}
function zurKopf() {
  const z = zurueckZiel(); if (!z) return null;
  return el('button', { type: 'button', class: 'ws-zurk', 'aria-label': z.text, onclick: () => z.tun() },
    el('span', { class: 'ws-zurk__i', html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>' }), el('span', {}, z.text));
}
function leistenUndZurueck() {
  if (leistenUndZurueck.da) return; leistenUndZurueck.da = true;
  let y0 = scrollY, weg = false;
  const setze = () => { const l = $('#ws-leiste'); if (l) l.classList.toggle('ws-weg', weg); };
  const lage = () => {
    const y = scrollY, d = y - y0, unten = y + innerHeight >= document.documentElement.scrollHeight - 4;
    if (y < 80 || unten) { weg = false; y0 = y; }
    else if (d > 8) { weg = true; y0 = y; }
    else if (d < -8) { weg = false; y0 = y; }
    setze();
  };
  addEventListener('scroll', lage, { passive: true });
  setze();
}
/* Robert 06.12.2026 (über den Oberchat): die Fotos der Hinweis-Vorlagen und das Kopffoto der anderen Ansichten sind beim ersten Zeigen schon da. Nach dem Start
   lädt der Browser sie in Ruhe vor; die Ansicht selbst wartet nie darauf. */
function vorladen() {
  const l = [dxFoto(null), ...Object.values((Z.info && Z.info.hinweis_fotos) || {}).map(f => bild('assets/bild/' + f + '-480.webp'))];
  const los = () => l.filter(Boolean).forEach(u => { const i = new Image(); i.decoding = 'async'; i.src = u; });
  if (window.requestIdleCallback) requestIdleCallback(los, { timeout: 1500 }); else setTimeout(los, 600);
}
function zeigeBereit() {   // Inhalt einblenden, sobald jedes Bild im ersten Bild geladen ist (höchstens 2,5 s)
  const imgs = [...document.querySelectorAll('#ws-mitte img, #ws-rand img')].filter(i => { const r = i.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0 && r.width > 0; });
  const fertig = () => requestAnimationFrame(() => { document.body.classList.add('ws-bereit'); document.documentElement.classList.remove('auftakt'); });
  Promise.race([Promise.all(imgs.map(i => i.complete ? null : new Promise(r => { i.addEventListener('load', r, { once: true }); i.addEventListener('error', r, { once: true }); }))), new Promise(r => setTimeout(r, 2500))]).then(fertig);
}
function leisteZu() { return document.documentElement.classList.contains('dx-leiste-zu'); }
function leisteSetzen(zu, still) {
  /* Fund bureau-F10: Spalte einmal umstellen, den Inhalt danach mit transform gleiten lassen (gleiche Dauer und Kurve wie der frühere Übergang, 250 ms ease) */
  const H = document.documentElement, mitte = $('#ws-mitte');
  const gleiten = !still && mitte && innerWidth >= 1200 && H.classList.contains('dx-leiste-zu') !== zu && !matchMedia('(prefers-reduced-motion:reduce)').matches && mitte.animate;
  const vorher = gleiten ? mitte.getBoundingClientRect().left : 0;
  H.classList.toggle('dx-leiste-zu', zu);
  if (gleiten) {
    const dx = vorher - mitte.getBoundingClientRect().left;
    if (Math.abs(dx) > 1) {
      if (leisteSetzen.lauf) leisteSetzen.lauf.cancel();
      H.classList.add('dx-flip');
      const a = leisteSetzen.lauf = mitte.animate([{ transform: 'translate3d(' + dx + 'px,0,0)' }, { transform: 'none' }], { duration: 250, easing: 'ease' });
      const ende = () => { if (leisteSetzen.lauf === a) { leisteSetzen.lauf = null; H.classList.remove('dx-flip'); } };
      a.onfinish = ende; a.oncancel = ende;
    }
  }
  if (!still) { try { LS_.setItem(LEISTE_KEY, zu ? 'zu' : 'auf'); } catch (e) { /* ohne Speicher: gilt bis zum Neuladen */ } }
  const r = $('#ws-rand'); if (!r) return;
  const kn = r.querySelector('[data-dx-leiste]');
  if (kn) { kn.innerHTML = dic(zu ? 'rechts' : 'links', 'dx-ico'); kn.setAttribute('aria-expanded', zu ? 'false' : 'true'); kn.setAttribute('aria-label', zu ? 'Open the sidebar' : 'Collapse the sidebar'); kn.setAttribute('data-name', zu ? 'Open' : 'Collapse'); kn.removeAttribute('title'); }
  setTimeout(leisteFoto, 300);
  r.querySelectorAll('nav a, .dx-rfuss a, .dx-marke a').forEach(a => {
    const b = a.querySelector('b'); const name = b ? b.textContent : a.getAttribute('title') || '';
    if (zu) a.setAttribute('title', name); else if (b) a.removeAttribute('title');
    const h = a.getAttribute('href') || '';
    if (/^\/_werkzeuge\//.test(h)) { const u = new URL(h, location.href); if (zu) u.searchParams.set('leiste', 'zu'); else u.searchParams.delete('leiste'); a.setAttribute('href', u.pathname + u.search + u.hash); }
  });
}
document.addEventListener('keydown', ev => {
  if (!DX || ev.key !== '[' || ev.metaKey || ev.ctrlKey || ev.altKey) return;
  const t = ev.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
  ev.preventDefault(); leisteSetzen(!leisteZu());
});
/* Robert 05.12.2026 («Da ist noch ein zu großer Leerraum», Ansicht Pages ganz unten): ist der Inhalt rechts kürzer als die Seitenleiste, bestimmte die Leiste die Höhe
   der Seite und unter dem Inhalt blieb eine leere Fläche bis zur unteren Leiste. Dann ist die Seitenleiste so hoch wie der Inhalt (mindestens das Fenster) und rollt in sich;
   bei längerem Inhalt bleibt sie wie in Menus. Ab 901 px, in der Schublade nie. */
function randDeckel() {
  const r = $('#ws-rand'), m = $('#ws-mitte');
  if (!r || !m || !DX) return;
  if (innerWidth <= 900 || innerWidth >= 1200) { r.classList.remove('ws-rand-kurz'); r.style.removeProperty('max-height'); return; }   // ab 1200 px steht die Leiste fest und scrollt für sich (LEISTE-FEST.md)
  const oben = r.getBoundingClientRect().top + scrollY, inhalt = m.getBoundingClientRect().bottom + scrollY - oben, rand = 22;
  const deckel = Math.max(Math.round(inhalt), innerHeight - 2 * rand);
  const natur = r.classList.contains('ws-rand-kurz') && r.firstElementChild ? r.firstElementChild.scrollHeight + (r.offsetHeight - r.clientHeight) + 16 : r.scrollHeight;
  if (natur > deckel + 1) { r.classList.add('ws-rand-kurz'); r.style.setProperty('max-height', deckel + 'px'); }
  else { r.classList.remove('ws-rand-kurz'); r.style.removeProperty('max-height'); }
}
if (window.ResizeObserver) { const ro = new ResizeObserver(() => requestAnimationFrame(randDeckel)); addEventListener('DOMContentLoaded', () => { const m = $('#ws-mitte'); if (m) ro.observe(m); }); if ($('#ws-mitte')) ro.observe($('#ws-mitte')); }
addEventListener('resize', randDeckel);
document.addEventListener('keydown', ev => {   // «keys 1–8» wie im Control panel: Ziffer ohne Umschalttaste, nie beim Schreiben
  if (!DX || ev.metaKey || ev.ctrlKey || ev.altKey || !/^[1-8]$/.test(ev.key)) return;
  const t = ev.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) || $('#ws-fenster').childElementCount) return;
  const a = $(`#ws-rand [data-dx-taste="${ev.key}"]`); if (a) { ev.preventDefault(); a.click(); }
});
const dxBereiche = () => [['start', 'Overview'], ['b:' + Z.info.website[0].key, 'Pages'], Z.info.angaben ? ['angaben', TITEL.angaben] : null,
  Z.info.hinweis ? ['hinweis', TITEL.hinweis] : null, ['verlauf', TITEL.verlauf]].filter(Boolean);   // Reiter der Kopfkarte, dieselben links unter «Website»
const dxBereichAn = a => a.startsWith('b:') ? Z.ansicht.startsWith('b:') : Z.ansicht === a;
function dxReiter() {
  const ziel = dxBereiche();
  return el('nav', { class: 'dx-tabs', 'aria-label': 'Sections of Edit website' }, ziel.map(([a, t]) => {
    const an = dxBereichAn(a);
    return el('button', { type: 'button', class: 'dx-tab' + (an ? ' dx-an' : ''), 'aria-current': an ? 'page' : null, 'data-ws-nav': a, onclick: () => geh(a) }, t);
  }));
}
function dxStand() {
  const n = offenZahl(), a = aend().length + eigenZahl('wartet'), z = Z.stand && Z.stand.zuletzt;
  return n ? { t: mz(n, 'entry', 'entries') + ' not saved yet', p: 'dx-gold' } : a ? { t: 'Draft: ' + mz(a, 'change waiting', 'changes waiting'), p: 'dx-gold' } : { t: z ? 'Last published ' + tag(z.zeit) : 'As built', p: 'dx-gr' };
}
function dxKopf(o) {   // Kopfkarte mit geschwungenem Foto (Vorlage kopf() / seitenkopf())
  const s = dxStand();
  const kn = o.knoepfe === undefined ? [
    dxWk('View website', 'auge', 'gold', { href: Z.info.online + (Z.ansicht.startsWith('b:') ? Z.seite : Z.info.seiten[0].datei), target: '_blank', rel: 'noopener', 'data-dx-spiegel': 'ansehen' }),
    dxWk('Draft & compare', 'vergleich', '', { 'data-dx-spiegel': 'vgl', onclick: () => geh(vglZiel()) }),
    dxWk('Publish', 'senden', 'gold', { 'data-dx-spiegel': 'raus', onclick: veroeffentlichen })] : o.knoepfe;
  const h = el('header', { class: 'dx-wkopf dx-p' + (o.klein ? ' dx-klein' : ''), 'data-ws-kopfkarte': Z.ansicht },
    el('div', { class: 'dx-wkb', style: 'background-image:' + (!o.foto ? 'none' : /-1800\.webp$/.test(o.foto) ? `image-set(url('${o.foto.replace(/-1800\.webp$/, '-1200.webp')}') 1x,url('${o.foto}') 2x)` : `url('${o.foto}')`) }),   // FLUESSIG.md: Kopffoto 619 px breit, am normalen Schirm reicht 1200 (am Retina-Schirm 1800 wie bisher)
    el('div', { class: 'dx-wki' }, (() => { const m = el('div', { class: 'dx-mono', html: '<span class="ws-kenn">' + dic('web', 'dx-mi') + E_(o.mono) + '</span>' }), z = zurKopf(); if (z) { m.classList.add('ws-mit-zur'); m.append(z); } return m; })(),
      el('h1', { class: 'dx-h' + (o.h.length > 10 ? ' dx-lang' : '') }, o.h), o.satz ? el('p', {}, o.satz) : null,
      o.status !== false || (kn && kn.length) ? el('div', { class: 'dx-wkst' }, o.status !== false ? el('span', { class: 'dx-stp', 'data-dx-stand': '1' }, el('i', { class: 'dx-pt ' + s.p }), el('span', {}, s.t)) : null, kn || []) : null),
    dxReiter());
  return h;
}
function dxSpiegel() {   // Knöpfe der Kopfkarte folgen den Knöpfen der Leiste (gleiche Sperre), Stand-Zeile ebenso
  const vgl = $('#ws-vgl'), raus = $('#ws-raus'), s = dxStand();
  $$('[data-dx-spiegel="vgl"]').forEach(k => { k.hidden = !vgl; k.disabled = !!(vgl && vgl.disabled); });
  $$('[data-dx-spiegel="raus"]').forEach(k => { k.hidden = !raus; k.disabled = !!(raus && raus.disabled); k.title = raus ? raus.title : ''; });
  $$('[data-dx-spiegel="ansehen"]').forEach(k => k.classList.toggle('dx-gold', !raus));
  $$('[data-dx-stand]').forEach(k => { k.firstChild.className = 'dx-pt ' + s.p; k.lastChild.textContent = s.t; });
}
/* Robert 06.12.2026, 09:34: nichts Schwebendes deckt Inhalt zu. Die Höhe der festen Speicherleiste samt Abstand zum Rand steht als --dx-leiste
   an <html>; dash-eigen.css hält damit unten Platz frei (Ende des Inhalts, scroll-padding für Sprünge). Folgt der Leiste bei jeder Grössenänderung. */
/* FLUESSIG.md (Robert 06.12.2026): Bilder vorher entschlüsseln, in Ruhezeiten, nie im Umschaltbild. Jedes Foto, das das Werkzeug einmal geladen hat
   oder als Seitenfoto kennt, liegt danach entschlüsselt bereit (img.decode), je Ruhepause eines, nur wenn gerade kein Wechsel läuft. */
const VORBILD = new Map();
function vorbilder() {
  if (vorbilder.an || !Z.info) return; vorbilder.an = true;
  const dpr = devicePixelRatio > 1.4, liste = [];
  const dazu = u => { if (u && !VORBILD.has(u) && /\.(webp|jpe?g|png|avif)(\?|$)/i.test(u)) { VORBILD.set(u, null); liste.push(u); } };
  (Z.info.website || []).forEach(b => { const f = b.foto_gross || b.foto; if (!f) return; dazu(bild(f)); if (/-1200\.webp$/.test(f)) dazu(bild(f).replace(/-1200\.webp$/, dpr ? '-800.webp' : '-480.webp')); });
  if (Z.info.startfoto) { dazu(bild('assets/bild/' + Z.info.startfoto + '-1200.webp')); dazu(bild('assets/bild/' + Z.info.startfoto + '-1800.webp')); }   // Startfoto aus der Beschreibung (kleid.foto)
  const sieh = () => performance.getEntriesByType('resource').forEach(e => { if (e.initiatorType === 'img' || e.initiatorType === 'css' || e.initiatorType === 'other') dazu(e.name); });
  const naechstes = () => {
    if (performance.now() - (window.__wsWechsel || -1e9) < 700) return setTimeout(naechstes, 300);   // nie während Ausblenden und Bau
    sieh(); const u = liste.shift(); if (!u) return setTimeout(naechstes, 3000);
    const i = new Image(); i.decoding = 'async'; i.src = u; VORBILD.set(u, i);
    (i.decode ? i.decode() : Promise.resolve()).catch(() => {}).then(() => setTimeout(naechstes, 40));   // entschlüsselt wird ausserhalb des Hauptfadens
  };
  setTimeout(naechstes, 1200);
}
function dxLeistePlatz() {
  const l = $('#ws-leiste'); if (!l || dxLeistePlatz.an) return; dxLeistePlatz.an = true;
  const wurzel = document.documentElement;
  const miss = () => {
    const q = l.getBoundingClientRect(), fest = getComputedStyle(l).position === 'fixed' && q.height;
    const platz = fest ? Math.ceil(innerHeight - q.top) + 'px' : '0px';
    if (wurzel.style.getPropertyValue('--dx-leiste') !== platz) wurzel.style.setProperty('--dx-leiste', platz);
  };
  /* Oberchat 06.12.2026 (Robert: «verdeckt nie eine Überschrift», auch direkt nach dem Sprung): die Leiste hat ihr eigenes Band unten. Darin liegt ein Stück
     des Hintergrunds (gleiches Bild, gleiche Lage wie .dx-bg), der Inhalt endet darüber, in jeder Scrolllage. Geht die Leiste beim Runterscrollen weg, geht das Band mit. */
  if (!$('.dx-band')) document.body.append(el('div', { class: 'dx-band', 'aria-hidden': 'true' }, el('i', { class: 'dx-bg' }), el('i', { class: 'dx-band__v' })));   // dieselbe Hintergrund-Ebene (.dx-bg) und derselbe Verlauf wie die Seite
  if (window.ResizeObserver) new ResizeObserver(() => requestAnimationFrame(miss)).observe(l);
  addEventListener('resize', miss, { passive: true }); miss();
}
function dxLeiste() {
  const l = leere($('#ws-leiste')), s = Z.stand, n = offenZahl(), a = aend().length + eigenZahl('wartet'), gesp = !n && Z.gesp > Date.now(), st = dxStand();
  l.classList.add('dx-wleist', 'dx-p');
  const sp = dxWk(gesp ? 'Saved' : 'Save', gesp ? 'check' : 'speichern', n ? 'wartet' : '', { id: 'ws-speichern', 'data-ws-lage': n ? 'offen' : gesp ? 'gespeichert' : 'ruhig', onclick: speichern });
  sp.lastChild.id = 'ws-speichern-text';
  l.append(el('div', { class: 'dx-wleist__t' }, el('span', { class: 'dx-stp' }, el('i', { class: 'dx-pt ' + st.p }), el('b', {}, st.t)),
      el('small', DE24 && !n && !a && s.zuletzt && s.zuletzt.notiz ? { 'data-sprache-nicht': '' } : {}, n ? 'Save puts them in the draft. Only what you publish appears on the website.' : a ? 'Saved. Not on the website yet.' + (s.fehlt ? ' ' + mz(s.fehlt, 'translation missing', 'translations missing') + '.' : '') : (s.zuletzt && s.zuletzt.notiz ? NOTIZ + s.zuletzt.notiz + ' · ' : '') + (DE24 ? 'Cmd + S speichert' : 'Cmd + S saves'))),
    el('div', { class: 'dx-wr' }, sp,
      fn('leiste_klar') && !(a || n) ? null : dxWk('Draft & compare', 'vergleich', '', { id: 'ws-vgl', disabled: !(a || n), onclick: () => geh(vglZiel()) }),   // Fehlerbuch: ohne Entwurf keine ausgegrauten Knöpfe
      fn('leiste_klar') && !(a && !n) ? null : dxWk('Publish', 'senden', 'gold', { id: 'ws-raus', disabled: !(a && !n), title: n ? 'Save first' : null, onclick: veroeffentlichen })));
  dxSpiegel(); dxLeistePlatz(); vorbilder();
}
/* Fund 09.12.2026 (Gesamtprüfung der Wege): ohne Namen des Startfotos (Beschreibung noch nicht geladen) kein Weg «assets/bild/-1200.webp», sondern keiner */
const startBild = g => (Z.info && Z.info.startfoto) ? bild('assets/bild/' + Z.info.startfoto + '-' + g + '.webp') : '';
function dxFoto(b) { return b && b.foto_gross ? bild(b.foto_gross) : startBild(1200); }   // 1200 gibt es von jedem Foto (1800 nicht, z. B. b09)
function dxStart() {
  const m = leere($('#ws-mitte')), i = Z.info, ae = aend(), erster = 'b:' + i.website[0].key;
  const ZIEL = { text: erster, foto: erster, angaben: 'angaben', hinweis: 'hinweis', zahlen: 'angaben', verlauf: 'verlauf' };
  const namen = i.website.map(b => b.name);
  m.append(dxKopf({ mono: wnameW() + ' · ' + i.name, h: wnameW(), foto: startBild(1800),
    satz: mz(namen.length, 'page', 'pages').replace(/^\d+/, x => ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'][+x] || x) + ': ' + namen.slice(0, -1).join(', ') + ' and ' + namen[namen.length - 1] + '. Click a text or a photo on a page to change it.' }));
  const oft = el('div', { class: 'dx-wof dx-c6' }, (DXC.oft || []).filter(o => ZIEL[o[4]] && (ZIEL[o[4]].startsWith('b:') || ansichtName(ZIEL[o[4]]))).map(o =>
    el('button', { type: 'button', class: 'dx-o2 dx-p', 'data-gehe': ZIEL[o[4]], onclick: () => geh(ZIEL[o[4]]) },
      el('span', { class: 'dx-o2b' }, el('span', { class: 'dx-zb' }, el('img', { src: bild('assets/bild/' + o[3] + '-480.webp'), alt: '', decoding: 'async' }))), /* dx-zb: Foto als Bild, zoomt mit seinem Verlauf (Zoom 07.12.2026, dash-eigen.css) */ el('span', { class: 'dx-o2i', html: dic(o[0]) }), el('b', {}, o[1]), el('i', {}, o[2]))));
  const seiten = el('div', { class: 'dx-wsk dx-c3' + (i.website.length === 5 ? ' dx-wsk--5' : i.website.length === 7 ? ' dx-wsk--7' : '') }, i.website.map(b => {
    const c = (DXC.seiten || {})[b.key] || ['web'], wart = ae.filter(x => b.seiten.some(s => s.datei === x.seite)).length;
    return el('button', { type: 'button', class: 'dx-sk dx-p', title: b.satz, 'data-ws-bk': b.key, 'data-gehe': 'b:' + b.key, onclick: () => geh('b:' + b.key) },
      el('span', { class: 'dx-skb' }, el('span', { class: 'dx-zb' }, el('img', { src: bild(b.foto_gross || b.foto).replace(/-1200\.webp$/, '-480.webp'), srcset: `${bild(b.foto_gross || b.foto).replace(/-1200\.webp$/, '-480.webp')} 1x, ${bild(b.foto_gross || b.foto).replace(/-1200\.webp$/, '-800.webp')} 2x`, alt: '', decoding: 'async' }))),   // Karte 346 px breit: 480 am normalen, 800 am Retina-Schirm (LEISTUNG.md Regel 7)
      el('span', { class: 'dx-ski', html: dic(c[0]) }),
      el('span', { class: 'dx-skt' }, el('b', {}, b.name), el('i', { 'data-dx-abschn': b.seiten[0].datei }, wart ? mz(wart, 'change', 'changes') + ' waiting' : mz(b.seiten.length, 'page', 'pages')),
        el('em', { class: 'dx-mlink', html: c[1] ? dic('menu', 'dx-mi') + E_(c[1]) : dic('stift', 'dx-mi') + 'Texts &amp; photos' })),
      el('span', { class: 'dx-skp', html: dpf() }));
  }));
  m.append(dxSt('stift', 'Often used', 'The jobs that come up most often'), oft, dxSt('web', 'Pages', 'Each page with its photo'), seiten);
  // Abschnitte je Seite zählen (Fassung 1: «12 sections»): echte Abschnitte der Seite, ohne Kopf, Fuss und übrige Texte
  i.website.forEach(b => ruf('GET', X('seite/' + HAUS + '/' + encodeURIComponent(b.seiten[0].datei))).then(v => {
    const n = v.gruppen.filter(g => g.h && !g.fest).length, ort = $(`[data-dx-abschn="${b.seiten[0].datei}"]`, m);
    const wart = ae.filter(x => b.seiten.some(s => s.datei === x.seite)).length;
    if (ort && n) ort.textContent = mz(n, 'section', 'sections') + (wart ? ' · ' + wart + ' waiting' : '');
  }).catch(() => { /* Zahl bleibt bei «1 page» */ }));
  /* Robert 05.12.2026 (über den Control-panel-Chat): «Können wir den Bereich irgendwie nochmal übersichtlicher gestalten?» Statt vier Tafeln mit Erklärungen
     und einem Formular: eine Karte, je Angabe eine Zeile mit Symbol, dem Wert, wie er heute gilt, wo er steht, und «Edit». Ein Klick führt in den Bereich. */
  const liste = el('div', { class: 'dx-ue', 'data-dx-karte': 'ueberall' });
  const zeile = (ic, name, wert, wo, ziel, art, roh) => el('button', { type: 'button', class: 'dx-ue__z' + (art ? ' dx-ue__z--' + art : ''), 'data-gehe': ziel, onclick: () => geh(ziel) },
    el('span', { class: 'dx-ue__ic', html: dic(ic) }), el('span', Object.assign({ class: 'dx-ue__t' }, roh ? { 'data-sprache-nicht': '' } : {}), el('i', {}, name), el('b', {}, wert || '–')),
    el('span', Object.assign({ class: 'dx-ue__wo' }, roh ? { 'data-sprache-nicht': '' } : {}), wo), el('span', { class: 'dx-ue__los', html: '<span>Edit</span>' + dic('pfeil', 'dx-mi') }));
  const fuellen = a => {
    leere(liste);
    const orte = dxOrte(a);
    if (i.angaben && a && orte.length) orte.forEach(x => {   // KINILAW: je Standort eine Zeile mit den Zeiten, eine mit Telefon und Adresse
      if (x.auf && x.zu) liste.append(zeile('uhr', x.o.name + ' · Öffnungszeiten', 'Täglich ' + uhrText(x.auf.wert, x.zu.wert), 'Seite ' + x.o.name, 'angaben', '', true));
      if (x.tel || x.adr) liste.append(zeile('pin', x.o.name + ' · Telefon und Adresse', [x.tel && x.tel.wert, x.adr && x.adr.wert].filter(Boolean).join(' · '), 'Seite ' + x.o.name, 'angaben', '', true));
    });
    else if (i.angaben && a && DE24 && i.stunden_name) {   // TIDE 13.12.2026: ein Ort; Zeiten der Bar am Steg; Telefon und Adresse leer, bis das Haus sie einträgt
      const wo_ = x => !x.wert && x.leer ? 'Not on the website yet' : x.seiten >= i.seiten.length ? 'All ' + x.seiten + ' pages' : mz(x.seiten, 'page', 'pages');
      if (a.telefon) liste.append(zeile('tel', 'Phone number', a.telefon.wert || 'Not entered yet', wo_(a.telefon), 'angaben', a.telefon.wert ? '' : 'aus'));
      if (a.adresse) liste.append(zeile('pin', 'Address', a.adresse.wert || 'Not entered yet', wo_(a.adresse), 'angaben', a.adresse.wert ? '' : 'aus'));
      if (a.auf && a.zu) liste.append(zeile('uhr', i.stunden_name + ' · Öffnungszeiten', 'Täglich ' + barZeit(a.auf.wert, a.zu.wert), 'Auf ' + Math.max(a.auf.seiten, a.zu.seiten) + ' Seiten', 'angaben', '', true));
    }
    else if (i.angaben && a) {
      if (a.telefon) liste.append(zeile('tel', 'Phone', a.telefon.wert, 'All ' + a.telefon.seiten + ' pages', 'angaben'));
      if (a.adresse) liste.append(zeile('pin', 'Address', a.adresse.wert, 'All ' + a.adresse.seiten + ' pages', 'angaben'));
      if (a.auf && a.zu) liste.append(zeile('uhr', 'Opening hours', 'Daily ' + dxStunden(a), 'All ' + Math.max(a.auf.seiten, a.zu.seiten) + ' pages', 'angaben'));
    }
    if (i.hinweis) {
      const h = (Z.offen.hinweis || Z.stand.daten.hinweis || {}), an = !!h.an && !!(h.text || '').trim();
      liste.append(zeile('megafon', 'Notice for guests', an ? h.text : 'Off', an ? (h.von || h.bis ? [h.von ? 'from ' + datumZeigen(h.von) : '', h.bis ? 'until ' + datumZeigen(h.bis) : ''].filter(Boolean).join(' ') : 'On every page') : 'Guests see nothing', 'hinweis', an ? 'an' : 'aus'));
    }
    const z = Z.stand.zuletzt;
    liste.append(zeile('verlauf', 'The website', z ? 'Published ' + tag(z.zeit) : 'As built', ae.length ? mz(ae.length, 'change', 'changes') + ' in the draft' : 'Nothing waiting', 'verlauf'));
  };
  fuellen(dxAng);
  if (i.angaben) dxAngaben(true).then(a => { if (a) fuellen(a); });
  m.append((i.standorte || []).length ? dxSt('uhr', 'At a glance', 'What applies right now') : dxSt('uhr', 'On every page', 'What applies everywhere right now'), el('section', { class: 'dx-p dx-ue__k' }, liste));
}
function dxSeitenReiter() {   // Fassung 17: alle Seiten der Website als Reiter mit ihrem Foto
  return el('nav', { class: 'dx-reiter dx-p' + (Z.info.website.length === 5 ? ' dx-reiter--5' : Z.info.website.length === 7 ? ' dx-reiter--7' : ''), 'aria-label': 'Pages of the website' }, Z.info.website.map(b => {
    const an = Z.ansicht === 'b:' + b.key;
    return el('button', { type: 'button', class: 'dx-rt' + (an ? ' dx-an' : ''), 'aria-current': an ? 'page' : null, 'data-ws-seite-reiter': b.key, onclick: () => geh('b:' + b.key) },
      el('img', { src: bild(b.foto), alt: '', decoding: 'async' }), el('span', {}, b.name));
  }));
}

// ---------------------------------------------------------------- Vorschau: die Seite des Hauses im Rahmen
/* Robert 01.12.2026: Die Vorschau füllt ihren Platz ganz aus (kein Leerraum darunter), die Website darin rechnet ihre Höhen aber wie auf einem
   echten Bildschirm 1440 × 900. Sonst wird der Hero (100svh) so hoch wie das ganze Vorschaufenster. Ein kleines Skript in der Vorschau-Seite
   setzt jede Angabe in vh/svh/lvh/dvh auf diese Höhe um; am Handy bleibt alles, wie es ist. Nur die Vorschau, die Website selbst bleibt unberührt. */
const VH_RECHNER = 900;
function mitHoehe(html, H) {
  /* Je Stilblatt der Seite mit vh-Angaben eine Kopie mit festen Höhen daneben; umgeschaltet wird nur, welches der beiden gilt (am Handy das Original). */
  const sk = '<script>(function(){var P=[],U=/url\\(\\s*["\']?([^"\')]+)["\']?\\s*\\)/g,V=/(-?[\\d.]+)[sld]?vh/g;'
    + 'for(var k=0;k<document.styleSheets.length;k++){var sh=document.styleSheets[k],t="";try{var rs=sh.cssRules;for(var i=0;i<rs.length;i++)t+=rs[i].cssText+"\\n"}catch(e){continue}'
    + 'if(!/\\d[sld]?vh/.test(t)||!sh.ownerNode)continue;var b=sh.href||document.baseURI;t=t.replace(U,function(m,u){try{return "url(\\""+new URL(u,b).href+"\\")"}catch(e){return m}});'
    + 'var st=document.createElement("style");st.setAttribute("data-ws-hoehe","");sh.ownerNode.parentNode.insertBefore(st,sh.ownerNode.nextSibling);P.push([sh,st,t])}'
    + 'window.__wsHoehe=function(H){P.forEach(function(p){if(H){p[1].textContent=p[2].replace(V,function(m,n){return (n*H/100)+"px"});p[0].disabled=true}else{p[1].textContent="";p[0].disabled=false}})};'
    + 'window.__wsHoehe(' + (H || 0) + ');})();<\/script>';
  return html.includes('</head>') ? html.replace('</head>', sk + '</head>') : sk + html;
}
function vorschau(zustand, seite, sprache, kopfzeile) {
  const frame = el('iframe', { title: (zustand === 'vorher' ? 'Published: ' : zustand === 'nachher' ? 'Draft: ' : 'Preview: ') + seite, 'data-ws-frame': zustand,
    sandbox: 'allow-same-origin allow-scripts' });   // bureau-F39: die Vorschau darf das Werkzeug nicht wegführen, keine Fenster, Formulare oder Downloads öffnen
  const lage = el('div', { class: 'ws-vorschau__lage' }, el('span', { class: 'ws-mono' }, 'Loading page …'));
  const rahmen = el('div', { class: 'ws-rahmen' }, frame, lage);
  const k = el('section', { class: 'ws-vorschau' + (DX ? ' dx-wfl dx-p' : ''), 'aria-label': 'Page preview' }, kopfzeile || null,
    DX ? el('div', { class: 'dx-flbar' }, el('i'), el('i'), el('i'), el('span', {}, (Z.info.seiten.find(x => x.datei === seite) || {}).name || seite),
      el('a', { href: Z.info.online + seite, target: '_blank', rel: 'noopener', html: 'Open full size ' + dic('pfeil', 'dx-mi') })) : null, rahmen);
  const v = { k, frame, zustand, seite, sprache, bereit: false, nach: null, lauf_: 0 };
  v.passe = () => {
    const handy = schmal() || Z.breite === 'handy';
    rahmen.classList.toggle('ws-rahmen--handy', handy && !schmal());
    /* Fund bureau-F13 (Prüfung 07.12.2026, Korrekturliste bureau-011): am Computer zeigt der Rahmen die Website wie auf einem Bildschirm 1440 × 900.
       Der Rahmen bekommt dafür das Seitenverhältnis 1440 : 900 (vorher 1440 × 1513: unter dem Hero stand schon der nächste Abschnitt).
       Ausnahme: die Vorschau neben dem Hinweis (.ws-hl) füllt weiter die Höhe ihrer Spalte. */
    const fest = !handy && !rahmen.closest('.ws-hl');
    if (fest) { const hh = Math.round(rahmen.clientWidth * VH_RECHNER / 1440) + 'px'; if (rahmen.style.height !== hh) { rahmen.style.height = hh; rahmen.style.minHeight = '0'; } }
    else if (rahmen.style.height) { rahmen.style.height = ''; rahmen.style.minHeight = ''; }
    const b = rahmen.clientWidth, h = rahmen.clientHeight;
    if (!b || !h) return;
    const m = handy ? 1 : Math.min(1, b / 1440);
    frame.style.width = (handy ? b : 1440) + 'px';
    frame.style.height = Math.round(h / m) + 'px';
    frame.style.transform = m === 1 ? 'none' : 'scale(' + m + ')';
    try { if (frame.contentWindow && frame.contentWindow.__wsHoehe) frame.contentWindow.__wsHoehe(handy ? 0 : VH_RECHNER); } catch (e) { /* ohne Anpassung */ }
  };
  v.sende = d => { if (frame.contentWindow) frame.contentWindow.postMessage(d, location.origin); };   // bureau-F39 (Teil): nur an eine Vorschau in der Herkunft des Werkzeugs, nie an eine Seite, auf die die Vorschau weitergeführt hat
  v.farben = () => { const c = getComputedStyle(document.documentElement); v.sende({ ws: 'farben', a: c.getPropertyValue('--strich').trim(), p: c.getPropertyValue('--punkt').trim() }); };
  v.lade = async halten => {
    const y = halten && frame.contentWindow ? frame.contentWindow.scrollY : 0;
    const lauf = ++v.lauf_;
    lage.hidden = false;
    let a;
    try { a = await ruf('GET', X(['vorschau', HAUS, v.zustand, v.sprache, v.seite].map(encodeURIComponent).join('/'))); } catch (e) { lage.firstChild.textContent = e.fehler || 'The page cannot be loaded.'; fehler(e); return; }
    if (lauf !== v.lauf_) return;
    v.bereit = false;
    await new Promise(fertig => { v.geladen = () => { v.bereit = true; lage.hidden = true; v.farben(); offenInVorschau(v); if (y) v.sende({ ws: 'oben', y }); fertig(); }; frame.srcdoc = mitHoehe(a.html, schmal() || Z.breite === 'handy' ? 0 : VH_RECHNER); setTimeout(fertig, 9000); });
    if (v.nach) { const f = v.nach; v.nach = null; f(); }
    if (v.immerNach) v.immerNach();   // nach jedem Laden (Notice: Band der Eingabe wieder oben auf der Seite)
  };
  requestAnimationFrame(() => { v.passe(); v.lade(false); });
  if (window.ResizeObserver) new ResizeObserver(() => requestAnimationFrame(v.passe)).observe(rahmen);   // Grössenänderungen der Vorschau erst im nächsten Bild schreiben, ausserhalb des Beobachters
  return v;
}
/* Fund bureau-F03 (Prüfung 07.12.2026, Korrekturliste alle-097): zurückgeholte, noch nicht gespeicherte Eingaben (Z.offen) stehen nach dem Laden auch in
   der Vorschau, nicht nur in der Liste rechts. Jede Text-Eingabe dieser Seite geht nach jedem Laden als «tippe» in den Rahmen. */
function offenInVorschau(v) {
  if (v.zustand !== 'entwurf' || (v.sprache && v.sprache !== 'de')) return;
  Object.values(Z.offen || {}).forEach(op => {
    if (!op || op.art !== 'text' || typeof op.neu !== 'string') return;
    (op.orte && op.orte.length ? op.orte : [{ seite: op.seite, n: op.n }]).forEach(o => { if ((o.seite || op.seite) === v.seite) v.sende({ ws: 'tippe', h: op.h, n: o.n, html: op.neu }); });
  });
}
window.addEventListener('message', ev => {
  const d = ev.data || {}, v = Z.vs.find(x => x.frame.contentWindow === ev.source) || (d.ws === 'geladen' ? [...PARK.values()].flatMap(e => e.vs).find(x => x.frame.contentWindow === ev.source) : null);   // geparkte Vorschau lädt in Ruhezeit nach
  if (!v || !d.ws) return;
  if (d.ws === 'text' || d.ws === 'bild' || d.ws === 'gehe' || d.ws === 'klick') gesperrtZu();
  if (d.ws === 'kopie') { const kp = ((Z.stand && Z.stand.daten && Z.stand.daten.kopien) || []).find(k => k.id === d.id); if (kp) { if (kp.abschnitt) abschnittFenster(kp.seite, { h: kp.h, n: kp.n }, kp); else kopieFenster({ seite: kp.seite, h: kp.h, n: kp.n, texte: kp.texte, foto: kp.foto }, kp); } return; }
  if (d.ws === 'geladen') { if (v.geladen) v.geladen(); }
  else if (d.ws === 'text') zeileOeffnen(d.h, d.n);   // Gerichte erkennt oeffne() am Posten und öffnet «Change the dish»
  else if (d.ws === 'bild') bildFenster({ seite: v.seite, b: d.b, n: d.n });
  else if (d.ws === 'zu') { gerichtZu(d.t, d.um, kartenZiel(d.wo, v.seite)).then(g => g ? gerichtFenster(g) : gesperrt(d.werkzeug)); }
  else if (d.ws === 'gehe' && Z.ansicht.startsWith('b:')) { const b = bereichVon(d.seite); if (b) geh('b:' + b.key, { seite: d.seite }); }
});
window.addEventListener('resize', () => Z.vs.forEach(v => v.passe()));
// Robert 03.12.2026: «Open Menus & price lists» öffnet die Karte, aus der der Klick kam (Menus kennt #<karte> in der Adresse).
function kartenZiel(wo, seite) {
  const da = new Set(wo || []);
  const z = (Z.info.karten_ziele || []).find(r => (!r.seite || r.seite === seite) && (!r.wo || r.wo.split(',').some(t => da.has(t.trim()))));
  return z ? z.karte : '';
}
function kartenKasten(seite, k) {   // im Textfeld und im Fotofenster: «Add another … like this», «Remove this …», die schon angelegten neuen
  const art = k.tag === 'li' ? 'line' : k.tag === 'figure' ? 'picture' : 'card';
  return el('div', { class: 'ws-kk' },
    el('p', { class: 'ws-kk__kopf', html: dic('plus', 'dx-ico') + '<span>This ' + art + ' is one of ' + k.zahl + ' in its row' + (k.kopien.length ? ', plus ' + mz(k.kopien.length, 'new one', 'new ones') : '') + '.</span>' }),
    ...k.kopien.map(kp => el('div', { class: 'ws-kk__z' }, el('span', {}, (kp.texte || []).filter(Boolean).join(' · ') || 'New ' + art),
      link('Edit', () => kopieFenster(Object.assign({ seite }, k), kp)), link('Remove', () => sende([{ art: 'kopie', id: kp.id, weg: true, seite }], { titel: 'Removed' })))),
    el('div', { class: 'ws-kk__kn' },
      el('button', { type: 'button', class: 'ws-taste ws-zs__dazu', html: dic('plus', 'dx-ico') + '<span>Add another ' + art + ' like this</span>', onclick: () => kopieFenster(Object.assign({ seite }, k), null) }),
      link(k.aus ? 'Show this ' + art + ' again' : 'Remove this ' + art, () => { fensterSchliessen?.(); sende([{ art: 'aus', seite, h: k.h, n: k.n, an: !k.aus }], { titel: k.aus ? 'Visible again' : 'Removed from the page' }); })));
}
// ---------------------------------------------------------------- Neue Karte wie diese (Robert 05.12.2026, über den Oberchat)
async function kopieFenster(k, kp) {
  /* k: Vorlage-Karte {seite, h, n, tag, texte, foto}; kp: schon angelegte neue Karte (ändern) oder null (neu). Texte in der Reihenfolge der Vorlage,
     Foto aus den Fotos der Website (wie «Change photo»). Speichern legt die Karte in den Entwurf; sie steht direkt hinter der Vorlage. */
  const art = k.tag === 'li' ? 'line' : k.tag === 'figure' ? 'picture' : 'card';
  const muster = k.texte || [];
  const felder = muster.map((t, i) => { const lang_ = (t || '').length > 60; const f = el(lang_ ? 'textarea' : 'input', Object.assign({ id: 'ws-kp-' + i, placeholder: kurz(t || '', 80), autocomplete: 'off' }, lang_ ? { rows: 2 } : { type: 'text' })); f.value = kp ? ((kp.texte || [])[i] || '') : ''; return f; });
  let foto = kp ? (kp.foto || '') : '';
  const wahl = el('div', { class: 'ws-kp__fotos' });
  if (k.foto) {
    try { if (!Z.fotos) Z.fotos = await ruf('GET', X('fotos/' + HAUS)); } catch (e) { /* ohne Fotowahl */ }
    (Z.fotos ? Z.fotos.fotos : []).forEach(f => wahl.append(el('button', { type: 'button', class: 'ws-kp__foto', 'aria-pressed': f.b === foto ? 'true' : 'false', title: f.alt,
      onclick: ev => { foto = f.b; wahl.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === ev.currentTarget ? 'true' : 'false')); } }, el('img', { src: bild(f.klein), alt: '', decoding: 'async' }))));
  }
  const warn = el('p', { class: 'ws-ang__warn', role: 'alert', hidden: true });
  const inhalt = el('div', { class: 'ws-form ws-kp' },
    el('p', { class: 'ws-klein' }, 'It shows right after the ' + art + ' you clicked, in the same style. Grey text in a field shows what the first ' + art + ' says there.'),
    ...felder.map((f, i) => el('div', { class: 'feld' }, el('label', { for: f.id }, muster.length > 1 ? 'Text ' + (i + 1) : 'Text'), f)),
    k.foto ? el('div', { class: 'feld' }, el('span', {}, 'Photo'), wahl) : null, warn);
  fenster(kp ? 'Change the' : 'New', art, inhalt, [
    { text: 'Cancel' },
    kp ? { text: 'Remove', tun: async zu => { zu(); await sende([{ art: 'kopie', id: kp.id, weg: true, seite: k.seite }], { titel: 'Removed' }); } } : null,
    { text: kp ? 'Save' : 'Add ' + art, haupt: true, tun: async zu => {
      const texte = felder.map(f => f.value.trim());
      if (felder.length && !texte.some(Boolean)) { warn.hidden = false; warn.textContent = 'Write at least one text.'; return; }
      if (k.foto && !foto) { warn.hidden = false; warn.textContent = 'Pick a photo for the new ' + art + '.'; return; }
      if (await sende([{ art: 'kopie', id: kp ? kp.id : '', seite: k.seite, h: k.h, n: k.n, texte, foto }], { titel: kp ? 'Saved' : 'Added' })) zu();
    } }], { name: 'kopie' });
  kopieRaster();
}

// ---------------------------------------------------------------- Liste der Seiten neu holen (nach Rückgängig)
/* Robert 06.12.2026 (über den Oberchat): «Add a page like this», «Rename/Remove this page» und die Seitenreihe daneben sind entfernt.
   Die Liste kommt ohne Fotoordner (basis); er wird wie beim Start daraus gesetzt, sonst beginnt jede Fotoadresse mit «undefined» (kaputte Bilder, Kopffoto weg). */
async function infoNeu() { try { const i = await ruf('GET', X('haus/' + HAUS)); i.basis = i.online.replace(/online\/$/, 'grundlage/'); Z.info = i; parkLeeren(); } catch (e) { /* alte Liste bleibt */ } }

// ---------------------------------------------------------------- Neuer Abschnitt wie dieser (Robert 05.12.2026, über den Oberchat)
/* «Julie kann der Website einen neuen Abschnitt hinzufügen (aus den Abschnitts-Arten, die die Website schon hat, im Aussehen der Website, mit eigenen
   Texten und Fotos) … Beides auch wieder entfernen.» Der neue Abschnitt ist der Aufbau des gewählten Abschnitts mit eigenen Texten und Fotos und steht
   direkt dahinter. Das Fenster beginnt mit den Texten und Fotos der Vorlage; Julie ändert, was anders sein soll. */
function abschnittKopien(seite, g) { return ((Z.stand && Z.stand.daten && Z.stand.daten.kopien) || []).filter(k => k.abschnitt && k.seite === seite && k.h === g.h && k.n === g.n); }
function abschnittFuss(seite, g) {
  const neue = abschnittKopien(seite, g);
  return el('div', { class: 'ws-gr__fuss ws-ab' },
    ...neue.map(kp => el('div', { class: 'ws-kk__z' }, el('span', {}, 'New section after this one: ' + kurz((kp.texte || []).find(Boolean) || 'without text', 60)),
      link('Edit', () => abschnittFenster(seite, g, kp)), link('Remove', () => sende([{ art: 'kopie', id: kp.id, weg: true, seite }], { titel: 'Removed' })))),
    el('div', { class: 'ws-ab__kn' },
      g.aus ? null : el('button', { type: 'button', class: 'ws-taste ws-zs__dazu', html: dic('plus', 'dx-ico') + '<span>Add a section like this</span>', onclick: () => abschnittFenster(seite, g, null) }),
      link(g.aus ? 'Show section again' : 'Hide whole section', () => sende([{ art: 'aus', seite, h: g.h, n: g.n, an: !g.aus }], { titel: g.aus ? 'Visible again' : 'Hidden' }))));
}
async function abschnittFenster(seite, g, kp) {
  let b;
  try { b = await ruf('GET', X('block/' + HAUS + '/' + encodeURIComponent(seite) + '/' + g.h + '/' + g.n)); }
  catch (e) { fehler(e); return; }
  try { if (!Z.fotos) Z.fotos = await ruf('GET', X('fotos/' + HAUS)); } catch (e) { /* ohne Fotowahl */ }
  const alle = Z.fotos ? Z.fotos.fotos : [], klein = key => (alle.find(f => f.b === key) || {}).klein;
  const felder = b.texte.map((t, i) => { const lang_ = (t || '').length > 60; const f = el(lang_ ? 'textarea' : 'input', Object.assign({ id: 'ws-ab-' + i, autocomplete: 'off' }, lang_ ? { rows: 2 } : { type: 'text' }));
    f.value = kp ? ((kp.texte || [])[i] || '') : (t || ''); return f; });
  const fotos = b.fotos.map((f, i) => (kp ? ((kp.fotos || [])[i] || (i === 0 ? kp.foto : '')) : '') || f);
  let aktiv = 0;
  const n = b.fotos.length, spalten = n <= 6 ? n : n % 4 === 0 ? 4 : n % 3 === 0 ? 3 : n % 5 === 0 ? 5 : 4;   // nie eine halb leere Reihe
  const plaetze = el('div', { class: 'ws-ab__plaetze', 'data-spalten': spalten, 'data-spalten-schmal': spalten === 4 ? 2 : Math.min(spalten, 3) }), wahl = el('div', { class: 'ws-kp__fotos' });
  const zeichne = () => {
    leere(plaetze).append(...fotos.map((f, i) => el('button', { type: 'button', class: 'ws-ab__platz', 'aria-pressed': i === aktiv ? 'true' : 'false', 'aria-label': 'Photo ' + (i + 1),
      onclick: () => { aktiv = i; zeichne(); } }, klein(f) ? el('img', { decoding: 'async', src: bild(klein(f)), alt: '' }) : null, el('small', {}, 'Photo ' + (i + 1)))));
    wahl.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x.dataset.b === fotos[aktiv] ? 'true' : 'false'));
    if (plaetze.isConnected) kopieRaster();
  };
  alle.forEach(f => wahl.append(el('button', { type: 'button', class: 'ws-kp__foto', 'data-b': f.b, title: f.alt, onclick: () => { fotos[aktiv] = f.b; zeichne(); } },
    el('img', { src: bild(f.klein), alt: '', decoding: 'async' }))));
  zeichne();
  const warn = el('p', { class: 'ws-ang__warn', role: 'alert', hidden: true });
  const inhalt = el('div', { class: 'ws-form ws-kp ws-ab__form' },
    el('p', { class: 'ws-klein' }, 'The new section shows right after “' + kurz(g.titel || b.texte.find(Boolean) || 'this section', 50) + '”, in the same style. It starts with the texts and photos of that section: change what should be different.'),
    ...felder.map((f, i) => el('div', { class: 'feld' }, el('label', { for: f.id }, 'Text ' + (i + 1)), f)),
    fotos.length ? el('div', { class: 'feld' }, el('span', {}, fotos.length > 1 ? 'Photos · pick a spot, then a photo below' : 'Photo'), plaetze, wahl) : null, warn);
  fenster(kp ? 'Change the' : 'New', 'section', inhalt, [
    { text: 'Cancel' },
    kp ? { text: 'Remove', tun: async zu => { zu(); await sende([{ art: 'kopie', id: kp.id, weg: true, seite }], { titel: 'Removed' }); } } : null,
    { text: kp ? 'Save' : 'Add section', haupt: true, tun: async zu => {
      const texte = felder.map(f => f.value.trim());
      if (felder.length && !texte.some(Boolean)) { warn.hidden = false; warn.textContent = 'Write at least one text.'; return; }
      if (await sende([{ art: 'kopie', id: kp ? kp.id : '', seite, h: g.h, n: g.n, texte, fotos, abschnitt: true }], { titel: kp ? 'Saved' : 'Section added' })) zu();
    } }], { name: 'abschnitt' });
  kopieRaster();
}

// ---------------------------------------------------------------- Gerichte von überall ändern (Robert 05.12.2026)
/* «Wieso kann ich denn nicht einfach von überall alles anpassen? Und wenn ich jetzt von einem Bagel den Preis anpasse, dann wird an allen anderen Stellen
   auf den PDF-Dateien, auf der Website, überall … mit angepasst … Das kann ich vorher nochmal bestätigen …» Ein Klick auf Name, Preis oder Beschreibung
   eines Gerichts (auch in den Karten von Menus) öffnet «Change the dish». Das Fenster nennt alle Stellen (PDF, Seiten der Website); «Change everywhere»
   schreibt in den Entwurf von Menus (eine Quelle, Schnittstelle von Menus: gerichte, stellen, gericht). Veröffentlichen in Menus zieht PDF und Website nach. */
const KARTE_API = '/tide-werkbank/werkzeuge/_werkzeuge/carte/api/';
let gerichteListe = null;
async function karteRuf(methode, weg, daten) {
  let r, j = null;
  try {
    r = await fetch(KARTE_API + weg, { method: methode, cache: 'no-store', body: daten ? JSON.stringify(daten) : undefined,
      headers: Object.assign(daten ? { 'Content-Type': 'application/json' } : {}, { 'X-Carte-Wer': encodeURIComponent(wer() || 'Edit website'), 'X-Carte-Rolle': 'service' }) });
    try { j = await r.json(); } catch (e) { /* keine lesbare Antwort */ }
  } catch (e) { throw { fehler: wname('karten') + ' is not answering.' }; }
  if (!r.ok || !j) throw { fehler: (j && j.fehler) || wname('karten') + ' is not answering (' + r.status + ').' };
  return j;
}
const gNorm = t => String(t || '').toLowerCase().replace(/\([^)]*\)/g, '').replace(/[^a-z0-9&]+/g, ' ').trim();
const gZahlen = t => (String(t || '').match(/\d+/g) || []).join(' ');
const gerichtEuro = g => Z.info.preis_zeichen === '€' || g.karte === 'hamburg';
const kartenNameDE = () => deT('Menus & price lists');
const websiteNameDE = () => deT(wnameW());
function gerichtPreis(wert, euro) {
  const m = (euro ? /^(\d{1,5})(?:[,.](\d{1,2}))?$/ : /^(\d{1,5})$/).exec(wert.trim());
  return m ? m[1] + (m[2] && Number(m[2]) ? ',' + m[2].padEnd(2, '0') : '') : null;
}
const preisHinweis = euro => euro ? 'Enter a price such as 11,50.' : 'A price has only digits, for example 290.';
async function gerichtZu(t, um, karte) {
  /* Ein Gericht, wenn ein Text des Postens genau sein Name ist und der Klick auf Name, Preis oder Beschreibung fiel. «Bagels» oder «The OG, The McBagel …» sind keine Gerichte. */
  if (!Z.info.karten || !t) return null;
  if (!gerichteListe) { try { gerichteListe = (await karteRuf('GET', 'gerichte')).gerichte; } catch (e) { return null; } }
  const texte = (um && um.length ? um : [t]).map(x => String(x || '').trim()).filter(Boolean);
  const kandidaten = gerichteListe.filter(g => texte.some(x => gNorm(x) && gNorm(x) === gNorm(g.name)));
  if (!kandidaten.length) return null;
  const preise = texte.map(gZahlen).filter(Boolean);
  const g = kandidaten.find(k => preise.some(p => p === gZahlen(k.preis_text))) || kandidaten.find(k => k.karte === karte) || kandidaten[0];
  const klick = gNorm(t), zahl = gZahlen(t);
  // ein Preis im selben Posten gehört zu diesem Gericht, auch wenn die Website noch den alten Preis zeigt (Änderung liegt im Entwurf von Menus)
  const nm = gNorm(g.name), trifft = klick === nm || klick.startsWith(nm + ' ') || (zahl && (zahl === gZahlen(g.preis_text) || (um && um.length > 1))) || (g.beschreibung && klick === gNorm(g.beschreibung));   // «The McBagel R»: Name mit Zeichen dahinter
  if (!trifft) return null;
  const zeigt = texte.find(x => gNorm(x) === nm);
  return Object.assign({}, g, { zeigt: zeigt && zeigt !== g.name ? zeigt : '' });
}
async function gerichtFenster(g, ctx = {}) {
  gesperrtZu(); edZu && edZu();
  const euro = gerichtEuro(g), eingabe = euro ? 'decimal' : 'numeric';
  const fName = el('input', { type: 'text', id: 'ws-g-name', value: g.zeigt || g.name, autocomplete: 'off' });   // so geschrieben wie auf der Website (die Druckkarte schreibt gross)
  const varianten = (g.varianten || []).map((v, i) => ({ name: v[0], f: el('input', { type: 'text', inputmode: eingabe, id: 'ws-g-v' + i, value: v[1] || '', autocomplete: 'off' }) }));
  const fPreis = varianten.length ? null : el('input', { type: 'text', inputmode: eingabe, id: 'ws-g-preis', value: g.preis || '', autocomplete: 'off' });
  const fBes = el('textarea', { id: 'ws-g-bes', rows: 2 }); fBes.value = g.beschreibung || '';
  const orte = el('div', { class: 'ws-gf__orte' }, el('p', { class: 'ws-klein' }, 'Looking for every spot …'));
  const warn = el('p', { class: 'ws-ang__warn', role: 'alert', hidden: true });
  let st = null;
  try { st = await karteRuf('GET', 'stellen?name=' + encodeURIComponent(g.name) + '&preis=' + encodeURIComponent(g.preis_text || '')); } catch (e) { warn.hidden = false; warn.textContent = e.fehler; }
  if (st) {
    const zeile = (s, an) => el('div', { class: 'ws-gf__ort' + (an ? '' : ' ws-gf__ort--nicht'), html: dic(s.art === 'pdf' ? 'druck' : 'web', 'dx-ico') + '<span>' + WO.esc(s.text || s.titel || '') + (s.preis && !an ? ' · ' + WO.esc(s.preis) + (DE24 ? ' · bleibt gleich' : ' · stays as it is') : '') + '</span>', 'data-sprache-nicht': DE24 });
    const vorkommen = DE24 ? ' steht an ' + mz(st.n, 'Stelle', 'Stellen') + ':' : ' appears in ' + mz(st.n, 'spot', 'spots') + ':';
    leere(orte).append(...[el('p', { class: 'ws-gf__n', 'data-sprache-nicht': DE24 }, el('b', {}, g.zeigt || g.name), vorkommen), ...st.stellen.map(s => zeile(s, true)),
      st.andere && st.andere.length ? el('p', { class: 'ws-klein' }, 'Same name with another price, not changed:') : null, ...(st.andere || []).map(s => zeile(s, false))].filter(Boolean));
  }
  const feld = (lab, f) => el('div', { class: 'feld' }, el('label', { for: f.id }, lab), f);
  const inhalt = el('div', { class: 'ws-form ws-gf' },
    el('p', { class: 'ws-klein', 'data-sprache-nicht': DE24 }, [g.karte_name, g.rubrik, DE24 ? 'Aus «' + deT(wname('karten')) + '»' : 'kept in ' + anf(wname('karten'))].filter(Boolean).join(' · ')),
    feld('Name', fName),
    fPreis ? feld('Price', fPreis) : el('div', { class: 'ws-zwei-werte' }, ...varianten.map(v => feld('Price ' + v.name.replace(/[()]/g, '').toLowerCase(), v.f))),
    feld('Description', fBes), orte,
    /* Robert 05.12.2026: «Add another line like this» und «Remove this line» für Gerichte gehören ins Fenster, ein Ort für alles */
    ctx.karte ? el('div', { class: 'ws-kk__kn ws-gf__kn' },
      el('button', { type: 'button', class: 'ws-taste ws-zs__dazu', html: dic('plus', 'dx-ico') + '<span>Add a dish like this</span>', onclick: () => kopieFenster(Object.assign({ seite: ctx.seite }, ctx.karte), null) }),
      link(ctx.karte.aus ? 'Show this dish again' : 'Remove this dish', () => { fensterSchliessen?.(); sende([{ art: 'aus', seite: ctx.seite, h: ctx.karte.h, n: ctx.karte.n, an: !ctx.karte.aus }], { titel: ctx.karte.aus ? 'Visible again' : 'Removed from the page' }); }))
      /* Fund bureau-F14 (Prüfung 07.12.2026, Korrekturliste bureau-033): auch bei einem Gericht der Karte (Menus) stehen «Add a dish like this» und
         «Remove this dish» im Fenster. Beides schreibt in den Entwurf von Menus (wie «Change in all spots»), veröffentlicht wird dort. */
      : g.karte && g.pfad ? el('div', { class: 'ws-kk__kn ws-gf__kn' },
        el('button', { type: 'button', class: 'ws-taste ws-zs__dazu', 'data-ws-gericht-dazu': '', html: dic('plus', 'dx-ico') + '<span>Add a dish like this</span>', onclick: () => gerichtDazuFenster(g) }),
        link('Remove this dish', () => gerichtWeg(g, st)))
      : el('p', { class: 'ws-klein' }, 'A new dish for the menu is added in ', el('a', { href: kartenAdresse().split('#')[0] + (g.karte ? '#' + g.karte : '') }, wname('karten')), '.'),
    warn);
  fenster('Change', 'the dish', inhalt, [
    { text: 'Cancel' },
    { text: st ? 'Change in all ' + mz(st.n, 'spot', 'spots') : 'Change everywhere', haupt: true, tun: async zu => {
      const neu = {};
      if (fName.value.trim() && fName.value.trim() !== (g.zeigt || g.name)) neu.name = fName.value.trim();
      if (fPreis && fPreis.value.trim() !== String(g.preis || '')) neu.preis = gerichtPreis(fPreis.value, euro);
      if (varianten.length && varianten.some((v, i) => v.f.value.trim() !== String(g.varianten[i][1] || ''))) neu.varianten = varianten.map(v => [v.name, gerichtPreis(v.f.value, euro)]);
      if (fBes.value.trim() !== String(g.beschreibung || '').trim()) neu.beschreibung = fBes.value.trim();
      if (!Object.keys(neu).length) { zu(); return; }
      const zahl = [neu.preis].concat((neu.varianten || []).map(v => v[1])).filter(x => x !== undefined);
      if (zahl.includes(null)) { warn.hidden = false; warn.textContent = preisHinweis(euro); return; }
      try {
        const r = await karteRuf('POST', 'gericht', { name: g.name, preis: g.preis_text, neu, was: DE24 ? 'In «' + websiteNameDE() + '» geändert' : 'Changed in ' + wname('website') });
        zu();
        const ziel = (r.karten || [])[0] || g.karte;
        const nurPreis = Object.keys(neu).length === 1 && 'preis' in neu;
        gerichtFertig(DE24 ? 'Im Entwurf von «' + kartenNameDE() + '» gespeichert' : 'Saved in the draft of ' + anf(wname('karten')), ziel,
          DE24 ? (nurPreis && g.karte_name ? 'Der neue Preis gilt für die Karte ' + g.karte_name + '.'
            : 'Beim Veröffentlichen werden die Karten und die Website an ' + mz(r.stellen || 0, 'Stelle', 'Stellen') + ' aktualisiert.')
            : 'Publish there: the PDF ' + (r.karten && r.karten.length > 1 ? 'menus' : 'menu') + ' and every page of the website change together (' + mz(r.stellen || 0, 'spot', 'spots') + ').');
      } catch (e) { warn.hidden = false; warn.textContent = e.fehler || String(e); }
    } }], { name: 'gericht' });
}

/* Gerichte der Karte hinzufügen oder entfernen (Fund bureau-F14): die Karte liegt in Menus als Baum (fn «el», a = [Tag, Attribute, Kinder …]),
   ein Gericht ist ein Knoten mit der Klasse sb-g an seinem Pfad («seiten.0.a.1.a.2 …»). Gelesen und geschrieben wird über die Wege von Menus
   (GET karte, POST entwurf), mit dem Stempel des gelesenen Stands, damit nichts still überschrieben wird. */
const kKlasse = x => ((/\sclass="([^"]*)"/.exec((x && x.a && x.a[1]) || '') || [])[1] || '').split(/\s+/);
function kAlle(x, kl, aus = []) { if (!x || x.fn !== 'el' || x.aus) return aus; if (kKlasse(x).includes(kl)) { aus.push(x); return aus; } x.a.slice(2).forEach(y => kAlle(y, kl, aus)); return aus; }
function kText(el_, text) {   // wie gerichte.py _setze_text: Text im ersten Textträger, Aufbau und Klassen bleiben
  const traeger = x => { if (!x || x.fn !== 'el') return null; if (x.a.slice(2).some(y => typeof y === 'string')) return x;
    for (const y of x.a.slice(2)) { const t = traeger(y); if (t) return t; } return x.a.length === 2 ? x : null; };
  const t = traeger(el_); if (!t) return false;
  t.a.splice(2, t.a.length - 2, String(text).trim(), ...t.a.slice(2).filter(y => typeof y !== 'string'));
  return true;
}
function kKnoten(d, pfad) { return pfad.split('.').reduce((x, t) => x == null ? x : x[/^\d+$/.test(t) ? +t : t], d); }
async function karteSchreiben(z, aendern, was) {
  const r = await karteRuf('GET', 'karte?z=' + encodeURIComponent(z));
  const d = JSON.parse(JSON.stringify(r.entwurf || r.stand));
  const erwartet = r.entwurf_zeit || (r.stand && (r.stand.gespeichert || r.stand.veroeffentlicht)) || '';
  if (aendern(d) === false) throw { fehler: 'This dish is no longer in the menu. Please open ' + wname('karten') + '.' };
  return karteRuf('POST', 'entwurf', { z, daten: d, was, erwartet });
}
function gerichtFertig(text, z, mehr) {
  gerichteListe = null;
  const titel = DE24 ? el('span', { 'data-sprache-nicht': '' }, text) : text;
  const erklaerung = mehr || (DE24 ? 'Beim Veröffentlichen werden die Karten und die betroffenen Seiten aktualisiert.'
    : 'Publish in ' + wname('karten') + ': the PDF menu and every page of the website change together.');
  quit(titel, DE24 ? el('span', { 'data-sprache-nicht': '' }, erklaerung) : erklaerung,
    [el('a', { class: 'ws-taste', href: kartenAdresse(z), 'data-sprache-nicht': DE24 }, DE24 ? 'Zum Veröffentlichen in «' + kartenNameDE() + '»' : 'Open ' + wname('karten') + ' to publish')], { 'data-ws-gericht': '1' });
}
function gerichtDazuFenster(g) {
  const euro = gerichtEuro(g), eingabe = euro ? 'decimal' : 'numeric';
  const fName = el('input', { type: 'text', id: 'ws-gd-name', value: '', autocomplete: 'off' });
  const varianten = (g.varianten || []).map((v, i) => ({ name: v[0], f: el('input', { type: 'text', inputmode: eingabe, id: 'ws-gd-v' + i, value: '', autocomplete: 'off' }) }));
  const fPreis = varianten.length ? null : el('input', { type: 'text', inputmode: eingabe, id: 'ws-gd-preis', value: '', autocomplete: 'off' });
  const fBes = el('textarea', { id: 'ws-gd-bes', rows: 2 });
  const warn = el('p', { class: 'ws-ang__warn', role: 'alert', hidden: true });
  const feld = (lab, f) => el('div', { class: 'feld' }, el('label', { for: f.id }, lab), f);
  const inhalt = el('div', { class: 'ws-form ws-gf' },
    el('p', { class: 'ws-klein', 'data-sprache-nicht': DE24 }, DE24
      ? 'Das neue Gericht steht direkt nach «' + (g.zeigt || g.anzeige || g.name) + '» auf der Karte ' + g.karte_name + ', Seite ' + g.seite + '.'
      : 'The new dish comes right after ' + anf(g.zeigt || g.anzeige || g.name) + ' on the ' + (g.karte_name || 'menu') + ' menu, page ' + g.seite + '.'),
    feld('Name', fName),
    fPreis ? feld('Price', fPreis) : el('div', { class: 'ws-zwei-werte' }, ...varianten.map(v => feld('Price ' + v.name.replace(/[()]/g, '').toLowerCase(), v.f))),
    g.beschreibung ? feld('Description', fBes) : null, warn);
  fenster('Add', 'a dish like this', inhalt, [
    { text: 'Cancel' },
    { text: 'Add to the draft', haupt: true, tun: async zu => {
      const name = fName.value.trim(), preise = (fPreis ? [fPreis] : varianten.map(v => v.f)).map(f => gerichtPreis(f.value, euro));
      if (!name) { warn.hidden = false; warn.textContent = 'Please give the name of the dish.'; return; }
      if (preise.includes(null)) { warn.hidden = false; warn.textContent = preisHinweis(euro); return; }
      const teile = g.pfad.split('.'), i = +teile.pop(), elternPfad = teile.join('.');
      try {
        await karteSchreiben(g.karte, d => {
          const liste = kKnoten(d, elternPfad), alt = liste && liste[i];
          if (!Array.isArray(liste) || !alt || !kKlasse(alt).includes('sb-g')) return false;
          const neu = JSON.parse(JSON.stringify(alt)); delete neu.aus;
          const zeile = kAlle(neu, 'sb-zeile')[0] || neu;
          const pn = kAlle(zeile, 'sb-pn')[0]; if (pn) kText(pn, (g.name || '') === (g.name || '').toUpperCase() ? name.toUpperCase() : name);   // die Karte schreibt Namen gross
          const mk = kAlle(zeile, 'sb-k')[0]; if (mk) kText(mk, '');   // Zeichen des Vorbilds (z. B. «R») nicht mitnehmen
          // Die Website ordnet Gerichte nach Nummer zu. Eine Kopie darf das Original weder ersetzen noch seine Sorte oder Herkunft übernehmen.
          ['sb-nr', 'sb-sorte', 'sb-herkunft'].forEach(klasse => kAlle(neu, klasse).forEach(feld => kText(feld, '')));
          if (fPreis) { const pr = kAlle(zeile, 'sb-preis')[0]; if (pr) kText(pr, preise[0]); }
          else kAlle(neu, 'sb-var').forEach((v, k) => { const pr = kAlle(v, 'sb-preis')[0]; if (pr && preise[k] != null) kText(pr, preise[k]); });
          const t = kAlle(neu, 'sb-t')[0]; if (t) kText(t, fBes.value.trim());
          liste.splice(i + 1, 0, neu);
        }, DE24 ? 'Gericht «' + name + '» in «' + websiteNameDE() + '» hinzugefügt' : 'Dish «' + name + '» added in ' + wname('website'));
        zu(); gerichtFertig(DE24 ? '«' + name + '» steht im Entwurf von «' + kartenNameDE() + '»' : anf(name) + ' is in the draft of ' + anf(wname('karten')), g.karte);
      } catch (e) { warn.hidden = false; warn.textContent = e.fehler || String(e); }
    } }], { name: 'gericht-dazu' });
  setTimeout(() => fName.focus(), 50);
}
async function gerichtWeg(g, st) {
  const ids = st && st.stellen ? st.stellen.filter(x => x.art === 'pdf' && x.id).map(x => x.id) : [g.id];
  const jeKarte = {};
  (ids.length ? ids : [g.id]).forEach(id => { const k = id.indexOf('|'); (jeKarte[id.slice(0, k)] = jeKarte[id.slice(0, k)] || []).push(id.slice(k + 1)); });
  fensterSchliessen?.();
  try {
    for (const [z, pfade] of Object.entries(jeKarte))
      await karteSchreiben(z, d => { let da = false; pfade.forEach(p => { const n = kKnoten(d, p); if (n && kKlasse(n).includes('sb-g')) { n.aus = true; da = true; } }); return da; },
        DE24 ? 'Gericht «' + (g.zeigt || g.name) + '» in «' + websiteNameDE() + '» entfernt' : 'Dish «' + (g.zeigt || g.name) + '» removed in ' + wname('website'));
    const name = g.zeigt || g.anzeige || g.name;
    gerichtFertig(DE24 ? '«' + name + '» ist im Entwurf von «' + kartenNameDE() + '» entfernt' : anf(name) + ' is removed in the draft of ' + anf(wname('karten')), g.karte);
  } catch (e) { fehler(e); }
}

function gesperrtZu() { const k = $('#ws-quittung [data-ws-gesperrt]'); if (k) k.remove(); }
/* Robert 05.12.2026: «Dieser Balken muss wieder verschwinden, wenn ich irgendwas anderes angeklickt habe.» Jeder Klick ausserhalb des Balkens
   (Liste, Leiste, Vorschau: dort meldet die Seite den Klick als «text», «bild» oder «gehe») nimmt ihn weg. */
document.addEventListener('pointerdown', ev => { if (!ev.target.closest || !ev.target.closest('[data-ws-gesperrt]')) gesperrtZu(); }, true);
/* Robert 08.12.2026 (Ankreuz-Karte 7, Inventar bureau-032): der Balken «This menu is kept in the tool …» ist durch das Fenster «Change the dish» ersetzt.
   Ein Klick auf ein Gericht öffnet das Fenster; Stellen der Karte ohne Gericht (Rubrik-Leiste, Überschrift, Bild) zeigen keinen Balken mehr. */
function gesperrt(werkzeug) {
  if (werkzeug === 'karten') { gesperrtZu(); return; }
  quit('This spot cannot be changed here', '', [], { 'data-ws-gesperrt': werkzeug });
}

// ---------------------------------------------------------------- Die Stelle zum Ändern (Text), direkt unter ihrer Zeile
const ZT = /\d+(?:[.,:’']\d+)*/g;
function vorschlag(altDe, neuDe, altSpHtml) {
  /* Hat sich im Deutschen nur eine Zahl geändert, steht in der anderen Sprache dieselbe Zahl: Vorschlag mit der neuen Zahl. */
  const a = altDe.match(ZT) || [], b = neuDe.match(ZT) || [];
  if (!a.length || a.length !== b.length || altDe.replace(ZT, '#') !== neuDe.replace(ZT, '#') || a.every((x, i) => x === b[i])) return '';
  const kiste = el('div', { html: altSpHtml });
  const s = kiste.textContent.match(ZT) || [];
  if (s.length !== a.length || s.some((x, i) => x !== a[i])) return '';
  let i = 0;
  const gang = k => k.childNodes.forEach(c => { if (c.nodeType === 3) c.nodeValue = c.nodeValue.replace(ZT, () => b[i++]); else gang(c); });
  gang(kiste);
  return kiste.innerHTML;
}
function textFeld(html, name, opt = {}) {
  const f = el('div', { class: 'ws-text', contenteditable: 'true', role: 'textbox', 'aria-multiline': 'true', 'aria-label': name, 'data-ws-feld': opt.id || name, 'data-zahl': opt.zahl ? '1' : null, spellcheck: 'true', lang: opt.lang || 'de', html });
  f.addEventListener('paste', ev => {   // eingefügt wird nur Text, nie fremde Gestaltung
    ev.preventDefault();
    const t = (ev.clipboardData || window.clipboardData).getData('text/plain'), s = getSelection();
    if (!s.rangeCount) return;
    const b = s.getRangeAt(0);
    b.deleteContents(); b.insertNode(document.createTextNode(t)); b.collapse(false);
    f.dispatchEvent(new Event('input', { bubbles: true }));
  });
  return f;
}
function edZu() { $$('.ws-ed').forEach(x => x.remove()); $$('[aria-pressed="true"].ws-st,[aria-pressed="true"].ws-zl__wert').forEach(x => x.setAttribute('aria-pressed', 'false')); }

async function oeffne(w, knopf, ort, opt = {}) {
  /* w: {seite, h, n, orte?}. knopf: die Zeile, zu der die Stelle gehört. ort: wohin das Formular kommt (sonst direkt unter die Zeile). */
  const lauf = ++Z.lauf;
  let d;
  try { d = await ruf('GET', X(['stelle', HAUS, w.seite, w.h, w.n].map(encodeURIComponent).join('/'))); } catch (e) { return fehler(e); }
  if (lauf !== Z.lauf) return;
  if (d.original_text.length < 400) {   // Robert 05.12.2026: Name, Preis oder Beschreibung eines Gerichts öffnet immer «Change the dish», auch aus der Liste rechts
    const g = await gerichtZu(d.original_text, d.um, kartenZiel([], w.seite));
    if (lauf !== Z.lauf) return;
    if (g) { edZu(); return gerichtFenster(g, { seite: d.seite, karte: d.karte }); }
  }
  if (d.zu) return gesperrt(d.zu);
  edZu();
  Z.wahl = { art: 'text', seite: w.seite, h: w.h, n: w.n, orte: w.orte || null };
  const key = ['text', w.seite, w.h, w.n].join('|'), p = Z.offen[key];
  const orteFest = w.orte || null, viele = (orteFest || d.gleiche).length;
  let alle = p ? !!(p.orte && !orteFest) : false;
  const de = textFeld(p ? p.neu : d.wert, Z.info.sprachen.length ? 'English' : 'Text', { zahl: d.zahl && d.original_text.length < 40, id: 'de' });
  const hinweis = el('p', { class: 'ws-klein', hidden: true });
  const sp = {};
  const ed = el('div', { class: 'ws-ed', 'data-ws-form': 'text', 'data-ws-wahl': key });
  const bei = [d.ober, d.vor].filter(x => x && x !== d.abschnitt).join(' · ');
  const art = TAGNAME[d.tag] || 'Text';
  const beschriftung = el('span', { class: 'ws-mono', 'data-sprache-nicht': DE24 }, (DE24 ? deT(art) : art) + (Z.ansicht.startsWith('b:') ? '' : ' · ' + d.seite_name)
    + (bei ? (DE24 ? ' · bei ' : ' · near ') + bei : '') + (/<(em|i)\b/.test(d.original) ? (DE24 ? ' · Kursiv bleibt kursiv' : ' · Italic stays italic') : ''));
  ed.append(beschriftung, de, hinweis);
  const zeile_ = el('div', { class: 'ws-ed__z' });
  const schalter = !orteFest && viele > 1 ? el('button', { class: 'ws-schalter', type: 'button', role: 'switch', 'aria-checked': alle ? 'true' : 'false', 'data-ws-alle': viele,
    onclick: () => { alle = !alle; schalter.setAttribute('aria-checked', alle ? 'true' : 'false'); merk(); } }, 'Change it in all ' + viele + ' spots with exactly this text') : null;
  if (orteFest) ed.append(el('p', { class: 'ws-klein', 'data-ws-orte': viele }, viele > 1 ? 'This detail is in ' + viele + ' spots on the website. They all change together.' : 'This sentence is in one spot on the website.'));
  /* Abnahme 28.11.2026: «Back to original» steht da, sobald getippt ist (vorher erst nach Schliessen und erneutem Öffnen der Zeile: eine frische Eingabe liess sich
     im Feld nicht verwerfen). Ohne gespeicherte Änderung nimmt der Knopf nur die Eingabe zurück, die Vorschau zeigt wieder den Text von vorher. */
  const zurueck = link('Back to original', () => { vergessen(key); if (d.geaendert) sende((orteFest || [{ seite: d.seite, n: d.n }]).map(o => ({ art: 'weg', key: ['text', o.seite, d.h, o.n].join('|') })), { titel: 'Undone' });
    else { if (Z.ansicht.startsWith('b:') && Z.vs[0] && Z.seite === d.seite) Z.vs[0].sende({ ws: 'tippe', h: d.h, n: d.n, html: d.wert }); zeichne({ halten: true }); } });
  if (!(d.geaendert || p)) zurueck.style.display = 'none';
  zeile_.append(...[schalter, zurueck,
    !Z.ansicht.startsWith('b:') ? link('Show on page', () => inDerSeite(d.seite, { art: 'text', seite: d.seite, h: d.h, n: d.n })) : null,
    link('Close', () => { edZu(); Z.wahl = null; Z.vs.forEach(v => v.sende({ ws: 'zeige', h: '', n: -1, still: true })); })].filter(Boolean));
  ed.append(zeile_);
  if (d.geaendert && !d.nur) ed.append(el('p', { class: 'ws-vorher' }, el('b', {}, 'Original: '), d.original_text));
  if (d.stand !== d.original && d.stand !== d.wert) ed.append(el('p', { class: 'ws-vorher' }, el('b', {}, 'Published: '), el('span', { html: d.stand })));

  const mitSeite = d.sprachen.filter(x => x.seite_da);
  if (mitSeite.length) {
    const kiste = el('details', { class: 'ws-sprachen', open: !!(mitSeite.some(x => x.wert) || (p && Object.values(p.sprachen || {}).some(Boolean)) || opt.sprachen) });
    const zahl = el('span', {});
    kiste.append(el('summary', {}, 'In the other languages ', zahl));
    mitSeite.forEach(x => {
      const f = textFeld(p && p.sprachen ? (p.sprachen[x.code] || '') : x.wert, x.name, { id: x.code, lang: x.code });
      const marke = el('span', { class: 'ws-fehlt', hidden: true }, 'missing');
      const lage = el('p', { class: 'ws-klein' });
      sp[x.code] = { f, x, marke, lage, eigen: !!(p && p.sprachen && p.sprachen[x.code] && p.sprachen[x.code] !== x.wert) };
      f.addEventListener('input', () => { sp[x.code].eigen = true; lage.textContent = ''; merk(); });
      kiste.append(el('div', { class: 'ws-sprache' },
        el('div', { class: 'ws-sprache__kopf' }, mono(x.name), marke),
        x.da ? el('p', { class: 'ws-klein' }, 'On the page now: ' + anf(kurz(x.bisher, 220))) : el('p', { class: 'ws-klein' }, 'This spot has no match on the page in this language. Nothing changes there.'),
        x.da ? f : null, x.da ? lage : null,
        x.da ? el('div', {}, link('Use current text', () => { f.innerHTML = x.bisher_html; f.dispatchEvent(new Event('input', { bubbles: true })); })) : null));
    });
    kiste.append(el('p', { class: 'ws-klein' }, 'If you change the English text, each language without a translation shows the new English text. If you change only one translation, everything else stays as it is.'));
    kiste._zahl = zahl;
    ed.append(kiste);
  }
  /* Robert 05.12.2026: «Anstatt den Text zu ändern, nimm etwas von der Seite … Warum ist das da?» Der Satz fällt weg; Ausblenden bleibt am Auge
     und an «Hide whole section» in der Liste. Dafür: «wenn ich jetzt hier die Uhrzeit ändere, wird es dann … in den anderen Bereichen auch … angepasst?»
     Steht eine Uhrzeit im Text, zeigt das Feld jede andere Stelle der Website mit dieser Uhrzeit, mit dem neuen Wert; angehakte Stellen ändern sich mit. */
  const oeff = new Set(['auf', 'zu'].map(k => dxAng && dxAng[k] ? dxAng[k].wert.replace(/\s+/g, '').toUpperCase() : '').filter(Boolean));
  const altZeiten = zeitenIn(d.original_text);
  const gw = el('div', { class: 'ws-gw', hidden: true }), gwMein = new Set(), gwAus = new Set();
  let gwStellen = null;
  if (altZeiten.some(z => !oeff.has(z.replace(/\s+/g, '').toUpperCase()))) {
    ruf('GET', X('werte/' + HAUS + '/' + encodeURIComponent([...new Set(altZeiten)].join('|')))).then(r => {
      gwStellen = r.stellen.filter(x => !(x.seite === d.seite && x.h === d.h && x.n === d.n)); merk();
    }).catch(() => { /* ohne Liste: nur diese Stelle */ });
  }
  // bureau-F44: ohne Lookbehind (Safari vor 16.4 liest die Datei sonst gar nicht). Das Zeichen davor wird als eigene Gruppe gefangen und beim Ersetzen behalten.
  const zeitMu = z => { const m = /^(\d{1,2})[:.](\d{2})$/.exec(z); if (m) return { re: new RegExp('(^|[^\\d:.])(' + m[1] + '[:.]' + m[2] + ')(?!\\d)', 'g'), vor: true };
    const k = /^(\d{1,2})\s?(AM|PM)$/i.exec(z); return k ? { re: new RegExp('(^|[^\\w:.])(' + k[1] + '((?:\\s|&nbsp;|<[^>]+>)*)' + k[2] + ')(?!\\w)', 'gi'), vor: true } : null; };
  function gwPaare(neu) {   // Uhrzeiten vorher → nachher, nach ihrer Reihenfolge im Text; nur wenn gleich viele da sind
    const n = zeitenIn(neu);
    if (n.length !== altZeiten.length) return [];
    return altZeiten.map((a, i) => [a, n[i]]).filter(([a, b]) => a !== b && !oeff.has(a.replace(/\s+/g, '').toUpperCase()));
  }
  const ersetze = (html, paare) => paare.reduce((h, [a, b]) => { const mu = zeitMu(a); return mu ? h.replace(mu.re, (m, v) => v + b) : h; }, html);
  function gwZeichnen(paare) {
    gwMein.forEach(k => vergessen(k)); gwMein.clear();
    const st = (gwStellen || []);
    if (!paare.length || !st.length) { gw.hidden = true; leere(gw); return; }
    const frei = st.filter(x => !x.zu);
    const marke = t => WO.esc(t).replace(new RegExp(paare.map(([, b]) => b.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g'), m => '<mark>' + m + '</mark>');
    leere(gw).append(el('p', { class: 'ws-gw__kopf', html: dic('uhr', 'dx-ico') + '<span>' + WO.esc(paare.map(([a, b]) => a + ' → ' + b).join(', ')) + ' also appears in ' + mz(st.length, 'other spot', 'other spots') + ' on the website. Ticked spots change too when you save.</span>' }),
      ...st.map(x => {
        const k = ['text', x.seite, x.h, x.n].join('|'), basis = Z.offen[k] && !gwMein.has(k) ? Z.offen[k].neu : x.html;
        const neuHtml = ersetze(basis, paare), an = !x.zu && !gwAus.has(k);
        if (an) { vormerken(k, { art: 'text', seite: x.seite, h: x.h, n: x.n, neu: neuHtml }); gwMein.add(k); }
        const box = el('input', { type: 'checkbox', checked: an, disabled: !!x.zu, 'aria-label': 'Change it here too' });
        box.addEventListener('change', () => { if (box.checked) gwAus.delete(k); else gwAus.add(k); merk(); });
        return el('label', { class: 'ws-gw__z' + (x.zu ? ' ws-gw__z--zu' : '') }, box,
          el('span', { class: 'ws-gw__t' }, el('span', { class: 'ws-mono' }, x.seite_name + (x.zu ? ' · menu in ' + wname('karten') + ', change it there' : '')),
            el('span', { html: marke(el('span', { html: neuHtml }).textContent) })));
      }));
    gw.hidden = false;
  }
  ed.append(gw);
  /* Robert 05.12.2026 (über den Oberchat): Karte, die sich in ihrer Reihe wiederholt (Plakat, Posten, Extra, Bild): weitere wie diese anlegen oder entfernen */
  if (d.karte) ed.append(kartenKasten(d.seite, d.karte));

  /* Vergleichsstand so, wie der Browser ihn schreibt: nur dann zählt eine Eingabe als geändert, wenn wirklich etwas anders ist */
  const norm = h => el('div', { html: h }).innerHTML;
  const grundDe = norm(d.wert), grundSp = Object.fromEntries(mitSeite.map(x => [x.code, norm(x.wert)]));
  function lage() {   // «fehlt» je Sprache und die Zahl dazu
    const neu = klarText(de);
    Object.values(sp).forEach(s => { if (s.x.da) s.marke.hidden = !!klarText(s.f) || neu === d.original_text; });
    const fehlen = Object.values(sp).filter(s => s.x.da && !s.marke.hidden).length;
    const kiste = $('.ws-sprachen', ed);
    if (kiste) { kiste._zahl.textContent = fehlen ? '· ' + fehlen + ' missing' : '(' + mitSeite.length + ')'; if (fehlen || Object.values(sp).some(s => s.lage.textContent)) kiste.open = true; }
  }
  function merk(ev) {
    const neu = klarText(de);
    if (d.zahl) {   // Schreibweise des Hauses: Punkt oder Komma, wie es auf der Seite steht
      const alt = (d.original_text.match(/\d([.,])\d\d/) || [])[1], jetzt = (neu.match(/\d([.,])\d\d/) || [])[1];
      hinweis.hidden = !(alt && jetzt && alt !== jetzt);
      hinweis.textContent = 'On the website this is written as: ' + anf(d.original_text);
    }
    if (ev && ev.target === de) Object.values(sp).forEach(s => {   // nur wenn im Deutschen getippt wird
      if (!s.x.da || s.eigen) return;
      const v = vorschlag(d.original_text, neu, s.x.bisher_html);
      if (v) { s.f.innerHTML = v; s.lage.textContent = 'Suggestion: only the number is changed. Please read it. It is saved too.'; }
      else if (s.lage.textContent) { s.f.innerHTML = s.x.wert; s.lage.textContent = ''; }
    });
    lage();
    gwZeichnen(gwPaare(neu));
    const gleich = de.innerHTML === grundDe && !alle && Object.entries(sp).every(([c, s]) => !s.x.da || s.f.innerHTML === grundSp[c]);
    zurueck.style.display = gleich && !d.geaendert ? 'none' : '';
    eingabe(key, { art: 'text', seite: d.seite, h: d.h, n: d.n, neu: de.innerHTML, orte: orteFest || (alle ? d.gleiche : null),
      sprachen: Object.fromEntries(Object.entries(sp).filter(([, s]) => s.x.da).map(([c, s]) => [c, s.f.innerHTML])) }, gleich);
    if (knopf) { knopf.classList.toggle('ws-offen', !gleich); const t = $('[data-ws-zeigt]', knopf); if (t) t.textContent = neu; const s = $('small', knopf); if (s) { if (!s.dataset.wsGrund) s.dataset.wsGrund = s.textContent.replace(/ · (?:not saved|nicht gespeichert)$/, ''); s.textContent = s.dataset.wsGrund + (gleich ? '' : ' · not saved'); } }   // Fehlerjagd TIDE 13.12.2026: nach der Übersetzung fand replace() « · not saved» nicht mehr, jede Eingabe hängte ein weiteres an
    if (Z.ansicht.startsWith('b:') && Z.vs[0] && Z.sprache === 'de' && Z.seite === d.seite) Z.vs[0].sende({ ws: 'tippe', h: d.h, n: d.n, html: de.innerHTML });
  }
  de.addEventListener('input', merk);
  if (ort) ort.append(ed); else if (knopf) knopf.after(ed);
  if (knopf) knopf.setAttribute('aria-pressed', 'true');
  lage();
  if (Z.ansicht.startsWith('b:') && Z.vs[0]) Z.vs[0].sende({ ws: 'zeige', h: d.h, n: d.n, still: !opt.rollen });
  if (opt.zeigen || opt.rollen) hochholen(knopf || ed, ed);
  return ed;
}
function hochholen(zeile, ed) {
  /* Robert 19.10.2026 (Bildschirmfoto): «wenn ich was anklicke zum Verändern, dass es links ein bisschen besser angezeigt wird und ein bisschen
     kurz aufleuchtet, dass ich weiss, wo ich hingucken muss. Und ein bisschen höher sitzt auch gerne in der linken Leiste.”
     Die Zeile rückt oben in die Liste (unter die Suche), Zeile und Feld leuchten einmal kurz auf (nur opacity, Schicht darüber). */
  const liste = zeile.closest('.ws-stellen'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fahrt = still ? 'auto' : 'smooth';
  if (liste && liste.scrollHeight > liste.clientHeight + 2) {
    const such = $('.ws-suche', liste), luft = (such ? such.offsetHeight : 0) + 26;
    /* Robert 06.12.2026, 13:02 (zwei Bildschirmfotos): das Eingabefeld rechts steht nach dem Klick mittig in der Liste, nicht am oberen Rand.
       Mitte des geöffneten Felds = Mitte der sichtbaren Liste unter der Suche; ist das Feld höher als der Platz, beginnt es oben unter der Suche. */
    const z = ed || zeile;
    const ziel = () => { const zh = Math.max(z.offsetHeight, z.scrollHeight), platz = liste.clientHeight - luft, oben = z.getBoundingClientRect().top - liste.getBoundingClientRect().top + liste.scrollTop;
      return Math.max(0, Math.min(liste.scrollHeight - liste.clientHeight, oben - luft - Math.max(0, (platz - zh) / 2))); };
    liste.scrollTo({ top: ziel(), behavior: fahrt });
    /* Abschnitte darüber bekommen beim Durchfahren erst ihre echte Höhe (content-visibility): steht die Liste still, rückt das Feld nach, bis es mittig ist.
       Rollt Julie selbst, hört das Nachrücken auf. */
    let n = 0, letzt = -1, selbst = false; const halt = () => { selbst = true; };
    ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(t => liste.addEventListener(t, halt, { once: true, passive: true }));
    const nach = () => { if (selbst || ++n > 14 || !z.isConnected) return; const y = liste.scrollTop;
      if (Math.abs(y - letzt) < 1) { const t = ziel(); if (Math.abs(t - y) > 4) liste.scrollTo({ top: t, behavior: fahrt }); } letzt = y; setTimeout(nach, 120); };
    setTimeout(nach, 120);
  } else {
    const kopf = $('#ws-kopf'), luft = (kopf ? kopf.getBoundingClientRect().bottom : 0) + 24;
    window.scrollTo({ top: Math.max(0, zeile.getBoundingClientRect().top + window.scrollY - luft), behavior: fahrt });
  }
  [zeile, ed].forEach(x => { if (!x) return; x.classList.remove('ws-leuchtet'); void x.offsetWidth; x.classList.add('ws-leuchtet'); setTimeout(() => x.classList.remove('ws-leuchtet'), 1700); });
}
function inDerSeite(seite, zeige) { const b = bereichVon(seite); if (b) geh('b:' + b.key, { seite, zeige }); }

// ---------------------------------------------------------------- Foto: Fenster mit den Fotos der Website
function rasterZeilen(raster, plaetze) {
  const kacheln = [...raster.children], anzahl = kacheln.length;
  if (!anzahl) return;
  const reihen = Math.ceil(anzahl / plaetze), grund = Math.floor(anzahl / reihen), rest = anzahl % reihen;
  // Ein gemeinsames Raster füllt auch die um eine Kachel kürzeren Reihen.
  const spalten = rest ? grund * (grund + 1) : grund;
  raster.style.gridTemplateColumns = 'repeat(' + spalten + ', minmax(0, 1fr))';
  kacheln.forEach((kachel, i) => {
    const jeReihe = i < rest * (grund + 1) ? grund + 1 : grund;
    kachel.style.gridColumn = 'span ' + (spalten / jeReihe);
  });
}
function fotoRaster(fundus) {
  if (!fundus.clientWidth) return;
  const stil = getComputedStyle(fundus), abstand = parseFloat(stil.columnGap);
  const breite = fundus.clientWidth - parseFloat(stil.paddingLeft) - parseFloat(stil.paddingRight);
  const plaetze = innerWidth <= 560 ? 2 : Math.max(1, Math.floor((breite + abstand) / (150 + abstand)));
  rasterZeilen(fundus, plaetze);
}
function kopieRaster() {
  const schmal = innerWidth <= 760;
  const fotos = $('#ws-fenster .ws-kp__fotos'), plaetze = $('#ws-fenster .ws-ab__plaetze');
  if (fotos) rasterZeilen(fotos, schmal ? 3 : 6);
  if (plaetze) rasterZeilen(plaetze, Number(schmal ? plaetze.dataset.spaltenSchmal : plaetze.dataset.spalten));
}
addEventListener('resize', () => {
  const fundus = $('#ws-fenster .ws-fundus');
  if (fundus) fotoRaster(fundus);
  kopieRaster();
});
async function bildFenster(w) {
  let d;
  try {
    d = await ruf('GET', X(['foto', HAUS, w.seite, w.b, w.n].map(encodeURIComponent).join('/')));
    if (!Z.fotos) Z.fotos = await ruf('GET', X('fotos/' + HAUS));
  } catch (e) { return fehler(e); }
  if (d.zu) return gesperrt(d.zu);
  let ziel = d.wert;
  const gross = el('img', { decoding: 'async', src: bild(d.klein), alt: d.alt, 'data-sprache-nicht': '' });   // Bildtext kommt von der Website
  const alt = el('input', { type: 'text', value: d.alt, autocomplete: 'off', id: 'ws-alt', 'data-ws-feld': 'alt' });
  const sp = {};
  const fundus = el('div', { class: 'kuhle ws-fundus' });
  function waehle(b, quelle) {
    ziel = b;
    gross.src = bild(quelle);
    fundus.querySelectorAll('[data-ws-foto]').forEach(k => k.setAttribute('aria-pressed', String(k.dataset.wsFoto === b)));
  }
  function fotokachel(f) {
    const kachel = el('div', { class: 'ws-fwahl-eintrag' }, el('button', {
      class: 'ws-fwahl', type: 'button', 'aria-pressed': String(f.b === ziel), title: f.alt, 'data-ws-foto': f.b, 'data-sprache-nicht': '',   // Bildtexte der Website, nicht übersetzen
      onclick: () => {
        waehle(f.b, f.klein);
        if (alt.value === d.alt || !alt.value) alt.value = f.alt;
      }
    }, el('span', { class: 'ws-fwahl__b' }, el('img', { src: bild(f.klein), alt: '', decoding: 'async' })),
    el('span', { class: 'ws-fwahl__t' }, (f.eigen ? (DE24 ? 'Eigenes Foto · ' : 'Own photo · ') : '') + kurz(f.alt || f.b, 48))));
    if (f.eigen) kachel.append(el('button', {
      class: 'ws-fwahl__weg', type: 'button', title: 'Remove from your photos', 'aria-label': 'Remove from your photos', html: ZU,
      onclick: async ev => {
        const knopf = ev.currentTarget;
        knopf.disabled = true;
        try {
          const r = await ruf('POST', X('foto-weg/' + HAUS), { b: f.b });
          const fokus = document.activeElement === knopf || document.activeElement === document.body;
          Z.fotos = null;
          if (ziel === f.b) {
            waehle(d.wert, d.klein);
            if (alt.value === f.alt) alt.value = d.alt;
          }
          kachel.remove();
          fotoRaster(fundus);
          if (fokus) fundus.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
          melde(r.meldung);
        } catch (e) { fehler(e); }
        finally { knopf.disabled = false; }
      }
    }));
    return kachel;
  }
  Z.fotos.fotos.forEach(f => fundus.append(fotokachel(f)));
  let hoch = null;
  if (Z.info.hochladen) {   // eigenes Foto (Master Werkzeug-Bau 4.2 D): mindestens 900 Pixel, höchstens 25 MB, wird neu gesetzt in vier Grössen
    const datei = el('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp', id: 'ws-hoch', class: 'ws-vh', 'data-ws-feld': 'hochladen' });
    const lage = el('span', { class: 'ws-klein', 'aria-live': 'polite' });
    datei.addEventListener('change', () => {
      const f = datei.files && datei.files[0];
      datei.value = '';
      if (!f) return;
      if (f.size > 25 * 1024 * 1024) { lage.textContent = ''; return melde('The photo is larger than 25 MB.', { mehr: 'Please choose a smaller version, for example with “Export” in the Photos app.', stichwort: 'bild-gross', fehler: true }); }
      if (!/^image\/(jpeg|png|webp)$/.test(f.type)) return melde('This file is not a photo.', { mehr: 'JPG, PNG and WebP work.', stichwort: 'bild-art', fehler: true });
      lage.textContent = 'Adding …';
      const r = new FileReader();
      r.onerror = () => { lage.textContent = ''; melde('The file could not be read.', { stichwort: 'bild-kaputt', fehler: true }); };
      r.onload = async () => {
        let a;
        try { a = await ruf('POST', X('hochladen/' + HAUS), { name: f.name, daten: r.result, alt: alt.value === d.alt ? '' : alt.value }); }
        catch (e) { lage.textContent = ''; return fehler(e); }
        try { Z.fotos = await ruf('GET', X('fotos/' + HAUS)); } catch (e) { /* die Liste kommt beim nächsten Öffnen */ }
        fundus.prepend(fotokachel({ b: a.b, klein: a.klein, alt: a.alt || f.name, eigen: true }));
        fotoRaster(fundus);
        waehle(a.b, a.klein);
        lage.textContent = a.meldung;
      };
      r.readAsDataURL(f);
    });
    hoch = el('div', { class: 'ws-hoch' }, el('label', { class: 'ws-taste', for: 'ws-hoch' }, 'Upload your own photo'), datei, lage);
  }
  const inhalt = el('div', { class: 'ws-form', 'data-ws-form': 'bild' },
    el('p', { class: 'ws-klein' }, d.seite_name + '. You can choose from the photos on the website' + (Z.info.hochladen ? ' and your own. Your own photo must be at least 900 pixels wide and at most 25 MB.' : '. New photos come from your contact person.')),
    el('div', { class: 'ws-bild-gross' }, gross), d.karte ? kartenKasten(d.seite, d.karte) : null, hoch, fundus,
    el('div', { class: 'feld' }, el('label', { for: 'ws-alt' }, 'Photo description (for screen readers and search engines)'), alt),
    d.sprachen.filter(x => x.da).map(x => { const f = el('input', { type: 'text', value: x.wert, placeholder: x.bisher, autocomplete: 'off', lang: x.code, id: 'ws-alt-' + x.code }); sp[x.code] = f; return el('div', { class: 'feld' }, el('label', { for: 'ws-alt-' + x.code }, 'Photo description ' + x.name), f); }));
  fenster('Change', 'photo.', inhalt, [
    { text: 'Cancel' },
    d.geaendert ? { text: 'Back to original', tun: zu => { zu(); sende([{ art: 'weg', key: ['bild', d.seite, d.b, d.n].join('|') }], { titel: 'Undone' }); } } : null,
    { text: 'Save', haupt: true, tun: async zu => {
      if (await sende([{ art: 'bild', seite: d.seite, b: d.b, n: d.n, neu: ziel, alt: alt.value, alt_sprachen: Object.fromEntries(Object.entries(sp).map(([c, f]) => [c, f.value])) }])) zu();
    } }], { name: 'bild' });
  fotoRaster(fundus);
}

// ---------------------------------------------------------------- Übersicht
function zeichneStart() {
  if (DX) return dxStart();
  const m = leere($('#ws-mitte')), i = Z.info, ae = aend(), h = new Date().getHours(), z = Z.stand.zuletzt;
  const gruss = h >= 5 && h < 11 ? 'Good morning.' : h >= 11 && h < 18 ? 'Good afternoon.' : 'Good evening.';
  const hat = k => i.bereiche.some(b => b.key === k);
  const erster = 'b:' + i.website[0].key;
  const aeN = ae.length + eigenZahl('wartet');   // Entwurf samt eigener Ansichten (Termine)
  const AUFG = [
    ...eigen().filter(e => e.aufgabe).map(e => ['e:' + e.key, e.aufgabe[0], e.aufgabe[1]]),   // eigene Ansichten des Hauses zuerst (Master 4.2 L19)
    [erster, 'Change a text', 'Click it on the page, write the new text beside it.'],
    i.zahlen ? ['angaben', 'Opening time', 'All times on the website in one place.'] : null,
    i.angaben ? ['angaben', 'Phone or address', 'Change it once, right on every page.'] : null,
    hat('anlaesse') ? ['haus:anlaesse', 'Hide an event', 'Take what is over off the page.'] : null,
    [erster, 'Change photo', 'Click a photo and pick one of your photos.'],
    i.karten ? [null, 'Dish or price on a menu', 'Menus are kept in the tool ' + anf(wname('karten')) + ', with the PDF.'] : null,
    i.hinweis ? ['hinweis', 'Notice for guests', 'One sentence at the top of every page, with dates.'] : null,
    i.google ? ['google', 'Google texts', 'How each page shows on Google.'] : null,
    i.sprachen.length ? ['sprachen', 'Add a translation', 'What changed in English, in the other languages.'] : null].filter(Boolean);
  const sprachen = i.sprachen.length ? ', each in ' + (i.sprachen.length + 1) + ' languages' : '';
  if (WOM) {   // Übersicht mit den Bausteinen des Hauses (wo-lage, wo-aufg, wo-ber), wie in den anderen Werkzeugen
    const E = WO.esc, fotos = i.website.map(b => b.foto).filter(Boolean), ZK = { zahlen: 'uhr', hinweis: 'glocke', sprachen: 'welt', angaben: 'tel', google: 'suche' };
    m.append(titel(wnameW() + ' · ' + i.name, gruss, 'What would you like to change today?',
      'Here you look after the website: every text, every photo, every detail. Everything waits in the draft first. It goes on the website only when you publish, and you can restore any earlier version.',
      [i.anleitung ? el('a', { class: 'wo-kn wo-kn--gold', href: i.anleitung, target: '_blank', rel: 'noopener', 'data-ws-anleitung': '1', html: '<span>Guide</span><i>' + WO.ic('buch') + '</i>' }) : null,
       el('a', { class: 'wo-kn' + (i.anleitung ? '' : ' wo-kn--gold'), href: pruefLink(''), html: '<span>Checks</span><i>' + WO.ic('schild') + '</i>' })].filter(Boolean)));
    const rest = el('div', { class: 'ws-wo-start', html:
      `<div class="wo-lage">
        <div class="wo-lg"><i class="wo-lg__z">${WO.ic('stift')}</i><span class="wo-mk">Draft</span><b>${aeN ? E(mz(aeN, 'change waiting', 'changes waiting')) : 'Nothing waiting'}</b><p>${aeN ? 'Saved. Not on the website yet.' : 'What you save collects here.'}</p>${aeN ? `<button class="wo-lk" type="button" data-gehe="${E(vglZiel())}">View and publish</button>` : ''}</div>
        <div class="wo-lg"><i class="wo-lg__z">${WO.ic('welt')}</i><span class="wo-mk">Website</span><b>${z ? 'Published ' + E(tag(z.zeit)) : 'As built'}</b><p>${E(mz(i.seiten.length, 'page', 'pages') + sprachen + '.' + (z && z.notiz ? ' Last: ' + z.notiz : ''))}</p><a class="wo-lk" href="${E(i.online + i.seiten[0].datei)}" target="_blank" rel="noopener">Open website</a></div>
        ${i.karten ? `<div class="wo-lg"><i class="wo-lg__z">${WO.ic('karte')}</i><span class="wo-mk">Menus</span><b>${E(wname('karten'))}</b><p>Dishes, drinks and prices. Website and PDF come from one source.</p><a class="wo-lk" href="${E(kartenAdresse())}">Open ${E(wname('karten'))}</a></div>` : ''}
      </div>
      <h2 class="wo-zw">Often <em>used</em></h2>
      <div class="wo-aufg ws-aufgaben">${AUFG.map(([ziel, tt, s], n) => `${ziel ? `<button class="wo-ag ws-ag" type="button" data-gehe="${E(ziel)}">` : `<a class="wo-ag ws-ag" href="${E(kartenAdresse())}">`}<span class="wo-ag__b">${fotos.length ? `<img src="${E(bild(fotos[n % fotos.length]))}" alt="" decoding="async">` : ''}</span><span class="wo-ag__t"><i class="wo-ag__z">${WO.ic(ZK[ziel] || (ziel ? 'stift' : 'karte'))}</i><b>${E(tt)}</b><span>${E(s)}</span></span>${ziel ? '</button>' : '</a>'}`).join('')}</div>
      <h2 class="wo-zw">The website, <em>section by section</em></h2>
      <div class="wo-ber ws-bereiche">${i.website.map(b => { const o = ae.filter(x => b.seiten.some(s => s.datei === x.seite)).length;
        return `<button class="wo-bk ws-bk" type="button" title="${E(b.satz)}" data-ws-bk="${E(b.key)}" data-gehe="b:${E(b.key)}"><span class="wo-bk__b">${b.foto ? `<img src="${E(bild(b.foto))}" alt="" decoding="async">` : ''}</span><span class="wo-bk__t"><b>${E(b.name)}</b><small>${E(mz(b.seiten.length, 'page', 'pages'))}${o ? ' · ' + o + ' waiting' : ''}</small><span>${E(b.satz)}</span></span><i class="wo-bk__p">${WO.ic('pfeil')}</i></button>`; }).join('')}</div>` });
    rest.querySelectorAll('[data-gehe]').forEach(b => b.addEventListener('click', () => geh(b.getAttribute('data-gehe'))));
    m.append(rest);
    return;
  }
  m.append(titel(wnameW() + ' · ' + i.name, gruss, 'What would you like to change today?',
      'Here you look after the website: every text, every photo, every detail. Everything waits in the draft first. It goes on the website only when you publish, and you can restore any earlier version.',
      [el('a', { class: 'kn kn--klein', href: pruefLink('') }, el('span', {}, 'Checks'), el('i', { 'aria-hidden': 'true', html: PF }))], false, i.kleid.foto),
    el('div', { class: 'ws-lage platte' },
      el('div', { class: 'ws-lg' }, mono('Draft'), el('b', {}, ae.length ? mz(ae.length, 'change waiting', 'changes waiting') : 'Nothing waiting'),
        el('span', {}, ae.length ? 'Saved. Not on the website yet.' : 'What you save collects here.'), ae.length ? link('View and publish', () => geh('entwurf')) : null),
      el('div', { class: 'ws-lg' }, mono('Website'), el('b', {}, z ? 'Published ' + tag(z.zeit) : 'As built'),
        el('span', {}, mz(i.seiten.length, 'page', 'pages') + sprachen + '.' + (z && z.notiz ? ' Last: ' + z.notiz : '')), el('a', { class: 'ws-link', href: i.online + i.seiten[0].datei, target: '_blank', rel: 'noopener' }, 'Open website')),
      i.karten ? el('div', { class: 'ws-lg' }, mono('Menus'), el('b', {}, wname('karten')), el('span', {}, 'Dishes, drinks and prices. Website and PDF come from one source.'), el('a', { class: 'ws-link', href: kartenAdresse() }, 'Open ' + wname('karten'))) : null),
    el('h2', { class: 'ws-zw' }, 'Often ', el('em', {}, 'used')),
    el('div', { class: 'ws-aufgaben' }, AUFG.map(([ziel, t, s]) => el(ziel ? 'button' : 'a', ziel ? { class: 'ws-ag', type: 'button', onclick: () => geh(ziel) } : { class: 'ws-ag', href: kartenAdresse() }, el('b', {}, t), el('span', {}, s), el('em', { html: PF })))),
    el('h2', { class: 'ws-zw' }, 'The website, ', el('em', {}, 'section by section')),
    el('div', { class: 'ws-bereiche' }, i.website.map(b => {
      const offen = ae.filter(x => b.seiten.some(s => s.datei === x.seite)).length;
      return el('button', { class: 'ws-bk', type: 'button', title: b.satz, 'data-ws-bk': b.key, onclick: () => geh('b:' + b.key) },
        el('span', { class: 'ws-bk__b' }, b.foto ? el('img', { src: bild(b.foto), alt: '', decoding: 'async' }) : null),
        offen ? el('span', { class: 'ws-bk__o' }, offen + ' waiting') : null,
        el('span', { class: 'ws-bk__n' }, el('b', {}, b.name), el('small', {}, mz(b.seiten.length, 'page', 'pages')), el('i', { html: PF })));
    })));
}

// ---------------------------------------------------------------- Bereich der Website: Stellen links, Seite rechts
function stZeile(s, seite) {
  const p = Z.offen[['text', seite, s.h, s.n].join('|')];
  const text = p ? el('span', { html: p.neu }).textContent : s.neu != null ? s.neu : s.t;
  return el('button', { type: 'button', class: 'ws-st' + (s.neu != null ? ' ws-geaendert' : '') + (p ? ' ws-offen' : ''), 'data-h': s.h, 'data-n': s.n, 'aria-pressed': 'false', disabled: !!s.zu,
    onclick: ev => oeffne({ seite, h: s.h, n: s.n }, ev.currentTarget, null, { rollen: true }) },
    el('small', {}, (TAGNAME[s.tag] || 'Text') + (s.gleich > 1 ? ' · ' + s.gleich + '× on the page' : '') + (s.neu != null ? (s.nur ? ' · translation changed' : ' · changed') : '') + (p ? ' · not saved' : '')),
    el('span', { 'data-ws-zeigt': '1' }, text));
}
let dxFotos = new Set();   // Fotos, die in der Abschnittsliste schon stehen (je Zeichnen neu)
function fotoMotiv(src) {
  const name = src.split('?')[0].split('/').pop().replace(/\.[a-z]+$/i, '').replace(/-(?:m|\d{3,4})$/, '');
  return Z.info.abschnitt_fotos?.motive?.[name] || name;
}
function dxSummary(g, v, zusatz) {   // Abschnitt wie in Fassung 17: Foto, Titel, «Section 2 of 12 · shown»
  const echte = v.gruppen.filter(x => x.h && !x.fest), nr = echte.indexOf(g) + 1;
  const f = g.fotos.find(x => x.klein && !dxFotos.has(fotoMotiv(x.klein)));
  const src = f ? f.klein : ersatzFoto(g, v.seite || Z.seite);
  if (src) dxFotos.add(fotoMotiv(src));
  const wo = nr ? 'Section ' + nr + ' of ' + echte.length + ' · ' + (g.aus ? 'hidden' : 'shown') : g.fest ? 'On every page' : 'Other texts';
  return el('summary', { class: 'dx-abz' }, src ? el('img', { src: bild(src), alt: '', decoding: 'async' }) : el('span', { class: 'dx-abz__o', html: dic(g.fest ? 'web' : 'text') }),
    el('div', {}, el('b', g.titel ? { 'data-sprache-nicht': '' } : {}, (DE24 && !g.h && g.titel === 'Other texts' ? 'Weitere Texte' : g.titel) || (g.zu ? 'Menu' : 'Section')),   /* Fehlerjagd TIDE: Texte ausserhalb eines Abschnitts heissen vom Server «Other texts» und standen unübersetzt */ el('small', {}, zusatz ? wo + ' · ' + zusatz : wo + ' · ' + mz(g.stellen.length, 'text', 'texts') + (g.fotos.length ? ' · ' + mz(g.fotos.length, 'photo', 'photos') : ''))),
    el('span', { class: 'dx-aug', html: dic(g.aus ? 'verbergen' : g.zu ? 'menu' : 'auge') }), el('span', { class: 'dx-pr', html: dic('winkel') }));
}
function ersatzFoto(g, seite) {   // passendes Foto des Hauses für einen Abschnitt ohne eigenes (catgun.json «abschnitt_fotos»), nie zweimal dieselbe Datei in der Liste
  const c = Z.info.abschnitt_fotos || {};
  const liste = g.fest ? c.fest : g.zu ? c.karten : (c.seiten || {})[seite];
  for (const k of (liste || []).concat(c.sonst || [])) {
    const p = 'assets/bild/' + k + '-480.webp';
    if (!dxFotos.has(fotoMotiv(p))) return p;
  }
  return '';
}
function gruppen(v) {
  const ort = $('#ws-gruppen'), seite = v.seite || Z.seite;
  const kartenLink = kartenAdresse(kartenZiel([], seite));
  if (DX) dxFotos = new Set(Z.info.website.map(b => b.foto).filter(Boolean).map(fotoMotiv));   // Die Reiter zeigen bereits die Fotos aller Seiten.
  leere(ort);
  v.gruppen.forEach((g, gi) => {
    if (g.zu) {
      ort.append(el('details', { class: 'ws-gr ws-gr--zu', 'data-g': gi }, DX ? dxSummary(g, v, g.zu === 'karten' ? 'In ' + wname('karten') : 'Locked') : el('summary', {}, el('b', {}, g.titel || 'Menu'), el('small', {}, g.zu === 'karten' ? wname('karten') : 'locked')),
        el('div', { class: 'ws-gr__text' }, el('p', {}, g.zu === 'karten' ? 'Dishes, drinks and prices on this menu come from the tool ' + anf(wname('karten')) + ', together with the PDF. Change them there, then everything matches.' : 'This section cannot be changed here.'),
          g.zu === 'karten' ? el('a', { class: 'ws-taste', href: kartenLink }, 'Open ' + wname('karten')) : null)));
      return;
    }
    const geaendert = g.stellen.some(s => s.neu != null) || g.fotos.some(f => f.neu);
    const d = el('details', { class: 'ws-gr' + (g.aus ? ' ws-ist-aus' : ''), 'data-g': gi, open: gi < 2 || geaendert || Z.gr.has(Z.seite + '|' + gi) },
      DX ? dxSummary(g, v) : el('summary', {}, el('b', {}, g.titel || 'Section'), el('small', {}, mz(g.stellen.length, 'text', 'texts') + (g.fotos.length ? ' · ' + mz(g.fotos.length, 'photo', 'photos') : ''))),
      g.stellen.map(s => stZeile(s, seite)),
      g.fotos.length ? el('div', { class: 'ws-fotos' }, g.fotos.map(f => el('button', { type: 'button', class: 'ws-foto' + (f.neu ? ' ws-geaendert' : ''), title: f.alt, 'data-sprache-nicht': '', disabled: !!f.zu, 'data-ws-foto-st': f.b + '|' + f.n, onclick: () => bildFenster({ seite, b: f.b, n: f.n }) },
        f.klein ? el('img', { decoding: 'async', src: bild(f.klein), alt: '' }) : null))) : null,   // ohne Adresse kein <img> (sonst fragt der Browser den Ordner an)
      g.stellen.some(s => s.zu === 'karten') ? el('div', { class: 'ws-gr__fuss', 'data-ws-zu': 'karten' }, 'The menu in this section is kept in the tool ', el('a', { class: 'ws-link', href: kartenLink }, anf(wname('karten'))), '.') : null,
      g.h && !g.fest ? abschnittFuss(seite, g) : null);
    d.addEventListener('toggle', () => { const k = Z.seite + '|' + gi; if (d.open) Z.gr.add(k); else Z.gr.delete(k); });
    ort.append(d);
  });
  const alt = $('.ws-ausgeblendet'); if (alt) alt.remove();
  if (v.ausgeblendet.length) ort.before(el('div', { class: 'ws-ausgeblendet' }, el('b', {}, 'Hidden on this page'),
    v.ausgeblendet.map(a => el('div', {}, el('span', {}, kurz(a.t, 70) || 'Section'), link('Show again', () => sende([{ art: 'aus', seite, h: a.h, n: a.n, an: false }], { titel: 'Visible again' }))))));
}
function suche(q) {
  q = q.trim().toLowerCase();
  $$('#ws-gruppen .ws-gr').forEach(g => {
    let treffer = 0;
    $$('.ws-st', g).forEach(x => { const ja = !q || x.textContent.toLowerCase().includes(q); x.hidden = !ja; if (ja) treffer++; });
    g.hidden = !!q && !treffer;
    if (q && treffer) g.open = true;
  });
}
function zeileOeffnen(h, n) {
  const z = $(`#ws-gruppen .ws-st[data-h="${h}"][data-n="${n}"]`);
  if (!z) return;
  const such = $('#ws-such'); if (such && such.value) { such.value = ''; suche(''); }
  z.closest('details').open = true;
  oeffne({ seite: Z.seite, h, n }, z, null, { zeigen: true });
}
async function zeichneWeb(opt) {
  const b = webBereich(Z.ansicht.slice(2)) || Z.info.website[0];
  if (!b.seiten.some(s => s.datei === Z.seite)) Z.seite = b.seiten[0].datei;
  const v = await ruf('GET', X('seite/' + HAUS + '/' + encodeURIComponent(Z.seite)));
  if (!opt.gilt()) return;
  const key = [b.key, Z.seite].join('|'), m = $('#ws-mitte');
  if (opt.halten && m.getAttribute('data-ws-web') === key && $('#ws-gruppen') && Z.vs[0]) {   // nach dem Speichern: Liste erneuern, die Seite bleibt an ihrer Stelle stehen
    const liste = $('.ws-stellen'), oben = liste.scrollTop, w = Z.wahl;
    gruppen(v);
    suche($('#ws-such').value);
    liste.scrollTop = oben;
    if (opt.neuLaden) await Z.vs[0].lade(true);
    /* Abnahme 28.11.2026: nur wieder öffnen, wenn in der Zwischenzeit nichts anderes gewählt wurde. Wer gleich nach «Save» die nächste Zeile anklickt,
       während die Vorschau neu lädt, behält deren Feld (vorher sprang es auf die gespeicherte Zeile zurück). */
    if (w && Z.wahl === w && w.art === 'text' && w.seite === Z.seite) { const z = $(`#ws-gruppen .ws-st[data-h="${w.h}"][data-n="${w.n}"]`); if (z) await oeffne(w, z, null, {}); }
    return;
  }
  m.setAttribute('data-ws-web', key);
  const name = el('span', { class: 'ws-mono' }, DX ? v.name + ' · as guests see it' : v.name);
  const vs = vorschau('entwurf', Z.seite, Z.sprache, el('div', { class: 'ws-vorschau__k' }, name,
    schmal() ? null : wahl2([{ wert: 'rechner', text: 'Computer' }, { wert: 'handy', text: 'Phone' }], Z.breite, x => { Z.breite = x; vs.passe(); }, 'Preview width'),
    Z.info.sprachen.length ? auswahl([{ wert: 'de', text: 'English' }].concat(Z.info.sprachen.map(s => ({ wert: s.code, text: s.name }))), Z.sprache, x => { Z.sprache = x; vs.sprache = x; vs.lade(true); }, 'Preview language', true) : null,
    DX ? null : el('a', { href: Z.info.online + Z.seite, target: '_blank', rel: 'noopener' }, 'Open full size')));
  Z.vs = [vs];
  const [a1, a2] = zweiteilig(b.name);
  const reiter = b.seiten.length > 1 ? el('div', { class: 'ws-reiter' },
    b.seiten.length > 5 ? auswahl(b.seiten.map(s => ({ wert: s.datei, text: s.name })), Z.seite, s => geh(Z.ansicht, { seite: s }), 'Page') :
      wahl2(b.seiten.map(s => ({ wert: s.datei, text: s.name })), Z.seite, s => geh(Z.ansicht, { seite: s }), 'Page'),
    el('span', { class: 'ws-leise' }, b.seiten.length + ' pages')) : null;
  if (DX) {   // Fassung 17 (Robert 24.11.2026): Kopfkarte der Seite, alle Seiten als Reiter, Vorschau links, Abschnitte rechts
    const nr = Z.info.website.indexOf(b) + 1, echte = v.gruppen.some(g => g.h && !g.fest && !g.zu);
    leere(m).append(dxKopf({ mono: wnameW() + ' · Page ' + nr + ' of ' + Z.info.website.length, h: b.name, foto: dxFoto(b), klein: true, status: false,
        satz: 'On the ' + (schmal() ? 'top' : 'left') + ' is the page the way guests see it. Click a text or a photo to change it, or pick a section ' + (schmal() ? 'below' : 'on the right') + '.',
        knoepfe: v.gruppen.some(g => g.zu === 'karten') ? [dxWk('Open ' + wname('karten'), 'menu', '', { href: kartenAdresse() })] : [] }),
      dxSeitenReiter(), reiter || '',
      el('div', { class: 'ws-arbeit dx-arbeit' }, vs.k,
        el('div', { class: 'platte ws-stellen dx-wab dx-p' },
          el('div', { class: 'dx-kopf' }, el('div', {}, el('div', { class: 'dx-mono', html: dic('text', 'dx-mi') + E_(b.name) + ' · sections' }), el('h4', {}, 'Click to change'))),
          el('label', { class: 'ws-suche dx-suchfeld' }, el('span', { html: dic('lupe') }), el('input', { type: 'text', id: 'ws-such', placeholder: 'Search the lines on this page', autocomplete: 'off', 'aria-label': 'Search the lines on this page', oninput: ev => suche(ev.target.value) })),
          el('div', { id: 'ws-gruppen' }),
          echte ? el('div', { class: 'dx-abf', html: dic('verbergen', 'dx-mi') + 'A section can be hidden and shown again later.' }) : null)));
  } else leere(m).append(titel('Section · ' + b.name, a1, a2, (b.satz ? b.satz + ' ' : '') + 'Click a text or a photo on the page, or pick one ' + (schmal() ? 'below' : 'on the left') + '.',
      v.gruppen.some(g => g.zu === 'karten') ? [el('a', { class: 'kn kn--klein', href: kartenAdresse() }, el('span', {}, 'Open ' + wname('karten')), el('i', { 'aria-hidden': 'true', html: PF }))] : null, true),
    reiter || '',   // ein Bereich mit nur einer Seite hat keine Reiter (append(null) schriebe «null» in die Ansicht)
    el('div', { class: 'ws-arbeit' },
      el('div', { class: 'platte ws-stellen' },
        el('label', { class: 'ws-suche' }, el('span', { html: LUPE }), el('input', { type: 'text', id: 'ws-such', placeholder: 'Search text on this page', autocomplete: 'off', 'aria-label': 'Search text on this page', oninput: ev => suche(ev.target.value) })),
        el('div', { id: 'ws-gruppen' })),
      vs.k));
  gruppen(v);
  if (Z.wahl && Z.wahl.seite === Z.seite) {
    const w = Z.wahl;
    vs.nach = () => { if (w.art === 'bild') bildFenster(w); else zeileOeffnen(w.h, w.n); };
  }
}

// ---------------------------------------------------------------- Zeiten und Preise
/* bureau-F47: Preis-Zeichen aus der Hausdatei (haus-bureau.json «preis_zeichen», bei KINILAW PHP und ₱); die Reste der Vorlage (CHF, Fr., €, EUR, Uhr) sind weg */
const ZART = { zeiten: /\d{1,2}[.:]\d{2}|\b\d{1,2}\s?(?:AM|PM|Uhr)\b/ };   // TIDE: «16 Uhr»
function zPreis() { const q = (Z.info && Z.info.preis_zeichen) || ''; if (zPreis.q !== q) { zPreis.q = q; try { zPreis.re = q ? new RegExp(q) : null; } catch (e) { zPreis.re = null; } } return zPreis.re; }
function zArt(t) { const p = zPreis(); return p && p.test(t) ? 'preise' : ZART.zeiten.test(t) ? 'zeiten' : 'masse'; }
/* Robert 03.12.2026: «Times» und «Phone, address & hours» mit Bildern, Symbolen und Bewegung. Die Öffnungszeiten ändert Julie einmal
   («einmal an einer Stelle anpassen und dann passt es sich überall an»): eine Karte mit «Opens» und «Closes», in beiden Ansichten dieselben Werte.
   «Times» zeigt darunter nur die Zeiten, die nicht die Öffnungszeiten sind. */
/* bureau-N06: nur Breiten anfordern, die es von diesem Foto gibt (Z.info.foto_breiten vom Server); fehlt die gewünschte, die nächstkleinere, sonst die kleinste */
const fotoAdr = (b, gr) => {
  if (!b) return '';
  const soll = gr || 800, da = (Z.info && Z.info.foto_breiten && Z.info.foto_breiten[b]) || null;
  const br = !da || !da.length || da.includes(soll) ? soll : (da.filter(x => x <= soll).pop() || da[0]);
  return bild('assets/bild/' + b + '-' + br + '.webp');
};
function stunde(v) {   // «7AM», «10PM», «7:30AM», «19:00» → Stunde als Zahl; sonst null (dann fällt nur der Tagesbalken weg)
  if (/^\s*mitternacht\s*$/i.test(v || '')) return 24;   // TIDE: «bis Mitternacht»
  v = String(v || '').replace(/\s*Uhr\s*$/i, '');        // TIDE: «16 Uhr»
  const m = /^\s*(\d{1,2})(?:[:.](\d{2}))?\s*(AM|PM)?\s*$/i.exec(v || '');
  if (!m || (m[3] ? +m[1] < 1 || +m[1] > 12 : +m[1] > 24 || +m[1] === 24 && +(m[2] || 0) > 0) || +(m[2] || 0) > 59) return null;
  let h = m[3] ? +m[1] % 12 + (/pm/i.test(m[3]) ? 12 : 0) : +m[1];
  return h + (+(m[2] || 0)) / 60;
}
/* bureau-F44 (Prüfung 07.12.2026): Uhrzeiten im Text ohne Lookbehind. Safari vor 16.4 (ältere iPads) bricht sonst schon beim Einlesen
   der ganzen Datei ab. Das Zeichen vor der Uhrzeit wird mitgefangen und nicht mitgezählt. */
const ZEIT_RE = /(^|[^\d:.])(\d{1,2}[:.]\d{2})(?!\d)|(^|[^\w:.])(\d{1,2}\s?(?:AM|PM))(?!\w)/gi;
function zeitenIn(t) { const aus = []; String(t || '').replace(ZEIT_RE, (m, a, b, c, d) => { aus.push(b || d); return m; }); return aus; }
function zeitMuster(v) {   // «7AM» auch als «7 AM»
  const m = /^(\d{1,2}(?:[:.]\d{2})?)\s*([A-Za-z]{1,4})$/.exec((v || '').trim());
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return m ? esc(m[1]) + '\\s*' + esc(m[2]) : (v || '').trim().split(/\s+/).map(esc).join('\\s+');
}
function markiert(t, paare) {   // Satz der Website mit dem neuen Wert an Stelle des alten, golden: so sieht er nach dem Veröffentlichen aus
  const E = WO.esc(t), P = paare.filter(p => p[0]).map(p => [new RegExp('^' + zeitMuster(WO.esc(p[0])) + '$'), WO.esc(p[1] || p[0]), zeitMuster(WO.esc(p[0]))]);
  if (!P.length) return E;
  return E.replace(new RegExp('(^|[^\\w:.])(' + P.map(p => p[2]).join('|') + ')(?![\\w])', 'g'), (m, v, x) => { const p = P.find(q => q[0].test(x)); return v + '<mark>' + (p ? p[1] : x) + '</mark>'; });   // bureau-F44: ohne Lookbehind
}
function angFeld(a, beiAenderung) {   // Feld einer Angabe mit Prüfung und Vormerken (wie bisher), meldet den neuen Wert
  const key = 'angabe|' + a.key, p = Z.offen[key];
  const f = el('input', Object.assign({ type: a.art === 'mail' ? 'email' : a.art === 'telefon' ? 'tel' : a.art === 'link' ? 'url' : 'text', id: 'ws-ang-' + a.key, value: p ? p.neu : a.wert,
    autocomplete: 'off', spellcheck: 'false', 'data-ws-angabe': a.key }, a.leer ? { placeholder: 'Not entered yet' } : {}));
  const warn = el('p', { class: 'ws-ang__warn', role: 'alert', hidden: true });
  f.addEventListener('input', () => {
    const v = f.value.trim();
    const w = a.leer && !v ? '' : a.uhr && (stunde(v) == null || /[AP]M/i.test(v))
      ? 'Geben Sie eine Uhrzeit ein, zum Beispiel 16:30.' : (ANG_PRUEF[a.art] || ANG_PRUEF.text)(v);
    warn.hidden = !w || !v && (a.art !== 'text' || a.leer); warn.textContent = w;   // TIDE: ein nicht belegtes Feld darf leer bleiben
    f.setAttribute('aria-invalid', w ? 'true' : 'false');
    eingabe(key, { art: 'angabe', key: a.key, neu: v }, v === a.wert);
    if (beiAenderung) beiAenderung(v);
  });
  const zurueck = a.geaendert ? link(a.leer ? 'Empty again' : 'Back to original: ' + anf(a.original), () => { f.value = a.original; f.dispatchEvent(new Event('input', { bubbles: true })); }, { 'data-ws-ang-zurueck': a.key }) : null;
  return { f, warn, zurueck, jetzt: () => f.value.trim() };
}
function woGenau(liste, paare, vorschau) {   // jeder Satz einmal, mit dem neuen Wert
  const saetze = [];
  liste.forEach(b => {
    let s = saetze.find(x => x.t === b.t);
    if (!s) saetze.push(s = { t: b.t, kompakt: b.kompakt, seiten: [], uhr: new Set() });
    if (!s.seiten.includes(b.name)) s.seiten.push(b.name);
    if (b.uhr) s.uhr.add(b.uhr);
  });
  const inhalt = el('div', { class: 'ws-wg' });
  const d = el('details', { class: 'ws-ang__wo ws-wg__d' }, el('summary', { html: dic('lupe', 'dx-ico') + '<span>Where exactly? ' + mz(saetze.length, 'sentence', 'sentences') + ', as they will read</span>' }), inhalt);
  d._zeichne = () => { if (d.open) leere(inhalt).append(...saetze.map(s => el('div', { class: 'ws-wg__s' },
    el('p', { html: vorschau ? vorschau(s, paare()) : markiert(s.t, paare()), 'data-sprache-nicht': '' }), el('span', { class: 'ws-mono' }, s.seiten.length > 5 ? 'On ' + s.seiten.length + ' pages' : s.seiten.join(' · '))))); };
  d.addEventListener('toggle', d._zeichne);
  return d;
}
function barUhrText(wert, ende, kompakt) {
  const h = stunde(wert);
  if (h == null || /[AP]M/i.test(wert)) return '';
  if (ende && (h === 0 || h === 24)) return kompakt ? '24' : 'Mitternacht';
  const ganz = Math.floor(h) % 24, minute = Math.round((h - Math.floor(h)) * 60);
  return ganz + (minute ? ':' + String(minute).padStart(2, '0') : '') + (kompakt ? '' : ' Uhr');
}
function barUhrVorschau(satz, paare) {
  const text = WO.esc(satz.t);
  const [auf, zu] = paare.map(([alt, neu], i) => [barUhrText(alt, i === 1, satz.kompakt), barUhrText(neu, i === 1, satz.kompakt)]);
  if (satz.kompakt) return '<mark>' + (auf[1] || auf[0]) + '</mark>–<mark>' + (zu[1] || zu[0]) + '</mark>';
  return [auf, zu].map(([alt, neu], i) => {
    if (!alt || !satz.uhr.has(i ? 'zu' : 'auf')) return { start: -1 };
    const treffen = [...text.matchAll(new RegExp('(^|[^\\w:.])(' + zeitMuster(alt) + ')(?!\\w)', 'g'))];
    const t = i ? treffen[treffen.length - 1] : treffen[0];
    return { alt, neu, start: t ? t.index + t[1].length : -1 };
  })
    .filter(x => x.alt && x.start >= 0)
    .sort((a, b) => b.start - a.start)
    .filter((x, i, arr) => !i || x.start !== arr[i - 1].start)
    .reduce((s, x) => s.slice(0, x.start) + '<mark>' + (x.neu || x.alt) + '</mark>' + s.slice(x.start + x.alt.length), text);
}
function stundenKarte(d, o) {   // o: Standort (KINILAW: Siargao, Hamburg) mit den Schlüsseln seiner Zeiten; ohne o die Zeiten des Hauses
  o = o || { auf: 'auf', zu: 'zu' };
  const auf = d.angaben.find(a => a.key === o.auf), zu = d.angaben.find(a => a.key === o.zu);
  if (!auf || !zu) return null;
  const F = Z.info.angaben_fotos || {}, h24 = !/[AP]M/i.test(auf.wert + zu.wert);
  const fa = angFeld(auf, () => malen()), fz = angFeld(zu, () => malen());
  const gA = el('b', { class: 'ws-std__zeit' }), gZ = el('b', { class: 'ws-std__zeit' });
  const band = el('i', { class: 'ws-tag__auf' }), sonne = el('span', { class: 'ws-tag__m ws-tag__m--auf', html: dic('sonne', 'dx-ico') }), mond = el('span', { class: 'ws-tag__m ws-tag__m--zu', html: dic('mond', 'dx-ico') });
  const tag = el('div', { class: 'ws-tag', 'aria-hidden': 'true' }, el('i', { class: 'ws-tag__bahn' }), band, sonne, mond,
    ...[0, 6, 12, 18, 24].map(h => el('span', { class: 'ws-tag__h', style: 'left:' + (h / 24 * 100) + '%' }, h24 ? String(h).padStart(2, '0') + ':00' : h === 0 || h === 24 ? '12AM' : h === 12 ? '12PM' : h < 12 ? h + 'AM' : (h - 12) + 'PM')));
  let karte = null;
  const zahl = Math.max(auf.stellen, zu.stellen), seitenZahl = Math.max(auf.seiten, zu.seiten);
  if (h24) { gA.setAttribute('data-sprache-nicht', ''); gZ.setAttribute('data-sprache-nicht', ''); }
  function setze(b, v) { if (h24 && v) v = uhrWert(v); if (b.textContent === v) return; b.textContent = v || '–'; b.classList.toggle('ws-std__zeit--lang', (v || '').length > 7); b.classList.remove('ws-neu'); void b.offsetWidth; b.classList.add('ws-neu'); }   // TIDE: «Mitternacht» passt nur kleiner in die Hälfte
  function malen() {
    setze(gA, fa.jetzt()); setze(gZ, fz.jetzt());
    if (karte) karte.querySelectorAll('.ws-wg__d').forEach(x => x._zeichne());
    const a = stunde(fa.jetzt()), z = stunde(fz.jetzt());
    tag.hidden = a == null || z == null;
    if (!tag.hidden) {
      const l = a / 24 * 100, r = (z <= a ? z + 24 : z) / 24 * 100;
      band.style.left = l + '%'; band.style.width = Math.min(100 - l, r - l) + '%';
      sonne.style.left = l + '%'; mond.style.left = Math.min(100, r) + '%';
    }
  }
  const seite = (cls, foto, ic, wort, gross, feld, label) => el('div', { class: 'ws-std__h ' + cls },
    el('div', { class: 'ws-std__b' }, foto ? el('img', { src: fotoAdr(foto, 1200), alt: '', decoding: 'async' }) : null),
    el('div', { class: 'ws-std__t' }, el('span', { class: 'ws-std__wort', html: dic(ic, 'dx-ico') + '<span>' + wort + '</span>' }), gross));
  karte = el('section', { class: 'platte ws-karte ws-std', 'data-ws-form': 'stunden' },
    el('div', { class: 'ws-std__bild' }, seite('ws-std__h--auf', F[o.auf], 'sonne', 'Opens daily', gA), seite('ws-std__h--zu', F[o.zu], 'mond', 'Closes daily', gZ), tag),
    el('div', { class: 'ws-std__felder' },
      el('div', { class: 'ws-ang__zeile feld' }, el('label', { for: fa.f.id }, auf.label), fa.f, fa.warn, fa.zurueck),
      el('div', { class: 'ws-ang__zeile feld' }, el('label', { for: fz.f.id }, zu.label), fz.f, fz.warn, fz.zurueck)),
    wocheKasten(o.seite || (Z.info.zusatz || {}).seite),
    el('div', { class: 'ws-std__fuss' },
      el('p', { class: 'ws-std__wirk', html: dic('check', 'dx-ico') + '<span>You change it once. It changes in <b>' + mz(zahl, 'spot', 'spots') + '</b> on ' + mz(seitenZahl, 'page', 'pages') + ' at the same time.</span>' }),
      woGenau(auf.beispiel.concat(zu.beispiel), () => [[auf.wert, fa.jetzt()], [zu.wert, fz.jetzt()]], auf.uhr ? barUhrVorschau : null)));
  malen();
  return karte;
}
/* Robert 05.12.2026: Öffnungszeiten je Wochentag (auch geschlossen). Tage wie «Opens/Closes daily» bleiben leer; abweichende Tage stehen auf «Visit»
   als Zeile «Except …», und die Anzeige «Open now» der Website richtet sich danach. */
function wocheFehler(op) {
  return op.art === 'woche' && Object.values(op.tage || {}).some(t => t.art === 'zeit' && (!t.auf || !t.zu));
}
function wocheKasten(seite) {
  if (!seite) return null;
  const TAGE = DE24 ? [[1, 'Montag'], [2, 'Dienstag'], [3, 'Mittwoch'], [4, 'Donnerstag'], [5, 'Freitag'], [6, 'Samstag'], [0, 'Sonntag']]   // KINILAW: wie auf der Website
    : [[1, 'Monday'], [2, 'Tuesday'], [3, 'Wednesday'], [4, 'Thursday'], [5, 'Friday'], [6, 'Saturday'], [0, 'Sunday']];
  const key = 'woche|' + seite, stand = Z.stand.daten.woche || {};
  if (seite === (Z.info.zusatz || {}).seite && Z.offen.woche) {
    Z.offen[key] ||= { ...Z.offen.woche, seite };
    delete Z.offen.woche;
  }
  const alt = stand.seiten?.[seite] || (stand.seite === seite ? stand.tage : {}) || {};
  const tage = JSON.parse(JSON.stringify(Z.offen[key]?.tage || alt));
  const satz = el('p', { class: 'ws-wo__satz' });
  const kurz_ = () => TAGE.map(([i, n]) => { const x = tage[i]; return !x ? '' : x.art === 'zu' ? n + (DE24 ? ' geschlossen' : ' closed') : x.auf && x.zu ? n + ' ' + (DE24 ? uhrText(x.auf, x.zu) : x.auf + ' – ' + x.zu) : ''; }).filter(Boolean).join(' · ');
  function merk() {
    const zeiten = Object.fromEntries(Object.entries(tage).map(([k, x]) => [k, x.art === 'zu' ? { art: 'zu' } : { art: 'zeit', auf: x.auf || '', zu: x.zu || '' }]));
    eingabe(key, { art: 'woche', seite, tage: zeiten }, JSON.stringify(zeiten) === JSON.stringify(alt));
    satz.textContent = kurz_() ? (DE24 ? 'Auf der Seite ' + ((Z.info.seiten.find(x => x.datei === seite) || {}).name || '') + ': «Ausser · ' + kurz_() + '»' : 'On Visit: «Except · ' + kurz_() + '»') : 'Every day as above.';
    if (DE24 && kurz_()) satz.setAttribute('data-sprache-nicht', ''); else satz.removeAttribute('data-sprache-nicht');
  }
  const reihen = TAGE.map(([i, n]) => {
    const x = tage[i] || {};
    const fa = el('input', { type: 'text', value: x.auf || '', placeholder: 'Opens', 'aria-label': n + ' opens', disabled: x.art !== 'zeit' });
    const fz = el('input', { type: 'text', value: x.zu || '', placeholder: 'Closes', 'aria-label': n + ' closes', disabled: x.art !== 'zeit' });
    fa.addEventListener('input', () => { tage[i] = Object.assign({}, tage[i], { art: 'zeit', auf: fa.value.trim() }); merk(); });
    fz.addEventListener('input', () => { tage[i] = Object.assign({}, tage[i], { art: 'zeit', zu: fz.value.trim() }); merk(); });
    const w = wahl2([{ wert: 'gleich', text: 'As above' }, { wert: 'zeit', text: 'Other hours' }, { wert: 'zu', text: 'Closed' }], x.art || 'gleich', v => {
      if (v === 'gleich') delete tage[i]; else tage[i] = Object.assign({}, tage[i], { art: v });
      fa.disabled = fz.disabled = v !== 'zeit'; if (v === 'zeit') fa.focus(); merk();
    }, n);
    return el('div', { class: 'ws-wo__z' }, el('b', {}, n), w, fa, fz);
  });
  merk();
  return el('details', { class: 'ws-wo', open: !!Object.keys(tage).length }, el('summary', { html: dic('kalender', 'dx-ico') + '<span>Different hours on some days</span>' }),
    el('div', { class: 'ws-wo__liste' }, ...reihen), satz);
}

function angKarte(a) {   // Telefon, Adresse: Bild links, Feld rechts
  const F = Z.info.angaben_fotos || {}, IC = { telefon: 'tel', mail: 'chat', link: 'web' };
  const fd = angFeld(a, () => karte.querySelectorAll('.ws-wg__d').forEach(x => x._zeichne()));
  const offenLeer = a.leer && !a.wert;   // TIDE: nicht belegt, die Zeile steht ausgeblendet auf der Website
  const seiteL = ((a.beispiel || [])[0] || {}).name || '';
  const lage = el('p', { class: 'ws-klein ws-ang__lage' }, offenLeer ? 'Not on the website yet. Once you enter it, it shows on the page ' + seiteL + ' as its own line, and guests see it after you publish.'
    : (a.art === 'link' ? 'Target of ' + mz(a.links, 'link', 'links') : 'Appears ' + a.stellen + '×' + (a.links ? ' and as ' + mz(a.links, 'link', 'links') : '')) + ' on ' + mz(a.seiten, 'page', 'pages') + '.' + (a.geaendert && !a.leer ? ' Original: ' + anf(a.original) + '.' : ''));
  const karte = el('section', { class: 'platte ws-karte ws-angk', 'data-ws-form': 'angaben' },
    el('div', { class: 'ws-angk__b' }, F[a.key] ? el('img', { src: fotoAdr(F[a.key], 800), alt: '', decoding: 'async' }) : null, el('span', { class: 'ws-angk__z', html: dic(IC[a.art] || (/^adresse/.test(a.key) ? 'pin' : 'text'), 'dx-ico') })),
    el('div', { class: 'ws-angk__t ws-ang__zeile feld' }, el('label', { for: fd.f.id }, a.label), fd.f, fd.warn, lage, fd.zurueck,
      a.beispiel.length && !offenLeer ? woGenau(a.beispiel, () => [[a.wert, fd.jetzt()]]) : null));
  return karte;
}

/* Robert 05.12.2026: «Und warum kann man hier … keine anderen Zeiten hinzufügen? Und hier kann man auch nicht eine weitere Telefonnummer oder andere Adresse
   noch hinzufügen.» Weitere Angaben stehen als eigene Zeile in der Liste auf «Visit» (Where · Open · Brekky · Call …). Bezeichnung und Wert frei,
   Telefon wird anrufbar. Eine Liste für beide Ansichten (Times: Zeiten, Phone, address & hours: Telefon und Adresse). */
function zusatzKarte(arten, liste) {
  const Zc = Z.info.zusatz || {};
  if (!Zc.seite) return null;
  const NAME = { zeit: ['uhr', 'Add a time', 'Hours', 'for example Happy hour', 'for example 4PM – 6PM'], telefon: ['tel', 'Add a phone number', 'Call', 'for example WhatsApp', Z.info.vorwahl ? Z.info.vorwahl + ' …' : ''], adresse: ['pin', 'Add an address', 'Where', 'for example Parking', 'Street, place'], link: ['web', 'Add a link', 'Link', 'for example Grab Food or TikTok', 'What guests see, for example Order on Grab'] };
  if (DE24) Object.assign(NAME, {   // KINILAW, TIDE: Beispiele ohne Dienste, die das Haus nicht belegt hat; Zeiten in 24 Stunden, Bezeichnung wie auf der Website
    zeit: ['uhr', 'Add a time', 'Zeiten', 'for example Kitchen', 'for example 12–15 Uhr'], telefon: ['tel', 'Add a phone number', 'Telefon', 'for example Second number', (Z.info.vorwahl || '+49') + ' …'],
    adresse: ['pin', 'Add an address', 'Ort', 'for example Entrance', 'Street, place'], link: ['web', 'Add a link', 'Link', 'for example Directions', 'What guests see, for example Route on the map'] });
  const ort = el('div', { class: 'ws-zs__liste' });
  const nameVon = sd => (Z.info.seiten.find(x => x.datei === sd) || {}).name || sd;
  const orteZ = (Zc.seiten || []).length > 1 ? Zc.seiten : null;   // KINILAW: jede Zeile steht auf der Seite des gewählten Standorts
  const seiteName = orteZ ? orteZ.map(nameVon).join(' or ') : nameVon(Zc.seite);
  function merk() {
    const gespeichert = JSON.stringify((Z.stand.daten && Z.stand.daten.zusatz) || []);
    const jetzt = liste.filter(z => z.wert.trim()).map(z => Object.assign({ seite: (orteZ && orteZ.includes(z.seite) ? z.seite : Zc.seite), art: z.art, label: z.label.trim() || NAME[z.art][2], wert: z.wert.trim() }, z.art === 'link' ? { ziel: (z.ziel || '').trim() } : {}));
    eingabe('zusatz', { art: 'zusatz', liste: jetzt }, JSON.stringify(jetzt) === gespeichert);
  }
  function zeichne_() {
    leere(ort);
    const hier = liste.filter(z => arten.includes(z.art));
    if (!hier.length) ort.append(el('p', { class: 'ws-klein ws-zs__nichts' }, 'Nothing added yet. A new line shows on the page ' + seiteName + ', under ' + (Zc.liste || 'the other details') + '.'));
    hier.forEach(z => {
      const fl = el('input', { type: 'text', value: z.label, placeholder: NAME[z.art][3], 'aria-label': 'Name of the line', maxlength: '40', autocomplete: 'off' });
      const fw = el('input', { type: z.art === 'telefon' ? 'tel' : 'text', value: z.wert, placeholder: NAME[z.art][4], 'aria-label': 'What it says', maxlength: '140', autocomplete: 'off' });
      fl.addEventListener('input', () => { z.label = fl.value; merk(); });
      fw.addEventListener('input', () => { z.wert = fw.value; merk(); });
      const fz = z.art === 'link' ? el('input', { type: 'url', value: z.ziel || '', placeholder: 'https://…', 'aria-label': 'Web address', maxlength: '300', autocomplete: 'off', class: 'ws-zs__ziel' }) : null;
      if (fz) fz.addEventListener('input', () => { z.ziel = fz.value; merk(); });
      const fo = orteZ ? el('select', { class: 'ws-zs__wo', 'aria-label': 'Page' }, ...orteZ.map(sd => el('option', { value: sd }, nameVon(sd)))) : null;
      if (fo) { fo.value = orteZ.includes(z.seite) ? z.seite : Zc.seite; fo.addEventListener('change', () => { z.seite = fo.value; merk(); }); }
      ort.append(el('div', { class: 'ws-zs__z' + (fz ? ' ws-zs__z--link' : '') }, el('span', { class: 'ws-zs__ic', html: dic(NAME[z.art][0], 'dx-ico') }), fo, fl, fw, fz,
        el('button', { type: 'button', class: 'ws-zs__weg', 'aria-label': 'Remove this line', html: ZU, onclick: () => { liste.splice(liste.indexOf(z), 1); merk(); zeichne_(); } })));
    });
  }
  zeichne_();
  return el('section', { class: 'platte ws-karte ws-zs' + (orteZ ? ' ws-zs--orte' : ''), 'data-ws-form': 'zusatz' },
    el('div', { class: 'ws-zs__kopf' }, el('b', {}, arten.length > 1 ? 'More phone numbers, addresses and links' : 'More times'),
      el('span', { class: 'ws-mono' }, 'As a new line on ' + seiteName)),
    ort,
    el('div', { class: 'ws-zs__kn' }, ...arten.map(a => el('button', { type: 'button', class: 'ws-taste ws-zs__dazu', html: dic('plus', 'dx-ico') + '<span>' + NAME[a][1] + '</span>',
      onclick: () => { liste.push({ seite: Zc.seite, art: a, label: '', wert: '' }); zeichne_(); const f = ort.querySelectorAll('input'); if (f.length) f[f.length - 2].focus(); } }))));
}

/* Robert 06.12.2026: «Das ist irgendwie doppelt gemoppelt. Können wir das zu einem zusammenfassen?» «Times» und «Phone, address & hours» zeigten oben
   dieselbe Karte mit den Öffnungszeiten. Jetzt EINE Ansicht «Phone, address & hours»: Öffnungszeiten einmal oben, darunter Telefon und Adresse,
   darunter alle anderen Zeiten der Website. Alte Wege zu «Times» (zahlen, ?aufgabe=zeiten) führen hierher. */
async function zeichneAngaben(opt) {
  /* Robert 05.12.2026: «Was ist das bitte für eine … unübersichtliche Übersicht?» «Times» zeigt nur Uhrzeiten (Preise gehören zu Menus), je Uhrzeit EINE Karte
     mit allen Stellen, an denen sie steht. Ein Klick auf die Uhrzeit öffnet das Feld; dort stehen alle anderen Stellen mit Haken und ändern sich mit.
     Foto nur, wo das Haus eins hat (zeiten_fotos), sonst keine leere Bildfläche. Öffnungszeiten: Karte oben, ein Wert für alle Stellen. */
  const m = $('#ws-mitte');
  const [d, ang] = await Promise.all([Z.info.zahlen ? ruf('GET', X('zahlen/' + HAUS)) : { gruppen: [] }, ruf('GET', X('angaben/' + HAUS))]);
  if (!opt.gilt()) return;
  const oben = window.scrollY;
  const ort = el('div', { class: 'ws-zt' });
  const eigen = z => (!(z.durch && z.durch.length) || z.neu || z.teils) && zArt(z.t) === 'zeiten';
  const zeilen = [].concat(...d.gruppen.map(g => g.zeilen.filter(eigen).map(z => Object.assign({ gruppe: g.name }, z))));
  const F = Z.info.zeiten_fotos || [];
  const gruppen = [];
  zeilen.forEach(z => {
    const k = [...new Set(zeitenIn(z.neu || z.t))].map(x => x.replace(/\s+/g, '').toUpperCase()).sort().join('|');
    let g = gruppen.find(x => x.k === k);
    if (!g) gruppen.push(g = { k, zeilen: [] });
    g.zeilen.push(z);
  });
  gruppen.forEach(g => {
    g.zeilen.sort((x, y) => (x.neu || x.t).length - (y.neu || y.t).length);
    g.kurz = g.zeilen[0];
    const f = F.find(x => g.zeilen.some(z => (z.t || '').includes(x.text)));
    const genutzt = new Set([...F.map(x => x.foto), ...gruppen.map(x => x.foto).filter(Boolean)]);   // Robert 05.12.2026: keine Karte ohne Foto, wo andere eins haben
    g.foto = f ? f.foto : (((Z.info.abschnitt_fotos || {}).sonst || []).find(k => !genutzt.has(k)) || '');
    g.name = f ? f.text : (g.kurz.ober || kurz(g.kurz.abschnitt || '', 40));
    g.orte = [].concat(...g.zeilen.map(z => z.orte.map(o => ({ seite: o.seite, n: o.n, h: z.h }))));
    g.seiten = [...new Set(g.orte.map(o => o.seite))];
  });
  const orte = Z.info.standorte || [];
  const zusatz = JSON.parse(JSON.stringify(Z.offen.zusatz?.liste || Z.stand.daten.zusatz || []));
  const std = orte.length ? null : stundenKarte(ang);
  const rest = ang.angaben.filter(a => !(std && (a.key === 'auf' || a.key === 'zu')));
  // KINILAW 11.12.2026: je Standort Zeiten, Telefon und Adresse unter seinem Namen; darunter die weiteren Zeilen (beim gewählten Standort)
  const jeOrt = orte.map(o => [dxSt('pin', o.name, 'Hours, phone and address'), stundenKarte(ang, o) || el('span'),
    el('div', { class: 'ws-angl' }, ...ang.angaben.filter(a => a.key === o.telefon || a.key === o.adresse).map(angKarte))]);
  leere(m).append(titel(orte.length ? 'Siargao · Hamburg' : 'All pages', 'Phone, address', '& hours.', orte.length ? 'Opening hours, phone and address of each place. What you change here changes on the page of that place, also in the link for calling. Below them: every other time on the website, each once.' : 'Phone, address and opening hours. What you change here changes in every spot on the website where it appears, also in the links for calling. Below them: every other time on the website, each once.'),
    ...(orte.length ? [].concat(...jeOrt, [el('div', { class: 'ws-angl' }, zusatzKarte(['telefon', 'adresse', 'link'], zusatz) || el('span'))])
      : [std || el('span'), el('div', { class: 'ws-angl' }, ...rest.map(angKarte), zusatzKarte(['telefon', 'adresse', 'link'], zusatz) || el('span'))]),
    !Z.info.zahlen ? el('span') : DX ? dxSt('uhr', 'Other times', gruppen.length ? mz(gruppen.length, 'time', 'times') + ' that are not the opening hours, each with all its spots' : 'Every time on the website is part of the opening hours') : el('h2', { class: 'ws-zt__h' }, 'Other times'), Z.info.zahlen ? ort : el('span'));
  const name = sd => (Z.info.seiten.find(x => x.datei === sd) || {}).name || sd;
  function zeigen(platz, g, knopf) {
    const offen = !platz.hidden;
    ort.querySelectorAll('.ws-zk__vs').forEach(x => { x.hidden = true; leere(x); });
    ort.querySelectorAll('[aria-expanded="true"]').forEach(x => { x.setAttribute('aria-expanded', 'false'); x.textContent = 'Show on page'; });
    Z.vs = [];
    if (offen) return;
    knopf.setAttribute('aria-expanded', 'true'); knopf.textContent = 'Close';
    const zaehl = {}; g.orte.forEach(o => { zaehl[o.seite] = (zaehl[o.seite] || 0) + 1; });
    const nr = {};
    let vs = null;
    const wahl = g.orte.length > 1 ? el('div', { class: 'ws-zk__wahl', role: 'group', 'aria-label': 'Spots' }) : null;
    const lade = (o, b) => {
      if (wahl) wahl.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      const zeig = () => vs.sende({ ws: 'zeige', h: o.h, n: o.n });
      if (vs && vs.seite === o.seite) { zeig(); return; }
      const neu = vorschau('entwurf', o.seite, 'de', el('div', { class: 'ws-vorschau__k' }, el('span', { class: 'ws-mono', html: dic('auge', 'dx-ico') + '<span>' + WO.esc(name(o.seite)) + ' · the spot is marked</span>' })));
      neu.nach = zeig;
      if (vs) vs.k.replaceWith(neu.k); else platz.append(neu.k);
      vs = neu; Z.vs = [vs];
    };
    if (wahl) g.orte.forEach(o => {
      nr[o.seite] = (nr[o.seite] || 0) + 1;
      const b = el('button', { type: 'button', class: 'ws-zk__ort', 'aria-pressed': 'false', onclick: () => lade(o, b) }, el('span', { html: dic('pin', 'dx-ico') }), name(o.seite) + (zaehl[o.seite] > 1 ? ' · ' + nr[o.seite] : ''));
      wahl.append(b);
    });
    platz.hidden = false;
    if (wahl) platz.append(wahl);
    lade(g.orte[0], wahl && wahl.firstChild);
    requestAnimationFrame(() => platz.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
  }
  function baue() {
    leere(ort);
    Z.vs = [];
    gruppen.forEach((g, n) => {
      const z = g.kurz, w = { seite: z.orte[0].seite, h: z.h, n: z.orte[0].n, orte: z.orte };
      const p = Z.offen[['text', w.seite, w.h, w.n].join('|')];
      const reihe = el('div', { class: 'ws-zl', 'data-ws-zahl': z.h, 'data-ws-orte': g.orte.length, 'data-ws-ort': w.seite + '|' + w.n });
      const wert = el('button', { class: 'ws-zl__wert', type: 'button', 'aria-pressed': 'false', onclick: () => oeffne(w, wert, reihe) }, el('span', { 'data-ws-zeigt': '1' }, p ? el('span', { html: p.neu }).textContent : z.neu || z.t));
      const zeigeOrt = el('div', { class: 'ws-zk__vs', hidden: true });
      const zeigKn = link('Show on page', () => zeigen(zeigeOrt, g, zeigKn), { 'aria-expanded': 'false' });
      const wo = g.seiten.length > 4 ? 'On ' + g.seiten.length + ' pages' : g.seiten.map(name).join(' · ');
      reihe.append(el('div', { class: 'ws-zt__kopf' }, el('b', { class: 'ws-zt__name' }, g.name), mono(mz(g.orte.length, 'spot', 'spots') + ' · ' + wo)), wert, zeigKn);
      ort.append(el('section', { class: 'platte ws-karte ws-angk ws-zk' + (g.foto ? '' : ' ws-zk--ohne'), style: '--i:' + n },
        g.foto ? el('div', { class: 'ws-angk__b' }, el('img', { src: fotoAdr(g.foto, 800), alt: '', decoding: 'async' }), el('span', { class: 'ws-angk__z', html: dic('uhr', 'dx-ico') })) : null,
        reihe, zeigeOrt));
    });
    if (!gruppen.length) ort.append(el('p', { class: 'kuhle ws-leer' }, 'Every time on the website is part of the opening hours.'));
    const zk = zusatzKarte(['zeit'], zusatz); if (zk) ort.append(zk);
  }
  baue();
  if (opt.halten) window.scrollTo(0, oben);
  const w = Z.wahl;
  if (opt.halten && w && w.art === 'text' && w.orte) {
    const treffer = $(`.ws-zl[data-ws-zahl="${w.h}"][data-ws-ort="${w.seite}|${w.n}"]`, ort);
    if (treffer) await oeffne(w, $('.ws-zl__wert', treffer), treffer);
  }
}

// ---------------------------------------------------------------- Angaben des Hauses (Telefon, E-Mail, Adresse, Links): einmal ändern, überall richtig
const ANG_PRUEF = {
  telefon: v => /^\+?[\d /()-]{8,24}$/.test(v) && /^(?:\D*\d){8,20}\D*$/.test(v) ? '' : 'A phone number has only digits and spaces, with at most one “+” at the start.',   // Fehlerjagd TIDE: wie der Server, auch «040/123456», «+49 (0)40 …»
  mail: v => /^[^@\s<>"]+@[^@\s<>"]+\.[a-z]{2,}$/i.test(v) ? '' : 'An email address looks like this: name@example.com',
  link: v => /^https:\/\/[^\s"<>]+$/.test(v) ? '' : 'A web address starts with https://',
  text: v => v ? '' : 'A detail with no value leaves a gap on the website.' };
// ---------------------------------------------------------------- Google-Texte: Titel und Beschreibung je Seite, mit Vorschau wie in der Trefferliste
async function zeichneGoogle(opt) {
  const m = $('#ws-mitte');
  let d;
  try { d = await ruf('GET', X('google/' + HAUS)); } catch (e) { return fehler(e); }
  if (!opt.gilt()) return;
  const RT = d.richtwert.titel, RB = d.richtwert.beschreibung;
  const liste = el('div', { class: 'ws-gt' });
  d.seiten.forEach(g => {
    const key = 'seo|' + g.seite, p = Z.offen[key];
    const t = el('input', { type: 'text', id: 'ws-gt-t-' + g.seite, value: p ? p.titel : g.titel, autocomplete: 'off', 'data-ws-gt': 'titel' });
    const b = el('textarea', { id: 'ws-gt-b-' + g.seite, rows: 3, 'data-ws-gt': 'beschreibung', disabled: !g.hat_beschreibung });
    b.value = p ? p.beschreibung : g.beschreibung;
    const zt = el('span', { class: 'ws-gt__zahl' }), zb = el('span', { class: 'ws-gt__zahl' });
    const vt = el('b', { class: 'ws-gt__vt' }), vb = el('span', { class: 'ws-gt__vb' });
    const zaehle = () => {
      zt.textContent = t.value.length + ' / ' + RT; zt.classList.toggle('ws-gt__zahl--lang', t.value.length > RT);
      zb.textContent = b.value.length + ' / ' + RB; zb.classList.toggle('ws-gt__zahl--lang', b.value.length > RB);
      vt.textContent = kurz(t.value || g.original_titel, RT + 1); vb.textContent = kurz(b.value, RB + 1);
    };
    const merk = () => {
      zaehle();
      if (t.value.trim() === g.titel && b.value.trim() === g.beschreibung) vergessen(key);
      else vormerken(key, { art: 'seo', seite: g.seite, titel: t.value, beschreibung: b.value });
    };
    t.addEventListener('input', merk); b.addEventListener('input', merk);
    zaehle();
    liste.append(el('section', { class: 'platte ws-karte ws-gt__karte', 'data-ws-seo': g.seite },
      el('div', { class: 'ws-gt__kopf' }, g.foto ? el('span', { class: 'ws-gt__bild' }, el('img', { src: bild(g.foto), alt: '', decoding: 'async' })) : null,
        el('div', {}, el('h2', {}, g.name), mono(g.seite + (g.geaendert ? ' · changed' : '')))),
      el('div', { class: 'ws-gt__vorschau', 'aria-label': 'How the page shows on Google' }, el('span', { class: 'ws-gt__adr' }, Z.info.name + ' › ' + g.seite), vt, vb),
      el('div', { class: 'feld' }, el('label', { for: t.id }, 'Title ', zt), t),
      el('div', { class: 'feld' }, el('label', { for: b.id }, 'Description ', zb), g.hat_beschreibung ? b : el('p', { class: 'ws-klein' }, 'This page has no description for Google.'))));
  });
  leere(m).append(titel('All pages', 'Google texts', 'per page.', 'This is how each page shows in Google results: the title is the line to click, the description is below it. Google shows about ' + RT + ' characters of title and ' + RB + ' characters of description. It cuts longer texts.'), liste);
}

// ---------------------------------------------------------------- Das Haus: Zimmer, Säle, Packages … (Felder aus der Beschreibung)
function edLink(t, e, knopf, ort) {
  edZu();
  const key = ['link', e.seite, t.h, t.n].join('|'), p = Z.offen[key];
  const f = el('input', { type: 'text', value: p ? p.neu : t.wert, autocomplete: 'off', inputmode: 'url', id: 'ws-link', 'data-ws-feld': 'link' });
  f.addEventListener('input', () => { if (f.value.trim() === t.wert) vergessen(key); else vormerken(key, { art: 'link', seite: e.seite, h: t.h, n: t.n, neu: f.value.trim() }); });
  ort.append(el('div', { class: 'ws-ed', 'data-ws-form': 'link' }, mono('Link · ' + (kurz(t.t, 50) || e.seite_name)),
    el('div', { class: 'feld' }, el('label', { for: 'ws-link' }, 'Where the link goes'), f),
    el('p', { class: 'ws-klein' }, 'An address starts with https://, mailto: or tel:, or it names a page or a PDF on the website.'),
    t.neu ? el('p', { class: 'ws-vorher' }, el('b', {}, 'Original: '), t.original) : null,
    el('div', { class: 'ws-ed__z' }, [t.neu ? link('Back to original', () => sende([{ art: 'weg', key }], { titel: 'Undone' })) : null, link('Close', edZu)].filter(Boolean))));
  knopf.setAttribute('aria-pressed', 'true');
}
/* Jeder Eintrag einer Liste zeigt sein Bild (Robert 19.10.2026: «in allen Tools Bilder dazu»): das erste Foto des Eintrags von der Website,
   ohne Foto ein ruhiges Feld mit den Anfangsbuchstaben, nie ein fremdes oder erfundenes Bild. Darunter die zweite Angabe (Datum, Aufgabe). */
function kopfBild(e) {
  const f = e.felder.find(x => (x.art === 'bild' || x.art === 'bilder') && x.teile.length && x.teile[0].klein);
  if (f) return el('span', { class: 'ws-eintrag__b' }, el('img', { src: bild(f.teile[0].klein), alt: '', decoding: 'async' }));
  if (e.bild_ersatz) return el('span', { class: 'ws-eintrag__b', title: 'Photo of the same person from another page of the website' }, el('img', { src: bild(e.bild_ersatz), alt: '', decoding: 'async' }));
  const k = (e.titel || '').split(/\s+/).filter(w => /^[A-ZÄÖÜ0-9]/.test(w)).slice(0, 2).map(w => w[0]).join('');
  return el('span', { class: 'ws-eintrag__b ws-eintrag__b--ohne', title: 'There is no photo here on the website' }, k || '·');
}
function unterZeile(e) {
  const f = e.felder.filter(x => x.art !== 'bild' && x.art !== 'bilder' && x.art !== 'link' && x.teile[0] && x.teile[0].t && x.teile[0].t !== e.titel)[0];
  return f ? kurz(f.teile[0].t, 80) : '';
}
async function zeichneHaus(opt) {
  const m = $('#ws-mitte'), key = Z.ansicht.slice(5);
  let d;
  try { d = await ruf('GET', X('bereich/' + HAUS + '/' + encodeURIComponent(key))); } catch (e) { return fehler(e); }
  if (!opt.gilt()) return;
  const oben = window.scrollY;
  const [a1, a2] = zweiteilig(d.name);
  leere(m).append(titel('The house · ' + d.name, a1, a2, d.satz + ' Everything here is read from the pages: ' + mz(d.eintraege.length, 'entry', 'entries') + '.', null, true));
  if (d.fehlt.length) m.append(el('p', { class: 'platte ws-karte' }, 'Some fields could not be found on the pages: ' + d.fehlt.slice(0, 3).join('; ') + '. ', el('a', { class: 'ws-link', href: pruefLink('bereich-feld') }, 'What to do?')));
  /* Freistehende Bildkarten, Text darunter (Robert 20.10.2026). Reihen gleichmässig verteilt, keine Karte allein, keine Reihe mit grosser Lücke
     (“wenn das nur so paar sind, dann mach 3 oben und 2 unten”): höchstens vier je Reihe, so viele Reihen wie nötig, dann gleich viele je Reihe, die letzte mittig */
  const n = d.eintraege.length, reihen = Math.ceil(n / 4) || 1;
  const raster = el('div', { class: 'ws-eintraege', style: '--ws-pro:' + Math.ceil(n / reihen) });
  if (d.eintraege.length) m.append(raster);
  d.eintraege.forEach((e, i) => {
    const id = key + ':' + i;
    const innen = el('div', { class: 'ws-eintrag__innen' });
    e.felder.forEach(f => {
      if (f.art === 'bild' || f.art === 'bilder') {
        innen.append(el('div', { style: 'padding-top:12px' }, mono(f.label)), el('div', { class: 'ws-fotos' }, f.teile.map(t => el('button', { class: 'ws-foto' + (t.neu ? ' ws-geaendert' : ''), type: 'button', disabled: !!t.zu, title: t.alt, onclick: () => bildFenster({ seite: e.seite, b: t.b, n: t.n }) },
          el('img', { decoding: 'async', src: bild(t.klein), alt: t.alt })))));
        return;
      }
      f.teile.forEach((t, ti) => {
        const reihe = el('div', { class: 'ws-zl' });
        const p = Z.offen[[f.art === 'link' ? 'link' : 'text', e.seite, t.h, t.n].join('|')];
        const wert = el('button', { class: 'ws-zl__wert', type: 'button', disabled: !!t.zu, 'aria-pressed': 'false', 'data-ws-teil': t.h,
          onclick: () => (f.art === 'link' ? edLink(t, e, wert, reihe) : oeffne({ seite: e.seite, h: t.h, n: t.n }, wert, reihe)) },
          el('span', { 'data-ws-zeigt': '1' }, f.art === 'link' ? (p ? p.neu : t.wert) : (p ? el('span', { html: p.neu }).textContent : t.t)));
        reihe.append(mono(f.label + (f.teile.length > 1 ? ' ' + (ti + 1) : '') + (t.neu ? ' · changed' : '')), wert);
        innen.append(reihe);
      });
    });
    const erste = (e.felder.find(f => f.teile[0] && f.teile[0].h && f.art !== 'link') || { teile: [] }).teile[0];
    innen.append(el('div', { class: 'ws-reihe', style: 'padding-top:14px' },
      erste ? taste('Show on page', () => inDerSeite(e.seite, { art: 'text', seite: e.seite, h: erste.h, n: erste.n })) : null,
      e.blk ? taste(e.aus ? 'Show again' : 'Hide', () => sende([{ art: 'aus', seite: e.seite, h: e.blk.h, n: e.blk.n, an: !e.aus }], { titel: e.aus ? 'Visible again' : 'Hidden' })) : null));
    const karte = el('details', { class: 'platte ws-eintrag', open: Z.auf.has(id), 'data-ws-eintrag': i },
      el('summary', {}, kopfBild(e), el('span', { class: 'ws-eintrag__t' }, mono((unterZeile(e) || e.seite_name) + (e.aus ? ' · hidden' : '')), el('b', {}, e.titel || 'Entry ' + (i + 1)),
        el('span', { class: 'ws-eintrag__auf' }, 'Edit'))), innen);
    karte.addEventListener('toggle', () => { if (karte.open) Z.auf.add(id); else Z.auf.delete(id); });
    raster.append(karte);
  });
  if (!d.eintraege.length) m.append(el('p', { class: 'kuhle ws-leer' }, 'The pages say nothing about this.'));
  if (opt.halten) window.scrollTo(0, oben);
}

// ---------------------------------------------------------------- Hinweis für Gäste
function datumZeigen(iso) { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(iso || ''); return m ? (DE24 ? `${m[3]}.${m[2]}.${m[1]}` : `${+m[3]} ${MONAT[+m[2] - 1]} ${m[1]}`) : (iso || ''); }
/* bureau-F04 (Prüfung 07.12.2026): Datum lesen wie der Server (api.py › _datum). '' = leer, null = nicht lesbar. */
function datumIso(x) {
  x = String(x || '').trim(); if (!x) return '';
  const mon = w => { const k = String(w).slice(0, 3).toLowerCase(), i = MONAT.findIndex(n => n.toLowerCase() === k); return i >= 0 ? i + 1 : k === 'mrz' ? 3 : ['jan', 'feb', 'mär', 'apr', 'mai', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dez'].indexOf(k) + 1; };   // Fehlerjagd TIDE: auch deutsche Monatsnamen («24. Mai 2026», «März», «Okt.»)
  let m, j, mo, t;
  if ((m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(x))) [j, mo, t] = [+m[1], +m[2], +m[3]];
  else if ((m = /^(\d{1,2})[./](\d{1,2})[./](\d{4})$/.exec(x))) [j, mo, t] = [+m[3], +m[2], +m[1]];
  else if ((m = /^(\d{1,2})\.?\s+([A-Za-zÄäÖöÜü]{3,9})\.?,?\s+(\d{4})$/.exec(x))) [j, mo, t] = [+m[3], mon(m[2]), +m[1]];
  else if ((m = /^([A-Za-zÄäÖöÜü]{3,9})\.?\s+(\d{1,2}),?\s+(\d{4})$/.exec(x))) [j, mo, t] = [+m[3], mon(m[1]), +m[2]];
  else return null;
  const d = new Date(0);
  d.setUTCFullYear(j, mo - 1, t);
  if (!j || !mo || d.getUTCMonth() !== mo - 1 || d.getUTCDate() !== t) return null;
  return String(j).padStart(4, '0') + '-' + String(mo).padStart(2, '0') + '-' + String(t).padStart(2, '0');
}
/* bureau-F04: ein Hinweis mit unlesbarem Datum hält das Speichern der übrigen Eingaben nicht mehr auf; die Meldung nennt das Feld */
function datumFehler(o) {
  if (o.art === 'hinweis') {
    if (datumIso(o.von) === null) return 'Notice for guests · Show from';
    if (datumIso(o.bis) === null) return 'Notice for guests · Show until';
  }
  if (o.art === 'hinweise') for (let i = 0; i < (o.liste || []).length; i++) {
    if (datumIso(o.liste[i].von) === null) return 'Notice ' + (i + 2) + ' · Show from';
    if (datumIso(o.liste[i].bis) === null) return 'Notice ' + (i + 2) + ' · Show until';
  }
  return '';
}
/* bureau-F30: «Guests see it now» rechnet mit dem Tag am Ort des Hauses (Uhr des Hauses aus der Hausdatei, vom Server in Z.info), wie das Band auf der Website */
function hausHeute() {
  const zone = Z.info?.uhr_zeitzone;
  if (zone) {
    const datum = new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit' });
    const teile = Object.fromEntries(datum.formatToParts(new Date()).map(t => [t.type, t.value]));
    return [teile.year, teile.month, teile.day].join('-');
  }
  const d = new Date(Date.now() + (Number(Z.info?.uhr_versatz) || 0) * 3600000);
  return d.toISOString().slice(0, 10);
}
function zeichneHinweis() {
  const m = leere($('#ws-mitte')), h = (Z.offen.hinweis ? Object.assign({}, Z.offen.hinweis, { von: Z.offen.hinweis.von, bis: Z.offen.hinweis.bis }) : null) || Z.stand.daten.hinweis || {};
  let grund = Z.stand.daten.hinweis || {};
  let an = !!h.an;
  const feld = (id, name, wert, opt = {}) => {
    const f = opt.lang_ ? el('textarea', { id, rows: 3, maxlength: '300' }) : el('input', { type: 'text', id, autocomplete: 'off', placeholder: opt.platz || null, inputmode: opt.modus || null, lang: opt.lang || null });
    f.value = wert || '';
    f.addEventListener('input', merk);
    return { f, k: el('div', { class: 'feld' }, el('label', { for: id }, name), f) };
  };
  const text = feld('ws-h-text', 'The notice (one or two sentences)', h.text, { lang_: true });
  const datumWarn = (fx, wert) => {   // bureau-F04: Hinweis schon beim Tippen, direkt unter dem Feld
    if (!fx.w) { fx.w = el('p', { class: 'ws-ang__warn', role: 'alert', hidden: true }); fx.k.append(fx.w); }
    const schlecht = datumIso(wert) === null;
    fx.w.hidden = !schlecht; fx.w.textContent = schlecht ? DATUM_WARNUNG : '';
    fx.f.setAttribute('aria-invalid', schlecht ? 'true' : 'false');
  };
  const datumPlatz = (DE24 ? 'zum Beispiel ' : 'for example ') + DATUM_BEISPIEL;
  const von = feld('ws-h-von', 'Show from (empty: right away)', datumZeigen(h.von), { platz: datumPlatz });
  const bis = feld('ws-h-bis', 'Show until (empty: until you turn it off)', datumZeigen(h.bis), { platz: datumPlatz });
  const lnk = feld('ws-h-link', 'Link (can stay empty)', h.link, { platz: 'https://… or page.html', modus: 'url' });
  const linktext = feld('ws-h-linktext', 'Link text', h.linktext, { platz: 'Read more' });
  const sp = Z.info.sprachen.map(s => {
    const alt = (h.sprachen || {})[s.code] || {};
    return { s, text: feld('ws-h-text-' + s.code, 'Notice ' + s.name, alt.text, { lang_: true, lang: s.code }), linktext: feld('ws-h-lt-' + s.code, 'Link text ' + s.name, alt.linktext, { lang: s.code }) };
  });
  const sammle = () => ({ art: 'hinweis', an, text: text.f.value, von: von.f.value, bis: bis.f.value, link: lnk.f.value, linktext: linktext.f.value,
                          sprachen: Object.fromEntries(sp.map(x => [x.s.code, { text: x.text.f.value, linktext: x.linktext.f.value }])) });
  const vergleich = o => JSON.stringify([!!o.an, o.text || '', datumZeigen(o.von), datumZeigen(o.bis), o.link || '', o.linktext || '', Z.info.sprachen.map(s => [((o.sprachen || {})[s.code] || {}).text || '', ((o.sprachen || {})[s.code] || {}).linktext || ''])]);
  function merk() { const o = sammle(); eingabe('hinweis', o, vergleich(o) === vergleich(grund)); live(o); }
  /* Robert 03.12.2026: «mit so einer kurzen Echtzeitanzeige, wie es auf der Website aussehen würde». Die Startseite (Entwurf) daneben; beim Tippen
     steht das Band oben auf der Seite, gebaut wie auf der Website (schicht.py › hinweis_html). Darüber, ob Gäste es jetzt sehen. */
  const lage = el('p', { class: 'ws-hl__lage', 'aria-live': 'polite' }), gross = el('div', { class: 'ws-hl__band', 'data-sprache-nicht': DE24 });   // das Band in Originalgrösse (die Seite darunter ist verkleinert)
  const vs = vorschau('entwurf', 'index.html', 'de', el('div', { class: 'ws-vorschau__k ws-hl__k' }, el('span', { class: 'ws-mono', html: dic('auge', 'dx-ico') + '<span>Live on the website · Home</span>' }), lage,
    schmal() ? null : wahl2([{ wert: 'rechner', text: 'Computer' }, { wert: 'handy', text: 'Phone' }], Z.breite, x => { Z.breite = x; vs.passe(); vs.lade(false).then(() => live(sammle())); }, 'Preview width'), gross));
  Z.vs = [vs];
  const mehr = JSON.parse(JSON.stringify((Z.offen.hinweise && Z.offen.hinweise.liste) || Z.stand.daten.hinweise || []));
  vs.immerNach = () => live(sammle());
  function live(o) {
    const t = (o.text || '').trim(), E = WO.esc;
    const zeile = x => '<p style="margin:0 auto;max-width:72ch;overflow-wrap:anywhere">' + E((x.text || '').trim()) + ((x.link || '').trim() ? ' <a href="#" style="color:inherit;text-decoration:underline;text-underline-offset:3px">' + E((x.linktext || '').trim() || (DE24 ? 'Mehr erfahren' : 'Read more')) + '</a>' : '') + '</p>';
    const alle = [t ? o : null].concat(mehr.filter(x => (x.text || '').trim())).filter(Boolean);   // Robert 05.12.2026: mehrere Hinweise untereinander im selben Band
    const band = alle.length ? '<div class="ws-hinweis" role="status" style="' + E(Z.info.hinweis_stil || '') + '">' + alle.map(zeile).join('<span aria-hidden="true" style="display:block;height:6px"></span>') + '</div>' : '';
    if (vs.bereit) vs.sende({ ws: 'band', html: band });
    gross.innerHTML = band ? band.replace(/ style="[^"]*"/, '') : ''; gross.hidden = !band;
    const iso = d => datumIso(d) || '';
    const h = hausHeute(), v = iso(o.von), b = iso(o.bis);
    datumWarn(von, o.von); datumWarn(bis, o.bis);
    const [art, satz] = !t ? ['ohne', 'Write the notice and it shows here at the top of the page.'] : !o.an ? ['aus', 'Turned off. Guests do not see it yet.']
      : v && h < v ? ['bald', 'Guests see it from ' + datumZeigen(v) + (b ? ' to ' + datumZeigen(b) : '') + '.'] : b && h > b ? ['aus', 'The end date has passed. Guests no longer see it.']
      : ['an', 'Guests see it now' + (b ? ', until ' + datumZeigen(b) : '') + '.'];
    lage.className = 'ws-hl__lage ws-hl__lage--' + art; lage.textContent = satz;
  }
  const form = el('div', { class: 'platte ws-karte ws-form ws-hl__form', 'data-ws-form': 'hinweis' },
      el('div', { class: 'feld' }, el('span', {}, 'The notice is'), wahl2([{ wert: 'an', text: 'On' }, { wert: 'aus', text: 'Off' }], an ? 'an' : 'aus', x => { an = x === 'an'; merk(); }, 'Notice on or off', true)),
      text.k, el('div', { class: 'ws-zwei-werte' }, von.k, bis.k), el('div', { class: 'ws-zwei-werte' }, lnk.k, linktext.k),
      sp.length ? el('p', { class: 'ws-klein' }, 'A language without a translation shows the English notice.') : null,
      sp.map(x => el('div', { class: 'ws-sprachen' }, mono(x.s.name), x.text.k, x.linktext.k)));
  /* Robert 03.12.2026: «… so eine Liste mit vorgefertigten Announcements, die ich einfach reinkopieren kann». Vorlagen ohne erfundene Angaben:
     was offen ist, steht in [Klammern]; der Markt am Sonntag steht so auf der Website (Home). Ein Klick setzt den Satz ein und markiert die erste Klammer. */
  /* bureau-F47: die fertigen Hinweise stehen in der Hausdatei (haus-bureau.json «hinweis_vorlagen», je [Symbol, Titel, Satz]), der Server gibt sie in Z.info mit */
  const VORLAGEN = (Z.info.hinweis_vorlagen || []).filter(v => Array.isArray(v) && v.length === 3);
  const nimm = satz => {
    text.f.value = satz;
    // bureau-F05: ein fertiger Hinweis wird gleich eingeschaltet (vorher blieb er auf «Off» und erschien nach dem Veröffentlichen nirgends)
    const ein = !an && form.querySelector('[data-ws-wahl="Notice on or off"] [data-wert="an"]');
    if (ein) ein.click(); else merk();
    text.f.focus({ preventScroll: true });
    const i = satz.indexOf('['), j = satz.indexOf(']', i);
    if (i >= 0 && j > i) text.f.setSelectionRange(i, j + 1);
    form.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  /* Robert 05.12.2026: «Kannst du das bitte noch … ein bisschen schöner machen?» Je Kachel ein Foto des Hauses mit dem Symbol, der Satz als Band
     wie oben auf der Website (Lücken golden), Bewegung beim Darüberfahren. */
  const HF = Z.info.hinweis_fotos || {};
  const band = satz => WO.esc(satz).replace(/\[([^\]]+)\]/g, '<em>$1</em>');
  const vorlagen = el('div', { class: 'ws-hv' }, ...VORLAGEN.map(([ic, t, satz]) => el('button', { type: 'button', class: 'platte ws-hv__k', 'data-ws-vorlage': t, onclick: () => nimm(satz) },
    el('span', { class: 'ws-hv__b' }, HF[t] ? el('span', { class: 'ws-hv__z' }, el('img', { src: bild('assets/bild/' + HF[t] + '-480.webp'), alt: '', decoding: 'async' })) : null,   /* ws-hv__z: Foto und Abdunklung zoomen als eine Fläche (Kante 07.12.2026, dash-eigen.css) */ el('span', { class: 'ws-hv__ic', html: dic(ic, 'dx-ico') })),
    el('span', { class: 'ws-hv__t' }, el('b', { 'data-sprache-nicht': '' }, t), el('span', { class: 'ws-hv__band', html: band(satz), 'data-sprache-nicht': '' }),   /* KINILAW: Titel und Satz stehen in der Hausdatei schon deutsch */ el('span', { class: 'ws-hv__los', html: '<span>Use this notice</span>' + dic('pfeil', 'dx-ico') })))));
  /* Robert 05.12.2026: mehrere Hinweise gleichzeitig, jeder mit Datum von/bis, hinzufügen und entfernen */
  const mehrOrt = el('div', { class: 'ws-hm__liste' });
  function mehrMerk() {
    const gespeichert = JSON.stringify((Z.stand.daten.hinweise || []).map(x => [x.text, datumZeigen(x.von), datumZeigen(x.bis), x.link || '']));
    const jetzt = mehr.filter(x => (x.text || '').trim());
    eingabe('hinweise', { art: 'hinweise', liste: jetzt.map(x => ({ id: x.id, text: x.text.trim(), von: x.von, bis: x.bis, link: (x.link || '').trim(), linktext: x.linktext || '' })) },
      JSON.stringify(jetzt.map(x => [x.text.trim(), datumZeigen(x.von), datumZeigen(x.bis), (x.link || '').trim()])) === gespeichert);
    live(sammle());
  }
  const mehrDazu = el('button', { type: 'button', class: 'ws-taste ws-zs__dazu', html: dic('plus', 'dx-ico') + '<span>Add another notice</span>',
    onclick: () => {
      mehr.push({ id: 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), text: '', von: '', bis: '', link: '' });
      mehrZeichnen();
      [...mehrOrt.querySelectorAll('textarea')].pop()?.focus();
    } });
  function mehrZeichnen() {
    mehrDazu.disabled = mehr.length >= 8;
    leere(mehrOrt);
    if (!mehr.length) mehrOrt.append(el('p', { class: 'ws-klein ws-zs__nichts' }, 'Only the notice above. Another notice shows in the same line at the top, under the first one.'));
    mehr.forEach((x, i) => {
      const ft = el('textarea', { rows: 2, maxlength: '300', placeholder: 'One or two sentences', 'aria-label': 'Notice ' + (i + 2) }); ft.value = x.text || '';
      const fv = el('input', { type: 'text', value: datumZeigen(x.von), placeholder: datumPlatz, 'aria-label': 'Show from' });
      const fb = el('input', { type: 'text', value: datumZeigen(x.bis), placeholder: datumPlatz, 'aria-label': 'Show until' });
      const fl = el('input', { type: 'text', value: x.link || '', placeholder: 'Link (can stay empty)', 'aria-label': 'Link' });
      ft.addEventListener('input', () => { mehr[i].text = ft.value; mehrMerk(); });
      const warn = el('p', { class: 'ws-ang__warn', role: 'alert', hidden: true });
      const pruef = () => { const x = datumIso(fv.value) === null ? 'Show from' : datumIso(fb.value) === null ? 'Show until' : ''; warn.hidden = !x; warn.textContent = x ? (DE24 ? deT(x) + ' · ' + DATUM_WARNUNG : x + ': write a date like this: ' + DATUM_BEISPIEL) : '';
        fv.setAttribute('aria-invalid', datumIso(fv.value) === null ? 'true' : 'false'); fb.setAttribute('aria-invalid', datumIso(fb.value) === null ? 'true' : 'false'); };
      fv.addEventListener('input', () => { mehr[i].von = fv.value; pruef(); mehrMerk(); });
      fb.addEventListener('input', () => { mehr[i].bis = fb.value; pruef(); mehrMerk(); });
      fl.addEventListener('input', () => { mehr[i].link = fl.value; mehrMerk(); });
      pruef();
      mehrOrt.append(el('div', { class: 'ws-hm__k' }, el('span', { class: 'ws-zs__ic', html: dic('megafon', 'dx-ico') }),
        el('div', { class: 'ws-hm__f' }, ft, el('div', { class: 'ws-hm__drei' }, fv, fb, fl), warn),
        el('button', { type: 'button', class: 'ws-zs__weg', 'aria-label': 'Remove this notice', html: ZU, onclick: () => { mehr.splice(i, 1); mehrMerk(); mehrZeichnen(); } })));
    });
  }
  mehrZeichnen();
  /* Oberchat 06.12.2026: die Ansicht bleibt gebaut liegen (PARK). Hat sich der Stand inzwischen geändert (gespeichert, verworfen, zurückgeholt),
     kommen beim Zurückkehren die Felder aus dem neuen Stand; die Vorschau lädt dann in einer Ruhezeit nach. */
  sichtFrisch = () => {
    const h2 = (Z.offen.hinweis ? Object.assign({}, Z.offen.hinweis) : null) || Z.stand.daten.hinweis || {};
    grund = Z.stand.daten.hinweis || {}; an = !!h2.an;
    const wa = form.querySelector('[data-ws-wahl="Notice on or off"]');
    if (wa) wa.querySelectorAll('button').forEach(k => k.setAttribute('aria-pressed', k.getAttribute('data-wert') === (an ? 'an' : 'aus') ? 'true' : 'false'));
    text.f.value = h2.text || ''; von.f.value = datumZeigen(h2.von); bis.f.value = datumZeigen(h2.bis); lnk.f.value = h2.link || ''; linktext.f.value = h2.linktext || '';
    sp.forEach(x => { const alt = (h2.sprachen || {})[x.s.code] || {}; x.text.f.value = alt.text || ''; x.linktext.f.value = alt.linktext || ''; });
    mehr.splice(0, mehr.length, ...JSON.parse(JSON.stringify((Z.offen.hinweise && Z.offen.hinweise.liste) || Z.stand.daten.hinweise || [])));
    mehrZeichnen(); live(sammle());
  };
  const mehrKarte = el('section', { class: 'platte ws-karte ws-zs ws-hm', 'data-ws-form': 'hinweise' },
    el('div', { class: 'ws-zs__kopf' }, el('b', {}, 'More notices'), el('span', { class: 'ws-mono' }, 'Each with its own dates')), mehrOrt,
    el('div', { class: 'ws-zs__kn' }, mehrDazu));
  m.append(titel('All pages', 'Notice', 'for guests.', 'One sentence at the top of every page' + (Z.info.sprachen.length ? ', in all languages' : '') + ': a holiday closure, a closed area, a special evening. With dates set, it appears and goes away by itself.'),
    el('div', { class: 'ws-hl' }, form, vs.k), mehrKarte,
    DX ? dxSt('megafon', 'Ready-made notices', 'Click one, then replace the parts in [brackets]') : el('h2', {}, 'Ready-made notices'), vorlagen);
  live(sammle());
}

// ---------------------------------------------------------------- Sprachen
async function zeichneSprachen(opt) {
  const m = $('#ws-mitte');
  let d;
  try { d = await ruf('GET', X('sprachen/' + HAUS)); } catch (e) { return fehler(e); }
  if (!opt.gilt()) return;
  leere(m).append(titel('All pages', '', 'Languages.', 'The website is in English, ' + d.sprachen.map(s => s.name).join(', ') + '. A text you change in English shows in English in the other languages until it is translated here. Nothing is guessed.'),
    el('div', { class: 'ws-mitte-reihe' }, wahl2([{ wert: 'alle', text: 'All changes' }, { wert: 'fehlt', text: 'Only what is missing' }], Z.spFilter, x => { Z.spFilter = x; zeichne({}); }, 'Which changes')));
  const zeilen = d.zeilen.filter(z => Z.spFilter === 'alle' || (!z.nur && Object.values(z.sp).some(x => x.da && !x.wert)));
  if (!zeilen.length) m.append(el('p', { class: 'kuhle ws-leer' }, d.zeilen.length ? 'No translation is missing.' : 'There is no changed text in the draft.'));
  zeilen.forEach(z => {
    const karte = el('section', { class: 'platte ws-karte', 'data-ws-sp': z.key },
      el('div', { class: 'ws-karte__kopf' }, el('b', {}, z.art === 'hinweis' ? 'Notice for guests' : z.nur ? 'Translation' : 'Text'), mono(z.wo)), werte(z),
      d.sprachen.map(s => {
        const x = z.sp[s.code];
        return el('div', { class: 'ws-sp-zeile' }, mono(s.name),
          !x.da ? el('span', { class: 'ws-klein' }, 'No match on the page in this language.') :
          x.wert ? el('span', {}, x.wert) : z.nur ? el('span', { class: 'ws-klein' }, 'stays: ' + anf(kurz(x.bisher, 140))) :
          el('span', {}, el('span', { class: 'ws-fehlt' }, 'missing'), x.bisher ? ' now: ' + anf(kurz(x.bisher, 140)) : ''));
      }));
    const fuss = el('div', { class: 'ws-reihe', style: 'padding-top:12px' });
    fuss.append(z.art === 'hinweis' ? taste('Translate', () => geh('hinweis')) : taste('Translate', () => oeffne({ seite: z.seite, h: z.h, n: z.n }, null, karte, { sprachen: true, zeigen: true })));
    karte.append(fuss);
    m.append(karte);
  });
}

// ---------------------------------------------------------------- Entwurf: jede Änderung, darunter Seite für Seite vorher und nachher
const WERT_DE = { shown: 'sichtbar', hidden: 'ausgeblendet', removed: 'entfernt', 'as published': 'wie veröffentlicht', changed: 'geändert', daily: 'täglich', off: 'aus' };   // Fehlerjagd TIDE 13.12.2026: Werte des Servers, die neben Text der Website stehen (data-sprache-nicht) und englisch blieben
function aenderungswert(a, feld) {
  const wert = a[feld];
  if (!DE24) return wert;
  if (wert === 'nothing') return '';
  if (typeof wert === 'string' && wert.startsWith('Off: ')) return 'Aus: ' + wert.slice(5);   // ausgeschalteter Hinweis (api.py aus_t)
  return WERT_DE[wert] || wert;
}
function werte(a) {
  const b = adr => el('img', { decoding: 'async', src: bild(adr), alt: '' });
  return el('div', { class: 'ws-zwei-werte' },
    el('div', {}, mono('Before'), el('div', { class: 'ws-wert', 'data-ws-vorher': '1', 'data-sprache-nicht': DE24 }, a.vorher_bild ? b(a.vorher_bild) : (aenderungswert(a, 'vorher') || NICHTS))),
    el('div', {}, mono('After'), el('div', { class: 'ws-wert ws-wert--neu', 'data-ws-nachher': '1', 'data-sprache-nicht': DE24 && a.nachher !== 'Your new detail' }, a.nachher_bild ? b(a.nachher_bild) : (aenderungswert(a, 'nachher') || NICHTS))));
}
/* Fund bureau-F17 (Prüfung 07.12.2026, Korrekturliste alle-045): alle Probedaten auf einmal entfernen (Log, Earlier versions, Draft & compare).
   Der Server setzt dafür eine Marke; Julies eigene Einträge bleiben. */
function beispieleWegZeile() {
  return el('p', { class: 'ws-satz ws-beispiel-satz', 'data-ws-beispiele-weg': '' }, 'Example data, marked “Example”. Your own entries show here the same way. ',
    link('Remove examples', async () => {
      try { await ruf('POST', X('beispiele-weg/' + HAUS), { wer: wer() }); } catch (e) { return fehler(e); }
      if (Z.stand) Z.stand.beispiele_aus = true;
      melde('Examples removed. Only your own entries show from now on.');
      zeichne({ halten: true });
    }));
}
async function beispielEntwurf(m) {
  if (Z.stand && Z.stand.beispiele_aus) return;
  /* In der Vorführung nie leer (Master Werkzeug-Bau R20/M27): drei Stellen der Website, wie sie heute dort stehen, als beschriftetes Beispiel.
     Nur Ansicht, nichts davon liegt im Entwurf. “Nachher” ist kein erfundener Wert, sondern der Platz für die neue Angabe. */
  const ort = el('div', { class: 'ws-beispiele', 'data-ws-beispiel': 'entwurf' });
  m.append(el('p', { class: 'ws-satz ws-beispiel-satz' }, 'This is how a change shows here once you save something. The values under “Before” are on the website today.'), ort, beispieleWegZeile());
  let z;
  try { z = await ruf('GET', X('zahlen/' + HAUS)); } catch (e) { return; }
  if (Z.ansicht !== 'entwurf' || !ort.isConnected) return;
  const zeilen = [].concat(...(z.gruppen || []).map(g => g.zeilen || [])).filter(x => x.t && !x.zu).slice(0, 3);
  zeilen.forEach(x => ort.append(el('section', { class: 'platte ws-karte ws-karte--beispiel' },
    el('div', { class: 'ws-karte__kopf' }, el('b', x.vor || x.abschnitt ? { 'data-sprache-nicht': '' } : {}, (x.vor || x.abschnitt || 'Detail')), mono('Example · ' + (x.orte && x.orte.length > 1 ? mz(x.orte.length, 'page', 'pages') : x.seite_name || ''))),
    werte({ vorher: x.t, nachher: 'Your new detail' }))));
}
function zeichneEntwurf() {
  const m = leere($('#ws-mitte')), ae = aend(), ew = eigen().filter(e => e.wartet && e.wartet()), nA = ae.length + eigenZahl('wartet');
  Z.vs = [];
  m.append(titel('Draft', 'Before', '& after.', nA ? mz(nA, 'change waiting', 'changes waiting') + '. Undo any of them, compare page by page below, then publish.' : 'The draft is the same as the website.',
    nA ? [kn('Publish', veroeffentlichen, 'kn--klein ws-kn-metall', { disabled: !!offenZahl() }), ae.length ? taste('Discard draft', verwerfen) : null].filter(Boolean) : null, true));
  ew.forEach(e => m.append(el('section', { class: 'platte ws-karte', 'data-ws-eigen-entwurf': e.key },   // eigene Ansichten (Termine): was wartet, Vergleich und Zurücknehmen in ihrer Ansicht
    el('div', { class: 'ws-karte__kopf' }, el('b', {}, e.name), mono(mz(e.wartet(), 'change', 'changes'))),
    el('div', { class: 'ws-liste-klein' }, (e.zeilen ? e.zeilen() : []).map(t => el('p', {}, t))),
    el('div', { class: 'ws-reihe', style: 'padding-top:12px' }, taste('View before/after', () => geh('e:' + e.key))))));
  if (!ae.length) return ew.length ? null : beispielEntwurf(m);
  /* Robert 28.11.2026 (Abnahme, Frage 3 a): Telefon, Adresse und Zeiten je als EINE Karte («Phone: alt → neu, 40 spots»), nicht eine Karte je Stelle.
     Der Server nennt die Angaben (stand.angaben_neu) und markiert ihre Stellen (aenderung.angabe). «Undo» stellt die Angabe auf den veröffentlichten Wert zurück. */
  (Z.stand.angaben_neu || []).forEach(g => m.append(el('section', { class: 'platte ws-karte', 'data-ws-aenderung': 'angabe|' + g.key, 'data-ws-angabe-karte': g.key },
    el('div', { class: 'ws-karte__kopf' }, el('b', {}, g.label), mono(mz(g.stellen, 'spot', 'spots') + ' on ' + mz(g.seiten, 'page', 'pages'))), werte(g),
    el('div', { class: 'ws-reihe', style: 'padding-top:12px' }, taste('Show', () => geh('angaben')), taste('Undo', () => sende([{ art: 'angabe', key: g.key, neu: g.vorher }], { titel: 'Undone' }))))));
  ae.filter(a => !(a.angabe && a.angabe.length)).forEach(a => {
    const fehlt = Object.entries(a.sprachen || {}).filter(([, ok]) => !ok).map(([c]) => c.toUpperCase());
    m.append(el('section', { class: 'platte ws-karte', 'data-ws-aenderung': a.key },
      el('div', { class: 'ws-karte__kopf' }, el('b', {}, a.was), mono(a.wo)), werte(a),
      fehlt.length ? el('p', { class: 'ws-klein', style: 'padding-top:10px' }, el('span', { class: 'ws-fehlt' }, 'Translation missing'), ' ' + fehlt.join(', ') + ': the English text shows there.') : null,
      el('div', { class: 'ws-reihe', style: 'padding-top:12px' },
        a.art === 'hinweis' ? taste('Show', () => geh('hinweis')) : a.seite ? taste('Show on page', () => inDerSeite(a.seite, a.art === 'text' ? { art: 'text', seite: a.seite, h: a.h, n: a.n } : a.art === 'bild' ? { art: 'bild', seite: a.seite, b: a.b, n: a.n } : null)) : null,
        taste('Undo', () => sende([{ art: 'weg', key: a.key }], { titel: 'Undone' })))));
  });
  // Seite für Seite
  const mit = new Set(ae.filter(a => a.seite).map(a => a.seite));
  if (!mit.size) mit.add(Z.info.seiten[0].datei);
  if (!mit.has(Z.vgl.seite)) Z.vgl.seite = [...mit][0];
  const hier = ae.filter(a => a.seite === Z.vgl.seite || !a.seite);
  const vor = vorschau('vorher', Z.vgl.seite, Z.vgl.sprache), nach = vorschau('nachher', Z.vgl.seite, Z.vgl.sprache);
  Z.vs = [vor, nach];
  const spVor = el('div', { 'data-ws-spalte': 'vorher' }, el('span', { class: 'ws-mono ws-leise' }, 'Before · published'), vor.k);
  const spNach = el('div', { 'data-ws-spalte': 'nachher' }, el('span', { class: 'ws-mono ws-leise' }, 'After · draft'), nach.k);
  const zeigeSicht = () => { if (schmal()) { spVor.hidden = Z.vgl.sicht !== 'vorher'; spNach.hidden = Z.vgl.sicht !== 'nachher'; requestAnimationFrame(() => Z.vs.forEach(v => v.passe())); } };
  const zeigeAenderung = (a, knopf) => {
    $$('[data-ws-vgl][aria-pressed="true"]').forEach(x => x.setAttribute('aria-pressed', 'false'));
    if (knopf) knopf.setAttribute('aria-pressed', 'true');
    const d = a.art === 'bild' ? { b: a.b, n: a.n } : a.art === 'aus' ? { blk: a.h, n: a.n } : { h: a.h, n: a.n };
    Z.vs.forEach(v => v.sende(Object.assign({ ws: 'zeige', key: a.key }, d)));
  };
  const alleSeiten = Z.info.seiten.filter(s => mit.has(s.datei));
  m.append(el('h2', { class: 'ws-zw', id: 'ws-vergleich' }, 'Compare ', el('em', {}, 'page by page')),
    el('div', { class: 'ws-reiter', style: 'margin-top:0' },
      auswahl(alleSeiten.map(s => ({ wert: s.datei, text: s.name, zusatz: String(ae.filter(a => a.seite === s.datei).length) })), Z.vgl.seite, x => { Z.vgl.seite = x; zeichne({ halten: true }); }, 'Page'),
      Z.info.sprachen.length ? auswahl([{ wert: 'de', text: 'English' }].concat(Z.info.sprachen.map(s => ({ wert: s.code, text: s.name }))), Z.vgl.sprache, x => { Z.vgl.sprache = x; Z.vs.forEach(v => { v.sprache = x; v.lade(true); }); }, 'Preview language', true) : null,
      schmal() ? wahl2([{ wert: 'vorher', text: 'Before' }, { wert: 'nachher', text: 'After' }], Z.vgl.sicht, x => { Z.vgl.sicht = x; zeigeSicht(); }, 'Before or after') : null,
      el('span', { class: 'ws-leise', 'data-ws-vgl-zahl': hier.length }, mz(hier.length, 'change', 'changes') + ' on this page, outlined')),
    el('div', { class: 'platte ws-karte', style: 'padding-top:10px;padding-bottom:10px', 'data-ws-vgl-liste': '1' }, hier.map(a => {
      const reihe = el('div', { class: 'ws-zl', style: 'grid-template-columns:minmax(0,1fr)' });
      const kl = adr => el('img', { decoding: 'async', src: bild(adr), alt: '', style: 'display:block;height:24px;width:auto;border-radius:4px' });   // Abnahme 28.11.2026: Foto als zwei kleine Bilder statt «b24 → b08»
      const knopf = el('button', { class: 'ws-zl__wert', type: 'button', 'aria-pressed': 'false', 'data-ws-vgl': a.key, 'data-sprache-nicht': DE24, onclick: () => zeigeAenderung(a, knopf) },
        a.vorher_bild && a.nachher_bild ? el('span', { style: 'display:inline-flex;align-items:center;gap:10px;vertical-align:middle' }, kl(a.vorher_bild), '→', kl(a.nachher_bild)) : (kurz(aenderungswert(a, 'vorher'), 80) || NICHTS) + '  →  ' + (kurz(aenderungswert(a, 'nachher'), 80) || NICHTS));
      const ort = (DE24 ? deT(a.was) : a.was) + (a.seite ? '' : DE24 ? ' · alle Seiten' : ' · all pages');
      reihe.append(el('span', { class: 'ws-mono', 'data-sprache-nicht': DE24 }, ort), knopf);
      return reihe;
    })),
    el('div', { class: 'ws-zwei' }, spVor, spNach));
  zeigeSicht();
  const erste = () => { if (hier.length && vor.bereit && nach.bereit) zeigeAenderung(hier[0], $('[data-ws-vgl]')); };
  vor.nach = erste; nach.nach = erste;
}
function verwerfen() {
  const erwartet = Z.stand.kennung;
  fenster('Discard the', 'whole draft?', el('p', {}, mz(aend().length, 'change', 'changes') + ' will be lost. The published website stays as it is.'), [
    { text: 'Cancel' },
    { text: 'Yes, discard', haupt: true, tun: async zu => {
      zu();
      try {
        await ruf('DELETE', VOR + '/tide-werkbank/werkzeuge/api/entwurf/' + HAUS + '/' + W, { wer: wer(), erwartet });
        await ladeStand();
      } catch (e) {
        if (e.status === 409) { await ladeStand(); await zeichne({ halten: true }); }
        return fehler(e);
      }
      melde('The draft is discarded', { mehr: 'The website stays as it was published.' }); zeichne({});
    } }], { name: 'verwerfen' });
}

// ---------------------------------------------------------------- Veröffentlichen
function veroeffentlichen() {
  const s = Z.stand, ae = aend(), ew = eigen().filter(e => e.wartet && e.wartet()), nE = eigenZahl('wartet');
  if (offenZahl()) { melde('Save first', { mehr: 'Entries that are not saved yet would be left out.' }); return; }
  if (!ae.length && !ew.length) { melde('Nothing changed, nothing published.'); return; }
  const notiz = el('input', { type: 'text', id: 'ws-notiz', autocomplete: 'off', maxlength: '200', placeholder: 'for example: new opening hours' });
  const seiten_ = new Set(ae.map(a => a.seite).filter(Boolean));
  const inhalt = el('div', { class: 'ws-form' },
    el('p', {}, mz(ae.length + nE, 'change goes', 'changes go') + ' on the website' + (seiten_.size ? ', on ' + mz(seiten_.size, 'page', 'pages') : '') + (Z.info.sprachen.length ? ', in all languages' : '') + '.'),
    ew.length ? el('div', { class: 'ws-liste-klein', 'data-ws-eigen': ew.map(e => e.key).join(' ') }, ew.flatMap(e => (e.zeilen ? e.zeilen() : []).slice(0, 5).map(t => el('p', {}, e.name + ': ' + t)))) : null,
    el('div', { class: 'ws-liste-klein' }, ae.slice(0, 5).map(a => DE24 ? el('p', { 'data-sprache-nicht': '' }, deT(a.wo) + ': ' + (a.art === 'bild' ? deT(a.was) : '«' + (kurz(aenderungswert(a, 'vorher'), 60) || 'nichts') + '» wird zu «' + (kurz(aenderungswert(a, 'nachher'), 60) || 'nichts') + '»'))   // KINILAW: Werte der Website stehen hier, die Sprachschicht würde den Satz sonst als deutsch stehen lassen
      : el('p', {}, a.art === 'bild' ? a.wo + ': ' + a.was : a.wo + ': ' + anf(kurz(a.vorher, 60) || 'nothing') + ' becomes ' + anf(kurz(a.nachher, 60) || 'nothing'))),   // Abnahme 28.11.2026: ein Foto heisst «Photo», nicht nach dem Dateischlüssel («b24» becomes «b08»)
      ae.length > 5 ? el('p', { class: 'ws-klein' }, '+ ' + (ae.length - 5) + ' more, see “Draft & compare”') : null),
    s.fehlt ? el('p', { 'data-ws-fehlt-hinweis': s.fehlt }, el('span', { class: 'ws-fehlt' }, 'Translation missing'), ' ' + mz(s.fehlt, 'translation missing', 'translations missing') + '. After publishing, the English text shows there.') : null,
    el('div', { class: 'feld' }, el('label', { for: 'ws-notiz' }, 'Note for earlier versions (can stay empty)'), notiz),
    el('p', { class: 'ws-klein' }, 'Today’s version is kept. You can restore it at any time.'));
  fenster('Put it on', 'the website.', inhalt, [
    { text: 'Cancel' },
    s.fehlt ? { text: 'Translate first', tun: zu => { zu(); geh('sprachen'); } } : null,
    { text: 'Publish now', haupt: true, tun: async zu => {
      if (offenZahl()) {
        zu();
        return melde('Save first', { mehr: 'Entries that are not saved yet would be left out.' });
      }
      let a = { stand: Z.stand, aenderungen: 0, geschrieben: [], online: Z.info.online };
      if (ae.length) try { a = await ruf('POST', X('veroeffentlichen/' + HAUS), { erwartet: s.kennung, wer: wer(), notiz: notiz.value }); } catch (e) {
        zu();
        if (e.status === 409 && e.stichwort === 'konflikt') { await ladeStand(); melde('Someone else changed the draft in another window', { mehr: 'Please look at “Before/After” again, then publish.', stichwort: 'konflikt' }); return zeichne({}); }
        return fehler(e);
      }
      let nEig = 0;
      for (const e of ew) { try { nEig += await e.veroeffentlichen(notiz.value); } catch (x) { zu(); Z.stand = a.stand; allesNeu(); return fehler(x); } }
      zu();
      Z.stand = a.stand; allesNeu();
      quit('It is online', mz(a.aenderungen + nEig, 'change is', 'changes are') + ' on the website' + (a.geschrieben.length ? ', ' + mz(a.geschrieben.length, 'file', 'files') + ' written' : '') + '. The previous version is kept.', [
        el('a', { class: 'ws-taste', href: a.online + (Z.seite || Z.info.seiten[0].datei), target: '_blank', rel: 'noopener' }, 'View website'), taste('Earlier versions', () => geh('verlauf'))], { 'data-ws-veroeffentlicht': a.geschrieben.length });
      if (Z.ansicht === 'entwurf') geh('verlauf'); else zeichne({ halten: true, neuLaden: true });
    } }], { name: 'veroeffentlichen' });
}

// ---------------------------------------------------------------- Frühere Fassungen
const VERMERK = { grundstand: 'First version read in', entwurf: 'Saved in the draft', verworfen: 'Draft discarded', veroeffentlicht: 'Published', zurueckgeholt: 'Earlier version restored as draft', 'aus-sicherung': 'Version restored from backup' };
async function zeichneVerlauf(opt) {
  /* Robert 03.12.2026: «ein paar Beispielsachen einbauen und das ein bisschen luxuriöser, übersichtlicher … dass man auch schneller sich zurechtfindet».
     Drei Schritte, wie es geht; eine Zeitleiste: oben die Website, wie sie jetzt online ist, darunter jede frühere Fassung. Solange es keine gibt,
     zeigen beschriftete Beispiele (ohne Datum und ohne Zahl, die es nicht gibt), wie sie hier erscheinen. Darunter das Log. */
  const m = $('#ws-mitte');
  const d = await ruf('GET', X('verlauf/' + HAUS));
  if (!opt.gilt()) return;
  const name = el('input', { type: 'text', id: 'ws-wer', value: wer(), autocomplete: 'off', maxlength: '60', placeholder: Z.info.ansprechperson ? 'for example: ' + Z.info.ansprechperson : '' });   // bureau-F47: Ansprechperson aus _haus/haus.json
  name.addEventListener('change', () => { try { LS_.setItem('ws-wer', name.value.trim()); } catch (e) { /* ohne Merken */ } melde('Your name now appears in the log.'); });
  const fotos = (Z.info.website || []).map(b => b.foto).filter(Boolean);
  const foto = n => fotos.length ? el('img', { src: bild(fotos[n % fotos.length]), alt: '', decoding: 'async' }) : null;
  const ic = (n, cls) => el('span', { class: cls || 'ws-vl__ic', html: dic(n, 'dx-ico') });
  const schritte = el('div', { class: 'ws-vl__schritte' }, ...[
    ['senden', 'You publish', 'The website changes for guests.'],
    ['verlauf', 'The version before is kept', 'It appears here, with the date and who published.'],
    ['zurueck', 'You restore it', 'It goes into the draft. You see before and after, then you publish.']].map(([i, t, x], n) =>
    el('div', { class: 'platte ws-vl__schritt' }, el('span', { class: 'ws-vl__nr' }, String(n + 1)), ic(i), el('b', {}, t), el('p', {}, x))));
  const grund = d.protokoll.find(p => p.was === 'grundstand');
  // bureau-F02: das Protokoll steht neueste zuerst; massgeblich ist das letzte echte Veröffentlichen (vom Server, auch über 200 Zeilen hinaus), erst ohne eines ein Beispiel
  const zuletzt = d.zuletzt || d.protokoll.find(p => p.was === 'veroeffentlicht' && !p.beispiel) || d.protokoll.find(p => p.was === 'veroeffentlicht');
  const leiste = el('div', { class: 'ws-vl' });
  const punkt = (art, kopf, inhalt, n) => el('div', { class: 'ws-vl__z ws-vl__z--' + art, style: '--i:' + n }, el('span', { class: 'ws-vl__p', 'aria-hidden': 'true' }), el('section', { class: 'platte ws-karte ws-vl__k' + (art === 'bsp' ? ' ws-karte--beispiel' : ''), 'data-ws-beispiel': art === 'bsp' ? 'verlauf' : null },
    el('div', { class: 'ws-vl__b' }, foto(n)), el('div', { class: 'ws-vl__t' }, kopf, ...inhalt)));
  leiste.append(punkt('jetzt', el('div', { class: 'ws-vl__kopf' }, el('span', { class: 'ws-vl__marke ws-vl__marke--an' }, 'Online now'), el('h3', {}, 'The website today')),
    [el('p', {}, zuletzt ? 'Last published ' + zeit(zuletzt.zeit) + (zuletzt.wer && zuletzt.wer !== 'werkzeug' ? ' by ' + zuletzt.wer : '') + '.' : 'As it was built' + (grund ? ', read in ' + zeit(grund.zeit) : '') + '. Nothing has been published yet.'),
     el('div', { class: 'ws-reihe ws-vl__kn' }, el('a', { class: 'ws-taste', href: Z.info.online, target: '_blank', rel: 'noopener', html: dic('web', 'dx-ico') + '<span>Open the website</span>' }))], 0));
  d.verlauf.forEach((v, n) => {
    const ort = el('div', { hidden: true, class: 'ws-vl__diff' });
    leiste.append(punkt('alt', el('div', { class: 'ws-vl__kopf' }, el('span', { class: 'ws-vl__marke' }, v.ursprung ? 'As built' : 'Earlier version'), el('h3', {}, v.ursprung ? 'Original version' : 'Until ' + zeit(v.abgeloest))),
      [el('div', { class: 'ws-vl__chips' }, el('span', { class: 'ws-vl__chip', html: dic('vergleich', 'dx-ico') + '<span>' + mz(v.unterschiede, 'difference', 'differences') + ' from today</span>' }),
        v.wer ? el('span', { class: 'ws-vl__chip', html: dic('stift', 'dx-ico') + '<span>Replaced by ' + WO.esc(v.wer) + '</span>' }) : null),
       v.notiz ? el('p', { class: 'ws-vl__notiz', 'data-sprache-nicht': '' }, NOTIZ + v.notiz) : null, ort,
       el('div', { class: 'ws-reihe ws-vl__kn' },
         taste('View differences', async () => {
           if (!ort.hidden) { ort.hidden = true; return; }
           let f;
           try { f = await ruf('GET', X('fassung/' + HAUS + '/' + v.fassung)); } catch (e) { return fehler(e); }
           leere(ort);
           if (!f.aenderungen.length) ort.append(el('p', {}, 'This version is the same as today’s.'));
           f.aenderungen.forEach(a => {
             const name = DE24 ? deT(a.wo) + ' · ' + deT(a.was) : a.wo + ' · ' + a.was;
             const zitat = feld => {
               const wort = kurz(aenderungswert(a, feld), 90);
               return DE24 ? '«' + (wort || 'nichts') + '»' : anf(wort || 'nothing');
             };
             ort.append(el('div', { class: 'ws-vl__dz', 'data-sprache-nicht': DE24 }, el('span', { class: 'ws-mono' }, name),
               a.art === 'bild' ? null : el('p', {}, el('span', { class: 'ws-vl__heute' }, (DE24 ? 'Heute ' : 'Today ') + zitat('vorher')),
                 el('span', { class: 'ws-vl__dann' }, (DE24 ? 'Damals ' : 'Then ') + zitat('nachher')))));
           });
           ort.hidden = false;
         }),
         taste('Restore', () => zurueckholen(v)))], n + 1));
    leiste.lastChild.querySelector('section').setAttribute('data-ws-fassung', v.fassung);
  });
  if (!d.verlauf.length && !d.beispiele_aus) [
    ['After your next publish', 'The version before it waits here. One click on “View differences” lists every text and photo that is different from today.', ['Texts', 'Photos']],
    ['After a change of opening hours', 'The version with the old hours stays here. “Restore” puts it back into the draft, nothing changes online until you publish.', ['Opening hours']],
    ['After a notice for guests', 'The version without the notice stays here. Your note says why you published.', ['Notice for guests', 'Your note']]
  ].forEach(([t, x, chips], n) => leiste.append(punkt('bsp', el('div', { class: 'ws-vl__kopf' }, el('span', { class: 'ws-vl__marke ws-vl__marke--bsp' }, 'Example'), el('h3', {}, t)),
    [el('p', {}, x), el('div', { class: 'ws-vl__chips' }, ...chips.map(c => el('span', { class: 'ws-vl__chip' }, c))),
     el('div', { class: 'ws-reihe ws-vl__kn' }, taste('View differences', null, { disabled: true }), taste('Restore', null, { disabled: true }))], n + 1)));
  const prot = logListe(d.protokoll);
  leere(m).append(titel('Draft', 'Earlier', 'versions.', 'Every publish is kept. An earlier version goes into the draft first: you see before and after, then you publish.'),
    schritte,
    DX ? dxSt('verlauf', 'Versions', d.verlauf.length ? mz(d.verlauf.length + 1, 'version', 'versions') + ', newest first' : d.beispiele_aus ? 'Online now' : 'Online now, and examples of what appears here after publishing') : null, leiste,
    !d.beispiele_aus && (!d.verlauf.length || d.protokoll.some(p => p.beispiel)) ? beispieleWegZeile() : '',   // bureau-N02: append() schreibt null sonst als Wort «null» auf die Seite
    DX ? dxSt('text', 'Log', 'Who, when, what') : null,
    el('section', { class: 'platte ws-karte ws-vl__logk' }, DX ? null : el('div', { class: 'ws-karte__kopf' }, el('h2', {}, 'Log'), mono('who, when, what')),
      fn('team_wer') ? null : el('div', { class: 'feld', style: 'max-width:420px;margin:0 0 16px' }, el('label', { for: 'ws-wer' }, 'Your name in the log'), name), prot));
}
// ---------------------------------------------------------------- Log (Robert 05.12.2026: «Können wir das bitte auch noch mal ein bisschen übersichtlicher machen?»)
/* Nach Tagen (Today, Yesterday, Datum), die Uhrzeit vorne. Jede Zeile sagt, was geändert wurde (alte Einträge ohne diese Angabe: «Saved in the draft»).
   Gleiche Einträge derselben Person kurz hintereinander (20 Minuten) sind eine Zeile («Saved 3 times») mit Schublade für die Einzelheiten.
   Die Art auf einen Blick: Published, Saved, Discarded, Restored, je mit Zeichen und Farbe. */
const LOG_ART = { veroeffentlicht: ['pub', 'senden', 'Published'], entwurf: ['save', 'speichern', 'Saved'], verworfen: ['weg', 'zurueck', 'Discarded'],
  zurueckgeholt: ['back', 'verlauf', 'Restored'], 'aus-sicherung': ['back', 'verlauf', 'Restored'], grundstand: ['start', 'haus', 'Read in'], 'beispiele-weg': ['weg', 'zurueck', 'Removed'] };   // bureau-N03: ein Wort wie die anderen Marken, passt in die 132 px der Spalte; die Zeile sagt «Example data removed»
const LOG_MAL = { veroeffentlicht: ['Published', 'Published %n times'], entwurf: ['Saved in the draft', 'Saved %n times'], verworfen: ['Draft discarded', 'Draft discarded %n times'],
  zurueckgeholt: ['Earlier version restored as draft', 'Earlier versions restored %n times'], 'aus-sicherung': ['Version restored from backup', 'Restored from backup %n times'], grundstand: ['First version read in', 'First version read in'], 'beispiele-weg': ['Example data removed', 'Example data removed'] };
const LOG_ROH = z => !Object.values(LOG_MAL).some(x => x[0] === z) && !Object.values(VERMERK).includes(z);   // eigene Zeile aus dem Log (deutsch), kein Satz der Oberfläche
function logUhr(t) { const m = /T(\d{2}):(\d{2})/.exec(t || ''); if (!m) return ''; const h = +m[1]; return DE24 ? h + ':' + m[2] : (h % 12 || 12) + ':' + m[2] + (h < 12 ? 'AM' : 'PM'); }
function logTag(t) {
  const d = new Date((t || '').slice(0, 10) + 'T12:00:00'), heute = new Date(); heute.setHours(12, 0, 0, 0);
  const tage = Math.round((heute - d) / 864e5);
  if (tage === 0) return 'Today';
  if (tage === 1) return 'Yesterday';
  return d.toLocaleDateString(DE24 ? 'de-DE' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}
function logListe(eintraege) {
  const wer = p => (p.wer && p.wer !== 'werkzeug' && p.wer !== 'speicher') ? p.wer : '';
  const gruppen = [];   // neueste zuerst, wie der Speicher sie liefert
  (eintraege || []).forEach(p => {
    const g = gruppen[gruppen.length - 1], ms = Date.parse(p.zeit);
    if (g && g.was === p.was && g.wer === wer(p) && g.bsp === !!p.beispiel && g.tag === p.zeit.slice(0, 10) && Math.abs(g.ms - ms) <= 20 * 60e3) { g.alle.push(p); g.ms = ms; }
    else gruppen.push({ was: p.was, wer: wer(p), bsp: !!p.beispiel, tag: (p.zeit || '').slice(0, 10), ms, alle: [p] });
  });
  const ort = el('div', { class: 'ws-lg', 'data-ws-protokoll': '1' });
  if (!gruppen.length) { ort.append(el('p', { class: 'ws-klein' }, 'Nothing here yet. Every save and every publish appears here.')); return ort; }
  let tag = '';
  gruppen.forEach(g => {
    if (g.tag !== tag) { tag = g.tag; ort.append(el('h4', { class: 'ws-lg__tag' }, logTag(g.alle[0].zeit))); }
    const [art, ic, label] = LOG_ART[g.was] || ['save', 'stift', g.was];
    const n = g.alle.length, zeilen = g.alle.flatMap(p => p.inhalt || []);
    const titel = n > 1 ? LOG_MAL[g.was] ? LOG_MAL[g.was][1].replace('%n', n) : g.was + ' ' + n + ' times'
      : zeilen[0] || (LOG_MAL[g.was] || [VERMERK[g.was] || g.was])[0];
    const u1 = logUhr(g.alle[n - 1].zeit), u2 = logUhr(g.alle[0].zeit), uhr = u1 === u2 ? u2 : u1 + ' – ' + u2;
    const rest = n > 1 ? g.alle.map(p => ({ uhr: logUhr(p.zeit), zeilen: p.inhalt && p.inhalt.length ? p.inhalt : [(LOG_MAL[g.was] || [VERMERK[g.was] || g.was])[0]] }))
      : zeilen.length > 1 ? [{ uhr: '', zeilen: zeilen.slice(1) }] : [];
    const notiz = g.alle.map(p => p.notiz).filter(Boolean);
    const kopf = [el('span', { class: 'ws-lg__uhr' }, uhr), el('span', { class: 'ws-lg__art ws-lg__art--' + art, html: dic(ic, 'dx-ico') + '<span>' + label + '</span>' }),
      el('span', { class: 'ws-lg__was' }, el('b', {}, g.bsp ? el('span', { class: 'ws-vl__marke ws-vl__marke--bsp ws-lg__bsp', 'data-ws-beispiel': 'log' }, 'Example') : null, n === 1 && zeilen[0] ? el('span', { 'data-sprache-nicht': '' }, titel) : titel), n > 1 && zeilen.length ? el('small', { class: 'ws-lg__kurz', 'data-sprache-nicht': '' }, zeilen.slice(0, 2).join(' · ') + (zeilen.length > 2 ? ' · …' : '')) : null,
        g.wer || notiz.length ? el('small', { 'data-sprache-nicht': '' }, [g.wer, ...notiz.map(x => NOTIZ + x)].filter(Boolean).join(' · ')) : null)];
    if (!rest.length) { ort.append(el('div', { class: 'ws-lg__z' }, ...kopf)); return; }
    ort.append(el('details', { class: 'ws-lg__z ws-lg__z--auf' }, el('summary', {}, ...kopf, el('span', { class: 'ws-lg__mehr', html: (n > 1 ? 'Details' : mz(zeilen.length - 1, 'more change', 'more changes')) + dic('winkel', 'dx-ico') })),
      el('div', { class: 'ws-lg__det' }, ...rest.map(r => el('div', { class: 'ws-lg__dz' }, r.uhr ? el('span', { class: 'ws-lg__uhr' }, r.uhr) : el('span', {}), el('div', {}, ...r.zeilen.map(z => el('p', LOG_ROH(z) ? { 'data-sprache-nicht': '' } : {}, z))))))));
  });
  return ort;
}
function zurueckholen(v) {
  const a = aend().length, kenn = Z.stand.kennung;   // bureau-F31: der Stand, den dieses Fenster kennt
  fenster('Restore', 'this version?', el('div', { class: 'ws-form' },
    el('p', {}, 'The version until ' + zeit(v.abgeloest) + ' becomes the draft. Nothing changes online yet: you see it first under “Before/After”, then you publish.'),
    a ? el('p', { 'data-ws-ersetzt': '1', 'data-sprache-nicht': DE24 },
      DE24 ? 'Ihr offener Entwurf mit ' + mz(a, 'Änderung', 'Änderungen') + ' wird ersetzt.'
        : 'Careful: your open draft with ' + mz(a, 'change', 'changes') + ' will be replaced.') : null), [
    { text: 'Cancel' },
    { text: 'Restore as draft', haupt: true, tun: async zu => {
      zu();
      try { await ruf('POST', VOR + '/tide-werkbank/werkzeuge/api/zurueckholen/' + HAUS + '/' + W, { fassung: v.fassung, wer: wer(), erwartet: kenn }); } catch (e) {
        if (e.status === 409) { await ladeStand(); melde('Someone else saved in the meantime', { mehr: 'Nothing was restored, so their changes stay. Look at the draft, then restore again if you still want this version.', stichwort: 'konflikt' }); return zeichne({ halten: true }); }
        return fehler(e); }
      try { await ladeStand(); } catch (e) { return fehler(e); }   // KINILAW 11.12.2026: sonst unbehandelt, wenn die Seite währenddessen verlassen wird
      if (!Z.stand.offen) { melde('This version is the same as today’s', { mehr: 'There is nothing to publish.' }); return zeichne({}); }
      melde('The earlier version is ready as a draft', { mehr: 'It goes online only when you publish.' });
      geh('entwurf');
    } }], { name: 'zurueckholen' });
}

// ---------------------------------------------------------------- Zeichnen und Start
function eigenHilfe(opt) {   // was eine eigene Ansicht vom Werkzeug braucht: Bausteine, Meldungen, Fenster, Leiste und Rand neu zeichnen
  return { el, titel, mono, kn, taste, link, mz, kurz, anf, zeit, melde, fehler, quit, fenster, auswahl, wahl2, wer, geh, opt, neu: allesNeu, leiste, wom: WOM, haus: HAUS, info: Z.info, ansicht: () => Z.ansicht };
}
const GEZEIGT = new Set();
/* Oberchat 06.12.2026 (Pages und Notice im DOM, Robert: 60 Bilder pro Sekunde): Pages (je Seite) und Notice werden einmal gebaut und danach
   nur noch gezeigt oder versteckt. Beim Weggehen bleiben ihre Stücke in #ws-mitte liegen (data-ws-park: versteckt, ids beiseite), die Vorschau (iframe) wird
   nie entfernt und nie neu geladen. Neu geladen wird sie nur, wenn sich der Inhalt geändert hat (Stand oder ungespeicherte Eingaben), und dann in einer
   Ruhezeit. Liste der Abschnitte und Felder des Hinweises kommen in dem Fall beim Zurückkehren aus dem neuen Stand. Höchstens acht Ansichten liegen bereit. */
const PARK_MAX = 8;
let sichtFrisch = null;
const offenText = () => { try { return JSON.stringify(Z.offen || {}); } catch (e) { return String(Date.now()); } };
const ruhe = f => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 300));
function parkSchluessel(a) {
  if (a === 'hinweis') return 'hinweis';
  if (!a || !a.startsWith('b:') || !Z.info) return '';
  const b = webBereich(a.slice(2)) || Z.info.website[0]; if (!b) return '';
  return 'b:' + b.key + '|' + (b.seiten.some(x => x.datei === Z.seite) ? Z.seite : b.seiten[0].datei);
}
function parkLeeren() { PARK.forEach(e => e.kinder.forEach(k => k.remove())); PARK.clear(); }
/* Robert 06.12.2026 («da flackert das Bild und dann ist wieder dunkel»): Parken hiess vorher sofort verstecken, die neue Ansicht holte danach erst ihre Daten.
   Dazwischen war die Mitte ein Bild lang leer, die Kopfkarte samt Foto verschwand und kam wieder. Jetzt wird nur festgehalten, was geparkt wird (Stand beim Klick);
   versteckt wird es in dem Moment, in dem die neue Ansicht ihren Inhalt einsetzt (leere), im selben Bild. */
function parkVorbereiten(m) {
  const key = m.getAttribute('data-ws-sicht');
  const kinder = [...m.children].filter(e => !e.hasAttribute('data-ws-park'));
  /* Vorschau auf «Phone» gestellt: nicht parken (jede Ansicht beginnt wieder mit «Computer», Robert 01.12.2026) */
  const handy = kinder.some(k => k.querySelector('[data-ws-wahl="Preview width"] [aria-pressed="true"][data-wert="handy"]'));
  if (!key || !kinder.length || handy || !(Z.vs && Z.vs.length) || kinder.some(k => k.querySelector('[data-ws-startfehler]'))) return null;
  const o = offenText(), eintrag = { kinder, vs: Z.vs, stand: Z.stand, offen: o, vsStand: Z.stand, vsOffen: o, web: m.getAttribute('data-ws-web'), frisch: sichtFrisch };
  const f = () => {
    if (m.getAttribute('data-ws-sicht') === key) m.removeAttribute('data-ws-sicht');
    kinder.forEach(k => { k.setAttribute('data-ws-park', key); [k, ...k.querySelectorAll('[id]')].forEach(x => { if (x.id) { x.setAttribute('data-ws-pid', x.id); x.removeAttribute('id'); } }); });
    PARK.delete(key); PARK.set(key, eintrag);
    while (PARK.size > PARK_MAX) { const [k0, e0] = PARK.entries().next().value; e0.kinder.forEach(x => x.remove()); PARK.delete(k0); }
  };
  f.key = key;
  return f;
}
function vsNachladen(e) {   // Inhalt geändert: Vorschau in einer Ruhezeit neu laden (Lage im Fenster bleibt)
  const o = offenText(); if (e.vsStand === Z.stand && e.vsOffen === o) return;
  e.vsStand = Z.stand; e.vsOffen = o;
  ruhe(() => e.vs.forEach(v => { if (v.k.isConnected) v.lade(true); }));
}
async function auspacken(m, key, opt) {
  const e = PARK.get(key);
  leere(m);   // Reste einer nicht geparkten Ansicht (vor dem Austragen: leere lässt Geparktes nur liegen, solange PARK etwas hält)
  PARK.delete(key);
  e.kinder.forEach(k => {
    k.removeAttribute('data-ws-park');
    [k, ...k.querySelectorAll('[data-ws-pid]')].forEach(x => { const i = x.getAttribute('data-ws-pid'); if (i != null) { x.id = i; x.removeAttribute('data-ws-pid'); } });
    k.classList.remove('nl-raus'); k.querySelectorAll('.nl-raus').forEach(x => x.classList.remove('nl-raus')); k.style.transition = '';
  });
  Z.vs = e.vs; sichtFrisch = e.frisch;
  if (key.startsWith('b:')) Z.seite = key.split('|')[1];   // wie zeichneWeb: ohne passende Seite gilt die erste des Bereichs
  if (e.web) m.setAttribute('data-ws-web', e.web);
  m.setAttribute('data-ws-sicht', key);
  e.vs.forEach(v => { v.passe(); v.farben(); });
  const neu = e.stand !== Z.stand || e.offen !== offenText();
  if (key.startsWith('b:')) {
    const offenEd = !!$('#ws-gruppen .ws-ed');   // ein offenes Feld schliesst wie bisher beim Zurückkehren
    if (neu || offenEd) await zeichneWeb(Object.assign({}, opt, { halten: true, neuLaden: false }));
    const w = Z.wahl; if (w && w.seite === Z.seite && !((neu || offenEd) && w.art === 'text')) { if (w.art === 'bild') bildFenster(w); else zeileOeffnen(w.h, w.n); }
  } else if (neu && sichtFrisch) sichtFrisch();
  vsNachladen(e);
}
async function zeichne(opt = {}) {
  /* Jede Ansicht holt erst ihre Daten und zeichnet dann. Wer inzwischen weitergegangen ist, darf nicht mehr zeichnen:
     opt.gilt() sagt jeder Ansicht nach dem Holen, ob sie noch die aktuelle ist. */
  const lauf = ++Z.zl, a = Z.ansicht, m = $('#ws-mitte');
  opt = Object.assign({}, opt, { gilt: () => lauf === Z.zl });
  m.removeAttribute('data-ws-bereit');
  m.setAttribute('data-ws-ansicht', a);
  /* Robert 05.12.2026 (Auftritte): jede Ansicht spielt ihre Auftritte nur beim ersten Zeigen; zurückgewechselt oder neu gezeichnet steht sie still (auftritt.js, schweben.js) */
  const sicht = a.startsWith('b:') ? a + '|' + Z.seite : a; m.setAttribute('data-ws-erst', GEZEIGT.has(sicht) ? '0' : '1'); GEZEIGT.add(sicht);
  const ziel = parkSchluessel(a), jetzt = m.getAttribute('data-ws-sicht') || '';
  const warBald = parkBald; parkBald = null;
  if (warBald && warBald.key === ziel && jetzt === ziel) {   // zurückgeklickt, bevor die neue Ansicht zeichnete: die alte steht noch da, nichts neu bauen
    [...m.children].forEach(k => { if (!k.hasAttribute('data-ws-park')) { k.style.transition = ''; k.classList.remove('nl-raus'); k.querySelectorAll('.nl-raus').forEach(x => x.classList.remove('nl-raus')); } });
    if (DX) { dxSpiegel(); kopfGleich(); }
    m.setAttribute('data-ws-bereit', a);
    return;
  }
  if (jetzt && jetzt !== ziel) parkBald = parkVorbereiten(m);   // gebaute Pages- oder Notice-Ansicht bleibt versteckt liegen, versteckt wird beim Einsetzen der neuen
  if (parkBald && ziel && PARK.has(ziel)) { const f = parkBald; parkBald = null; f(); }   // Rückweg in eine geparkte Ansicht: sofort tauschen (kein Holen dazwischen)
  if (PARK.has(ziel) && ziel.startsWith('b:') && PARK.get(ziel).vs[0].sprache !== Z.sprache) { PARK.get(ziel).kinder.forEach(k => k.remove()); PARK.delete(ziel); }   // andere Vorschausprache: neu bauen
  if (ziel && ziel !== jetzt && PARK.has(ziel)) {
    try { await auspacken(m, ziel, opt); } catch (e) { fehler(e); }
    if (DX) { dxSpiegel(); kopfGleich(); }
    if (opt.gilt()) m.setAttribute('data-ws-bereit', a);
    PARK.forEach(vsNachladen);
    return;
  }
  if (!a.startsWith('b:')) { m.removeAttribute('data-ws-web'); if (a !== 'entwurf') Z.vs = []; }
  if (ziel !== jetzt) sichtFrisch = null;
  try {
    if (a === 'start') zeichneStart();
    else if (a.startsWith('b:')) await zeichneWeb(opt);
    else if (a === 'angaben') await zeichneAngaben(opt);
    else if (a === 'google') await zeichneGoogle(opt);
    else if (a.startsWith('haus:')) await zeichneHaus(opt);
    else if (a.startsWith('e:') && EIGEN[a.slice(2)]) await EIGEN[a.slice(2)].zeichne(leere(m), eigenHilfe(opt));
    else if (a === 'hinweis') zeichneHinweis();
    else if (a === 'sprachen') await zeichneSprachen(opt);
    else if (a === 'entwurf') zeichneEntwurf();
    else if (a === 'verlauf') await zeichneVerlauf(opt);
  } catch (e) {
    if (!opt.gilt()) return;
    if (![...m.children].some(k => !k.hasAttribute('data-ws-park'))) {
      startFehler(e);
      return;
    }
    fehler(e);
  }
  if (DX) { dxSpiegel(); kopfGleich(); }
  if (opt.gilt()) { m.setAttribute('data-ws-bereit', a); if (ziel) m.setAttribute('data-ws-sicht', ziel); else m.removeAttribute('data-ws-sicht'); }
  PARK.forEach(vsNachladen);   // Inhalt geändert: geparkte Vorschauen laden in Ruhezeiten nach
}
function startFehler(e) {
  document.body.classList.add('ws-bereit');
  const text = (e && e.fehler) || (e && e.message) || String(e);
  merke('Start: ' + text, e && e.stichwort);
  $('#ws-rand').hidden = true;
  if ($('#ws-ansicht-name')) $('#ws-ansicht-name').textContent = 'Does not start';
  if (WOM) $('#ws-kopf').innerHTML = WO.kopf({ werkzeug: W, unter: 'Website', titel: 'Does not start', stand: 'Open checks', pruefung: pruefLink(e && e.stichwort), website: '/' });   // R04: Tür im Kopf des Hauses
  leere($('#ws-leiste')).append(el('div', { class: 'ws-leiste__t' }, el('b', {}, el('span', {}, 'The tool does not start')), el('span', {}, 'Nothing is lost: the draft and the published version are on the server.')),
    el('button', { class: 'kn ws-speichern', id: 'ws-speichern', type: 'button', disabled: true }, el('span', {}, 'Save'), el('i', { 'aria-hidden': 'true', html: PF })));
  leere($('#ws-mitte')).append(el('div', { class: 'platte ws-karte ws-form', style: 'max-width:640px;margin-top:40px', 'data-ws-startfehler': (e && e.stichwort) || 'unerwartet' },
    mono('The tool does not start'), el('h2', {}, text),
    el('p', {}, 'The checks run separately from the tool and show what is wrong.'),
    el('div', { class: 'ws-reihe' }, el('a', { class: 'kn kn--d kn--klein', href: pruefLink(e && e.stichwort) }, el('span', {}, 'Open checks'), el('i', { 'aria-hidden': 'true', html: PF })), taste('Try again', () => location.reload()))));
  if (WOM) return;   // der Rahmen des Hauses ordnet Raum und Leiste selbst
  $('#ws-mitte').style.paddingLeft = 'clamp(22px,2.6vw,46px)';
  $('#ws-leiste').style.left = 'clamp(22px,2.6vw,46px)';
}
/* Robert 05.12.2026: «Wieso erscheint hier nicht der To-the-Top-Button oben rechts? Der soll ja doch überall erscheinen, wo das so ist.»
   Wie in Menus (101f702e): erscheint, sobald die Seite oder die Vorschau nach unten gerollt ist; ein Klick bringt beide ganz nach oben. */
/* Oberchat 06.12.2026 (ZURUECK.md «Knöpfe liegen nie übereinander», Regel 3; Robert: «Und es darf nicht passieren, dass die Buttons irgendwo so übereinander liegen»):
   nie mehr als Pille über dem Inhalt. Kopie aus Visitors (registre.js › zoKnoepfe): mit Seitenleiste ihre letzte Zeile, in der Schrift ihrer Einträge, Pfeil nach oben;
   schmal (Schublade, bis 900 px) in der Kopfleiste neben «Control panel». Beide erscheinen wie bisher erst nach dem Scrollen. */
const HOCH_PFEIL = '<svg class="dx-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>';
function hochKnopf() {
  if (hochKnopf.an) return; hochKnopf.an = true;
  let knoepfe = [];
  const stelle = () => {   // Leiste und Kopfleiste werden neu gezeichnet: fehlt ein Knopf, kommt er wieder an seinen Platz
    knoepfe = knoepfe.filter(k => k.isConnected);
    const rahmen = $('#ws-rand .dx-s6rahmen');
    if (rahmen && !rahmen.querySelector(':scope > .dx-hoch')) {
      const k = el('button', { type: 'button', class: 'dx-hoch', 'data-tipp': 'To the top', hidden: true, html: HOCH_PFEIL + '<span><b>To the top</b></span>' });
      k.addEventListener('click', los); rahmen.append(k); knoepfe.push(k);
    }
    const oben = $('#ws-oben');
    if (oben && oben.children.length && !oben.querySelector('.kopf-hoch')) {
      const k = el('button', { type: 'button', class: 'dx-wk kopf-hoch', hidden: true, html: HOCH_PFEIL + '<span>To the top</span>' });
      k.addEventListener('click', los); oben.insertBefore(k, oben.querySelector('.dx-wk') || null); knoepfe.push(k);
    }
  };
  const vy = () => { let y = 0; (Z.vs || []).forEach(v => { try { y = Math.max(y, v.frame.contentWindow.scrollY || 0); } catch (e) { /* ohne Vorschau */ } }); return y; };
  const flaechen = () => [...document.querySelectorAll('.ws-stellen, .ws-kp__fotos')].filter(e => e.scrollHeight > e.clientHeight + 20);   // eigene Scroll-Flächen (Liste der Abschnitte)
  const pruef = () => { stelle(); const weg = window.scrollY < 400 && vy() < 300 && !flaechen().some(e => e.scrollTop > 300); knoepfe.forEach(k => { k.hidden = weg; }); };
  addEventListener('scroll', pruef, { passive: true, capture: true });
  setInterval(pruef, 500);
  function los() { window.scrollTo({ top: 0, behavior: 'smooth' }); flaechen().forEach(e => e.scrollTo({ top: 0, behavior: 'smooth' })); (Z.vs || []).forEach(v => { try { v.frame.contentWindow.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { /* ohne Vorschau */ } }); }
}
async function start() {
  hochKnopf();
  window.addEventListener('error', ev => { if (/^ResizeObserver loop/.test(ev.message || '')) return; merke(ev.message || 'Error in the tool', 'unerwartet'); });   // Robert 05.12.2026: die harmlose Safari-Meldung beim Nachmessen nicht merken
  window.addEventListener('unhandledrejection', ev => merke((ev.reason && (ev.reason.fehler || ev.reason.message)) || 'Error in the tool', (ev.reason && ev.reason.stichwort) || 'unerwartet'));
  document.addEventListener('keydown', ev => { if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 's' && Z.info) { ev.preventDefault(); speichern(); } });
  if ($('#ws-marke')) $('#ws-marke').addEventListener('click', () => { if (Z.info) geh('start'); });
  if (!HAUS) return startFehler({ stichwort: 'haus-unbekannt', fehler: 'The address is missing the house. It must end with ?haus= and your house code.' });
  try {
    Z.info = await ruf('GET', X('haus/' + HAUS));
    Z.info.basis = Z.info.online.replace(/online\/$/, 'grundlage/');
    dashHaus();
    await stilLaden();
    await Promise.all(eigen().map(e => e.bereit && e.bereit().catch(x => merke('Own view ' + e.key + ': ' + ((x && x.fehler) || x), x && x.stichwort))));   // Daten der eigenen Ansichten vor dem ersten Zeichnen (Leiste und Rand zählen sie mit)
    kleid();
    Welt.bei(() => { if (!Z.stand) return;   /* Weltwechsel vor dem ersten Stand (unter Last, Demo-Check Schäfli 21.10.2026): gezeichnet wird nach ladeStand ohnehin */ kleid(); allesNeu(); Z.vs.forEach(v => v.farben()); if (!$('.ws-ed') && !$('#ws-fenster').childElementCount) zeichne({ halten: true }); });
    await ladeStand();
    entwurfHolen(); if (offenZahl()) leiste();
    const q = new URLSearchParams(location.search);
    const a = aktuelleAnsicht(q.get('ansicht'));
    /* Robert 03.12.2026: «… dann öffne ich den Link neu, gehe auf Website und dann bin ich wie bei Notice for Guest, ich müsste eigentlich bei Overview sein.»
       Kein Weitermachen beim letzten Bereich mehr: ohne ?ansicht, ?seite oder Sprung öffnet Edit website immer bei «Overview». */
    if (a && (ansichtName(a) || a === 'start')) Z.ansicht = a;
    const sp = SPRUNG[location.hash];   // Sprungwege aus dem Control panel (Oberchat 28.11.2026): #notice, #hours
    if (sp) Z.ansicht = sp;
    if (q.get('seite') && Z.info.seiten.some(s => s.datei === q.get('seite'))) { Z.seite = q.get('seite'); const b = bereichVon(Z.seite); if (b && !a) Z.ansicht = 'b:' + b.key; }
    const aufg = AUFGABE[q.get('aufgabe')] ? q.get('aufgabe') : '';   // Control panel «Quick changes» (Robert 05.12.2026): gleich vorbereitet ankommen
    if (aufg) {
      Z.ansicht = AUFGABE[aufg] === 'web' ? 'b:' + Z.info.website[0].key : AUFGABE[aufg];
      if (AUFGABE[aufg] === 'web') Z.seite = Z.info.website[0].seiten[0].datei;
      q.delete('aufgabe');
      try { history.replaceState(history.state, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash); } catch (e) { /* Adresse bleibt */ }
    }
    allesNeu();
    vonLesen();
    WEGE[0] = { ansicht: Z.ansicht, seite: Z.seite };
    try { history.replaceState({ ws: 1, ansicht: Z.ansicht, seite: Z.seite, tiefe: 0 }, '', location.href); } catch (e) { /* ohne Verlauf */ }
    await zeichne({});
    zeigeBereit();
    leistenUndZurueck();
    vorladen();
    if (sp) sprungFokus(sp);
    if (aufg) setTimeout(() => aufgabeVorbereiten(aufg).catch(e => merke('Quick change ' + aufg + ': ' + ((e && e.fehler) || e))), 400);
    addEventListener('hashchange', () => { const z = SPRUNG[location.hash]; if (z) geh(z).then(() => sprungFokus(z)); });
  } catch (e) { startFehler(e); }
}
/* Robert 05.12.2026 (über den Oberchat): «… dass da so schon Voreinstellungen gemacht sind, wenn ich irgendwas auswähle, dass es dann auch direkt passieren kann?»
   Das Control panel ruft ?aufgabe=<schlüssel>. Edit website öffnet die passende Ansicht und bereitet vor; gespeichert oder veröffentlicht wird erst auf Klick.
   Beim Hinweis wird nichts vorausgefüllt (Robert 06.12.2026); die fertigen Hinweise stehen in der Hausdatei haus-bureau.json (bureau-F47). */
const AUFGABE = { text: 'web', foto: 'web', angaben: 'angaben', hinweis: 'hinweis', zeiten: 'angaben', versionen: 'verlauf' };
async function aufgabeVorbereiten(a) {
  const warte = async (sel, ms = 4000) => { const t = Date.now(); while (Date.now() - t < ms) { const e = $(sel); if (e) return e; await new Promise(r => setTimeout(r, 100)); } return null; };
  if (a === 'text' || a === 'foto') {
    const v = await ruf('GET', X('seite/' + HAUS + '/' + encodeURIComponent(Z.seite)));
    const g = v.gruppen.find(x => x.h && !x.fest && !x.zu && (a === 'text' ? x.stellen.some(s => !s.zu) : x.fotos.some(f => !f.zu)));
    if (!g) return;
    await warte('#ws-gruppen .ws-st');
    if (a === 'text') {
      const s = g.stellen.find(x => !x.zu && /^h1$/i.test(x.tag || '')) || g.stellen.find(x => !x.zu && /^(h[1-3]|p)$/i.test(x.tag || '')) || g.stellen.find(x => !x.zu);   // der Titel oben (auf Home ist der Name ein Zeichen, der Satz darunter der Titel)
      zeileOeffnen(s.h, s.n);
      const f = await warte('.ws-ed .ws-text');
      if (f) { f.focus(); const r = document.createRange(); r.selectNodeContents(f); r.collapse(false); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); }
    } else {
      const f = g.fotos.find(x => !x.zu);
      bildFenster({ seite: Z.seite, b: f.b, n: f.n });
    }
  } else if (a === 'angaben') {
    await warte('[data-ws-angabe]'); sprungFokus('angaben');
  } else if (a === 'zeiten') {
    const f = await warte('#ws-mitte .ws-std input, #ws-mitte .ws-zk input');
    if (f) { f.focus({ preventScroll: true }); f.select && f.select(); f.scrollIntoView({ block: 'center' }); }
  } else if (a === 'hinweis') {
    const t = await warte('#ws-h-text'); if (!t) return;
    /* Robert 06.12.2026 (über den Oberchat): kein Beispiel mehr in die echte Ansage geschrieben und eingeschaltet. Julie kommt am Feld an und schreibt selbst. */
    t.focus({ preventScroll: true }); t.scrollIntoView({ block: 'center' });
  } else if (a === 'versionen') {
    const k = await warte('[data-ws-fassung]');
    if (k) { const b = [...k.querySelectorAll('button')].find(x => [x.textContent.trim(), deT(x.textContent.trim())].includes(deT('View differences')) || x.textContent.trim() === 'View differences'); if (b && !b.disabled) b.click(); k.scrollIntoView({ block: 'center' }); }   // Fehlerjagd TIDE: der Knopf ist schon übersetzt («Unterschiede ansehen»)
  }
}
/* Robert 05.12.2026 («Generell werden die Bilder gar nicht geladen»), Oberchat: kein loading=lazy mehr an Fotos des Werkzeugs; in Safari blieben
   Karten wie «Ready-made notices» leer. Alle Fotos sind kleine Fassungen (-480) und laden im ersten Bild sofort. */
/* Sprungwege für die Kacheln im Control panel (Oberchat 28.11.2026): /tide-werkbank/werkzeuge/_werkzeuge/bureau/#notice öffnet den Hinweis für Gäste, gleich zum Schreiben;
   /tide-werkbank/werkzeuge/_werkzeuge/bureau/#hours öffnet Telefon, Adresse und Öffnungszeiten. */
const SPRUNG = { '#notice': 'hinweis', '#hours': 'angaben' };
function sprungFokus(a) {
  const f = a === 'hinweis' ? $('#ws-h-text') : $('[data-ws-angabe]');
  if (f) { f.focus({ preventScroll: true }); f.scrollIntoView({ block: 'center' }); }
}
if (DX && $('#ws-rand')) { try { dxRand(true); } catch (e) { /* ohne erstes Bild der Leiste: sie kommt mit den Daten */ } }   // Leiste im ersten Bild (Werkzeugwechsel)
start();
})();
