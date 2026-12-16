/* Guests · TIDE Boutique Hotel Hamburg (13.12.2026, Kopie von Anfragen & Chat · KINILAW; dort Kopie von La Réception des Culinarium Hannover, ohne KI).
   Inbox: was Gäste aus dem Chat der Website ans Haus schicken (der Chat fand keine Antwort). Mit Kontakt ist es eine Anfrage, auf die Julie persönlich
   antworten kann (Text kopieren, hier wird nichts verschickt). Questions: alle diese Fragen nach Themen; Julie schreibt die Antwort einmal, nach «Publish»
   gilt sie für alle Gäste. What the chat knows: das belegte Grundwissen und alles, was Julie ergänzt hat; ändern, ausblenden, «Valid until».
   Entwurf, Stand, Verlauf wie Master 2.2: Änderungen liegen im Entwurf, «Publish» schreibt chat/antworten.json neu, frühere Stände lassen sich zurückholen.
   Server-Teil: server.py und reception.py (/tide-werkbank/werkzeuge/_werkzeuge/reception/api/…). Keine KI, kein Knopf deutet KI an. */
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const PF = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12 12 4M5.5 4H12v6.5"/></svg>';
// Schliessen ohne «×» (Vorlage 30.10.2026: kein X auf der Seite): der Zurück-Pfeil
const ZU = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 9.67 2.67 6.33 6 3M2.67 6.33h7.33a3.33 3.33 0 0 1 0 6.67h-2"/></svg>';
/* KINILAW 11.12.2026: Platzhalter in Textfeldern stehen deutsch im Code, weil die Übersetzung zur Laufzeit (_schicht/sprache.js) Textfelder nie anfasst */
const ZEICHEN = '<img src="zeichen-haus.svg" width="24" height="12" alt="">';   /* TIDE: die Welle (oberflaeche/kleid/catgun-zeichen.svg, in Gold der Zentrale) */
const MARKE = `<img class="brief__marke" src="marke-haus.svg" width="3300" height="1062" alt="${String((window.RE_HAUS || {}).name || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')}">`;   // die Wortmarke (drucksachen/zeichen/wortmarke-schwarz.svg)
const telNb = t => t.replace(/\+\d[\d ]{6,}\d/g, m => m.replace(/ /g, ' '));   // Telefonnummer nie mitten in der Zahl umbrechen
/* Lokal läuft jedes Werkzeug auf seinem eigenen Server (WO_HAUS.ports): Wege zu den anderen Werkzeugen mit voller Adresse 127.0.0.1:<port>, nie relativ, nie localhost (Fehlerbuch 10a).
   Über das Tor (127.0.0.1:9800, alle Werkzeuge unter einer Adresse, Robert 05.12.2026) bleiben die Wege relativ. */
(() => { const H = window.WO_HAUS || {}, P = H.ports || {}, W = H.wege || {};
  if (/^(127\.0\.0\.1|localhost|\[::1\])$/.test(location.hostname) && !(window.NL_LEISTE && NL_LEISTE.tor)) Object.keys(W).forEach(k => { if (k !== 'gaeste' && P[k] && /^\//.test(W[k])) W[k] = 'http://127.0.0.1:' + P[k] + W[k]; }); })();
/* Lokal meldet der Server, welche anderen Werkzeuge gerade laufen (api/ueberblick → werkzeuge). Ein Knopf zu einem Werkzeug, das noch nicht läuft,
   steht ohne Link da («Not set up yet»), statt ins Leere zu führen (Oberflächen-Prüfung Punkt 19). Online fehlt die Angabe: alle Links bleiben. */
let wegeGeplant = false, wegeNeu = new Set(), wegeAlles = true;
/* Prüfung 07.12.2026 reception-F49: nur die neu eingefügten Teile durchgehen (früher nach jedem Einfügen alle Textknoten und alle Links der Seite) */
function wegeAus() {
  wegeGeplant = false;
  const wurzeln = wegeAlles ? [document.body] : [...wegeNeu].filter(n => n.isConnected && !(n.parentNode && [...wegeNeu].some(o => o !== n && o.contains(n))));
  wegeNeu = new Set(); wegeAlles = false;
  /* «·» zwischen zwei Angaben hängt am folgenden Wort: bricht die Zeile, steht der Punkt vorn auf der neuen Zeile, nie allein am Zeilenende
     (auch mit 13 px Schrift am Handy; PRUEFUNG.md zweite Runde, Hinweis «·») */
  wurzeln.forEach(w => {
    const tw = document.createTreeWalker(w, NodeFilter.SHOW_TEXT);
    for (let n = tw.nextNode(); n; n = tw.nextNode()) if (n.data.indexOf(' · ') >= 0 && !(n.parentElement && n.parentElement.closest('textarea,input,script,style'))) n.data = n.data.replace(/ · /g, ' ·\u00a0');
  });
  const L = (S && S.ue && S.ue.werkzeuge) || null, W = (window.WO_HAUS || {}).wege || {};
  if (!L) return;
  const ziele = Object.keys(L).filter(k => !L[k] && W[k]).map(k => new URL(W[k], location.href).href);
  if (!ziele.length) return;
  wurzeln.forEach(w => [...(w.matches && w.matches('a[href]') ? [w] : []), ...w.querySelectorAll('a[href]')].forEach(a => { if (ziele.some(z => a.href.startsWith(z))) {
    a.removeAttribute('href'); a.removeAttribute('target'); a.setAttribute('aria-disabled', 'true'); a.title = 'Not set up yet'; a.classList.add('wo-fehlt'); } }));
}
/* alle Links neu prüfen, sobald der Server meldet, welche Werkzeuge laufen */
function wegeNeuPruefen() { wegeAlles = true; if (!wegeGeplant) { wegeGeplant = true; queueMicrotask(wegeAus); } }
/* nur neue Elemente zählen: hochzählende Zahlen (wo-zl) ändern in jedem Bild Text, das löste sonst in jedem Bild ein Durchsuchen der ganzen Seite aus (FLUESSIG.md) */
const NEUE_ELEMENTE = ms => ms.some(m => { for (const n of m.addedNodes) if (n.nodeType === 1) return true; return false; });
new MutationObserver(ms => {
  let neu = false;
  for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) { wegeNeu.add(n); neu = true; }
  if (neu && !wegeGeplant) { wegeGeplant = true; queueMicrotask(wegeAus); }
}).observe(document.documentElement, { childList: true, subtree: true });
/* Auftritt «re-auf» (Karten, Antwort im Eingang): Was beim Zeichnen unterhalb des Bildschirms liegt, wartet mit seiner Bewegung, bis es hereingescrollt wird,
   statt sie unsichtbar schon abzuspielen (Oberflächen-Prüfung Punkt 11, 23.11.2026). Bewegung bleibt dieselbe wie in der Vorlage. */
/* Auftritt «re-auf» (Karten, Antwort im Eingang) mit Wiederkehr (TEMPO.md 06.12.2026): jede Karte meldet sich beim gemeinsamen Beobachter (studio/schweben.js
   SW_WK, studio/wiederkehr.js). Was beim Zeichnen im Bild liegt, spielt gleich; was darunter liegt, wartet unsichtbar an seinem Platz, bis es hereinscrollt.
   Hat die Karte das Bild ganz verlassen, geht sie still auf den Anfang zurück und spielt beim nächsten Eintritt wieder, aus der Richtung des Scrollens. */
let aufGeplant = false;
const AUF_DAZU = '#ansicht .so-chat > li, #ansicht .so-chat__kn, #ansicht .wi-such, #ansicht .sb > *';
/* Vorlauf beim Bereichswechsel je Stück (FLUESSIG.md): das Stück beginnt, wenn der alte Inhalt weg ist (160 ms nach dem Klick), gemessen ab dem Klick */
function swVor(x) {
  const W = window.__swW, t = performance.now();
  if (W && t < W.bis && W.vor) x.style.setProperty('--sw-vor', Math.max(0, Math.round(W.vor - (t - W.t0))) + 'ms'); else x.style.removeProperty('--sw-vor');
}
function aufMelden(x, imBild, k) {
  x.setAttribute('data-wk', ''); if (imBild) { swVor(x); x.style.setProperty('--wk-i', Math.min(k || 0, 7)); x.classList.add('wk-da'); }
  SW_WK.beobachte(x, false);
}
function aufWarten() {
  aufGeplant = false;
  if (!window.SW_WK || !SW_WK.an || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  let k = 0; const SW = window.__swSel || '';
  /* Prüfung 07.12.2026 reception-F50: erst alle Lagen lesen, danach schreiben (früher je Element schreiben und messen, ein Layout je Element) */
  const liste = [...document.querySelectorAll('.re-auf:not(.still):not([data-auf])')].map(x => [x, SW && x.matches(SW) ? 0 : x.getBoundingClientRect().top]);
  const dazu = [...document.querySelectorAll(AUF_DAZU)].filter(x => !x.hasAttribute('data-auf') && !x.classList.contains('re-auf')).map(x => [x, x.getBoundingClientRect().top]);
  liste.forEach(([x, oben]) => {
    x.setAttribute('data-auf', '');
    if (SW && x.matches(SW)) { x.classList.add('still'); return; }   /* schwebt schon als Blatt (studio/schweben.js): nur ein Auftritt je Stück */
    if (oben <= innerHeight) { aufMelden(x, true, +(x.style.getPropertyValue('--i') || k++)); return; }
    /* Karten unter «Your answers»: die Teile der Karte schweben nacheinander herein (Frage, Antwort, Knöpfe), damit auch eine Karte knapp unter dem Rand
       etwas zeigt, das erst beim Hereinscrollen kommt (Oberflächen-Prüfung Punkt 11 mit fünf Antworten bei 1728 und 1920 px) */
    if (x.classList.contains('re-n')) {
      x.classList.remove('re-auf');
      [...x.children].forEach((t, j) => { t.setAttribute('data-auf', ''); t.classList.add('re-auf'); aufMelden(t, false); });
      return;
    }
    aufMelden(x, false);
  });
  /* Blöcke ohne eigene Bewegung («How the chat works»: die Schritte; «What the chat knows»: Suche und Liste) bekommen dieselbe Bewegung, aber nur,
     wenn sie unterhalb des Bildschirms liegen; was gleich zu sehen ist, steht ruhig da */
  dazu.forEach(([x, oben]) => {
    x.setAttribute('data-auf', '');
    if (oben > innerHeight) { x.classList.add('re-auf'); aufMelden(x, false); }
  });
}
new MutationObserver(ms => { if (!aufGeplant && NEUE_ELEMENTE(ms)) { aufGeplant = true; requestAnimationFrame(() => { aufWarten(); rasterFuellen(); }); } }).observe(document.documentElement, { childList: true, subtree: true });
/* Raster ohne Lücke in der letzten Reihe («Your answers» mit fünf Antworten in drei Spalten, «Last changes» unter «What the chat knows»): die letzte Karte reicht bis zum Rand (Fehlerbuch 10a, Prüfung Punkt 13) */
/* Prüfung 07.12.2026 reception-F51: Spaltenzahl aller Raster zuerst lesen, dann schreiben; nur die letzte Karte wird angefasst, und nur wenn sich ihr Wert ändert.
   resize läuft höchstens einmal je Bild. */
function rasterFuellen() {
  /* reception-N11 (Grundregel Robert 08.12.2026: gleich grosse Karten von links nach rechts, die letzte Reihe darf kürzer sein): «Your answers» wird nicht mehr gestreckt */
  const els = [...document.querySelectorAll('#ansicht .sb-verlauf ol')];
  const sp = els.map(el => { const t = getComputedStyle(el).gridTemplateColumns; return t && t !== 'none' ? t.split(' ').filter(Boolean).length : 1; });
  els.forEach((el, i) => {
    const k = el.children, n = k.length, rest = n % sp[i];
    for (let j = 0; j < n - 1; j++) if (k[j].style.gridColumn) k[j].style.gridColumn = '';
    if (!n) return;
    const soll = sp[i] > 1 && rest ? 'span ' + (sp[i] - rest + 1) : '';
    if (k[n - 1].style.gridColumn !== soll) k[n - 1].style.gridColumn = soll;
  });
}
let rasterBild = 0;
addEventListener('resize', () => { if (!rasterBild) rasterBild = requestAnimationFrame(() => { rasterBild = 0; rasterFuellen(); }); });
/* Prüfung 07.12.2026 reception-F66: Wurzel der Adresse ('/' oder '/<repo>/' unter einer Unteradresse); Bilder der Website und feste Wege hängen daran */
const W0 = (p => { const i = p.indexOf('/tide-werkbank/werkzeuge/_werkzeuge/'); return i >= 0 ? p.slice(0, i + 25) : '/'; })(location.pathname);
const LOKAL = /^(127\.0\.0\.1|localhost|\[::1\])$/.test(location.hostname);
const STUBE = (window.NL_LEISTE && NL_LEISTE.tor) || !LOKAL ? W0 + '_werkzeuge/maison/' : /\/_werkzeuge\//.test(location.pathname) ? 'http://127.0.0.1:' + ((window.WO_HAUS || {}).ports || {}).zentrale + '/tide-werkbank/werkzeuge/_werkzeuge/maison/' : '/maison/';
const SYM = {
  buch: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 3.2c2-.8 3.8-.6 5.5.6 1.7-1.2 3.5-1.4 5.5-.6v9.6c-2-.8-3.8-.6-5.5.6-1.7-1.2-3.5-1.4-5.5-.6z"/><path d="M8 3.8v9.6"/></svg>',
  chat: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 4a1.5 1.5 0 0 1 1.5-1.5h8A1.5 1.5 0 0 1 13.5 4v5.5A1.5 1.5 0 0 1 12 11H7l-3 2.5V11a1.5 1.5 0 0 1-1.5-1.5z"/></svg>',
  korb: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5"/></svg>',
  kopie: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="5" y="5" width="8.5" height="8.5" rx="1.5"/><path d="M11 5V3.5A1 1 0 0 0 10 2.5H3.5a1 1 0 0 0-1 1V10a1 1 0 0 0 1 1H5"/></svg>',
  haken: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3.5 8.5 3 3 6-7"/></svg>',
  auge: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1.5 8s2.5-4.5 6.5-4.5S14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z"/><circle cx="8" cy="8" r="2"/></svg>' };
const ART = { frage: 'Question from the chat' };
const S = { ue: null, ansicht: 'start', anfragen: null, fragen: null, nachgetragen: null, wahl: '', filter: 'alle', wissen: null, such: '', bereich: '', kette: null };
/* Fotos des Hauses (website/assets/bild/bNN-<breite>.webp, Nummern wie _quelle/instagram/liste.json). Kein Foto zweimal untereinander (Fehlerbuch 10a). */
/* Fotos des Hauses für Listen (ohne Plakate): Eine Liste zeigt dasselbe Foto höchstens dreimal, zwei Nachbarn nie dasselbe (Oberflächen-Prüfung Punkt 5, PRUEFUNG.md siebte Runde) */
/* reception-F72: Fotos, Themen und Name aus der Hausdatei (haus.json → haus.js, window.RE_HAUS), nicht mehr fest im Code */
const RH = window.RE_HAUS || { name: '', themen: [], fotos: {} }, RHF = RH.fotos || {}, RHS = RHF.stellen || {};
/* reception-F72 Nachprüfung: auch die festen Stellen (Kopf von Overview, Karten, Wege, Ersatzbild) nehmen ihr Foto aus haus.json (fotos.stellen) */
const FOTO_STD = RHS.standard || (RHF.pool || [])[0] || '';
const BILDPOOL = RHF.pool || [];
const ARTBILDER = { frage: BILDPOOL };
function bilderVerteilen(wuensche) {   // je Eintrag eine Wunschliste (Fotos des Themas); Ergebnis: ein Foto je Eintrag
  const n = {}, aus = [];
  wuensche.forEach((w, i) => {   // zuerst ein Foto, das die Liste noch nicht zeigt, dann eins, das sie einmal zeigt, höchstens dreimal
    const kand = (w || []).concat(BILDPOOL); let b = null;
    for (let g = 1; g <= 3 && !b; g++) b = kand.find(x => (n[x] || 0) < g && x !== aus[i - 1]) || null;
    b = b || kand[0]; n[b] = (n[b] || 0) + 1; aus.push(b); });
  return aus;
}
const artBild = (art, id) => { const l = ARTBILDER[art] || ARTBILDER.frage, i = (S.anfragen || []).findIndex(x => x.id === id); if (i >= 0) return l[i % l.length]; let h = 0; for (const c of String(id || '')) h = (h * 31 + c.charCodeAt(0)) >>> 0; return l[h % l.length]; };   // nach der Stelle in der Liste: zwei Nachbarn haben nie dasselbe Foto
const bild = (art, kl, id) => `<span class="${kl}" aria-hidden="true"><img src="${W0}assets/bild/${artBild(art, id)}-480.webp" alt="" width="480" height="640" decoding="async"></span>`;
const ZEITZONE = RH.zeitzone || 'UTC';
const uhr = iso => { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleTimeString('de-DE', { timeZone: ZEITZONE, hour: '2-digit', minute: '2-digit' }); };

/* ---------- Server ---------- */
async function api(was, daten) {
  if (daten && !daten.__kette && /^(nachtragen|nachtragen_weg|wissen_fakt|wissen_eintrag|wissen_eintrag_weg|zurueckholen|karten)$/.test(was)) {   // Fassung des Entwurfs mitschicken, nacheinander (Konflikt statt Überschreiben, E21)
    const lauf = async () => { const d = await api(was, { ...daten, __kette: 1, fassung: S.ue ? S.ue.fassung : undefined }); if (typeof d.fassung === 'number' && S.ue) S.ue.fassung = d.fassung; return d; };
    const k = (S.kette || Promise.resolve()).catch(() => {}).then(lauf); S.kette = k; return k;
  }
  if (was === 'anfrage' && daten && typeof daten.antwort_text === 'string' && !daten.__kette) {   // persönliche Antwort mit ihrer Fassung (E21)
    const a = (S.anfragen || []).find(x => x.id === daten.id);
    const lauf = async () => { const d = await api(was, { ...daten, __kette: 1, fassung: a && a.antwort ? (a.antwort.fassung || 0) : 0 }); if (a && typeof d.antwort_fassung === 'number') a.antwort = { ...(a.antwort || {}), text: daten.antwort_text, fassung: d.antwort_fassung }; return d; };
    const k = (S.kette || Promise.resolve()).catch(() => {}).then(lauf); S.kette = k; return k;
  }
  if (daten && daten.__kette) { daten = { ...daten }; delete daten.__kette; }
  let r;
  /* Ohne Server-Teil (nur Dateien online, reception-F26, Regel R25): antwortet api/… nicht als Schnittstelle (404, keine JSON-Antwort, kein Netz),
     übernehmen die Wege im Browser (ohne-server.js) mit den festen Beispielen und dem Browser-Speicher. Die Tür «does not start» kommt dann nie. */
  const ohne = async () => { if (!(await ohneLaden()) || RE_OHNE.an || !RE_OHNE.moeglich()) return false; RE_OHNE.einschalten(); ohneHinweis(); return true; };
  try {
    const vorab = daten === undefined && !(window.RE_OHNE && RE_OHNE.an) && window.__vorab && window.__vorab[was]; if (window.__vorab) delete window.__vorab[was];   // schon beim Laden der Seite geholt (index.html), nur einmal
    r = await (vorab || fetch('api/' + was, daten === undefined ? { cache: 'no-store' } : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(daten) }));
  } catch (e) { if (await ohne()) return api(was, daten); throw new Error('CONNECTION · No connection. Your text is still here. Please try again in a moment.'); }
  if (r.status === 404 || r.status === 405 || r.status === 501 || !/json/i.test(r.headers.get('content-type') || '')) {
    if (await ohne()) return api(was, daten);
    /* reception-N1: der Server-Teil ist da (auf dem Rechner) oder war da, antwortet aber nicht als Schnittstelle: nie still auf Beispiele, sondern melden */
    if (!(window.RE_OHNE && RE_OHNE.an)) {
      gestoertMelden(was, r.status);
      throw new Error('SERVER · The server part of Guests does not answer as it should (api/' + was + ', ' + r.status + '). The inquiries are not lost. Your text is still here.');
    }
  }
  let d = {};
  try { d = await r.json(); } catch (e) { throw new Error('SERVER · The answer could not be read (' + r.status + ').'); }
  if (!r.ok) throw new Error(d.fehler || ('SERVER · Error ' + r.status));
  if (daten !== undefined && !/^(nachtragen|nachtragen_weg|wissen_fakt|wissen_eintrag|wissen_eintrag_weg|zurueckholen|karten)$/.test(was)) delete d.fassung;   // nur wer den Entwurf schreibt, bekommt eine neue Fassung; alles andere liesse ein Fenster mit altem Stand still überschreiben (E21)
  return d;
}
/* Prüfung 07.12.2026 reception-F04: ohne-server.js (65 KB) wird nicht mehr beim Öffnen eingelesen, sondern erst, wenn der Server-Teil fehlt
   (online nur Dateien, oder lokal mit ?ohne_server). Die Adresse steht in index.html (<script type="text/plain" data-re-ohne src=…>, Nummer von fassungen.py).
   Lokal mit Server und online mit Worker bleibt die Datei ungeladen. Das Einlesen beim Öffnen kostete in WebKit rund 15 ms im ersten Bild. */
let OHNE_LADEN = null;
function ohneLaden() {
  if (window.RE_OHNE) return Promise.resolve(true);
  if (!OHNE_LADEN) {
    const q = document.querySelector('script[data-re-ohne]'), src = q && q.getAttribute('src');
    if (!src) return Promise.resolve(false);
    OHNE_LADEN = new Promise(ok => { const s = document.createElement('script'); s.src = src; s.onload = () => ok(!!window.RE_OHNE); s.onerror = () => { OHNE_LADEN = null; ok(false); }; document.head.appendChild(s); });
  }
  return OHNE_LADEN;
}
/* reception-N1: Störung des Server-Teils an Robert melden (ts-sicher, wie ein Startfehler), je Weg und Status einmal */
function gestoertMelden(was, status) { try { if (window.TS_SICHER && TS_SICHER.melden) TS_SICHER.melden('Guests: Server-Teil antwortet nicht als Schnittstelle: api/' + was + ' ' + status); } catch (e) { /* */ } }
/* reception-N2/N3: ohne Server-Teil sagt der Hinweis, dass Beispiele zu sehen sind, und ob dieser Browser Änderungen behält */
const ohneDauerhaft = () => !!(window.RE_OHNE && RE_OHNE.dauerhaft && RE_OHNE.dauerhaft());
let ohneGezeigt = false;
function ohneHinweis() {
  if (ohneGezeigt) return; ohneGezeigt = true;
  setTimeout(() => {
    if (ohneDauerhaft()) quit('Examples in this browser', 'The server part is not here, so you see examples. Changes are kept in this browser only.', [], false, 12000);
    else quit('Examples, nothing is saved', 'The server part is not here, so you see examples. This browser does not keep changes (its storage is full or blocked).', [], true, 0);
    try { leiste(); } catch (e) { /* noch keine Daten */ }
  }, 1200);
}
function fehler(e) {
  const m = String((e && e.message) || e), st = (m.match(/^([A-ZÄÖÜ-]+) · /) || [])[1] || '';
  const suche = new URLSearchParams(location.search).has('ohne_server') ? '?ohne_server' : '';
  const kn = [['What to do?', () => window.open('pruefung.html' + suche + '#' + (st || 'SERVER'), '_blank', 'noopener')]];
  if (st === 'CONFLICT') kn.unshift(['Reload', () => location.reload()]);
  quit(m.replace(/^[A-ZÄÖÜ-]+ · /, ''), st ? 'Keyword ' + st : '', kn, true, 12000);
}
function quit(titel, text, knoepfe = [], fehl = false, dauer = 9000) {
  const q = document.createElement('div');
  q.className = 'quit' + (fehl ? ' fehl' : '') + (knoepfe.length >= 2 ? ' quit--drei' : '');   // reception-F67: Klasse statt :has() (drei Knöpfe mit dem Schliessen-Knopf)
  q.innerHTML = `<div><b>${esc(titel)}</b>${text ? `<span>${esc(text)}</span>` : ''}</div>`;
  knoepfe.forEach(([t, f]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => { f(); q.remove(); }; q.appendChild(b); });
  const x = document.createElement('button'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.innerHTML = ZU; x.onclick = () => q.remove(); q.appendChild(x);
  $('#meldung').appendChild(q);
  while ($('#meldung').children.length > 3) $('#meldung').firstChild.remove();
  if (dauer) setTimeout(() => q.remove(), dauer);
}
const datum = iso => {
  const nurTag = /^\d{4}-\d{2}-\d{2}$/.test(iso);
  const d = new Date(iso);
  return isNaN(d) ? '' : d.toLocaleDateString('de-DE', { timeZone: nurTag ? 'UTC' : ZEITZONE, day: 'numeric', month: 'short', year: 'numeric' });
};
const zeit = iso => { const t = uhr(iso); return t ? datum(iso) + ', ' + t : ''; };
const mal = (n, eins, viele) => n === 1 ? eins : n + ' ' + viele;

/* ---------- Rahmen: Kopf, Rand, Leiste ---------- */
const TITEL = { start: 'Overview', eingang: 'Inbox', gefragt: 'Questions', nachgetragen: 'Your answers', wissen: 'What the chat knows', chat: 'How the chat works' };
const WEGE = { anleitung: 'anleitung.html', pruefung: 'pruefung.html' };
const SB_FOTO = RHF.ansicht || {};   // Bühne je Ansicht, Fotos des Hauses
/* ---------- Neuer Look wie das Control panel (26.11.2026) ----------
   Vorlage: _entwurf-dashboard/guests-bereich (bau.py, guests.css) mit runde2/stil.css und runde3/zusatz.css; Seitenleiste wie im Panel (maison/dash.css «lack6»).
   Nur die Oberfläche: Ids, data-akt, data-gehe und alle Wege zum Server bleiben. Bausteine in neuer-look.css (Klassen «nl-»). */
const NI = {
  /* Zeichen der Dienste (simple-icons, CC0), gefüllt: WhatsApp, Instagram, Facebook (Robert 06.12.2026: «mit richtigen Symbolen») */
  m_whatsapp: '<path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>',
  m_instagram: '<path d="M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077"/>',
  m_facebook: '<path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z"/>',

  web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 3 2.6 15 0 18M12 3c-2.6 3-2.6 15 0 18"/>',
  menu: '<path d="M7 3v8a2 2 0 0 0 2 2v8M5 3v5M9 3v5M17 3c-2 0-3 3-3 7h3v11"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/>',
  frage: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/><path d="M10 9.5a2 2 0 1 1 2.8 1.8c-.5.3-.8.7-.8 1.2V13M12 16h.01"/>',
  buch: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5Z"/><path d="M4 19a2 2 0 0 1 2-2h13"/>',
  palette: '<path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.8-.9 1.8-1.8 0-1.3-1-1.6-1-2.6 0-.9.7-1.6 1.6-1.6H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3Z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
  sticker: '<path d="M15 3H6a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h6l9-9V9a6 6 0 0 0-6-6Z"/><path d="M12 21v-4a5 5 0 0 1 5-5h4"/>',
  druck: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>',
  besuch: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  guide: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3V9Z"/>',
  haus: '<path d="M3 11 12 4l9 7v9H3z"/><path d="M9 20v-6h6v6"/>',
  pfeil: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  uhr: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  insta: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8"/>',
  auge: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  check: '<path d="m5 12 4 4 10-10"/>',
  pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
  tel: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  verlauf: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
  vergleich: '<rect x="3" y="4" width="8" height="16" rx="2"/><rect x="13" y="4" width="8" height="16" rx="2"/><path d="M6 9h2M6 13h2M16 9h2M16 13h2"/>',
  speichern: '<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v5h7V3M8 21v-7h8v7"/>',
  senden: '<path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/>',
  glas: '<path d="M6 3h12l-1.5 8a4.5 4.5 0 0 1-9 0z"/><path d="M12 15.5V21M8 21h8"/>',
  rutsche: '<path d="M4 20h16M6 20V7l4-3 4 3v13M14 7l6 9"/>',
  kugel: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.6"/>',
  kalender: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  kopie: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  eimer: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  nachricht: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/>',
  schritte: '<path d="M4 6h4v4H4zM10 14h4v4h-4zM16 6h4v4h-4zM8 8h8M12 10v4"/>',
  pfeilr: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  liste: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  zurueck: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>'
};
const ni = (n, c = 'nl-ico') => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${NI[n] || ''}</svg>`;
const npf = () => `<span class="nl-pf">${ni('pfeil')}</span>`;
/* Knopf wie im Entwurf («wk»): Symbol, Text; art: gold oder leer */
const nk = (text, ico, art = '', attr = '') => `<button class="nl-wk${art ? ' nl-wk--' + art : ''}" type="button" ${attr}>${ico ? ni(ico) : ''}<span>${text}</span></button>`;
const zahlWort = n => ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'][n] || String(n);
function fakt(fid) { const W = S.wissen || {}; for (const b of W.steckbrief || []) for (const g of b.gruppen) for (const x of g.zeilen) if (x.fid === fid) { const t = (W.team || {})[fid]; return { ...x, angabe: t && t.angabe ? t.angabe : x.angabe }; } return null; }
function randHaus() {   // Öffnungszeit und Telefon aus «What the chat knows» (belegt), sobald die Daten da sind
  const el = $('#rand .nl-rhaus'); if (!el || !S.wissen) return;
  const z = fakt('zeiten'), tel = (S.wissen.kontakt || {}).telefon;
  el.innerHTML = (z ? `<span>${ni('uhr')}${esc(z.angabe.replace(/\.$/, ''))}</span>` : '') + (tel ? `<span>${ni('tel')}${telNb(esc(tel))}</span>` : '');
  el.hidden = !el.innerHTML;
}
function randOffen(auf) {
  document.documentElement.classList.toggle('nl-rand-auf', auf);
  $('#kopf [data-nl-werkzeuge]')?.setAttribute('aria-expanded', String(auf));
}
/* Kopf nur am Handy und Tablet: zurück zum Control panel, Werkzeuge aufklappen (die Seitenleiste ist dort zu) */
function kopfLeiste() {
  $('#kopf').innerHTML = `<a class="nl-pill nl-kopf__zp" href="${STUBE}" aria-label="${esc(WO.name('zentrale'))}">${ni('zurueck')}<span>${esc(WO.name('zentrale'))}</span></a>
    <span class="nl-kopf__t"><b>Guests</b><i>${esc(TITEL[S.ansicht] || '')}</i></span>
    <span class="nl-kopf__r"><button class="nl-pill nl-kopf__hoch" type="button" data-nl-hoch aria-label="To the top"><svg class="nl-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg><span>To the top</span></button><button class="nl-pill" type="button" data-nl-werkzeuge aria-expanded="false" aria-controls="rand">${ni('liste')}<span>Tools</span></button></span>`;
  /* Kopfleiste ab 901 px für «To the top» (Oberchat 06.12.2026, Vorlage Menus .cg-oben/.cg-hoch): erscheint ab 400 px gescrollt (html.nl-tief), bleibt oben stehen,
     der Inhalt läuft darunter durch; links die Kennzeile der Ansicht wie im Kopf der Ansicht */
  const ob = $('#oben'); if (ob) ob.innerHTML = `<span class="nl-oben__t">${ni('chat', 'nl-mi')}<span>${esc(WO.name('gaeste'))} · ${esc(TITEL[S.ansicht] || '')}</span></span><button class="nl-pill nl-oben__hoch" type="button" data-nl-hoch aria-label="To the top"><svg class="nl-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg><span>To the top</span></button>`;
  const k = $('#kopf [data-nl-werkzeuge]');
  k.setAttribute('aria-expanded', String(document.documentElement.classList.contains('nl-rand-auf')));
  k.onclick = () => randOffen(!document.documentElement.classList.contains('nl-rand-auf'));
}
function rand() {
  const u = S.ue;
  NL_LEISTE.fuelle($('#rand'), NL_LEISTE.html({ ue: u, wissen: S.wissen, imWerkzeug: true, ansicht: S.ansicht }));   // neu/leiste.js: dieselbe Leiste wie auf Anleitung und Prüfseite, Aussehen wie Edit website
  randHaus();
  $$('#rand [data-gehe]').forEach(b => b.onclick = e => { e.preventDefault(); randOffen(false); gehe(b.dataset.gehe, '', true); });   // Seitenleiste: neue Ansicht beginnt oben (Robert 06.12.2026)
  $$('#rand [data-probe]').forEach(b => b.onclick = () => { randOffen(false); probe(); });
  kopfLeiste();
}
/* Tasten 1–8 wie im Control panel: öffnen das Werkzeug der Seitenleiste (nicht beim Schreiben, nicht bei offenem Fenster) */
document.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || !/^[1-8]$/.test(e.key)) return;
  if (e.target.closest('input,textarea,select,[contenteditable]') || $('#fenster:not([hidden]), #probe:not([hidden])')) return;
  const a = $(`#rand a[data-taste="${e.key}"][href]`); if (a) { e.preventDefault(); ENTWURF.alles(); NL_LEISTE.gehe(a.href); }   // Ungespeichertes liegt im Entwurf, nichts fragt
  else if (e.key === '3') { e.preventDefault(); gehe('start'); }
});
document.addEventListener('click', e => { if (document.documentElement.classList.contains('nl-rand-auf') && !e.target.closest('#rand, [data-nl-werkzeuge]')) randOffen(false); });
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || !document.documentElement.classList.contains('nl-rand-auf')) return;
  randOffen(false);
  $('#kopf [data-nl-werkzeuge]')?.focus({ preventScroll: true });
});
/* Leiste unten wie im Entwurf («wleist»): Stand links, rechts «Before, after», «Earlier versions» und «Publish». Publish nur, wenn der Entwurf etwas ändert. */
function leiste() {
  const u = S.ue, n = u.entwurf, ohneS = !!(window.RE_OHNE && RE_OHNE.an);
  /* reception-N3: ohne Server-Teil sind es Beispiele; die Leiste behauptet dann keinen veröffentlichten Stand */
  const titel = ohneS ? (ohneDauerhaft() ? 'Examples in this browser' : 'Examples, nothing is saved') : n ? 'Draft: ' + mal(n, 'one change waits', 'changes wait') : u.stand_zeit ? 'Everything is published' : 'Not published yet';
  const satz = ohneS ? (ohneDauerhaft() ? 'The server part is not here. Changes stay in this browser and do not reach the chat on the website.' : 'The server part is not here and this browser does not keep changes.')
    : n ? 'Guests see your changes after «Publish».' : u.stand_zeit ? 'The chat on the website answers with ' + mal(u.antworten, 'one answer', 'answers') + '. Last published ' + zeit(u.stand_zeit) + '.' : 'Publish once, then the chat on the website has its answers.';
  $('#leiste').innerHTML = `<div class="nl-stp${n ? ' nl-stp--entwurf' : ''}">${n ? '<i class="nl-pt"></i>' : ni('check', 'nl-ck')}<span><b>${esc(titel)}</b><small>${esc(satz)} Nothing is sent from the tool.</small></span></div>
    <div class="nl-wr">${nk('Before, after', 'vergleich', '', `id="l-vgl"${n ? '' : ' disabled'}`)}${nk('Earlier versions', 'verlauf', '', 'id="l-verlauf"')}${nk('Publish', 'senden', n || !u.stand_zeit ? 'gold' : '', `id="l-pub"${!n && u.stand_zeit ? ' disabled' : ''}`)}</div>`;
  $('#l-vgl').onclick = vorherNachher;
  $('#l-verlauf').onclick = fassungen;
  $('#l-pub').onclick = veroeffentlichenFenster;
}
/* Reiter im Kopf jeder Ansicht: die sechs Ansichten des Werkzeugs (im Entwurf «Overview · Inbox · Questions · What the chat knows»; «Your answers» und «How the chat works» gehören dazu) */
function reiter() {
  const u = S.ue, z = { eingang: u.anfragen_offen, gefragt: u.ohne_antwort, wissen: u.entwurf };
  return `<nav class="nl-tabs" aria-label="Views">${Object.keys(TITEL).map(k => `<button class="nl-tab${S.ansicht === k ? ' nl-an' : ''}" type="button" data-gehe="${k}"${S.ansicht === k ? ' aria-current="page"' : ''}>${esc(TITEL[k])}${z[k] ? `<em>${z[k]}</em>` : ''}</button>`).join('')}</nav>`;
}
/* Kopf jeder Ansicht wie «Inbox» im Entwurf (gheld klein): Zeile, grosser Name, Satz, Knöpfe, Reiter; Foto rechts */
function kopf(mono, titel, satz, knoepfe = '', foto = '') {
  const name = TITEL[S.ansicht] || mono, lang = name.length > 12 ? (name.length > 17 ? ' nl-h--lang2' : ' nl-h--lang') : '';
  return `<section class="nl-p nl-held nl-held--klein wo-sb"><img class="nl-held__b" src="${sbWeg(foto || SB_FOTO[S.ansicht] || RHS.ersatz || FOTO_STD + '-1200')}" alt="" decoding="sync">
    <div class="nl-held__i"><div class="nl-mono">${ni('chat', 'nl-mi')}${esc(WO.name('gaeste'))} · ${esc(mono)}</div><h1 class="nl-h${lang}"><span class="nl-h__i">${esc(name)}</span></h1>
      <p class="nl-held__s">${satz}</p>${knoepfe ? `<div class="nl-wkst">${nlKn(knoepfe)}</div>` : ''}${reiter()}</div></section>`;
}
/* alte Knöpfe (kn kn--gold / kn--linie) der Ansichten im Kopf als Knöpfe des Entwurfs; Ids bleiben */
const nlKn = h => String(h || '').replace(/<button class="kn kn--(gold|linie)(?: glanz-kn)?" type="button" id="([^"]+)">([^<]+)<i>[\s\S]*?<\/i><\/button>/g,
  (m, art, id, t) => nk(t, id === 'n-neu' || id === 'w-neu' ? 'pfeilr' : id === 'w-probe-auf' ? 'chat' : '', art === 'gold' ? 'gold' : '', `id="${id}"`));

