/* Ihr Markenbuch · TIDE (13.12.2026, Kopie der KINILAW-Fassung «Markenbuch bearbeiten»; Kennzeile Teil für Teil durch die Wortliste). KINILAW: Umbau der Cat & Gun-Fassung vom 22.11.2026, KINILAW-Kleid 11.12.2026). Umbau von Le Livre der Vorlage (Culinarium, _werkzeuge/livre/livre.js): Rahmen,
   Startbilder, Fenster, Auftritte, Startfehler-Tür und Auftakt wie dort; Leiste, Speichern, Quittung, Konflikt, Veröffentlichen und Frühere Fassungen
   nach den Bausteinen von Le Bureau (bureau/termine-ansicht.js, werkzeuge/website/website.js). Hier wird der Markenfundus gepflegt (fundus/FORMAT.md):
   Farben und Farbwelten, Schriften, Fotos, Sätze des Hauses, Elemente. Eine Änderung gilt nach «Publish» in jedem gestaltenden Werkzeug.
   Daten: api/fundus (server.py lokal, online Worker aus unterbau/). Keine KI. Fehlermelder, Ladezeichen und Startfehler laufen vorher in start.js. */
'use strict';
const $ = (s, r = document) => r.querySelector(s);
/* Tor (Robert 05.12.2026, Werkzeugwechsel ohne dunklen Moment): über 127.0.0.1:9800 laufen alle Werkzeuge unter einer Adresse. Das Kleid stellt die Wege
   lokal auf die eigenen Ports der Werkzeuge; hier zeigen sie dann wieder auf den Pfad, damit der Wechsel auf der Adresse bleibt (Seitenübergang). */