/* Das gemeinsame Kleid (_werkzeuge/oberflaeche/) baut zu jedem Foto 800 und 1200 (WO_HAUS.fotoGroessen). Fotos, die die Website nur bis 800 hat (b20), kommen ohne diesen Satz,
   sonst lädt der Browser eine Datei, die es nicht gibt (Mac-Lauf 23.11.2026). */
function sbWeg(k) { return W0 + 'assets/bild/' + k + '.webp' + (/-800$/.test(k) ? '?w=800' : ''); }
/* Bereichswechsel folgt der Richtung (Robert 05.12.2026: «Das, was drin ist, fliegt nach oben und das Neue kommt von unten irgendwie. Oder andersrum, je nachdem,
   in welche Richtung ich mich klicke»; Vorlage Visitors registre.js «abflug», «ankunft»). Liegt der neue Bereich weiter unten in der Seitenleiste (weiter rechts in
   den Reitern), gleitet der jetzige Inhalt nach oben hinaus und der neue kommt von unten; liegt er weiter oben, umgekehrt. Beides gleichzeitig, der neue ist vom
   ersten Bild an da. Der alte Inhalt bleibt dafür als stilles Bild (Geist, ohne Ereignisse) an seiner Stelle und gleitet in 0,48 s aus. Der neue kommt in 0,75 s
   weich herein; die Blätter, die ohnehin schweben (studio/schweben.js), schweben aus derselben Richtung herein, nichts bewegt sich doppelt. Reiter und ihr Gold bleiben stehen. */
const RUHIG = matchMedia('(prefers-reduced-motion:reduce)');
const reihe = k => Object.keys(TITEL).indexOf(k);
const AUS = 'cubic-bezier(.4,0,.7,.4)', EIN = 'cubic-bezier(.22,1,.36,1)';
let GEIST = null, HELD0 = 0, FOTO0 = null, REIHE0 = null;
/* FLUESSIG.md (Robert 06.12.2026, 60 Bilder pro Sekunde): Text und Inhalt gehen in 160 ms hinaus, das Neue beginnt gleich danach. Rahmen und Foto des Kopfs
   blenden nie nach Schwarz: der Geist trägt vom Kopf nur die Schrift, das neue Foto blendet direkt über das alte. Die Richtung und der Vorlauf für die schwebenden
   Blätter liegen in window.__swW (schweben.js liest sie je Stück); früher standen sie als Variablen am Wurzelelement, jede Änderung rechnete die ganze Seite neu. */
const RAUS = 160;
window.__swW = null;
function abflug(von, nach, fest, tief) {
  const el = $('#ansicht');
  if (RUHIG.matches || !el || !el.firstElementChild || !el.animate || (!fest && (reihe(von) < 0 || reihe(nach) < 0))) return 0;
  const dir = fest || (reihe(nach) >= reihe(von) ? 1 : -1), q = el.getBoundingClientRect();
  const h0 = el.querySelector(':scope > .nl-held'); HELD0 = 0; FOTO0 = null;
  if (h0) {   // Höhe des alten Kopfs (der neue gleitet von dort zu seiner Höhe) und Lage des alten Fotos (das neue blendet darüber)
    const hr = h0.getBoundingClientRect(), b = h0.querySelector('.nl-held__b'); HELD0 = hr.height;
    const rr = h0.querySelector('.nl-tabs'); REIHE0 = rr ? rr.getBoundingClientRect().top - hr.top : null;   // Lage der Reiter im alten Kopf: die neuen gleiten von dort
    if (b && !tief) { const br = b.getBoundingClientRect(), cs = getComputedStyle(b); FOTO0 = { src: b.currentSrc || b.src, l: br.left - hr.left, t: br.top - hr.top, w: br.width, h: br.height, pos: cs.objectPosition, rad: cs.borderRadius }; }
  }
  if (GEIST) GEIST.remove();
  /* Safari fror ein (Robert 06.12.2026): der Geist ist nur so gross wie das Fenster und enthält nur die Teile, die im Bild stehen */
  const H = innerHeight, sicht = [...el.children].filter(c => { const r = c.getBoundingClientRect(); return r.height > 0 && r.bottom > 0 && r.top < H; });
  if (!sicht.length) return 0;
  const g = document.createElement('div'), inn = document.createElement('div');
  g.className = 'wx-geist-rahmen'; g.setAttribute('aria-hidden', 'true'); g.inert = true;
  g.style.cssText = `position:fixed;left:${q.left}px;top:0;width:${q.width}px;height:${H}px;margin:0;overflow:hidden;contain:strict;z-index:3;pointer-events:none`;
  inn.className = 'wx-geist'; inn.style.cssText = `position:absolute;left:0;top:${sicht[0].getBoundingClientRect().top}px;width:100%`;
  /* Prüfung 07.12.2026 reception-F55: bei Teilen, die unten aus dem Bild ragen, kommen nur die Einträge in den Geist, die man sieht (früher die ganze Liste) */
  const EINTRAG = '.re-liste > *, .nl-envs > *, .sb-g > *, .re-nliste > *, .so-chat > li, ol > li';
  const draussen = sicht.map(c => c.getBoundingClientRect().bottom > H ? [...c.querySelectorAll(EINTRAG)].map(x => x.getBoundingClientRect().top > H) : null);
  sicht.forEach((c, ci) => {
    const k = c.cloneNode(true); k.removeAttribute('id'); k.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'));
    if (draussen[ci]) { const kl = [...k.querySelectorAll(EINTRAG)]; if (kl.length === draussen[ci].length) kl.forEach((x, j) => { if (draussen[ci][j]) x.remove(); }); }
    if (!tief && k.classList.contains('nl-held')) { k.classList.add('wx-nur-schrift'); k.querySelectorAll('.nl-held__b, .nl-held__alt').forEach(x => x.remove()); }   // Rahmen und Foto bleiben stehen (der neue Kopf liegt darunter)
    inn.appendChild(k);
  });
  g.appendChild(inn); el.after(g);
  /* liegt ein Vorfahr mit eigener Ebene dazwischen, misst «fixed» von dort aus: nachmessen und angleichen */
  const r = g.getBoundingClientRect(); if (Math.abs(r.left - q.left) > 0.5 || Math.abs(r.top) > 0.5) { g.style.left = (2 * q.left - r.left) + 'px'; g.style.top = (-r.top) + 'px'; }
  const an = [], T = { duration: RAUS, easing: AUS, fill: 'forwards' };
  [...inn.children].forEach(c => {
    if (c.classList.contains('nl-held')) {
      an.push(c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: RAUS, easing: 'ease', fill: 'forwards' }));
      const t = c.querySelector('.nl-held__i'); if (t) an.push(t.animate([{ transform: 'none' }, { transform: `translateY(${-dir * 20}px)` }], T));
    } else an.push(c.animate([{ transform: 'none', opacity: 1 }, { transform: `translateY(${-dir * 24}px)`, opacity: 0 }], T));
  });
  /* Unterpunkt der Seitenleiste aus der Tiefe: der echte alte Inhalt ist sofort weg, zu sehen ist nur der Geist; nach 160 ms springt die Seite nach oben (gehe) */
  if (tief) el.style.opacity = '0';
  GEIST = g;
  const weg = () => { if (GEIST === g) GEIST = null; g.remove(); };
  Promise.all(an.map(x => x.finished)).then(weg, weg); setTimeout(weg, 3000);   // weg, sobald er ausgeglitten ist
  /* die Blätter, die schweben, kommen aus derselben Richtung und beginnen, wenn der alte Inhalt weg ist (schweben.js liest window.__swW) */
  window.__swW = { dir, vor: tief ? 0 : RAUS, t0: performance.now(), bis: performance.now() + 1400 };
  return dir;
}
/* Höhe springt nicht (Robert 05.12.2026): der Kopf gleitet in 640 ms von der Höhe des alten Kopfs zu seiner eigenen, die Reiter unten im Kopf gleiten mit,
   alles darunter folgt. Ohne Layout in jedem Bild (FLUESSIG.md): wächst der Kopf, hat er sofort seine Endhöhe und ein Ausschnitt (clip-path) öffnet nach unten;
   wird er kleiner, hält er die alte Höhe und der Ausschnitt schliesst nach oben. Inhalt im Kopf (translate) und alles darunter (transform) fahren mit der Kante.
   Am Ende gilt die neue Höhe, im selben Bild fallen Ausschnitt und Verschiebung weg: nichts springt. */
function gleiten(el, h, D) {
  const T = { duration: 640, easing: 'cubic-bezier(.37,0,.63,1)', fill: 'forwards' };
  const R = getComputedStyle(h).borderBottomLeftRadius || '0px', H = innerHeight, A = Math.abs(D);
  /* jedes Teil im Kopf behält während des Gleitens genau seine Lage und Höhe im neuen Kopf (vorher wuchs der Kopf um seinen Innenabstand und fiel am Ende
     um 120 px zurück: alles darunter sprang, Robert 06.12.2026) */
  const fest = [...h.children].filter(x => getComputedStyle(x).position !== 'absolute' && !x.classList.contains('nl-held__alt')).map(x => [x, x.offsetTop, x.offsetHeight]);
  h.classList.add('nl-gleitet'); h.style.setProperty('--nl-h1', (HELD0 - D) + 'px');
  /* reception-F07: wird der Kopf kleiner, hält er die alte Höhe, nimmt aber mit einem gleich grossen negativen Rand unten schon die neue Höhe im Fluss ein.
     Alles darunter steht so vom ersten Bild an an seinem Endplatz und gleitet per transform von der alten Kante dorthin; am Ende ändert sich keine Lage (kein Layout-Sprung). */
  if (D > 0) { h.style.height = HELD0 + 'px'; h.style.setProperty('margin-bottom', (-D) + 'px', 'important'); }
  fest.forEach(([x, , hh]) => { x.style.height = hh + 'px'; });
  /* Prüfung 07.12.2026 reception-F54: erst alle neuen Lagen lesen, dann schreiben (früher je Teil lesen und schreiben, ein Layout je Teil) */
  fest.map(([x, t]) => [x, t - x.offsetTop]).forEach(([x, v]) => { if (Math.abs(v) > 0.5) x.style.top = v + 'px'; });
  /* die Schrift steht im alten wie im neuen Kopf oben und bleibt stehen; nur die Reiter gleiten von ihrer alten Lage zur neuen (vorher wurde der ganze Inhalt
     an die Unterkante gelegt und mitgeschoben und fiel am Ende 30 px zurück an seinen Platz: Flackern, Robert 06.12.2026) */
  const reihe = h.querySelector('.nl-tabs'), hr = h.getBoundingClientRect();
  const rd = reihe && REIHE0 != null ? REIHE0 - (reihe.getBoundingClientRect().top - hr.top) : 0;
  const unten = [...el.children].filter(c => c !== h).filter(c => { const r = c.getBoundingClientRect(); return r.height > 0 && r.top < H + A && r.bottom > -A; });
  const kante = D < 0 ? [`inset(0px 0px ${A}px 0px round ${R})`, `inset(0px 0px 0px 0px round ${R})`] : [`inset(0px 0px 0px 0px round ${R})`, `inset(0px 0px ${A}px 0px round ${R})`];
  const weg = D < 0 ? [D, 0] : [D, 0];   // in beiden Fällen von der alten Kante (D) zum Endplatz (0)
  const an = [h.animate([{ clipPath: kante[0] }, { clipPath: kante[1] }], T)];
  if (reihe && Math.abs(rd) > 0.5) an.push(reihe.animate([{ translate: `0 ${rd}px` }, { translate: '0 0' }], T));
  unten.forEach(x => an.push(x.animate([{ transform: `translateY(${weg[0]}px)` }, { transform: `translateY(${weg[1]}px)` }], T)));
  /* Unterkante der Karte während des Gleitens (Robert 07.12.2026: «guck mal wie die kachel oben da geht»): der Ausschnitt schnitt den unteren Rand weg, die Karte
     hatte keinen Abschluss und bekam ihn erst am Ende. Jetzt fährt ein Rand in derselben Form (Rundung, Randfarbe, Goldlinie) genau auf der Kante des Ausschnitts mit. */
  const cs = getComputedStyle(h), rand = document.createElement('i'), gold = (cs.boxShadow.match(/rgba?\([^)]*\)[^,]*inset/) || [''])[0];
  rand.className = 'nl-kante'; rand.setAttribute('aria-hidden', 'true');
  rand.style.cssText = `position:absolute;display:block;left:-${cs.borderLeftWidth};right:-${cs.borderRightWidth};bottom:-${cs.borderBottomWidth};height:calc(${R} + ${cs.borderBottomWidth});border-left:${cs.borderLeft};border-right:${cs.borderRight};border-bottom:${cs.borderBottom};border-top:0;border-radius:0 0 ${cs.borderBottomRightRadius} ${R};box-shadow:${gold || 'none'};z-index:6;pointer-events:none;box-sizing:border-box`;
  h.appendChild(rand);
  an.push(rand.animate([{ transform: `translateY(${D < 0 ? -A : 0}px)` }, { transform: `translateY(${D < 0 ? 0 : -A}px)` }], T));
  let aus = false; const t0 = performance.now();
  /* alles zurück, auch wenn der Kopf inzwischen ersetzt wurde: vorher blieb dann die Verschiebung an den Teilen darunter hängen, die Zahlenleiste lag im Kopf
     (Robert 07.12.2026, Safari). Dazu eine Zeitgrenze, falls das Ende des Ausschnitts nie gemeldet wird. */
  const fertig = () => { if (aus) return; aus = true; an.forEach(a => a.cancel()); rand.remove(); if (!h.isConnected) return; h.classList.remove('nl-gleitet'); h.style.height = ''; h.style.removeProperty('margin-bottom'); fest.forEach(([x]) => { x.style.height = ''; x.style.top = ''; }); h.style.removeProperty('--nl-h1'); };   // reception-F54: kein künstliches resize mehr; die Deckflächen misst der ResizeObserver an #ansicht nach
  an[0].finished.then(fertig, fertig); setTimeout(fertig, T.duration + 400);
  /* Teile, die erst nach dem Kopf eingesetzt werden (zeichneStufen), fahren ab der jetzigen Lage der Kante mit; ist das Gleiten schon um, stehen sie gleich richtig */
  return c => { if (aus || performance.now() - t0 >= T.duration) return; an.push(c.animate([{ transform: `translateY(${weg[0]}px)` }, { transform: `translateY(${weg[1]}px)` }], { ...T, delay: -(performance.now() - t0) })); };
}
/* Ankunft der neuen Ansicht, in Stufen (FLUESSIG.md, 60 Bilder pro Sekunde): das erste Zeichnen einer ganzen Ansicht mit allen Fotos dauerte in Safari ein
   langes Bild (25–50 ms). Darum kommt zuerst nur der Kopf, danach je Bild ein Teil darunter, solange die Teile im Bild liegen; der Rest (unter dem Rand) auf einmal.
   Alles ist eingesetzt, bevor der Auftritt beginnt (160 ms nach dem Klick); Auftritt, Dauer und Reihenfolge bleiben dieselben. */