(function () {
  const H = window.WO_HAUS; if (!H || !H.wege || !H.ports || !/^(127\.0\.0\.1|localhost)$/.test(location.hostname)) return;
  if (window.SCH_DIREKT || Object.values(H.ports).map(String).indexOf(location.port) >= 0) return;
  Object.keys(H.wege).forEach(k => { const w = H.wege[k]; if (/^https?:\/\/(127\.0\.0\.1|localhost):\d+\/_werkzeuge\//.test(w)) H.wege[k] = new URL(w).pathname; });
  H.tor = true;
})();

const deutsch = s => window.HAUS_T ? window.HAUS_T(s) : s;
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const PF = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12 12 4M5.5 4H12v6.5"/></svg>';
const PU = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2v9M3.8 7 8 11.2 12.2 7M3 14h10"/></svg>';
const PO = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 12V3M3.8 7 8 2.8 12.2 7M3 14h10"/></svg>';
const ZU = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 9.67 2.67 6.33 6 3M2.67 6.33h7.33a3.33 3.33 0 0 1 0 6.67h-2"/></svg>';   // wie die Vorlage: kein «×», der Zurück-Pfeil
const LUPE = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3.5 3.5"/></svg>';
const PIPETTE = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10.2 2.6a1.9 1.9 0 0 1 2.7 2.7l-1.4 1.4.7.7-1 1-.7-.7-5 5H3v-2.5l5-5-.7-.7 1-1 .7.7z"/></svg>';
const PLUS = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3 8h10"/></svg>';
const AUGE = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z"/><circle cx="8" cy="8" r="2"/></svg>';
const AUS = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2l12 12M6.6 4a6.6 6.6 0 0 1 1.4-.5c4 0 6.5 4.5 6.5 4.5a11 11 0 0 1-2 2.5M4.3 5.3C2.6 6.5 1.5 8 1.5 8S4 12.5 8 12.5c1 0 1.9-.3 2.7-.7"/></svg>';
/* Zeichen des neuen Looks (Control panel, 24.–26.11.2026): Pfade aus dem Bereichs-Entwurf (_entwurf-dashboard/runde2, runde3, website- und editor-bereich) */
const DKI = {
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
  /* F15 (Prüfung 07.12.2026): Guide und View website unten in der Seitenleiste mit eigenen Zeichen (vorher Buch und Globus wie Brand book und Website) */
  hilfe: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.4c-.6.3-1 .8-1 1.5V14"/><path d="M12 17.2v.3"/>',
  pfeil: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  uhr: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  ort: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',   /* TIDE: Lage und Fähre wie in der Seitenleiste der Zentrale */
  faehre: '<path d="M3 15l2 4h14l2-4zM6 15V9h12v6M9 9V5h6v4"/>',
  foto: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
  auge: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  check: '<path d="m5 12 4 4 10-10"/>',
  tel: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  glas: '<path d="M6 3h12l-1.5 8a4.5 4.5 0 0 1-9 0z"/><path d="M12 15.5V21M8 21h8"/>',
  zeilen: '<path d="M4 6h16M4 11h16M4 16h10"/>',
  schrift: '<path d="M5 20 11 4h2l6 16M8 14h8"/>',
  lagen: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  verlauf: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
  zurueck: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
  vergleich: '<rect x="3" y="4" width="8" height="16" rx="2"/><rect x="13" y="4" width="8" height="16" rx="2"/><path d="M6 9h2M6 13h2M16 9h2M16 13h2"/>',
  senden: '<path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/>',
  speichern: '<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v5h7V3M8 21v-7h8v7"/>'
};
const dic = (n, c = 'dk-ico') => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${DKI[n] || DKI.pfeil}</svg>`;
const LOOK = 'look/bild/';
/* relativ (F25, Prüfung 07.12.2026): gilt lokal, am Tor und unter jeder Unteradresse online */
const FUNDUS = '../fundus/';
const WEB = '../../';   /* Wurzel der Website, zwei Ebenen über dem Editor */
const MAISON = (window.WO_HAUS && WO_HAUS.wege && WO_HAUS.wege.zentrale) || '../maison/';
const WEBSITE = WEB;
const ANLEITUNG = 'anleitung.html';
const NAME = (window.WO_HAUS && WO_HAUS.namen && WO_HAUS.namen.marke) || 'Brand book editor';
/* F44 (Prüfung 07.12.2026): Werte, die je Haus anders sind (Telefon, Öffnungszeit, Fotos der Köpfe, Farben der Bänder, Probetexte, Sticker-Familien), kommen aus
   der Hausdatei ../fundus/haus.json (als ../fundus/haus.js gebaut von fassungen.py); ein zweites Haus ändert nur diese Datei, nicht den Code */
const HAUS = window.FUNDUS_HAUS || {}, HM = HAUS.markenbuch || {}, HP = HM.probe || {};
const RUHIG = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const PICKER = 'EyeDropper' in window;   // Pipette auf dem ganzen Bildschirm (Chrome/Edge)

/* ---------------------------------------------------------------- Texte der Oberfläche (Englisch, Alltagswörter, kurze Sätze) */
const T = {
  start: 'Overview', arbeiten: 'Work', nachschlagen: 'Look up', farben: 'Change colours', schriften: 'Fonts', fotos: 'Photos', texte: 'Lines', elemente: 'Logo & elements', verlauf: 'Earlier versions',
  morgen: 'Good morning.', tag: 'Good afternoon.', abend: 'Good evening.', frage: 'What shall we change?',
  start_satz: 'The colours, fonts, photos and lines of ' + (HAUS.name || 'the house') + ' in one place. What you publish here holds in every tool that designs: Sticker editor, Print & feed and Brand book.',
  k_farben: 'Change a colour, name it, hide it or build a new palette.', k_schriften: 'Choose the font for titles, text and numbers.',
  k_fotos: 'Swap, add or hide the photos of the house.', k_texte: 'The lines of the house, word for word.', k_elemente: 'Logo, Welle, Siegel und Sticker, jeder Teil in seiner eigenen Farbe.',
  k_verlauf: 'Every published version and the last 80 saves. Each one can come back.',
  einfach: 'Simple', mehr: 'More options', modus: 'Mode',
  oeffnen: 'Open', speichern: 'Save', gespeichert: 'Saved', raus: 'Publish', vgl: 'Before / after', erst: 'Save first', weg: 'Discard changes',
  l_offen: n => n === 1 ? '1 change not saved yet' : `${n} changes not saved yet`,
  l_wartet: n => n === 1 ? 'Draft: 1 change waiting' : `Draft: ${n} changes waiting`,
  l_alles: 'Everything is published',
  s_offen: 'Save puts them in the draft. The other tools see them after you publish.',
  /* F27 (Prüfung 07.12.2026): der Browser legt nichts ab (voll, gesperrt, privates Fenster), die Leiste sagt es, solange etwas ungespeichert ist */
  s_ablage: 'This browser cannot keep unsaved changes. Save before you open another tool.',
  s_ablage_ohne: 'No server and no browser storage: changes are gone when this page closes.',
  s_ohne: 'The server does not answer. Changes stay in this browser until it is back.',
  s_wartet: 'Saved. Not yet in the other tools.',
  s_zuletzt: z => `Zuletzt veröffentlicht am ${zeit(z.zeit)}${z.notiz ? ' · ' + z.notiz : ''}.`,
  s_nie: 'The brand collection is as it was built.',
  aus_t: 'Hidden', aus_s: 'Hidden pieces stay in the collection. Show them again at any time.',
  zeigen: 'Show again', verbergen: 'Hide', entfernen: 'Remove', neu: 'New', abbrechen: 'Cancel', uebernehmen: 'Use this colour', fertig: 'Done',
  netz: 'NETWORK · The server does not answer. Your changes are still here. Please try again.'
};
const t = k => T[k];
const zahl = (n, optionen) => Number(n).toLocaleString('de-DE', optionen);
const mz = (n, eins, viele) => n + ' ' + (n === 1 ? eins : viele);
function zeit(iso) {
  const m = /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)/.exec(iso || ''); if (!m) return iso || '';
  /* KINILAW: deutsches Datum («26. Nov. 2026, 18:30») */
  const mon = ['Jan.', 'Feb.', 'März', 'April', 'Mai', 'Juni', 'Juli', 'Aug.', 'Sept.', 'Okt.', 'Nov.', 'Dez.'][+m[2] - 1];
  return `${+m[3]}. ${mon} ${m[1]}, ${m[4]}:${m[5]}`;
}

/* Probeeinträge zum Anschauen aus beispiele.js (nur Anzeige, nie im Fundus); ohne die Datei leer */
/* F11 (Prüfung 07.12.2026, alle-045): alle Probeeinträge lassen sich mit einem Knopf auf einmal entfernen, Julies Einträge bleiben; gemerkt im Browser */
const BSP_WEG = 'cg-markenbuch-editor:ohne-beispiele';
const bspWeg = () => { try { return (window.MB_LS ? MB_LS.getItem(BSP_WEG) : localStorage.getItem(BSP_WEG)) === '1'; } catch (e) { return false; } };
const bsp = () => bspWeg() ? {} : window.MB_BEISPIELE || {};

/* ---------------------------------------------------------------- Zustand */
const S = { L: null, d: null, base: null, ansicht: 'start', gesp: 0, svg: {}, f: { q: '', s: 'alle' }, n: 48, fensterZu: null,
  modus: 'einfach' };   /* jeder Besuch beginnt im einfachen Modus (Robert 05.12.2026: «es verstellt sich immer wieder alles zurück») */
const ANSICHTEN = ['start', 'farben', 'schriften', 'fotos', 'texte', 'elemente', 'verlauf'];
const LISTEN = ['farben', 'welten', 'schriften', 'elemente', 'fotos', 'texte', 'rollen'];
const kopie = x => JSON.parse(JSON.stringify(x));
const nackt = d => { const o = kopie(d || {}); delete o.kennung; delete o.gebaut; return o; };
const basis = () => nackt(S.L.entwurf || S.L.stand);
function gleich(a, b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return false;
  const schluessel = Object.keys(a);
  return schluessel.length === Object.keys(b).length && schluessel.every(k => Object.prototype.hasOwnProperty.call(b, k) && gleich(a[k], b[k]));
}
const nach = (l, id) => (l || []).find(x => x.id === id);
function zaehle(alt, neu) {
  let n = 0;
  LISTEN.forEach(k => {
    const a = new Map((alt[k] || []).map(x => [x.id, x])), b = new Map((neu[k] || []).map(x => [x.id, x]));
    b.forEach((x, i) => { if (!gleich(a.get(i), x)) n++; });
    a.forEach((x, i) => { if (!b.has(i)) n++; });
  });
  return n;
}
/* F37 (Prüfung 07.12.2026): offen() und wartet() vergleichen alle Listen Stück für Stück; je Durchlauf (bis zur nächsten Mikroaufgabe) und bis zur nächsten
   Eingabe (geaendert) wird das Ergebnis nur einmal gerechnet statt dreimal je Tastendruck */
let ZAEHL = null;
const zaehlFrisch = () => { ZAEHL = null; };
const zaehlMerk = (k, f) => { if (!ZAEHL) { ZAEHL = {}; queueMicrotask(zaehlFrisch); } if (!(k in ZAEHL)) ZAEHL[k] = f(); return ZAEHL[k]; };
const offen = () => zaehlMerk('o', () => S.d && S.base ? zaehle(S.base, S.d) : 0);
const wartet = () => zaehlMerk('w', () => S.L && S.L.wartet ? zaehle(nackt(S.L.stand), nackt(S.L.entwurf)) : 0);
/* «Remove für neu Angelegtes» (Robert 28.11.2026): Schrift, Zeile und Farbwelt, die noch nie veröffentlicht wurden, lassen sich entfernen;
   was im veröffentlichten Stand steht, bleibt beim Ausblenden */
const nieRaus = (k, id) => !!(S.L && S.L.stand) && !nach(S.L.stand[k], id);
const fname = (d, id) => (nach(d.farben, id) || {}).name || id;
const sname = (d, id) => (nach(d.schriften, id) || {}).name || id;

/* Was sich geändert hat, in Worten (Quittung, Vorher/nachher, Veröffentlichen) */
function zeilen(alt, neu) {
  /* KINILAW: Änderungen in deutschen Worten (die Laufzeit-Übersetzung kann Sätze mit Namen darin nicht übersetzen) */
  const z = [];
  const WORT = { farbe: ['Neue Farbe', 'Farbe'], farbwelt: ['Neue Palette', 'Palette'], schrift: ['Neue Schrift', 'Schrift'], element: ['Neues Element', 'Element'], foto: ['Neues Foto', 'Foto'], satz: ['Neuer Satz', 'Satz'] };
  const liste = (k, wort, beschreibe) => {
    const a = new Map((alt[k] || []).map(x => [x.id, x]));
    (neu[k] || []).forEach(x => {
      const v = a.get(x.id);
      if (!v) { z.push(`${WORT[wort][0]} «${x.name || x.titel || x.id}»`); return; }
      if (gleich(v, x)) return;
      if (v.aus !== x.aus) { z.push(`${WORT[wort][1]} «${x.name || x.titel}» ${x.aus ? 'ausgeblendet' : 'wieder gezeigt'}`); if (gleich({ ...v, aus: x.aus }, x)) return; }
      z.push(beschreibe(v, x));
    });
    a.forEach((v, id) => { if (!nach(neu[k], id)) z.push(`${WORT[wort][1]} «${v.name || v.titel}» entfernt`); });
  };
  liste('farben', 'farbe', (v, x) => v.wert !== x.wert ? `Farbe «${x.name}»: ${v.wert} wird zu ${x.wert}` : v.name !== x.name ? `Farbe «${v.name}» heisst jetzt «${x.name}»` : `Farbe «${x.name}» geändert`);
  liste('welten', 'farbwelt', (v, x) => v.name !== x.name ? `Palette «${v.name}» heisst jetzt «${x.name}»` : `Palette «${x.name}»: ${mz(x.farben.length, 'Farbe', 'Farben')}`);
  liste('schriften', 'schrift', (v, x) => v.name !== x.name ? `Schrift «${v.name}» heisst jetzt «${x.name}»` : `Schrift «${x.name}»: Stärken ${x.erlaubt.join(', ')}`);
  liste('elemente', 'element', (v, x) => {
    const t2 = x.teile.find((tt, i) => !gleich(tt, v.teile[i]));
    return t2 ? `«${x.name}»: Teil ${t2.name} wird zu ${t2.wert || fname(neu, t2.farbe)}` : v.name !== x.name ? `Element «${v.name}» heisst jetzt «${x.name}»` : `Element «${x.name}» geändert`;
  });
  liste('fotos', 'foto', (v, x) => `Foto «${x.titel || x.id}»: neuer Titel`);
  liste('texte', 'satz', (v, x) => v.text !== x.text ? `Satz «${x.titel}»: «${kurz(v.text, 40)}» wird zu «${kurz(x.text, 40)}»` : `Satz «${v.titel}» heisst jetzt «${x.titel}»`);
  (neu.rollen || []).forEach(r => { const v = nach(alt.rollen, r.id); if (v && v.schrift !== r.schrift) z.push(`${r.name}: ${sname(alt, v.schrift)} wird zu ${sname(neu, r.schrift)}`); });
  return z;
}
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const kurz = (s, n) => { s = String(s || '').replace(/\s+/g, ' '); return s.length > n ? s.slice(0, n - 1) + '…' : s; };

/* Zusammenführen nach einem Konflikt: was ich geändert habe, kommt auf den neuen Stand; was der andere geändert hat, bleibt (nichts wird überschrieben) */
function zusammen(alt, neu, meins) {
  const o = kopie(neu), gleiche = [];
  LISTEN.forEach(k => {
    const a = new Map((alt[k] || []).map(x => [x.id, x]));
    (meins[k] || []).forEach(x => {
      const v = a.get(x.id), n2 = nach(o[k], x.id);
      if (v && gleich(v, x)) return;                                   // ich habe es nicht angefasst
      if (n2 && v && !gleich(v, n2) && !gleich(n2, x)) gleiche.push(x.name || x.titel || x.id);
      if (n2) o[k][o[k].indexOf(n2)] = kopie(x); else o[k].push(kopie(x));
    });
    /* F49 (Prüfung 07.12.2026): was ich entfernt habe, bleibt entfernt, solange der andere es nicht geändert hat; hat er es geändert, bleibt seine Fassung und
       der Dialog nennt das Stück */
    a.forEach((v, id) => {
      if (nach(meins[k], id)) return;
      const n2 = nach(o[k], id); if (!n2) return;
      if (gleich(n2, v)) o[k].splice(o[k].indexOf(n2), 1); else gleiche.push(n2.name || n2.titel || id);
    });
  });
  /* keine Palette nennt eine Farbe, die es nicht mehr gibt */
  (o.welten || []).forEach(w => { w.farben = (w.farben || []).filter(id => nach(o.farben, id)); });
  return { d: o, gleiche };
}

/* ---------------------------------------------------------------- Server */
let unterwegs = 0;
async function ruf(methode, weg, daten) {
  let r, j = null;
  unterwegs++; document.documentElement.setAttribute('data-mb-laeuft', unterwegs);
  try {
    r = await fetch('api/' + weg, { method: methode, headers: daten ? { 'Content-Type': 'application/json' } : {}, body: daten ? JSON.stringify(daten) : undefined, cache: 'no-store' });
    try { j = await r.json(); } catch (e) { /* keine lesbare Antwort */ }
  } catch (e) { throw { fehler: t('netz'), stichwort: 'netz', keinServer: true }; } finally { unterwegs--; document.documentElement.setAttribute('data-mb-laeuft', unterwegs); }
  /* keinServer (N01): keine lesbare Antwort des Editor-Servers (online als reine Dateien 404/501, Netz weg); der eigene Server antwortet immer mit JSON */
  if (!r.ok || !j) throw Object.assign({ status: r.status, fehler: (j && j.fehler) || `SERVER · Unexpected answer (${r.status}).`, stichwort: (j && j.stichwort) || 'server', keinServer: !j }, j || {});
  return j;
}
/* Fehlerjagd 14.12.2026: eine offene Schublade oder ein offenes Fenster hält ein Stück aus S.d in der Hand. Nach Speichern, Rückgängig oder Nachladen
   gehen die neuen Werte darum in dieselben Gegenstände (gleiche Kennung); vorher schrieben weitere Eingaben still in eine alte Kopie und gingen verloren */
function festhalten(alt, neu) {
  if (!alt || !neu || alt === neu) return neu;
  LISTEN.forEach(k => {
    if (!Array.isArray(alt[k]) || !Array.isArray(neu[k])) return;
    const da = new Map(alt[k].filter(x => x && x.id).map(x => [x.id, x]));
    const l = neu[k].map(x => { const a = x && da.get(x.id); if (!a) return x; Object.keys(a).forEach(s => { delete a[s]; }); return Object.assign(a, x); });
    alt[k].splice(0, alt[k].length, ...l); neu[k] = alt[k];
  });
  Object.keys(alt).forEach(s => { delete alt[s]; });
  return Object.assign(alt, neu);
}
function uebernehmen(L, eingaben) {
  zaehlFrisch();
  S.L = L;
  const b = basis();
  S.d = festhalten(S.d, eingaben || kopie(b));
  S.base = b;
  if (!ENTWURF_GELESEN) { ENTWURF_GELESEN = true; const e = entwurfLesen(); if (e) { S.d = e; S.ausEntwurf = true; } }   /* beim Start: Änderungen vom letzten Besuch kommen zurück */
  schriftenLaden();
  entwurfMerken();
}
/* Ungespeicherte Änderungen bleiben von selbst erhalten (Robert 06.12.2026: keine Frage «Seite verlassen?» mehr). Jede Änderung und das Weggehen legen
   sie im Browser ab (nie blockierend, voll oder gesperrt heisst nur: nicht abgelegt); beim nächsten Öffnen sind sie wieder da und stehen weiter als
   «not saved». Passt der Stand im Fundus nicht mehr (anderswo gespeichert oder veröffentlicht), gilt der Fundus. Save und Publish wie bisher. */
const ENTWURF_KEY = 'cg-markenbuch-editor:entwurf';
let ENTWURF_EIGEN = null;
let ENTWURF_GELESEN = false;
/* Ablage über ts-sicher (speicher.js, MB_LS; F03 und F27, Prüfung 07.12.2026): wirft nie. Liegt der Entwurf nicht wirklich im Browser (voll, gesperrt,
   über 3 Mio. Zeichen), merkt sich S.ablageAus das und die Leiste sagt es (vorher ging die Änderung beim Wechsel in ein anderes Werkzeug still verloren). */
const LSX = window.MB_LS || { getItem: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, setItem: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* */ } }, removeItem: k => { try { localStorage.removeItem(k); } catch (e) { /* */ } }, dauerhaft: () => true };
function entwurfLoeschen() {
  if (ENTWURF_EIGEN !== null && LSX.getItem(ENTWURF_KEY) === ENTWURF_EIGEN) LSX.removeItem(ENTWURF_KEY);
  ENTWURF_EIGEN = null;
}
function entwurfMerken() {
  let aus = false;
  try {
    if (!S.L || !S.d || !S.base) return;
    if (!offen()) { entwurfLoeschen(); return; }
    const t = JSON.stringify({ v: 2, kennung: S.L.kennung || '', zeit: Date.now(), basis: S.base, d: S.d });   /* F33: mit dem Stand, auf dem die Änderungen beruhen */
    if (t.length < 3e6) { LSX.setItem(ENTWURF_KEY, t); ENTWURF_EIGEN = t; aus = !LSX.dauerhaft(ENTWURF_KEY); } else { entwurfLoeschen(); aus = true; }
  } catch (e) { aus = true; }
  finally { if (S.L && !!S.ablageAus !== aus) { S.ablageAus = aus; if ($('#leiste') && $('#leiste').firstChild) leiste(true); } }
}
/* F51 (Prüfung 07.12.2026): ein abgelegter Entwurf wird vor dem Übernehmen Stück für Stück geprüft (Felder, die das Zeichnen liest); passt er nicht, fällt er weg
   und die Leiste sagt es. Scheitert der Start trotzdem mit einem Entwurf aus dem Browser, wird er entfernt und die Seite einmal neu geladen (unten beim Start). */
const ENTWURF_WEG = 'mb-entwurf-weg';
const istText = x => typeof x === 'string';
function entwurfGut(d) {
  if (!d || typeof d !== 'object' || !LISTEN.every(k => Array.isArray(d[k]) && d[k].every(x => x && typeof x === 'object' && istText(x.id)))) return false;
  return d.farben.every(f => istText(f.name) && /^#[0-9a-f]{6}$/i.test(f.wert || ''))
    && d.welten.every(w => istText(w.name) && Array.isArray(w.farben))
    && d.schriften.every(x => istText(x.name) && Array.isArray(x.schnitte) && Array.isArray(x.erlaubt))
    && d.fotos.every(x => istText(x.titel) && istText(x.klein) && istText(x.gross))
    && d.texte.every(x => istText(x.titel) && istText(x.text))
    && d.elemente.every(x => istText(x.name) && Array.isArray(x.teile) && x.teile.every(tt => tt && istText(tt.id)))
    && d.rollen.every(x => istText(x.schrift));
}
function entwurfLesen() {
  try {
    let weg = false; try { weg = sessionStorage.getItem(ENTWURF_WEG) === '1'; sessionStorage.removeItem(ENTWURF_WEG); } catch (x) { /* privat */ }
    const t = LSX.getItem(ENTWURF_KEY); if (!t) { if (weg) S.entwurfHinweis = 'kaputt'; return null; }
    ENTWURF_EIGEN = t;
    const e = JSON.parse(t);
    if (weg || !e || (e.v !== 1 && e.v !== 2) || !entwurfGut(e.d)) { entwurfLoeschen(); S.entwurfHinweis = 'kaputt'; return null; }
    if ((e.kennung || '') === (S.L.kennung || '')) return e.d;
    /* F33 (Prüfung 07.12.2026): anderswo gespeichert oder veröffentlicht: die Änderungen von damals kommen auf den neuen Stand (wie beim Konflikt), nichts wird
       still weggeworfen. Ältere Ablagen ohne ihren Stand gelten Stück für Stück als eigene Änderung; die Meldung bittet dann ums Nachsehen. */
    const b = basis(), alt = e.v === 2 && entwurfGut(e.basis) ? e.basis : b, m = zusammen(alt, b, e.d);
    if (!zaehle(b, m.d)) { entwurfLoeschen(); return null; }
    S.entwurfHinweis = { gleiche: m.gleiche };
    return m.d;
  } catch (x) { entwurfLoeschen(); S.entwurfHinweis = 'kaputt'; return null; }
}
function entwurfMelden() {
  const h = S.entwurfHinweis; S.entwurfHinweis = null; if (!h) return;
  if (h === 'kaputt') { melde('Unsaved changes from your last visit could not be opened and were removed.', true); return; }
  quittung('Your unsaved changes are back', ['The brand collection was saved in another window in the meantime. Its changes are here too.', h.gleiche.length ? `«${h.gleiche[0]}» was changed in both places. Your version is shown.` : 'Check them, then save.'], [['Before / after', vorherNachher]]);
}
addEventListener('pagehide', entwurfMerken);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') entwurfMerken(); });

/* ---------------------------------------------------------------- Grundgerüst (Paket «Die Bühne»: WO.kopf, WO.rand, WO.leiste, WO.startbild) */
function kopf() {
  const titel = t(S.ansicht);
  const n = offen(), a = wartet();
  const st = n ? t('l_offen')(n) : a ? t('l_wartet')(a) : t('l_alles');
  const h = WO.kopf({ werkzeug: 'marke', unter: 'Brand', titel, stand: st, anleitung: ANLEITUNG, website: WEBSITE, marke: 'data-gehe="start"', markeHref: '#start' });
  if (h === kopf.war && $('#kopf').firstChild) return;   /* F37: gleicher Kopf, nichts neu zeichnen */
  kopf.war = h;
  $('#kopf').innerHTML = h;
  $$('#kopf [data-gehe]').forEach(x => x.onclick = e => { e.preventDefault(); gehe(x.dataset.gehe); });
  hochStellen();
}
/* Seitenleiste wie im Control panel (maison/index.html, .dx-rail.dx-lack6): Wortmarke, die acht Werkzeuge mit Tasten 1–8, Öffnungszeit, Telefon, Guides.
   Unter «Brand editor» stehen die Bereiche dieses Werkzeugs (data-gehe wie vorher, auch für den Rundgang und die Prüfläufe). */
const WZ = () => { const w = (window.WO_HAUS && WO_HAUS.wege) || {}; return [
  ['1', w.website, 'web', 'Website', 'Texts, photos, opening hours'], ['2', w.karten, 'menu', 'Menus', 'Food and drinks with prices'],
  ['3', w.gaeste, 'chat', 'Guests', 'Guest questions and the chat'], ['4', w.buch, 'buch', 'Brand book', 'Logo, colours, fonts, photos'],
  ['5', '', 'palette', 'Brand editor', ''], ['6', w.sticker, 'sticker', 'Stickers', 'Stickers with the logo'],
  ['7', w.druck, 'druck', 'Print & feed', 'Schilder, Karten, Beiträge'], ['8', w.besuche, 'besuch', 'Visitors', 'Visits to the website']].map(r => { r[3] = ((window.WO_HAUS && WO_HAUS.leistennamen) || {})[['bureau', 'carte', 'reception', 'livre', 'markenbuch-editor', 'sticker', 'imprimerie', 'registre'][+r[0] - 1]] || r[3]; return r; }); };   /* gemeinsam-F48 (09.12.2026): Namen der Einträge aus der einen Quelle im Kleid (WO_HAUS.leistennamen) */
/* mitfahren() fällt weg (LEISTE-FEST.md, Robert 06.12.2026): ab 1200 px steht die Leiste fest und scrollt für sich (dunkel.css); kein Skript setzt mehr top an der Leiste */
/* Die Leiste wird nach jeder Eingabe neu gezeichnet. bewegung.js liess die sieben Bereiche danach jedes Mal von unten einfliegen (nach jedem Klick,
   1,25 s), der letzte lag dabei über «Stickers» (Abnahme 28.11.2026). Sie fliegen nur beim ersten Zeichnen ein, danach stehen sie (data-wo-bw-nie). */
let RAND_DA = false;
/* Seitenleiste einklappen (Robert 03.12.2026, gleich in allen neun Werkzeugen): Knopf ‹/› an der rechten Kante, Taste [, ab 1200 px.
   Eingeklappt 88 px mit den Symbolen der acht Werkzeuge und des Fussblocks; Regeln in look/leiste-zu.css. Der Zustand bleibt im Speicher
   («cg-leiste») und geht über die Leisten-Links mit (?leiste=zu, gelesen in start.js). */
/* F41 (Prüfung 07.12.2026): Schublade, Formen-Filter und Seitenleiste bewegen nur noch transform und opacity. Der neue Platz wird einmal gesetzt,
   was darunter (oder daneben) steht, gleitet vom alten Platz dorthin (FLIP), statt dass grid-template-rows, height oder grid-template-columns in jedem Bild
   das Layout neu rechnen. Weg, Dauer und Kurve bleiben wie vorher. Nur Stücke im Bild bewegen sich. */
function nachRutschen(el, dy, dauer = 500, kurve = 'cubic-bezier(.19,1,.22,1)') {
  if (!el || !el.animate || Math.abs(dy) < 1 || RUHIG()) return;
  const ende = $('#ansicht'), H = innerHeight, d = Math.abs(dy), liste = [];
  for (let x = el; x && x !== ende && x !== document.body; x = x.parentElement) for (let n = x.nextElementSibling; n; n = n.nextElementSibling) liste.push(n);
  const im = liste.filter(n => { const r = n.getBoundingClientRect(); return r.height && r.bottom > -d && r.top - d < H; });
  im.forEach(n => n.animate([{ transform: `translateY(${-dy}px)` }, { transform: 'translateY(0)' }], { duration: dauer, easing: kurve, composite: 'add' }));
}
function ladeAuf(l, hoch0, box) {   /* Schublade: steht sofort auf voller Höhe, blendet ein, der Inhalt darunter gleitet nach unten */
  l.classList.add('offen');
  if (RUHIG() || !l.animate) return;
  nachRutschen(l, box.getBoundingClientRect().height - hoch0);
  l.animate([{ opacity: 0, transform: 'translateY(-12px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 500, easing: 'cubic-bezier(.19,1,.22,1)' });
}
function leisteZu() { return document.documentElement.classList.contains('cg-leiste-zu'); }
function mitLeiste(href) {
  if (!href || href === '#' || !leisteZu()) return href;
  try { const u = new URL(href, location.href); u.searchParams.set('leiste', 'zu'); return u.href; } catch (e) { return href; }
}
function leisteUm(zu = !leisteZu()) {
  const h = document.documentElement;
  const gleiten = [$('#haupt'), $('#leiste'), $('.mb-hochleiste')].filter(Boolean), x0 = gleiten.map(e => e.getBoundingClientRect().left);   /* F41 */
  h.classList.remove('cg-leiste-still'); h.classList.toggle('cg-leiste-zu', zu);
  titelPassen($('#ansicht .dk-h'));
  LSX.setItem('cg-leiste', zu ? 'zu' : 'auf');   /* privat oder voll: gilt bis zum Neuladen */
  const knopfHatteFokus = document.activeElement && document.activeElement.matches('[data-leiste-knopf]');
  rand();
  if (knopfHatteFokus) { const k = $('#rand [data-leiste-knopf]'); if (k) k.focus({ preventScroll: true }); }
  /* F41: Spalten springen einmal auf die neue Breite, Raum und Leisten gleiten 250 ms vom alten Platz hinüber (nur transform) */
  if (!RUHIG()) gleiten.forEach((e, i) => { const dx = x0[i] - e.getBoundingClientRect().left; if (Math.abs(dx) > 1 && e.animate) e.animate([{ transform: `translateX(${dx}px)` }, { transform: 'translateX(0)' }], { duration: 250, easing: 'ease', composite: 'add' }); });
}
/* Leiste füllen, ohne die goldene Markierung neu zu bauen (Vorlage Guests uebergang.js Teil 3): der Seitenübergang behält sie so */
function fuelle(a, h) { if (!a) return; const alt = a.querySelector('.nl-mark'); a.innerHTML = h; const neu = a.querySelector('.nl-mark'); if (alt && neu && alt !== neu) neu.replaceWith(alt); }
function rand() {
  const d = S.d, sicht = k => d ? d[k].filter(x => !x.aus).length : '', ruhig = RAND_DA ? ' data-wo-bw-nie' : '';
  const e = (key, text, z = '') => `<li><button type="button" class="wo-re dk-ur${S.ansicht === key ? ' wo-an' : ''}"${S.ansicht === key ? ' aria-current="true"' : ''}${ruhig} data-gehe="${key}"><span>${esc(text)}</span>${z !== '' ? `<b class="wo-zahl">${zahl(z)}</b>` : ''}</button></li>`;
  const unter = `<ul class="dk-unter" aria-label="${esc(NAME)}">${e('start', t('start'))}${e('farben', t('farben'), sicht('farben'))}${e('schriften', t('schriften'), sicht('schriften'))}${e('fotos', t('fotos'), sicht('fotos'))}${e('texte', t('texte'), sicht('texte'))}${e('elemente', t('elemente'), sicht('elemente'))}${e('verlauf', t('verlauf'), S.L ? S.L.verlauf.filter(v => v.art === 'veroeffentlicht').length : '')}</ul>`;
  const eigen = d ? `${mz(sicht('farben'), 'colour', 'colours')} · ${mz(sicht('fotos'), 'photo', 'photos')}` : '';
  /* Markup und Klassen wie die Seitenleiste von Edit website (aside.wo-rand.dx-rail.dx-lack6, Robert 27.11.2026); Regeln in look/leiste-dx.css */
  const di = n => dic(n, 'dx-ico');
  const nav = WZ().map(([k, href, i, n, sub]) => k === '5'
    ? `<a class="dx-jetzt" href="#start" data-gehe="start" aria-current="page" data-tip="${esc(n)}"><mark class="nl-mark" aria-hidden="true"></mark><kbd>${k}</kbd>${di(i)}<span><b>${esc(n)}</b><i>${esc(((window.WO_HAUS && WO_HAUS.unterzeilen) || {})['markenbuch-editor'] || 'Keeping the brand book up to date')}</i></span></a>${unter}`
    : `<a href="${esc(mitLeiste(href) || '#')}" data-tip="${esc(n)}"><kbd>${k}</kbd>${di(i)}<span><b>${esc(n)}</b><i>${esc(((window.WO_HAUS && WO_HAUS.unterzeilen) || {})[['bureau', 'carte', 'reception', 'livre', 'markenbuch-editor', 'sticker', 'imprimerie', 'registre'][+k - 1]] || sub)}</i></span></a>`).join('');
  const zu = leisteZu(), M = esc(mitLeiste(MAISON));
  const r = $('#rand'); r.classList.add('dx-rail', 'dx-lack6');
  const sig = nav + '|' + zu + '|' + M + '|' + oeffnung();
  if (RAND_DA && sig === rand.war && r.firstChild) return;   /* F37: gleiche Leiste (gleiche Zahlen, gleicher Bereich), nichts neu zeichnen, keine Beobachter wecken */
  rand.war = sig;
  const sk0 = r.querySelector(':scope > .dx-s6rahmen'), lage = sk0 ? sk0.scrollTop : 0;   /* ab 1200 px scrollen die Einträge im Rahmen: neu gezeichnet bleibt die Leiste, wo sie war */
  fuelle(r, `<div class="dx-s6rahmen"><button type="button" class="dx-zuknopf" data-leiste-knopf aria-expanded="${!zu}" aria-label="${zu ? 'Open the sidebar' : 'Collapse the sidebar'}" data-tip="${zu ? 'Open' : 'Collapse'}"><svg class="dx-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${zu ? 'M5 12h14M13 6l6 6-6 6' : 'M19 12H5M11 6l-6 6 6 6'}"/></svg></button><div class="dx-marke"><a href="${M}" title="${esc(WO.name('zentrale'))}"><img src="${LOOK}wortmarke-weiss.svg" alt="${esc(HAUS.name || '')} · ${esc(WO.name('zentrale'))}" width="118" height="78"></a><span class="dx-mono">${esc(HAUS.ortZeile || '')}</span></div>
    <div class="dx-mono dx-rk">Tools <span>keys 1–8</span></div><nav aria-label="Tools of the house">${nav}</nav>
    <div class="dx-rhaus">${oeffnung().map((z, i) => `<span>${di(oeffnung().fest ? ((HAUS.faktenIcons || [])[i] || 'uhr') : 'uhr')}${esc(z)}</span>`).join('')}${[HAUS.telefon, HAUS.telefon2].filter(Boolean).map(z => `<span>${di('tel')}${esc(z)}</span>`).join('')}</div>
    <div class="dx-rfuss wo-rand__wege"><a href="${M}" data-tip="${esc(WO.name('zentrale'))}">${di('haus')}<span><b>${esc(WO.name('zentrale'))}</b><i>All tools of the house</i></span></a><a href="${ANLEITUNG}" target="_blank" rel="noopener" data-tip="Guide">${di('hilfe')}<span><b>Guide</b><i>How the Brand book editor works</i></span></a><a href="${WEBSITE}" target="_blank" rel="noopener" data-tip="View website">${di('auge')}<span><b>View website</b><i>As guests see it</i></span></a><a href="/tide-werkbank/werkzeuge/_werkzeuge/maison/#akademie" target="_blank" rel="noopener" data-tip="Guides">${di('guide')}<span><b>Guides</b><i>Academy</i></span></a></div>
  </div>`);
  $$('[data-tip]', r).forEach(x => { x.dataset.tip = deutsch(x.dataset.tip); });
  if (lage) { const sk = r.querySelector(':scope > .dx-s6rahmen'); if (sk) sk.scrollTop = lage; }
  r.querySelectorAll('*').forEach(x => x.setAttribute('data-wo-bw-nie', ''));   // die Leiste steht beim Werkzeugwechsel still, nichts fliegt in ihr ein (Robert 05.12.2026)
  RAND_DA = true; hochStellen();
  r.querySelector('[data-leiste-knopf]').onclick = () => leisteUm();
  $$('#rand [data-gehe]').forEach(x => x.onclick = ev => { ev.preventDefault(); gehe(x.dataset.gehe, false, 'rand'); });
}
/* F44 (Prüfung 07.12.2026): die Öffnungszeit der Seitenleiste folgt der Zeile «Opening hours» (zeiten) im veröffentlichten Fundus. Solange sie so steht,
   wie sie gebaut wurde, bleibt die Schreibweise aller Werkzeuge («Open daily 7AM – 10PM»); ändert Julie die Zeile und veröffentlicht, steht hier ihr Text. */
function oeffnung() {
  /* KINILAW: zwei Standorte, je eine Zeile wie im Kontrollpanel («Siargao · 10–21 Uhr», «Hamburg · 11–22 Uhr») */
  const fest = [HAUS.oeffnung, HAUS.oeffnung2].filter(Boolean), z = S.L && nach(S.L.stand && S.L.stand.texte, 'zeiten'), u = S.L && nach(S.L.ursprung && S.L.ursprung.texte, 'zeiten');
  fest.fest = true;   /* TIDE: Lage und Fähre (Hausdatei, Symbole faktenIcons), solange die Zeile «Öffnungszeiten» steht, wie sie gebaut wurde */
  if (!z || z.aus || !String(z.text || '').trim() || (u && z.text === u.text)) return fest;
  return [String(z.text).trim()];
}
let ENTWURF_UHR = 0;
function leiste(ohneMerken) {
  if (!ohneMerken) { clearTimeout(ENTWURF_UHR); ENTWURF_UHR = setTimeout(entwurfMerken, 400); }
  if (!S.L) return;
  const n = offen(), a = wartet(), gesp = !n && S.gesp > Date.now(), z = S.L.zuletzt;
  const l = $('#leiste');
  if (l.getAttribute('data-mb-offen') !== String(n)) l.setAttribute('data-mb-offen', String(n));
  if (l.getAttribute('data-mb-wartet') !== String(a)) l.setAttribute('data-mb-wartet', String(a));
  const speichernText = gesp ? t('gespeichert') : t('speichern');
  const h = WO.leiste({
    titel: n ? t('l_offen')(n) : a ? t('l_wartet')(a) : t('l_alles'),
    satz: n && S.ablageAus ? t(S.L.ohneServer ? 's_ablage_ohne' : 's_ablage') : S.L.ohneServer ? t('s_ohne') : n ? t('s_offen') : a ? t('s_wartet') : z ? t('s_zuletzt')(z) : t('s_nie'),
    entwurf: !!a && !n,
    knoepfe: WO.knopf(t('vgl'), 'auge', 'glas', { id: 'mb-vgl', klein: true, disabled: !(a || n) })
      + (n ? WO.knopf(t('weg'), 'x', 'glas', { id: 'mb-ungesp', klein: true }) : '')   /* Ungespeichertes verwerfen (Robert 08.12.2026, markenbuch-editor 3) */
      + WO.knopf(speichernText, gesp ? 'haken' : 'pfeil', n ? 'wartet' : gesp ? 'fertig' : 'glas', { id: 'mb-speichern', klein: true, disabled: !n && !gesp, titel: !n && !gesp ? 'Nothing to save' : '', attr: `aria-label="${esc(speichernText)}" data-lage="${n ? 'offen' : gesp ? 'gespeichert' : 'ruhig'}"` })   /* F16: ohne Änderung nicht anklickbar */
      + WO.knopf(t('raus'), 'hoch', 'gold', { id: 'mb-raus', klein: true, disabled: !(a && !n), titel: n ? t('erst') : '' })
  });
  if (h === leiste.war && $('#mb-speichern')) { wieLeiste(); return; }   /* F37: gleiche Leiste, nichts neu zeichnen */
  leiste.war = h;
  l.innerHTML = h;
  $('#mb-speichern').onclick = speichern;
  if ($('#mb-ungesp')) $('#mb-ungesp').onclick = ungespeichertWeg;
  $('#mb-vgl').onclick = vorherNachher;
  $('#mb-raus').onclick = veroeffentlichen;
  wieLeiste();
}
/* Ungespeichertes verwerfen (Robert 08.12.2026, markenbuch-editor 3): alles seit dem letzten Save geht, der gespeicherte Entwurf und das Veröffentlichte bleiben */
function ungespeichertWeg() {
  const n = offen(); if (!n) return;
  const aenderungen = deutsch(mz(n, 'change that is not saved goes', 'changes that are not saved go'));
  const stand = deutsch(wartet() ? 'The saved draft stays.' : 'Everything stays as published.');
  fenster(`<div class="mb-frage" data-mb-fenster="ungespeichert-weg"><h2>Änderungen <em>verwerfen?</em></h2><p data-sprache-nicht>${esc(aenderungen)}. ${esc(stand)}</p>
    <div class="mb-ff__fuss"><span class="mb-ff__frei"></span><button class="kn kn--klein kn--linie" type="button" data-zu>${esc(t('abbrechen'))}<i>${ZU}</i></button><button class="kn kn--klein kn--gold" type="button" id="mb-ungesp-ja">Yes, discard<i>${PF}</i></button></div></div>`, 'mb-fk--frage');
  $('#mb-ungesp-ja').onclick = () => { fensterZu(); S.d = kopie(basis()); entwurfLoeschen(); geaendert(); zeichne(true); melde('Your changes are discarded.'); };
}
/* Nach jeder Eingabe: Leiste, Kopf und Zahlen im Rand nachziehen (nichts speichert still, R10) */
/* F37: die Ablage im Browser (JSON des ganzen Fundus) kommt 400 ms nach der letzten Eingabe (leiste plant sie), beim Weggehen und beim Wechsel sofort */
function geaendert() { zaehlFrisch(); leiste(); kopf(); rand(); }

/* Zurück führt in die vorherige Ansicht, nicht aus dem Werkzeug (Robert 05.12.2026: «… wieder dahin klicken können muss, wo man vorher gekommen ist»):
   jeder Bereichswechsel ist ein eigener Schritt im Verlauf des Browsers; «Zurück» holt den vorherigen Bereich (popstate unten). */
/* Kachelwechsel (Robert 06.12.2026, 00:05, über den Oberchat Werkzeuge): ein Klick auf eine Kachel scrollt nie, die Kachelreihe bleibt unter dem Finger;
   das Gold antwortet sofort und trägt seine Schrift; die alte Ansicht ist weg, bevor die neue hereinkommt (nie zwei Ansichten übereinander);
   die neue spielt ihre Auftritte bei jedem Besuch. Kein Warten auf Bilder. */
const WEG = 160;   /* die alte Ansicht ist in 160 ms weg (TEMPO.md) */
let weichUhr = 0, weichTun = null, weichAnker = null;
function weich(art, anker, tun, oben = false) {
  if (RUHIG()) { tun(); if (oben) scrollTo({ top: 0 }); return; }
  const de = document.documentElement;
  weichTun = tun;
  if (weichUhr) return;   /* schnelle Klicks: der Zustand steht schon, gezeichnet wird einmal, mit dem letzten Klick; der Anker bleibt der des ersten */
  const a0 = anker ? anker() : null; weichAnker = a0 ? [anker, a0.getBoundingClientRect().top] : null;
  /* was nicht im Bild ist, ist sofort weg; nur die sichtbaren Stücke blenden in 160 ms aus (spart beim Klick die Arbeit an allen Karten darunter) */
  /* F40 (Prüfung 07.12.2026): erst alle Lagen lesen, dann alle Klassen setzen (vorher je Stück lesen und schreiben im Wechsel, eine Layout-Rechnung je Stück) */
  if (art === 'bereich') { const H = innerHeight, st = $$('#ansicht > :not(.dk-wkopf)'), weg = st.map(x => { const b = x.getBoundingClientRect(); return b.top > H || b.bottom < 0; }); st.forEach((x, i) => x.classList.toggle('mb-sofort', weg[i])); }
  de.classList.add('mb-weich', 'mb-aus-' + art);
  /* Vorbau (Visitors-Vorgehen Schritt 4): während die alte Ansicht ausblendet, entsteht die neue schon als Fragment; zeichne() setzt sie dann nur ein */
  if (art === 'bereich') requestAnimationFrame(() => setTimeout(() => { try { const a = S.ansicht, t = document.createElement('template'); t.innerHTML = ({ farben, schriften, fotos, texte, elemente, verlauf }[a] || start)(); VORBAU = { a, f: t.content }; } catch (e) { VORBAU = null; } }, 0));
  weichUhr = setTimeout(() => {
    weichUhr = 0;
    de.classList.add('mb-wechsel'); de.classList.remove('mb-weich', 'mb-aus-bereich', 'mb-aus-modus', 'mb-aus-filter');
    /* während des Austauschs hält die Fläche ihre alte Höhe, sonst kürzt der Browser die Seite und der Scrollstand springt */
    const t = weichTun, an = $('#ansicht'), y = scrollY; weichTun = null;
    if (an) an.style.minHeight = an.offsetHeight + 'px';
    if (oben) scrollTo({ top: 0, behavior: 'instant' });   /* neue Ansicht beginnt oben: der Sprung fällt in den Moment, in dem die alte weg ist, die Auftritte zählen schon von oben */
    t();
    if (an) an.style.minHeight = '';
    scrollTo({ top: oben ? 0 : y, behavior: 'instant' });
    de.classList.remove('mb-wechsel');
    if (weichAnker) { const n = weichAnker[0](); if (n) { const d = n.getBoundingClientRect().top - weichAnker[1]; if (Math.abs(d) > 0.5) scrollTo({ top: scrollY + d, behavior: 'instant' }); } }
    weichAnker = null;
  }, WEG);
}
/* Alle Kopfkarten so hoch wie die höchste: die Kachelreihe steht in jedem Bereich an derselben Stelle (gemessen je Breite, unsichtbar, ohne Bilder) */
let KH = { stand: '', h: 0 };
function kopfGleich(neu = false) {
  const an = $('#ansicht'), w = an && an.clientWidth; if (!w || !S.L) return;
  const stand = w + '|' + innerWidth;
  if (neu || KH.stand !== stand) {
    let m = $('#mb-mass');
    if (!m) { m = document.createElement('div'); m.id = 'mb-mass'; m.setAttribute('aria-hidden', 'true'); m.inert = true; $('#haupt').appendChild(m); }
    m.style.cssText = `position:absolute;left:0;top:0;width:${w}px;visibility:hidden;pointer-events:none;overflow:hidden;height:0`;
    const war = S.ansicht; let h = 0;
    try {
      /* die sieben Köpfe als Text; das Messen (sieben unsichtbare Aufbauten, etwa 17 ms) braucht es nur, wenn sich Breite oder Inhalt der Köpfe geändert haben.
         Das Ergebnis gilt für die Sitzung (Ankunft in Safari, Oberchat 06.12.2026); ohne Speicher wird wie bisher gemessen. */
      const koepfe = TABS.map(a => { S.ansicht = a; const html = ({ farben, schriften, fotos, texte, elemente, verlauf }[a] || start)(), e = html.indexOf('</section>');
        return e < 0 ? '' : html.slice(0, e + 10).replace(/\ssrc="[^"]*"/g, '').replace(/background-image:url\([^)]*\)/g, ''); });
      let sig = stand; for (const k of koepfe) { let x = 0; for (let i = 0; i < k.length; i++) x = (x * 31 + k.charCodeAt(i)) | 0; sig += '|' + k.length + ':' + x; }
      let gem = null; try { gem = JSON.parse(sessionStorage.getItem('mb-kh') || 'null'); } catch (x) { gem = null; }
      if (gem && gem.sig === sig && gem.h > 0) h = gem.h;
      else {
        for (const k of koepfe) { if (!k) continue; m.innerHTML = k; const kk = m.querySelector('.dk-wkopf'); if (kk) h = Math.max(h, kk.offsetHeight); }
        try { if (h) sessionStorage.setItem('mb-kh', JSON.stringify({ sig, h })); } catch (x) { /* voll oder gesperrt: nächstes Mal wieder messen */ }
      }
    } catch (x) { h = 0; }
    finally { S.ansicht = war; m.innerHTML = ''; }
    KH = { stand, h };
  }
  /* Robert 06.12.2026: die Reiterleiste unten im Kopf liegt beim ersten Blick nie unter der Leiste «Everything is published». Am Rechner wird die gleiche
     Höhe darum auf den Platz bis 16 px über dieser Leiste begrenzt (die Kopfkarte wird nie kleiner als ihr Inhalt). */
  let h = KH.h;
  const l = $('.wo-leiste');
  if (h && l && innerWidth > 900 && l.offsetHeight) {
    const oben = an.getBoundingClientRect().top + scrollY, unten = parseFloat(getComputedStyle(l).bottom) || 0;
    h = Math.min(h, Math.floor(innerHeight - unten - l.offsetHeight - 16 - oben));
  }
  if (h) an.style.setProperty('--mb-kh', h + 'px'); else an.style.removeProperty('--mb-kh');
}
let KH_UHR = 0;
function kopfSpaeter() { if (KH_UHR) return; KH_UHR = ruhe(() => { KH_UHR = 0; KH.stand = ''; kopfGleich(); }); }
/* das Gold der Bereichsreiter fliesst sofort zum geklickten Bereich, noch bevor die neue Ansicht steht */
function reiterGold(a) {
  const l = $('#ansicht .dk-tabs'); if (!l) return;
  $$('[data-gehe]', l).forEach(x => { const an = x.dataset.gehe === a; x.classList.toggle('dk-an', an); if (an) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
  mulden();
}
const VORHER = [];   /* Bereiche, aus denen man in diesem Besuch kam (für den Zurück-Knopf unten links) */
function gehe(a, ausVerlauf = false, wie = '') {
  if (!S.L) return;
  if (!$('#fenster').hidden) fensterZu();   /* ein offenes Fenster gehört zum alten Bereich */
  if (ausVerlauf) VORHER.pop(); else if (S.ansicht !== a) VORHER.push(S.ansicht);
  S.ansicht = a;
  /* Zurück muss sofort nach einem Klick funktionieren, auch wenn die neue Ansicht noch einfliegt. */
  if (!ausVerlauf && (location.hash.slice(1) || 'start') !== a) {
    try { history.pushState(history.state, '', '#' + a); } catch (e) { /* Ansicht auch bei gesperrtem Verlauf wechseln. */ }
  }
  unruhe(); reiterGold(a); randAn();
  /* Kachel in der Reiterleiste: die Leiste bleibt unter dem Finger. Kachel in der Seitenleiste: die Seite bleibt, wo sie ist. Sonst (Knopf im Inhalt, Taste, Zurück): nach oben. */
  const anker = wie === 'reiter' ? () => $('#ansicht .dk-tabs') : null;
  weich('bereich', anker, () => { kopfBald(); zeichne(); }, !wie || wie === 'rand');
}
/* Flüssig (FLUESSIG.md, Robert 06.12.2026): beim Umschalten bleibt die Seitenleiste stehen, nur der aktive Punkt wechselt (sofort, beim Klick).
   Der Kopf oben (nur am Handy zu sehen) bekommt seinen Titel sofort, am Rechner in einer Ruhezeit. */
function randAn() {
  $$('#rand .dk-ur').forEach(x => { const an = x.dataset.gehe === S.ansicht; x.classList.toggle('wo-an', an); if (an) x.setAttribute('aria-current', 'true'); else x.removeAttribute('aria-current'); });
}
/* Ruhezeit: erst wenn 2,5 s lang nichts umgeschaltet und nicht gescrollt wurde (Safari kennt requestIdleCallback nicht; ein fester Takt fiele mitten in die Bewegung) */
let RUHE_SEIT = performance.now();
const unruhe = () => { RUHE_SEIT = performance.now(); };
addEventListener('scroll', unruhe, { passive: true }); addEventListener('pointerdown', unruhe, { passive: true }); addEventListener('keydown', unruhe, { passive: true });
const ruhe = f => { const t = () => { const d = performance.now() - RUHE_SEIT; if (d < 2500) setTimeout(t, 2550 - d); else if (window.requestIdleCallback) requestIdleCallback(f, { timeout: 1000 }); else f(); }; return setTimeout(t, 30); };
let KOPF_UHR = 0;
function kopfBald() {
  const k = $('#kopf');
  if (k && k.offsetParent !== null) { kopf(); return; }
  if (!KOPF_UHR) KOPF_UHR = ruhe(() => { KOPF_UHR = 0; kopf(); });
}
addEventListener('popstate', () => { if (!S.L) return; const a = location.hash.slice(1) || 'start'; if (ANSICHTEN.includes(a) && a !== S.ansicht) gehe(a, true); });

/* Startbild einer Ansicht: WO.startbild als Bühne mit dem Foto der Ansicht (Fotos der Website mit 800/1200 px) */
/* Foto im Bogen des Kopfs: Overview und Colours wie der Bereichs-Entwurf (b09, Pooltisch), die übrigen Ansichten Raum- und Tischfotos (Prüfung 23.11.2026, 7) */
const SB_FOTO = HM.kopfFotos || {};   /* F44: Hausdatei */
const buehneVon = a => `${WEB}assets/bild/${SB_FOTO[a] || HM.kopfFotoSonst}-1200.webp`;
/* die Fotos der übrigen Bereiche liegen bereit, bevor man den Reiter wechselt (sonst bleibt der Bogen beim Wechsel einen Moment leer) */
const SB_BEREIT = [];
/* Bilder der übrigen Ansichten in Ruhezeiten laden und entschlüsseln (FLUESSIG.md), damit das erste Bild nach dem Umschalten sie nicht erst auspacken muss */
function bilderVorbereiten() {
  if (!S.L) return;
  const war = S.ansicht, urls = new Set();
  try { for (const a of TABS) { S.ansicht = a; const h = ({ farben, schriften, fotos, texte, elemente, verlauf }[a] || start)(); (h.match(/\ssrc="([^"]+)"/g) || []).forEach(m => urls.add(m.slice(6, -1).replace(/&amp;/g, '&'))); } }
  catch (x) { /* ein Fehler beim Vorbereiten ändert nichts am Werkzeug */ }
  finally { S.ansicht = war; }
  const l = [...urls].filter(u => !/^data:/.test(u)).slice(0, 160);
  const naechstes = () => { const u = l.shift(); if (!u) return; const i = new Image(); i.decoding = 'async'; i.src = u; SB_BEREIT.push(i); (i.decode ? i.decode() : Promise.resolve()).catch(() => {}).then(() => ruhe(naechstes)); };
  ruhe(naechstes);
}
addEventListener('load', () => setTimeout(() => ruhe(bilderVorbereiten), 2600));
const TABS = ['start', 'farben', 'schriften', 'fotos', 'texte', 'elemente', 'verlauf'];
/* Heros der Unterseiten (Robert 06.12.2026, gewählt auf wahl/hero/: Overview 3, Colours 2, Fonts 1, Photos 2, Lines 4, Logo & elements 1,
   Earlier versions 2). Gebaut wie auf der Wahlseite, aus den Daten des Editors (was Julie ändert, steht sofort auch im Hero). Das Foto oben rechts fällt weg.
   Lage: rechts = Bild rechts neben dem Text, unten = Band unter Titel und Satz. Auftritte: look/hero.css (.mh-k Karten, .mh-z Zeilen, .mh-fx Füllen). */
const HERO_LAGE = { start: 'rechts', farben: 'rechts', schriften: 'rechts', fotos: 'unten', texte: 'unten', elemente: 'rechts', verlauf: 'rechts' };
const HERO_MH = { start: 300, farben: 330, schriften: 320, fotos: 260, texte: 240, elemente: 300, verlauf: 320 };
const HERO_PAL6 = HM.heroFarben || [];   /* F44: Hausdatei */
function heroVis(a) {
  const d = S.d || basis(), sicht = l => (l || []).filter(x => !x.aus);
  const fv = id => nach(d.farben, id), farbe = id => (fv(id) || {}).wert || '#000000', fname = id => (fv(id) || {}).name || id;
  const fotos = sicht(d.fotos), foto = id => fotos.find(f => f.id === id) || fotos[0];
  const bild = (f, gross, st = '') => f ? `<div class="mh-foto"${st ? ` style="${st}"` : ''}><img class="mh-f" src="${esc(adr(gross ? (f.gross || f.klein) : (f.klein || f.gross)))}" alt="${esc(f.titel || '')}" decoding="async"></div>` : '';
  const el = id => sicht(d.elemente).find(e => e.id === id);
  const pal6 = HERO_PAL6.filter(id => fv(id) && !fv(id).aus);
  if (a === 'start') {
    const r = nach(d.rollen, 'titel'), sch = r && nach(d.schriften, r.schrift);
    const sticker = el(HM.heroSticker) || sicht(d.elemente).find(e => e.art === 'sticker');
    return `<div class="mh-o3">
      <div class="mh-k" style="--i:0">${bild(foto(HM.heroFoto), true, 'position:absolute;inset:0')}</div>
      <div class="mh-k mh-baender" style="--i:1">${pal6.map((id, i) => `<i class="mh-fx" style="--i:${i};background:${esc(farbe(id))};color:${(HM.helleSchriftAuf || []).includes(id) ? '#f7f0e5' : '#16140e'}">${esc(fname(id))}</i>`).join('')}</div>
      <div class="mh-k mh-aa mh-tinte" style="--i:2"><span class="mh-mono" style="color:var(--mh-gold)">${esc(r ? r.name : 'Titles')} · ${esc(sch ? sch.name : '')}</span><b style="font-family:${familie(d, 'titel')}">Aa</b></div>
      <div class="mh-k mh-stk mh-papier" style="--i:3">${sticker ? `<span data-svg="${esc(sticker.id)}" role="img" aria-label="${esc(sticker.name)}"></span>` : ''}</div></div>`;
  }
  if (a === 'farben') {
    const welten = sicht(d.welten);
    return `<div class="mh-c2" style="--mh-spalten:${Math.max(1, Math.min(3, welten.length))}">${welten.map((w, k) => { const ids = (w.farben || []).filter(id => fv(id) && !fv(id).aus);
      return `<div class="mh-k ${ids.length > 8 ? 'dicht' : 'weit'}" style="--i:${k}"><header><b>${esc(w.name)}</b><span>${ids.length}</span></header>${ids.map((id, i) => { const v = farbe(id), hell = /^#(f|e|d|c)/i.test(v);
        return `<i class="mh-fx" style="--i:${i};--d:${300 + k * 120}ms;background:${esc(v)};color:${hell ? '#16140e' : '#f7f0e5'}"><span>${esc(fname(id))}</span><span>${esc(v)}</span></i>`; }).join('')}</div>`; }).join('')}</div>`;
  }
  if (a === 'schriften') {
    /* KINILAW: drei Schriften, aber vier Einsätze; je Einsatz eine Zeile wie bei The Cat & Gun (dort vier Schriften), damit die Karte voll ist */
    const gr = { titel: 34, lauf: 22, zahl: 24, druck: 30 };
    return `<div class="mh-s1">${(d.rollen || []).map((r, i) => { const s = nach(d.schriften, r.schrift); if (!s || s.aus) return '';
      const probe = r.id === 'druck' ? (HP.satz || s.probe || '') : (s.probe || '');
      return `<div class="mh-k" style="--i:${i}"><span class="mh-mono">${esc(r.name)} <em>· ${esc(s.name)}</em></span><p style="font-family:'${String(s.familie || s.name).replace(/['"\\<>]/g, '')}';font-size:${gr[r.id] || 28}px">${esc(probe)}</p></div>`; }).join('')}</div>`;
  }
  if (a === 'fotos') {
    /* Zoom-Auftritt nur an den Fotos, die beim Öffnen im Bild stehen (je Band die ersten acht); die übrigen kommen erst nach Sekunden ins Bild,
       wenn der Auftritt längst vorbei wäre. Sieht gleich aus, spart beim Umschalten 40 Ebenen (FLUESSIG.md) */
    const fig = (f, an) => `<figure>${an ? bild(f) : bild(f).replace('<img class="mh-f" ', '<img ')}</figure>`, A = fotos.slice(0, 12), B = fotos.slice(12, 24);
    /* Robert 06.12.2026: die zwei Bänder laufen gegeneinander (oben nach links, unten nach rechts) */
    return `<div class="mh-p2"><div class="mh-band mh-z" style="--i:0"><div class="mh-spur">${A.map((f, i) => fig(f, i < 8)).join('')}${A.map(f => fig(f, false)).join('')}</div></div><div class="mh-band mh-z" style="--i:2"><div class="mh-spur mh-rueck">${B.map(f => fig(f, false)).join('')}${B.map((f, i) => fig(f, i < 8)).join('')}</div></div></div>`;
  }
  if (a === 'texte') {
    /* F44: welche Zeilen ins Band gehören, sagt der Ursprung (Kennung), nicht der Titel; benennt Julie eine Zeile um, bleibt sie im Band */
    const hausZ = new Set(((S.L && S.L.ursprung && S.L.ursprung.texte) || []).filter(x => x.titel === HM.zeileTitel).map(x => x.id));
    const z = sicht(d.texte).filter(x => hausZ.has(x.id) || x.titel === HM.zeileTitel).map(x => x.text), reihe = l => l.map(x => `<span>${esc(x)}</span><b>·</b>`).join('');   /* KINILAW: Punkt statt des Cat & Gun-Et */
    const band = (l, i, rueck) => `<div class="mh-band mh-z" style="--i:${i}"><div class="mh-spur${rueck ? ' mh-rueck' : ''}">${reihe(l)}${reihe(l)}</div></div>`;
    /* KINILAW: sieben Sätze statt vierzehn. Jedes Band bekommt jeden dritten Satz und wiederholt ihn, bis es mindestens sechs trägt: kein Band bleibt leer */
    const teil = i => { const l = z.filter((_, k) => k % 3 === i), q = l.length ? l : z; let r = q.slice(); while (r.length && r.length < 6) r = r.concat(q); return r; };
    return `<div class="mh-l4">${band(teil(0), 0, false)}${band(teil(1), 1, true)}${band(teil(2), 2, false)}</div>`;
  }
  if (a === 'elemente') {
    const w = el('wortmarke'); if (!w) return '';
    return `<div class="mh-e1"><div class="mh-wm mh-k" style="--i:1"><span class="mh-wmbg" role="img" aria-label="${esc(w.name || '')}" data-svg="${esc(w.id)}"></span><span class="mh-masz mh-masz--b">${Math.round(w.b)}</span><span class="mh-masz mh-masz--h">${Math.round(w.h)}</span></div><div class="mh-unten mh-z" style="--i:3"><span><b>${esc(w.name || '')}</b> · ${w.teile.length} ${w.teile.length === 1 ? 'Teil' : 'Teile'}</span><span>${esc(w.teile.map(x => x.name).join(', '))}</span></div></div>`;
  }
  if (a === 'verlauf') {
    const L = (S.L && S.L.verlauf) || [], B = L.length ? [] : (bsp().verlauf || []);
    const alt = L.length ? L[0] : B[B.length - 1];
    const wm = el('wortmarke');
    const kopf3 = alt ? `${L.length ? '' : 'Example · '}${esc(zeit(alt.zeit).split(',')[0])}` : 'Earlier version';
    const blatt = (cls, k, z, x, y, i) => `<div class="mh-blatt ${cls} mh-k" style="--i:${i};--zt:${z};--x:${x};--y:${y};--r:0deg"><span class="mh-mono">${k}</span><b>${esc((nach(d.texte, 'name') || {}).text || HAUS.name || '')}</b><div class="mh-pal">${pal6.map(id => `<i style="background:${esc(farbe(id))}"></i>`).join('')}</div><div class="mh-zeile">${bild(foto(HM.heroFoto))}${wm ? `<span class="mh-wmbg" role="img" aria-label="${esc(wm.name || '')}" style="background-image:url('${esc(adr(wm.datei))}')"></span>` : ''}</div></div>`;
    return `<div class="mh-v2">${blatt('ganzhinten', kopf3, '-140px', '0px', '-88px', 0)}${blatt('hinten', 'Original version', '-70px', '0px', '-44px', 1)}${blatt('', `Now · ${wartet()} waiting in draft`, '0px', '0px', '0px', 2)}</div>`;
  }
  return '';
}
/* Kopf einer Ansicht (Entwurf: .wkopf.p.eheld2, klein ohne Reiter): Foto im Bogen rechts, Kennzeile, grosser Titel, Satz, Stand und Knöpfe */
function held(o) {
  const tabs = o.tabs ? `<nav class="dk-tabs" aria-label="${esc(NAME)}">${TABS.map(a => `<button type="button" class="dk-tab${S.ansicht === a ? ' dk-an' : ''}" data-gehe="${a}"${S.ansicht === a ? ' aria-current="page"' : ''}>${esc(t(a))}</button>`).join('')}</nav>` : '';
  const lage = o.tabs && HERO_LAGE[S.ansicht];
  const bildFeld = lage ? `<div class="dk-wkb mb-hero" style="--mh-mh:${HERO_MH[S.ansicht]}px">${heroVis(S.ansicht)}</div>`
    : `<div class="dk-wkb" style="background-image:url(${buehneVon(S.ansicht)})" role="img" aria-label="${esc((window.WO_HAUS && WO_HAUS.fotoAlt) || '')}"></div>`;
  return `<section class="dk-wkopf dk-p dk-eheld2${o.tabs ? '' : ' dk-klein'}${lage ? ' mh-' + lage : ''}" aria-label="Start" data-r>
    ${bildFeld}
    <div class="dk-wki"><div class="dk-mono">${dic('palette', 'dk-mi')}${zurueckKnopf(`<span class="mb-kt">${String(o.kenn).split(' · ').map(x => `<span>${esc(x)}</span>`).join(' · ')}</span>`)}</div><h1 class="dk-h">${o.h1}</h1>${o.satz ? `<p>${o.satz}</p>` : ''}${o.mitte || ''}
      ${o.stand || o.knoepfe ? `<div class="dk-wkst">${o.stand ? `<span class="dk-stp"><i class="dk-pt dk-gr"></i>${o.stand}</span>` : ''}${o.knoepfe || ''}</div>` : ''}</div>${tabs}</section>`;
}
/* Knopf des Entwurfs (.wk): Zeichen vorn, Text; gold für die Hauptsache */
const wk = (text, i, art = '', attr = '') => `<button type="button" class="dk-wk${art ? ' dk-' + art : ''}" ${attr}>${dic(i)}<span>${text}</span></button>`;
const wkA = (text, i, href, art = '', neu = false) => `<a class="dk-wk${art ? ' dk-' + art : ''}" href="${href}"${neu ? ' target="_blank" rel="noopener"' : ''}>${dic(i)}<span>${text}</span></a>`;
/* Die Leiste mit den Bereichen (Overview · Colours · …) steht in jeder Ansicht, auch bei eingeklappter Seitenleiste (Robert 05.12.2026) */
function titel(ansicht, h1, satz, kn = '', stats = []) {
  return held({ tabs: true, kenn: `${NAME} · ${t(ansicht)}`, h1: esc(t(ansicht)), satz: esc(satz), stand: stats.map(([a, b]) => `${esc(a)} ${esc(b)}`).join(' · '), knoepfe: kn });
}
/* Zwischentitel des Entwurfs (st(): runder Zeichenkreis, Titel, Kennzeile) */
const stitel = (i, h, k, id = '') => `<div class="dk-stitel"${id ? ` id="${id}"` : ''} data-r><span class="dk-snr">${dic(i)}</span><div><h2>${esc(h)}</h2><span class="dk-mono">${esc(k)}</span></div></div>`;
function modusWahl() {
  return `<div class="mb-modus" role="group" aria-label="${esc(t('modus'))}"><span class="mono">${esc(t('modus'))}</span><div class="wo-seg">
    <button type="button" data-modus="einfach" aria-pressed="${S.modus === 'einfach'}">${esc(t('einfach'))}</button><button type="button" data-modus="mehr" aria-pressed="${S.modus === 'mehr'}">${esc(t('mehr'))}</button></div></div>`;
}
function modusLeben() {
  $$('[data-modus]').forEach(b => b.onclick = () => {
    if (S.modus === b.dataset.modus) return;
    S.modus = b.dataset.modus;
    $$('[data-modus]').forEach(x => x.setAttribute('aria-pressed', x === b)); mulden();   /* Gold sofort */
    weich('modus', () => $('#ansicht .mb-leiste-o'), () => {
      zeichne(true);
      /* was unter dem Umschalter neu steht, kommt mit seinen Auftritten herein; Kopf und Umschalter bleiben stehen */
      $$('#ansicht .mb-leiste-o ~ [data-r], #ansicht .mb-leiste-o ~ * [data-r]').forEach(x => x.classList.remove('da', 'steht'));
      auftritte($('#ansicht'));
    });
  });
}

let VORBAU = null;
function zeichne(still = false) {
  const el = $('#ansicht'), a = S.ansicht, y = scrollY;
  /* Ankunft aus einem anderen Werkzeug (wechsel.css: «Bei der Ankunft steht der Inhalt ab dem ersten Bild»): das erste Zeichnen ohne eigene Auftritte.
     Sonst stand jedes Stück ein Bild lang in seiner Startlage (48 px tiefer, kleiner) und sprang dann ans Ziel; nach dem Übergang liefen die Reste der
     Auftritte noch einmal an (Flackern, 06.12.2026). Danach spielen die Auftritte wie immer. */
  const ank = !still && !zeichne.war && document.documentElement.classList.contains('nl-ankunft'); zeichne.war = true;
  const w0 = !still && $('#ansicht .dk-wkopf > .dk-wkb'), altFoto = w0 ? w0.style.backgroundImage : '';
  const fertig = !still && VORBAU && VORBAU.a === a ? VORBAU.f : null; VORBAU = null;
  if (fertig) el.replaceChildren(fertig); else el.innerHTML = ({ farben, schriften, fotos, texte, elemente, verlauf }[a] || start)();
  if (!still) spaeterZeichnen(el);
  ({ farben: farbenLeben, schriften: schriftenLeben, fotos: fotosLeben, texte: texteLeben, elemente: elementeLeben, verlauf: verlaufLeben }[a] || startLeben)();
  modusLeben();
  $$('#ansicht .dk-tabs [data-gehe]').forEach(b => b.onclick = e => { e.preventDefault(); gehe(b.dataset.gehe, false, 'reiter'); });
  mulden();
  reihen();
  kopfGleich();
  fotoKante();   /* Höhe des Heros (bis 20 px über der Reiterleiste) schon im ersten Bild, sonst springen seine Kacheln bei der Ankunft (Flackern, 06.12.2026) */
  if (still) kopfSpaeter();   /* nach einer Eingabe misst eine Ruhezeit die Kopfkarten neu, nie das Umschaltbild (FLUESSIG.md) */
  /* beim Kachelwechsel bleibt die Kopfkarte mit ihrer Reiterleiste stehen (die Leiste bleibt unter dem Finger); ihr Foto, Titel, Text und die Farbkarten kommen herein */
  /* der Kopf wartet ein Bild lang unsichtbar (mb-vor), dann beginnt seine Bewegung: Aufbau und Bewegungsstart liegen so in zwei Bildern (FLUESSIG.md) */
  const k = $('#ansicht .dk-wkopf');
  zeilenTeilen(k && $('.dk-h', k));
  if (k && !still && !ank) { k.classList.add('da', 'mb-vor'); fotoUnter(k, altFoto); requestAnimationFrame(() => { k.classList.add('mb-fest'); k.classList.remove('mb-vor'); }); }
  auftritte(el, still || ank);
  heroRuhe();
  if (still) scrollTo({ top: y });
  leistenZeigen(true); zurueckLage();
}
/* F48 (Prüfung 07.12.2026): die Laufbänder im Kopf (Photos, Lines) halten an, solange der Kopf ganz aus dem Bild ist, und laufen weiter, wenn er zurückkommt */
const HERO_IO = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('mh-ruht', !e.isIntersecting))) : null;
function heroRuhe() { if (!HERO_IO) return; HERO_IO.disconnect(); $$('#ansicht .mb-hero').forEach(h => HERO_IO.observe(h)); }

/* Flüssig (FLUESSIG.md): beim Umschalten baut der Browser zuerst nur, was oben zu sehen ist. Die Teile ab dem dritten unter dem Kopf (sicher unter dem
   Bildschirm) zeichnet er erst, wenn sie in die Nähe kommen; nach 1,2 s oder beim ersten Scrollen ist die Seite wieder ganz gewöhnlich gebaut. */
let SPAET_UHR = 0;
function spaeterZeichnen(el) {
  if (RUHIG()) return;
  clearTimeout(SPAET_UHR);
  const kinder = [...el.children].filter(x => !x.classList.contains('dk-wkopf'));
  kinder.forEach((x, i) => { if (i >= 2) x.classList.add('mb-cv'); });
  const fertig = () => { clearTimeout(SPAET_UHR); removeEventListener('scroll', fertig); $$('#ansicht .mb-cv').forEach(x => x.classList.remove('mb-cv')); };
  SPAET_UHR = setTimeout(fertig, 1200);
  requestAnimationFrame(() => requestAnimationFrame(() => { if ($('#ansicht .mb-cv')) addEventListener('scroll', fertig, { passive: true, once: true }); }));   /* der Sprung nach oben beim Umschalten zählt nicht */
}
/* Kein dunkles Loch (FLUESSIG.md): das alte Foto des Kopfs bleibt stehen, das neue zoomt und blendet direkt darüber ein; danach geht das alte weg */
function fotoUnter(k, alt) {
  const n = k.querySelector(':scope > .dk-wkb'); if (!n || !alt || RUHIG()) return;
  const u = document.createElement('div'), cs = getComputedStyle(n);
  u.className = 'mb-wkb-alt'; u.setAttribute('aria-hidden', 'true'); u.setAttribute('data-wo-bw-nie', '');
  u.style.cssText = `position:absolute;left:${n.offsetLeft}px;top:${n.offsetTop}px;width:${n.offsetWidth}px;height:${n.offsetHeight}px;background-image:${alt};background-size:cover;background-position:${cs.backgroundPosition};border-radius:${cs.borderRadius};pointer-events:none;z-index:${cs.zIndex === 'auto' ? 0 : cs.zIndex}`;
  n.before(u);
  setTimeout(() => u.remove(), 1900);
}
/* Volle Reihen (Fehlerbuch 10a, Prüfung 23.11.2026 Abweichung 4): Farbkarten und Tafeln stehen in Reihen gleicher Länge, auf jeder Breite.
   So viele Spalten, wie Karten in ihrer Mindestbreite Platz haben; die Reihen werden gleichmässig gefüllt (14 Karten bei 6 Plätzen: 5 + 5 + 4),
   jede Reihe reicht über die ganze Breite (Raster mit gemeinsamem Vielfachen, eine Karte spannt so viele Spalten, wie ihre Reihe braucht). */
const REIHEN = [['.li-farben', 160], ['.li-tafeln--breit', 280], ['.mb-tafeln', 210], ['.li-raster', 210], ['.mb-wf__l', 200]];
function reihen(wo = $('#ansicht')) {
  if (!wo) return;
  /* F40: erst alle Raster messen (Breite, Abstand), dann alle Stile schreiben; vorher wechselten Lesen und Schreiben je Raster */
  const raster = $$('.li-farben, .mb-tafeln, .li-raster, .mb-wf__l', wo).map(c => {
    const kids = [...c.children].filter(k => !k.matches('.mb-leer, .li-leer, .mb-zeilen'));
    return [c, kids, kids.length ? c.clientWidth : 0, kids.length ? parseFloat(getComputedStyle(c).columnGap) || 14 : 14];
  });
  raster.forEach(([c, kids, w, gap]) => {
    c.classList.toggle('mb-reihen', kids.length > 0);
    if (!kids.length || !w) return;
    const min = REIHEN.find(([sel]) => c.matches(sel))[1];
    const n = kids.length, platz = Math.max(1, Math.floor((w + gap) / (min + gap)));
    const r = Math.ceil(n / Math.min(n, platz)), q = Math.floor(n / r), rest = n % r;   /* rest Reihen mit q+1 Karten, danach r-rest Reihen mit q */
    const L = rest ? q * (q + 1) : q;
    c.style.setProperty('--sp', L);
    let i = 0;
    for (let z = 0; z < r; z++) { const k = z < rest ? q + 1 : q; for (let j = 0; j < k; j++) kids[i++].style.gridColumn = 'span ' + (L / k); }
  });
}
/* F40: beim Ziehen am Fensterrand ziehen nur die Reihen in jedem Bild mit; die sieben Kopfkarten werden erst gemessen, wenn die Breite 150 ms ruht */
let reihenUhr, kopfUhr = 0;
addEventListener('resize', () => {
  cancelAnimationFrame(reihenUhr); reihenUhr = requestAnimationFrame(() => {
    reihen();
    reihen($('#fenster'));
    titelPassen($('#ansicht .dk-h'));
  });
  clearTimeout(kopfUhr); kopfUhr = setTimeout(() => { kopfUhr = 0; kopfGleich(); }, 150);
});

/* Auftritte (R17, wie die Vorlage): was im ersten Bild steht, federt der Reihe nach herein (höchstens 22), alles darunter steht sofort. Nur transform. */
/* Unschärfe auf eigener Ebene (Oberchat 06.12.2026, wie Guests fe180bcf): beim Scrollen hakte es, wenn bis zu zwölf Karten zugleich unscharf hereinkamen, weil
   jede Karte in jedem Bild mit ihrer Unschärfe neu gezeichnet wurde. Nur für die Dauer des Auftritts bekommt die Karte eine eigene Ebene (will-change), die Grafik legt
   Unschärfe, Weg und Deckkraft darüber, ohne neu zu zeichnen; am Ende des Auftritts wird sie frei. Unschärfe, Weg, Dauer und Staffel bleiben gleich. */
const blurEbene = x => { x.classList.add('mb-blur'); x.style.willChange = 'transform, opacity, filter'; clearTimeout(x.__mbEbene); x.__mbEbene = setTimeout(() => ebeneFrei(x), 2600); };
const ebeneFrei = x => { clearTimeout(x.__mbEbene); x.__mbEbene = 0; if (x.style.willChange) x.style.removeProperty('will-change'); };
addEventListener('animationend', e => { const x = e.target; if (x.__mbEbene && (/^mb-karte-weg/.test(e.animationName) || (e.animationName === 'mb-karte-ein' && document.documentElement.classList.contains('mb-leicht')))) ebeneFrei(x); }, true);   /* F21: ohne Grafikkarte läuft nur das Einblenden */
const unscharfIO = x => { if ((auftritte.nb || 0) < 12) { auftritte.nb = (auftritte.nb || 0) + 1; blurEbene(x); } };
/* Titel in Zeilen teilen: jedes Wort ein Stück, das seine Zeile kennt (--z), damit die Zeilen nacheinander hochrollen */
function zeilenTeilen(h) {
  if (!h || h.dataset.zeilen) return;
  h.dataset.zeilen = '1';
  /* KINILAW: erst ganz übersetzen (Laufzeit-Wortliste), dann in Wörter teilen; sonst käme jedes Wort einzeln durch die Liste («Früher Fassungen») */
  const ganz = deutsch(h.textContent);
  h.setAttribute('aria-label', ganz);
  h.innerHTML = ganz.split(/\s+/).map(w => `<span class="mb-w" data-sprache-nicht>${esc(w)}</span>`).join('<span class="mb-wortabstand" data-sprache-nicht> </span>');
  titelPassen(h);
  if (document.fonts) document.fonts.ready.then(() => { if (h.isConnected) titelPassen(h); });
}
function titelPassen(h) {
  if (!h || !h.dataset.zeilen) return;
  /* Am Layout messen, damit laufende Animationen die Schriftgrösse nicht beeinflussen. */
  const woerter = $$('.mb-w', h);
  h.style.fontSize = '';
  const breite = h.clientWidth - 2;
  const laengstes = Math.max(0, ...woerter.map(wort => wort.offsetWidth));
  if (breite > 0 && laengstes > breite) {
    h.style.fontSize = (parseFloat(getComputedStyle(h).fontSize) * breite / laengstes - .5).toFixed(1) + 'px';
  }
  let top = null, z = -1;
  let w = 0;   /* --z: Zeile, --w: Wort in der Zeile (110 ms je Zeile, 45 ms je Wort, TEMPO.md) */
  woerter.forEach(s => { if (top === null || Math.abs(s.offsetTop - top) > 4) { z++; w = 0; top = s.offsetTop; } s.style.setProperty('--z', z); s.style.setProperty('--w', w++); });
}
/* Firefox-Durchgang 10.12.2026: ob ein Stück im ersten Bild steht, zählt nach seinem Platz ohne die Startbewegung (48 px tiefer, 94 %). Sonst blieb eine Karte,
   deren Oberkante knapp im Bild lag, leer stehen, bis man scrollte (je nach Ladezeit in Firefox oder Chromium). */
function ohneStart(x, b) {
  if (b.top < innerHeight) return b.top;
  const t = getComputedStyle(x).transform; if (!t || t === 'none' || typeof DOMMatrixReadOnly !== 'function') return b.top;
  const m = new DOMMatrixReadOnly(t), d = m.d || 1;
  return b.top - m.f - (1 - d) * (b.height / d) / 2;
}
function auftritte(r, still) {
  $$('[data-r]', r).forEach(wieder);
  const alle = $$('[data-r]', r).filter(x => !x.classList.contains('da'));
  if (still || RUHIG()) { alle.forEach(x => x.classList.add('da', 'steht')); return; }
  const H = innerHeight; let n = 0;
  if (r === $('#ansicht')) auftritte.nb = 0;   /* Unschärfe höchstens an zwölf Stücken je Ansicht */
  const unscharf = x => { if ((auftritte.nb || 0) < 12) { auftritte.nb = (auftritte.nb || 0) + 1; blurEbene(x); } };
  /* was unterhalb des ersten Bilds steht, federt beim Hereinscrollen an seinen Platz (oberflaeche_pruefen.js Punkt 11), auch nur über transform */
  /* unter dem Rand: dieselbe Bewegung, sobald 15 % des Stücks im Bild sind (bei sehr hohen Stücken: 15 % der Fensterhöhe) */
  if (!auftritte.io && 'IntersectionObserver' in window) auftritte.io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && (e.intersectionRatio >= 0.15 || e.intersectionRect.height >= innerHeight * 0.15)) { e.target.style.setProperty('--i', 0); unscharfIO(e.target); e.target.classList.add('da'); auftritte.io.unobserve(e.target); } }), { threshold: [0, 0.05, 0.1, 0.15, 0.3] });
  /* im ersten Bild: Reihe für Reihe (gleiche Oberkante = gleiche Reihe), 70 ms je Reihe, höchstens sieben Reihen Staffel */
  const sicht = [], tops = [];
  alle.forEach(x => { if (auftritte.io && x.closest('.mb-cv')) { auftritte.io.observe(x); return; } const b = x.getBoundingClientRect(), t0 = ohneStart(x, b); if (t0 < H && b.bottom > 0 && n++ < 40) { sicht.push([x, b.top]); if (!tops.some(t => Math.abs(t - b.top) < 12)) tops.push(b.top); } else if (t0 >= H && auftritte.io) auftritte.io.observe(x); else x.classList.add('da', 'steht'); });
  tops.sort((a, b) => a - b);
  /* höchstens acht Stücke beginnen im selben Bild (FLUESSIG.md): die übrigen einer Reihe folgen je acht um 33 ms später */
  const proReihe = {};
  /* gestartet werden je Bild höchstens acht, in der Reihenfolge ihrer Staffel: so verteilt sich die Arbeit über die ersten Bilder */
  const los = [];
  sicht.forEach(([x, t]) => { const d = Math.min(tops.findIndex(v => Math.abs(v - t) < 12), 7), k = proReihe[d] = (proReihe[d] || 0) + 1, i = d + Math.floor((k - 1) / 8) * 0.3; x.style.setProperty('--i', i); unscharf(x); los.push([i, x]); });
  los.sort((p, q) => p[0] - q[0]);
  const schub = () => { los.splice(0, 8).forEach(([, x]) => { if (x.isConnected) x.classList.add('da'); }); if (los.length) requestAnimationFrame(schub); };
  if (los.length) requestAnimationFrame(() => requestAnimationFrame(schub));
}
/* Auftritte in beide Richtungen (Robert 06.12.2026: «Ich will, dass es in beide Richtungen immer wieder passiert. Egal wie oft ich hoch oder runter
   scrolle. auf allen seiten»): hat ein Stück das Bild ganz verlassen, geht es dort still an seinen Anfang zurück. Oben hinaus heisst: es kommt beim
   Hochscrollen von oben herein, unten hinaus: von unten. Taucht es wieder auf (15 % des Stücks oder 15 % der Fensterhöhe), spielt sein Auftritt neu,
   Reihe für Reihe gestaffelt. Gilt für die Stücke mit data-r (Karten, Kacheln, Zeilen, Bilder, Farbfüllungen, Kopf) und die Titel und Karten, die das
   Kleid bewegt (data-wo-bw). Nur transform, translate, clip-path, opacity und filter: die Seite verschiebt sich nie. */
const WIEDER = new WeakSet();
/* wann ein Stück spielt und wann es zurückgeht, sagt die gemeinsame Vorlage wiederkehr.js (TEMPO.md, 06.12.2026): spielen ab 15 % im Bild, zurück erst
   160 px jenseits des Rands, Staffel in Scrollrichtung; dir 1 = kommt von unten, -1 = von oben. Die Auftritte selbst bleiben die eigenen Klassen. */
let WK_N = 0, WK_T = 0;
const WK = window.Wiederkehr ? Wiederkehr({
  an(x, dir, i) {
    if (x.classList.contains('da') || x.classList.contains('wo-bw-da')) return;   /* spielt schon (erstes Bild, Besuch eines Bereichs) */
    x.classList.toggle('mb-oben', dir < 0);
    const t = performance.now(); if (t - WK_T > 60) WK_N = 0; WK_T = t;   /* Unschärfe auf höchstens zwölf Stücken je Schub */
    if (x.hasAttribute('data-r')) {
      x.style.setProperty('--i', i);
      if (x.classList.contains('dk-wkopf')) x.classList.add('da', 'mb-fest');
      else { if (WK_N++ < 12) blurEbene(x); x.classList.add('da'); }
    } else if (x.hasAttribute('data-wo-bw-art')) { x.setAttribute('data-wo-bw', x.getAttribute('data-wo-bw-art')); x.style.setProperty('--wo-bw-i', i); x.classList.add('wo-bw-da'); }
  },
  aus(x) {
    const oben = x.getBoundingClientRect().bottom < innerHeight / 2;   /* F46: erst lesen, dann Klassen setzen (vorher eine Layout-Rechnung je Stück) */
    if (x.classList.contains('da') || x.classList.contains('wo-bw-da')) x.classList.add('mb-weg');   /* wartet unsichtbar an seinem Platz, ohne Verschiebung */
    x.classList.toggle('mb-oben', oben);   /* Karten mit Bild warten sichtbar an ihrem Startpunkt: oben hinaus = Start oben */
    if (x.hasAttribute('data-r')) { x.classList.remove('da', 'steht', 'mb-blur', 'mb-fest'); ebeneFrei(x); }
    else if (x.hasAttribute('data-wo-bw-art')) { x.setAttribute('data-wo-bw', x.getAttribute('data-wo-bw-art')); x.classList.remove('wo-bw-da'); }
  }
}) : null;
function wieder(el) {
  if (!WK || RUHIG() || WIEDER.has(el)) return;
  WIEDER.add(el); WK.beobachte(el);
}
/* die Stücke, die das Kleid (oberflaeche/bewegung.js) bewegt, bekommen ihr Merkmal nach dem Zeichnen: dann kommen sie dazu */
new MutationObserver(ms => ms.forEach(m => { const x = m.target; if (x.hasAttribute('data-wo-bw-art') && x.closest('#ansicht')) wieder(x); }))
  .observe(document.body, { subtree: true, attributes: true, attributeFilter: ['data-wo-bw-art'] });


/* ---------------------------------------------------------------- Bilder und Elemente */
/* Fotos der Website stehen im Fundus als /tide-werkbank/werkzeuge/assets/…: relativ zur Website-Wurzel zwei Ebenen höher (F25), so laden sie auch unter einer Unteradresse */
const adr = p => !p ? '' : /^\/assets\//.test(p) ? WEB + p.slice(1) : /^(https?:|data:|blob:|\/)/.test(p) ? p : FUNDUS + p;
function schriftenLaden() {
  let st = $('#mb-schriften'); if (!st) { st = document.createElement('style'); st.id = 'mb-schriften'; document.head.appendChild(st); }
  const d = S.d || basis();
  st.textContent = d.schriften.map(s => {
    const g = s.schnitte && s.schnitte.length ? Math.min(...s.schnitte) + ' ' + Math.max(...s.schnitte) : '400';
    return `@font-face{font-family:'${String(s.familie || s.name).replace(/['"\\<>]/g, '')}';src:url('${adr(s.datei).replace(/['"\\<>]/g, '')}');font-weight:${g};font-style:normal;font-display:swap}`;
  }).join('\n');
}
const familie = (d, rolle) => { const r = nach(d.rollen, rolle); const s = r && nach(d.schriften, r.schrift); return s ? `'${String(s.familie || s.name).replace(/['"\\<>]/g, '')}'` : 'serif'; };
/* F26 (Prüfung 07.12.2026): vor dem Einsetzen per innerHTML wird jede Zeichnung auch im Browser gereinigt (auch Dateien, die vor der neuen Reinigung im
   Server hochgeladen wurden): nur Zeichen-Elemente im SVG-Namensraum, kein <style> (gälte für die ganze Seite), keine on…-Attribute, Verweise nur innerhalb
   der Zeichnung oder als eingebettetes Bild, keine fremden Adressen in Stilwerten. */