function ankunftKopf(dir, tief, t0, bNeu) {
  const el = $('#ansicht'); el.style.opacity = '';
  const h = el.querySelector(':scope > .nl-held'); let D = 0, mit = null;
  if (!dir || !h) { HELD0 = 0; FOTO0 = null; REIHE0 = null; return { D, mit, foto: false }; }
  const vor = Math.max(0, (tief ? 0 : RAUS) - (performance.now() - t0));
  if (HELD0 && !tief) { const h1 = h.getBoundingClientRect().height; if (Math.abs(h1 - HELD0) > 1) D = HELD0 - h1; }
  const b = bNeu || h.querySelector('.nl-held__b'); let foto = false;
  /* die grosse Überschrift (und der Zoom des Fotos) beginnt zusammen mit dem übrigen Text des Kopfs, gemessen vom Klick, nicht 0,16 s nach dem Einsetzen
     (Robert 06.12.2026: «brauchen die großen Überschriften immer einen Moment zu lange»); Weg, Dauer und Maske bleiben */
  h.style.setProperty('--held-vor', (tief ? 0 : Math.round(vor)) + 'ms');
  if (tief) { h.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 360, easing: 'ease', fill: 'backwards' }); }
  else if (b && FOTO0 && FOTO0.src && FOTO0.src !== new URL(b.getAttribute('src'), location.href).href) {
    /* das neue Foto blendet direkt über das alte (nie über Schwarz): das alte liegt darunter an seiner bisherigen Stelle, bis das neue deckt */
    const a = document.createElement('img'); a.className = 'nl-held__alt'; a.alt = ''; a.setAttribute('aria-hidden', 'true'); a.decoding = 'sync'; a.src = FOTO0.src;
    a.style.cssText = `position:absolute;left:${FOTO0.l}px;top:${FOTO0.t}px;width:${FOTO0.w}px;height:${FOTO0.h}px;max-width:none;object-fit:cover;object-position:${FOTO0.pos};border-radius:${FOTO0.rad};z-index:0;pointer-events:none`;
    if (b.parentNode === h) b.before(a); else h.prepend(a);
    foto = true; if (!bNeu) b.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease', fill: 'backwards' });
    const w = a.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: 640, easing: 'linear', fill: 'forwards' });
    const fort = () => a.remove(); w.finished.then(fort, fort); setTimeout(fort, 2000);
  }
  if (D) mit = gleiten(el, h, D);
  HELD0 = 0; FOTO0 = null; REIHE0 = null;
  /* der neue Kopf: Schrift kommt, wenn die alte weg ist (160 ms). Titel und Foto haben ihren eigenen Auftritt (CSS «nl-auftritt»), die Reiter stehen */
  $$(':scope > .nl-held__i > :not(.nl-tabs):not(h1)', h).forEach((t, k) => t.animate([{ transform: `translateY(${dir * 24}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 700, easing: EIN, delay: vor + k * 50, fill: 'backwards' }));
  $$(':scope > :not(.nl-held__b):not(.nl-held__i):not(.nl-held__alt):not(.nl-kante)', h).forEach(x => x.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 360, easing: 'ease', delay: vor, fill: 'backwards' }));
  return { D, mit, foto };
}
/* ein Teil unter dem Kopf: erscheint, wenn der alte Inhalt ausgeblendet ist (nie liegt Neues unter Altem), in derselben Staffel wie bisher. Teile, die selbst
   schweben (studio/schweben.js), blenden hier nur ein, damit sich nichts doppelt bewegt; die anderen steigen per translate (transform bleibt dem Gleiten) */
function ankunftTeil(c, i, dir, tief, t0, K) {
  const r = c.getBoundingClientRect(), A = Math.abs(K.D);
  if (!(r.bottom > 0 && r.top < innerHeight + A)) return false;
  if (K.mit) K.mit(c);
  const sw = window.__swSel || '', seit = performance.now() - t0, vor = tief ? 0 : RAUS;
  /* ein Teil, das selbst schwebt, hat nur seinen eigenen Auftritt (schweben.js): ein Einblenden hier zeigte es zu früh, danach fiel es auf seinen Wartestand
     (unsichtbar) zurück und kam ein zweites Mal (Flackern, Robert 06.12.2026) */
  if ((sw && c.matches(sw)) || c.matches('.re-auf')) return true;
  if ((sw && c.querySelector(sw)) || c.querySelector('.re-auf')) c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease', delay: Math.max(0, vor + Math.min(i, 5) * 40 - seit), fill: 'backwards' });
  else c.animate([{ translate: `0 ${dir * 24}px`, opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 700, easing: EIN, delay: Math.max(0, vor + Math.min(i, 5) * 50 - seit), fill: 'backwards' });
  return true;
}
function ankunft(dir, tief) {   // ganze Ansicht auf einmal (nach Neuzeichnen ohne Stufen)
  const el = $('#ansicht'); if (!el) return;
  const t0 = tief ? performance.now() : ((window.__swW || {}).t0 || performance.now()), K = ankunftKopf(dir, tief, t0);
  if (!dir) return;
  [...el.children].forEach((c, i) => { if (!c.classList.contains('nl-held')) ankunftTeil(c, i, dir, tief, t0, K); });
}
/* Gewählter Bereich in der Seitenleiste und Titel im Kopf am Handy: nur nachführen, nichts neu zeichnen (die Zahlen ändern sich beim Umschalten nicht);
   das Gold fliesst zum neuen Eintrag (goldtropfen.js) */
function randAn() {
  $$('#rand ul.r-unter:not(.r-unter--alt) .r-ur').forEach(b => { const an = b.dataset.gehe === S.ansicht; b.classList.toggle('an', an); if (an) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
  const t = $('#kopf .nl-kopf__t i'); if (t) t.textContent = TITEL[S.ansicht] || '';
  /* Kennzeile der schwebenden Kopfleiste ab 901 px folgt der Ansicht (vorher blieb dort der Name der ersten Ansicht stehen, reception-F10) */
  const ob = $('#oben .nl-oben__t > span'); if (ob) ob.textContent = WO.name('gaeste') + ' ·\u00a0' + (TITEL[S.ansicht] || '');
  if (!$('#rand ul.r-unter .r-ur')) { rand(); return; }
  NL_LEISTE.gold($('#rand'));
}
function gehe(ziel, wahl = '', oben = false) {
  wartendesSichern();
  /* Prüfung 07.12.2026 reception-F11: nur eine Anfrage, die Julie selbst anklickt, gilt als gelesen; die von selbst gewählte erste bleibt «New» */
  S.vonHand = ziel === 'eingang' && !!wahl;
  if (ziel === 'eingang' && S.ansicht === 'eingang' && wahl && $('#detail')) {   // im Eingang nur die Anfrage wechseln, die Liste bleibt stehen
    const a = S.anfragen.find(x => x.id === wahl);
    if (a) {
      S.wahl = wahl;
      $$('.re-a.aktiv').forEach(k => k.classList.remove('aktiv'));
      const k = $(`.re-a[data-wahl="${CSS.escape(wahl)}"]`); if (k) k.classList.add('aktiv');
      ruhigTauschen($('#detail'), detail(a)); verbindeEingang();
      if (innerWidth <= 1180) $('#detail').scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
  }
  const vorher = S.ansicht;
  /* Unterpunkt der Seitenleiste, der eine andere Ansicht öffnet (Robert 06.12.2026, FLUESSIG.md Punkt 2): die neue Ansicht beginnt oben. Der Sprung geschieht
     sofort, im Moment zwischen dem Ausblenden des Alten (160 ms) und dem Einkommen des Neuen; man sieht ihn nie. Reiter und Kacheln scrollen nie (Robert 06.12.2026). */
  const tief = oben && ziel !== vorher && (window.scrollY || 0) > 0;
  /* Wechsel im selben Bereich (Filter «All questions / Without answer»): derselbe weiche Wechsel, Richtung nach der Lage des Knopfs */
  const dir = ziel !== vorher ? abflug(vorher, ziel, 0, tief) : wahl !== S.wahl ? abflug(vorher, ziel, wahl ? 1 : -1) : 0;
  S.ansicht = ziel; S.wahl = wahl;
  if ((location.hash.slice(1) || 'start') !== ziel) history.pushState({ vor: vorher }, '', '#' + ziel);
  /* jede Ansicht ein Schritt: der Zurück-Knopf führt in die vorherige Ansicht (Robert 05.12.2026). reception-F07 (390, 08.12.2026): beim weichen Wechsel
     wird das Ziel von «Back to …» nur gemerkt, der Knopf kommt mit der neuen Ansicht (zeichneStufen, vor dem Messen des Kopfs). Früher stand er sofort in der Kennzeile der alten Ansicht, am Handy
     als eigene Zeile, und schob den ausgleitenden alten Inhalt um 29 px nach unten. */
  zurueckZiel(!!dir);
  if (ziel !== vorher) S.auftritt = true;
  /* Safari fror ein (Robert 06.12.2026): erst ein Bild mit dem ausgleitenden alten Inhalt und dem fliessenden Gold, dann im nächsten Takt die neue Ansicht */
  randAn();
  const mitTief = tief && dir;
  const los = () => {
    if (ziel !== S.ansicht) return;
    return (dir ? zeichneStufen(dir, mitTief) : zeichne().then(() => ankunft(0))).then(() => zurueckZiel());
  };
  if (mitTief) setTimeout(() => { if (ziel !== S.ansicht) return; const R = document.documentElement.style, sb = R.scrollBehavior; R.scrollBehavior = 'auto'; window.scrollTo(0, 0); R.scrollBehavior = sb; if (window.Wiederkehr && Wiederkehr.sprung) Wiederkehr.sprung(dir); los(); }, RAUS);   // der Sprung gilt nicht als Scrollen nach oben (Visitors, Wiederkehr.sprung)
  else if (tief) { const R = document.documentElement.style, sb = R.scrollBehavior; R.scrollBehavior = 'auto'; window.scrollTo(0, 0); R.scrollBehavior = sb; los(); }
  else if (dir) requestAnimationFrame(() => setTimeout(los, 0)); else los();
  $('#rand').classList.remove('auf');
}
/* Fotos der anderen Ansichten in Ruhezeiten entschlüsseln (FLUESSIG.md): beim Umschalten liegt jedes Kopf-Foto schon fertig im Speicher,
   das Umschaltbild muss es nicht erst auspacken. Eins nach dem anderen, mit Pausen dazwischen. */
const VORBILD = [];
function vorEntschluesseln() {
  const k = [...new Set([sbWeg(RHS.start || FOTO_STD + '-1800'), ...Object.values(SB_FOTO).map(sbWeg), ...[RHS.wartet, RHS.ohne_antwort].filter(Boolean).map(f => `${W0}assets/bild/${f}-800.webp`), ...WEG_SCHRITTE.map(x => `${W0}assets/bild/${x[3]}-480.webp`)])];
  /* dazu die Bilder jeder Ansicht (Visitors Schritt 5): ihr HTML wird im Leerlauf gebaut, jedes Bild darin vorab entschlüsselt */
  /* Prüfung 07.12.2026 reception-F60: je Ansicht ein eigener Leerlauf-Moment (früher alle sechs Ansichten in einem Stück, die Seite reagierte so lange nicht) */
  const leer = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 2000 }) : f => setTimeout(f, 120);
  const offen = Object.keys(ANSICHTEN);
  const ansichtBauen = () => {
    const v = offen.shift(); if (!v) return;
    const { ansicht, wahl, bereich } = S;
    try {
      S.ansicht = v;
      const h = ANSICHTEN[v][1]();
      for (const [, u] of h.matchAll(/<img[^>]+src="([^"]+)"/g)) {
        if (!u.startsWith('api/') && !k.includes(u)) k.push(u);
      }
    } catch (e) { /* Daten der Ansicht noch nicht da */ }
    finally { Object.assign(S, { ansicht, wahl, bereich }); }
    leer(ansichtBauen);
  };
  let i = 0;
  const eins = () => { if (i >= k.length) { if (offen.length) setTimeout(eins, 400); return; } const b = new Image(); b.decoding = 'async'; b.src = k[i++]; VORBILD.push(b); (b.decode ? b.decode() : Promise.resolve()).catch(() => {}).then(() => setTimeout(eins, 80)); };
  leer(ansichtBauen);
  eins();
}
async function frisch(neu = false) {
  try {
    S.ue = await api('ueberblick'); wegeNeuPruefen();
    if (neu) { S.anfragen = null; S.fragen = null; S.wissen = null; }
    S.auftritt = true; rand(); leiste(); await zeichne(); zurueckZiel();
  } catch (e) { fehler(e); }
}

/* reception-N12 (Entscheidung Robert 08.12.2026: Band «Test data» an allem mit Beispielzahlen): solange der Zahlen-Schalter des Hauses auf «beispiel» steht
   (../_haus/haus.json) oder Beispiele in den Daten liegen, steht unter dem Kopf jeder Ansicht das Band, wie in Visitors */
let ZAHLEN_BSP = false;
fetch('../_haus/haus.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : {}).then(x => { if (x && x.zahlen === 'beispiel' && !ZAHLEN_BSP) { ZAHLEN_BSP = true; bandSetzen(); } }).catch(() => {});
function mitBeispielen() {
  return ZAHLEN_BSP || [S.anfragen, S.fragen, S.nachgetragen].some(l => Array.isArray(l) && l.some(x => x && x.beispiel));
}
const BAND = '<p class="re-bsp-band" role="note"><b>Test data.</b> These questions and inquiries are made up. They show how Guests looks with guests. Real questions come from the chat on the website.</p>';
function mitBand(html) {
  if (!mitBeispielen()) return html;
  const t = document.createElement('template'); t.innerHTML = html;
  const h = [...t.content.children].find(c => c.classList.contains('nl-held')); if (h) h.insertAdjacentHTML('afterend', BAND); else t.content.prepend(document.createRange().createContextualFragment(BAND));
  return t.innerHTML;
}
function bandSetzen() {   // für eine schon gezeichnete Ansicht (Schalter kommt nach dem ersten Bild)
  const el = $('#ansicht'); if (!el || el.querySelector(':scope > .re-bsp-band') || !mitBeispielen()) return;
  const h = el.querySelector(':scope > .nl-held'); if (h) h.insertAdjacentHTML('afterend', BAND); else el.insertAdjacentHTML('afterbegin', BAND);
}

/* ---------- Ansichten ---------- */
const ANSICHTEN = {
  start: [() => ladeAlles(), () => start(), () => verbindeStart()],
  eingang: [() => ladeAlles(), () => eingang(), () => verbindeEingang()],
  gefragt: [() => ladeAlles(), () => gefragt(), () => verbindeGefragt()],
  nachgetragen: [() => ladeAlles(), () => nachgetragenS(), () => verbindeNachgetragen()],
  wissen: [() => ladeWissen(), () => wissenS(), () => verbindeWissen()],
  chat: [() => ladeWissen(), () => soChat(), () => {}],
};
async function zeichne() {
  const el = $('#ansicht'), ziel = S.ansicht, A = ANSICHTEN[ziel], nr = ++STUFE;
  try {
    if (!A) return;
    await A[0]();
    if (nr !== STUFE || ziel !== S.ansicht) return;
    const halt = hoeheHalten(el); el.style.opacity = ''; el.innerHTML = mitBand(A[1]()); A[2]();
    nachZeichnen(); halt();
  } catch (e) { if (nr === STUFE && ziel === S.ansicht) ladeFehler(e); }
}
function ladeFehler(e) {
  const el = $('#ansicht');
  const grund = String(e.message || e).replace(/^[A-ZÄÖÜ-]+ · /, '');
  el.style.opacity = ''; el.style.minHeight = '';
  el.innerHTML = `<div class="nl-p nl-leer re-ladefehler"><img src="neu/et-weiss.svg" alt="" width="40" height="40"><b>This view could not be loaded.</b><p role="status">${esc(grund)}</p><button class="kn kn--gold" type="button" id="re-nochmal">Try again<i>${PF}</i></button></div>`;
  $('#re-nochmal').onclick = async e => {
    e.currentTarget.disabled = true;
    await zeichne();
    zurueckZiel();
  };
}
/* Scroll-Lage bleibt beim Neuzeichnen (Korrekturliste alle-068, reception-F14): Safari setzte die Seite auf 0, sobald die Ansicht kurz leer oder kürzer war.
   Die alte Höhe hält die Fläche, bis das Neue steht; danach gilt wieder die eigene Höhe, die Lage wird nur zurückgesetzt, wenn der Browser sie verschoben hat. */
function hoeheHalten(el) {
  const y = scrollY; el.style.minHeight = el.offsetHeight + 'px';
  return () => { if (Math.abs(scrollY - y) > 1) scrollTo({ top: y, behavior: 'instant' }); requestAnimationFrame(() => { el.style.minHeight = ''; if (Math.abs(scrollY - y) > 1 && y <= document.documentElement.scrollHeight - innerHeight) scrollTo({ top: y, behavior: 'instant' }); }); };
}
function nachZeichnen() {
  $$('#ansicht [data-gehe]').forEach(b => b.onclick = () => gehe(b.dataset.gehe, b.dataset.wahl || ''));
  /* jeder Besuch einer Ansicht spielt den Auftritt des Kopfs neu (Titel rollt aus der Maske, Foto zoomt; neuer-look.css «nl-auftritt»), beim Filtern nicht */
  if (S.auftritt) { const h = $('#ansicht > .nl-held'); if (h) h.classList.add('nl-auftritt'); S.auftritt = false; }
  $$('#ansicht .re-n').forEach((x, i) => { x.classList.add('re-auf'); x.style.setProperty('--i', Math.min(i, 12)); });
  randHaus();
}
/* Bereichswechsel in Stufen (siehe ankunftKopf): Kopf im ersten Bild, darunter je Bild ein Teil, solange er im Bild liegt, der Rest auf einmal.
   Erst wenn alles steht, werden die Knöpfe verbunden (vorher ist der neue Inhalt noch unsichtbar). */
const BILD = () => new Promise(r => requestAnimationFrame(() => r()));
let STUFE = 0;
async function zeichneStufen(dir, tief) {
  const el = $('#ansicht'), ziel = S.ansicht, A = ANSICHTEN[ziel], nr = ++STUFE;
  const aktuell = () => nr === STUFE && ziel === S.ansicht;
  try {
    if (!A) return;
    await A[0]();
    if (!aktuell()) return;
    const t = document.createElement('template'); t.innerHTML = mitBand(A[1]());
    const teile = [...t.content.children];
    let n = 0; teile.forEach(c => [...(c.matches('.re-n') ? [c] : []), ...c.querySelectorAll('.re-n')].forEach(x => { x.classList.add('re-auf'); x.style.setProperty('--i', Math.min(n++, 12)); }));
    const t0 = tief ? performance.now() : ((window.__swW || {}).t0 || performance.now());
    const kopf = teile[0] && teile[0].classList.contains('nl-held') ? teile.shift() : null;
    if (kopf && S.auftritt) { kopf.classList.add('nl-auftritt'); S.auftritt = false; }
    /* das neue Foto kommt ein Bild nach dem Kopf (es blendet ohnehin von 0 über das alte ein): so zeichnet kein Bild zwei grosse Fotos auf einmal */
    const foto = kopf && kopf.querySelector(':scope > .nl-held__b'), fotoVor = foto && foto.nextSibling; if (foto) kopf.removeChild(foto);
    const halt = hoeheHalten(el);
    el.replaceChildren(...(kopf ? [kopf] : []));
    zurueckZiel();   // «Back to …» steht in der Kennzeile, bevor die Höhe des Kopfs gemessen wird (am Handy eine eigene Zeile)
    const K = ankunftKopf(dir, tief, t0, foto);
    if (foto) {
      await BILD(); if (!aktuell()) return;
      kopf.insertBefore(foto, fotoVor && fotoVor.parentNode === kopf ? fotoVor : kopf.firstChild);
      /* Höhe des Fotos (endet über den Reitern) sofort, nicht erst ein paar Bilder später: vorher hatte es kurz die ganze Höhe des Kopfs und sprang (06.12.2026) */
      if (window.NL_DECKEN) try { NL_DECKEN(); } catch (e) { /* */ }
      /* das alte Foto darunter war höher als das neue (die Übersicht hat das Foto über die ganze Karte) und stand unter den Reitern mit gerader Kante:
         seine Unterkante gleitet jetzt in der Zeit des Kopfs auf die des neuen Fotos (Robert 07.12.2026) */
      const alt = kopf.querySelector(':scope > .nl-held__alt'), dh = alt ? alt.offsetTop + alt.offsetHeight - (foto.offsetTop + foto.offsetHeight) : 0;
      /* Robert 10.12.2026, 01:45 (Safari, Overview → Questions: «geht in den Hintergrund … bei den anderen bleibt er vorne»): der Streifen des alten Fotos unter
         dem neuen und der Zoom des neuen Fotos (1,05 → 1) liessen die Karte nach hinten sinken. Beim Reiterwechsel ist das alte Foto sofort auf die Höhe des neuen
         zugeschnitten und das neue Foto steht ohne Zoom; aus der Seitenleiste (tief) bleibt es wie bisher. */
      if (!tief) foto.style.animation = 'none';
      if (dh > 1) { const ra = alt.style.borderRadius || '0px'; if (!tief) alt.style.clipPath = `inset(0px 0px ${dh}px 0px round ${ra})`; else alt.animate([{ clipPath: `inset(0px 0px 0px 0px round ${ra})` }, { clipPath: `inset(0px 0px ${dh}px 0px round ${ra})` }], { duration: 640, easing: 'cubic-bezier(.37,0,.63,1)', fill: 'forwards' }); }
      if (K.foto) foto.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease', fill: 'backwards' });
    }
    let i = kopf ? 1 : 0;
    while (teile.length) {
      await BILD(); if (!aktuell()) return;
      const c = teile.shift(); el.appendChild(c);
      if (!ankunftTeil(c, i++, dir, tief, t0, K)) {   // unter dem Rand: der Rest auf einmal
        const rest = teile.splice(0); if (rest.length) el.append(...rest);
        /* gleitet der Kopf, fährt auch der Rest mit (nur transform): sonst springt ein Teil, das inzwischen ins Bild gerückt ist, am Ende des Gleitens um die Höhendifferenz (Flackern, 06.12.2026) */
        if (K.mit) [c, ...rest].forEach(x => K.mit(x));
        break;
      }
    }
    A[2](); nachZeichnen(); halt();
  } catch (e) { if (aktuell()) ladeFehler(e); }
}
async function ladeAlles() {
  if (!S.anfragen) { const d = await api('anfragen'); S.anfragen = d.anfragen; ENTWURF.aufraeumen(S.anfragen.map(x => x.id)); }
  if (!S.fragen) { const d = await api('fragen'); S.fragen = d.fragen; S.nachgetragen = d.nachgetragen; }
  if (!S.wissen) S.wissen = await api('wissen');
}

/* Übersicht wie «Overview» im Entwurf: Kopf mit Handy (der Chat, wie Gäste ihn sehen), Waiting for you, How a question travels, What the chat knows, drei Wege unten.
   Was im Entwurf graue Balken sind, kommt hier aus dem Posteingang und aus «What the chat knows». */
const WEG_FOTOS = RHS.weg || [];
const WEG_SCHRITTE = [['chat', 'A guest asks', 'In the chat on the website'], ['buch', 'The chat answers', 'Only with its lines, no AI'],
  ['frage', 'No answer?', '«Send to the house»'], ['nachricht', 'Your inbox', 'With contact, time and page'], ['insta', 'You reply', 'Text kopieren und über den angegebenen Kontakt antworten']].map((x, i) => [...x, WEG_FOTOS[i] || FOTO_STD]);
const BER_ICO = RHF.bereich_zeichen || {};
function nlStatus(a) { return a.status === 'neu' ? 'Neu' :   /* KINILAW: «Neu» direkt, weil teile/de-sie-kinilaw-registre.json «New» als «New» einträgt (OFFEN-KINILAW.md) */ a.status === 'erledigt' ? 'Done' : a.antwort && a.antwort.text ? 'Reply ready' : 'Read'; }
function start() {
  const u = S.ue, offen = S.anfragen.filter(a => a.status !== 'erledigt'), luecken = S.fragen.filter(f => !f.erledigt);
  const z = fakt('zeiten');
  const satz = (u.anfragen_gesamt ? `${zahlWort(u.anfragen_gesamt)} ${u.anfragen_gesamt === 1 ? 'guest' : 'guests'} left a contact.` : 'No guest has left a contact yet.') + ' ' +
    (u.ohne_antwort ? `${zahlWort(u.ohne_antwort)} ${u.ohne_antwort === 1 ? 'question waits' : 'questions wait'} for an answer.` : 'Every question has an answer.');
  const q = luecken[0];
  /* Hero: der Chat als Blasen auf dem Foto, sie kommen nacheinander, vor jeder Antwort Tipp-Punkte (Robert 05.12.2026, Wahlseite Fassung 2) */
  const msgs = [];
  if (z) msgs.push({ g: 1, t: z.was }, { g: 0, t: z.angabe });
  if (q) msgs.push({ g: 1, t: q.frage }, { g: 0, t: 'I don’t have an answer to that yet.', k: 'Send to the house' });
  /* Der Chat entsteht Blase für Blase, auch bei der Ankunft aus einem anderen Werkzeug (Robert 06.12.2026: «Warum ist das nicht mehr?»).
     Die gemeinsame Schicht kürzt bei der Ankunft jeden Auftritt im Inhalt auf 1 ms und gibt ihn nach 1,4 s frei: die Blasen standen sofort da und kamen dann ein
     zweites Mal (Flackern). data-sch-lauf nimmt sie von dieser Kürzung aus (Ausnahme der Schicht für Bewegungen im eigenen Takt): Aufbau wie beim frischen Aufruf. */
  const handy = `<div class="nl-ghchat"><div class="nl-ghbl">${msgs.map((m, i) => (m.g ? '' : `<div class="nl-ghtippt" data-sch-lauf style="--i:${i}"><i data-sch-lauf></i><i data-sch-lauf></i><i data-sch-lauf></i></div>`) +
      `<div class="nl-ghb ${m.g ? 'nl-ghb--g' : 'nl-ghb--h'}" data-sch-lauf style="--i:${i}"${m.g ? ' dir="auto"' : ''}><p>${esc(m.t)}</p>${m.k ? `<span>${esc(m.k)}</span>` : ''}</div>`).join('')}</div>
    <a class="nl-ghlabel" href="chat/probe.html" target="_blank" rel="noopener">${ni('auge', 'nl-mi')}The chat as a guest sees it</a></div>`;
  const held = `<section class="nl-p nl-held nl-held--start wo-sb"><img class="nl-held__b" src="${sbWeg(RHS.start || FOTO_STD + '-1800')}" alt="" decoding="sync">
    <div class="nl-held__i"><div class="nl-mono">${ni('chat', 'nl-mi')}<span>${esc(WO.name('gaeste'))}</span>${RH.name ? '<span data-sprache-nicht> · ' + esc(RH.name) + '</span>' : ''}</div><h1 class="nl-h"><span class="nl-h__i">Guests</span></h1>
      <p class="nl-held__s">${esc(satz)}</p>
      <div class="nl-wkst">${nk('Reply now', 'nachricht', 'gold', 'data-gehe="eingang"')}${nk('Try the chat', 'chat', '', 'id="k-probe"')}${nk('Publish', 'senden', '', 'id="s-pub"')}</div>
      </div>${handy}<div class="nl-tabr">${reiter()}</div></section>`;
  const zeile = (wahl, ziel, kopf, text, chip, ico) => `<button class="nl-wz2" type="button" data-gehe="${ziel}"${wahl ? ` data-wahl="${esc(wahl)}"` : ''}><span class="nl-av">${ni(ico)}</span><span class="nl-lzt"><b dir="auto">${kopf}</b><small dir="auto">${text}</small></span><span class="nl-neu">${chip}</span></button>`;
  const ra = offen.slice(0, 3), rq = luecken.slice(0, 3);
  const karte = (foto, ico, gross, klein, rows, leer, knopf, ziel, wahl) => `<div class="nl-p nl-gwk"><div class="nl-gwf"><img src="${W0}assets/bild/${foto}-800.webp" alt="" width="800" height="1067" fetchpriority="low" decoding="async"><span class="nl-aufsym">${ni(ico)}</span></div>
    <div class="nl-gwi"><h3>${gross}</h3><p>${klein}</p>${rows || `<p class="nl-leise">${leer}</p>`}<button class="nl-knopf nl-knopf--gold" type="button" data-gehe="${ziel}"${wahl ? ` data-wahl="${wahl}"` : ''}>${knopf}${npf()}</button></div></div>`;
  const warten = `<div class="nl-gw${ra.length !== rq.length ? ' nl-gw--untereinander' : ''}">` +
    karte(RHS.wartet || FOTO_STD, 'nachricht', offen.length ? `${zahlWort(offen.length)} ${offen.length === 1 ? 'guest waits' : 'guests wait'} for a reply` : 'No guest waits for a reply',
      'They left a contact on the website. Write the reply, copy it, send it yourself.',
      ra.map(a => zeile(a.id, 'eingang', `<bdi>${esc(a.name || 'Without name')}</bdi>`, esc(a.frage), nlStatus(a), 'person')).join(''),
      'When a guest leaves a phone number, email or Instagram with a question, it is here.', 'Open inbox', 'eingang', '') +
    karte(RHS.ohne_antwort || FOTO_STD, 'frage', luecken.length ? `${zahlWort(luecken.length)} ${luecken.length === 1 ? 'question' : 'questions'} without answer` : 'Every question has an answer',
      'Answer once. After «Publish» the chat gives it to every guest who asks.',
      rq.map(f => zeile('luecke', 'gefragt', esc(f.frage), esc(f.gruppe || 'Other questions') + (f.beispiel ? ' · example' : ''), 'No answer', 'frage')).join(''),
      'When the chat has no answer and a guest sends the question, it is here.', 'Answer', 'gefragt', 'luecke') + '</div>';
  const weg = `<div class="nl-p nl-gweg"><div class="nl-wline" aria-hidden="true"></div>${WEG_SCHRITTE.map(([c, t, x, f], i) => `<div class="nl-ws"><div class="nl-wsf" style="background-image:url(${W0}assets/bild/${f}-480.webp)"><span class="nl-wsn">${i + 1}</span></div><span class="nl-wsi">${ni(c)}</span><b>${esc(t)}</b><i>${esc(x)}</i></div>`).join('')}</div>`;
  const W = S.wissen, alle = wissenZeilen();
  const ber = (W.bereiche || []).slice(0, 8);
  const wert = b => { if (b === 'Öffnungszeiten' && z) return z.angabe; const ad = fakt('adresse'); if (b === 'Standorte' && ad) return ad.angabe;   /* KINILAW: Bereichsnamen auf Deutsch (steckbrief_bau.py) */ const n = alle.filter(p => p.bereich === b && !p.aus).length; return mal(n, 'One line', 'lines'); };
  const wissen = `<div class="nl-gwis nl-gwis--${ber.length % 4 === 0 ? 4 : ber.length % 3 === 0 ? 3 : 2}">${ber.map(b => `<button class="nl-p nl-wk2" type="button" data-bereich="${esc(b)}"><span class="nl-wk2b" style="background-image:url(${W0}assets/bild/${berBild(b)}-480.webp)"></span><span class="nl-ski">${ni(BER_ICO[b] || 'buch')}</span>
      <span class="nl-wk2t"><b>${esc(b)}</b><i>${esc(kurz(wert(b)))}</i></span></button>`).join('')}</div>`;
  /* drei Wege unten: je Karte ein Foto des Hauses mit Zeichen, darunter Titel, Satz und Weg (Robert 05.12.2026: «optisch … aufwerten») */
  const wve = (foto, ico, mono, titel, text, knopf) => `<div class="nl-p nl-wve"><div class="nl-wvef"><img src="${W0}assets/bild/${foto}-800.webp" alt="" width="800" height="1067" fetchpriority="low" decoding="async"><span class="nl-aufsym">${ni(ico)}</span></div>
      <div class="nl-wvei"><div class="nl-mono">${mono}</div><h4>${titel}</h4><p>${text}</p>${knopf}</div></div>`;
  const unten = `<div class="nl-gunten">
      ${wve(RHS.antworten || FOTO_STD, 'check', 'Your answers', 'Answers as cards', '«Change» or «Remove» on a card. «Add an answer» gives the chat an answer before anyone asks.', `<button class="nl-link" type="button" data-gehe="nachgetragen">Your answers ${npf()}</button>`)}
      ${wve(RHS.fassungen || FOTO_STD, 'verlauf', 'Earlier versions', 'Original state', 'The answers from the website. «Put in the draft» changes nothing until you publish.', `<button class="nl-link" type="button" id="s-verlauf">Earlier versions ${npf()}</button>`)}
      ${wve(RHS.veroeffentlichen || FOTO_STD, 'senden', 'Publish', '«It is online.»', '«Publish now» writes the answers file of the chat again. The website pages stay as they are.', `<button class="nl-link" type="button" id="s-vgl">Before, after ${npf()}</button>`)}</div>`;
  const st = (i, t, s) => `<div class="nl-stitel"><span class="nl-snr">${ni(i)}</span><div><h2>${t}</h2><span class="nl-mono">${s}</span></div></div>`;
  return held + st('nachricht', 'Waiting for you', 'Guests first') + warten + st('schritte', 'How a question travels', 'From the guest to you and back') + weg +
    st('buch', 'What the chat knows', 'It answers only with these lines') + wissen + unten;
}
function verbindeStart() {
  const p = $('#k-probe'); if (p) p.onclick = probe;
  const pub = $('#s-pub'); if (pub) pub.onclick = veroeffentlichenFenster;
  const v = $('#s-verlauf'); if (v) v.onclick = fassungen;
  const g = $('#s-vgl'); if (g) g.onclick = vorherNachher;
  $$('#ansicht .nl-wk2[data-bereich]').forEach(b => b.onclick = () => { S.bereich = b.dataset.bereich; S.such = ''; gehe('wissen'); });
}
/* Themen mit Foto des Hauses (Bilder in jeder Liste, Fehlerbuch 10a); dieselben Themen wie reception.py THEMEN */
const THEMABILDER = RHF.thema || {};
const THEMABILD = Object.fromEntries(Object.entries(THEMABILDER).map(([k, l]) => [k, l[0]]));

const themaBilder = (liste, thema) => { const k = {}; return bilderVerteilen(liste.map(x => { const t = thema(x), l = THEMABILDER[t] || THEMABILDER['Other questions'], i = k[t] = (k[t] || 0) + 1; return l.slice(i - 1).concat(l.slice(0, i - 1)); })); };
const IMG = (n, kl) => `<span class="${kl}" aria-hidden="true"><img src="${W0}assets/bild/${n}-480.webp" alt="" width="480" height="640" fetchpriority="low" decoding="async"></span>`;
const THEMA_RE = (RH.themen || []).map(([n, m]) => { try { return [n, new RegExp(m, 'i')]; } catch (e) { return [n, /$^/]; } });   // dieselben Muster wie reception.py (haus.json)
const themaVon = t => (THEMA_RE.find(([, re]) => re.test(t || '')) || ['Other questions'])[0];
/* Angaben im Wissen: je Zeile ein passendes Foto, sonst das Foto des Bereichs */
const ZEILENBILD = RHS.zeilen || {};   // Foto je Zeile des Grundwissens (haus.json fotos.stellen.zeilen, reception-F72)
const BER_BILD = RHF.bereich || {};
/* Foto je Bereich; ein neuer, eigener Bereich (z. B. Parking) bekommt fest eines der übrigen Fotos des Hauses, nie ein Zeichen (Robert 05.12.2026: «nirgendwo so Platzhalterbilder») */
const BER_FREI = RHF.bereich_frei && RHF.bereich_frei.length ? RHF.bereich_frei : BILDPOOL;
const berBild = b => BER_BILD[b] || BER_FREI[[...String(b || '')].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % BER_FREI.length];
const zeilenBild = p => (p.typ === 'fakt' && ZEILENBILD[p.z.fid]) || berBild(p.bereich);
/* Antworten lesbar setzen: Zeilen mit «- » werden eine Liste, der Rest Absätze (wie der Chat auf der Website, chat/chat.js) */
function antwortHTML(t) {
  const z = String(t || '').split('\n'); let h = '', liste = [];
  const fertig = () => { if (liste.length) { h += '<ul>' + liste.map(x => { const m = x.match(/^([^:]{2,60}):\s*(.+)$/); return '<li>' + (m ? `<b>${esc(m[1])}</b> ${esc(m[2])}` : esc(x)) + '</li>'; }).join('') + '</ul>'; liste = []; } };
  z.forEach(x => { const m = x.match(/^\s*[-•]\s+(.*)$/); if (m) liste.push(m[1]); else { fertig(); if (x.trim()) h += `<p>${esc(x)}</p>`; } }); fertig(); return h;
}
const kurz = t => String(t || '').replace(/\n-\s*/g, ' · ').replace(/\s+/g, ' ');
/* ---------- Inbox ---------- */
/* Prüfung 07.12.2026 reception-F62: in langen Listen (Inbox, Questions) laden die Bilder ab dem neunten Eintrag erst, wenn sie in die Nähe des Bildes kommen;
   die ersten acht stehen wie bisher sofort da. Kleinere Fassungen als 480 px gibt es auf der Website nicht (website/assets/bild). */
const SPAETER = 8;
function glieder(l) { return l.filter(Boolean).map(x => `<span class="re-gl">${x}</span>`).join(''); }
function karteAnfrage(a, i = 0, fb = '') {   // Karte im Posteingang wie «env» im Entwurf: Bild zum Thema, Name, Frage, Stand
  const st = nlStatus(a);
  fb = a.__bild = fb || a.__bild || THEMABILD[themaVon(a.frage)] || FOTO_STD;   // Miniaturbild statt Personenzeichen (Robert 06.12.2026: «mit kleinen Miniaturbildern … ein bisschen schöner»)
  return `<button class="nl-p nl-env re-a${a.status === 'neu' ? ' neu' : ''}${a.status === 'erledigt' ? ' erledigt' : ''}${S.wahl === a.id && S.ansicht === 'eingang' ? ' aktiv' : ''}" style="--i:${i}" type="button" data-gehe="eingang" data-wahl="${esc(a.id)}">
    <span class="re-a__bild nl-env__bild" aria-hidden="true"><img src="${W0}assets/bild/${fb}-480.webp" alt="" width="480" height="640" decoding="async"${i >= SPAETER ? ' loading="lazy"' : ''}></span>
    <span class="nl-lzt"><span class="nl-env__k">${glieder([esc(tagVon(a.zeit)), esc(uhr(a.zeit)), esc(themaVon(a.frage)), a.beispiel ? 'Example' : ''])}</span><b><bdi${a.name ? ' data-sprache-nicht' : ''}>${esc(a.name || 'Without name')}</bdi></b><small dir="auto" data-sprache-nicht>${esc(a.frage)}</small></span>
    <span class="nl-neu">${st}</span></button>`;
}
function tagVon(iso) {   // Today, Yesterday, weekday, else Earlier
  const d = new Date(iso);
  if (isNaN(d)) return '';
  const tag = new Intl.DateTimeFormat('sv-SE', { timeZone: ZEITZONE, year: 'numeric', month: '2-digit', day: '2-digit' });
  const t = (Date.parse(tag.format(new Date())) - Date.parse(tag.format(d))) / 864e5;
  return t <= 0 ? 'Today' : t === 1 ? 'Yesterday' : t < 7 ? d.toLocaleDateString('de-DE', { timeZone: ZEITZONE, weekday: 'long' }) : 'Earlier';
}
function eingang() {
  const alle = S.anfragen, f = S.filter;
  const l = f === 'neu' ? alle.filter(a => a.status === 'neu') : f === 'offen' ? alle.filter(a => a.status !== 'erledigt') : f === 'erledigt' ? alle.filter(a => a.status === 'erledigt') : alle;
  const a = l.find(x => x.id === S.wahl) || l.find(x => ENTWURF.antwortHolen(x.id) != null) || l.find(x => x.status === 'neu') || l[0];
  S.wahl = a?.id || '';
  const zahl = k => k === 'neu' ? alle.filter(a => a.status === 'neu').length : k === 'offen' ? alle.filter(a => a.status !== 'erledigt').length : k === 'erledigt' ? alle.filter(a => a.status === 'erledigt').length : alle.length;
  return kopf('Inbox', '', 'Guests who sent a question from the website and left a contact. Clicking one marks it as read. Nothing is sent from here.') +
    (alle.length ? `<div class="re-eingang">
        <div class="nl-filter re-filter" role="group" aria-label="Filter">${[['alle', 'All'], ['neu', 'Neu'], ['offen', 'Offen'], ['erledigt', 'Done']].map(([k, t]) => `<button class="nl-tab${f === k ? ' nl-an' : ''}" type="button" data-filter="${k}" aria-pressed="${f === k}">${t}<i>${zahl(k)}</i></button>`).join('')}</div>
        <div class="nl-envs re-liste">${((fbs) => l.map((x, n) => karteAnfrage(x, n, fbs[n])).join(''))(themaBilder(l, x => themaVon(x.frage))) || `<div class="nl-p nl-leer"><img src="neu/et-weiss.svg" alt="" width="40" height="40"><b>Nothing here.</b><p>No inquiry has this state.</p></div>`}</div>
        <div class="re-detail" id="detail">${a && l.includes(a) ? detail(a) : ''}</div></div>`
      : `<div class="nl-p nl-leer re-leer"><img src="neu/et-weiss.svg" alt="" width="40" height="40"><b>The inbox is empty.</b><p>When a guest sends a question from the chat with a phone number, email or Instagram, it is here.</p></div>`);
}
function kontaktText(k) { return `<span class="re-mail">${esc(String(k || '').trim())}</span>`; }   // kein mailto, kein tel: (öffnet sonst ein Programm), zum Kopieren
function hausFuss() {   // Fuss der Antwort: Adresse und Telefon aus dem belegten Grundwissen
  const W = S.wissen || {}, z = fid => { for (const b of W.steckbrief || []) for (const g of b.gruppen) for (const x of g.zeilen) if (x.fid === fid) return x; return null; };
  const ad = z('adresse'), tel = (W.kontakt || {}).telefon;
  return [RH.name || WO_HAUS.name, ad ? ad.angabe : '', tel || ''].filter(Boolean);
}
/* Weg der Seite, von der eine Frage kommt: bricht nach jedem «/» um, ein langer Teil auch mitten im Wort (PRUEFUNG.md neunte Runde, Punkt 37 an «Page») */
function weg(s) { return `<span class="re-weg">${esc(s).replace(/\//g, '/<wbr>')}</span>`; }
function nachgetragenZu(a) { return (S.nachgetragen || []).find(x => x.quelle === a.frage_id); }
/* Geöffnete Anfrage wie «gsp» im Entwurf: links die Frage als Blase mit Kontakt, Zeit und Seite, rechts das Blatt für die Antwort */
function detail(a) {
  const ant = a.antwort || { text: '', fassung: 0 }, mitKontakt = !!a.kontakt, nt = nachgetragenZu(a);
  const chip = (ico, k, v) => `<span class="nl-mchip">${ni(ico)}<i>${k}</i><span dir="auto">${v}</span></span>`;
  return `<section class="nl-p nl-gsp re-auf" style="--i:0">
    <div class="nl-gspk"><div><div class="nl-mono">${ni('nachricht', 'nl-mi')}<span class="nl-glr">${glieder(['Inquiry', esc(themaVon(a.frage)), a.status === 'erledigt' ? 'done' : a.status === 'neu' ? 'new, not opened yet' : 'opened, marked as read', a.beispiel ? 'example' : ''])}</span></div><h2><bdi>${esc(a.name || 'Without name')}</bdi></h2></div>
      <span class="nl-wr2">${nk(a.status === 'erledigt' ? 'Open again' : 'Done', a.status === 'erledigt' ? 'zurueck' : 'check', a.status === 'erledigt' ? '' : 'gold', `data-akt="${a.status === 'erledigt' ? 'offen' : 'erledigt'}"`)}${nk('Delete for good', 'eimer', '', 'data-akt="weg" aria-label="Delete inquiry"')}</span></div>
    <div class="nl-gspg">
      <div class="nl-links">
        <div class="nl-gbub"><span class="nl-av nl-av--gr">${ni('person')}</span><blockquote class="nl-gbt" dir="auto" data-sprache-nicht><span>${esc(a.frage)}</span></blockquote></div>
        <div class="nl-mchips">${chip('person', 'Contact', a.kontakt ? kontaktText(a.kontakt) + (a.beispiel ? ' <small>(example)</small>' : '') : 'none')}${chip('uhr', 'Sent', esc(zeit(a.zeit)))}${chip('web', 'From page', a.seite ? weg(a.seite) : 'not known')}</div>
        <div class="nl-alle re-notiz${nt ? ' re-notiz--da' : ''}"><div class="nl-mono">${ni('chat', 'nl-mi')}For every guest${nt && S.ue.entwurf ? ' · in the draft until «Publish»' : ''}</div>
          ${nt ? `<b dir="auto">${esc(nt.frage)}</b><p dir="auto">${esc(kurz(nt.antwort))}</p><button class="nl-link" type="button" data-akt="nt-aendern">Change the answer ${npf()}</button>`
            : `<b>The chat could not answer this.</b><p>Write the answer once. After «Publish», the chat gives it to every guest who asks.</p><button class="nl-knopf nl-knopf--gold" type="button" data-akt="nachtragen">Answer for every guest${npf()}</button>`}</div>
        <div class="nl-abf">${ni('uhr', 'nl-mi')}Inquiries are kept for twelve months.</div>
      </div>
      <div class="nl-pfeilm" aria-hidden="true">${ni('pfeilr')}</div>
      <div class="nl-rechts">${mitKontakt ? `<div class="nl-blatt3 brief brief--bearb">${MARKE}
          <dl class="nl-an"><div><dt>To</dt><dd><bdi>${esc(a.name || 'Guest')}</bdi> <small>${esc(a.kontakt || '')}</small></dd></div></dl>
          <div class="nl-schreib"><textarea id="e-text" dir="auto" spellcheck="true" maxlength="5000" placeholder="Schreiben Sie die Antwort hier." aria-label="Persönliche Antwort">${esc(ant.text || '')}</textarea></div>
          <div class="nl-blf">${nk('Save reply', 'speichern', '', 'data-akt="sichern"')}${nk('Copy text', 'kopie', '', 'data-akt="kopieren"')}</div>
          <p class="nl-estand re-hinweis" id="e-stand">${ant.geaendert ? 'Saved ' + esc(zeit(ant.geaendert)) + '.' : 'Not saved yet.'} Ctrl+S saves.</p></div>
        <div class="nl-kanal"><span class="nl-mono">Send it yourself</span><span>${ni('tel')}Phone</span><span>${ni('m_whatsapp', 'nl-ico nl-ico--marke')}WhatsApp</span><span>${ni('m_instagram', 'nl-ico nl-ico--marke')}Instagram</span><span>${ni('m_facebook', 'nl-ico nl-ico--marke')}Facebook</span><p>Copy the text and send it from your phone. Nothing is sent from here, and no mail program opens.</p></div>`
        : `<div class="nl-ohne re-ohne"><div class="nl-mono">${ni('person', 'nl-mi')}Only for this guest</div><p>The guest left no contact, so there is no personal reply. The answer for every guest reaches them in the chat.</p></div>`}</div>
    </div></section>`;
}
function verbindeEingang() {
  /* Filter der Inbox: der alte Inhalt gleitet weich hinaus, der neue herein, im Takt des Goldes (Robert 05.12.2026: «viel flüssiger und eleganter») */
  const FO = ['alle', 'neu', 'offen', 'erledigt'];
  $$('.re-filter [data-filter]').forEach(b => b.onclick = () => { if (S.filter === b.dataset.filter) return; filterWechsel(b.dataset.filter, FO.indexOf(b.dataset.filter) >= FO.indexOf(S.filter || 'alle') ? 1 : -1); });
  const a = S.anfragen.find(x => x.id === S.wahl);
  const vonHand = S.vonHand;
  S.vonHand = false;
  if (!a) return;
  if (a.status === 'neu' && vonHand) {   // geöffnet heisst gelesen, aber nur von Hand angeklickt (reception-F11)
    api('anfrage', { id: a.id, status: 'gelesen' }).then(d => { a.status = 'gelesen'; S.ue = { ...S.ue, ...d }; rand(); const zn = $('.re-filter [data-filter="neu"] i'); if (zn) zn.textContent = S.anfragen.filter(x => x.status === 'neu').length; const k = $(`.re-a[data-wahl="${CSS.escape(a.id)}"]`); if (k) { const c = k.className; k.outerHTML = karteAnfrage(a); const n = $(`.re-a[data-wahl="${CSS.escape(a.id)}"]`); if (n && /sw-da/.test(c)) n.classList.add('sw-da'); } $$('#ansicht [data-gehe]').forEach(b => b.onclick = () => gehe(b.dataset.gehe, b.dataset.wahl || '')); }).catch(() => {});
  }
  $$('#detail [data-akt]').forEach(b => b.onclick = () => aktion(a, b.dataset.akt));
  const t = $('#e-text');
  if (t) { const hoch = () => { t.style.height = 'auto'; t.style.height = Math.max(t.scrollHeight + 4, 220) + 'px'; }; let hochBild = 0; t.oninput = () => { if (!hochBild) hochBild = requestAnimationFrame(() => { hochBild = 0; hoch(); });   /* reception-F58: Höhe einmal je Bild, nicht je Taste */ const s = $('#e-stand'); if (s) s.textContent = ENTWURF.voll() ? ENTWURF.vollSatz() : 'Not saved. Press «Save reply» or Ctrl+S.'; ENTWURF.antwort(a.id, t.value, (a.antwort || {}).text || '', (a.antwort || {}).fassung || 0); };
    const ew = ENTWURF.antwortHolen(a.id), ef = ENTWURF.antwortFassung(a.id);
    if (ew != null && ew !== t.value) {
      if (ef != null && ef !== ((a.antwort || {}).fassung || 0)) {   // reception-F42: inzwischen anderswo neuer gespeichert, der alte Entwurf legt sich nicht darüber
        ENTWURF.antwort(a.id, '', '');
        const s = $('#e-stand'); if (s) s.textContent = 'A newer reply was saved in another window or on another device. It is shown here; the older unsaved text from this browser is not used.';
      } else { t.value = ew; t.oninput(); }
    }
    hoch(); }
}
/* Prüfung 07.12.2026 reception-F02: Filter der Inbox ohne Neuzeichnen der ganzen Ansicht. Früher entstand bei jedem Filter die Ansicht samt Kopf und Foto neu,
   dazu ein Geist aller sichtbaren Teile und eine neue Filterleiste, deren Gold je Bild seine Sichtbarkeit abfragte (WebKit: ein Bild von 70 bis 120 ms).
   Jetzt bleiben Kopf und Filterleiste stehen, das Gold fliesst auf der Leiste weiter; nur Liste und geöffnete Anfrage gleiten in derselben Bewegung wie bisher
   hinaus (160 ms) und herein (700 ms, gestaffelt), die neuen Karten werden in zwei Bildern eingesetzt. */
let FILTER_NR = 0;
function filterWechsel(f, dir) {
  const box = $('#ansicht .re-eingang'), liste = box && $(':scope > .re-liste', box), det = box && $(':scope > #detail', box), leiste = box && $(':scope > .re-filter', box);
  wartendesSichern();
  S.vonHand = false;
  if (!liste || !det || !leiste || RUHIG.matches || !liste.animate) { const d = abflug('eingang', 'eingang', dir); S.filter = f; return zeichne().then(() => ankunft(d)); }
  S.filter = f; const nr = ++FILTER_NR;
  $$(':scope > [data-filter]', leiste).forEach(b => { const an = b.dataset.filter === f; b.classList.toggle('nl-an', an); b.setAttribute('aria-pressed', String(an)); });
  if (window.goldTropfen) try { goldTropfen(leiste, ':scope > .nl-an, :scope > [aria-pressed="true"]', 'reception-filter-1'); } catch (e) { /* */ }
  const T = { duration: RAUS, easing: AUS, fill: 'forwards' };
  const raus = [liste, det].map(x => x.animate([{ transform: 'none', opacity: 1 }, { transform: `translateY(${-dir * 24}px)`, opacity: 0 }], T));
  const t0 = performance.now();
  window.__swW = { dir, vor: RAUS, t0, bis: t0 + 1400 };
  /* das Neue entsteht schon während des Hinausgleitens (nicht sichtbar), eingesetzt wird es, wenn das Alte weg ist */
  const tp = document.createElement('template'); tp.innerHTML = eingang();
  const nb = tp.content.querySelector('.re-eingang'), nl = nb && nb.querySelector(':scope > .re-liste'), nd = nb && nb.querySelector(':scope > #detail');
  if (!nl || !nd) { raus.forEach(a => a.cancel()); return zeichne().then(() => ankunft(0)); }
  const karten = [...nl.children]; nl.replaceChildren(...karten.splice(0, 6));
  setTimeout(() => {
    if (nr !== FILTER_NR || !liste.isConnected) return;
    const halt = hoeheHalten($('#ansicht'));
    liste.replaceWith(nl); det.replaceWith(nd);
    const ein = (x, i) => x.animate([{ translate: `0 ${dir * 24}px`, opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 700, easing: EIN, delay: i * 50, fill: 'backwards' });
    ein(nl, 0); ein(nd, 1);
    $$('[data-gehe]', nl).forEach(b => b.onclick = () => gehe(b.dataset.gehe, b.dataset.wahl || ''));
    verbindeEingang();
    halt();
    if (karten.length) requestAnimationFrame(() => { if (nr === FILTER_NR && nl.isConnected) { nl.append(...karten); $$('[data-gehe]', nl).forEach(b => b.onclick = () => gehe(b.dataset.gehe, b.dataset.wahl || '')); } });
  }, Math.max(0, RAUS - (performance.now() - t0)));
}
/* Ruhig tauschen (Vorlage 16.10.2026): Scrollstand bleibt, die Fläche schrumpft nicht unter die alte Höhe, nichts blendet neu ein. */
function ruhigTauschen(el, html) {
  const y = scrollY, h = el.offsetHeight;
  el.style.minHeight = h + 'px';
  el.innerHTML = html;
  $$('.re-auf', el).forEach(x => x.classList.add('still'));
  if (scrollY !== y) scrollTo({ top: y, behavior: 'instant' });
  requestAnimationFrame(() => { if (scrollY !== y) scrollTo({ top: y, behavior: 'instant' }); setTimeout(() => { el.style.minHeight = ''; }, 400); });
}
function neuDetail(a) { ruhigTauschen($('#detail'), detail(a)); verbindeEingang(); }
async function antwortSichern(a, still = false) {
  const t = $('#e-text'); if (!t) return true;
  const gesendet = t.value;
  const alt = (a.antwort || {}).text || '';
  if (gesendet === alt) { if (!still) quit('Nothing changed, nothing saved.', '', [], false, 3000); return true; }
  try {
    const d = await api('anfrage', { id: a.id, antwort_text: gesendet });
    a.antwort = { ...(a.antwort || {}), text: gesendet, fassung: d.antwort_fassung, geaendert: new Date().toISOString() };
    const aktuell = S.ansicht === 'eingang' && S.wahl === a.id ? $('#e-text') : null;
    const offen = aktuell ? aktuell.value : ENTWURF.antwortHolen(a.id) ?? gesendet;
    ENTWURF.antwort(a.id, offen, gesendet, d.antwort_fassung);
    const s = aktuell && $('#e-stand');
    if (s && offen === gesendet) s.textContent = 'Saved ' + zeit(a.antwort.geaendert) + '.';
    if (offen !== gesendet) return false;
    quit('Saved', 'Your reply to this guest is saved.', [], false, 3500); return true;
  } catch (e) { fehler(e); return false; }
}
async function aktion(a, akt) {
  try {
    if (akt === 'nachtragen') return nachtragenFenster({ frage: a.frage, antwort: '', quelle: a.frage_id || '' });
    if (akt === 'nt-aendern') return nachtragenFenster(nachgetragenZu(a));
    if (akt === 'sichern') return antwortSichern(a);
    if (akt === 'kopieren') {
      const text = $('#e-text')?.value || '';
      if (!(await antwortSichern(a, true))) return;
      if (!text.trim()) return quit('Nothing to copy yet', 'Write your reply first.', [], true, 4000);
      try { await navigator.clipboard.writeText(text); } catch (e) { return quit('Not copied', 'The browser did not allow it. Select the text and copy it by hand.', [], true); }
      return quit('Copied', 'Your reply is on the clipboard.', [], false, 5000);
    }
    if (akt === 'erledigt' || akt === 'offen') {
      if (!(await antwortSichern(a, true))) return;
      const d = await api('anfrage', { id: a.id, status: akt === 'erledigt' ? 'erledigt' : 'gelesen' });
      a.status = akt === 'erledigt' ? 'erledigt' : 'gelesen'; S.ue = { ...S.ue, ...d }; rand(); leiste(); zeichne();
      return quit(akt === 'erledigt' ? 'Marked as done' : 'Marked as open', '', [], false, 3000);   // Fehlerjagd 13.12.2026: Meldung statt Knopfname («Fertig», «Wieder öffnen»)
    }
    if (akt === 'weg') return fenster(`<h2>Delete this <em>inquiry?</em></h2><p>The inquiry ${a.name ? 'from ' + esc(a.name) + ' ' : ''}with its contact and your reply is deleted for good. That is right when the guest asks for it or everything is done.</p>
      <label class="re-beide"><input type="checkbox" id="f-beide" checked> <span>Also delete the question under «Questions»</span></label>
      <div class="fenster__kn"><button class="link" type="button" data-zu>Cancel</button><button class="kn kn--gefahr" type="button" id="f-los">Delete for good<i>${SYM.korb}</i></button></div>`, true, async () => {
        const k = $('#f-los'); k.disabled = true;
        const beide = !!($('#f-beide') && $('#f-beide').checked);
        try { const d = await api('weg', { id: a.id, beide }); if (k.isConnected) fensterZu(); ENTWURF.antwort(a.id, '', ''); S.anfragen = S.anfragen.filter(x => x.id !== a.id);   /* reception-F43: der angefangene Text zu dieser Anfrage geht mit */ if (beide) S.fragen = null; if (S.wahl === a.id) S.wahl = ''; S.ue = { ...S.ue, ...d }; rand(); leiste(); zeichne(); quit('Deleted', '', [], false, 3000); } catch (e) { k.disabled = false; fehler(e); }
      });
  } catch (e) { fehler(e); }
}

/* ---------- Questions ---------- */
function gefragt() {
  const alle = S.fragen, luecken = alle.filter(f => !f.erledigt);
  const liste = S.wahl === 'luecke' ? luecken : alle;
  const gruppen = {};
  liste.forEach(f => { (gruppen[f.gruppe] = gruppen[f.gruppe] || []).push(f); });
  const reihe = Object.keys(gruppen).sort((x, y) => gruppen[y].filter(f => !f.erledigt).length - gruppen[x].filter(f => !f.erledigt).length || gruppen[y].length - gruppen[x].length);
  const folge = [].concat(...reihe.map(g => gruppen[g])), fbild = {};
  themaBilder(folge, f => f.gruppe).forEach((b, i) => { fbild[folge[i].id] = b; });
  const frage = f => { const nt = (S.nachgetragen || []).find(x => x.quelle === f.id);
    return `<div class="re-f${!f.erledigt ? ' luecke' : ' erledigt'}" data-id="${esc(f.id)}">${IMG(fbild[f.id] || THEMABILD[f.gruppe] || FOTO_STD, 're-f__bild')}
      <div class="re-f__k"><span class="mono">${esc(zeit(f.zeit))}${f.anfrage ? ' · with contact, in the inbox' : ''}${f.beispiel ? ' · example' : ''}</span>
        <em>${f.erledigt ? (nt ? 'answered' : 'done') : 'no answer'}</em></div>
      <p class="re-f__q" dir="auto" data-sprache-nicht>${esc(f.frage)}</p>
      ${nt ? `<details class="re-f__antw"><summary>Your answer</summary><div class="re-chat-antwort" dir="auto"><span class="re-chat-antwort__k mono">${ZEICHEN}The chat says</span>${antwortHTML(nt.antwort)}</div></details>` : ''}
      ${!f.erledigt ? `<div class="re-f__kn"><button class="kn kn--klein kn--gold" type="button" data-akt="nachtragen">Answer for every guest<i>${PF}</i></button><button class="link" type="button" data-akt="erledigt">Mark as done without answer</button></div>` : `<div class="re-f__kn"><button class="link" type="button" data-akt="offen">Mark as open</button></div>`}
    </div>`; };
  return kopf('Questions', 'What guests <em>want to know.</em>',
    `Every question guests sent to you from the chat, by topic. ${luecken.length ? `<b>${mal(luecken.length, 'One question has', 'questions have')} no answer yet.</b> Write the answer once; after «Publish» the chat gives it to every guest.` : 'Every question has an answer.'}`) +
    `<div class="re-zahlen platte"><div><b>${alle.length}</b><span>questions in all</span></div><div><b>${luecken.length}</b><span>without answer</span></div><div><b>${(S.nachgetragen || []).length}</b><span>answers by you</span></div><div><b>${alle.filter(f => f.anfrage).length}</b><span>with contact</span></div></div>
    <div class="filter"><div class="wahl2" role="group" aria-label="Filter"><button type="button" data-gehe="gefragt" aria-pressed="${S.wahl !== 'luecke'}">All questions</button><button type="button" data-gehe="gefragt" data-wahl="luecke" aria-pressed="${S.wahl === 'luecke'}">Without answer${luecken.length ? ' · ' + luecken.length : ''}</button></div></div>
    ${reihe.length ? reihe.map(g => `<details class="gr re-gr" open><summary><b>${esc(g)}</b><small>${mal(gruppen[g].length, 'one question', 'questions')}${gruppen[g].filter(f => !f.erledigt).length ? ' · ' + gruppen[g].filter(f => !f.erledigt).length + ' without answer' : ''}</small></summary>${gruppen[g].map(frage).join('')}</details>`).join('')
      : `<div class="re-leer platte">${ZEICHEN}<b>${S.wahl === 'luecke' ? 'No gaps.' : 'No questions yet.'}</b><p>${S.wahl === 'luecke' ? 'Every question has an answer.' : 'When the chat has no answer and a guest sends the question, it is here.'}</p></div>`}`;
}
function verbindeGefragt() {
  $$('.re-f [data-akt]').forEach(b => b.onclick = async () => {
    const f = S.fragen.find(x => x.id === b.closest('.re-f').dataset.id);
    if (b.dataset.akt === 'nachtragen') return nachtragenFenster({ frage: f.frage, antwort: '', quelle: f.id });
    try { const d = await api('frage', { id: f.id, erledigt: b.dataset.akt === 'erledigt' }); f.erledigt = b.dataset.akt === 'erledigt'; S.ue = { ...S.ue, ...d }; rand(); leiste(); zeichne();
      quit(f.erledigt ? 'Marked as done' : 'Marked as open', f.erledigt ? 'The question stays in the list, without the mark.' : '', [], false, 3500); } catch (e) { fehler(e); }
  });
}
/* Antwort für alle Gäste (E08): in den Entwurf; nach «Publish» antwortet der Chat damit. Mit «Other ways guests ask», «Valid until», «Hide». */
/* reception-F68: kein festes Jahr; frühestes Datum ist heute (Tag des Hauses aus dem Server), ein schon eingetragenes früheres Datum bleibt wählbar */
function bisFeld(id, wert) { const heute = (S.wissen && S.wissen.heute) || new Date().toISOString().slice(0, 10), min = wert && wert < heute ? wert : heute; return `<label class="feld"><span>Valid until <small>empty = no end</small></span><input type="date" id="${id}" value="${esc(wert || '')}" min="${esc(min)}" max="9999-12-31"></label>`; }
function woerterFeld(id, l) { return `<label class="feld"><span>Other ways guests ask <small>words, with commas</small></span><input id="${id}" value="${esc((l || []).join(', '))}" maxlength="600" placeholder="z. B. Toilette, WC, Waschraum"></label>`; }
function nachtragenFenster(x) {
  x = x || { frage: '', antwort: '' };
  fenster(`${x.nid ? '<h2 data-sprache-nicht>Antwort <em>ändern.</em></h2>' : '<h2>Answer for <em>every guest.</em></h2>'}<p>Write it the way you would tell a guest. It goes into the draft; after «Publish» the chat gives it to everyone who asks.</p>
    <label class="feld"><span>Question</span><textarea id="f-frage" rows="1" maxlength="300">${esc(x.frage)}</textarea></label>
    <label class="feld"><span>Answer of the house</span><textarea id="f-antwort" rows="5" maxlength="5000" placeholder="In ganzen Sätzen, so wie Sie es einem Gast am Telefon sagen würden.">${esc(x.antwort)}</textarea></label>
    <div class="wi-fz">${woerterFeld('f-woerter', x.woerter)}${bisFeld('f-bis', x.bis)}</div>
    ${x.nid ? `<label class="schalter-z"><input type="checkbox" id="f-aus"${x.aus ? ' checked' : ''}> <span>Hidden: the chat does not use this answer</span></label>` : ''}
    <div class="fenster__kn sb-kn">${x.nid ? `<button class="link rot" type="button" id="f-weg">Remove</button><span></span>` : ''}<button class="link" type="button" data-zu>Cancel</button><button class="kn kn--gold" type="button" id="f-los">${x.nid ? 'Save' : 'Add to the draft'}<i>${SYM.haken}</i></button></div>`, true, async () => {
    const knopf = $('#f-los'); if (knopf.disabled) return; knopf.disabled = true;
    try {
      const d = await api('nachtragen', { nid: x.nid, frage: $('#f-frage').value, antwort: $('#f-antwort').value, woerter: $('#f-woerter').value, bis: $('#f-bis').value || null, quelle: x.quelle || '', ...($('#f-aus') ? { aus: $('#f-aus').checked } : {}) });
      fensterZu(); S.ue = { ...S.ue, ...d }; rand(); leiste(); await zeichneHalten();
      quit('Saved in the draft', 'Press «Publish» so guests see it.', [['Publish', veroeffentlichenFenster]], false, 7000);
    } catch (e) { fehler(e); if (document.body.contains(knopf)) knopf.disabled = false; }
  });
  const w = $('#f-weg'); if (w) w.onclick = () => entfernen('Remove this answer?', 'The chat no longer knows it after «Publish».', async () => { const d = await api('nachtragen_weg', { nid: x.nid }); S.ue = { ...S.ue, ...d }; });
  const fr = $('#f-frage'), wachse = () => { fr.style.height = 'auto'; fr.style.height = (fr.scrollHeight + 2) + 'px'; };
  if (fr) { wachse(); fr.addEventListener('input', wachse); fr.addEventListener('keydown', e => { if (e.key === 'Enter') e.preventDefault(); }); }
  setTimeout(() => { if (fr) wachse(); const t = $(x.frage ? '#f-antwort' : '#f-frage'); if (t) t.focus(); }, 60);
}
function entfernen(titel, satz, tun) {
  fenster(`<h2>${esc(titel)}</h2><p>${esc(satz)}</p><div class="fenster__kn"><button class="link" type="button" data-zu>Cancel</button><button class="kn kn--gefahr" type="button" id="f-los">Remove<i>${SYM.korb}</i></button></div>`, true, async () => {
    const k = $('#f-los'); k.disabled = true;
    try { await tun(); if (k.isConnected) fensterZu(); rand(); leiste(); await zeichneHalten(); quit('Removed from the draft', 'Press «Publish» so the chat forgets it too.', [], false, 5000); } catch (e) { k.disabled = false; fehler(e); }
  });
}

/* ---------- Your answers (Vom Team nachgetragen) ---------- */
const zusammen = t => t.replace(/ (\S+)$/, ' $1');
const paar = t => t.replace(/ (\S+) (\S+)$/, (m, a, b) => (a.length + b.length < 14 ? ' ' + a + ' ' + b : m));
function nachgetragenS() {
  const l = S.nachgetragen;
  return kopf('Your answers', 'What the chat <em>knows from you.</em>',
    'Answers you wrote to questions the chat could not answer. After «Publish» the chat uses them like everything else it knows. Change or remove them here when something changes.',
    `<button class="kn kn--linie" type="button" id="n-neu">Add an answer<i>${PF}</i></button>`) +
    (l.length ? `<div class="re-nliste">${((rl, nb) => rl.map((x, i) => {
      return `<article class="re-n${x.aus ? ' aus' : ''}" data-nid="${esc(x.nid)}">${IMG(nb[i], 're-n__bild')}
        <header class="re-n__kopf"><span>${x.beispiel ? 'Example · ' : ''}Added ${esc(datum(x.zeit))}${x.bis ? ' · valid until ' + esc(datum(x.bis)) : ''}${x.aus ? ' · hidden' : ''}</span></header>
        <span class="re-n__l">Question of guests</span>
        <h3 class="re-n__q" dir="auto">${zusammen(esc(x.frage))}</h3>
        <div class="re-n__zier" aria-hidden="true"><i></i>${ZEICHEN}<i></i></div>
        <span class="re-n__l">Answer of the house</span>
        <p class="re-n__a" dir="auto">${esc(x.antwort).replace(/\n/g, '<br>')}</p>
        <footer class="re-n__kn"><button class="re-n__k" type="button" data-akt="aendern"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10.5 3.5l2 2L6 12H4v-2z"/></svg>Change</button><button class="re-n__k re-n__k--weg" type="button" data-akt="weg"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5"/></svg>Remove</button></footer>
      </article>`; }).join(''))(l.slice().reverse(), themaBilder(l.slice().reverse(), x => themaVon(x.frage)))}</div>`
      /* R20: nie leer, Beispiele stehen da. Erfunden ist nur die Frage, die Antwort bleibt die Leerstelle des Hauses */
      : `<div class="re-nliste re-nliste--bsp">${['Gibt es WLAN in den Zimmern?', 'Darf ich meinen Hund mitbringen?', 'Gibt es Parkplätze am Hotel?'].map(q => `<article class="re-n re-n--beispiel">${IMG(THEMABILD[themaVon(q)] || FOTO_STD, 're-n__bild')}
        <header class="re-n__kopf"><span>Example of an answer</span></header>
        <span class="re-n__l">Question of guests</span>
        <h3 class="re-n__q" dir="auto" data-sprache-nicht>${zusammen(esc(q))}</h3>
        <div class="re-n__zier" aria-hidden="true"><i></i>${ZEICHEN}<i></i></div>
        <span class="re-n__l">Answer of the house</span>
        <p class="re-n__a">[Your answer goes here, as you would say it to a guest on the phone.]</p>
      </article>`).join('')}</div><p class="leise re-nliste__bsp">Examples. The chat does not know them. When the chat has no answer to a question, it is under «Questions» with the button «Answer for every guest». Then it is here as a card.</p>`);
}
function verbindeNachgetragen() {
  $('#n-neu').onclick = () => nachtragenFenster({ frage: '', antwort: '' });
  $$('.re-n [data-akt]').forEach(b => b.onclick = () => {
    const x = S.nachgetragen.find(y => y.nid === b.closest('.re-n').dataset.nid);
    if (b.dataset.akt === 'aendern') return nachtragenFenster(x);
    entfernen('Remove this answer?', 'The chat no longer knows it after «Publish». When a guest asks again, the question comes back to you.', async () => { const d = await api('nachtragen_weg', { nid: x.nid }); S.ue = { ...S.ue, ...d }; });
  });
}

/* ---------- What the chat knows (Das weiss der Chat) ---------- */
const W_ART = { neu: 'Added', geaendert: 'Changed', aus: 'Hidden', an: 'Shown again', zurueck: 'Back as on the website', entfernt: 'Removed', nachgetragen: 'Answer added' };
const LUPE = '<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3 3"/></svg>';
async function ladeWissen(neu = false) {
  if (!S.wissen || neu) S.wissen = await api('wissen');
  if (!S.fragen) { const d = await api('fragen'); S.fragen = d.fragen; S.nachgetragen = d.nachgetragen; }
}
function wissenZeilen() {   // alle Zeilen flach, für Suche, Zähler und Fenster
  const W = S.wissen, l = []; if (!W) return l; const heute = W.heute;
  (W.steckbrief || []).forEach(b => b.gruppen.forEach(g => g.zeilen.forEach(z => {
    const t = W.team[z.fid] || null, bis = t && t.bis || '';
    l.push({ id: 'f:' + z.fid, typ: 'fakt', z, bereich: b.bereich, gruppe: g.gruppe, was: z.was, angabe: t && t.angabe ? t.angabe : z.angabe, orig: z.angabe,
      geaendert: !!(t && t.angabe), aus: !!(t && t.aus) || (!!bis && bis < heute), abgelaufen: !!bis && bis < heute, bis, zeit: t ? t.zeit : '', quelle: z.quelle });
  })));
  W.eintraege.forEach(e => l.push({ id: 'e:' + e.wid, typ: 'eintrag', e, bereich: e.bereich, gruppe: 'Added by you', was: e.titel, angabe: e.text, bis: e.bis || '',
    quelle: 'Added ' + datum(e.geaendert || e.zeit), aus: !!e.aus || e.abgelaufen, abgelaufen: e.abgelaufen, zeit: e.geaendert || e.zeit, lang: true }));
  (W.nachgetragen || []).forEach(x => l.push({ id: 'n:' + x.nid, typ: 'antwort', x, bereich: 'Your answers', gruppe: 'Answers to guests', was: x.frage, angabe: x.antwort, bis: x.bis || '',
    quelle: (x.beispiel ? 'Example · ' : '') + 'Added ' + datum(x.zeit), aus: !!x.aus || (!!x.bis && x.bis < heute), abgelaufen: !!x.bis && x.bis < heute, zeit: x.zeit, lang: true }));
  return l;
}
/* Neuer Bereich für eigene Zeilen (Robert 05.12.2026: überall hinzufügen können, wo es fehlt): letzte Wahl in jeder Bereichsliste, darunter ein Feld für den Namen */
const BER_NEU = '<option value="__neu">New area …</option>';
const berNeuFeld = id => `<label class="feld ber-neu" id="${id}-neu" hidden><span>Name of the new area</span><input id="${id}-name" maxlength="40" placeholder="e.g. Parking, Wifi, Pets"></label>`;
function berNeuZeigen(id) { const s = $('#' + id), f = $('#' + id + '-neu'); if (!s || !f) return; f.hidden = s.value !== '__neu'; if (!f.hidden) setTimeout(() => $('#' + id + '-name').focus(), 30); }
function berWert(id) { const s = $('#' + id); return s.value === '__neu' ? ($('#' + id + '-name').value || '').trim() : s.value; }
/* Vorschläge im Chat der Website: die Karten unter «What would you like to know?». Hinzufügen, ändern, entfernen (Robert 05.12.2026) */
const kartenListe = () => (S.wissen && Array.isArray(S.wissen.karten)) ? S.wissen.karten : [];
function kartenS() {
  const k = kartenListe();
  return `<section class="platte sb-t sb-vor" id="w-vor">
    <header class="sb-t__k"><span class="sb-t__bild" aria-hidden="true"><img src="${W0}assets/bild/${RHS.vorschlaege || FOTO_STD}-480.webp" alt="" width="480" height="640" fetchpriority="low" decoding="async"></span><h2>Suggestions in the chat</h2><small>${k.length ? mal(k.length, 'one suggestion', 'suggestions') : 'No suggestions'}</small>
      ${k.length < 8 ? `<button class="rund sb-t__neu" type="button" id="w-vor-neu" data-tip="Hinzufügen" aria-label="Add a suggestion"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3 8h10"/></svg></button>` : ''}</header>
    <p class="sb-vor__satz">Guests see these cards when they open the chat on the website. A tap asks the question. Up to eight.</p>
    ${k.length ? `<div class="sb-vor__l">${k.map((x, i) => `<div class="sb-vor__z"><button class="sb-vor__k" type="button" data-vor="${i}"><b dir="auto">${esc(x.titel)}</b>${x.zeile ? `<small dir="auto">${esc(x.zeile)}</small>` : ''}<span dir="auto">«${esc(x.frage)}»</span></button>
      <button class="rund sb-vor__weg" type="button" data-vor-weg="${i}" data-tip="Entfernen" aria-label="Remove «${esc(x.titel)}»">${SYM.korb}</button></div>`).join('')}</div>`
      : `<p class="wi__leer">No suggestions. Guests type their question themselves.</p>`}
  </section>`;
}
function kartenFenster(i) {
  const l = kartenListe().map(x => ({ ...x })), x = i >= 0 ? l[i] : { titel: '', zeile: '', frage: '' };
  fenster(`<h2 data-sprache-nicht>Vorschlag <em>${i >= 0 ? 'ändern.' : 'hinzufügen.'}</em></h2>
    <p>A card in the chat on the website. When a guest taps it, the chat answers the question below.</p>
    <div class="wi-fz"><label class="feld"><span>Title on the card</span><input id="f-vt" maxlength="40" value="${esc(x.titel)}" placeholder="e.g. Events"></label>
      <label class="feld"><span>Small line <small>optional</small></span><input id="f-vz" maxlength="40" value="${esc(x.zeile)}" placeholder="e.g. This month"></label></div>
    <label class="feld"><span>The question the guest asks</span><input id="f-vf" maxlength="200" value="${esc(x.frage)}" placeholder="e.g. What is on this week?"></label>
    <div class="fenster__kn sb-kn">${i >= 0 ? '<button class="link rot" type="button" id="f-weg">Remove</button><span></span>' : ''}<button class="link" type="button" data-zu>Cancel</button><button class="kn kn--gold" type="button" id="f-los">${i >= 0 ? 'Save' : 'Add to the draft'}<i>${SYM.haken}</i></button></div>`, true, async () => {
    const k = $('#f-los'); if (k.disabled) return; k.disabled = true;
    const n = { titel: $('#f-vt').value.trim(), zeile: $('#f-vz').value.trim(), frage: $('#f-vf').value.trim() };
    const karten = i >= 0 ? l.map((karte, stelle) => stelle === i ? n : karte) : [...l, n];
    try { const d = await api('karten', { karten }); S.ue = { ...S.ue, ...d }; fensterZu(); await wissenNeu(); quit(i >= 0 ? 'Saved in the draft' : 'Added to the draft', 'Press «Publish» so guests see it.', [['Publish', veroeffentlichenFenster]], false, 6000); }
    catch (e) { fehler(e); if (document.body.contains(k)) k.disabled = false; }
  });
  const w = $('#f-weg'); if (w) w.onclick = () => kartenWeg(i);
  setTimeout(() => { const t = $('#f-vt'); if (t) t.focus(); }, 60);
}
function kartenWeg(i) {
  const x = kartenListe()[i]; if (!x) return;
  entfernen(`Remove «${x.titel}»?`, 'Guests no longer see this card in the chat after «Publish».', async () => { const d = await api('karten', { karten: kartenListe().filter((_, j) => j !== i) }); S.ue = { ...S.ue, ...d }; });
}
function verbindeKarten() {
  const n = $('#w-vor-neu'); if (n) n.onclick = () => kartenFenster(-1);
  $$('[data-vor]').forEach(b => b.onclick = () => kartenFenster(+b.dataset.vor));
  $$('[data-vor-weg]').forEach(b => b.onclick = () => kartenWeg(+b.dataset.vorWeg));
}
/* Angaben mit Liste («On the menu:» und Zeilen mit «- Name: Preis») wie eine Karte setzen: Gericht links, Punkte, Preis rechts (Robert 05.12.2026: «schöner machen») */
function karteZeilen(t) { const z = String(t || '').split('\n'), l = z.filter(x => /^\s*[-•]\s+/.test(x)); return l.length >= 2 ? { kopf: z.filter(x => x.trim() && !/^\s*[-•]\s+/.test(x)), l: l.map(x => x.replace(/^\s*[-•]\s+/, '')) } : null; }
function karteHTML(t) {
  const k = karteZeilen(t); if (!k) return esc(kurz(t));
  const posten = x => { const i = x.lastIndexOf(': '); return i > 0 ? `<span class="sb-k"><b>${esc(x.slice(0, i))}</b><i aria-hidden="true"></i><span>${esc(x.slice(i + 2))}</span></span>` : `<span class="sb-k"><b>${esc(x)}</b></span>`; };
  return (k.kopf.length ? `<span class="sb-k__kopf">${esc(k.kopf.join(' '))}</span>` : '') + `<span class="sb-k__l">${k.l.map(posten).join('')}</span>`;
}
function wissenS(nurErg) {
  const W = S.wissen, alle = wissenZeilen(), q = S.such.trim().toLowerCase();
  const passt = p => !q || (p.was + ' ' + p.angabe + ' ' + p.gruppe + ' ' + p.bereich).toLowerCase().includes(q);
  const liste = alle.filter(passt);
  const eigen = alle.filter(p => (p.typ === 'fakt' && (p.geaendert || p.aus || p.bis)) || p.typ !== 'fakt').length;
  const zeile = p => {
    if (karteZeilen(p.angabe)) p = { ...p, lang: true };
    const marke = p.aus ? (p.abgelaufen ? 'expired' : 'hidden') : p.bis ? 'until ' + datum(p.bis) : p.geaendert ? 'changed' : '';
    return `<button class="sb-z${p.aus ? ' aus' : ''}${p.geaendert || p.typ !== 'fakt' ? ' team' : ''}${p.lang || /\n/.test(p.angabe) ? ' lang' : ''}${karteZeilen(p.angabe) ? ' sb-z--karte' : ''}" type="button" data-id="${esc(p.id)}">${p.typ === 'eintrag' && p.e.bild ? `<span class="sb-z__bild" aria-hidden="true"><img src="api/bild?id=${esc(p.e.bild)}" alt="" width="480" height="360" fetchpriority="low" decoding="async"></span>` : IMG(zeilenBild(p), 'sb-z__bild')}
      <span class="sb-z__was" dir="auto">${esc(p.was)}</span><span class="sb-z__angabe${karteZeilen(p.angabe) ? ' sb-z__angabe--karte' : ''}" dir="auto">${karteHTML(p.angabe)}${p.quelle ? `<small>${esc(p.quelle)}</small>` : ''}</span>
      ${marke ? `<em>${esc(marke)}</em>` : ''}</button>`;
  };
  const tafel = b => {
    const l = liste.filter(p => p.bereich === b);
    if (!l.length && (q || b !== 'Your answers')) return '';
    const gruppen = []; l.forEach(p => { let g = gruppen.find(x => x.n === p.gruppe); if (!g) gruppen.push(g = { n: p.gruppe, l: [] }); g.l.push(p); });
    return `<section class="platte sb-t" data-bereich="${esc(b)}">
      <header class="sb-t__k"><span class="sb-t__bild" aria-hidden="true"><img src="${W0}assets/bild/${berBild(b)}-480.webp" alt="" width="480" height="640" fetchpriority="low" decoding="async"></span>
        <h2>${paar(esc(b))}</h2><small>${l.length ? mal(l.length, 'one line', 'lines') : 'empty so far'}</small>
        <button class="rund sb-t__neu" type="button" data-neu="${esc(b)}" data-tip="Hinzufügen" aria-label="Add to ${esc(b)}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3 8h10"/></svg></button></header>
      ${gruppen.length ? gruppen.map(g => `<div class="sb-g"><p class="sb-g__n mono">${esc(g.n)}</p>${g.l.map(zeile).join('')}</div>`).join('') : `<p class="wi__leer">No answer by you yet. Questions without answer are under «Questions».</p>`}
    </section>`;
  };
  const verlauf = (W.verlauf || []).slice(0, 6);
  const bereiche = (W.bereiche || []).concat(['Your answers']);
  /* Prüfung 07.12.2026 reception-F57: beim Suchen wird nur dieser Teil gebaut (früher die ganze Ansicht in einem versteckten Element) */
  const erg = () => `<div id="w-ergebnis"${q ? ' class="sucht"' : ''}>${q && !liste.length ? fehltS(S.such.trim()) : ''}
    ${q && !liste.length ? '' : (() => {   /* links die Bereiche als Inhaltsverzeichnis, rechts der gewählte Bereich; beim Suchen rechts alle Treffer */
      const da = bereiche.filter(b => liste.some(p => p.bereich === b) || (!q && b === 'Your answers'));
      if (!da.includes(S.bereich)) S.bereich = da[0] || '';
      const idx = da.map(b => { const n = liste.filter(p => p.bereich === b).length, t = liste.filter(p => p.bereich === b && (p.geaendert || p.aus || p.bis || p.typ !== 'fakt')).length;
        return `<button class="sb-i" type="button" data-bereich="${esc(b)}"${!q && S.bereich === b ? ' aria-current="true"' : ''}><span class="sb-i__bild" aria-hidden="true"><img src="${W0}assets/bild/${berBild(b)}-480.webp" alt="" width="480" height="640" decoding="async"></span>
          <span class="sb-i__n"><b>${paar(esc(b))}</b><small>${n ? mal(n, 'one line', 'lines') : 'empty so far'}${t ? ' · ' + t + ' by you' : ''}</small></span></button>`; }).join('');
      return `<div class="sb"><nav class="platte sb-idx" aria-label="Areas">${idx}</nav><div class="sb-rechts">${q ? da.map(tafel).join('') : tafel(S.bereich)}</div></div>`;
    })()}</div>`;
  if (nurErg) return erg();
  return kopf('What the chat knows', 'Everything the chat <em>knows about the house.</em>',
    `The chat only answers with what is here: what the website says, and what you added. Tap a line to change it, hide it or give it an end date. Changes wait in the draft until «Publish»; the website itself stays as it is.${eigen ? ` <b>${mal(eigen, 'One line is', 'lines are')} yours or changed by you.</b>` : ''}`,
    `<button class="kn kn--gold glanz-kn" type="button" id="w-neu">Add a line<i>${PF}</i></button><button class="kn kn--linie" type="button" id="w-probe-auf">Test a question<i>${PF}</i></button>`) +
    `<div class="wi-oben">
      <section class="platte wi-neu" id="w-ein">
        <span class="mono">Something new</span>
        <h2>What should the chat <em>also know?</em></h2>
        <p>A new event, a holiday closing, a special. Write it in, pick the area, add a photo if you like. It goes into the draft.</p>
        <div class="wi-neu__feld" id="w-feld">
          <input class="wi-neu__titel" id="w-titel" maxlength="200" placeholder="Title, the way a guest would ask: Is there parking?" value="${esc(S.neuTitel || '')}">
          <textarea id="w-text" rows="3" maxlength="5000" placeholder="Was der Chat sagen soll, mit Datum, Uhrzeit und Preis, wenn bekannt.">${esc(S.neuText || '')}</textarea>
          <div class="wi-neu__dateien" id="w-dateien">${dateiS()}</div>
          <div class="wi-neu__leiste">
            <button class="rund" type="button" id="w-bild" data-tip="Foto hinzufügen" aria-label="Add a photo">${FOTO}</button>
            <input type="file" id="w-datei-bild" accept="image/*" hidden>
            <select class="sel wi-neu__ber" id="w-ber" aria-label="Area">${(W.bereiche || []).map(b => `<option value="${esc(b)}"${(S.neuBer || RH.name || 'Events') === b ? ' selected' : ''}>Area: ${esc(b)}</option>`).join('')}${BER_NEU}</select>${berNeuFeld('w-ber')}
            <span></span>
            <button class="kn kn--gold" type="button" id="w-los">Add to the draft<i>${PF}</i></button>
          </div>
          <div class="wi-neu__ziehen" aria-hidden="true">Drop the photo here</div>
        </div>
        <p class="wi-neu__hinweis">Photos as JPG, PNG or WebP. Large photos are made smaller in your browser before they are saved.</p>
      </section>
      <section class="platte wi-probe">
        <span class="mono">Test the chat</span>
        <h2>Ask, <em>like a guest.</em></h2>
        <p>The answer comes from the draft, as it would be after «Publish». This question is not saved.</p>
        <form class="wi-ein__f" id="w-probe-f" autocomplete="off"><label class="suche wi-ein__feld">${SYM.chat.replace('<svg', '<svg fill="none" stroke="currentColor" stroke-width="1.4"')}<input type="text" id="w-probe" placeholder="Is there parking?" maxlength="600"></label>
          <button class="kn kn--linie" type="submit">Ask<i>${SYM.chat}</i></button></form>
        <div class="wi-antwort" id="w-antwort" hidden></div>
      </section>
    </div>
    ${verlauf.length ? `<section class="platte sb-verlauf"><span class="mono">Last changes</span><ol data-n="${verlauf.length}">${((vb) => verlauf.map((v, i) => `<li>${IMG(vb[i], 'sb-verlauf__bild')}<span class="mono">${esc(datum(v.zeit))}${v.beispiel ? ' · Example' : ''}</span><b>${esc(W_ART[v.art] || v.art)}</b><p dir="auto">${esc(v.titel)}</p></li>`).join(''))(bilderVerteilen(verlauf.map(v => { const fest = Object.values(BER_BILD).concat(Object.values(ZEILENBILD)), l = (THEMABILDER[themaVon(v.titel)] || []).concat(BER_FREI).filter(x => !fest.includes(x)); return l.length ? l : BER_FREI; })))}</ol></section>` : ''}
    <label class="suche wi-such">${LUPE}<input type="search" id="w-such" placeholder="Search: rooms, ferry, sauna …" value="${esc(S.such)}" autocomplete="off"></label>
    ${erg()}${q ? '' : kartenS()}`;
}
/* Steht zu einem Suchwort nichts im Wissen: zur Antwort führen statt abweisen (Vorlage 16.10.2026). Eine Abteilung zum Fragen gibt es hier nicht: Julie trägt selbst ein. */
function fehltS(wort) {
  const thema = wort.charAt(0).toUpperCase() + wort.slice(1), ber = S.wissen.bereiche;
  return `<section class="platte sb-fehlt" data-thema="${esc(thema)}">
    <span class="mono">Not in the answers yet</span>
    <h2>Nothing about «${esc(thema)}» yet. <em>What should the chat say?</em></h2>
    <p>When a guest asks, the chat offers to send the question to you. Or write the answer now.</p>
    <div class="sb-fehlt__wege">
      <div class="sb-fehlt__w"><b>Write it now</b>
        <label class="feld"><span>Area</span><select class="sel" id="fe-ber">${ber.map(b => `<option>${esc(b)}</option>`).join('')}${BER_NEU}</select></label>${berNeuFeld('fe-ber')}
        <label class="feld"><span>What the chat should say about «${esc(thema)}»</span><textarea id="fe-text" rows="4" maxlength="5000" placeholder="In ganzen Sätzen, so wie Sie es einem Gast sagen würden."></textarea></label>
        <button class="kn kn--gold" type="button" id="fe-los">Add to the draft<i>${SYM.haken}</i></button></div>
    </div></section>`;
}
function verbindeFehlt() {
  const f = $('.sb-fehlt'); if (!f) return;
  $('#fe-ber').onchange = () => berNeuZeigen('fe-ber');
  const thema = f.dataset.thema;
  $('#fe-los').onclick = async () => {
    const text = $('#fe-text').value.trim(); if (text.length < 2) { $('#fe-text').focus(); return quit('Please write the answer', '', [], true, 3500); }
    const k = $('#fe-los'); k.disabled = true;
    try { const b = berWert('fe-ber'); const d = await api('wissen_eintrag', { bereich: b, titel: thema, text, woerter: thema, bis: null }); S.ue = { ...S.ue, ...d };
      S.such = ''; S.bereich = b; await wissenNeu(); quit('Saved in the draft', `After «Publish» the chat answers questions about «${thema}» with it.`, [['Publish', veroeffentlichenFenster]], false, 6000); } catch (e) { fehler(e); } finally { k.disabled = false; }
  };
}
function nurErgebnis() {   // beim Suchen nur die Treffer neu setzen: Suchfeld und Seite bleiben stehen
  const tmp = document.createElement('div'); tmp.innerHTML = wissenS(true);
  $('#w-ergebnis').replaceWith(tmp.querySelector('#w-ergebnis')); verbindeErgebnis();
}
/* Foto zu einem Eintrag: im Browser auf höchstens 1600 px verkleinert (JPEG), dann hochgeladen; zu klein (unter 600 px) wird gesagt, nicht verweigert */
const FOTO = '<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="1.8" y="3" width="12.4" height="10" rx="1.5"/><circle cx="5.6" cy="6.6" r="1.2"/><path d="m2.5 12 4-4 3 3 2-2 2.5 2.5"/></svg>';
function dateiS() {
  const f = S.neuBild; if (!f) return '';
  return `<span class="wi-d"><img src="${f.vorschau}" alt="" width="40" height="40"><span><b>${esc(f.name)}</b><small>${f.breite} × ${f.hoehe} px${f.klein ? ' · small photo' : ''}</small></span><button type="button" data-weg aria-label="Remove ${esc(f.name)}">${ZU}</button></span>`;
}
function verkleinere(datei) {
  return new Promise((ok, nein) => {
    if (!/^image\/(jpeg|png|webp|gif|heic|heif|avif)$/.test(datei.type || '') && !/\.(jpe?g|png|webp|gif|heic|avif)$/i.test(datei.name || '')) return nein(new Error('PHOTO · «' + datei.name + '» is not a photo. Please choose a JPG, PNG or WebP photo.'));
    const u = URL.createObjectURL(datei), im = new Image();
    im.onload = () => { const m = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
      c.width = Math.round(im.naturalWidth * m); c.height = Math.round(im.naturalHeight * m); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
      const d = c.toDataURL('image/jpeg', 0.86); ok({ daten: d, vorschau: d, breite: c.width, hoehe: c.height, klein: Math.max(im.naturalWidth, im.naturalHeight) < 600 }); };
    im.onerror = () => { URL.revokeObjectURL(u); nein(new Error('PHOTO · «' + datei.name + '» cannot be opened as a photo. Please choose a JPG, PNG or WebP photo.')); };
    im.src = u;
  });
}
async function fotoDazu(datei, wo) {
  try {
    const v = await verkleinere(datei);
    const d = await api('bild', { daten: v.daten });
    const f = { name: datei.name.replace(/\.\w+$/, '') + '.jpg', id: d.bild, ...v };
    if (v.klein) quit('Small photo', `It is only ${v.breite} px wide. It works, but it may look soft in the chat.`, [], false, 6000);
    return f;
  } catch (e) { fehler(e); return null; }
  finally { if (wo) wo.value = ''; }
}
function verbindeNeu() {
  const feld = $('#w-feld'), t = $('#w-text'), ti = $('#w-titel');
  const hoehe = () => { t.style.height = 'auto'; t.style.height = Math.min(Math.max(t.scrollHeight, 96), 320) + 'px'; };
  t.oninput = () => { S.neuText = t.value; hoehe(); ENTWURF.neu(); }; hoehe();
  ti.oninput = () => { S.neuTitel = ti.value; ENTWURF.neu(); };
  $('#w-ber').onchange = e => { if (e.target.value !== '__neu') S.neuBer = e.target.value; berNeuZeigen('w-ber'); };
  const zeige = () => { $('#w-dateien').innerHTML = dateiS(); const x = $('#w-dateien [data-weg]'); if (x) x.onclick = () => { S.neuBild = null; zeige(); }; };
  zeige();
  $('#w-bild').onclick = () => $('#w-datei-bild').click();
  $('#w-datei-bild').onchange = async e => { const d = e.target.files[0]; if (!d) return; const f = await fotoDazu(d, e.target); if (f) { S.neuBild = f; zeige(); } };
  feld.ondragover = e => { e.preventDefault(); feld.classList.add('zieht'); };
  feld.ondragleave = e => { if (!feld.contains(e.relatedTarget)) feld.classList.remove('zieht'); };
  feld.ondrop = async e => { e.preventDefault(); feld.classList.remove('zieht'); const d = e.dataTransfer.files[0]; if (d) { const f = await fotoDazu(d); if (f) { S.neuBild = f; zeige(); } } };
  $('#w-los').onclick = async () => {
    const titel = ti.value.trim(), text = t.value.trim();
    if (titel.length < 2) { ti.focus(); return quit('Please write a title', 'The way a guest would ask.', [], true, 3500); }
    if (text.length < 2) { t.focus(); return quit('Please write what the chat should know', '', [], true, 3500); }
    const k = $('#w-los'); k.disabled = true;
    try { const b = berWert('w-ber'); const d = await api('wissen_eintrag', { bereich: b, titel, text, bild: S.neuBild ? S.neuBild.id : null, bis: null }); S.ue = { ...S.ue, ...d };
      S.neuTitel = ''; S.neuText = ''; S.neuBild = null; S.bereich = b; ENTWURF.neu(); await wissenNeu(); quit('Saved in the draft', `It is under «${b}». Press «Publish» so guests see it.`, [['Publish', veroeffentlichenFenster]], false, 6000);
    } catch (e) { fehler(e); } finally { if (document.body.contains(k)) k.disabled = false; }
  };
}
function wissenNeu(d) { if (d) S.ue = { ...S.ue, ...d }; return zeichneHalten(); }
async function zeichneHalten() {   // erst alles frisch holen, dann tauschen (nie ein leerer Zwischenstand, in dem ein Klick ins Leere greift), an derselben Stelle bleiben
  const y = scrollY;
  try {
    /* Prüfung 07.12.2026 reception-F28: drei Wege statt vier, «anfragen» bringt den Überblick schon mit */
    const [w, f, a] = await Promise.all([api('wissen'), api('fragen'), api('anfragen')]);
    const u = { ...a }; delete u.anfragen;
    const f0 = S.ue && S.ue.fassung, offen = !$('#fenster').hidden;
    const fassungen = [w.fassung, f.fassung].filter(Number.isInteger);
    S.ue = { ...S.ue, ...u };
    if (offen && typeof f0 === 'number') S.ue.fassung = f0;   // ein Fenster behält die Fassung, aus der sein Inhalt stammt (E21)
    else if (fassungen.length) S.ue.fassung = Math.min(...fassungen);
    S.wissen = w; S.fragen = f.fragen; S.nachgetragen = f.nachgetragen; S.anfragen = a.anfragen; ENTWURF.aufraeumen(S.anfragen.map(x => x.id));
  } catch (e) { fehler(e); }
  rand(); leiste();
  if (S.ansicht === 'wissen' && S.wissen) { $('#ansicht').innerHTML = mitBand(wissenS()); verbindeWissen(); } else await zeichne();
  window.scrollTo(0, y);
}
function posten(id) { return wissenZeilen().find(p => p.id === id); }
async function entwurfAntworten() { const d = await api('entwurf_antworten'); return d.antworten || []; }
function verbindeWissen() {
  /* Die Reiter im Kopf stehen seit dem neuen Look in der Ansicht selbst. Diese Ansicht wird auch ohne zeichne() neu gesetzt (Bereich links gewählt, nach dem Speichern):
     ohne diese Zeile reagierte danach kein Reiter mehr (Abnahme 28.11.2026). */
  $$('#ansicht [data-gehe]').forEach(b => b.onclick = () => gehe(b.dataset.gehe, b.dataset.wahl || ''));
  $('#w-neu').onclick = () => eintragFenster({ bereich: S.bereich && S.bereich !== 'Your answers' ? S.bereich : '' });
  $('#w-probe-auf').onclick = () => { $('#w-probe').scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(() => $('#w-probe').focus(), 350); };
  verbindeNeu(); verbindeKarten();
  $('#w-probe-f').onsubmit = async e => {
    e.preventDefault(); const f = $('#w-probe').value.trim(); if (!f) return $('#w-probe').focus();
    const a = $('#w-antwort'); a.hidden = false;
    try { const r = window.CG_SUCHE.finde(f, await entwurfAntworten());
      a.className = 'wi-antwort' + (r.treffer.length ? '' : ' luecke');
      a.innerHTML = `<span class="mono">${r.treffer.length ? 'The chat answers' : 'The chat has no answer'}</span>${r.treffer.length ? r.treffer.map(x => window.CG_CHAT.antwortHTML(x, 'api/bild?id=')).join('').replace(/api\/bild\?id=bilder\/([0-9a-f]{16})\.jpg/g, 'api/bild?id=$1') : '<p>It would offer to send the question to you.</p>'}${r.treffer.length ? '' : `<button class="kn kn--klein kn--gold" type="button" id="w-probe-luecke">Answer for every guest<i>${PF}</i></button>`}`;
      if (!r.treffer.length) $('#w-probe-luecke').onclick = () => nachtragenFenster({ frage: f, antwort: '' });
    } catch (err) { a.hidden = true; fehler(err); }
  };
  let t = 0;
  $('#w-such').oninput = e => { clearTimeout(t); t = setTimeout(() => { S.such = e.target.value; nurErgebnis(); }, 200); };
  verbindeErgebnis();
}
function verbindeErgebnis() {
  verbindeFehlt();
  $$('[data-neu]').forEach(b => b.onclick = () => b.dataset.neu === 'Your answers' ? nachtragenFenster({ frage: '', antwort: '' }) : eintragFenster({ bereich: b.dataset.neu }));
  $$('.sb-z').forEach(b => b.onclick = () => zeileFenster(posten(b.dataset.id)));
  $$('.sb-i').forEach(b => b.onclick = () => { S.bereich = b.dataset.bereich; const warSuche = !!S.such; if (S.such) S.such = '';
    /* Bereich wechseln, ohne nach oben zu springen (Robert 05.12.2026: «dann werde ich immer wieder nach oben gedrückt»): Seitenhöhe halten, bis getauscht ist,
       dann an den Anfang der Liste (unter den Kopf), nie höher; die Liste links behält ihre Stelle */
    const A = $('#ansicht'), y0 = scrollY, sb0 = $('.sb').getBoundingClientRect().top + scrollY, idx = $('.sb-idx'), iy = idx ? idx.scrollTop : 0;
    A.style.minHeight = A.offsetHeight + 'px';
    /* Prüfung 07.12.2026 reception-F56: nur die Liste der Bereiche wird getauscht; Kopf mit Foto, Eingabe und Test bleiben stehen (nach einer Suche wie bisher alles,
       weil dann das Suchfeld leer wird und die Vorschläge wiederkommen) */
    if (warSuche) { A.innerHTML = mitBand(wissenS()); verbindeWissen(); } else nurErgebnis();
    const ni = $('.sb-idx'); if (ni) ni.scrollTop = iy;
    const kopfH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--kopf')) || 0;
    const ziel = Math.min(y0, Math.max(0, sb0 - kopfH - 24));
    window.scrollTo({ top: ziel, behavior: 'instant' });
    requestAnimationFrame(() => { A.style.minHeight = ''; if (Math.abs(scrollY - ziel) > 2) window.scrollTo({ top: ziel, behavior: 'instant' }); }); });
}
/* Eine Zeile öffnen: lesen, ändern, ausblenden, «Valid until» */
function zeileFenster(p) {
  if (p.typ === 'antwort') return nachtragenFenster(p.x);
  if (p.typ === 'eintrag') return eintragFenster(p.e);
  const f = p.z, t = S.wissen.team[f.fid] || {}, kl = karteZeilen(p.angabe);
  /* Listen (Gerichte, Getränke mit Preis): jede Zeile einzeln, «Add a line» und Entfernen je Zeile (Robert 05.12.2026: hinzufügen, wo es fehlt) */
  const kZeile = (x = '') => { const i = x.lastIndexOf(': '), n = i > 0 ? x.slice(0, i) : x, w = i > 0 ? x.slice(i + 2) : '';
    return `<div class="sb-ker"><input class="sb-ker__n" value="${esc(n)}" maxlength="200" placeholder="Name" aria-label="Name"><input class="sb-ker__p" value="${esc(w)}" maxlength="120" placeholder="Price, e.g. 390 €" aria-label="Price">
      <button class="rund sb-ker__weg" type="button" data-tip="Entfernen" aria-label="Remove this line">${SYM.korb}</button></div>`; };
  fenster(`<span class="mono sb-fk re-gl-r">${glieder([esc(p.bereich), esc(p.gruppe)])}</span><h2>${paar(esc(p.was))}</h2>
    ${kl ? `<div class="feld sb-ked"><span>The chat says</span><input id="f-kkopf" value="${esc(kl.kopf.join(' '))}" maxlength="300" placeholder="e.g. On the menu:" aria-label="First line">
      <div class="sb-ked__l" id="f-kl">${kl.l.map(kZeile).join('')}</div>
      <button class="kn kn--linie kn--klein sb-ked__dazu" type="button" id="f-kdazu">Add a line<i><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3 8h10"/></svg></i></button>
      <textarea id="f-angabe" hidden>${esc(p.angabe)}</textarea></div>`
    : `<label class="feld"><span>The chat says</span><textarea id="f-angabe" rows="3" maxlength="5000">${esc(p.angabe)}</textarea></label>`}
    <div class="sb-beleg"><span class="mono">As it is written in ${esc(f.quelle)}</span><p>«${esc(f.beleg)}»</p>${(f.mehr || []).map(m => `<p>«${esc(m)}»</p>`).join('')}</div>
    <div class="wi-fz">${bisFeld('f-bis', t.bis)}<label class="schalter-z schalter-z--feld"><input type="checkbox" id="f-aus"${t.aus ? ' checked' : ''}> <span>Hidden: the chat does not say this</span></label></div>
    ${p.geaendert ? `<p class="sb-hinweis">Changed ${esc(datum(p.zeit))}. Before: «${esc(kurz(p.orig))}»</p>` : ''}${p.abgelaufen ? `<p class="sb-hinweis">Expired on ${esc(datum(p.bis))}: the chat no longer says this.</p>` : ''}
    <div class="fenster__kn sb-kn">${p.geaendert || t.aus || t.bis ? '<button class="link" type="button" id="f-zurueck">As on the website</button>' : ''}
      <span></span><button class="link" type="button" data-zu>Cancel</button><button class="kn kn--gold" type="button" id="f-los">Save<i>${SYM.haken}</i></button></div>`, true,
  async () => fakt({ angabe: $('#f-angabe').value, bis: $('#f-bis').value || null, aus: $('#f-aus').checked }, 'Saved in the draft'));
  const z = $('#f-zurueck'); if (z) z.onclick = () => fakt({ zurueck: true }, 'Back as on the website');
  async function fakt(d, titel) {
    const k = $('#f-los'); if (k) k.disabled = true;
    try { const r = await api('wissen_fakt', { fid: f.fid, ...d }); S.ue = { ...S.ue, ...r }; fensterZu(); await wissenNeu(); quit(titel, 'Press «Publish» so guests see it.', [['Publish', veroeffentlichenFenster]], false, 6000); }
    catch (e) { fehler(e); if (k && document.body.contains(k)) k.disabled = false; }
  }
  if (kl) {
    const sync = () => { const z = $$('#f-kl .sb-ker').map(r => { const n = $('.sb-ker__n', r).value.trim(), w = $('.sb-ker__p', r).value.trim(); return n ? '- ' + n + (w ? ': ' + w : '') : ''; }).filter(Boolean);
      const k = $('#f-kkopf').value.trim(); $('#f-angabe').value = (k ? k + '\n' : '') + z.join('\n'); };
    const verbinde = () => { $$('#f-kl .sb-ker__weg').forEach(b => b.onclick = () => { b.closest('.sb-ker').remove(); sync(); }); };
    $('.sb-ked').addEventListener('input', sync);
    $('#f-kdazu').onclick = () => { $('#f-kl').insertAdjacentHTML('beforeend', kZeile()); verbinde(); const r = $('#f-kl').lastElementChild; $('.sb-ker__n', r).focus(); };
    verbinde();
    setTimeout(() => { const r = $('#f-kl .sb-ker__n'); if (r) r.focus(); }, 60);
    return;
  }
  const wachse = () => { const t = $('#f-angabe'); if (!t) return; t.style.height = 'auto'; t.style.height = (t.scrollHeight + 2) + 'px'; };
  wachse(); const ta = $('#f-angabe'); if (ta) ta.addEventListener('input', wachse);
  setTimeout(() => { wachse(); const t = $('#f-angabe'); if (t) { t.focus(); t.setSelectionRange(0, 0); t.scrollTop = 0; } }, 60);
}
function eintragFenster(e) {
  const bereiche = S.wissen.bereiche;
  let bildNeu = e.bild ? { id: e.bild, vorschau: 'api/bild?id=' + e.bild, name: 'Photo', breite: '', hoehe: '' } : null;
  fenster(`<h2>${e.wid ? 'Change the <em>line.</em>' : 'Add a <em>line.</em>'}</h2>
    <p>What the chat should know: a new opening time, a special, an event. It goes into the draft; after «Publish» the chat answers with it.</p>
    <div class="wi-fz"><label class="feld"><span>Area</span><select class="sel" id="f-ber">${bereiche.map(b => `<option${(e.bereich || 'Events') === b ? ' selected' : ''}>${esc(b)}</option>`).join('')}${BER_NEU}</select></label>
      ${bisFeld('f-bis', e.bis)}</div>${berNeuFeld('f-ber')}
    <label class="feld"><span>Title</span><input id="f-titel" value="${esc(e.titel || '')}" maxlength="200" placeholder="The way a guest would ask"></label>
    <label class="feld"><span>What the chat should know</span><textarea id="f-text" rows="6" maxlength="5000" placeholder="In ganzen Sätzen, mit Datum, Uhrzeit, Ort und Preis, wenn bekannt.">${esc(e.text || '')}</textarea></label>
    ${woerterFeld('f-woerter', e.woerter)}
    <div class="feld"><span>Photo <small>optional</small></span><div class="wi-foto" id="f-foto"></div><input type="file" id="f-datei" accept="image/*" hidden></div>
    ${e.wid ? `<label class="schalter-z"><input type="checkbox" id="f-aus"${e.aus ? ' checked' : ''}> <span>Hidden: the chat does not use this line</span></label>` : ''}
    <div class="fenster__kn sb-kn">${e.wid ? '<button class="link rot" type="button" id="f-weg">Remove</button><span></span>' : ''}<button class="link" type="button" data-zu>Cancel</button><button class="kn kn--gold" type="button" id="f-los">${e.wid ? 'Save' : 'Add to the draft'}<i>${SYM.haken}</i></button></div>`, true, async () => {
    const k = $('#f-los'); if (k.disabled) return; k.disabled = true;
    try { const b = berWert('f-ber');
      const d = await api('wissen_eintrag', { wid: e.wid || '', bereich: b, titel: $('#f-titel').value, text: $('#f-text').value, woerter: $('#f-woerter').value, bis: $('#f-bis').value || null, bild: bildNeu ? bildNeu.id : null, ...($('#f-aus') ? { aus: $('#f-aus').checked } : {}) });
      S.ue = { ...S.ue, ...d }; fensterZu(); S.bereich = b; await wissenNeu(); quit(e.wid ? 'Saved in the draft' : 'Added to the draft', 'Press «Publish» so guests see it.', [['Publish', veroeffentlichenFenster]], false, 6000);
    } catch (err) { fehler(err); if (document.body.contains(k)) k.disabled = false; }
  });
  const zeigeFoto = () => { $('#f-foto').innerHTML = bildNeu ? `<span class="wi-d"><img src="${esc(bildNeu.vorschau)}" alt="" width="40" height="40"><span><b>${esc(bildNeu.name)}</b><small>${bildNeu.breite ? bildNeu.breite + ' × ' + bildNeu.hoehe + ' px' : 'saved'}</small></span><button type="button" id="f-foto-weg" aria-label="Remove photo">${ZU}</button></span>`
    : `<button class="kn kn--linie kn--klein" type="button" id="f-foto-dazu">Add a photo<i>${FOTO}</i></button>`;
    const w = $('#f-foto-weg'); if (w) w.onclick = () => { bildNeu = null; zeigeFoto(); };
    const dz = $('#f-foto-dazu'); if (dz) dz.onclick = () => $('#f-datei').click(); };
  zeigeFoto();
  $('#f-ber').onchange = () => berNeuZeigen('f-ber');
  $('#f-datei').onchange = async ev => { const d = ev.target.files[0]; if (!d) return; const f = await fotoDazu(d, ev.target); if (f) { bildNeu = f; zeigeFoto(); } };
  const w = $('#f-weg'); if (w) w.onclick = () => entfernen('Remove this line?', 'The chat no longer knows it after «Publish».', async () => { const d = await api('wissen_eintrag_weg', { wid: e.wid }); S.ue = { ...S.ue, ...d }; });
  setTimeout(() => { const t = $(e.wid ? '#f-text' : '#f-titel'); if (t) t.focus(); }, 60);
}

/* ---------- How the chat works (AUFTRAG: Liste «so arbeitet der Chat») ---------- */
function soChat() {
  const u = S.ue, n = wissenZeilen().filter(p => !p.aus && !p.x?.beispiel).length;
  const SCHRITTE = [
    ['A guest asks on the website', 'The chat sits in the corner of every page. The guest types a question or taps one of the suggestions.'],
    ['The chat looks in the answers file', 'The answers are a file on the website. The search runs in the guest’s own browser, without a server and without AI. Nothing is saved.'],
    ['It knows other words and typos', 'It reads «until when», «closing» or «open» at the bar as a question about the bar’s hours, and finds «Lotsensuitte» or «Himmelsleitr» too. You can add more words to any line under «Other ways guests ask».'],
    ['It answers with what is written', 'The chat only says what is in «What the chat knows»: lines from the website and lines you added. It never makes up a price, a time or a name. If a question has a word no line knows, such as «Christmas» or «vegan», the chat does not guess.'],
    ['No answer: the guest can send the question to you', 'Name and contact are optional and marked that way. Without a contact the question still reaches you, without a name.'],
    ['You see it here', 'Every sent question is under «Questions». With a contact it is also in the «Inbox», where you can write a personal reply and copy it.'],
    ['You write the answer once', '«Answer for every guest» puts it into the draft. You can give it an end date («Valid until») or hide it later.'],
    ['«Publish» writes the answers file again', 'Only the answers file changes. From then on the chat gives your answer to every guest who asks. Earlier versions stay under «Earlier versions» and can come back into the draft.']];
  return kopf('How the chat works', 'From a question <em>to an answer for everyone.</em>',
    'What happens between a guest’s question and your answer, step by step. The chat on the website has no AI and costs nothing per question.') +
    `<div class="re-zahlen platte"><div><b>${u.stand_zeit ? u.antworten : 0}</b><span>answers on the website</span></div><div><b>${n}</b><span>answers in the draft</span></div><div><b>${u.entwurf}</b><span>changes wait for «Publish»</span></div><div><b>${u.ohne_antwort}</b><span>questions without answer</span></div></div>
    <ol class="platte so-chat">${SCHRITTE.map(([t, s], i) => `<li><span class="so-chat__n mono">${String(i + 1).padStart(2, '0')}</span><div><b>${esc(t)}</b><p>${esc(s)}</p></div></li>`).join('')}</ol>
    <div class="so-chat__kn"><button class="kn kn--gold" type="button" id="so-probe">Try the chat<i>${SYM.chat}</i></button><a class="kn kn--linie" href="chat/probe.html" target="_blank" rel="noopener">The chat as on the website<i>${PF}</i></a></div>`;
}

/* ---------- Before, after · Earlier versions · Publish (R08, R12, R14) ---------- */
const unterschiedFrage = x => x.id === 'karten' ? 'Vorschläge im Chat' : x.frage;
async function vorherNachher() {
  try {
    const d = await api('unterschiede');
    const ART_T = { neu: 'Neu', geaendert: 'Changed', weg: 'Removed or hidden' };
    fenster(`<span class="mono">Draft</span><h2>Before, <em>after.</em></h2><p>${d.liste.length ? mal(d.liste.length, 'One answer changes', 'answers change') + ' when you publish.' : 'The draft is the same as the website.'}</p>
      <div class="ae-liste">${d.liste.map(x => {
        const stand = text => x.id === 'karten' && text === 'none' ? 'Keine Vorschläge' : esc(kurz(gueltigDe(text) || '–'));
        return `<div class="ae"><span class="mono">${esc(ART_T[x.art] || x.art)}</span>
          <div class="vor"><small data-sprache-nicht>Vorher · ${esc(unterschiedFrage(x))}</small><span data-sprache-nicht>${stand(x.vorher)}</span></div>
          <div class="nach"><small>After</small><span data-sprache-nicht>${stand(x.nachher)}</span></div><div class="ae__kn"></div></div>`;
      }).join('')}</div>
      <div class="fenster__kn"><button class="link" type="button" data-zu>Close</button>${d.liste.length ? `<button class="kn kn--gold" type="button" id="f-los">Publish<i>${PF}</i></button>` : ''}</div>`, false, () => { fensterZu(); veroeffentlichenFenster(); });
  } catch (e) { fehler(e); }
}
async function fassungen() {
  try {
    const d = await api('verlauf');
    const vl = (vid, b, s, kl = '') => `<div class="vl${kl}"><div><b>${b}</b><span>${s}</span></div><button class="kn kn--klein kn--linie" type="button" data-vid="${esc(vid)}">Put in the draft<i>${PF}</i></button></div>`;
    fenster(`<span class="mono">Earlier versions</span><h2>What was <em>published before.</em></h2><p>Putting a version in the draft changes nothing on the website. Check it, then press «Publish».</p>
      <div class="vl-liste">${d.stand ? vl('stand', 'Now on the website · ' + esc(zeit(d.stand.zeit)), mal(d.stand.zahl, 'one answer', 'answers') + (d.stand.notiz ? ' · ' + esc(d.stand.notiz) : '')) : ''}
      ${d.verlauf.map(v => vl(v.vid, esc(zeit(v.zeit)), mal(v.zahl, 'one answer', 'answers') + (v.notiz ? ' · ' + esc(v.notiz) : ''))).join('')}
      ${!d.stand && !d.verlauf.length ? '<p class="leise">Nothing published yet.</p>' : ''}
      ${vl('ursprung', 'Original state', mal(d.ursprung, 'one answer', 'answers') + ' from the website, without your changes', ' vl--ursprung')}</div>
      <div class="fenster__kn"><button class="link" type="button" data-zu>Close</button></div>`);
    const knoepfe = $$('#fenster [data-vid]');
    knoepfe.forEach(b => b.onclick = async () => {
      knoepfe.forEach(k => k.disabled = true);
      try { const r = await api('zurueckholen', { vid: b.dataset.vid }); S.ue = { ...S.ue, ...r }; if (b.isConnected) fensterZu(); rand(); leiste(); await zeichneHalten();
        quit('In the draft', 'The website is unchanged until you press «Publish».', [['Before, after', vorherNachher]], false, 8000); } catch (e) { knoepfe.forEach(k => k.disabled = false); fehler(e); }
    });
  } catch (e) { fehler(e); }
}
async function veroeffentlichenFenster() {
  if (nurTextOffen()) return quit('Save first', 'Your personal reply has changes that are not saved.', [], true, 5000);
  const fassung = S.ue?.fassung;
  let d; try { d = await api('unterschiede'); } catch (e) { return fehler(e); }
  if (!d.liste.length && S.ue.stand_zeit) return quit('Nothing changed, nothing published.', '', [], false, 4000);
  fenster(`<span class="mono">Publish</span><h2>Give the chat <em>its new answers.</em></h2>
    <p>${d.liste.length ? mal(d.liste.length, 'One answer changes', 'answers change') : 'The first publishing'}. Only the answers file of the chat is written; the website pages stay as they are.</p>
    ${d.liste.length ? `<ul class="pub-liste">${d.liste.slice(0, 8).map(x => `<li><span class="mono">${{ neu: 'Neu', geaendert: 'Changed', weg: 'Removed' }[x.art]}</span><span data-sprache-nicht>${esc(unterschiedFrage(x))}</span></li>`).join('')}${d.liste.length > 8 ? `<li class="leise">and ${d.liste.length - 8} more</li>` : ''}</ul>` : ''}
    <label class="feld"><span>Note <small>optional, for «Earlier versions»</small></span><input id="f-notiz" maxlength="300" placeholder="e.g. New answer about wifi"></label>
    <ol class="schritte" id="f-schritte" hidden><li>Check the answers</li><li>Write the answers file</li><li>Check it byte for byte</li><li>Keep the old version</li></ol>
    <div class="fenster__kn"><button class="link" type="button" data-zu>Cancel</button><button class="kn kn--gold" type="button" id="f-los">Publish now<i>${PF}</i></button></div>`, true, async () => {
    const k = $('#f-los'); if (k.disabled) return; k.disabled = true;
    const notiz = $('#f-notiz').value;
    const sl = $('#f-schritte'); sl.hidden = false; const li = $$('li', sl);
    li.forEach((x, i) => setTimeout(() => { li.forEach((y, j) => { y.classList.toggle('fertig', j < i); y.classList.toggle('jetzt', j === i); }); }, i * 220));
    try {
      const echt = await echtListe().catch(() => null);   // Liste ECHT der Chat-Suche aus den neuen Antworten (online baut der Worker sie nicht selbst)
      if (!k.isConnected) return;
      const r = await api('veroeffentlichen', { notiz, fassung, ...(typeof echt === 'string' ? { echt } : {}) });
      await new Promise(ok => setTimeout(ok, li.length * 220));
      li.forEach(y => { y.classList.add('fertig'); y.classList.remove('jetzt'); });
      S.ue = { ...S.ue, ...r }; rand(); leiste();
      setTimeout(() => {
        if (k.isConnected) fensterZu();
        const nurBrowser = window.RE_OHNE?.an;
        quit(nurBrowser ? 'Saved in this browser' : 'It is online.',
          nurBrowser ? 'The website chat keeps its published answers.' : 'The chat now answers with ' + mal(r.zahl, 'one answer.', 'answers.'),
          [['Try the chat', probe]], false, 8000);
        if (S.ansicht === 'wissen' || S.ansicht === 'chat' || S.ansicht === 'start') zeichneHalten();
      }, 500);
    } catch (e) { li.forEach(y => y.classList.remove('jetzt')); k.disabled = false; fehler(new Error(String(e.message || e).replace(/^([A-ZÄÖÜ-]+ · )?/, (m, a) => (a || 'SERVER · ')) + (/unchanged/.test(e.message) ? '' : ' Not published. The website is unchanged.'))); }
  });
}

/* Liste ECHT der Chat-Suche (reception-F70, online): dieselbe Regel wie _bau/echt_bau.js, im Browser des Werkzeugs vor «Publish» gebaut.
   Wörterbuch: studio/woerterbuch.txt (Kopie von _bau/woerterbuch.txt) und die Wörter der Antworten, die gerade veröffentlicht werden (wie woerterbuch_bau.py).
   Stichwörter: die Antworten des Entwurfs (wie der Chat sie nach «Publish» liest) und die Wortfamilien aus chat/suche.js. Der Server am Rechner baut die Liste
   weiter selbst mit node; der Worker setzt die mitgeschickte Liste in chat/suche.js ein. */
async function echtListe() {
  const SU = window.CG_SUCHE; if (!SU || !SU.woerter) return null;
  const [src, wb, ea] = await Promise.all([
    fetch('chat/suche.js', { cache: 'no-store' }).then(r => r.ok ? r.text() : Promise.reject(new Error(r.status))),
    fetch('studio/woerterbuch.txt', { cache: 'no-store' }).then(r => r.ok ? r.text() : Promise.reject(new Error(r.status))),
    api('entwurf_antworten')]);
  const A = ea.antworten || [], keys = new Set(), wort = /[a-z]{7,}/g, liste = new Set(wb.split(/\r?\n/).map(w => w.trim().toLowerCase()).filter(Boolean));
  const strings = x => typeof x === 'string' ? [x] : Array.isArray(x) ? x.flatMap(strings) : x && typeof x === 'object' ? Object.keys(x).filter(k => k[0] !== '_').flatMap(k => strings(x[k])) : [];
  strings(ea).forEach(t => { if (!/^(https?:|\/|b\d\d)/.test(t)) (t.toLowerCase().match(wort) || []).forEach(w => liste.add(w)); });
  A.forEach(a => SU.woerter([a.frage, a.antwort, a.bereich, (a.woerter || []).join(' ')].join(' '), true).forEach(w => keys.add(w)));
  const fam = src.match(/var FAMILIEN = \[([\s\S]*?)\];/); if (!fam) return null;
  fam[1].replace(/'/g, ' ').split(/\s+/).forEach(w => { if (w) keys.add(SU.woerter(w, true)[0] || w); });
  const GEWOLLT = new Set(['neighborhood', 'neighborhoods', 'neighbourhoods']);
  const osa = (a, b) => {
    const d = []; for (let i = 0; i <= a.length; i++) d[i] = [i]; for (let j = 0; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
  };
  const K = [...keys].filter(k => k && k.length >= 6), aus = new Set();
  for (const w of [...liste].filter(w => /^[a-z]{7,}$/.test(w))) {
    if (GEWOLLT.has(w)) continue;
    const st = SU.woerter(w, true)[0] || w;
    for (const x of [w, st]) {
      if (x.length < 7 || keys.has(x)) continue;
      if (K.some(k => x.slice(0, 2) === k.slice(0, 2) && Math.abs(x.length - k.length) <= 2 && osa(x, k) <= (Math.min(x.length, k.length) >= 10 ? 2 : 1))) { aus.add(w); break; }
    }
  }
  return [...aus].sort().join(' ') + ' ';
}

/* ---------- Try the chat: das Chatfenster wie auf dem Handy, mit dem Entwurf (chat/suche.js, wie die Website) ---------- */
function probe() {
  const ausloeser = document.activeElement;
  let o = $('#probe');
  if (!o) { o = document.createElement('div'); o.id = 'probe'; o.className = 'probe'; document.body.appendChild(o); }
  const K = S.wissen && Array.isArray(S.wissen.karten) ? S.wissen.karten.map(k => [k.titel, k.zeile, k.frage]) : (window.CG_CHAT && window.CG_CHAT.KARTEN) || [];
  o.innerHTML = `<div class="probe__k" role="dialog" aria-modal="true" aria-label="Try the chat">
      <aside class="probe__links">
        <button class="rund probe__zu" type="button" aria-label="Close">${ZU}</button>
        <span class="mono">Try the chat</span>
        <h2>How a guest <em>asks.</em></h2>
        <p>The chat as guests see it on their phone, with your draft: what you saved shows here before «Publish». Tap a question or write your own.</p>
        <div class="probe__fragen">${K.map(k => `<button type="button" data-frage="${esc(k[2])}"><i>${SYM.chat}</i><span>${esc(k[2])}</span></button>`).join('')}</div>
        <p class="probe__klein">When the chat has no answer, it offers to send the question to you. Sent from here, it lands in the inbox as an example.</p>
        <div class="probe__kn"><button class="kn kn--gold" type="button" id="probe-eingang">${S.ansicht === 'eingang' ? 'Back to the inbox' : 'Open the inbox'}<i>${PF}</i></button></div>
      </aside>
      <div class="probe__rechts"><div class="ws-handy" aria-label="${RH.name ? 'Chat of ' + esc(RH.name) : 'Chat'}">
        <header class="ws-handy__kopf">${ZEICHEN}<div><b>Ask us</b>${RH.name ? `<small>${esc(RH.name)}</small>` : ''}</div></header>
        <div class="ws-handy__l" id="probe-l" aria-live="polite"><p class="ws-bl ws-bl--haus">Hi. What would you like to know?</p></div>
        <form class="ws-handy__feld" id="probe-form"><textarea id="probe-t" rows="1" maxlength="600" placeholder="Ihre Frage" aria-label="Ihre Frage"></textarea><button class="rund" type="submit" aria-label="Send">${PF}</button></form>
      </div></div>
    </div>`;
  o.hidden = false; document.documentElement.classList.add('probe-offen');
  const liste = $('#probe-l', o), feld = $('#probe-t', o);
  let antworten = null;
  const blase = (html, wer) => { const p = document.createElement('div'); p.className = 'ws-bl ws-bl--' + wer; p.setAttribute('dir', 'auto'); p.innerHTML = html; liste.appendChild(p); liste.scrollTop = liste.scrollHeight; return p; };
  const weiter = (nach, q) => {
    $$('.ws-weiter', liste).forEach(x => x.remove());
    const f = document.createElement('form'); f.className = 'ws-weiter'; f.noValidate = true;
    f.innerHTML = `<b>Send to the house</b><label><span>Name <em>optional</em></span><input name="name" maxlength="120"></label><label><span>Phone or email <em>optional</em></span><input name="kontakt" maxlength="160"></label><button class="kn kn--klein kn--gold" type="submit">Send to the house<i>${PF}</i></button><p class="ws-fehler" hidden></p>`;
    nach.after(f); liste.scrollTop = liste.scrollHeight;
    f.onsubmit = async e => { e.preventDefault(); const kn = $('button', f); kn.disabled = true;
      try { await api('formular', { frage: q, name: f.elements.name.value, kontakt: f.elements.kontakt.value, seite: '/tide-werkbank/werkzeuge/index.html', probe: true });
        const p = document.createElement('p'); p.className = 'ws-bl ws-bl--haus'; p.textContent = 'Thank you. Your question is with the house. (Example: it is in the inbox, marked as example.)'; f.replaceWith(p); S.anfragen = null; S.fragen = null;
      } catch (x) { const fe = $('.ws-fehler', f); fe.hidden = false; fe.textContent = String(x.message || x).replace(/^[A-ZÄÖÜ-]+ · /, ''); kn.disabled = false; liste.scrollTop = liste.scrollHeight;   /* der Hinweis steht unter dem Knopf: ganz ins Bild (Abnahme 28.11.2026) */ } };
  };
  const frage = async t => {
    t = String(t || '').trim(); if (!t) return;
    blase('<p data-sprache-nicht>' + esc(t) + '</p>', 'gast'); feld.value = '';
    try {
      if (!antworten) antworten = await entwurfAntworten();
      const r = window.CG_SUCHE.finde(t, antworten);
      if (r.treffer.length) blase(r.treffer.map(x => window.CG_CHAT.antwortHTML(x, 'api/bild?id=')).join('').replace(/api\/bild\?id=bilder\/([0-9a-f]{16})\.jpg/g, 'api/bild?id=$1'), 'haus ws-bl--antw');
      else weiter(blase('<p>I don’t have an answer to that yet. Do you want to send your question to the house?</p>', 'haus'), t);
    } catch (e) { blase('<p>No connection to the answers.</p>', 'haus'); }
    liste.scrollTop = liste.scrollHeight;
  };
  $('#probe-form', o).onsubmit = e => { e.preventDefault(); frage(feld.value); };
  feld.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); frage(feld.value); } };
  $$('.probe__fragen [data-frage]', o).forEach(b => b.onclick = () => frage(b.dataset.frage));
  const zu = () => {
    o.hidden = true; o.innerHTML = ''; document.documentElement.classList.remove('probe-offen'); document.removeEventListener('keydown', taste);
    if (ausloeser?.isConnected) ausloeser.focus({ preventScroll: true });
  };
  const taste = e => { if (e.key === 'Escape' && !o.hidden) zu(); };   // auch aus dem Eingabefeld (dort steht der Zeiger beim Öffnen, reception-F12)
  $('.probe__zu', o).onclick = zu;
  o.onclick = e => { if (e.target === o) zu(); };
  $('#probe-eingang').onclick = () => { zu(); S.anfragen = null; S.fragen = null; frisch(); gehe('eingang'); };
  document.addEventListener('keydown', taste);
  $('.probe__zu', o).focus({ preventScroll: true });
  setTimeout(() => feld.focus({ preventScroll: true }), 300);
}

/* ---------- Fenster ---------- */
let fensterAusloeser = null;
function fenster(html, schmal = false, los = null) {
  const f = $('#fenster');
  if (f.hidden) fensterAusloeser = document.activeElement;
  $('#meldung').replaceChildren();
  f.innerHTML = `<div class="fenster__k${schmal ? ' schmal' : ''}" role="dialog" aria-modal="true" aria-labelledby="re-fenster-titel"><button class="rund fenster__zu" type="button" data-zu aria-label="Close">${ZU}</button>${html}</div>`;
  $('h2', f).id = 're-fenster-titel';
  f.hidden = false;
  $$('[data-zu]', f).forEach(b => b.onclick = fensterZu);
  f.onclick = e => { if (e.target === f) fensterZu(); };
  if (los && $('#f-los')) $('#f-los').onclick = los;
  ENTWURF.fensterAuf(f);
  $('.fenster__zu', f).focus({ preventScroll: true });
}
function fensterZu() {
  ENTWURF.fensterWeg(); $('#fenster').hidden = true; $('#fenster').innerHTML = '';
  if (fensterAusloeser?.isConnected) fensterAusloeser.focus({ preventScroll: true });
  fensterAusloeser = null;
}
document.addEventListener('keydown', e => {
  if (e.key === 'Tab') {
    const dialog = $('#probe:not([hidden]) [role="dialog"]') || $('#fenster:not([hidden]) [role="dialog"]');
    if (dialog) {
      // Der Kalender und die Auswahl liegen wegen ihrer festen Position ausserhalb des Fensters.
      const auswahl = $('.ws-wahl[aria-expanded="true"]', dialog) && $('.ws-wahl__l');
      const felder = $$('a[href], button, input, select, textarea, [tabindex]', auswahl || dialog).filter(x =>
        x.tabIndex >= 0 && !x.matches(':disabled') && x.getClientRects().length && getComputedStyle(x).visibility === 'visible');
      const aktiv = felder.indexOf(document.activeElement);
      const naechstes = e.shiftKey ? (aktiv <= 0 ? felder.length - 1 : aktiv - 1) : (aktiv + 1) % felder.length;
      e.preventDefault();
      felder[naechstes]?.focus();
    }
  }
  if (e.key === 'Escape' && !$('#fenster').hidden) fensterZu();
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {   // Cmd/Ctrl+S speichert (R09): im Fenster «Save», sonst die persönliche Antwort
    e.preventDefault();
    if ($('#probe:not([hidden])')) return;
    if (!$('#fenster').hidden) {
      $('#fenster #f-los:not(.kn--gefahr)')?.click();
      return;
    }
    const a = S.anfragen && S.anfragen.find(x => x.id === S.wahl); if (a && $('#e-text')) antwortSichern(a);
  }
});

/* ---------- Start ---------- */
(async function () {
  /* Nach 12 s ohne Antwort zeigt sich die Tafel «does not start». Kommt die Antwort danach doch, startet das Werkzeug und die Tafel geht weg
     (Abnahme 28.11.2026, wie Sticker editor c9b45579; vorher blieb das Werkzeug dann stehen). */
  try { rand(); } catch (e) { /* die Seitenleiste steht sofort da, ihre Zahlen kommen mit den Daten */ }
  /* Startfehler meldet die Wache (ts-sicher.js); die Tür von Guests sagt «does not start» (reception-F27) */
  try { if (window.TS_SICHER && TS_SICHER.wache) TS_SICHER.wache({ tuer: () => { const t = $('#tuer'); return t && !t.hidden && t.offsetHeight ? t.textContent.replace(/\s+/g, ' ').trim() : ''; }, zuruecksetzen: () => { ohneLaden().then(da => { if (da) RE_OHNE.zuruecksetzen(); }); } }); } catch (e) { /* */ }
  /* Antwortet der Server-Teil 8 s lang nicht, startet Guests mit den Wegen im Browser (ohne-server.js), statt die Tür zu zeigen (Regel R25) */
  const tuer = m => { $('#tuer').hidden = false; $('#tuer-t').textContent = m; };
  const ersterStand = () => new Promise((ok, nein) => {
    let fertig = false;
    const ablauf = setTimeout(() => tuer('The server part does not answer.'), 12000);
    const weg = setTimeout(async () => {
      if (!(await ohneLaden()) || fertig || RE_OHNE.an || !RE_OHNE.moeglich()) return;
      RE_OHNE.einschalten(); ohneHinweis();
      api('ueberblick').then(ankunft, ausfall);
    }, 8000);
    function abschluss() { fertig = true; clearTimeout(ablauf); clearTimeout(weg); }
    function ankunft(d) { if (!fertig) { abschluss(); ok(d); } }
    function ausfall(e) { if (!fertig) { abschluss(); nein(e); } }
    api('ueberblick').then(ankunft, ausfall);
  });
  try { S.ue = await ersterStand(); }
  catch (e) {
    tuer(/^CONNECTION · /.test(e.message || '') ? 'No connection to the server part. Please reload in a moment.' : String(e.message || e).replace(/^[A-ZÄÖÜ]+ · /, ''));
    /* reception-N1: die Tür bleibt, solange der Server-Teil gestört ist (die Wache von ts-sicher meldet sie); alle 10 s wird nachgefragt, antwortet er wieder, lädt Guests neu */
    const nach = () => fetch('api/ueberblick', { cache: 'no-store' }).then(r => r.ok && /json/i.test(r.headers.get('content-type') || '') ? location.reload() : setTimeout(nach, 10000), () => setTimeout(nach, 10000));
    setTimeout(nach, 10000);
    return;
  }
  $('#tuer').hidden = true;
  const h = location.hash.slice(1);
  /* Jeder Besuch beginnt am Anfang (Robert 05.12.2026: «dann bin ich wieder ganz am Anfang … es verstellt sich immer wieder alles zurück», Vorlage Sticker editor 7e4a9346):
     die letzte Ansicht wird nicht mehr gemerkt. Ein Link mit Ansicht (#wissen aus der Anleitung oder dem Control panel) öffnet diese; mit «Zurück» ins Werkzeug
     zurückgekommen, beginnt es bei der Übersicht. */
  const nav = (performance.getEntriesByType('navigation')[0] || {}).type;
  S.ansicht = TITEL[h] && nav !== 'back_forward' ? h : 'start';
  if (h && S.ansicht !== h) history.replaceState(history.state, '', location.pathname + location.search);
  if (!TITEL[S.ansicht]) S.ansicht = 'start';
  S.auftritt = !document.documentElement.classList.contains('nl-zurueck');   // reception-N13: nach Zurück steht der Kopf ohne Auftritt da
  rand(); leiste(); await zeichne();
  // Bei einem Direktlink nach #wissen oder #chat werden einige Vorab-Antworten nicht gebraucht.
  // Spätere Abfragen nach dem Speichern müssen den aktuellen Stand vom Server lesen.
  window.__vorab = {};
  setTimeout(vorEntschluesseln, 1500);
  if (new URLSearchParams(location.search).has('probe')) { history.replaceState(history.state, '', location.pathname + location.hash); probe(); }   /* «Try the chat» in der Leiste von Anleitung und Prüfseite */
  window.addEventListener('hashchange', () => { const z = location.hash.slice(1) || 'start'; if (TITEL[z] && z !== S.ansicht) gehe(z); });
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#so-probe')) probe(); });
  setInterval(async () => {   // alle zwei Minuten nachsehen, ob etwas Neues da ist (E14), ohne die Ansicht zu stören
    try {
      const u = await api('ueberblick');
      if (u.anfragen_gesamt !== S.ue.anfragen_gesamt || u.fragen_gesamt !== S.ue.fragen_gesamt || u.anfragen_neu !== S.ue.anfragen_neu || u.fassung !== S.ue.fassung) {
        S.ue = { ...u, fassung: S.ue.fassung };   // die Fassung des Entwurfs gilt erst, wenn neu gezeichnet ist: ein offenes Fenster schickt sonst die neue Fassung mit seinem alten Inhalt und überschreibt still (E21)
        rand(); leiste();
        if (!$('#e-text') && $('#fenster').hidden && !($('#w-text') && ($('#w-text').value || $('#w-titel').value))) zeichneHalten();
      }
    } catch (e) { /* still */ }
  }, 120000);
})();

/* Nichts geht beim Wechseln oder Verlassen verloren (E17): die persönliche Antwort wird vor jedem Wechsel gesichert, beim Verlassen liegt sie im Entwurf (ENTWURF). */
function nurTextOffen() {
  const tx = $('#e-text'), a = S.anfragen && S.anfragen.find(x => x.id === S.wahl);
  return tx && a && tx.value !== ((a.antwort || {}).text || '') ? { a, text: tx.value } : null;
}
function wartendesSichern() { const o = nurTextOffen(); if (o) antwortSichern(o.a, true); }
/* Verlassen ohne Frage (Robert 06.12.2026, Safari «Soll diese Seite wirklich verlassen werden?»: kein Werkzeug fragt das). Was in diesem Besuch geschrieben und
   noch nicht gespeichert ist, liegt bei jeder Eingabe und beim Verlassen (pagehide) als Entwurf im Browser, über ts-sicher (wirft nie, blockiert nie): die persönliche
   Antwort je Anfrage, «Something new», die Felder eines offenen Fensters. Beim Zurückkommen steht es wieder da, mit «Not saved»; «Save» und «Publish» wie bisher. */
const ENTWURF = (() => {
  let LS = null; try { if (window.TS_SICHER && TS_SICHER.speicher) LS = TS_SICHER.speicher('tide-reception:'); } catch (e) { /* ohne Baustein kein Entwurf */ }
  const K = 'tide-reception:entwurf';   // ts-sicher nimmt den ganzen Schlüssel mit Präfix
  /* Prüfung 07.12.2026 reception-F58 und F59: der Bestand wird einmal gelesen und im Arbeitsspeicher gehalten (früher je Anfrage und je Tastendruck neu
     gelesen und zerlegt); in den Browser-Speicher geht er gesammelt 300 ms nach der letzten Eingabe und sofort beim Verlassen (pagehide, Tab im Hintergrund). */
  let BESTAND = null, schreibUhr = 0;
  const lies = () => { if (BESTAND) return BESTAND; try { const d = JSON.parse((LS && LS.getItem(K)) || '{}'); BESTAND = d && typeof d === 'object' ? d : {}; } catch (e) { BESTAND = {}; } return BESTAND; };
  const ablegen = () => { clearTimeout(schreibUhr); schreibUhr = 0; try { if (!LS || !BESTAND) return; const d = BESTAND, leer = !Object.keys(d.antworten || {}).length && !d.neu && !d.fenster; if (leer) LS.removeItem(K); else LS.setItem(K, JSON.stringify(d)); } catch (e) { /* nie blockieren */ } };
  /* Prüfung 07.12.2026 reception-F41: zwei Fenster überschrieben sich die Entwürfe. Jedes Fenster merkt sich, welche Teile es selbst geändert hat (EIGEN);
     schreibt ein anderes Fenster, kommt dessen Stand über das storage-Ereignis herein und wird mit den eigenen Teilen zusammengeführt, bevor dieses Fenster wieder ablegt. */
  const EIGEN = new Set();
  const schreib = (d, teil) => { BESTAND = d; if (teil) EIGEN.add(teil); if (!schreibUhr) schreibUhr = setTimeout(ablegen, 300); };
  addEventListener('storage', e => {
    if (e.key !== K || e.storageArea !== window.localStorage) return;
    try {
      let fremd = {}; try { fremd = JSON.parse(e.newValue || '{}') || {}; } catch (x) { fremd = {}; }
      const mein = lies(), neu = { ...fremd, antworten: { ...(fremd.antworten || {}) } };
      EIGEN.forEach(t => {
        if (t.startsWith('a:')) { const id = t.slice(2); if ((mein.antworten || {})[id] != null) neu.antworten[id] = mein.antworten[id]; else delete neu.antworten[id]; }
        else if (mein[t] != null) neu[t] = mein[t]; else delete neu[t];
      });
      BESTAND = neu;
    } catch (x) { /* nie blockieren */ }
  });
  /* reception-F40: hat der Browser keinen Platz mehr, sagt das Werkzeug es (der Text lebt dann nur in diesem Fenster, nichts wird geräumt) */
  let VOLL = false;
  addEventListener('ts-sicher-voll', e => { if (!e.detail || e.detail.praefix !== 'tide-reception:' || VOLL) return; VOLL = true;
    const st = $('#e-stand'); if (st && nurTextOffen()) st.textContent = E.vollSatz();
    try { quit('This browser has no room left', 'Unsaved text is only in this window now. Press «Save» before you close it.', [], true, 9000); } catch (x) { /* */ } });
  addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && schreibUhr) ablegen(); });
  const felder = f => $$('textarea, input[type=text], input:not([type])', f).filter(x => x.id);
  const fensterSchluessel = f => { const h = $('h2', f); return (h ? h.textContent : '') + '|' + felder(f).map(x => x.id + '=' + x.defaultValue).join('|'); };
  let fensterK = '';
  const E = {
    /* reception-F42: der Entwurf merkt sich die Fassung der gespeicherten Antwort, auf der er beruht (f); ist die gespeicherte inzwischen neuer, legt er sich nicht darüber */
    antwort(id, text, gespeichert, fassung) { try { const d = lies(); d.antworten = d.antworten || {}; if (text === gespeichert) delete d.antworten[id]; else d.antworten[id] = typeof fassung === 'number' ? { t: text, f: fassung } : text; schreib(d, 'a:' + id); } catch (e) { /* */ } },
    antwortHolen(id) { try { const v = (lies().antworten || {})[id]; return typeof v === 'string' ? v : v && typeof v.t === 'string' ? v.t : null; } catch (e) { return null; } },
    antwortFassung(id) { try { const v = (lies().antworten || {})[id]; return v && typeof v.f === 'number' ? v.f : null; } catch (e) { return null; } },
    /* reception-F43: Entwürfe zu Anfragen, die es nicht mehr gibt (gelöscht), fallen weg */
    aufraeumen(ids) { try { const d = lies(), w = d.antworten || {}, da = new Set(ids); let weg = false; Object.keys(w).forEach(id => { if (!da.has(id)) { delete w[id]; EIGEN.add('a:' + id); weg = true; } }); if (weg) { schreib(d); ablegen(); } } catch (e) { /* */ } },
    vollSatz() { return 'Not saved. This browser has no room left, the text is only in this window. Press «Save reply» or Ctrl+S.'; },
    voll() { return VOLL; },
    neu() { try { const d = lies(); if (S.neuTitel || S.neuText) d.neu = { titel: S.neuTitel || '', text: S.neuText || '' }; else delete d.neu; schreib(d, 'neu'); } catch (e) { /* */ } },
    neuHolen() { try { const n = lies().neu; if (n && !S.neuTitel && !S.neuText) { S.neuTitel = n.titel || ''; S.neuText = n.text || ''; } } catch (e) { /* */ } },
    fensterAuf(f) {
      try {
        fensterK = fensterSchluessel(f);
        const w = lies().fenster;
        if (w && w.k === fensterK) felder(f).forEach(x => { if (typeof w.v[x.id] === 'string' && w.v[x.id] !== x.value) { x.value = w.v[x.id]; x.dispatchEvent(new Event('input', { bubbles: true })); } });
        f.oninput = E.fenster;
      } catch (e) { /* */ }
    },
    fenster() {
      try {
        const f = $('#fenster'); if (!f || f.hidden || !fensterK) return;
        const d = lies(), v = {}; let geaendert = false;
        felder(f).forEach(x => { v[x.id] = x.value; if (x.value !== x.defaultValue) geaendert = true; });
        if (geaendert) d.fenster = { k: fensterK, v }; else if (d.fenster && d.fenster.k === fensterK) delete d.fenster;
        schreib(d, 'fenster');
      } catch (e) { /* */ }
    },
    fensterWeg() { try { const d = lies(); if (d.fenster && d.fenster.k === fensterK) { delete d.fenster; schreib(d, 'fenster'); } fensterK = ''; } catch (e) { /* */ } },
    alles() {
      try {
        const tx = $('#e-text'), a = S.anfragen && S.anfragen.find(x => x.id === S.wahl);
        if (tx && a) E.antwort(a.id, tx.value, (a.antwort || {}).text || '', (a.antwort || {}).fassung || 0);
        const wt = $('#w-titel'), ww = $('#w-text'); if (wt) S.neuTitel = wt.value; if (ww) S.neuText = ww.value; if (wt || ww) E.neu();
        E.fenster();
      } catch (e) { /* */ }
      ablegen();
    },
  };
  E.neuHolen();   // «Something new» steht beim ersten Zeichnen schon im Feld
  addEventListener('pagehide', E.alles);
  return E;
})();
/* Zurück ins Werkzeug: holt der Browser die Seite aus seinem Zwischenspeicher, stünde sie noch so da wie verlassen. Dann frisch laden, an der Übersicht. */
addEventListener('pageshow', e => { if (e.persisted) { try { sessionStorage.setItem('re-zurueck', '1'); } catch (x) { /* */ } history.replaceState(history.state, '', location.pathname + location.search); location.reload(); } });
/* Reiter-Leiste über dem Foto deckend (Robert 05.12.2026: «Ab dem Moment und erst ab dem Moment, wo diese Leiste in das Bild reinragt, möchte ich, dass die Leiste
   nicht mehr transparent ist»; Berichtigung am selben Tag: die deckende Fläche folgt der Form des Fotos, kein senkrechter Schnitt).
   Je Foto, das hinter der Leiste liegt, eine Ebene über dem Foto in dessen Form (Grösse, Rundung, Kreis); darin eine deckende Fläche genau unter der Leiste mit
   deren Rundung. Das Foto-Rechteck beschneidet sie, so ist die Leiste nur dort deckend, wo das Foto hinter ihr liegt. Farbe: --nl-deck-farbe, wie der Grund neben dem Foto.
   Neu bei jeder Grösse, jedem Bereichswechsel und beim Ein- und Ausklappen der Seitenleiste. */
(function () {
  const sicht = e => { const c = getComputedStyle(e), r = e.getBoundingClientRect(); return c.display !== 'none' && c.visibility !== 'hidden' && +c.opacity > 0.05 && r.width > 0 && r.height > 0; };
  /* Ohne Kasten (Robert 05.12.2026, über den Oberchat: «überall ohne Kasten»; Vorlage Print & feed 77af7c76): keine deckende Fläche mehr unter der Leiste,
     das Foto endet an der Oberkante der Reiter-Leiste (nichts scheint durch, Prüfpunkt 45). Je Foto hinter der Leiste: clip-path bis zur Oberkante. */
  /* Foto im Kopf (Robert 05.12.2026: «die Buttons viel zu nah an dem Bild … wo meist abgeschnitten ist, sieht richtig scheiße aus»): das Foto behält seine ganze
     Form mit runden Ecken und endet 20 px über den Reitern (Handy 14 px); darunter nur der Grund. Keine deckende Fläche, keine gerade Schnittkante (Prüfpunkt 45). */
  function decken() {
    document.querySelectorAll('.nl-held').forEach(held => {
      held.querySelectorAll(':scope > .nl-deck').forEach(d => d.remove());
      const fotos = [...held.querySelectorAll('img.nl-held__b')];
      fotos.forEach(f => { f.style.clipPath = ''; f.style.height = ''; f.style.bottom = ''; f.style.borderRadius = ''; });
      const l = held.querySelector('.nl-tabs'); if (!l || !sicht(l)) return;
      const a = l.getBoundingClientRect(), rad = getComputedStyle(held).borderTopLeftRadius || '22px';
      /* senkrecht aus der Lage im Kopf gemessen, ohne laufende Bewegungen (Zoom des Fotos, Gleiten der Reiter): sonst bekam das Foto während des Wechsels
         eine falsche Höhe und sprang danach (06.12.2026) */
      const ty = (getComputedStyle(l).translate || '').split(' ')[1], lt = a.top - (parseFloat(ty) || 0) - held.getBoundingClientRect().top - held.clientTop;
      const start = held.classList.contains('nl-held--start');
      fotos.filter(sicht).forEach(f => {
        const b = f.getBoundingClientRect(), ft = f.offsetTop;
        if (b.right <= a.left || b.left >= a.right || ft >= lt) return;
        if (start) { deck(held, f, l, a, lt); return; }
        const h = Math.max(80, Math.round(lt - ft - (innerWidth <= 700 ? 14 : 20)));
        Object.assign(f.style, { height: h + 'px', bottom: 'auto', borderRadius: rad });
      });
    });
  }
  /* Kopf der Übersicht (Robert 07.12.2026, über den Oberchat: «wieso ist das guest bild nicht voll ?»): das Foto füllt die ganze Kopfkarte, auch hinter den Reitern.
     Die Reiter-Leiste wird deckend: eine Ebene genau in der Lage des Fotos (seine Rundung beschneidet sie), darin die deckende Fläche unter der Leiste mit deren Rundung.
     So liegt die deckende Fläche nur dort, wo Foto ist, nie mit senkrechtem Schnitt (Prüfpunkt 45). */
  function deck(held, f, l, a, lt) {
    const d = document.createElement('div'), i = document.createElement('i'), hr = held.getBoundingClientRect();
    d.className = 'nl-deck'; d.setAttribute('aria-hidden', 'true');
    Object.assign(d.style, { left: f.offsetLeft + 'px', top: f.offsetTop + 'px', width: f.offsetWidth + 'px', height: f.offsetHeight + 'px', borderRadius: getComputedStyle(f).borderRadius });
    const r = Math.min(parseFloat(getComputedStyle(l).borderTopLeftRadius) || 0, a.height / 2);
    Object.assign(i.style, { left: (a.left - hr.left - held.clientLeft - f.offsetLeft) + 'px', top: (lt - f.offsetTop) + 'px', width: a.width + 'px', height: a.height + 'px', borderRadius: r + 'px' });
    d.appendChild(i); f.after(d);
  }
  window.NL_DECKEN = decken;   // zeichneStufen: das Foto bekommt seine Höhe im selben Bild, in dem es eingesetzt wird
  let bald = 0, still = false;
  const spaeter = () => { if (still) return; cancelAnimationFrame(bald); bald = requestAnimationFrame(() => { still = true; decken(); requestAnimationFrame(() => { still = false; }); }); };
  addEventListener('resize', spaeter);
  const an = document.getElementById('ansicht');
  if (an) { new MutationObserver(m => { if (m.some(x => [...x.addedNodes, ...x.removedNodes].some(n => n.nodeType === 1 && !n.classList.contains('nl-deck')))) spaeter(); }).observe(an, { childList: true, subtree: true }); if (window.ResizeObserver) new ResizeObserver(spaeter).observe(an); }
  /* nur Klassen, die die Lage ändern; Klassen, die beim Scrollen wechseln (Leisten weg, tief unten), lösen kein Nachmessen aus (Safari fror ein, Robert 06.12.2026) */
  const BEIM_SCROLLEN = /^(nl-leisten-weg|nl-tief|nl-rand-auf|nl-vt|nl-weg-pause)$/;
  new MutationObserver(ms => { if (ms.some(m => { if (m.attributeName !== 'class') return true; const alt = new Set((m.oldValue || '').split(/\s+/).filter(Boolean)), neu = new Set(document.documentElement.classList); return [...alt, ...neu].some(k => alt.has(k) !== neu.has(k) && !BEIM_SCROLLEN.test(k)); })) spaeter(); }).observe(document.documentElement, { attributes: true, attributeOldValue: true, attributeFilter: ['class', 'data-held'] });
  spaeter();
})();
/* «How a question travels» bewegt (Robert 05.12.2026: «eine richtig geile Animation»). Misst die Mitten der Kreise, legt Linie und wandernde Frage genau darauf,
   startet bei jedem Hereinscrollen neu (wiederkehr.js). */
(function () {
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function messen(w) {
    const fs = [...w.querySelectorAll('.nl-wsf')]; if (fs.length < 2) return;
    const r = w.getBoundingClientRect(), bl = parseFloat(getComputedStyle(w).borderLeftWidth) || 0, bt = parseFloat(getComputedStyle(w).borderTopWidth) || 0;
    const x = fs.map(f => { const b = f.getBoundingClientRect(); return b.left + b.width / 2 - r.left - bl; });
    const b0 = fs[0].getBoundingClientRect(), y = b0.top + b0.height / 2 - r.top - bt;
    x.forEach((v, i) => w.style.setProperty('--x' + (i + 1), v.toFixed(1) + 'px'));
    w.style.setProperty('--wl', x[0].toFixed(1) + 'px'); w.style.setProperty('--ww', (x[x.length - 1] - x[0]).toFixed(1) + 'px'); w.style.setProperty('--wy', y.toFixed(1) + 'px');
  }
  const ANKUNFT = [0.03, 0.18, 0.34, 0.50, 0.66];
  function einrichten(w) {
    if (w.dataset.weg) return; w.dataset.weg = '1'; if (PAUSE) PAUSE.observe(w);
    [...w.querySelectorAll('.nl-ws')].forEach((s, i) => { s.style.setProperty('--k', i); s.style.setProperty('--p', (ANKUNFT[i] * 7).toFixed(2) + 's'); });
    if (!w.querySelector('.nl-wdot')) w.insertAdjacentHTML('beforeend', '<span class="nl-wdot" aria-hidden="true"></span>');
    messen(w);
    if (ruhig) return;
    w.classList.add('nl-weg-an');
    /* Die Linie füllt sich bei jedem Eintritt (Robert 06.12.2026, FLUESSIG.md Punkt 3), runter und hoch, über wiederkehr.js; zurück auf den Anfang erst, wenn
       der Weg ganz aus dem Bild ist. scaleX von links, Dauer 2,1 s wie bisher (im Takt mit den Kreisen, die der Reihe nach aufspringen). */
    /* WebKit zeichnet die erste Ansicht schon, bevor studio/wiederkehr.js (defer, danach) läuft: dann auf den Beobachter warten statt einmal abzuspielen,
       sonst spielt der Weg schon unterhalb des Bilds und kommt beim Scrollen nie wieder (10.12.2026) */
    const k = wk(); if (k) { WEGE.add(w); k.beobachte(w); } else spaeter(w);
  }
  function spaeter(w) {
    let fertig = false;
    const los = () => { if (fertig) return; fertig = true; if (!w.isConnected) return; const k = wk(); if (k) { WEGE.add(w); k.beobachte(w); } else spiel(w); };
    document.addEventListener('DOMContentLoaded', los, { once: true }); setTimeout(los, 1500);
  }
  function spiel(w) { clearTimeout(w.__lauf); w.classList.add('nl-weg-los'); w.__lauf = setTimeout(() => w.classList.add('nl-weg-lauf'), 3300); }
  function zurueck(w) { clearTimeout(w.__lauf); w.classList.remove('nl-weg-los', 'nl-weg-lauf'); }
  const WEGE = new Set(); let WK = null;
  function wk() { if (!WK && window.Wiederkehr) WK = Wiederkehr({ an: spiel, aus: zurueck }); return WK; }
  /* endlose Bewegung nur, solange der Weg im Bild steht (Safari fror ein, Robert 06.12.2026) */
  const PAUSE = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('nl-weg-pause', !e.isIntersecting))) : null;
  function alle() { WEGE.forEach(w => { if (!w.isConnected) { WK.lass(w); WEGE.delete(w); } }); document.querySelectorAll('#ansicht .nl-gweg').forEach(einrichten); }
  const A = document.getElementById('ansicht'); if (A) new MutationObserver(alle).observe(A, { childList: true });
  addEventListener('resize', () => document.querySelectorAll('#ansicht .nl-gweg').forEach(messen));
  document.addEventListener('transitionend', e => { if (e.target.classList && e.target.classList.contains('nl-wsf')) { const w = e.target.closest('.nl-gweg'); if (w) messen(w); } });
  alle();
})();

/* Zahlen der Zahlenleiste zählen hoch (Robert 06.12.2026: «Diese 4 Zahlen da erscheinen immer so aus dem Nichts. Die sollen hochzählen»). Vorlage Visitors
   (oberflaeche/bewegung.js, zaehle): von null auf den Wert, 0,85 s, weich auslaufend, je Zahl 55 ms später; bei jedem Hereinkommen neu (wiederkehr.js).
   Geschrieben wird nur der Text der Zahl (kein neues Element), damit die Beobachter der Seite nicht in jedem Bild anspringen. */
(function () {
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (ruhig) return;
  const LISTE = new Set(); let WK = null;
  function zaehle(b, i) {
    const ziel = parseInt(b.dataset.ziel, 10); if (!(ziel > 0)) return;
    const t0 = performance.now() + 160 + i * 55, D = 850, nr = (b.__zl = (b.__zl || 0) + 1);
    b.textContent = '0';
    (function schritt(jetzt) {
      if (!b.isConnected || b.__zl !== nr) return;
      const x = Math.min(1, Math.max(0, (jetzt - t0) / D));
      const v = String(Math.round(ziel * (1 - Math.pow(1 - x, 4))));
      if (b.textContent !== v) b.textContent = v;
      if (x < 1) requestAnimationFrame(schritt);
    })(performance.now());
  }
  function an(leiste) { $$(':scope > div > b', leiste).forEach((b, i) => zaehle(b, i)); }
  function aus(leiste) { $$(':scope > div > b', leiste).forEach(b => { b.__zl = (b.__zl || 0) + 1; b.textContent = '0'; }); }
  function wk() { if (!WK && window.Wiederkehr) WK = Wiederkehr({ an, aus }); return WK; }
  function einrichten(leiste) {
    if (leiste.dataset.zl) return; leiste.dataset.zl = '1';
    $$(':scope > div > b', leiste).forEach(b => { if (/^\d{1,6}$/.test(b.textContent.trim())) b.dataset.ziel = b.textContent.trim(); });
    const k = wk(); if (k) { LISTE.add(leiste); k.beobachte(leiste); } else an(leiste);
  }
  function alle() {
    LISTE.forEach(l => { if (!l.isConnected) { WK.lass(l); LISTE.delete(l); } });
    document.querySelectorAll('#ansicht .re-zahlen').forEach(einrichten);
  }
  const A = document.getElementById('ansicht');
  if (A) new MutationObserver(ms => { if (ms.some(m => [...m.addedNodes].some(n => n.nodeType === 1))) alle(); }).observe(A, { childList: true, subtree: true });
  alle();
})();

/* Zurück-Knopf unten links (neu/leiste.js): Ziel ist die vorherige Ansicht in Guests (der Verlauf des Browsers kennt sie: history.state.vor);
   ohne sie die Seite, von der man kam (anderes Werkzeug, Control panel), sonst kein Knopf (Robert 05.12.2026). */
/* Fehlerjagd 13.12.2026: Server, Worker und ohne-server.js hängen « (valid until 13 Dec 2026)» an; «Before, after» zeigt es deutsch */
function gueltigDe(t) {
  const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return String(t || '').replace(/ \(valid until (\d{1,2}) ([A-Z][a-z]{2}) (\d{4})\)$/, (m, d, mo, y) => { const i = M.indexOf(mo); return i < 0 ? m : ' (gültig bis ' + datum(y + '-' + String(i + 1).padStart(2, '0') + '-' + d.padStart(2, '0')) + ')'; });
}
function zurueckZiel(still = false) {
  if (!window.NL_LEISTE || !NL_LEISTE.zurueck) return;
  const v = history.state && history.state.vor;
  NL_LEISTE.zurueck(v && TITEL[v] && v !== S.ansicht ? { name: TITEL[v], tun: () => history.back() } : null, still);
}
addEventListener('popstate', () => setTimeout(zurueckZiel, 0));

/* Reiter- und Filterleisten: Goldmasse (Robert 05.12.2026: «Das soll wie so ein Venom-Schleim sein»; Vorlage Visitors registre.js «mulden», neu/goldtropfen.js).
   Jede Knopfreihe bekommt genau einen Aufruf mit eigenem Namen; die Leisten werden bei jedem Wechsel neu gezeichnet, der Name lässt die neue Leiste den Fluss
   der alten weiterführen. Das Gold ist der Knopf <span class="nl-knopf"> (erstes Kind der Leiste), sonst trägt kein Teil der Leiste Gold. */
(function () {
  const LEISTEN = '#ansicht .nl-tabs, #ansicht .nl-filter, #ansicht .wahl2';
  /* Eine neu gezeichnete Leiste fliesst erst los, wenn sie im Bild sichtbar wird (Robert 06.12.2026: «Check bitte, dass es auf allen Seiten einmal geprüft ist»):
     beim Wechsel blendet der Kopf seine Reiter (und die Inbox ihre Filter) erst ein, und das Gold war schon unsichtbar halb hinübergeflossen, wenn sie erschienen
     (Sprung 60–170 px). Jetzt steht das Gold vom ersten Bild an auf dem bisher gewählten Knopf und fliesst ab dem ersten sichtbaren Bild; der Fluss bleibt unverändert. */
  const WAHL = ':scope > .nl-an, :scope > [aria-pressed="true"]', GEWAEHLT = '.nl-an, [aria-pressed="true"]', LETZT = {};
  const knoepfe = l => [...l.children].filter(x => !x.classList.contains('nl-knopf'));
  const sichtbar = l => { let o = 1; for (let x = l; x && x !== document.documentElement; x = x.parentElement) { const c = getComputedStyle(x); if (c.display === 'none' || c.visibility === 'hidden') return false; o *= +c.opacity; } return o >= 0.05; };
  function merke(l, k) { const i = knoepfe(l).findIndex(x => x.matches(GEWAEHLT)); if (i > -1) LETZT[k] = i; }
  function alle() {
    if (!window.goldTropfen) return;
    const zahl = {};
    $$(LEISTEN).forEach(l => {
      if (l.closest('.wx-geist')) return;
      const key = l.classList.contains('nl-tabs') ? 'tabs' : l.classList.contains('wahl2') ? 'wahl' : 'filter';
      zahl[key] = (zahl[key] || 0) + 1;
      const k = 'reception-' + key + '-' + zahl[key];
      l.classList.add('nl-mitspur');
      if (l.__goldWartet) return;
      if (l.__goldTropfen) { goldTropfen(l, WAHL, k); merke(l, k); return; }
      const kn = knoepfe(l), alt = kn[LETZT[k]], jetzt = kn.findIndex(x => x.matches(GEWAEHLT));
      if (!alt || LETZT[k] === jetzt) { goldTropfen(l, WAHL, k); merke(l, k); return; }
      /* neue Leiste mit anderem Ziel: Gold zuerst auf dem bisher gewählten Knopf, losfliessen erst sichtbar (geprüft ab dem nächsten Bild, wenn der Auftritt angehängt ist) */
      alt.setAttribute('data-gold-alt', ''); l.__goldWartet = true; goldTropfen(l, ':scope > [data-gold-alt]', k);
      /* Prüfung 07.12.2026 reception-F52: gefragt wird nur in jedem zweiten Bild und nur, bis die Leiste sichtbar ist (höchstens 1,5 s); die Ankunft läuft über
         Web Animations, die keine Ereignisse melden, darum bleibt es beim Nachfragen */
      let n = 0;
      requestAnimationFrame(function warte() {
        if (!l.isConnected) return;
        n++;
        if ((n % 2 && sichtbar(l)) || n > 90) { l.__goldWartet = false; alt.removeAttribute('data-gold-alt'); goldTropfen(l, WAHL, k); merke(l, k); }
        else requestAnimationFrame(warte);
      });
    });
  }
  const A = document.getElementById('ansicht');
  if (A) new MutationObserver(m => { if (m.some(x => [...x.addedNodes].some(n => n.nodeType === 1 && !n.classList.contains('nl-knopf')))) alle(); }).observe(A, { childList: true, subtree: true });   // reception-F52: einmal, nicht alle() und bald() doppelt
  alle();
})();