const SVG_NS = 'http://www.w3.org/2000/svg';
const SVG_ERLAUBT = new Set('svg g path rect circle ellipse line polyline polygon text tspan textPath defs use symbol clipPath mask linearGradient radialGradient stop pattern title desc image marker filter feGaussianBlur feOffset feBlend feColorMatrix feComposite feFlood feMerge feMergeNode feMorphology feDropShadow'.split(' '));
function svgSauber(txt) {
  if (!txt) return '';
  let doc; try { doc = new DOMParser().parseFromString(txt, 'image/svg+xml'); } catch (e) { return ''; }
  const w = doc.documentElement; if (!w || w.namespaceURI !== SVG_NS || w.localName !== 'svg' || doc.querySelector('parsererror')) return '';
  const fremd = v => { const r = String(v).replace(/[\u0000-\u0020]+/g, '').toLowerCase(); return String(v).includes('\\') || /javascript:|expression\(|@import|</.test(r) || (r.match(/url\([^)]*\)?/g) || []).some(u => !/^url\(['"]?#[\w.:-]+['"]?\)$/.test(u)); };
  [...w.querySelectorAll('*')].forEach(el => { if (el.isConnected && (el.namespaceURI !== SVG_NS || !SVG_ERLAUBT.has(el.localName))) el.remove(); });
  [w, ...w.querySelectorAll('*')].forEach(el => [...el.attributes].forEach(a => {
    const n = a.localName.toLowerCase();
    if (n.startsWith('on') || n === 'class') el.removeAttributeNode(a);
    else if (n === 'href') { if (!(a.value.startsWith('#') || /^data:image\/(png|jpeg|webp);base64,/.test(a.value))) el.removeAttributeNode(a); }
    else if (fremd(a.value)) el.removeAttributeNode(a);
  }));
  return new XMLSerializer().serializeToString(w);
}
/* F52 (Prüfung 07.12.2026): ein Fehlschlag oder eine leere Antwort bleibt nicht im Zwischenspeicher, der nächste Besuch fragt neu */
async function svgVon(e) {
  const k = e.datei;
  if (!S.svg[k]) {
    const p = fetch(FUNDUS + k).then(r => r.ok ? r.text() : '').then(svgSauber);
    S.svg[k] = p;
    const vergiss = () => { if (S.svg[k] === p) S.svg[k] = null; };
    p.then(t => { if (!t) vergiss(); }, vergiss);
  }
  return S.svg[k].catch(() => '');
}
/* gleiche Färbung wie fundus.js (Fundus.faerben), aber aus dem Entwurf im Editor, damit jede Eingabe sofort zu sehen ist */
function faerben(svg, e, d) {
  let s = svg;
  e.teile.forEach(tt => {
    const w = (tt.wert || (nach(d.farben, tt.farbe) || {}).wert || '#000000').replace(/[^#0-9a-fA-F]/g, '');
    s = s.replace(new RegExp(`fill="[^"]*" data-tf="${tt.id}"`, 'g'), `fill="${w}" data-tf="${tt.id}"`).replace(new RegExp(`stroke="[^"]*"( data-tf="[^"]*")? data-ts="${tt.id}"`, 'g'), (m, f) => `stroke="${w}"${f || ''} data-ts="${tt.id}"`);
  });
  return s.split("font-family:'DM Serif Display'").join('font-family:' + familie(d, 'druck')).split("font-family:'Archivo Expanded'").join('font-family:' + familie(d, 'druck')).split("font-family:'Instrument Sans'").join('font-family:' + familie(d, 'lauf'));   /* KINILAW: Titel im Druck in Archivo Expanded */
}
/* F52 und F40: alle Zeichnungen zugleich holen, dann in einem Zug einsetzen; scheitert eine, bleiben die anderen nicht leer */
async function elementeMalen(root = document) {
  const orte = $$('[data-svg]', root).map(ort => [ort, nach(S.d.elemente, ort.dataset.svg)]).filter(([, e]) => e);
  const svgs = await Promise.all(orte.map(([, e]) => svgVon(e)));
  orte.forEach(([ort, e], i) => { if (svgs[i] && ort.isConnected) ort.innerHTML = faerben(svgs[i], e, S.d).replace(/ width="[^"]*" height="[^"]*"/, ''); });
}

/* ---------------------------------------------------------------- Farben: Rechnen */
const hex2rgb = h => { const m = /^#?([0-9a-f]{6})$/i.exec(String(h).trim()); if (!m) return null; const n = parseInt(m[1], 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const rgb2hex = (r, g, b) => '#' + [r, g, b].map(x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('');
function leucht(h) { const c = hex2rgb(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }
function kontrast(a, b) { const x = leucht(a), y = leucht(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
const urteil = k => k >= 7 ? 'AAA · all text' : k >= 4.5 ? 'AA · all text' : k >= 3 ? 'AA · large text only' : 'Too weak for text';
const dunkelGenug = h => leucht(h) < .4;
function stufen(h) {   // Abstufungen: vier heller, die Farbe, vier dunkler
  const c = hex2rgb(h), aus = [];
  [.8, .6, .4, .2].forEach(f => aus.push(rgb2hex(...c.map(v => v + (255 - v) * f))));
  aus.push(h);
  [.2, .4, .6, .8].forEach(f => aus.push(rgb2hex(...c.map(v => v * (1 - f)))));
  return aus;
}
/* Bestimmende Farben eines Bildes: k-Mittel über bis zu 12 000 Punkte, sechs Farben nach Fläche, keine zwei fast gleichen */
function bestimmende(img, k = 6) {
  const c = document.createElement('canvas'), m = 160 / Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height);
  c.width = Math.max(1, Math.round((img.naturalWidth || img.width) * Math.min(1, m))); c.height = Math.max(1, Math.round((img.naturalHeight || img.height) * Math.min(1, m)));
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, c.width, c.height);
  const p = x.getImageData(0, 0, c.width, c.height).data, pts = [];
  for (let i = 0; i < p.length; i += 4) if (p[i + 3] > 200) pts.push([p[i], p[i + 1], p[i + 2]]);
  if (!pts.length) return [];
  let mitte = []; for (let i = 0; i < k * 3; i++) mitte.push(pts[Math.floor((i + .5) * pts.length / (k * 3))]);
  let grp = [];
  for (let r = 0; r < 10; r++) {
    grp = mitte.map(() => [0, 0, 0, 0]);
    pts.forEach(q => { let b = 0, bd = 1e9; mitte.forEach((m2, j) => { const dd = (q[0] - m2[0]) ** 2 + (q[1] - m2[1]) ** 2 + (q[2] - m2[2]) ** 2; if (dd < bd) { bd = dd; b = j; } }); const g = grp[b]; g[0] += q[0]; g[1] += q[1]; g[2] += q[2]; g[3]++; });
    mitte = grp.map((g, j) => g[3] ? [g[0] / g[3], g[1] / g[3], g[2] / g[3]] : mitte[j]);
  }
  const l = mitte.map((m2, j) => ({ hex: rgb2hex(...m2), n: grp[j][3], c: m2 })).filter(x => x.n).sort((a, b) => b.n - a.n), aus = [];
  l.forEach(x => { if (aus.length < k && !aus.some(y => Math.hypot(y.c[0] - x.c[0], y.c[1] - x.c[1], y.c[2] - x.c[2]) < 38)) aus.push(x); });
  return aus.map(x => ({ hex: x.hex, anteil: x.n / pts.length }));
}
/* Schlüssel für Neues. Mehrere Stücke im selben Augenblick (neun Abstufungen, sechs Farben eines Fotos) dürfen nie denselben bekommen,
   sonst weist der Server das Speichern ab («Two colours have the same key», Abnahme 28.11.2026): die Zählnummer macht jeden eindeutig. */
let NEU_NR = Math.floor(Math.random() * 1296);
const neueId = p => p + Date.now().toString(36).slice(-6) + (NEU_NR++ % 1296).toString(36);

/* ---------------------------------------------------------------- Übersicht */
function start() {
  const d = S.d, sicht = k => d[k].filter(x => !x.aus);
  const fs = sicht('fotos'), farbenS = sicht('farben');
  const welt0 = sicht('welten')[0], vorn = welt0 ? welt0.farben.map(i => nach(d.farben, i)).filter(f => f && !f.aus) : farbenS;
  const chips = (l, gross) => `<div class="dk-echips${gross ? ' dk-gross' : ''}">${l.map(f => `<span><i style="--c:${esc(f.wert)}"></i><em>${esc(f.wert.toUpperCase())}</em></span>`).join('')}</div>`;
  /* Robert 05.12.2026 (Wahlseite Farbfelder, A1 und B3): im Kopf Farbkarten mit Namensband, in der Kachel «Colours» ein Mosaik aus sechs Feldern */
  const fkarten = l => `<div class="sw-fchips">${l.map((f, i) => `<span class="sw-fchip"><i style="--c:${esc(f.wert)};--i:${i}"></i><span><b>${esc(f.name)}</b><em>${esc(f.wert.toUpperCase())}</em></span></span>`).join('')}</div>`;
  const mosaik = l => `<span class="sw-mosaik">${l.map((f, i) => `<i style="--c:${esc(f.wert)};--i:${i}" title="${esc(f.name)}"></i>`).join('')}</span>`;
  const z = S.L.zuletzt, wl = S.L.verlauf.filter(v => v.art === 'veroeffentlicht').length;
  const teil = (ziel, i, n, sub, bild) => `<button type="button" class="dk-et2 dk-p" data-gehe="${ziel}" data-r><span class="dk-etv">${bild}</span><span class="dk-bdt"><span class="dk-o2i">${dic(i)}</span><b>${esc(n)}</b><i>${esc(sub)}</i></span></button>`;
  const rolle = id => { const r = nach(d.rollen, id); const sch = r && nach(d.schriften, r.schrift); return { r, sch }; };
  const saetze = sicht('texte'), tz = id => nach(saetze, id) || {};
  const wege = (window.WO_HAUS && WO_HAUS.wege) || {};
  const wohin = [['sticker', 'Sticker editor', wege.sticker, 'st-sticker-tide-schatten.webp', 'Sticker in den Farben des Hauses'], ['druck', 'Print & feed', wege.druck, 'st-zimmerkarte-schatten.webp', 'Schilder, Karten, Beiträge'], ['buch', 'Brand book', wege.buch, 'st-karte-restaurants.webp', 'Photos, logo files, colour values']];
  const zeilenL = ['name', 'ort', 'zeiten'].map(tz).filter(x => x.id);
  const zeilenVorschau = zeilenL.map(x => x.id === 'name' ? `<b style="font-family:${familie(d, 'titel')}">${esc(x.text)}</b>` : `<span>${esc(x.text)}</span>`).join('');
  return `${held({ tabs: true, kenn: `${NAME} · ${HAUS.name || ''}`, h1: 'Ihr Markenbuch', satz: 'Colours, fonts, photos, lines and elements of the house. Sticker editor, Print &amp; feed and the Brand book take them from here.',
      /* Robert 06.12.2026, Overview 3: Text wie auf der Wahlseite (Kennzeile, Titel, Satz, Stand, Knöpfe); die sechs Farben stehen im Hero */
      stand: `${mz(farbenS.length, 'colour', 'colours')} · ${mz(fs.length, 'photo', 'photos')}`,
      knoepfe: wk(esc(t('vgl')), 'vergleich', '', 'data-wie="mb-vgl"') + wk(esc(t('raus')), 'senden', 'gold', 'data-wie="mb-raus"') })}
    ${stitel('palette', 'Five parts and earlier versions', 'What the editor holds')}
    <div class="dk-eteile">
      ${teil('farben', 'palette', t('farben'), `In ${mz(sicht('welten').length, 'palette', 'palettes')}: ${sicht('welten').map(w => w.name).join(', ')}`, mosaik(farbenS.filter(f => !welt0 || welt0.farben.includes(f.id)).slice(0, 6)))}
      ${teil('schriften', 'schrift', t('schriften'), `${mz(sicht('rollen').length, 'use', 'uses')}, each with one font`, `<span class="dk-tschrift2"><b style="font-family:${familie(d, 'titel')}">Aa</b><span>${sicht('schriften').slice(0, 3).map(x => esc(x.name)).join(' · ')}</span></span>`)}
      ${teil('fotos', 'foto', t('fotos'), 'The photos of the website, each with its title', `<span class="dk-tfoto">${fs.slice(0, 4).map(f => `<i style="background-image:url('${esc(adr(f.klein))}')"></i>`).join('')}</span>`)}
      ${teil('texte', 'zeilen', t('texte'), 'Name, place, opening hours and the sentences of the house', `<span class="dk-tzeil">${zeilenVorschau}</span>`)}
      ${teil('elemente', 'sticker', t('elemente'), 'Logo, Welle, Siegel und Sticker', `<span class="dk-telem"><img src="${LOOK}wortmarke-weiss.svg" alt="" width="84" height="56"><span data-svg="sticker-tide"></span><span data-svg="sticker-faehre"></span></span>`)}
      ${teil('verlauf', 'verlauf', t('verlauf'), z ? `Zuletzt veröffentlicht am ${zeit(z.zeit)}.` : '«Original version» is the brand collection as built', `<span class="dk-tver"><span>${dic('lagen')}${wl ? mz(wl, 'published version', 'published versions') : 'Original version'}</span><span>${dic('zurueck')}Bring into draft</span></span>`)}
    </div>
    ${stitel('lagen', 'Where the brand goes', 'Publishing puts the changes into every tool')}
    <div class="dk-ezs2">${wohin.map(([i, n, href, b, x]) => `<a class="dk-ez2 dk-p" href="${esc(href || '#')}" data-r><span class="dk-ezb2"><img src="${LOOK}${b}"${b.includes('-schatten') ? ' class="mb-schatten"' : ''} alt="" decoding="async"></span><span class="dk-ezt"><span class="dk-dsym">${dic(i)}</span><span><b>${esc(n)}</b><i>${esc(x)}</i></span></span></a>`).join('')}</div>
    ${stitel('schrift', 'Which font for what', mz(sicht('rollen').length, 'use', 'uses'))}
    <div class="dk-eschr">${sicht('rollen').map(r => { const sch = nach(d.schriften, r.schrift); return `<button type="button" class="dk-es dk-p" data-gehe="schriften" data-r><span class="dk-mono">${esc(r.name)}</span><b style="font-family:${familie(d, r.id)}">${esc(tz('name').text || HAUS.name || '')}</b><i>${esc(sch ? sch.name : '')}</i></button>`; }).join('')}</div>
    <section class="dk-wdt dk-p" data-r><div class="dk-kopf"><div><div class="dk-mono">${dic('zeilen', 'dk-mi')}${esc(t('texte'))}</div><h4>The lines the design tools use</h4></div>${wk(esc(t('oeffnen')), 'pfeil', '', 'data-gehe="texte"')}</div>
      <ul class="dk-dl">${zeilenL.map(x => `<li><span class="dk-dsym">${dic('zeilen')}</span><div><i>${esc(x.titel)}</i><b>${esc(x.text)}</b></div><span class="dk-mono dk-quelle">${esc(quelleText(x.quelle))}</span></li>`).join('')}</ul>
      <p class="dk-hin">Under each line stands where it comes from. A line may not stay empty.</p></section>`;
}
function startLeben() { $$('#ansicht [data-gehe]').forEach(b => b.onclick = e => { e.preventDefault(); gehe(b.dataset.gehe); }); wieLeiste(); elementeMalen($('#ansicht')); aaPassen(); }
/* KINILAW (11.12.2026): Archivo Expanded ist breiter als die Titelschrift der Vorlage; das grosse «Aa» im Kopf der Übersicht wird so weit kleiner, dass es in seine Tafel passt
   (sonst ragt es bei 1280 und 1440 über den Rand). Noch einmal, sobald die Schriften geladen sind, und bei jeder neuen Fensterbreite. */
function aaPassen() {
  $$('#ansicht .mh-aa b').forEach(x => {
    const fit = () => {
      x.style.fontSize = ''; x.style.lineHeight = '';
      const r = document.createRange(); r.selectNodeContents(x); const tb = r.getBoundingClientRect().width, fb = x.getBoundingClientRect().width;
      /* die Zeilenhöhe bleibt die der vollen Grösse, sonst bleibt unter dem kleineren «Aa» ein Loch in der Tafel */
      if (tb > 0 && fb > 0 && tb > fb - 2) { const lh = getComputedStyle(x).lineHeight; x.style.fontSize = Math.floor(parseFloat(getComputedStyle(x).fontSize) * (fb - 4) / tb) + 'px'; x.style.lineHeight = lh; }
    };
    fit();
    if (document.fonts && document.fonts.load) document.fonts.load(getComputedStyle(x).font, 'Aa').then(fit, () => {});
  });
}
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => aaPassen());
addEventListener('resize', () => { clearTimeout(aaPassen.z); aaPassen.z = setTimeout(aaPassen, 120); });
/* Knöpfe im Kopf mit data-wie lösen den gleichnamigen Knopf der Leiste aus und tragen dessen Zustand (gesperrt, Hinweis) */
function wieLeiste() { $$('#ansicht [data-wie]').forEach(b => { const z = document.getElementById(b.dataset.wie); if (!z) return; b.disabled = z.disabled; b.title = z.title || ''; b.onclick = () => z.click(); }); }

/* ---------------------------------------------------------------- Farben */
function farbKarte(f, i) {
  const rgb = hex2rgb(f.wert) || [0, 0, 0], b = nach(S.base.farben, f.id), neu = !b, ge = b && !gleich(b, f);
  return `<button class="li-farbe${f.aus ? ' mb-aus' : ''}${neu || ge ? ' mb-offen' : ''}" type="button" data-farbe="${esc(f.id)}" style="--c:${esc(f.wert)}" data-r>
    <span class="li-farbe__f">${neu ? '<em class="mb-marke">New</em>' : ge ? '<em class="mb-marke">Changed</em>' : ''}${f.aus ? `<em class="mb-marke mb-marke--aus">${esc(t('aus_t'))}</em>` : ''}</span>
    <span class="li-farbe__n"><b>${esc(f.name)}</b><small>${esc(f.notiz || '')}</small></span>
    <span class="li-farbe__w"><span>${esc(f.wert.toUpperCase())}</span><span class="li-farbe__rgb">RGB <i>${rgb.join(' · ')}</i></span></span></button>`;
}
/* Farben geordnet (Robert 05.12.2026, Wahlseite «Colours», Fassung 3 «Wegweiser links»): links ein Wegweiser mit Palette und Tönen, der beim Scrollen
   mitgeht; rechts jede Palette als Tafel, darin die Farben nach Ton (aus dem Farbwert berechnet), so viele Töne nebeneinander, wie in eine Reihe passen.
   Die Karte zeigt Feld, Name und HEX; ein Klick öffnet unter der Reihe die Schublade mit Notiz, RGB, Ton, Verwendung und «Change colour» / «Hide». */
const F_TOENE = [['dunkel', 'Dunkel', '#16140e'], ['hell', 'Hell', '#f7f0e5'], ['grau', 'Grau', '#6c6960'], ['rot', 'Rot', '#40391a'], ['gelb', 'Gelb & Orange', '#f2c94c'], ['gruen', 'Grün', '#3f3015'], ['blau', 'Blau', '#24405f'], ['holz', 'Holz & Braun', '#91783d']];   /* KINILAW: Blau für die Standortfarben (Brandung, Elbnebel, Hafenblau) */
function fHsl(h) {
  const c = hex2rgb(h) || [0, 0, 0], r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  let hu = 0; if (d) { hu = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; hu *= 60; if (hu < 0) hu += 360; }
  return { h: hu, s, l };
}
function fTon(f) {
  const { h, s, l } = fHsl(f.wert);
  if (l < 0.16) return 'dunkel';
  if (l > 0.93 || (l > 0.84 && s < 0.6)) return 'hell';   /* KINILAW: Papier und das helle K Ton in Ton zählen zu Hell */
  if (s < 0.16) return 'grau';
  if (h >= 290 || h < 15) return 'rot';
  if (h >= 60 && h < 180) return 'gruen';
  if (h < 60) return s < 0.6 || l < 0.45 ? 'holz' : 'gelb';
  if (h >= 180 && h < 290) return 'blau';
  return 'rot';
}
const fTonName = k => (F_TOENE.find(t => t[0] === k) || [, k])[1];
const fTonFarbe = k => (F_TOENE.find(t => t[0] === k) || [, , '#888888'])[2];
const fGruppen = fs => F_TOENE.map(([k]) => [k, fs.filter(f => fTon(f) === k).sort((a, b) => fHsl(a.wert).l - fHsl(b.wert).l)]).filter(([, x]) => x.length);
function fSpalten(anzahl) {
  const hoch = Math.max(1, Math.min(anzahl, innerWidth < 640 ? 3 : 6));
  /* KINILAW (Leerraum-Regel): geht die Zahl in gleich volle Reihen auf (8 = 4 + 4), gilt das; sonst wie bisher */
  for (let s = hoch; s >= Math.max(2, Math.ceil(hoch / 2)); s--) if (anzahl % s === 0) return s;
  let spalten = hoch;
  while (anzahl % spalten && (anzahl % spalten) * 2 <= spalten) spalten--;
  return spalten;
}
const F_KURZ = { dunkel: 'Dunkel', hell: 'Hell', grau: 'Grau', rot: 'Rot', gelb: 'Gelb', gruen: 'Grün', blau: 'Blau', holz: 'Holz' };
/* Von links nach rechts (Robert 05.12.2026: «die Farben sollen sich von links nach rechts auffüllen … das ist eine Grundregel»): alle Farben einer
   Palette in einem Raster mit fester Spaltenzahl, gleich gross, der Reihe nach; die Töne laufen hintereinander weiter, der Ton steht klein über seiner
   ersten Karte. Nie eine Karte über die Reihe gestreckt. */
function fTonReihen(fs, kenn) {
  let nr = 0;
  const karten = fGruppen(fs).flatMap(([k, x]) => x.map((f, i) => {
    const b = nach(S.base.farben, f.id), neu = !b, ge = b && !gleich(b, f);
    return `<button type="button" class="sw-k${f.aus ? ' mb-aus' : ''}${neu || ge ? ' mb-offen' : ''}" data-fk="${esc(f.id)}"${i ? '' : ` id="mb-w-${esc(kenn)}-${k}"`}>
      <span class="sw-k__ton">${i ? '' : `<i style="background:${fTonFarbe(k)}"></i>${esc(F_KURZ[k] || fTonName(k))}`}</span>
      <span class="sw-k__f" style="--i:${nr++}"><span class="sw-k__m" style="background:${esc(f.wert)}"></span>${neu ? '<em class="mb-marke">New</em>' : ge ? '<em class="mb-marke">Changed</em>' : ''}</span><b>${esc(f.name)}</b><small>${esc(f.wert.toUpperCase())}</small></button>`;
  }));
  return `<div class="sw-fraster" style="--sp:${fSpalten(karten.length)}">${karten.join('')}</div>`;
}
function farben() {
  const d = S.d, mehr = S.modus === 'mehr';
  const welten = d.welten.filter(w => !w.aus);
  const inWelt = new Set(welten.flatMap(w => w.farben));
  const fsVon = w => w.farben.map(id => nach(d.farben, id)).filter(f => f && !f.aus);
  const lose = d.farben.filter(f => !f.aus && !inWelt.has(f.id));
  const versteckt = d.farben.filter(f => f.aus), wAus = d.welten.filter(w => w.aus);
  const tafel = (kenn, h3, satz, kn, fs, leer) => `<section class="li-fg mb-welt sw-pal" id="mb-w-${esc(kenn)}"${kenn.startsWith('_') ? '' : ` data-welt="${esc(kenn)}"`} data-r><div class="mb-welt__k"><div><h3>${h3}</h3>${satz ? `<p class="leise">${esc(satz)}</p>` : ''}</div>${kn ? `<div class="mb-welt__kn">${kn}</div>` : ''}</div>
      ${fs.length ? fTonReihen(fs, kenn) : `<p class="mb-leer">${leer}</p>`}</section>`;
  const gruppen = welten.map(w => tafel(w.id, `${esc(w.name)} <small>${fsVon(w).length}</small>`, w.satz || '',
    `${mehr ? `<button class="kn kn--klein kn--linie" type="button" data-welt-bearb="${esc(w.id)}">Edit palette<i>${PF}</i></button>` : ''}<button class="kn kn--klein" type="button" data-neue-farbe="${esc(w.id)}">New colour<i>${PLUS}</i></button>`,
    fsVon(w), 'No colour in this palette yet. Use «New colour».')).join('');
  const navT = (kenn, fs) => fGruppen(fs).map(([k, x]) => `<button type="button" class="sw-w2 sw-w2--ton" data-weg="mb-w-${esc(kenn)}-${k}"><i style="background:${fTonFarbe(k)}"></i>${esc(fTonName(k))}<small>${x.length}</small></button>`).join('');
  const nav = welten.map(w => `<button type="button" class="sw-w1" data-weg="mb-w-${esc(w.id)}">${esc(w.name)}<small>${fsVon(w).length}</small></button>${navT(w.id, fsVon(w))}`).join('')
    + (lose.length ? `<button type="button" class="sw-w1" data-weg="mb-w-_lose">Without a palette<small>${lose.length}</small></button>` : '')
    + (versteckt.length || wAus.length ? `<button type="button" class="sw-w1" data-weg="mb-w-_aus">${esc(t('aus_t'))}<small>${versteckt.length}</small></button>` : '');
  const kv = mehr ? kontrastBlock() : '';
  return `${titel('farben', ['The colours', 'of the house'], 'Tap a colour to change it. Choose from the palette, type a value, pick it with the pipette or take it from a photo.',
      WO.knopf('New colour', 'plus', 'gold', { attr: 'data-neue-farbe=""' }) + (mehr ? WO.knopf('New palette', 'plus', 'glas', { attr: 'data-neue-welt' }) : ''),
      [[zahl(d.farben.filter(f => !f.aus).length), 'colours'], [zahl(welten.length), 'palettes'], [zahl(versteckt.length), 'hidden']])}
    <div class="platte mb-leiste-o" data-r>${modusWahl()}<p class="leise">${mehr ? 'More options: build palettes, tints and shades, contrast with its value.' : 'Simple: change, name and hide colours.'}</p></div>
    ${kv}
    <div class="sw-weg sw-weg--farben"><nav class="sw-weg__nav" aria-label="Palettes">${nav}</nav><div class="sw-weg__inhalt">
    ${gruppen}
    ${lose.length ? tafel('_lose', 'Without a palette', 'Colours that belong to no palette yet.', '', lose, '') : ''}
    ${versteckt.length || wAus.length ? `<section class="li-fg mb-welt mb-welt--aus sw-pal" id="mb-w-_aus" data-r><div class="mb-welt__k"><div><h3>${esc(t('aus_t'))}</h3><p class="leise">${esc(t('aus_s'))}</p></div></div>
      ${wAus.length ? `<div class="mb-zeilen">${wAus.map(w => `<p class="mb-zeile"><b>Palette «${esc(w.name)}»</b><button class="kn kn--klein kn--linie" type="button" data-welt-zeigen="${esc(w.id)}">${esc(t('zeigen'))}<i>${AUGE}</i></button></p>`).join('')}</div>` : ''}
      ${versteckt.length ? fTonReihen(versteckt, '_aus') : ''}</section>` : ''}
    </div></div>`;
}
/* Schublade einer Farbe */
function farbLade(f) {
  const rgb = hex2rgb(f.wert) || [0, 0, 0], n = S.d.elemente.reduce((s, e) => s + e.teile.filter(t => t.farbe === f.id).length, 0);
  const w = S.d.welten.find(x => x.farben.includes(f.id));
  return `<div class="sw-flade__in"><div class="sw-flade__f" style="background:${esc(f.wert)}"></div><div class="sw-flade__t"><h4>${esc(f.name)}</h4>${f.notiz ? `<p>${esc(f.notiz)}</p>` : ''}</div>
    <dl class="sw-flade__w"><dt>HEX</dt><dd>${esc(f.wert.toUpperCase())}</dd><dt>RGB</dt><dd>${rgb.join(' · ')}</dd><dt>Tone</dt><dd>${esc(fTonName(fTon(f)))}</dd><dt>Palette</dt><dd>${esc(w ? w.name : 'none')}</dd><dt>In</dt><dd>${n ? mz(n, 'element part', 'element parts') : 'no element'}</dd></dl>
    <div class="sw-flade__kn"><button class="kn kn--klein kn--gold" type="button" data-fk-aendern="${esc(f.id)}">Change colour<i>${PF}</i></button><button class="kn kn--klein kn--linie" type="button" data-fk-aus="${esc(f.id)}">${f.aus ? esc(t('zeigen')) : esc(t('verbergen'))}<i>${f.aus ? AUGE : AUS}</i></button>${nieRaus('farben', f.id) ? `<button class="kn kn--klein kn--linie" type="button" data-fk-weg="${esc(f.id)}">${esc(t('entfernen'))}<i>${ZU}</i></button>` : ''}</div></div>`;
}
function farbAuf(b) {
  const war = b.classList.contains('sw-an'), alt = $('.sw-flade');
  if (alt) alt.parentNode.removeChild(alt);
  $$('.sw-k.sw-an').forEach(x => x.classList.toggle('sw-an', false));
  if (war) return;
  const f = nach(S.d.farben, b.dataset.fk); if (!f) return;
  /* Schublade unter der Reihe der Karte: nach der letzten Karte dieser Reihe */
  const g = b.parentElement, kids = [...g.children], i = kids.indexOf(b), sp = fSpalten(kids.length);
  const ende = kids[Math.min(Math.floor(i / sp) * sp + sp - 1, kids.length - 1)];
  const l = document.createElement('div'); l.className = 'sw-flade'; l.innerHTML = `<div>${farbLade(f)}</div>`;
  const hoch0 = g.getBoundingClientRect().height;
  ende.after(l);
  b.classList.add('sw-an');
  $('[data-fk-aendern]', l).onclick = () => farbFenster(f.id);
  $('[data-fk-aus]', l).onclick = () => { f.aus = !f.aus; geaendert(); zeichne(true); };
  /* F07 (Prüfung 07.12.2026): eine neu angelegte Farbe lässt sich auch in der Schublade entfernen, wie im Fenster (#mb-weg).
     Robert 08.12.2026 (markenbuch-editor 4): «Remove» gilt für jede noch nie veröffentlichte Farbe, auch nach Save, wie Zeilen, Fotos, Elemente, Schriften */
  const weg = $('[data-fk-weg]', l); if (weg) weg.onclick = () => { farbeRaus(S.d, f); geaendert(); zeichne(true); };
  ladeAuf(l, hoch0, g);   /* F41 */
}
/* Fehlerjagd 14.12.2026: wird eine Farbe entfernt, folgt jeder Teil eines Elements, der ihr folgte, wieder seiner Farbe aus der ursprünglichen
   Fassung (wie der Server beim Speichern); vorher malte die Vorschau ihn schwarz und nach dem Speichern stand eine andere Farbe da */
function farbeRaus(d, f) {
  d.farben.splice(d.farben.indexOf(f), 1);
  d.welten.forEach(w => { w.farben = w.farben.filter(x => x !== f.id); });
  const ur = (S.L && S.L.ursprung && S.L.ursprung.elemente) || [];
  d.elemente.forEach(e => (e.teile || []).forEach(tt => {
    if (tt.farbe !== f.id) return;
    const u = ((nach(ur, e.id) || {}).teile || []).find(x => x.id === tt.id);
    tt.farbe = u && nach(d.farben, u.farbe) ? u.farbe : (d.farben[0] || {}).id;
  }));
}
let fBreit = innerWidth < 640;
addEventListener('resize', () => { if ((innerWidth < 640) !== fBreit) { fBreit = innerWidth < 640; if (S.ansicht === 'farben' && $('#fenster').hidden) zeichne(true); } });
function kontrastBlock() {
  const d = S.d, fs = d.farben.filter(f => !f.aus);
  const a = S.kv && nach(fs, S.kv.a) ? S.kv.a : (nach(fs, HM.dunkel) || fs[0] || {}).id, b = S.kv && nach(fs, S.kv.b) ? S.kv.b : (nach(fs, HM.hell) || fs[1] || {}).id;
  S.kv = { a, b };
  const fa = nach(fs, a), fb = nach(fs, b); if (!fa || !fb) return '';
  const k = kontrast(fa.wert, fb.wert);
  const wahl = (wer, wert) => `<div class="mb-kvwahl" data-kv-wahl="${wer}"></div>`;
  return `<section class="platte mb-kv" data-r><div class="mb-kv__t"><h3>Contrast check</h3><p class="leise">Can text in one colour be read on the other? The value follows the web rule WCAG: 4,5 for normal text, 3 for large titles.</p>
      <div class="mb-kv__w">${wahl('a', a)}${wahl('b', b)}</div></div>
    <div class="mb-kv__probe" style="background:${esc(fb.wert)};color:${esc(fa.wert)}"><b style="font-family:${familie(d, 'titel')}">${esc(HP.titel || '')}</b><span style="font-family:${familie(d, 'lauf')}">${esc(HP.satz || '')}</span></div>
    <div class="mb-kv__z"><b data-kv-wert>${zahl(k, { maximumFractionDigits: 2 })}&thinsp;:&thinsp;1</b><span>${esc(urteil(k))}</span></div></section>`;
}
function farbAuswahl(wert, beiWahl, name) {   // Auswahl im Hausstil (R21): Farbfeld + Name, nie die Liste des Betriebssystems
  const fs = S.d.farben.filter(f => !f.aus);
  return auswahl(fs.map(f => ({ wert: f.id, text: f.name, farbe: f.wert })), wert, beiWahl, name);
}
function farbenLeben() {
  $$('[data-farbe]').forEach(b => b.onclick = () => farbFenster(b.dataset.farbe));
  $$('[data-fk]').forEach(b => b.onclick = () => farbAuf(b));
  /* Wegweiser: ein Klick springt zur Palette oder zum Ton */
  $$('[data-weg]').forEach(b => b.onclick = () => { const z = document.getElementById(b.dataset.weg); if (z) z.scrollIntoView({ block: 'start', behavior: RUHIG() ? 'auto' : 'smooth' }); });
  elWegweiser();
  $$('[data-neue-farbe]').forEach(b => b.onclick = () => farbFenster(null, b.dataset.neueFarbe || (S.d.welten.find(w => !w.aus) || {}).id));
  $$('[data-neue-welt]').forEach(b => b.onclick = () => weltFenster(null));
  $$('[data-welt-bearb]').forEach(b => b.onclick = () => weltFenster(b.dataset.weltBearb));
  $$('[data-welt-zeigen]').forEach(b => b.onclick = () => { nach(S.d.welten, b.dataset.weltZeigen).aus = false; geaendert(); zeichne(true); });
  const kv = $('.mb-kv');
  if (kv) {
    $$('[data-kv-wahl]', kv).forEach(o => o.replaceWith(farbAuswahl(S.kv[o.dataset.kvWahl], w => { S.kv[o.dataset.kvWahl] = w; const neu = document.createElement('div'); neu.innerHTML = kontrastBlock(); const block = neu.firstElementChild; if (!block) return; kv.replaceWith(block); auftritte(block.parentNode, true); farbenLeben(); }, o.dataset.kvWahl === 'a' ? 'Text colour' : 'Ground colour')));
  }
}

/* Fenster «Farbe wählen»: Palette, HEX/RGB, Pipette (Bildschirm oder Bild), Farbprofil aus einem Bild; mehr: Abstufungen und Kontrast */
function farbFenster(id, weltNeu) {
  const d = S.d, f0 = id ? nach(d.farben, id) : null, mehr = S.modus === 'mehr';
  const z = { wert: f0 ? f0.wert : '#40391a', name: f0 ? f0.name : '', bild: null };
  const papier = (nach(d.farben, HM.hell) || { wert: '#f7f0e5' }).wert, schwarz = (nach(d.farben, HM.dunkel) || { wert: '#16140e' }).wert;
  const palette = d.welten.filter(w => !w.aus).map(w => `<div class="mb-pal"><span class="mono">${esc(w.name)}</span>${(fs => `<div style="--n:${fs.length};--m:${fs.length > 9 ? Math.ceil(fs.length / 2) : fs.length}">`)(w.farben.map(i => nach(d.farben, i)).filter(f => f && !f.aus))}${w.farben.map(i => nach(d.farben, i)).filter(f => f && !f.aus).map(f => `<button type="button" class="mb-pal__f" data-nimm="${esc(f.wert)}" style="--c:${esc(f.wert)}" title="${esc(f.name)} ${esc(f.wert)}" aria-label="${esc(f.name)}"></button>`).join('')}</div></div>`).join('');
  fenster(`<div class="mb-ff" data-mb-fenster="farbe">
    <div class="mb-ff__l">
      <div class="mb-ff__probe" id="mb-probe"><span id="mb-probe-w"></span></div>
      <label class="wo-feld"><span>Name</span><input type="text" id="mb-fname" maxlength="80" value="${esc(z.name)}" placeholder="Zum Beispiel: Kalk" autocomplete="off"></label>
      <div class="mb-ff__werte">
        <label class="wo-feld mb-hex"><span>HEX</span><input type="text" id="mb-hex" maxlength="7" autocomplete="off" spellcheck="false" inputmode="text"></label>
        <label class="wo-feld"><span>R</span><input type="text" inputmode="numeric" maxlength="3" id="mb-r" autocomplete="off"></label>
        <label class="wo-feld"><span>G</span><input type="text" inputmode="numeric" maxlength="3" id="mb-g" autocomplete="off"></label>
        <label class="wo-feld"><span>B</span><input type="text" inputmode="numeric" maxlength="3" id="mb-b" autocomplete="off"></label>
      </div>
      <p class="mb-fehler" id="mb-ffehler" role="alert" hidden></p>
      <div class="mb-ff__kv" id="mb-ffkv"></div>
    </div>
    <div class="mb-ff__r">
      <h2>${f0 ? 'Farbe <em>' + esc(f0.name) + '</em>' : 'Neue <em>Farbe</em>'}</h2>
      <p class="mono">From the palette of the house</p>
      <div class="mb-pals">${palette}</div>
      <div class="mb-ff__wege">
        <button class="kn kn--klein kn--linie" type="button" id="mb-pipette">Pipette<i>${PIPETTE}</i></button>
        <label class="kn kn--klein kn--linie mb-datei">Colours from a photo<i>${PO}</i><input type="file" id="mb-bild" accept="image/jpeg,image/png,image/webp,image/gif"></label>
      </div>
      ${PICKER ? '' : '<p class="leise mb-hinweis-pip" id="mb-pip-hinweis">In Safari and Firefox the pipette picks colours from the photos of the house and from your own photo. Choose the pipette, then tap a spot.</p>'}
      <div class="mb-pipflaeche" id="mb-pipflaeche" hidden></div>
      <div class="mb-profil" id="mb-profil" hidden></div>
      ${mehr ? `<p class="mono mb-abst">Tints and shades</p><div class="mb-stufen" id="mb-stufen"></div>` : ''}
    </div>
    <div class="mb-ff__fuss">
      ${f0 ? `<button class="link" type="button" id="mb-ausbl">${f0.aus ? esc(t('zeigen')) : esc(t('verbergen'))}</button>${nieRaus('farben', f0.id) ? `<button class="link" type="button" id="mb-weg">${esc(t('entfernen'))}</button>` : ''}` : ''}
      <span class="mb-ff__frei"></span>
      <button class="kn kn--klein kn--linie" type="button" data-zu>${esc(t('abbrechen'))}<i>${ZU}</i></button>
      <button class="kn kn--klein kn--gold" type="button" id="mb-nimm">${esc(t('uebernehmen'))}<i>${PF}</i></button>
    </div></div>`, 'mb-fk--farbe');
  const fehler = $('#mb-ffehler');
  const dialog = fehler.closest('[role="dialog"]');
  let wertGueltig = true, profilNr = 0;
  function zeige(quelle) {
    wertGueltig = true;
    const rgb = hex2rgb(z.wert);
    $('#mb-probe').style.background = z.wert;
    $('#mb-probe-w').textContent = z.wert.toUpperCase();
    $('#mb-probe-w').style.color = dunkelGenug(z.wert) ? '#ffffff' : '#16140e';
    if (quelle !== 'hex') $('#mb-hex').value = z.wert.toUpperCase();
    if (quelle !== 'rgb') ['r', 'g', 'b'].forEach((k, i) => { $('#mb-' + k).value = rgb[i]; });
    $$('.mb-pal__f').forEach(b => b.setAttribute('aria-pressed', b.dataset.nimm === z.wert));
    const k1 = kontrast(z.wert, papier), k2 = kontrast(z.wert, schwarz);
    const dezimal = { minimumFractionDigits: 1, maximumFractionDigits: 1 };
    $('#mb-ffkv').innerHTML = `<span><i style="background:${papier}"></i>on Paper <b>${zahl(k1, dezimal)}&thinsp;:&thinsp;1</b></span><span><i style="background:${schwarz}"></i>on Black <b>${zahl(k2, dezimal)}&thinsp;:&thinsp;1</b></span>`;
    if ($('#mb-stufen')) $('#mb-stufen').innerHTML = stufen(z.wert).map((h, i) => `<button type="button" class="mb-stufe${i === 4 ? ' an' : ''}" data-nimm="${h}" style="--c:${h}" title="${h}"><span>${h.toUpperCase()}</span></button>`).join('') + `<button class="link mb-stufen__alle" type="button" id="mb-stufen-welt">Add all nine as a palette</button>`;
    fehler.hidden = true;
    bindeNimm();
  }
  function bindeNimm() {
    $$('[data-nimm]', $('#fenster')).forEach(b => b.onclick = () => { z.wert = b.dataset.nimm.toLowerCase(); zeige(); });
    const sw = $('#mb-stufen-welt');
    if (sw) sw.onclick = () => {
      if (!wertGueltig) return;
      const name = $('#mb-fname').value.trim() || z.wert.toUpperCase();
      neueWelt('Abstufungen von ' + name, stufen(z.wert).map((wert, i) => ({
        name: name + (i < 4 ? ' hell ' + (4 - i) : i === 4 ? '' : ' dunkel ' + (i - 4)),
        wert,
      })));
    };
  }
  $('#mb-hex').oninput = e => {
    let v = e.target.value.trim(); if (v && v[0] !== '#') v = '#' + v;
    if (/^#[0-9a-f]{3}$/i.test(v)) v = '#' + v.slice(1).split('').map(c => c + c).join('');
    if (/^#[0-9a-f]{6}$/i.test(v)) { z.wert = v.toLowerCase(); zeige('hex'); } else { wertGueltig = false; fehler.textContent = 'Schreiben Sie sechs Zeichen nach dem #, zum Beispiel #40391a.'; fehler.hidden = false; }
  };
  ['r', 'g', 'b'].forEach(k => { $('#mb-' + k).oninput = () => {
    const v = ['r', 'g', 'b'].map(x => $('#mb-' + x).value.trim());
    if (v.every(x => /^\d{1,3}$/.test(x) && +x <= 255)) { z.wert = rgb2hex(...v.map(Number)); zeige('rgb'); } else { wertGueltig = false; fehler.textContent = 'R, G und B benötigen jeweils eine Zahl von 0 bis 255.'; fehler.hidden = false; }
  }; });
  /* Pipette: in Chrome/Edge der ganze Bildschirm, sonst die Fotos des Hauses und das eigene Bild */
  $('#mb-pipette').onclick = async () => {
    if (PICKER) {
      try { const r = await new window.EyeDropper().open(); if (!dialog.isConnected) return; z.wert = r.sRGBHex.length === 7 ? r.sRGBHex.toLowerCase() : rgbText(r.sRGBHex); zeige(); } catch (e) { /* abgebrochen */ }
      return;
    }
    const fl = $('#mb-pipflaeche'); fl.hidden = !fl.hidden;
    if (!fl.hidden) pipFlaeche(fl, z.bild, w => { z.wert = w; zeige(); });
  };
  $('#mb-bild').onchange = e => {
    const datei = e.target.files && e.target.files[0]; e.target.value = '';
    if (!datei) return;
    const nr = ++profilNr, pr = $('#mb-profil', dialog);
    pr.hidden = true;
    z.bild = null;
    if (!/^image\//.test(datei.type) || /svg/.test(datei.type)) { fehler.textContent = 'This file is not a photo. JPG, PNG, WebP and GIF work.'; fehler.hidden = false; return; }
    if (datei.size > 30 * 1048576) { fehler.textContent = `The photo has ${Math.round(datei.size / 1048576)} MB. For colours, 30 MB is the most.`; fehler.hidden = false; return; }
    const url = URL.createObjectURL(datei), img = new Image();
    img.onload = () => {
      if (!dialog.isConnected || nr !== profilNr) { URL.revokeObjectURL(url); return; }
      fehler.hidden = true;
      z.bild = img;
      const l = bestimmende(img);
      URL.revokeObjectURL(url);
      if (!l.length) { fehler.textContent = 'Das Foto enthält keine sichtbaren Farben.'; fehler.hidden = false; return; }
      pr.hidden = false;
      pr.innerHTML = `<p class="mono">Farbprofil von «${esc(kurz(datei.name, 40))}»</p><div class="mb-profil__b"><div class="mb-profil__f">${l.map(x => `<button type="button" data-nimm="${x.hex}" style="--c:${x.hex}" title="${x.hex}"><span>${x.hex.toUpperCase()}</span><small>${Math.round(x.anteil * 100)} %</small></button>`).join('')}</div></div>
        <button class="kn kn--klein" type="button" id="mb-profil-welt">Offer as a new palette<i>${PLUS}</i></button>`;
      img.alt = '';
      $('.mb-profil__b', pr).prepend(img);
      $('#mb-profil-welt').onclick = () => neueWelt('Aus ' + kurz(datei.name.replace(/\.[a-z0-9]+$/i, ''), 40), l.map((x, i) => ({ name: 'Fotofarbe ' + (i + 1), wert: x.hex })));
      bindeNimm();
      const fl = $('#mb-pipflaeche'); if (!fl.hidden) pipFlaeche(fl, z.bild, w => { z.wert = w; zeige(); });
    };
    img.onerror = () => { URL.revokeObjectURL(url); if (nr === profilNr && dialog.isConnected) { fehler.textContent = 'This file is not a photo the browser can read.'; fehler.hidden = false; } };
    img.src = url;
  };
  $('#mb-nimm').onclick = () => {
    if (!wertGueltig) return;
    const name = $('#mb-fname').value.replace(/\s+/g, ' ').trim();
    if (!name) { fehler.textContent = 'Every colour needs a name.'; fehler.hidden = false; $('#mb-fname').focus(); return; }
    if (!/^#[0-9a-f]{6}$/.test(z.wert)) { fehler.textContent = 'The value is not a colour.'; fehler.hidden = false; return; }
    if (f0) { f0.name = name; f0.wert = z.wert; }
    else {
      const nf = { id: neueId('f'), name, wert: z.wert, welt: weltNeu || 'eigene', quelle: 'Markenbuch bearbeiten', notiz: '', aus: false };
      d.farben.push(nf);
      const w = nach(d.welten, weltNeu); if (w) w.farben.push(nf.id);
    }
    fensterZu(); geaendert(); zeichne(true);
  };
  if ($('#mb-ausbl')) $('#mb-ausbl').onclick = () => { f0.aus = !f0.aus; fensterZu(); geaendert(); zeichne(true); };
  if ($('#mb-weg')) $('#mb-weg').onclick = () => { farbeRaus(d, f0); fensterZu(); geaendert(); zeichne(true); };
  zeige();
  setTimeout(() => { const n = $('#mb-fname', dialog); if (dialog.isConnected && n && !f0) n.focus({ preventScroll: true }); }, 60);
}
const rgbText = s => { const m = String(s).match(/\d+/g); return m ? rgb2hex(+m[0], +m[1], +m[2]) : '#000000'; };
/* Pipette im Bild (Safari, Firefox): die Fotos des Hauses aus dem Entwurf und das eigene Bild, ein Tipp nimmt die Farbe an dieser Stelle */
function pipFlaeche(fl, eigenes, nimm) {
  const fotos = S.d.fotos.filter(f => !f.aus).slice(0, 8);
  fl.innerHTML = `<p class="mono">Tap a spot to take its colour</p><div class="mb-pip__l">${eigenes ? '<canvas data-eigen></canvas>' : ''}${fotos.map(f => `<canvas data-src="${esc(adr(f.klein))}" title="${esc(f.titel)}"></canvas>`).join('')}</div>`;
  const male = (c, img) => {
    const m = 220 / img.naturalHeight;
    c.width = Math.max(1, Math.round(img.naturalWidth * m));
    c.height = 220;
    c.getContext('2d', { willReadFrequently: true }).drawImage(img, 0, 0, c.width, c.height);
  };
  $$('canvas', fl).forEach(c => {
    if (c.hasAttribute('data-eigen')) male(c, eigenes);
    else { const i = new Image(); i.onload = () => male(c, i); i.src = c.dataset.src; }
    c.onclick = e => {
      const r = c.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) * c.width / r.width), y = Math.floor((e.clientY - r.top) * c.height / r.height);
      const p = c.getContext('2d', { willReadFrequently: true }).getImageData(x, y, 1, 1).data;
      if (p[3]) nimm(rgb2hex(p[0], p[1], p[2]));
    };
  });
}
/* Neue Farbwelt aus Farben (Farbprofil eines Bildes, Abstufungen): Farben anlegen, Welt anlegen, Ansicht neu */
function neueWelt(name, farben) {
  const w = { id: neueId('w'), name: kurz(name, 80), satz: '', farben: [], quelle: 'Markenbuch bearbeiten', aus: false };
  farben.forEach(x => { const f = { id: neueId('f'), name: kurz(x.name, 80), wert: x.wert, welt: w.id, quelle: 'Markenbuch bearbeiten', notiz: '', aus: false }; S.d.farben.push(f); w.farben.push(f.id); });
  S.d.welten.push(w);
  fensterZu(); geaendert(); gehe('farben');
  melde(`Neue Palette «${w.name}» mit ${mz(w.farben.length, 'Farbe', 'Farben')}. Speichern Sie die Palette, um sie zu behalten.`);
}
/* Farbwelt bauen (erweitert): Name, Satz, welche Farben in welcher Reihenfolge, ausblenden */
function weltFenster(id) {
  const d = S.d, w0 = id ? nach(d.welten, id) : null;
  const gewaehlt = new Set(w0 ? w0.farben : []);
  const fs = d.farben.filter(f => !f.aus);
  fenster(`<div class="mb-wf" data-mb-fenster="welt"><h2>${w0 ? 'Palette <em>' + esc(w0.name) + '</em>' : 'Neue <em>Palette</em>'}</h2>
    <div class="mb-wf__felder"><label class="wo-feld"><span>Name</span><input type="text" id="mb-wname" maxlength="80" value="${esc(w0 ? w0.name : '')}" placeholder="For example: Breakfast" autocomplete="off"></label>
    <label class="wo-feld"><span>One line about it</span><input type="text" id="mb-wsatz" maxlength="400" value="${esc(w0 ? w0.satz : '')}" autocomplete="off"></label></div>
    <p class="mono">Colours in this palette</p>
    <div class="mb-wf__l">${fs.map(f => `<label class="mb-wahlf"><input type="checkbox" value="${esc(f.id)}" ${gewaehlt.has(f.id) ? 'checked' : ''}><i style="background:${esc(f.wert)}"></i><span>${esc(f.name)}<small>${esc(f.wert.toUpperCase())}</small></span></label>`).join('')}</div>
    <p class="mb-fehler" id="mb-wfehler" role="alert" hidden></p>
    <div class="mb-ff__fuss">${w0 ? `<button class="link" type="button" id="mb-waus">Hide palette</button>` : ''}${w0 && nieRaus('welten', w0.id) ? `<button class="link" type="button" id="mb-wweg">Remove palette</button>` : ''}<span class="mb-ff__frei"></span>
      <button class="kn kn--klein kn--linie" type="button" data-zu>${esc(t('abbrechen'))}<i>${ZU}</i></button><button class="kn kn--klein kn--gold" type="button" id="mb-wok">${esc(t('fertig'))}<i>${PF}</i></button></div></div>`, 'mb-fk--welt');
  reihen($('#fenster'));
  $('#mb-wok').onclick = () => {
    const name = $('#mb-wname').value.replace(/\s+/g, ' ').trim();
    if (!name) { $('#mb-wfehler').textContent = 'Every palette needs a name.'; $('#mb-wfehler').hidden = false; return; }
    const neu = $$('.mb-wf__l input:checked').map(i => i.value);
    const alt = w0 ? w0.farben.filter(x => neu.includes(x)) : [];
    const liste = alt.concat(neu.filter(x => !alt.includes(x)));
    if (w0) { w0.name = name; w0.satz = $('#mb-wsatz').value.trim(); w0.farben = liste.concat(w0.farben.filter(x => !fs.some(f => f.id === x) && d.farben.some(f => f.id === x))); }
    else d.welten.push({ id: neueId('w'), name, satz: $('#mb-wsatz').value.trim(), farben: liste, quelle: 'Markenbuch bearbeiten', aus: false });
    fensterZu(); geaendert(); zeichne(true);
  };
  if ($('#mb-waus')) $('#mb-waus').onclick = () => { w0.aus = true; fensterZu(); geaendert(); zeichne(true); };
  /* die Farben der Farbwelt bleiben; sie stehen danach unter «Without a palette» und lassen sich dort einzeln entfernen */
  if ($('#mb-wweg')) $('#mb-wweg').onclick = () => { d.welten.splice(d.welten.indexOf(w0), 1); fensterZu(); geaendert(); zeichne(true); };
}

/* ---------------------------------------------------------------- Schriften */
function schriften() {
  const d = S.d, mehr = S.modus === 'mehr';
  const sicht = d.schriften.filter(s => !s.aus), aus = d.schriften.filter(s => s.aus);
  const rollen = d.rollen.map(r => `<div class="mb-rolle" data-rolle="${esc(r.id)}"><span class="mono">${esc(r.name)}</span><div class="mb-rolle__w" data-rolle-wahl="${esc(r.id)}"></div>
      <p class="mb-rolle__p" style="font-family:${familie(d, r.id)}">${esc((r.id === 'zahl' ? HP.zahl : r.id === 'lauf' ? HP.lauf : r.id === 'druck' ? HP.titel : HP.sonst) || '')}</p></div>`).join('');
  const karte = s => {
    const b = nach(S.base.schriften, s.id), ge = !b || !gleich(b, s), in_ = d.rollen.filter(r => r.schrift === s.id).map(r => r.name);
    return `<li class="li-schrift mb-schrift${s.aus ? ' mb-aus' : ''}${ge ? ' mb-offen' : ''}" data-r>
      <span class="li-schrift__p" style="font-family:'${esc(String(s.familie || s.name).replace(/['"\\<>]/g, ''))}';font-weight:${s.erlaubt[0] || 400}">${esc(s.probe || HAUS.name || '')}</span>
      <span class="li-schrift__t"><label class="wo-feld mb-name"><span>Name</span><input type="text" maxlength="60" value="${esc(s.name)}" data-sname="${esc(s.id)}" autocomplete="off"></label>
        <small>${esc(s.wo || '')}${in_.length ? ' · Used for: ' + esc(in_.join(', ')) : ''}</small>
        ${mehr ? `<span class="mb-schnitte"><span class="mono">Weights</span>${s.schnitte.map(g => `<label class="mb-schnitt"><input type="checkbox" data-schnitt="${esc(s.id)}" value="${g}" ${s.erlaubt.includes(g) ? 'checked' : ''}><span style="font-family:'${esc(String(s.familie || s.name).replace(/['"\\<>]/g, ''))}';font-weight:${g}">Aa ${g}</span></label>`).join('')}</span>` : ''}</span>
      <span class="mb-schrift__kn">${s.aus ? `<button class="kn kn--klein kn--linie" type="button" data-szeigen="${esc(s.id)}">${esc(t('zeigen'))}<i>${AUGE}</i></button>` : in_.length ? '' : `<button class="kn kn--klein kn--linie" type="button" data-saus="${esc(s.id)}">${esc(t('verbergen'))}<i>${AUS}</i></button>`}${nieRaus('schriften', s.id) && !in_.length ? `<button class="link" type="button" data-sweg="${esc(s.id)}">${esc(t('entfernen'))}</button>` : ''}</span></li>`;
  };
  return `${titel('schriften', ['Fonts', 'of the house'], 'Choose which font sets the titles, the text and the numbers. Every tool that designs takes the same.',
      `<label class="wo-kn wo-kn--gold mb-datei"><span>Add a font</span><i>${WO.ic('plus')}</i><input type="file" id="mb-schrift-datei" accept=".woff2,.woff,.ttf,.otf,font/woff2,font/ttf,font/otf"></label><button class="wo-kn" type="button" id="mb-gf-auf"><span>From Google Fonts</span><i>${WO.ic('suche')}</i></button>`,
      [[zahl(sicht.length), 'fonts'], [zahl(d.rollen.length), 'uses'], [zahl(aus.length), 'hidden']])}
    <div class="platte mb-leiste-o" data-r>${modusWahl()}<p class="leise">${mehr ? 'More options: choose which weights of a font may be used.' : 'Simple: swap the font for each use.'}</p></div>
    <section class="platte mb-rollen" data-r><h3>Which font for what</h3>${rollen}</section>
    <p class="mb-fehler" id="mb-sfehler" role="alert" hidden></p>
    <h2 class="wo-zw">Alle <em>Schriften</em></h2>
    <ul class="li-schriften">${sicht.map(karte).join('')}</ul>
    ${aus.length ? `<h2 class="wo-zw">${esc(t('aus_t'))}</h2><p class="leise">${esc(t('aus_s'))}</p><ul class="li-schriften">${aus.map(karte).join('')}</ul>` : ''}`;
}
function schriftenLeben() {
  const d = S.d;
  $$('[data-rolle-wahl]').forEach(o => {
    const r = nach(d.rollen, o.dataset.rolleWahl);
    o.replaceWith(auswahl(d.schriften.filter(s => !s.aus).map(s => ({ wert: s.id, text: s.name, schrift: s.familie || s.name })), r.schrift, w => { r.schrift = w; geaendert(); zeichne(true); }, r.name));
  });
  $$('[data-sname]').forEach(i => i.oninput = () => { nach(d.schriften, i.dataset.sname).name = i.value.replace(/\s+/g, ' ').trimStart(); geaendert(); });
  $$('[data-saus]').forEach(b => b.onclick = () => { nach(d.schriften, b.dataset.saus).aus = true; geaendert(); zeichne(true); });
  $$('[data-szeigen]').forEach(b => b.onclick = () => { nach(d.schriften, b.dataset.szeigen).aus = false; geaendert(); zeichne(true); });
  $$('[data-sweg]').forEach(b => b.onclick = () => { d.schriften.splice(d.schriften.indexOf(nach(d.schriften, b.dataset.sweg)), 1); geaendert(); zeichne(true); });
  $$('[data-schnitt]').forEach(c => c.onchange = () => {
    const s = nach(d.schriften, c.dataset.schnitt), g = +c.value;
    const neu = c.checked ? [...new Set([...s.erlaubt, g])].sort((a, b) => a - b) : s.erlaubt.filter(x => x !== g);
    if (!neu.length) { c.checked = true; melde('A font keeps at least one weight.'); return; }
    s.erlaubt = neu; geaendert();
  });
  $('#mb-gf-auf').onclick = () => googleFenster();
  $('#mb-schrift-datei').onchange = async e => {
    const datei = e.target.files && e.target.files[0]; e.target.value = '';
    if (!datei) return;
    const fe = $('#mb-sfehler');
    if (!/\.(woff2?|ttf|otf)$/i.test(datei.name)) { fe.textContent = 'This file is not a font. WOFF2, WOFF, TTF and OTF work.'; fe.hidden = false; return; }
    if (datei.size > 6 * 1048576) { fe.textContent = 'The font file is larger than 6 MB.'; fe.hidden = false; return; }
    try {
      const j = await ruf('POST', 'hochladen', { art: 'schrift', name: datei.name, daten: await alsBase64(datei) });
      const id = neueId(j.id + '-');
      S.d.schriften.push({ id, name: kurz(datei.name.replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' '), 60), datei: j.datei, familie: 'Own ' + id, schnitte: [400], erlaubt: [400], rolle: '', probe: HAUS.name || '', wo: 'Hochgeladen', quelle: '', aus: false });
      schriftenLaden(); geaendert(); zeichne(true);
      melde('Font added. Save to keep it.');
    } catch (x) { fe.textContent = textVon(x); fe.hidden = false; }
  };
}
/* Schrift aus Google Fonts (Robert 06.12.2026: «… dass man irgendwie von Google Fonts eigene Schriftarten noch hochladen kann»). Julie schreibt den Namen wie
   auf fonts.google.com, der Browser holt die Schriftdatei bei Google (lateinische Zeichen) und legt sie wie eine hochgeladene Datei in den Fundus des Hauses.
   Danach lädt keine Seite des Hauses etwas von Google. Hat die Schrift mehrere Stärken in einer Datei (variabel), kommen alle mit; sonst wählt Julie eine Stärke. */
const GF_STAERKEN = [100, 200, 300, 400, 500, 600, 700, 800, 900];
const GF_NETZ = { fehler: 'No connection to Google Fonts. Check the internet connection and try again.' };
/* Google schickt bei einer Stärke oder Schrift, die es nicht gibt, eine Antwort ohne Freigabe für andere Seiten; der Browser meldet das wie einen Netzfehler.
   Darum heisst jeder Fehlschlag hier «gibt es nicht»; ob wirklich das Netz fehlt, prüft gfSuchen mit einer bekannten Schrift. */
async function gfCss(name, achse) {
  try {
    const r = await fetch('https://fonts.googleapis.com/css2?family=' + encodeURIComponent(name).replace(/%20/g, '+') + (achse ? ':wght@' + achse : ''), { cache: 'no-store' });
    return r.ok ? r.text() : null;
  } catch (x) { return null; }
}
/* F53 (Prüfung 07.12.2026): je Schreibweise eine Abfrage für alle Stärken (die ältere Schnittstelle css?family=Name:100,…,900 liefert nur die Stärken, die es
   gibt, statt bei einer fehlenden ganz abzulehnen), dazu höchstens eine für die Datei mit allen Stärken. Gelesen wird jeder @font-face-Block für sich:
   Stärke und Adresse, latin bevorzugt, woff2 vor woff, ttf und otf (vorher nur woff2 hinter dem Kommentar «latin»). */
async function gfAlle(name) {
  try {
    const r = await fetch('https://fonts.googleapis.com/css?family=' + encodeURIComponent(name).replace(/%20/g, '+') + ':' + GF_STAERKEN.join(','), { cache: 'no-store' });
    return r.ok ? r.text() : null;
  } catch (x) { return null; }
}
const GF_ART = u => /\.woff2(\?|$)/.test(u) ? 0 : /\.woff(\?|$)/.test(u) ? 1 : 2;
function gfBloecke(css) {
  const je = {};
  for (const m of String(css || '').matchAll(/(?:\/\*\s*([\w-]+)\s*\*\/\s*)?@font-face\s*\{([^}]*)\}/g)) {
    const teil = m[1] || '', b = m[2];
    if (/font-style:\s*italic/.test(b)) continue;
    const w = +((b.match(/font-weight:\s*(\d+)/) || [])[1] || 400), u = (b.match(/url\((['"]?)(https:\/\/fonts\.gstatic\.com\/[^)'"]+)\1\)/) || [])[2];
    if (!u || GF_STAERKEN.indexOf(w) < 0) continue;
    const rang = (teil === 'latin' ? 0 : teil ? 2 : 1) * 3 + GF_ART(u);
    if (!je[w] || rang < je[w].rang) je[w] = { u, rang };
  }
  return je;
}
const gfDatei = css => { const je = gfBloecke(css), w = Object.keys(je)[0]; return w ? je[w].u : ''; };
async function gfSuchen(name) {
  const css = await gfAlle(name); if (!css) return null;
  const je = gfBloecke(css), da = GF_STAERKEN.filter(w => je[w]);
  if (!da.length) return null;
  const echt = css.match(/font-family:\s*'([^']+)'/);
  const einzeln = Object.fromEntries(da.map(w => [w, je[w].u]));
  const variabel = da.length > 1 ? gfDatei(await gfCss(name, da[0] + '..' + da[da.length - 1])) : '';
  return { name: echt ? echt[1] : name, staerken: da, variabel, einzeln };
}
function googleFenster() {
  const z = { treffer: null, staerke: 400, laeuft: false };
  fenster(`<div class="mb-gf" data-mb-fenster="google"><h2>Schrift von <em>Google Fonts</em></h2>
    <p class="leise">Write the name as on fonts.google.com, for example Playfair Display. The font file is then kept with the brand collection of the house.</p>
    <form class="mb-gf__such" id="mb-gf-form"><label class="wo-feld"><span>Font name</span><input type="text" id="mb-gf-name" maxlength="60" autocomplete="off" spellcheck="false" placeholder="Playfair Display"></label>
      <button class="kn kn--klein kn--linie" type="submit" id="mb-gf-los">Find<i>${WO.ic('suche')}</i></button></form>
    <p class="mb-fehler" id="mb-gf-f" role="alert" hidden></p>
    <div class="mb-gf__erg" id="mb-gf-erg" hidden></div>
    <div class="mb-ff__fuss"><a class="link" href="https://fonts.google.com" target="_blank" rel="noopener">Open fonts.google.com</a><span class="mb-ff__frei"></span>
      <button class="kn kn--klein kn--linie" type="button" data-zu>${esc(t('abbrechen'))}<i>${ZU}</i></button>
      <button class="kn kn--klein kn--gold" type="button" id="mb-gf-ok" disabled>Add font<i>${WO.ic('plus')}</i></button></div></div>`, 'mb-fk--google');
  const fe = $('#mb-gf-f'), erg = $('#mb-gf-erg'), ok = $('#mb-gf-ok'), feld = $('#mb-gf-name');
  const fehler = text => { fe.textContent = text; fe.hidden = !text; };
  const variabelJa = tr => !!tr.variabel && tr.staerken.length > 1;
  const zeigen = () => {
    const tr = z.treffer; if (!tr) { erg.hidden = true; ok.disabled = true; return; }
    const fam = 'GF Probe ' + tr.name.replace(/['"\\<>]/g, ''), vj = variabelJa(tr);
    const g = vj ? (tr.staerken.includes(400) ? 400 : tr.staerken[0]) : z.staerke;
    const zeile = vj ? mz(tr.staerken.length, 'weight', 'weights') + ' in one file' : tr.staerken.length > 1 ? 'Choose one weight' : 'Weight ' + tr.staerken[0];
    erg.innerHTML = `<p class="mono">${esc(tr.name)} · ${esc(zeile)}</p>
      <p class="mb-gf__probe" style="font-family:'${esc(fam)}',serif;font-weight:${g}">${esc(HAUS.name || '')}</p>
      <p class="mb-gf__satz" style="font-family:'${esc(fam)}',serif;font-weight:${g}">${esc(HP.satz || HP.sonst || '')}</p>
      ${!vj && tr.staerken.length > 1 ? `<div class="mb-gf__w" role="group" aria-label="Weight"><span class="mono">Weight</span><div class="wo-seg">${tr.staerken.map(w => `<button type="button" data-gf-w="${w}" aria-pressed="${w === z.staerke}">${w}</button>`).join('')}</div></div>` : ''}`;
    erg.hidden = false; ok.disabled = false;
    $$('[data-gf-w]', erg).forEach(b => b.onclick = () => { z.staerke = +b.dataset.gfW; zeigen(); });
    const url = vj ? tr.variabel : tr.einzeln[z.staerke];
    try { const ff = new FontFace(fam, `url(${url})`, { weight: vj ? `${tr.staerken[0]} ${tr.staerken[tr.staerken.length - 1]}` : String(z.staerke) }); ff.load().then(f => document.fonts.add(f)).catch(() => {}); } catch (x) { /* Probe ohne Schrift */ }
  };
  $('#mb-gf-form').onsubmit = async e => {
    e.preventDefault(); if (z.laeuft) return;
    const name = feld.value.replace(/\s+/g, ' ').trim(); z.treffer = null; zeigen(); fehler('');
    if (!/^[A-Za-z0-9 ]{2,60}$/.test(name)) { fehler('Write the name of the font with letters and numbers, for example Playfair Display.'); return; }
    if (S.d.schriften.some(s => (s.name || '').toLowerCase() === name.toLowerCase())) { fehler('A font with this name is already in the brand collection.'); return; }
    const los = $('#mb-gf-los');
    z.laeuft = true; los.disabled = true;
    try {
      /* Google unterscheidet Gross- und Kleinschreibung: so wie geschrieben, dann jedes Wort gross, dann kurze Wörter ganz gross (DM Serif Display) */
      let tr = null;
      for (const n of [...new Set([name, name.replace(/\b[a-z]/g, c => c.toUpperCase()), name.replace(/\b[a-z]/g, c => c.toUpperCase()).replace(/\b[A-Za-z]{2}\b/g, w => w.toUpperCase())])]) { tr = await gfSuchen(n); if (tr) break; }
      if (!tr && !(await gfAlle('Lato'))) throw GF_NETZ;   /* nur wenn nichts gefunden wurde: fehlt das Netz oder die Schrift? */
      if (!los.isConnected) return;
      if (!tr) fehler(`Google Fonts hat keine Schrift mit dem Namen «${name}». Schreiben Sie den Namen wie auf fonts.google.com.`);
      else { z.treffer = tr; z.staerke = tr.staerken.includes(400) ? 400 : tr.staerken[0]; zeigen(); }
    } catch (x) { fehler(textVon(x)); }
    finally { z.laeuft = false; los.disabled = false; }
  };
  ok.onclick = async () => {
    const tr = z.treffer; if (!tr || z.laeuft) return;
    const vj = variabelJa(tr), url = vj ? tr.variabel : tr.einzeln[z.staerke], st = vj ? tr.staerken : [z.staerke];
    z.laeuft = true; ok.disabled = true; fehler('');
    const hinweis = melde('Font is loading …');
    try {
      let r; try { r = await fetch(url); } catch (x) { throw GF_NETZ; }
      if (!r.ok) throw { fehler: 'Google Fonts did not send the font file. Please try again.' };
      if (!ok.isConnected) return;
      const j = await ruf('POST', 'hochladen', { art: 'schrift', name: tr.name.replace(/\s+/g, '-') + '.woff2', daten: await alsBase64(await r.blob()) });
      if (!ok.isConnected) return;
      const id = neueId(j.id + '-');
      S.d.schriften.push({ id, name: kurz(tr.name, 60), datei: j.datei, familie: 'Own ' + id, schnitte: st, erlaubt: st, rolle: '', probe: HAUS.name || '', wo: 'Von Google Fonts', quelle: '', aus: false });
      fensterZu(); schriftenLaden(); geaendert(); zeichne(true);
      melde('Font added. Save to keep it.');
    } catch (x) { fehler(textVon(x)); ok.disabled = false; }
    finally { hinweis.remove(); z.laeuft = false; }
  };
  setTimeout(() => feld.focus({ preventScroll: true }), 60);
}
const alsBase64 = datei => new Promise((ok, nein) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = () => nein({ fehler: 'FILE · The file could not be read.' }); r.readAsDataURL(datei); });
const textVon = x => String((x && x.fehler) || (x && x.message) || x).replace(/^[A-ZÄÖÜ ]+ · /, '');

/* ---------------------------------------------------------------- Fotos (Bildarchiv der Vorlage: Raster, Suche, Fenster) */
function gefiltert() {
  const q = S.f.q.trim().toLowerCase();
  return S.d.fotos.filter(f => (S.f.s === 'alle' ? !f.aus : S.f.s === 'aus' ? f.aus : f.herkunft === 'hochgeladen' && !f.aus) && (!q || (f.titel + ' ' + f.id).toLowerCase().includes(q)));
}
function fotos() {
  const d = S.d, sicht = d.fotos.filter(f => !f.aus).length;
  const w = (wert, text) => `<button type="button" data-fs="${wert}" aria-pressed="${S.f.s === wert}">${esc(text)}</button>`;
  return `${titel('fotos', ['Photos', 'of the house'], 'Tap a photo to give it a title, swap it or hide it. A new photo needs at least 900 pixels on the long side.',
      `<label class="wo-kn wo-kn--gold mb-datei"><span>Add a photo</span><i>${WO.ic('plus')}</i><input type="file" id="mb-foto-datei" accept="image/jpeg,image/png,image/webp"></label>`,
      [[zahl(sicht), 'shown'], [zahl(d.fotos.filter(f => f.herkunft === 'hochgeladen').length), 'added'], [zahl(d.fotos.filter(f => f.aus).length), 'hidden']])}
    <div class="platte li-filter" data-r>
      <label class="suche li-suche">${LUPE}<input type="search" id="li-q" value="${esc(S.f.q)}" placeholder="Suchen: Steg, Elbe, Garten" autocomplete="off" maxlength="200"></label>
      <div class="li-wahl li-wahl--kn"><span class="mono">Zeigen</span><div class="wahl2" role="group">${w('alle', 'In use')}${w('neu', 'Added')}${w('aus', 'Hidden')}</div><p class="li-treffer"><span id="li-n"></span></p></div>
      <p class="mb-fehler" id="mb-ffoto" role="alert" hidden></p>
    </div>
    <div class="li-raster" id="li-raster"></div>
    <div class="li-mehr" id="li-mehr"></div>`;
}
function kachel(f, i) {
  const b = nach(S.base.fotos, f.id), ge = !b || !gleich(b, f);
  return `<button class="li-f li-f--${f.h > f.w * 1.1 ? 'hoch' : 'quer'}${ge ? ' mb-offen' : ''}" type="button" data-k="${esc(f.id)}" data-r style="--i:${i % 6}" aria-label="${esc(f.titel || 'Photo without title')}">
    <img src="${esc(adr(f.klein))}" alt=""${i < 8 ? ' decoding="sync"' : ' loading="lazy" decoding="async"'} draggable="false">
    ${f.aus ? `<span class="li-ki">${esc(t('aus_t'))}</span>` : !b ? '<span class="li-ki">New</span>' : ge ? '<span class="li-ki">Changed</span>' : ''}
    <span class="li-f__n">${esc(f.titel || 'Without title')}</span></button>`;
}
function raster(neu = false) {
  const L = gefiltert(); if (neu) S.n = 48;
  $('#li-n').textContent = `${zahl(L.length)} of ${zahl(S.d.fotos.length)} photos`;
  const r = $('#li-raster');
  /* Ausgeblendete Fotos stehen als schmale Zeile mit kleinem Vorschaubild und «Show again», egal wie viele (Robert 28.11.2026: «Schmale Zeile») */
  r.innerHTML = L.length && S.f.s === 'aus' ? `<div class="mb-zeilen">${L.slice(0, S.n).map(f => ausZeile('foto', f.id, `<img src="${esc(adr(f.klein))}" alt="" decoding="async" draggable="false">`, f.titel || 'Without title', `${zahl(f.w)} by ${zahl(f.h)} px`)).join('')}</div>`
    : L.length ? L.slice(0, S.n).map(kachel).join('')
    : S.f.s === 'neu' && (bsp().fotos || []).some(id => nach(S.d.fotos, id)) ? bsp().fotos.map(id => nach(S.d.fotos, id)).filter(Boolean).map((f, i) => kachel(f, i).replace(' data-k="', ' data-bsp="').replace('<span class="li-f__n">', '<span class="li-ki">Example</span><span class="li-f__n">')).join('')
    : `<p class="li-leer">${S.f.s === 'aus' ? 'No photo is hidden.' : S.f.s === 'neu' ? 'No photo added yet. «Add a photo» puts your own photo next to the ones of the house.' : 'No photo fits. Try another word.'}</p>`;
  $('#li-mehr').innerHTML = L.length > S.n ? `<button class="kn kn--linie" type="button" id="li-mehr-k">Show more<i>${PU}</i></button>` : '';
  if ($('#li-mehr-k')) $('#li-mehr-k').onclick = () => { S.n += 48; raster(); };
  $$('[data-k]', r).forEach(b => b.onclick = () => fotoFenster(b.dataset.k));
  $$('[data-zeigen-foto]', r).forEach(b => b.onclick = () => { nach(S.d.fotos, b.dataset.zeigenFoto).aus = false; geaendert(); zeichne(true); });
  reihen(r.parentElement);
  auftritte(r);
}
/* F29 (Prüfung 07.12.2026): grosse Fotos werden schon im Browser auf höchstens 2400 px an der langen Seite verkleinert (WebP, sonst JPEG), bevor sie als
   Text verschickt werden. Ein 20-MB-Foto geht so mit rund 1 MB statt 27 MB Text über die Leitung, auch am Handy. Kleinere Fotos gehen unverändert. */
const FOTO_LANG = 2400;
async function fotoKleiner(datei) {
  try {
    const url = URL.createObjectURL(datei);
    const img = await new Promise((ok, nein) => { const i = new Image(); i.onload = () => ok(i); i.onerror = nein; i.src = url; });
    URL.revokeObjectURL(url);
    const w = img.naturalWidth, h = img.naturalHeight, q = FOTO_LANG / Math.max(w, h);
    if (!(w && h) || (q >= 1 && datei.size <= 3 * 1048576)) return datei;
    const k = Math.min(1, q), c = document.createElement('canvas');
    c.width = Math.round(w * k); c.height = Math.round(h * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise(ok => c.toBlob(ok, 'image/webp', .9));
    const b2 = blob && blob.type === 'image/webp' ? blob : await new Promise(ok => c.toBlob(ok, 'image/jpeg', .9));
    if (!b2 || b2.size >= datei.size) return datei;
    const name = datei.name.replace(/\.[a-z0-9]+$/i, '') + (b2.type === 'image/webp' ? '.webp' : '.jpg');
    return new File([b2], name, { type: b2.type });
  } catch (e) { return datei; }   /* lässt sich das Foto im Browser nicht lesen, entscheidet wie bisher der Server */
}
/* F29: das Vorschaubild (640 px) rechnet der Browser mit. Beim Haus läuft der Unterbau im Worker ohne Bildbearbeitung (wege/markenbuch-editor.js);
   der Server am Mac rechnet sein Vorschaubild selbst und lässt das Feld liegen. */
async function fotoVorschau(datei) {
  try {
    const url = URL.createObjectURL(datei);
    const img = await new Promise((ok, nein) => { const i = new Image(); i.onload = () => ok(i); i.onerror = nein; i.src = url; });
    URL.revokeObjectURL(url);
    const w = img.naturalWidth, h = img.naturalHeight;
    if (!(w && h)) return null;
    const k = Math.min(1, 640 / Math.max(w, h)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise(ok => c.toBlob(ok, 'image/webp', .8));
    return blob && blob.type === 'image/webp' ? blob : await new Promise(ok => c.toBlob(ok, 'image/jpeg', .8));
  } catch (e) { return null; }
}
/* Fehlerzeile beim Hochladen (Prüfung 07.12.2026, markenbuch-editor-F09): liegt sie unter der Speicherleiste oder unter dem Fensterrand,
   rückt die Seite sie in die Mitte, damit Julie den Grund liest und nicht nur sieht, dass nichts passiert. */
function fotoFehler(fe, text) {
  fe.textContent = text; fe.hidden = false;
  const l = $('.wo-leiste'), r = fe.getBoundingClientRect();
  const unten = l && !l.hidden && l.getClientRects().length ? l.getBoundingClientRect().top - 12 : innerHeight;
  if (r.bottom > unten || r.top < 0) fe.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
async function fotoHoch(datei, fe) {
  if (!/^image\/(jpeg|png|webp)$/.test(datei.type)) { fotoFehler(fe, 'This file is not a photo. JPG, PNG and WebP work.'); return null; }
  if (datei.size > 25 * 1048576) { fotoFehler(fe, `The photo has ${Math.round(datei.size / 1048576)} MB. 25 MB is the most.`); return null; }
  fe.hidden = true;
  const q = melde('Photo is uploading …');   /* geht weg, sobald der Server antwortet: nie «uploading» neben einer Abweisung (Prüfung 23.11.2026, 2) */
  try {
    const klein = await fotoKleiner(datei), vorschau = await fotoVorschau(klein);
    return await ruf('POST', 'hochladen', { art: 'foto', name: klein.name, daten: await alsBase64(klein), ...(vorschau ? { klein: await alsBase64(vorschau) } : {}) });
  }
  catch (x) { fotoFehler(fe, textVon(x)); return null; }
  finally { q.remove(); }
}
function fotosLeben() {
  raster(true);
  let uhr;
  $('#li-q').oninput = e => {
    const feld = e.currentTarget;
    S.f.q = feld.value;
    clearTimeout(uhr);
    uhr = setTimeout(() => { if (feld.isConnected) raster(true); }, 160);
  };
  $$('[data-fs]').forEach(b => b.onclick = () => { if (S.f.s === b.dataset.fs) return; S.f.s = b.dataset.fs; $$('[data-fs]').forEach(x => x.setAttribute('aria-pressed', x === b)); mulden(); weich('filter', () => $('#ansicht .li-wahl--kn'), () => raster(true)); });
  $('#mb-foto-datei').onchange = async e => {
    const datei = e.target.files && e.target.files[0]; e.target.value = '';
    if (!datei) return;
    const j = await fotoHoch(datei, $('#mb-ffoto')); if (!j) return;
    S.d.fotos.unshift({ id: neueId(j.id + '-'), titel: kurz(datei.name.replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' '), 200), klein: j.klein, gross: j.gross, w: j.w, h: j.h, quelle: '', herkunft: 'hochgeladen', aus: false });
    geaendert(); S.f.s = 'alle'; zeichne(true); melde('Photo added. Save to keep it.');
  };
}
function fotoFenster(id) {
  const d = S.d, f = nach(d.fotos, id); if (!f) return;
  fenster(`<div class="li-det" data-mb-fenster="foto">
    <div class="li-det__b"><div class="li-det__bild"><img src="${esc(adr(f.gross))}" alt="${esc(f.titel)}" decoding="async" draggable="false"></div></div>
    <div class="li-det__t">
      <p class="mono">${f.herkunft === 'hochgeladen' ? 'Added in the Brand book editor' : 'Photo of the house'}</p>
      <label class="wo-feld"><span>Title</span><input type="text" id="mb-ftitel" maxlength="200" value="${esc(f.titel)}" placeholder="What the photo shows" autocomplete="off"></label>
      <dl class="li-meta">${f.quelle ? `<dt>Source</dt><dd>${esc(quelleText(f.quelle))}</dd>` : ''}<dt>Size</dt><dd>${zahl(f.w)} by ${zahl(f.h)} px</dd></dl>
      <p class="mb-fehler" id="mb-fdfehler" role="alert" hidden></p>
      <div class="mb-det__kn">
        <label class="kn kn--klein mb-datei">Swap for another photo<i>${PO}</i><input type="file" id="mb-tausch" accept="image/jpeg,image/png,image/webp"></label>
        <button class="kn kn--klein kn--linie" type="button" id="mb-faus">${f.aus ? esc(t('zeigen')) : esc(t('verbergen'))}<i>${f.aus ? AUGE : AUS}</i></button>
        <a class="kn kn--klein kn--linie" href="${esc(adr(f.gross))}" target="_blank" rel="noopener">Full size<i>${PF}</i></a>
      </div>
      <p class="leise">Swapping puts the new photo in this place and hides this one. It stays under «Hidden».</p>
      <div class="mb-ff__fuss">${nieRaus('fotos', f.id) ? `<button class="link" type="button" id="mb-fweg">${esc(t('entfernen'))}</button>` : ''}<span class="mb-ff__frei"></span><button class="kn kn--klein kn--linie" type="button" data-zu>${esc(t('abbrechen'))}<i>${ZU}</i></button><button class="kn kn--klein kn--gold" type="button" id="mb-fok">${esc(t('fertig'))}<i>${PF}</i></button></div>
    </div></div>`, 'li-fk');
  /* «Cancel wie bei Farben» (Robert 28.11.2026): der Titel gilt erst mit «Done»; «Cancel», Escape, Rundknopf und Klick daneben verwerfen ihn.
     «Hide» und «Swap» wirken sofort, wie «Hide» im Farbfenster. */
  $('#mb-faus').onclick = () => { f.aus = !f.aus; fensterZu(); geaendert(); zeichne(true); };
  if ($('#mb-fweg')) $('#mb-fweg').onclick = () => { d.fotos.splice(d.fotos.indexOf(f), 1); fensterZu(); geaendert(); zeichne(true); };
  $('#mb-fok').onclick = () => { f.titel = $('#mb-ftitel').value.replace(/\s+/g, ' ').trim(); fensterZu(); geaendert(); zeichne(true); };
  $('#mb-tausch').onchange = async e => {
    const datei = e.target.files && e.target.files[0]; e.target.value = '';
    if (!datei) return;
    const eingabe = e.currentTarget;
    eingabe.disabled = true;
    const j = await fotoHoch(datei, $('#mb-fdfehler'));
    if (!eingabe.isConnected || d !== S.d) return;
    eingabe.disabled = false;
    if (!j) return;
    const neu = { id: neueId(j.id + '-'), titel: f.titel, klein: j.klein, gross: j.gross, w: j.w, h: j.h, quelle: '', herkunft: 'hochgeladen', aus: false };
    d.fotos.splice(d.fotos.indexOf(f), 0, neu); f.aus = true;
    fensterZu(); geaendert(); zeichne(true); melde('Photo swapped. Save to keep it.');
  };
}

/* ---------------------------------------------------------------- Sätze des Hauses: Schilder (Robert 05.12.2026, Wahlseite «Lines» zweite Runde, Fassung 3)
   Oben eine schwarze Karte mit Name, Ort, Öffnungszeit und Bio, darunter jeder Satz als Schild in einer Farbe des Hauses, zwei nebeneinander.
   Die Farben der Schilder sind nur Anzeige und folgen den Hausfarben. Klick auf ein Schild (oder einen Eintrag der Karte) öffnet unter
   der Reihe die Schublade mit Titel, Zeile, Quelle, Zeichenzahl, Hide und Remove. */
const T_HAUS = ['name', 'ort', 'zeiten', 'satz-1'];
const T_IC = {
  ort: '<path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  zeiten: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  'satz-1': '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z"/>',
  buch: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z"/>',
  insta: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.3 6.7h.01"/>',
  druck: '<path d="M7 8V3h10v5M6 17H4v-7h16v7h-2M7 14h10v7H7z"/>', web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>'
};
const tIc = n => T_IC[n] ? `<svg class="sw-i" viewBox="0 0 24 24" aria-hidden="true">${T_IC[n]}</svg>` : '';
const T_FOLGE = HM.zeilenFarben || [];   /* F44: Hausdatei */
const T_LEER = 'Empty line. Click to write it.';
function texte() {
  const d = S.d, sicht = d.texte.filter(x => !x.aus), aus = d.texte.filter(x => x.aus);
  const fw = (id, alt) => (nach(d.farben, id) || {}).wert || alt;
  const hell = fw(HM.hell, '#f7f0e5'), dunkel = fw(HM.dunkel, '#16140e');
  const ge = x => { const b = nach(S.base.texte, x.id); return !b || !gleich(b, x); };
  const quelle = x => x.quelle ? `<span class="sw-quelle">${tIc(/^marke\/buch\/assets\//.test(x.quelle) ? 'druck' : /^(website\/|Website TIDE|Hausakte)/.test(x.quelle) ? 'web' : 'buch')}<span>${esc(quelleText(x.quelle))}</span></span>` : '<span class="sw-quelle"><span>Written in the editor</span></span>';
  const schild = (x, i, n) => {
    const g = fw(T_FOLGE[i % (T_FOLGE.length || 1)], '#40391a');
    return `<div class="sw-schild${x.aus ? ' mb-aus' : ''}" data-schild="${esc(x.id)}" data-r>
      <button type="button" class="sw-schild__f${x.text.trim() ? '' : ' sw-leer'}${ge(x) ? ' mb-offen' : ''}" style="background:${esc(g)};color:${dunkelGenug(g) ? esc(hell) : esc(dunkel)}" data-schild-auf aria-expanded="false" aria-label="${esc(x.titel)}"><span data-schild-text>${esc(x.text.trim() ? x.text : T_LEER)}</span></button>
      <div class="sw-schild__u">${quelle(x)}<span class="sw-zahl" data-schild-zahl>${zahl(x.text.length)}</span></div></div>`;
  };
  const reihe = l => `<div class="sw-schilder">${l.map((x, i) => schild(x, i, l.length)).join('')}</div>`;
  const haus = T_HAUS.map(id => sicht.find(x => x.id === id)).filter(Boolean), saetze = sicht.filter(x => !T_HAUS.includes(x.id));
  const fakt = x => `<button type="button" class="sw-fakt${x.id === 'name' ? ' sw-fakt--name' : ''}${ge(x) ? ' mb-offen' : ''}" data-schild="${esc(x.id)}" data-schild-auf aria-expanded="false">
      <span class="sw-fakt__k">${tIc(x.id)}<span data-schild-titel>${esc(x.titel)}</span></span><b data-schild-text>${esc(x.text.trim() ? x.text : T_LEER)}</b></button>`;
  const spalten = haus.map(x => x.id === 'name' ? 'minmax(0,1.2fr)' : 'minmax(0,1fr)').join(' ');
  return `${titel('texte', ['Lines', 'of the house'], 'Name, Ort, Öffnungszeiten und die Sätze aus Markenbuch und Website. Die gestaltenden Werkzeuge übernehmen sie von hier, Wort für Wort.',
      WO.knopf('New line', 'plus', 'gold', { attr: 'data-neuer-text' }), [[zahl(sicht.length), 'lines'], [zahl(aus.length), 'hidden']])}
    ${haus.length ? `<div class="sw-karte" style="--sw-sp:${spalten}" data-r>${haus.map(fakt).join('')}</div>` : ''}
    ${saetze.length ? reihe(saetze) : ''}
    ${aus.length ? `<h2 class="wo-zw">${esc(t('aus_t'))}</h2><p class="leise">${esc(t('aus_s'))}</p>${reihe(aus)}` : ''}`;
}
/* Höhe eines Textfelds nach seinem Inhalt: die Schätzung über die Zeichenzahl (rows) schnitt am Handy die letzte Zeile ab
   (Abnahme 28.11.2026, drei von 18 Zeilen bei 390 px). Ab 460 px scrollt das Feld. */
const feldHoch = ta => { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight + 2, 460) + 'px'; };
addEventListener('resize', () => { if (S.ansicht === 'texte') $$('[data-ttext]').forEach(feldHoch); });
/* Schublade eines Schilds: dieselben Felder wie bisher die Karte einer Zeile */
function texteLade(x) {
  return `<div class="sw-lade" data-text="${esc(x.id)}"><div><div class="platte mb-text sw-lade__in">
      <div class="mb-text__k"><label class="wo-feld"><span>Title</span><input type="text" maxlength="80" value="${esc(x.titel)}" data-ttitel autocomplete="off"></label>
        <button class="kn kn--klein kn--linie" type="button" data-taus>${x.aus ? esc(t('zeigen')) : esc(t('verbergen'))}<i>${x.aus ? AUGE : AUS}</i></button>${nieRaus('texte', x.id) ? `<button class="link" type="button" data-tweg>${esc(t('entfernen'))}</button>` : ''}</div>
      <label class="wo-feld"><span>Satz</span><textarea rows="2" maxlength="5000" data-ttext>${esc(x.text)}</textarea></label>
      <p class="mb-text__f"><small>${esc(x.quelle ? 'Source: ' + quelleText(x.quelle) : '')}</small><small data-tzahl>${zahl(x.text.length)} / ${zahl(5000)}</small></p>
      <p class="mb-fehler" data-tfehler role="alert" hidden></p></div></div></div>`;
}
function schildAuf(id, fokus = false) {
  const alt = $('.sw-lade'), war = alt && alt.dataset.text;
  if (alt) alt.parentNode.removeChild(alt);
  $$('[data-schild-auf][aria-expanded="true"]').forEach(b => b.setAttribute('aria-expanded', 'false'));
  $$('.sw-an').forEach(k => k.classList.toggle('sw-an', false));
  if (war === id && !fokus) return;
  const x = nach(S.d.texte, id), el = $(`[data-schild="${CSS.escape(id)}"]`); if (!x || !el) return;
  const tmp = document.createElement('div'); tmp.innerHTML = texteLade(x); const l = tmp.firstElementChild;
  const box = el.classList.contains('sw-fakt') ? el.parentElement.parentElement : el.parentElement, hoch0 = box.getBoundingClientRect().height;   /* F41 */
  if (el.classList.contains('sw-fakt')) el.parentElement.after(l);
  else {
    /* unter die ganze Reihe: bei zwei Spalten nach dem rechten Schild der Reihe, sonst direkt darunter */
    const g = el.parentElement, kids = [...g.children], i = kids.indexOf(el);
    const sp = getComputedStyle(g).gridTemplateColumns.split(' ').length;
    const ende = sp > 1 && !el.classList.contains('sw-schild--breit') && i % 2 === 0 && kids[i + 1] && !kids[i + 1].classList.contains('sw-schild--breit') ? kids[i + 1] : el;
    ende.after(l);
  }
  const knopf = el.matches('[data-schild-auf]') ? el : $('[data-schild-auf]', el);
  knopf.setAttribute('aria-expanded', 'true'); el.classList.add('sw-an');
  schildLeben(l, x, el);
  ladeAuf(l, hoch0, box);   /* F41 */
  if (fokus) { const ta = $('[data-ttext]', l); ta.focus({ preventScroll: true }); setTimeout(() => l.scrollIntoView({ block: 'center', behavior: RUHIG() ? 'auto' : 'smooth' }), 60); }
}
function schildLeben(l, x, el) {
  const ta = $('[data-ttext]', l);
  feldHoch(ta); pruefeText(l, x);
  $('[data-ttitel]', l).oninput = e => { x.titel = e.target.value.replace(/\s+/g, ' ').trimStart(); const ti = $('[data-schild-titel]', el); if (ti) ti.textContent = x.titel; pruefeText(l, x); geaendert(); };
  ta.oninput = e => {
    x.text = e.target.value; feldHoch(e.target);
    $('[data-tzahl]', l).textContent = `${zahl(x.text.length)} / ${zahl(5000)}`;
    $('[data-schild-text]', el).textContent = x.text.trim() ? x.text : T_LEER;
    const f = $('.sw-schild__f', el); if (f) f.classList.toggle('sw-leer', !x.text.trim());
    const z = $('[data-schild-zahl]', el); if (z) z.textContent = zahl(x.text.length);
    pruefeText(l, x); geaendert();
  };
  $('[data-taus]', l).onclick = () => { x.aus = !x.aus; geaendert(); zeichne(true); };
  if ($('[data-tweg]', l)) $('[data-tweg]', l).onclick = () => { S.d.texte.splice(S.d.texte.indexOf(x), 1); geaendert(); zeichne(true); };
}
function texteLeben() {
  $$('[data-schild-auf]').forEach(b => b.onclick = () => schildAuf(b.closest('[data-schild]').dataset.schild));
  $$('[data-neuer-text]').forEach(b => b.onclick = () => {
    const x = { id: neueId('t'), titel: HM.zeileTitel || '', text: '', quelle: '', aus: false };
    S.d.texte.unshift(x); geaendert(); zeichne(true);
    schildAuf(x.id, true);
  });
}
function pruefeText(k, x) {
  const f = $('[data-tfehler]', k), m = !x.titel.trim() ? 'Every line needs a title.' : !x.text.trim() && !x.aus ? 'This line is empty. Write something or hide it.' : '';
  f.textContent = m; f.hidden = !m;
}

/* Herkunft lesbar (Fehlerbuch 10a: kein roher Code): die Quelle im Fundus nennt Datei und Stelle für uns, Julie sieht, woher es kommt */
function quelleText(q) {
  /* TIDE: Quellen des Fundus (fundus/bau.py) in Worten des Hauses */
  q = String(q || '');
  if (/^marke\/farben\//.test(q)) return 'Die Farbwelt «Olive und Stein» im Markenbuch';
  if (/^marke\/buch\/assets\/logo\/(tide-|app-)/.test(q)) return 'Das Logo und seine Stufen im Markenbuch';
  if (/^marke\/buch\/assets\/logo\//.test(q)) return 'Die Sticker im Markenbuch';
  if (/^marke\//.test(q)) return 'Das Markenbuch';
  if (/^_Zentrale/.test(q)) return 'Die Zentrale';
  if (/^website\/assets\/fonts\//.test(q)) return 'Die Schriften der Website';
  if (/^Website TIDE/.test(q) || /^website\//.test(q)) return 'Die Website';
  if (/^Hausakte/.test(q)) return 'Die Hausakte';
  return q;
}
/* ---------------------------------------------------------------- Logo & Elemente: Wegweiser links (Robert 05.12.2026, Wahlseite «Logo & elements» in Stufen, Fassung 2)
   Drei Stufen: Kapitel (Logo, Stickers, Pieces), darin Familien auf Papier, darin die Formen zum Filtern. Links ein Wegweiser, der beim
   Scrollen mitgeht und den aktuellen Teil markiert. Die Stücke stehen frei, die Spalten bewegen sich beim Scrollen gegeneinander.
   Die Familien sind eine feste Liste hier im Editor (der Fundus hat kein Feld dafür, sein Aufbau bleibt unverändert): neue Sticker
   kommen zu «Lines of the house», neue Zeichen zu «Wordmark & ampersand». Die Form kommt aus der Angabe des Stücks («Round, Ø 48 mm»). */
const EL_FAM = HM.familien || {};   /* F44: Familien, ihre Namen und Kapitel stehen in der Hausdatei */
const EL_FAM_NAME = HM.familienNamen || {};
const EL_KAP = HM.kapitel || [];
const elFamilie = e => { if (e.herkunft === 'hochgeladen') return 'eigene'; for (const [k, v] of Object.entries(HM.familienPraefix || {})) if (e.id.startsWith(v)) return k; for (const [k, ids] of Object.entries(EL_FAM)) if (ids.includes(e.id)) return k; return e.art === 'zeichen' ? 'logo' : 'zeilen'; };
const elForm = e => { const s = String(e.satz || '').split(/[,.]/)[0];   /* KINILAW: nur die erste Angabe zählt («Quadrat, 240 mm, … und Streifen») */ if (/strip|streifen/i.test(s)) return 'Strip'; if (/oval/i.test(s)) return 'Oval'; if (/square|quadrat/i.test(s)) return 'Square'; if (/round|rund|Ø/i.test(s)) return 'Round'; return 'Other'; };   /* KINILAW: Angaben auf Deutsch («Rund, Ø 96 mm») */
/* Grösse wie in echt: die grösste Zahl in der Angabe (mm) bestimmt die Breite im Feld */
const elBreite = e => { if (e.art === 'zeichen') return 86; const mm = Math.max(0, ...((e.satz || '').match(/\d+(?:\.\d+)?/g) || []).map(Number)); return Math.round(Math.min(100, 62 + (mm || 50) * 0.5));   /* grösser (Robert 05.12.2026: «Die Sticker müssen größer sein») */ };
function elemente() {
  const d = S.d, sicht = d.elemente.filter(e => !e.aus), aus = d.elemente.filter(e => e.aus);
  const inFam = k => sicht.filter(e => elFamilie(e) === k);
  /* Probeeinträge in «Added here», solange Julie selbst nichts hinzugefügt hat (nur Anzeige, nicht anklickbar) */
  const bspEl = inFam('eigene').length ? [] : (bsp().elemente || []).map(id => nach(d.elemente, id)).filter(e => e && !e.aus);
  const inFamZ = k => inFam(k).length + (k === 'eigene' ? bspEl.length : 0), inKap = fams => fams.reduce((n, f) => n + inFamZ(f), 0);
  const stBsp = e => st(e).replace('<button class="sw-st', '<div class="sw-st sw-st--bsp').replace(' type="button"', '').replace(' data-el="', ' data-bsp="').replace('<span class="sw-st__t">', '<span class="sw-st__t"><em class="mb-marke">Example</em>').replace(/<\/button>$/, '</div>');
  const st = e => {
    const b = nach(S.base.elemente, e.id), ge = b && !gleich(b, e);
    return `<button class="sw-st${ge ? ' mb-offen' : ''}" type="button" data-el="${esc(e.id)}" data-form="${elForm(e)}"><span class="sw-st__b"><span class="sw-st__s" style="width:${elBreite(e)}%" data-svg="${esc(e.id)}"></span></span><span class="sw-st__t"><b>${esc(e.name)}</b><small>${esc(e.satz || '')}</small></span></button>`;
  };
  const fam = k => {
    const l = inFam(k), lb = k === 'eigene' ? bspEl : [], la = l.concat(lb); if (!la.length) return '';
    const fz = {}; la.forEach(e => { fz[elForm(e)] = (fz[elForm(e)] || 0) + 1; });
    const fs = Object.keys(fz).length > 1 ? `<div class="sw-formen" role="group" aria-label="Shape"><button class="sw-form sw-an" type="button" data-form-wahl="">All <b>${la.length}</b></button>${Object.entries(fz).map(([f, n]) => `<button class="sw-form" type="button" data-form-wahl="${f}">${f} <b>${n}</b></button>`).join('')}</div>` : '';
    return `<section class="sw-fam sw-fam--${k}" id="mb-f-${k}" data-r><div class="sw-fam__k"><h3>${esc(EL_FAM_NAME[k])} <small>${la.length}</small></h3>${fs}</div><div class="sw-feld">${l.map(st).join('')}${lb.map(stBsp).join('')}</div></section>`;
  };
  const kaps = EL_KAP.filter(([, , fams]) => inKap(fams));
  const nav = kaps.map(([k, n, fams]) => `<button type="button" class="sw-w1" data-weg="mb-k-${k}">${n}<small>${inKap(fams)}</small></button>` + (fams.length > 1 ? fams.filter(f => inFamZ(f)).map(f => `<button type="button" class="sw-w2" data-weg="mb-f-${f}">${esc(EL_FAM_NAME[f])}<small>${inFamZ(f)}</small></button>`).join('') : '')).join('');
  const inhalt = kaps.map(([k, n, fams]) => `<div class="sw-kap" id="mb-k-${k}"><h2>${n}</h2><small>${inKap(fams)}</small></div>${fams.map(fam).join('')}`).join('');
  const z = sicht.filter(e => e.art === 'zeichen'), sk = sicht.filter(e => e.art !== 'zeichen');
  return `${titel('elemente', ['Logo', '& elements'], 'Das Logo, die Welle, das Siegel, die Sticker, die Tapete und die Linien des Hauses. Jede Farbe darin ist ein eigener Teil und lässt sich einzeln ändern.',
      `<label class="wo-kn wo-kn--gold mb-datei"><span>Add an element</span><i>${WO.ic('plus')}</i><input type="file" id="mb-el-datei" accept=".svg,image/svg+xml"></label>`,
      [[zahl(z.length), 'Zeichen'], [zahl(sk.length), 'Sticker'], [zahl(aus.length), 'hidden']])}
    <p class="mb-fehler" id="mb-elfehler" role="alert" hidden></p>
    ${sicht.length ? `<div class="sw-weg"><nav class="sw-weg__nav" aria-label="Sections">${nav}</nav><div class="sw-weg__inhalt">${inhalt}</div></div>` : ''}
    ${aus.length ? `<h2 class="wo-zw">${esc(t('aus_t'))}</h2><p class="leise">${esc(t('aus_s'))}</p><div class="mb-zeilen">${aus.map(e => ausZeile('element', e.id, `<span data-svg="${esc(e.id)}"></span>`, e.name, e.satz || '')).join('')}</div>` : ''}`;
}
/* Schmale Zeile für ein ausgeblendetes Stück (Robert 28.11.2026: «Schmale Zeile»): kleines Vorschaubild, Name, eine Zeile dazu, «Show again».
   Bild und Name öffnen das Fenster des Stücks wie die Kachel. Aufbau wie die Zeile einer ausgeblendeten Farbwelt (.mb-zeile). */
function ausZeile(art, id, bild, name, zeile) {
  const oeffnen = art === 'foto' ? `data-k="${esc(id)}"` : `data-el="${esc(id)}"`;
  return `<div class="mb-zeile mb-zeile--aus"><button type="button" class="mb-zeile__k" ${oeffnen}><span class="mb-zeile__b${art === 'element' ? ' mb-zeile__b--el' : ''}">${bild}</span><span class="mb-zeile__t"><b>${esc(name)}</b>${zeile ? `<small>${esc(zeile)}</small>` : ''}</span></button>
    <button class="kn kn--klein kn--linie" type="button" data-zeigen-${art}="${esc(id)}">${esc(t('zeigen'))}<i>${AUGE}</i></button></div>`;
}
/* Neues Element aus einer SVG-Datei (Robert 05.12.2026: hinzufügen, wo es fehlt). Der Server prüft die Datei und macht jede ihrer Farben
   zu einem Teil; hier bekommt jeder Teil die Hausfarbe, die ihm am nächsten liegt, und behält seinen eigenen Wert, bis Julie ihn ändert. */
function teilVonFarbe(t, i) {
  const c = hex2rgb(t.wert), farben = S.d.farben.filter(f => !f.aus);
  let best = farben[0], bd = 1e9;
  farben.forEach(f => { const q = hex2rgb(f.wert); if (!q || !c) return; const dd = (q[0] - c[0]) ** 2 + (q[1] - c[1]) ** 2 + (q[2] - c[2]) ** 2; if (dd < bd) { bd = dd; best = f; } });
  const gleich_ = bd === 0;
  return { id: t.id, name: best ? kurz(best.name, 60) : 'Farbe ' + (i + 1), farbe: best ? best.id : '', ...(gleich_ ? {} : { wert: t.wert }) };
}
async function elementHoch(datei, fe) {
  if (!/\.svg$/i.test(datei.name) && datei.type !== 'image/svg+xml') { fe.textContent = 'This file is not an SVG drawing. Please choose an .svg file.'; fe.hidden = false; return null; }
  if (datei.size > 2 * 1048576) { fe.textContent = 'The file is larger than 2 MB.'; fe.hidden = false; return null; }
  fe.hidden = true;
  const q = melde('Element is uploading …');
  try { return await ruf('POST', 'hochladen', { art: 'element', name: datei.name, daten: await alsBase64(datei) }); }
  catch (x) { fotoFehler(fe, textVon(x)); return null; }
  finally { q.remove(); }
}
function elementeLeben() {
  $$('[data-el]').forEach(b => b.onclick = () => elementFenster(b.dataset.el));
  $('#mb-el-datei').onchange = async e => {
    const datei = e.target.files && e.target.files[0]; e.target.value = '';
    if (!datei) return;
    const j = await elementHoch(datei, $('#mb-elfehler')); if (!j) return;
    const id = neueId(j.id + '-');
    S.d.elemente.unshift({ id, name: kurz(datei.name.replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' '), 80) || 'Neues Element', art: 'sticker', datei: j.datei, b: j.b, h: j.h, einheit: 'mm', satz: '',
      teile: (j.teile || []).map(teilVonFarbe), quelle: '', herkunft: 'hochgeladen', aus: false });
    geaendert(); zeichne(true); melde('Element added. Save to keep it.');
    elementFenster(id);
  };
  $$('[data-zeigen-element]').forEach(b => b.onclick = () => { nach(S.d.elemente, b.dataset.zeigenElement).aus = false; geaendert(); zeichne(true); });
  /* Formen-Filter einer Familie */
  $$('.sw-fam').forEach(f => $$('[data-form-wahl]', f).forEach(b => b.onclick = () => {
    $$('[data-form-wahl]', f).forEach(x => x.classList.toggle('sw-an', x === b)); mulden();
    formWechsel(f, s => !b.dataset.formWahl || s.dataset.form === b.dataset.formWahl);
  }));
  /* Wegweiser: ein Klick springt zum Kapitel oder zur Familie */
  $$('[data-weg]').forEach(b => b.onclick = () => { const z = document.getElementById(b.dataset.weg); if (z) z.scrollIntoView({ block: 'start', behavior: RUHIG() ? 'auto' : 'smooth' }); });
  elRaster(); elBewegen(); elWegweiser();
  elementeMalen($('#ansicht'));
}
/* Feste Spaltenzahl nach Anzahl (bis 5 in einer Reihe, 6–8 in Vierern, sonst Fünfer; schmal 2) auf 60 Teilen:
   die letzte Reihe teilt sich die ganze Breite, nie eine halb leere Reihe (Fehlerbuch 10a) */
function elRaster() {
  $$('.sw-feld').forEach(f => {
    const st = $$('.sw-st', f).filter(s => !s.hidden && !s.classList.contains('sw-flug')), z = st.length; if (!z) return;
    const n = f.clientWidth < 560 ? Math.min(2, z) : Math.min(f.clientWidth < 760 ? 4 : 5, z <= 5 ? z : z <= 8 ? 4 : 5);   /* schmal (Safari 1024): höchstens 4 */
    const rest = z % n, ab = z - rest;
    st.forEach((s, i) => { const letzte = rest && i >= ab; s.style.gridColumn = 'span ' + (60 / n);   /* von links nach rechts, gleich breit (Robert 05.12.2026, Grundregel) */ s.dataset.sp = letzte ? i - ab : i % n; s.toggleAttribute('data-letzte', !!letzte);
      /* F39: Weg je Spalte als Wert am Sticker; das Scrollen setzt nur noch einen Wert je Feld (--sw-t), die Verschiebung rechnet das CSS */
      const sp = +s.dataset.sp, v = letzte ? 0 : [20, 12, 24, 10, 16][sp % 5] * (sp % 2 ? -1 : 1); s.style.setProperty('--sw-v', v); s.style.transform = ''; });
  });
}
/* Formen-Filter mit Bewegung (Robert 05.12.2026: «… dass die weggehen, so in alle Richtungen weggeflogen … und die noch da sind, sich neu anordnen»):
   was nicht mehr passt, fliegt in alle Richtungen hinaus, was bleibt, gleitet an seinen neuen Platz, was dazukommt, fliegt herein. Nur transform und opacity. */
function formWechsel(fam, passt) {
  const feld = $('.sw-feld', fam), alle = $$('.sw-st', feld);
  if (RUHIG() || !feld.animate) { alle.forEach(s => { s.hidden = !passt(s); }); elRaster(); elBewegen(); return; }
  feld.getAnimations().forEach(a => a.finish()); $$('.sw-flug', feld).forEach(c => c.parentNode.removeChild(c));
  const fr = feld.getBoundingClientRect(), hoch0 = fr.height, vorher = new Map();
  alle.forEach(s => { s.getAnimations().forEach(a => a.cancel()); if (!s.hidden) vorher.set(s, s.getBoundingClientRect()); });
  const zufall = (a, b) => a + Math.random() * (b - a);
  const richtung = () => { const w = zufall(0, Math.PI * 2), d = zufall(224, 364); return [Math.cos(w) * d, Math.sin(w) * d, zufall(-20, 20)]; };
  alle.forEach(s => {
    if (s.hidden || passt(s)) return;
    const r = vorher.get(s), c = s.cloneNode(true);
    c.classList.add('sw-flug'); c.removeAttribute('data-k'); c.setAttribute('aria-hidden', 'true'); c.tabIndex = -1;
    Object.assign(c.style, { position: 'absolute', left: (r.left - fr.left) + 'px', top: (r.top - fr.top) + 'px', width: r.width + 'px', margin: '0', pointerEvents: 'none', zIndex: '3', gridColumn: '' });
    feld.appendChild(c);
    const [x, y, d] = richtung();
    c.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${x}px,${y}px) rotate(${d}deg) scale(.685)`, opacity: 0 }],
      { duration: zufall(520, 640), easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' }).onfinish = () => { if (c.parentNode) c.parentNode.removeChild(c); };
  });
  alle.forEach(s => { s.hidden = !passt(s); });
  elRaster(); elBewegen();
  const hoch1 = feld.getBoundingClientRect().height;
  nachRutschen(feld, hoch1 - hoch0, 600, 'cubic-bezier(.22,1,.36,1)');   /* F41: das Feld steht sofort auf neuer Höhe, was darunter steht, gleitet (vorher height 600 ms) */
  let n = 0;
  alle.forEach(s => {
    if (s.hidden) return;
    const jetzt = getComputedStyle(s).transform || 'none', alt = vorher.get(s), r = s.getBoundingClientRect();
    if (alt) {
      const dx = alt.left - r.left, dy = alt.top - r.top; if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      s.animate([{ transform: `translate(${dx}px,${dy}px) ${jetzt}` }, { transform: jetzt }], { duration: 700, delay: 80 + Math.min(n++, 6) * 50, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
    } else {
      const [x, y, d] = richtung();
      s.animate([{ transform: `translate(${x * .6}px,${y * .6}px) rotate(${d}deg) scale(.72)`, opacity: 0 }, { transform: jetzt, opacity: 1 }],
        { duration: 750, delay: 160 + Math.min(n++, 6) * 50, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
    }
  });
}
/* Spalten gegeneinander beim Scrollen (nur transform); die letzte Reihe steht still, damit sich nichts überlappt */
/* F39 (Prüfung 07.12.2026): je Bild erst alle Felder messen, dann je Feld einen Wert schreiben (vorher je Sticker transform, Lesen und Schreiben im Wechsel);
   nur Felder in der Nähe des Bilds bewegen sich (Klasse sw-bewegt), die übrigen Sticker tragen keine Verschiebung und keine eigene Ebene */
function elBewegen() {
  if (S.ansicht !== 'elemente') return;
  const H = innerHeight, still = RUHIG(), k = innerWidth < 640 ? 0.6 : 1;
  const felder = $$('.sw-feld').map(f => [f, f.getBoundingClientRect()]);
  felder.forEach(([f, r]) => {
    const nah = !still && r.bottom > -400 && r.top < H + 400;
    if (f.classList.contains('sw-bewegt') !== nah) f.classList.toggle('sw-bewegt', nah);
    if (!nah) return;
    const t = (Math.round(Math.max(-1, Math.min(1, (r.top + r.height / 2 - H / 2) / H)) * k * 1000) / 1000).toString();
    if (f.style.getPropertyValue('--sw-t') !== t) f.style.setProperty('--sw-t', t);
  });
}
/* Wegweiser: der Teil, der gerade oben steht, ist markiert */
function elWegweiser() {
  if (S.ansicht !== 'elemente' && S.ansicht !== 'farben') return;
  const knoepfe = $$('[data-weg]'); if (!knoepfe.length) return;
  let best = null; knoepfe.forEach(b => { const z = document.getElementById(b.dataset.weg); if (z && z.getBoundingClientRect().top < innerHeight * 0.4) best = b; });
  knoepfe.forEach(b => b.classList.toggle('sw-an', b === best));
}
let elUhr = 0;
const elBald = () => { cancelAnimationFrame(elUhr); elUhr = requestAnimationFrame(() => { elBewegen(); elWegweiser(); }); };
addEventListener('scroll', elBald, { passive: true });
addEventListener('resize', () => { if (S.ansicht === 'elemente') { elRaster(); elBald(); } });
/* «Cancel wie bei Farben» (Robert 28.11.2026): das Fenster arbeitet an einer Kopie des Elements (a). Name und Farben der Teile gelten erst
   mit «Done»; «Cancel», Escape, Rundknopf und Klick daneben verwerfen sie. «Hide» wirkt sofort, wie «Hide» im Farbfenster. */
function elementFenster(id, a) {
  const d = S.d, e0 = nach(d.elemente, id); if (!e0) return;
  const e = a || kopie(e0);
  const mehr = S.modus === 'mehr';
  const teil = tt => `<li class="mb-teil" data-teil="${esc(tt.id)}"><span class="mb-teil__n"><i style="background:${esc(tt.wert || (nach(d.farben, tt.farbe) || {}).wert)}"></i><b>${esc(tt.name)}</b>${tt.wert ? `<small>own value ${esc(tt.wert.toUpperCase())}</small>` : ''}</span>
      <span class="mb-teil__w" data-teil-wahl="${esc(tt.id)}"></span>${mehr ? `<button class="link" type="button" data-teil-eigen="${esc(tt.id)}">Own value</button>` : ''}${tt.wert ? `<button class="link" type="button" data-teil-zurueck="${esc(tt.id)}">Back to the house colour</button>` : ''}</li>`;
  fenster(`<div class="mb-ef" data-mb-fenster="element">
    <div class="mb-ef__bild${e.art === 'zeichen' ? ' mb-ef__bild--zeichen' : ''}" data-svg="${esc(e.id)}"></div>
    <div class="mb-ef__t"><p class="mono">${e.art === 'zeichen' ? 'Zeichen' : elFamilie(e) === 'muster' ? 'Muster und Linien' : 'Sticker'} · ${esc(e.herkunft === 'hochgeladen' ? 'In «Ihr Markenbuch» hinzugefügt' : quelleText(e.quelle))}</p>
      <label class="wo-feld"><span>Name</span><input type="text" id="mb-ename" maxlength="80" value="${esc(e.name)}" autocomplete="off"></label>
      <p class="mono mb-ef__h">Parts and their colours</p>
      <ul class="mb-teile">${e.teile.map(teil).join('')}</ul>
      <p class="leise">${mehr ? 'A part follows its house colour. «Own value» gives it a colour only here.' : 'Each part follows a colour of the house. Change the house colour and every element with it changes too.'}</p>
      <div class="mb-ff__fuss"><button class="link" type="button" id="mb-eaus">${e.aus ? esc(t('zeigen')) : esc(t('verbergen'))}</button>${nieRaus('elemente', id) ? `<button class="link" type="button" id="mb-eweg">${esc(t('entfernen'))}</button>` : ''}<span class="mb-ff__frei"></span>
        <button class="kn kn--klein kn--linie" type="button" data-zu>${esc(t('abbrechen'))}<i>${ZU}</i></button>
        <button class="kn kn--klein kn--gold" type="button" id="mb-eok">${esc(t('fertig'))}<i>${PF}</i></button></div></div></div>`, 'mb-fk--element');
  /* neu zeichnen mit derselben Kopie; der Name im Feld geht dabei nicht verloren */
  const neu = () => { e.name = $('#mb-ename').value; elementFenster(id, e); };
  $$('[data-teil-wahl]').forEach(o => {
    const tt = e.teile.find(x => x.id === o.dataset.teilWahl);
    o.replaceWith(farbAuswahl(tt.farbe, w => { tt.farbe = w; delete tt.wert; neu(); }, tt.name));
  });
  $$('[data-teil-eigen]').forEach(b => b.onclick = () => {
    const tt = e.teile.find(x => x.id === b.dataset.teilEigen);
    e.name = $('#mb-ename').value;
    eigenerWert(tt.wert || (nach(d.farben, tt.farbe) || {}).wert, w => { tt.wert = w; elementFenster(id, e); }, () => elementFenster(id, e));
  });
  $$('[data-teil-zurueck]').forEach(b => b.onclick = () => { delete e.teile.find(x => x.id === b.dataset.teilZurueck).wert; neu(); });
  $('#mb-eaus').onclick = () => { e0.aus = !e0.aus; fensterZu(); geaendert(); zeichne(true); };
  if ($('#mb-eweg')) $('#mb-eweg').onclick = () => { d.elemente.splice(d.elemente.indexOf(e0), 1); fensterZu(); geaendert(); zeichne(true); };
  $('#mb-eok').onclick = () => {
    const name = $('#mb-ename').value.replace(/\s+/g, ' ').trim();
    d.elemente[d.elemente.indexOf(e0)] = { ...e, name, aus: e0.aus };
    fensterZu(); geaendert(); zeichne(true);
  };
  /* Zeichnung im Fenster aus der Kopie, damit jede Wahl sofort zu sehen ist, bevor sie gilt */
  const ort = $('#fenster [data-svg]');
  if (ort) svgVon(e).then(s => { if (ort.isConnected) ort.innerHTML = faerben(s, e, d).replace(/ width="[^"]*" height="[^"]*"/, ''); });
}
/* Eigener Wert eines Teils (erweitert): kleines Fenster mit HEX, Pipette und Palette */
function eigenerWert(start, nimm, abbruch) {
  const z = { wert: start || '#000000' };
  let gueltig = true;
  let genommen = false;
  const zurueck = () => { genommen = true; fensterZu(); };
  fenster(`<div class="mb-ew" data-mb-fenster="eigen"><h2>Eigener <em>Wert</em></h2><div class="mb-ff__probe" id="mb-ewp"></div>
    <label class="wo-feld mb-hex"><span>HEX</span><input type="text" id="mb-ewhex" maxlength="7" value="${esc(z.wert.toUpperCase())}" autocomplete="off" spellcheck="false"></label>
    <p class="mb-fehler" id="mb-ewf" role="alert" hidden></p>
    <div class="mb-ff__fuss">${PICKER ? `<button class="kn kn--klein kn--linie" type="button" id="mb-ewpip">Pipette<i>${PIPETTE}</i></button>` : ''}<span class="mb-ff__frei"></span><button class="kn kn--klein kn--linie" type="button" data-zu>${esc(t('abbrechen'))}<i>${ZU}</i></button><button class="kn kn--klein kn--gold" type="button" id="mb-ewok">${esc(t('uebernehmen'))}<i>${PF}</i></button></div></div>`, 'mb-fk--eigen');
  /* «Cancel», Escape, Rundknopf, Klick daneben: zurück ins Fenster des Elements, aus dem «Own value» kam (vorher ging alles zu
     und man stand auf dem Raster, Abnahme 28.11.2026) */
  S.fensterZu = () => { if (!genommen && abbruch) setTimeout(abbruch); };
  const feld = $('#mb-ewhex'), fehler = $('#mb-ewf'), probe = $('#mb-ewp');
  const zeig = () => { gueltig = true; probe.style.background = z.wert; fehler.hidden = true; };
  feld.oninput = ev => { let v = ev.target.value.trim(); if (v && v[0] !== '#') v = '#' + v; if (/^#[0-9a-f]{6}$/i.test(v)) { z.wert = v.toLowerCase(); zeig(); } else { gueltig = false; fehler.textContent = 'Schreiben Sie sechs Zeichen nach dem #, zum Beispiel #40391a.'; fehler.hidden = false; } };
  if ($('#mb-ewpip')) $('#mb-ewpip').onclick = async () => { try { const r = await new window.EyeDropper().open(); if (!feld.isConnected) return; z.wert = r.sRGBHex.length === 7 ? r.sRGBHex.toLowerCase() : rgbText(r.sRGBHex); feld.value = z.wert.toUpperCase(); zeig(); } catch (x) { /* abgebrochen */ } };
  $('#mb-ewok').onclick = () => { if (gueltig) { zurueck(); nimm(z.wert); } };
  zeig();
}

/* ---------------------------------------------------------------- Frühere Fassungen (R14) */
const ART = { gespeichert: 'Im Entwurf gespeichert', veroeffentlicht: 'Veröffentlicht', verworfen: 'Entwurf verworfen', zurueckgeholt: 'Frühere Fassung zurückgeholt' };   /* KINILAW: deutsch im Code, Zeilen tragen Notizen des Hauses */
function verlauf() {
  const L = S.L, a = wartet();
  const zeile = v => `<div class="mb-vl__z${v.art === 'veroeffentlicht' ? ' mb-vl__z--raus' : ''}" data-vl="${v.nr}" data-r><b>${esc(zeit(v.zeit))}</b><span>${esc(ART[v.art] || v.art)}${v.zahl ? ' · ' + mz(v.zahl, 'Änderung', 'Änderungen') : ''}${v.notiz ? ' · Notiz «' + esc(v.notiz) + '»' : ''}</span>
    <button class="kn kn--klein kn--linie" type="button" data-holen="${v.nr}">Bring into draft<i>${ZU}</i></button></div>`;
  return `${titel('verlauf', ['Earlier', 'versions'], 'Every publication and the last 80 saves are kept. An earlier version first comes back into the draft. You look at it, then you publish.',
      '', [[zahl(L.verlauf.filter(v => v.art === 'veroeffentlicht').length), 'published'], [zahl(L.verlauf.length), 'kept in all'], [a ? zahl(a) : '0', 'waiting in draft']])}
    ${a ? `<section class="platte mb-entwurf" data-r><div><h3>Draft waiting</h3><p class="leise">${esc(mz(a, 'change is', 'changes are'))} saved and not yet published.</p></div>
      <div class="mb-det__kn"><button class="kn kn--klein kn--linie" type="button" id="mb-zeigen-vgl">${esc(t('vgl'))}<i>${AUGE}</i></button><button class="kn kn--klein kn--linie" type="button" id="mb-verwerfen">Discard draft<i>${ZU}</i></button></div></section>` : ''}
    <h2 class="wo-zw">Aufbewahrte <em>Fassungen</em></h2>
    <div class="mb-vl">
      ${L.verlauf.length ? L.verlauf.map(zeile).join('') : bsp().verlauf || bspWeg() ? '' : `<div class="mb-vl__z mb-vl__z--beispiel" data-r><span class="mb-marke">Example</span><b>22. Nov. 2026, 18:30</b><span>Veröffentlicht · 3 Änderungen · Notiz «Fotos vom Steg»</span></div>`}
      ${(bsp().verlauf || []).map(v => `<div class="mb-vl__z mb-vl__z--beispiel${v.art === 'veroeffentlicht' ? ' mb-vl__z--raus' : ''}" data-r><span class="mb-marke">Example</span><b>${esc(zeit(v.zeit))}</b><span>${esc(ART[v.art] || v.art)}${v.zahl ? ' · ' + mz(v.zahl, 'Änderung', 'Änderungen') : ''}${v.notiz ? ' · Notiz «' + esc(v.notiz) + '»' : ''}</span></div>`).join('')}
      ${bspWeg() ? '' : `<div class="mb-vl__z mb-vl__z--bspweg" data-r><b>Examples</b><span>Lines marked «Example» only show how the list looks. Your own entries stay.</span><button class="kn kn--klein kn--linie" type="button" id="mb-bsp-weg">Remove examples<i>${ZU}</i></button></div>`}
      <div class="mb-vl__z mb-vl__z--ur" data-r><b>Original version</b><span>As the brand collection was built from the website and the print pieces</span><button class="kn kn--klein kn--linie" type="button" data-holen="ursprung">Bring into draft<i>${ZU}</i></button></div>
    </div>`;
}
function verlaufLeben() {
  if ($('#mb-bsp-weg')) $('#mb-bsp-weg').onclick = () => { if (window.MB_LS) MB_LS.setItem(BSP_WEG, '1'); else { try { localStorage.setItem(BSP_WEG, '1'); } catch (e) { /* gilt bis zum Neuladen */ } } window.MB_BEISPIELE = null; zeichne(true); melde('The examples are removed.'); };
  $$('[data-holen]').forEach(b => b.onclick = () => schreibaktion(async () => {
    if (offen()) { melde('Please save or undo your changes first.', true); return; }
    try {
      const vorher = kopie(S.d);
      const lage = await ruf('POST', 'fundus/zurueckholen', { nr: b.dataset.holen === 'ursprung' ? 'ursprung' : +b.dataset.holen, erwartet: S.L.kennung });
      standWechseln(lage, vorher);
      window.Fundus && Fundus.bescheid('entwurf');
      geaendert(); zeichne(true);
      /* gleicht die geholte Fassung dem veröffentlichten Stand, wartet nichts; die Meldung sagte trotzdem «reaches the other tools when you publish» (Abnahme 28.11.2026) */
      if (!S.L.wartet) { melde(b.dataset.holen === 'ursprung' ? 'The original version is the published one. Nothing is waiting.' : 'This version is the published one. Nothing is waiting.'); return; }
      melde(b.dataset.holen === 'ursprung' ? 'The original version is in the draft. It reaches the other tools when you publish.' : 'This version is in the draft. It reaches the other tools when you publish.');
    } catch (x) { if (x.status === 409) await standNachladen('Someone saved in the meantime. Please try again.'); else fehler(x); }
  }));
  if ($('#mb-zeigen-vgl')) $('#mb-zeigen-vgl').onclick = vorherNachher;
  if ($('#mb-verwerfen')) $('#mb-verwerfen').onclick = () => {
    const n = wartet();
    fenster(`<div class="mb-frage" data-mb-fenster="verwerfen"><h2>Entwurf <em>verwerfen?</em></h2><p>${esc(mz(n, 'change goes', 'changes go'))}. The other tools keep what is published.</p>
      <div class="mb-ff__fuss"><span class="mb-ff__frei"></span><button class="kn kn--klein kn--linie" type="button" data-zu>${esc(t('abbrechen'))}<i>${ZU}</i></button><button class="kn kn--klein kn--gold" type="button" id="mb-ja">Yes, discard<i>${PF}</i></button></div></div>`, 'mb-fk--frage');
    $('#mb-ja').onclick = () => schreibaktion(async () => {
      const vorher = kopie(S.d);
      fensterZu();
      try { const a = await ruf('POST', 'fundus/verwerfen', { erwartet: S.L.kennung }); standWechseln(a, vorher); geaendert(); zeichne(true); window.Fundus && Fundus.bescheid('entwurf'); melde(a.nichts ? 'Es wartet kein Entwurf. Alles ist veröffentlicht.' : 'Entwurf verworfen.'); }
      catch (x) { if (x.status === 409) await standNachladen('Someone saved in the meantime. Please try again.'); else fehler(x); }
    });
  };
}

/* ---------------------------------------------------------------- Speichern, Rückgängig, Konflikt, Vorher/nachher, Veröffentlichen */
let schreibt = false;
async function schreibaktion(tun) {
  if (schreibt) return false;
  schreibt = true;
  try { return await tun(); } finally { schreibt = false; }
}
function standWechseln(lage, vorher) {
  const meins = S.d, weiter = !gleich(meins, vorher);
  uebernehmen(lage, weiter ? zusammen(vorher, nackt(lage.entwurf || lage.stand), meins).d : null);
  return weiter;
}
function pruefeAlles() {
  const d = S.d;
  if (d.farben.some(f => !f.name.trim())) return 'Every colour needs a name.';
  if (d.welten.some(w => !w.name.trim())) return 'Every palette needs a name.';
  if (d.schriften.some(s => !s.name.trim())) return 'Every font needs a name.';
  if (d.elemente.some(e => !e.name.trim())) return 'Every element needs a name.';
  if (d.texte.some(x => !x.titel.trim())) return 'Every line needs a title.';
  /* eine ausgeblendete Zeile darf leer sein: die Meldung nennt «hide it» als Ausweg, also muss er gehen (Abnahme 28.11.2026: eine versehentlich
     angelegte Zeile liess sich sonst nie mehr speichern). fundus.js lässt Ausgeblendetes weg, kein Werkzeug bekommt eine leere Zeile. */
  if (d.texte.some(x => !x.aus && !x.text.trim())) return 'A line is empty. Write something or hide it.';
  return '';
}
function speichern() { return schreibaktion(speichernEinmal); }
async function speichernEinmal() {
  if (!S.L) return false;
  if (!offen()) { melde('Nothing changed, nothing saved.'); return true; }
  const p = pruefeAlles();
  if (p) {
    melde(p, true);
    /* die betroffene Zeile zeigen: Hinweis am Feld, dorthin scrollen */
    const leer = S.d.texte.find(x => !x.titel.trim() || (!x.aus && !x.text.trim())), k = leer && $(`[data-text="${leer.id}"]`);
    if (k && /line/.test(p)) { pruefeText(k, leer); k.scrollIntoView({ block: 'center', behavior: RUHIG() ? 'auto' : 'smooth' }); }
    return false;
  }
  const vorher = kopie(S.base), gesendet = kopie(S.d);
  try {
    const a = await ruf('POST', 'fundus/speichern', { daten: gesendet, erwartet: S.L.kennung });
    /* F32 (Prüfung 07.12.2026): was während des Speicherns getippt wurde, bleibt; es steht danach als ungespeicherte Änderung da, das offene Feld bleibt offen */
    const weiter = standWechseln(a, gesendet);
    if (a.nichts) { melde('Nothing changed, nothing saved.'); geaendert(); return true; }
    if (!weiter) { S.gesp = Date.now() + 2600; setTimeout(leiste, 2700); }
    geaendert(); if (!weiter) zeichne(true);
    window.Fundus && Fundus.bescheid('entwurf');
    const z = zeilen(a.vorher || vorher, basis());
    quittung('Saved', z, [['Before / after', vorherNachher], ['Undo', () => rueckgaengig(a.vorher || vorher, a.kennung)]]);
    return true;
  } catch (x) {
    if (x.status === 409) return konflikt();
    /* N01 (Nachprüfung 08.12.2026): ohne Server sagt die Meldung das in Alltagswörtern, wie Guests. Dass die Änderung im Browser bleibt, steht nur da,
       wenn sie gerade wirklich im Browser abgelegt wurde (entwurfMerken, S.ablageAus) */
    if (x.keinServer || S.L.ohneServer) {
      entwurfMerken();
      if (S.ablageAus) quittung('Not saved', ['The server part is not here, and this browser does not keep changes (its storage is full or blocked). Your change is gone when this page closes.'], [], true);
      else quittung('Not saved on the server', ['The server part is not here. Your change stays in this browser. Save again when the server is back.'], []);
      return false;
    }
    fehler(x); return false;
  }
}
function rueckgaengig(vorher, erwartet) {
  return schreibaktion(async () => {
    if (offen() || S.L.kennung !== erwartet) { melde('Seit diesem Speichern gab es weitere Änderungen. Der Entwurf bleibt erhalten.', true); return; }
    const aktuell = kopie(S.d);
    try {
      const lage = await ruf('POST', 'fundus/speichern', { daten: vorher, erwartet });
      standWechseln(lage, aktuell);
      geaendert(); zeichne(true); melde('Speichern rückgängig gemacht.');
      window.Fundus && Fundus.bescheid('entwurf');
    } catch (x) { if (x.status === 409) await standNachladen('Someone saved in the meantime. Undo would overwrite it, so nothing was done.'); else fehler(x); }
  });
}
async function neuLaden() {
  const L = await ruf('GET', 'fundus'), alt = S.base, meins = S.d;
  const m = zusammen(alt, nackt(L.entwurf || L.stand), meins);
  uebernehmen(L, m.d);
  return m.gleiche;
}
async function standNachladen(meldung) {
  try { await neuLaden(); geaendert(); zeichne(true); melde(meldung, true); }
  catch (x) { fehler(x); }
}
async function konflikt() {
  const altBasis = S.base;
  let gleiche = [];
  try { gleiche = await neuLaden(); } catch (x) { fehler(x); return false; }
  const fremd = zeilen(altBasis, basis());
  geaendert(); zeichne(true);
  return new Promise(fertig => {
    fenster(`<div class="mb-frage" data-mb-fenster="konflikt"><h2>Zwei Änderungen <em>zur gleichen Zeit.</em></h2>
      <p>Someone saved in another window in the meantime. Your changes are still here and nothing was overwritten.</p>
      ${fremd.length ? `<p class="mono">Saved in the other window</p><ul class="mb-liste">${fremd.slice(0, 6).map(z => `<li>${esc(z)}</li>`).join('')}</ul>` : ''}
      <p>${gleiche.length ? `«${esc(gleiche[0])}» wurde in beiden Fenstern geändert. Beim Speichern gilt Ihre Fassung.` : 'Your changes touch other pieces. If you save, both stay.'}</p>
      <div class="mb-ff__fuss"><span class="mb-ff__frei"></span><button class="kn kn--klein kn--linie" type="button" id="mb-k-weg">Discard my changes<i>${ZU}</i></button><button class="kn kn--klein kn--gold" type="button" id="mb-k-ja">Save my changes<i>${PF}</i></button></div></div>`, 'mb-fk--frage');
    $('#mb-k-weg').onclick = () => { fensterZu(); S.d = kopie(basis()); geaendert(); zeichne(true); fertig(false); };
    let bestaetigt = false;
    S.fensterZu = () => { if (!bestaetigt) fertig(false); };
    $('#mb-k-ja').onclick = async () => { bestaetigt = true; fensterZu(); fertig(await speichernEinmal()); };
  });
}
function vorherNachher() {
  const n = offen(), a = wartet();
  const ungesp = n ? zeilen(S.base, S.d) : [], entw = a ? zeilen(nackt(S.L.stand), nackt(S.L.entwurf)) : [];
  const liste = (titel_, l) => l.length ? `<p class="mono">${esc(titel_)}</p><ul class="mb-liste">${l.map(z => `<li>${vorNach(z)}</li>`).join('')}</ul>` : '';
  fenster(`<div class="mb-frage mb-vn" data-mb-fenster="vorher-nachher"><h2>Vorher <em>/ nachher</em></h2>
    ${!n && !a ? '<p>Nothing is waiting. Everything is published.</p>' : ''}
    ${liste('Not saved yet', ungesp)}${liste('Saved in the draft, not yet published', entw)}
    <div class="mb-ff__fuss"><span class="mb-ff__frei"></span><button class="kn kn--klein kn--gold" type="button" data-zu>${esc(t('fertig'))}<i>${PF}</i></button></div></div>`, 'mb-fk--frage');
}
const vorNach = z => esc(z).replace(/(#[0-9a-f]{6}) wird zu (#[0-9a-f]{6})/g, '<s><i style="background:$1"></i>$1</s> wird zu <mark><i style="background:$2"></i>$2</mark>');
function veroeffentlichen() {
  if (offen()) { melde('Save first.', true); return; }
  const a = wartet(); if (!a) { melde('Nothing changed, nothing published.'); return; }
  const z = zeilen(nackt(S.L.stand), nackt(S.L.entwurf));
  fenster(`<div class="mb-frage mb-raus" data-mb-fenster="veroeffentlichen"><h2>${esc(mz(a, 'Änderung', 'Änderungen'))} <em>veröffentlichen?</em></h2>
    <p>After this, Sticker editor, Print & feed and Brand book work with the new version. The version before stays under «Earlier versions».</p>
    <ul class="mb-liste">${z.slice(0, 12).map(x => `<li>${vorNach(x)}</li>`).join('')}${z.length > 12 ? `<li>und ${z.length - 12} weitere</li>` : ''}</ul>
    <label class="wo-feld"><span>Note (optional)</span><input type="text" id="mb-notiz" maxlength="200" placeholder="Zum Beispiel: Fotos vom Steg" autocomplete="off"></label>
    <ol class="li-schritte" id="mb-schritte" hidden><li data-s="1"><i></i>Check the new version</li><li data-s="2"><i></i>Write the files</li><li data-s="3"><i></i>Check again</li></ol>
    <p class="mb-fehler" id="mb-rfehler" role="alert" hidden></p>
    <div class="mb-ff__fuss"><span class="mb-ff__frei"></span><button class="kn kn--klein kn--linie" type="button" data-zu>${esc(t('abbrechen'))}<i>${ZU}</i></button><button class="kn kn--klein kn--gold" type="button" id="mb-raus-ja">${esc(t('raus'))}<i>${PO}</i></button></div></div>`, 'mb-fk--frage');
  $('#mb-raus-ja').onclick = () => schreibaktion(async () => {
    const kn = $('#mb-raus-ja'), sch = $('#mb-schritte'), vorher = kopie(S.d);
    const erwartet = S.L.kennung, notiz = $('#mb-notiz').value.trim(), anzeige = $('#mb-rfehler');
    kn.disabled = true; sch.hidden = false; anzeige.hidden = true;
    const schritt = n => $$('li', sch).forEach(li => { const s = +li.dataset.s; li.className = s < n ? 'fertig' : s === n ? 'an' : ''; });
    schritt(1);
    try {
      await new Promise(r => setTimeout(r, 250));
      if (!kn.isConnected) return;
      schritt(2);
      const j = await ruf('POST', 'fundus/veroeffentlichen', { erwartet, notiz });
      /* F28 (Prüfung 07.12.2026): der Server hat veröffentlicht und den neuen Stand geschickt; der gilt sofort. Die Kontrolle der Datei danach ist nur ein
         Hinweis: schlägt der Abruf fehl oder liefert er online noch den alten Stand (Zwischenspeicher), steht das in der Quittung, nie «Not published». */
      standWechseln(j, vorher);
      window.Fundus && Fundus.bescheid('stand');
      schritt(3);
      let geprueft = false;
      try { const kontrolle = await fetch(FUNDUS + 'stand.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : null); geprueft = !!(kontrolle && j.stand && kontrolle.kennung === j.stand.kennung); } catch (e) { geprueft = false; }
      schritt(4);
      if (kn.isConnected) fensterZu();
      geaendert(); zeichne(true);
      if (j.nichts) { melde('Nothing changed, nothing published.'); return; }
      quittung('Is published', [`${mz(j.zahl, 'Änderung gilt', 'Änderungen gelten')} jetzt in jedem gestaltenden Werkzeug.`, geprueft ? `Geschriebene Dateien: ${(j.geschrieben || []).join(', ')}` : 'Die Datei liess sich noch nicht prüfen. Online kann das eine Minute dauern.'], [['Earlier versions', () => gehe('verlauf')]]);
    } catch (x) {
      kn.disabled = false; sch.hidden = true;
      if (x.status === 409) { if (kn.isConnected) fensterZu(); await standNachladen('Someone saved in the meantime. Please look again and publish.'); return; }
      if (!kn.isConnected) { fehler(x); return; }
      anzeige.textContent = 'Veröffentlichung fehlgeschlagen. ' + deutsch(textVon(x)); anzeige.hidden = false;
    }
  });
}

/* ---------------------------------------------------------------- Auswahl im Hausstil (R21), Fenster, Meldung, Quittung */
function auswahl(optionen, wert, beiWahl, name) {
  const jetzt = () => optionen.find(o => o.wert === wert) || optionen[0] || { text: '' };
  const k = document.createElement('div'); k.className = 'mb-auswahl'; k.setAttribute('data-auswahl', name);
  const zeile = o => `${o.farbe ? `<i style="background:${esc(o.farbe)}"></i>` : ''}<span${o.schrift ? ` style="font-family:'${esc(String(o.schrift).replace(/['"\\<>]/g, ''))}'"` : ''}>${esc(o.text)}</span>`;
  k.innerHTML = `<button type="button" class="mb-auswahl__k" aria-haspopup="listbox" aria-expanded="false" aria-label="${esc(name)}">${zeile(jetzt())}<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2 3.5 5 6.5 8 3.5"/></svg></button>
    <ul class="mb-auswahl__l" role="listbox" aria-label="${esc(name)}" hidden>${optionen.map((o, i) => `<li role="option" data-i="${i}" aria-selected="${o.wert === wert}" tabindex="-1">${zeile(o)}</li>`).join('')}</ul>`;
  const knopf = $('.mb-auswahl__k', k), liste = $('.mb-auswahl__l', k);
  const zu = () => { liste.hidden = true; knopf.setAttribute('aria-expanded', 'false'); document.removeEventListener('click', aussen, true); };
  const aussen = ev => { if (!k.contains(ev.target)) zu(); };
  const waehle = i => { const o = optionen[i]; zu(); knopf.focus(); if (o && o.wert !== wert) { wert = o.wert; knopf.innerHTML = zeile(o) + knopf.innerHTML.slice(knopf.innerHTML.indexOf('<svg')); beiWahl(o.wert); } };
  knopf.onclick = () => {
    if (!liste.hidden) return zu();
    liste.hidden = false; knopf.setAttribute('aria-expanded', 'true');
    /* Platz nach unten ohne die feste Leiste (in einem Fenster zählt sie nicht, das Fenster liegt über ihr): sonst rutscht das Ende der Liste unter die Leiste (Abnahme 28.11.2026) */
    const r = knopf.getBoundingClientRect(), le = $('#leiste'), fuss = le && !$('#fenster').contains(k) ? Math.max(0, innerHeight - le.getBoundingClientRect().top) : 0;
    k.classList.toggle('mb-auswahl--oben', innerHeight - fuss - r.bottom < 290 && r.top > 290);
    const an = liste.querySelector('[aria-selected="true"]') || liste.firstElementChild; if (an) { an.focus({ preventScroll: true }); an.scrollIntoView({ block: 'nearest' }); }
    setTimeout(() => document.addEventListener('click', aussen, true));
  };
  liste.onclick = ev => { const li = ev.target.closest('[data-i]'); if (li) waehle(+li.dataset.i); };
  liste.onkeydown = ev => {
    const li = document.activeElement.closest && document.activeElement.closest('[data-i]'); const i = li ? +li.dataset.i : 0;
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { ev.preventDefault(); const n = liste.children[Math.max(0, Math.min(optionen.length - 1, i + (ev.key === 'ArrowDown' ? 1 : -1)))]; n.focus(); }
    else if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); waehle(i); }
    else if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); zu(); knopf.focus(); }
  };
  return k;
}
let VORHER_FOKUS = null;
function fenster(html, klasse = '') {
  const f = $('#fenster');
  /* Meldungen von vorher (Quittung «Saved», 9 s) lagen über dem Fuss des nächsten Fensters, bei 1440×790 auf dem Knopf «Cancel»
     (Abnahme 28.11.2026): mit einem neuen Fenster gehen sie weg. Was das Fenster selbst meldet («Photo is uploading …»), kommt danach. */
  $('#meldung').innerHTML = '';
  if (f.hidden) VORHER_FOKUS = document.activeElement;
  f.innerHTML = `<div class="fenster__k ${klasse}" role="dialog" aria-modal="true"><button class="rund fenster__zu" type="button" data-zu aria-label="Schliessen">${ZU}</button>${html}</div>`;
  f.hidden = false; document.body.classList.add('li-zu');
  const titel = $('h2', f);
  if (titel) { titel.id = 'mb-fenstertitel'; $('[role="dialog"]', f).setAttribute('aria-labelledby', titel.id); }
  $$('[data-zu]', f).forEach(b => b.onclick = fensterZu);
  f.onclick = e => { if (e.target === f) fensterZu(); };
  const zu = $('.fenster__zu', f); if (zu) zu.focus({ preventScroll: true });
}
function fensterZu() {
  const nachSchliessen = S.fensterZu; S.fensterZu = null;
  $('#fenster').hidden = true; $('#fenster').innerHTML = ''; document.body.classList.remove('li-zu');
  if (VORHER_FOKUS && VORHER_FOKUS.focus && VORHER_FOKUS.isConnected) VORHER_FOKUS.focus({ preventScroll: true });
  if (nachSchliessen) nachSchliessen();
}
/* Quittung (R11): was, bis drei Stellen und «und n weitere», Knöpfe, höchstens drei übereinander, 9 s, Schliessen */
function quittung(titel_, zeilen_, knoepfe = [], fehl = false) {
  const m = $('#meldung'); while (m.children.length >= 3) m.firstChild.remove();
  const q = document.createElement('div');
  q.className = 'quit mb-quit' + (fehl ? ' fehl' : ''); q.setAttribute('role', fehl ? 'alert' : 'status');
  /* KINILAW: jede Zeile für sich durch die Wortliste, dann zusammensetzen; die zusammengesetzte Zeile fasst die Laufzeit-Übersetzung nicht mehr an */
  const T_ = s => deutsch(String(s));
  const text = zeilen_.slice(0, 3).map(z => esc(T_(z))).join(' · ') + (zeilen_.length > 3 ? ` und ${zeilen_.length - 3} weitere` : '');
  q.innerHTML = `<div data-sprache-nicht><b>${esc(T_(titel_))}</b>${text ? `<span>${text}</span>` : ''}</div><span class="mb-quit__kn"></span><button type="button" class="mb-quit__zu" aria-label="Close">${ZU}</button>`;
  knoepfe.forEach(([l, fn]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'mb-quit__t'; b.textContent = l; b.onclick = () => { q.remove(); fn(); }; $('.mb-quit__kn', q).appendChild(b); });
  $('.mb-quit__zu', q).onclick = () => q.remove();
  m.appendChild(q);
  setTimeout(() => q.remove(), 9000);
  return q;
}
function melde(text, fehl = false) { return quittung(String(text).replace(/^[A-ZÄÖÜ ]+ · /, ''), [], fehl ? [['What to do?', () => window.open(ANLEITUNG + '#hilfe', '_blank', 'noopener')]] : [], fehl); }
function fehler(x) {
  const text = (x && x.fehler) || String(x);
  try { const l = JSON.parse(LSX.getItem('cg-mb-meldungen') || '[]'); l.push({ zeit: new Date().toISOString(), text: text.slice(0, 300) }); LSX.setItem('cg-mb-meldungen', JSON.stringify(l.slice(-30))); } catch (e) { /* unlesbar */ }
  const q = quittung(textVon(text), [], [['What to do?', () => window.open(ANLEITUNG + '#lex-' + ((x && x.stichwort) || 'server'), '_blank', 'noopener')]], true);
  q.setAttribute('data-stichwort', (x && x.stichwort) || '');
}

/* ---------------------------------------------------------------- Tasten, Verlassen */
/* F56 (Prüfung 07.12.2026): Tasten 1–8 und [ gelten nicht, solange der Fokus in einem Feld, einer eigenen Auswahlliste (li mit role=option) oder einer
   offenen Liste steht, oder eine Karte bzw. ein Fenster offen ist */
function tasteFrei() {
  const f = document.activeElement;
  if (f && (/^(INPUT|TEXTAREA|SELECT)$/.test(f.tagName) || f.isContentEditable || (f.closest && f.closest('[role="listbox"], [role="option"], [role="menu"], [role="combobox"], .mb-auswahl')))) return false;
  if (document.querySelector('.mb-auswahl__l:not([hidden])')) return false;
  return !document.querySelector('.rdg-karte, [role="dialog"][aria-modal="true"]:not([hidden])');
}
addEventListener('keydown', e => {
  const f = $('#fenster');
  if (e.key === 'Escape' && !e.defaultPrevented) {
    if (!f.hidden) fensterZu();
    else if ($('.sw-lade')) {
      const ausloeser = $('.sw-an [data-schild-auf], .sw-an[data-schild-auf]');
      if (ausloeser) { schildAuf(ausloeser.closest('[data-schild]').dataset.schild); ausloeser.focus({ preventScroll: true }); }
    } else if ($('.sw-flade')) {
      const ausloeser = $('.sw-k.sw-an');
      if (ausloeser) { farbAuf(ausloeser); ausloeser.focus({ preventScroll: true }); }
    }
  }
  if (e.key === 'Tab' && !f.hidden && !e.defaultPrevented) {
    const felder = $$('button, a[href], input, select, textarea, [tabindex="0"]', f).filter(k => !k.disabled && k.getClientRects().length);
    const rand = e.shiftKey ? felder[0] : felder.at(-1);
    if (document.activeElement === rand || !f.contains(document.activeElement)) {
      e.preventDefault();
      (e.shiftKey ? felder.at(-1) : felder[0])?.focus();
    }
  }
  if ((e.metaKey || e.ctrlKey) && (e.key === 's' || e.key === 'S')) { e.preventDefault(); if ($('#fenster').hidden) speichern(); }
});
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented || !/^[1-8]$/.test(e.key) || !$('#fenster').hidden) return;
  if (!tasteFrei()) return;
  const w = WZ().find(x => x[0] === e.key); if (!w) return;
  e.preventDefault();
  if (e.key === '5') gehe('start'); else if (w[1]) { entwurfMerken(); weg(mitLeiste(w[1])); }
});
addEventListener('keydown', e => {
  if (e.key !== '[' || e.metaKey || e.ctrlKey || e.defaultPrevented || innerWidth < 1200 || !$('#fenster').hidden) return;
  if (!tasteFrei()) return;
  e.preventDefault(); leisteUm();
});
/* Verlassen (Robert 06.12.2026: «Warum werde ich … immer noch gefragt, ob ich die Seite wirklich verlassen will?»): kein Werkzeug fragt mehr, weder der
   Browser noch eine eigene Tafel. Ungespeicherte Änderungen legt entwurfMerken() von selbst ab, beim nächsten Öffnen sind sie wieder da. */
let GEHT = false;
/* Weggehen (Robert 05.12.2026, gemeinsames Muster aller Werkzeuge): der Inhalt rechts blendet in 220 ms aus (8 px nach unten), danach der Wechsel */
const EIGEN = 'markenbuch-editor';
function mitVon(ziel) {
  try { const u = new URL(ziel, location.href); if ((u.origin !== location.origin || u.pathname !== location.pathname) && /\/_werkzeuge\//.test(u.pathname)) { u.searchParams.set('von', EIGEN); return u.href; } } catch (e) { /* unverändert */ }
  return ziel;
}
/* beim Ankommen: ?von=<Werkzeug> lesen, merken (online auch sessionStorage «catgun-von») und aus der Adresse nehmen */
const VON = (() => {
  let v = '';
  try { const u = new URL(location.href); v = u.searchParams.get('von') || ''; if (v) { u.searchParams.delete('von'); history.replaceState(history.state, '', u.pathname + u.search + u.hash); try { (window.TS_SICHER ? TS_SICHER.sitzung() : sessionStorage).setItem('catgun-von', v); } catch (e) { /* privat */ } } } catch (e) { /* ohne */ }
  if (!v && (performance.getEntriesByType('navigation')[0] || {}).type === 'reload') { try { v = (window.TS_SICHER ? TS_SICHER.sitzung() : sessionStorage).getItem('catgun-von') || ''; } catch (e) { /* privat */ } }
  return /^[a-z-]{2,30}$/.test(v) ? v : '';
})();
/* ohne eigenes Ausblenden (Robert 05.12.2026: kein dunkler Moment): über das Tor geht der Wechsel als Seitenübergang, sonst als normaler Seitenwechsel */
const weg = ziel => { ziel = mitVon(ziel); GEHT = true; location.href = ziel; };
/* Ankommen: der Inhalt rechts blendet in 280 ms ein, sobald die Bilder des ersten Bilds da sind (bereit()); Hintergrund und Leiste stehen schon */
function ankommen() {
  const h = document.documentElement; h.classList.add('mb-da'); h.classList.remove('mb-kommt', 'auftakt');
  fussFrei();
}
/* Im Seitenübergang ist der Inhalt ein eigenes Stück über der unteren Leiste «Everything is published»: Überschriften lagen dort eine Sekunde lang auf
   ihrer Schrift. Solange der Übergang läuft, sind die Teile unsichtbar, die erst an der Leiste oder darunter beginnen; danach liegen sie wie immer unter dem Glas. */
function fussFrei() {
  const h = document.documentElement, f = $('.wo-leiste');
  if (!h.classList.contains('sch-vt') || !f) return;
  const oben = f.getBoundingClientRect().top; if (oben >= innerHeight || oben < 200) return;
  const weg = $$('#ansicht > *').filter(x => x.getBoundingClientRect().top >= oben - 4);
  weg.forEach(x => x.style.setProperty('visibility', 'hidden'));
  const frei = () => { weg.forEach(x => x.style.removeProperty('visibility')); b.disconnect(); clearTimeout(u); };
  const b = new MutationObserver(() => { if (!h.classList.contains('sch-vt')) frei(); }); b.observe(h, { attributes: true, attributeFilter: ['class'] });
  const u = setTimeout(frei, 4000);
}
/* gemeinsam-R2-N03 (08.12.2026): kein eigenes Vorladen beim Vorbeifahren mehr; die gemeinsame Schicht (_schicht/wechsel.js) lädt nur bei Absicht (150 ms Verweilen, Fokus, Drücken) */
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('a[href]');
  if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
  let u; try { u = new URL(a.getAttribute('href'), location.href); } catch (x) { return; }
  if (!/^https?:$/.test(u.protocol) || (u.origin === location.origin && u.pathname === location.pathname)) return;
  e.preventDefault(); e.stopPropagation();
  entwurfMerken(); weg(u.href);
}, true);
/* zurück zum Editor heisst wieder am Anfang: holt der Browser die Seite beim Zurückgehen aus seinem Zwischenspeicher, wird sie frisch geladen */
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });

/* Schmale Leiste über dem Foto (Robert 05.12.2026, berichtigt): Deckend ist die Leiste genau dort, wo das Foto hinter ihr liegt, entlang der Rundung
   des Fotos, kein senkrechter Schnitt. Die deckende Fläche ist eine eigene Ebene IM Foto (.dk-wkb::after in dunkel.css), gross und rund wie die Leiste
   und genau unter ihr; die Maske des Fotos (Bogen) beschneidet sie mit, so folgt sie dem Bogen von selbst. Hier wird nur die Lage der Leiste im Foto
   gesetzt, neu bei jeder Grösse, jedem Bereichswechsel, beim Ein- und Ausklappen und nach dem Einflug. */
const FK_VARS = ['--dk-lx', '--dk-ly', '--dk-lw', '--dk-lh', '--dk-lr'];
function fotoKante() {
  /* Robert 05.12.2026: das Foto endet 20 px über der Reiterleiste und behält eine runde Kante bis unten (look/haptik.css .mb-foto-ab). Hier nur die Lage der
     Leiste im Kopf (offset… ohne Bewegung des Einflugs); am Handy steht das Foto über dem Text und bleibt, wie es ist. */
  $$('.dk-wkopf').forEach(kopf => {
    const l = kopf.querySelector('.dk-tabs'), f = kopf.querySelector('.dk-wkb'); if (!f) return;
    /* nur schreiben, was sich ändert: beim Ankommen läuft das nach jedem Auftritt, und jede Änderung an Stil oder Klasse liess den Seitenübergang
       den ganzen Inhalt neu zeichnen (30 statt 60 Bilder je Sekunde, Messung Oberchat 06.12.2026) */
    FK_VARS.forEach(v => { if (v !== '--dk-ly' && f.style.getPropertyValue(v)) f.style.removeProperty(v); });
    if (!l || innerWidth <= 900) { if (f.classList.contains('mb-foto-ab')) f.classList.remove('mb-foto-ab'); if (f.style.getPropertyValue('--dk-ly')) f.style.removeProperty('--dk-ly'); return; }
    let y = 0; for (let k = l; k && k !== kopf; k = k.offsetParent) y += k.offsetTop;
    const w = y + 'px'; if (f.style.getPropertyValue('--dk-ly') !== w) f.style.setProperty('--dk-ly', w);
    if (!f.classList.contains('mb-foto-ab')) f.classList.add('mb-foto-ab');
  });
  zurueckLage();
}
/* Untere Leiste über einem Foto deckend (Prüfpunkt 45, Robert 05.12.2026: «Ab dem Moment und erst ab dem Moment, wo diese Leiste in das Bild
   reinragt … nicht mehr transparent»): die Leiste läuft über den Inhalt; liegt ein Foto darunter, wird sie deckend, sonst bleibt sie Glas. */
function leisteDeckend() {
  const l = $('.wo-leiste'); if (!l) return;
  const a = l.getBoundingClientRect(); if (!a.width) return;
  if (!LD_KAND) LD_KAND = $$('#ansicht img, #ansicht [style*="background-image"]');   /* Liste nur nach einer Änderung im Inhalt neu (F30) */
  const foto = LD_KAND.some(f => {
    const b = f.getBoundingClientRect();
    return Math.min(a.right, b.right) - Math.max(a.left, b.left) > 24 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 6 && getComputedStyle(f).visibility !== 'hidden';
  });
  l.classList.toggle('wo-leiste--deckend', foto);
}
/* F30 (Prüfung 07.12.2026): beim Scrollen ändert sich die Lage im Kopf nicht (offset… ohne Scroll), also nur die Leiste prüfen, höchstens einmal je Bild,
   mit der gemerkten Liste der Fotos (Layout ist nach dem Scrollen sauber, getBoundingClientRect rechnet dann nichts neu). Nach Auftritten (animationend)
   wird die Lage gesammelt einmal nachgezogen, wenn 120 ms nichts mehr endet, statt nach jedem einzelnen Auftritt. */
let FK_BALD = 0, LD_BALD = 0, FK_UHR = 0, LD_KAND = null;
const fotoKanteBald = () => { cancelAnimationFrame(FK_BALD); FK_BALD = requestAnimationFrame(() => { fotoKante(); leisteDeckend(); }); };
const leisteBald = () => { if (LD_BALD) return; LD_BALD = requestAnimationFrame(() => { LD_BALD = 0; leisteDeckend(); }); };
const fotoKanteSpaeter = () => { clearTimeout(FK_UHR); FK_UHR = setTimeout(fotoKanteBald, 120); };
addEventListener('scroll', leisteBald, { passive: true });
addEventListener('resize', fotoKanteBald);
if ('ResizeObserver' in window) new ResizeObserver(fotoKanteBald).observe($('#haupt'));
new MutationObserver(() => { LD_KAND = null; fotoKanteBald(); }).observe($('#ansicht'), { childList: true, subtree: true });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(fotoKanteBald);
addEventListener('animationend', fotoKanteSpaeter, true);

/* Leisten beim Scrollen (Robert 05.12.2026: «… wenn ich scrolle, dass die obere und untere Leiste verschwinden und wenn ich zurückscrolle, kommen sie wieder»):
   runter gleiten sie aus dem Bild, hoch kommen sie zurück, ganz oben und ganz unten sind sie immer da; unter 8 px passiert nichts. */
let L_Y = scrollY, L_SUMME = 0;
/* F47 (Prüfung 07.12.2026): die Klasse sitzt an den drei Leisten selbst statt am <html> (sonst rechnete der Browser bei jedem Richtungswechsel die Stile des ganzen
   Dokuments neu, mit allen :has()-Regeln); gelesen wird höchstens einmal je Bild */
let LEISTEN_WEG = false;
function leistenZeigen(an) {
  if (LEISTEN_WEG === !an) return; LEISTEN_WEG = !an;
  [$('#leiste'), $('#kopf'), HOCHLEISTE].forEach(x => { if (x) x.classList.toggle('mb-gleitet-weg', !an); });
}
let L_BILD = 0;
addEventListener('scroll', () => {
  if (L_BILD) return;
  L_BILD = requestAnimationFrame(() => {
    L_BILD = 0;
    const y = scrollY, dy = y - L_Y; L_Y = y;
    if (y < 40 || innerHeight + y >= document.documentElement.scrollHeight - 4) { L_SUMME = 0; leistenZeigen(true); return; }
    L_SUMME = Math.sign(dy) === Math.sign(L_SUMME) ? L_SUMME + dy : dy;
    if (Math.abs(L_SUMME) >= 8) leistenZeigen(L_SUMME < 0);
  });
}, { passive: true });
/* Zurück-Knopf unten links («… wo ich dann schnell dahin zurückgehen kann, wo ich herkomme. Der begleitet mich immer»): erst der vorherige Bereich im
   Editor, sonst das Werkzeug, aus dem man kam, sonst die Overview; in der Overview ohne Vorgänger steht er nicht da. */
function vorherWerkzeug() {
  if (VON && VON !== EIGEN) {
    if (VON === 'maison') return { name: 'Control panel', href: mitLeiste(MAISON) };
    const w = WZ().find(([k, href]) => href && href.includes('/tide-werkbank/werkzeuge/_werkzeuge/' + VON + '/'));
    if (w) return { name: w[3], href: mitLeiste(w[1]) };
  }
  try {
    /* jedes Werkzeug hat seinen eigenen Port; der Browser nennt beim Wechsel nur die Adresse ohne Pfad, darum zählt der Ursprung */
    const r = new URL(document.referrer); if (r.origin === location.origin) return null;
    const ur = h => { try { return new URL(h, location.href); } catch (e) { return null; } };
    const w = WZ().find(([k, href]) => { const u = href && ur(href); return k !== '5' && u && u.origin === r.origin; });
    if (w) return { name: w[3], href: mitLeiste(w[1]) };
    const m = ur(MAISON); return m && m.origin === r.origin ? { name: 'Control panel', href: mitLeiste(MAISON) } : null;
  } catch (e) { return null; }
}
/* «← Back to <Werkzeug>» rechts in der Kennzeile über dem Titel (Robert 06.12.2026, 23:43: darf nie Inhalt zudecken): steht nur, wenn man aus einem
   anderen Werkzeug kam, gleiche Schrift wie die Kennzeile, nichts schwebt */
function zurueckZiel() {
  const w = vorherWerkzeug(); if (!w) return null;
  return { text: 'Back to ' + w.name, los: () => { entwurfMerken(); weg(w.href); } };
}
function zurueckKnopf(kenn) {
  const z = zurueckZiel(); if (!z) return kenn;
  return `<span class="mb-kenn">${kenn}</span><button type="button" class="mb-zurueck" data-mb-zurueck aria-label="${esc(z.text)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg><span>${esc(z.text)}</span></button>`;
}
function zurueckLage() {
  const z = zurueckZiel(); if (!z) return;
  $$('[data-mb-zurueck]').forEach(k => { k.onclick = z.los; zurueckRaum(k); });
}
/* Am Rechner endet die Kennzeile vor dem Bogen des Fotos (Masken in look/vorlage-dk.css und look/haptik.css .mb-foto-ab), damit der Knopf nie auf dem
   Foto steht; Lage aus offset… ohne die Bewegung des Auftritts. Am Handy steht das Foto über dem Text. */
function zurueckRaum(k) {
  const m = k.parentElement, kopf = k.closest('.dk-wkopf'), f = kopf && kopf.querySelector('.dk-wkb');
  /* die Lage der Kennzeile hängt nicht an ihrer eigenen Breite: erst rechnen, dann nur schreiben, wenn der Wert sich ändert (siehe fotoKante) */
  if (!f || innerWidth <= 900 || !f.offsetWidth) { if (m.style.maxWidth) m.style.maxWidth = ''; return; }
  let x = 0, y = 0; for (let e = m; e && e !== kopf; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
  const W = f.offsetWidth, H = f.offsetHeight, ab = f.classList.contains('mb-foto-ab');
  const rx = ab ? 0.933 * W : 0.754 * W, ry = ab ? 0.993 * H : 0.696 * H, dy = ab ? y - f.offsetTop : y - f.offsetTop - H / 2;
  const q = 1 - (dy / ry) ** 2, rand = f.offsetLeft + W - (q > 0 ? rx * Math.sqrt(q) : 0);
  const mw = Math.max(0, Math.floor(rand - x - 20)) + 'px'; if (m.style.maxWidth !== mw) m.style.maxWidth = mw;
}
addEventListener('resize', () => zurueckLage());

/* «To the top» (ZURUECK.md «Knöpfe liegen nie übereinander», Regel 3, Oberchat 06.12.2026; Vorlage Edit website › hochKnopf): nie als Pille über dem Inhalt.
   Ab 901 px letzte Zeile der Seitenleiste unter ihrem inneren Rahmen (ab 1200 px scrollen nur die Einträge, er bleibt unten stehen), darunter in der Kopfleiste neben «Sections».
   Erscheint wie bisher erst nach dem Scrollen, ein Klick bringt die Seite weich nach oben. Leiste und Kopf werden neu gezeichnet: fehlt ein Knopf, kommt er wieder. */
function hochStellen() {
  const rahmen = $('#rand.dx-rail');   /* unter dem inneren Rahmen, ausserhalb der scrollenden Fläche */
  if (rahmen && rahmen.querySelector(':scope > .dx-s6rahmen') && !rahmen.querySelector(':scope > .dx-hoch')) {
    const k = document.createElement('button'); k.type = 'button'; k.className = 'dx-hoch'; k.dataset.tip = deutsch('To the top'); k.setAttribute('data-wo-bw-nie', '');
    k.innerHTML = '<svg class="dx-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg><span><b>To the top</b></span>';
    k.onclick = hochLos; rahmen.append(k);
  }
  const kopf = $('#kopf');
  if (kopf && kopf.children.length && !kopf.querySelector('.kopf-hoch')) {
    const k = document.createElement('button'); k.type = 'button'; k.className = 'wo-kopf__ber kopf-hoch'; k.title = 'To the top';
    k.innerHTML = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="m2.5 9 4.5-4.5L11.5 9"/></svg><span>To the top</span>';
    k.onclick = hochLos; kopf.insertBefore(k, kopf.querySelector('[data-wo-rand-knopf]'));
  }
  hochSicht(true);
}
/* F47: beim Scrollen nur, wenn die Grenze von 400 px überschritten wird, und höchstens einmal je Bild (vorher sieben Abfragen bei jedem Scroll-Ereignis) */
let HOCH_WEG = null, HOCH_BILD = 0;
function hochSicht(immer) {
  const weg = scrollY < 400; if (!immer && weg === HOCH_WEG) return; HOCH_WEG = weg;
  $$('#rand .dx-hoch, #kopf .kopf-hoch').forEach(k => { if (k.hidden !== weg) k.hidden = weg; });
  hochLeiste(weg);
}
/* «To the top» oben rechts (Oberchat 06.12.2026, Robert: «… einen Button haben, dass ich ganz oben rechts sagen kann, To-the-Top, und dann bin ich wieder ganz oben.
   Bei allen Sachen, überall in allen Tools»): am Rechner hat die Seite keine Kopfleiste, die stehen bleibt. Der Knopf bekommt darum ab 400 px eine eigene Leiste oben
   über dem Raum, gleich breit und gleich gebaut wie die Leiste unten (links Werkzeug und Bereich, rechts der Knopf); sie deckt keinen Knopf zu, Inhalt läuft unter ihr
   durch wie unter der Leiste unten. Am Handy steht er weiter rechts in der Kopfleiste, nur mit Pfeil. Der Eintrag unten links in der Seitenleiste bleibt. */
let HOCHLEISTE = null;
function hochLeiste(weg) {
  if (!HOCHLEISTE) {
    HOCHLEISTE = document.createElement('div'); HOCHLEISTE.className = 'mb-hochleiste'; HOCHLEISTE.setAttribute('data-wo-bw-nie', ''); HOCHLEISTE.inert = true;
    HOCHLEISTE.innerHTML = '<p class="mb-hochleiste__t"><b></b><small></small></p><button type="button" class="mb-hochleiste__k"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg><span>To the top</span></button>';
    HOCHLEISTE.querySelector('button').onclick = hochLos; HOCHLEISTE.classList.toggle('mb-gleitet-weg', LEISTEN_WEG); document.body.append(HOCHLEISTE);
  }
  const da = !weg && innerWidth > 900;
  if (da) { const b = HOCHLEISTE.querySelector('b'), sm = HOCHLEISTE.querySelector('small'), name = T[S.ansicht] || ''; if (b.textContent !== 'Brand editor') b.textContent = 'Brand editor';   /* wie in der Seitenleiste */ if (sm.textContent !== name) sm.textContent = name; }
  if (HOCHLEISTE.classList.contains('da') !== da) { HOCHLEISTE.classList.toggle('da', da); HOCHLEISTE.inert = !da; }
}
function hochLos() { scrollTo({ top: 0, behavior: RUHIG() ? 'auto' : 'smooth' }); }
addEventListener('scroll', () => { if (!HOCH_BILD) HOCH_BILD = requestAnimationFrame(() => { HOCH_BILD = 0; hochSicht(false); }); }, { passive: true }); addEventListener('resize', hochStellen);

/* Goldknopf in jeder Mulde (Robert 05.12.2026: «… so richtig flüssig, so wie Liquid … von links nach rechts … aufwendig animiert … überall, wo ich diese
   Mulde habe»; Vorlage Print & feed): der Knopf zieht sich wie ein Tropfen zum neuen Reiter, vorne voraus, hinten nach, dabei etwas flacher, und federt am Ziel
   ein (Web Animations, 760 ms). Die Leisten werden je Bereich neu gezeichnet, darum merkt sich jede Mulde die alte Stelle unter ihrem Namen. */
const MULDEN = [['tabs', '#ansicht .dk-tabs', 'button.dk-an'], ['modus', '#ansicht .wo-seg', 'button[aria-pressed="true"]'], ['filter', '#ansicht .li-wahl--kn .wahl2', 'button[aria-pressed="true"]']];
/* Goldknopf: fliesst als Goldmasse von Knopf zu Knopf (goldtropfen.js aus Visitors, Robert 05.12.2026). Die Leisten werden bei jedem Wechsel neu
   gezeichnet, darum je Leiste ein fester Name: die neue Leiste übernimmt Lage und Flug der alten. */
/* Schrift des neuen Knopfs wird erst dunkel, wenn das Gold ankommt (goldtropfen/EINBAU.md «Empfohlen», wie Visitors mk-spaet) */
const MK_WAR = {}, MK_SP = {};
function mulden() {
  if (!window.goldTropfen) return;
  const reihen = MULDEN.map(([name, sel, an]) => [name, $(sel), an]);
  // Formen-Filter je Familie bei Lines (Robert 05.12.2026: jede Knopfreihe mit dem Goldknopf), jede Reihe ihr eigener Name
  $$('#ansicht .sw-formen').forEach((c, i) => reihen.push(['form-' + (i + 1), c, ':scope > .sw-an']));
  reihen.forEach(([name, c, an]) => {
    if (!c) return;
    c.classList.add('mb-mulde');
    let k = c.querySelector(':scope > .nl-knopf');
    if (!k) { k = c.querySelector(':scope > .mb-knopf') || document.createElement('span'); k.className = 'mb-knopf nl-knopf'; k.setAttribute('aria-hidden', 'true'); k.setAttribute('data-wo-bw-nie', ''); if (!k.parentNode) c.insertBefore(k, c.firstChild); }
    const b = c.querySelector(an), id = b ? (b.dataset.fs || b.dataset.formWahl || b.textContent.trim()) : '';
    if (b && name in MK_WAR && MK_WAR[name] !== id && !RUHIG()) { b.classList.add('mk-spaet'); setTimeout(() => b.classList.remove('mk-spaet'), 700); MK_SP[name] = performance.now(); }
    /* wird die Leiste während des Flusses neu gezeichnet, wartet die Schrift des neuen Knopfs weiter auf das Gold (sonst dunkel auf der dunklen Mulde) */
    else if (b && MK_SP[name] && !b.classList.contains('mk-spaet')) { const dt = performance.now() - MK_SP[name]; if (dt < 640) { b.style.animationDelay = (300 - dt) + 'ms'; b.classList.add('mk-spaet'); setTimeout(() => { b.classList.remove('mk-spaet'); b.style.animationDelay = ''; }, 700 - dt); } }
    MK_WAR[name] = id;
    goldTropfen(c, an, 'mb-' + name);
  });
}
addEventListener('resize', () => mulden(true));
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => mulden(true));

/* ---------------------------------------------------------------- Start */
function startfehler(grund) {
  window.MB_BEREIT = true; clearTimeout(window.MB_LADE);
  try { if (window.TS_SICHER) TS_SICHER.melden('Brand book editor does not start: ' + grund); } catch (e) { /* */ }
  try { ankommen(); } catch (e) { document.documentElement.classList.remove('mb-kommt'); }   /* die Tafel muss zu sehen sein */
  $('#ansicht').innerHTML = `<div class="platte li-tuer" role="alert"><h1>Ihr Markenbuch konnte nicht starten.</h1>
    <p class="li-tuer__g">Die Markensammlung konnte nicht geladen werden.</p><p>Wenn erneutes Laden nicht hilft, öffnen Sie die Anleitung.</p>
    <div class="titel__kn"><button class="kn" type="button" data-neu>Neu laden<i>${PF}</i></button><a class="kn kn--linie" href="${ANLEITUNG}" target="_blank" rel="noopener">Anleitung<i>${PF}</i></a></div></div>`;
  const b = $('#ansicht [data-neu]'); if (b) b.onclick = () => location.reload();
}
/* rundgang.js und andere Beigaben tragen die Fassung von markenbuch.js; ändert sich eine Beigabe, ändert sich diese Zeile mit (zuletzt Firefox-Durchgang 10.12.2026, Rundgang Schritt 4) */
function beigabe(src, daten) {
  const s = document.createElement('script'); s.src = src + '?v=' + ((($('script[src*="markenbuch.js"]') || {}).src || '').split('v=')[1] || 1); s.defer = true;
  Object.entries(daten || {}).forEach(([k, v]) => s.setAttribute('data-' + k, v));
  document.body.appendChild(s);
}
/* Rückfall ohne Server (F24, Prüfung 07.12.2026; R25, SICHER.md): online als reine Dateien gibt es api/fundus nicht. Dann gilt der veröffentlichte Stand
   (../fundus/stand.json), sonst der Fundus (../fundus/fundus.json), sonst die festen Beispiele aus fest.js (window.MB_FEST, liegt immer dabei). Beide Abrufe
   laufen zugleich und warten höchstens 2,5 s. Ungespeicherte Änderungen kommen wie immer aus dem Browser-Speicher (entwurfLesen). Save und Publish
   brauchen den Server und melden sonst «The server does not answer». */
async function ohneServer() {
  const lies = u => fetch(u, { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null);
  const frist = p => window.TS_SICHER && TS_SICHER.mitFrist ? TS_SICHER.mitFrist(p, 2500, null) : Promise.race([p, new Promise(r => setTimeout(() => r(null), 2500))]);
  const [st, fu] = await Promise.all([frist(lies(FUNDUS + 'stand.json')), frist(lies(FUNDUS + 'fundus.json'))]);
  const f = [st, fu, window.MB_FEST].find(entwurfGut);
  if (!f) return null;
  return { ursprung: f, stand: f, entwurf: null, wartet: false, kennung: f.kennung || 'fest', zuletzt: null, verlauf: [], ohneServer: true };
}
/* Auftakt (R02): ruhig warten, bis Schriften und das Foto der ersten Bühne da sind, höchstens 2,5 s */
function bereit(ansicht) {
  let h = ''; try { h = heroVis(ansicht); } catch (e) { /* ohne Hero-Bilder weiter */ }
  const urls = [...new Set([...(h.match(/\ssrc="[^"]+"/g) || []).map(m => m.slice(6, -1)), ...(h.match(/url\('[^']+'\)/g) || []).map(m => m.slice(5, -2))])].map(u => u.replace(/&amp;/g, '&')).slice(0, 30);
  const bilder = urls.map(u => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = u; if (i.decode) i.decode().then(r, r); }));
  for (const m of h.matchAll(/ data-svg="([^"]+)"/g)) {
    const element = nach(S.d.elemente, m[1]);
    if (element) bilder.push(svgVon(element));
  }
  return Promise.race([Promise.all([document.fonts ? document.fonts.ready : 0, ...bilder]), new Promise(r => setTimeout(r, 2500))]);
}
(async function () {
  /* Werkzeugwechsel: die Seitenleiste steht sofort, noch bevor die Daten da sind (Robert 05.12.2026: «… so richtig smooth, elegante Übergänge») */
  try { rand(); } catch (e) { /* kommt mit den Daten */ }
  try {
    let L = null;
    try {
      /* schon in start.js geholt; fehlt start.js, fragt der Editor selbst */
      const frist = window.TS_SICHER && TS_SICHER.mitFrist;
      const abruf = window.MB_FRUEH || (frist ? frist(ruf('GET', 'fundus'), 2500, null) : null);
      const fr = await abruf; window.MB_FRUEH = null;
      if (fr && entwurfGut(fr.stand) && (!fr.entwurf || entwurfGut(fr.entwurf)) && Array.isArray(fr.verlauf)) L = fr;
    } catch (e) { L = null; }
    if (!L) L = await ohneServer();   /* F24: ohne Server der veröffentlichte Stand, sonst die festen Beispiele (fest.js); nie die Tür */
    if (!L) return startfehler('The brand collection could not be loaded.');
    uebernehmen(L);
    const h = location.hash.slice(1);
    /* Jeder Besuch beginnt am Anfang (Robert 05.12.2026): die letzte Ansicht wird nicht mehr gemerkt. Ein Bereich in der Adresse (#farben) gilt nur,
       wenn ein Link ihn ausdrücklich nennt; beim Zurückgehen im Browser steht der Editor wieder auf «Overview». */
    try {
      const zurueck = (performance.getEntriesByType('navigation')[0] || {}).type === 'back_forward';
      S.ansicht = ANSICHTEN.includes(h) && !zurueck ? h : 'start';
      if (zurueck && h) history.replaceState(null, '', location.pathname + location.search);
    } catch (e) { S.ansicht = 'start'; }
    await bereit(S.ansicht);
    clearTimeout(window.MB_LADE);
    kopf(); rand(); leiste(); zeichne();
    document.body.classList.add('li-bereit'); window.MB_BEREIT = true;
    ankommen();
    entwurfMelden();
  } catch (e) {
    /* F51: lag es am Entwurf aus dem Browser, geht er weg und die Seite lädt einmal neu (die Marke in sessionStorage verhindert eine Schleife) */
    let schonEinmal = false; try { schonEinmal = sessionStorage.getItem(ENTWURF_WEG) === '1'; } catch (x) { schonEinmal = true; }
    if (S.ausEntwurf && !schonEinmal) { entwurfLoeschen(); try { sessionStorage.setItem(ENTWURF_WEG, '1'); } catch (x) { /* privat */ } location.reload(); return; }
    return startfehler(String(e && e.message || e).slice(0, 200));
  }
  addEventListener('hashchange', () => { const a = location.hash.slice(1); if (ANSICHTEN.includes(a) && a !== S.ansicht) gehe(a, true); });
  beigabe('zur-werkbank.js', { zw: '', neben: '#rand', ueber: '#leiste' });
  beigabe('rundgang.js', { werkzeug: 'markenbuch' });
  // Schublade bis 900 px wie Menus: Abdunklung daneben, ein Klick darauf schliesst die Leiste
  const schleier = document.createElement('div'); schleier.className = 'mb-schleier'; schleier.setAttribute('aria-hidden', 'true');
  schleier.addEventListener('click', () => { document.documentElement.classList.remove('wo-rand-auf'); $$('[data-wo-rand-knopf]').forEach(k => k.setAttribute('aria-expanded', 'false')); });
  document.body.appendChild(schleier);
})();
