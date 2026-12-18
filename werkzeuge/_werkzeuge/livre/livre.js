/* Brand book (Le Livre) · TIDE (bei TIDE «Logo & Farben», 13.12.2026; vorher KINILAW). Kopie von livre.js der Vorlage (Culinarium Hannover _werkzeuge/livre/livre.js), umgebaut nur in Kleid, Inhalt,
   Sprache (Englisch) und Umfang (AUFTRAG.md): Fotos mit Suche und fertigen Grössen, Logo & files (Wortmarke, Zeichen, Tapete, Farben, Schriften),
   Colour check (Farben eines Entwurfs messen, ohne KI, im Browser), Style guide (stil/, das neue Markenbuch).
   Alles liest aus dem Markenfundus (_werkzeuge/fundus/fundus.js, nur lesen; veröffentlichter Stand). Ändern führt in den Brand book editor.
   Keine KI (CLAUDE.md): die Urteile der Markenprüfung der Vorlage entfallen, die Farbmessung bleibt.
   Namen der Werkzeuge nur aus WO_HAUS.namen (oberflaeche/kleid/catgun.js, eine Stelle).
   Gespeichert wird nichts, ausser «Save result» legt auf Wunsch eine Datei auf diesem Rechner ab. Fehlermelder, Ladezeichen und Startfehler laufen vorher in start.js. */
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* Prüfung 07.12.2026, livre-F59: Bildwege in url('…') ohne Zeichen, die aus der Angabe ausbrechen; Schriftnamen nur ohne Anführungs- und Trennzeichen */
const cssUrl = u => String(u == null ? '' : u).replace(/['"()\\\s]/g, c => '%' + c.charCodeAt(0).toString(16).padStart(2, '0'));
const cssName = n => String(n == null ? '' : n).replace(/['"\\;:{}<>()]/g, '').trim();
const PF = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12 12 4M5.5 4H12v6.5"/></svg>';
const PU = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2v9M3.8 7 8 11.2 12.2 7M3 14h10"/></svg>';
const PO = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 12V3M3.8 7 8 2.8 12.2 7M3 14h10"/></svg>';
const ZU = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 9.67 2.67 6.33 6 3M2.67 6.33h7.33a3.33 3.33 0 0 1 0 6.67h-2"/></svg>';   // Vorlage: kein «×», auch nicht zum Schliessen; der Zurück-Pfeil
const LUPE = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3.5 3.5"/></svg>';
const KOPIE = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="5" y="5" width="8.5" height="8.5" rx="1.6"/><path d="M3 10.5V3.8A1.3 1.3 0 0 1 4.3 2.5H10.5"/></svg>';
const STIFT = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10.6 2.6 13.4 5.4 5.6 13.2H2.8v-2.8z"/><path d="M9.2 4l2.8 2.8"/></svg>';
/* livre-F64, livre-F65 (09.12.2026): Angaben des Hauses aus Dateien statt aus dem Code: Name und Ort aus dem Kleid (WO_HAUS), Bildzuordnung, Dateinamen,
   Guides und Suchvorschläge aus haus-livre.js (LI_HAUS), Öffnungszeit und Telefon aus der Website (hausAusWebsite), Werkzeugnamen aus WO_HAUS.leistennamen. */
const LI = window.LI_HAUS || {}, LI_F = LI.fotos || {};
const HAUS_NAME = (window.WO_HAUS && WO_HAUS.name) || '';
const HAUS_ORT = (window.WO_HAUS && WO_HAUS.ort) || '';
const S_ = LI.datei || 'brand';
/* livre-F61 (09.12.2026): Wurzel der Adresse = das Stück vor /tide-werkbank/werkzeuge/_werkzeuge/. Wege ab der Wurzel (Fotos des Fundus, Tapeten, Zeichen, Wege zu den
   anderen Werkzeugen) hängen daran, damit das Brand book auch unter einer Unteradresse startet (GitHub Pages /the-cat-and-gun/). Unter / bleibt alles gleich. */
const WURZEL = (() => { const p = location.pathname, i = p.indexOf('/tide-werkbank/werkzeuge/_werkzeuge/'); return i >= 0 ? p.slice(0, i + 1) : '/'; })();
const AB_WURZEL = p => typeof p === 'string' && /^\/(?!\/)/.test(p) ? WURZEL + p.slice(1) : p;
const ZEICHEN_N = `<img src="${AB_WURZEL('/tide-werkbank/werkzeuge/_werkzeuge/livre/_ob/kleid/catgun-zeichen.svg')}" alt="" width="40" height="40" decoding="async">`;
const MARKE = 'stil/';   /* Style guide = das neue Markenbuch (Robert 05.12.2026), Kopie über stil_bau.py */
/* Wege zu den anderen Werkzeugen: WO_HAUS.wege (kleid/catgun.js schreibt sie lokal auf 127.0.0.1:<port> um, online bleiben sie relativ) */
const WEG_ZU = (teil, pfad) => (window.WO_HAUS && WO_HAUS.wege && WO_HAUS.wege[teil]) || AB_WURZEL(pfad);   // WO_HAUS.wege stellt wege.js schon auf die Wurzel
const MAISON = WEG_ZU('zentrale', '/tide-werkbank/werkzeuge/_werkzeuge/maison/');
const EDITOR = WEG_ZU('markeneditor', '/tide-werkbank/werkzeuge/_werkzeuge/markenbuch-editor/');
const WEBSITE = WURZEL;
const IMPRIMERIE = WEG_ZU('druck', '/tide-werkbank/werkzeuge/_werkzeuge/imprimerie/');

/* ---------------------------------------------------------------- Sprache der Oberfläche: Englisch (CLAUDE.md), eine Sprache */
const SPRACHEN = [['en', 'EN', 'English']];
const T = {
en: {
  name: '{marke}', unter: 'Brand · {haus}', start: 'Overview', arbeiten: 'Work', nachschlagen: 'Look up', bilder: 'Photos', farben: 'Colour values', dateien: 'Logo & files', pruefung: 'Colour check', buch: 'Style guide',
  anleitung: 'Guide', maison: '{zentrale}', website: 'View website', sprache: 'Language', rundgang: 'Short tour', bereiche: 'Sections', editor: '{markeneditor}',
  frage: 'Where do we start?',
  start_satz: 'The brand of {haus} in one place: all photos of the house in ready sizes for Instagram, the website and print, the logo and the wave as files, the colours with their values and the fonts. Everything comes from the {markeneditor}.',
  k_bilder: 'All photos of the house. Each one as a post, a story, for the website or for print.',
  k_dateien: 'The logo and the wave for light and dark grounds, the pattern, the colour values to copy and the fonts.',
  k_pruefung: 'A draft as a picture. Each colour in it is shown next to the closest colour of the house.',
  k_buch: 'Logo, colours, fonts, stickers, photos and the lines of the house on a few pages, ready to print.',
  oeffnen: 'Open', lesen: 'Read', aendern: 'Change', aendern_lang: 'Change in the {markeneditor}',
  z_haus: 'of the house', z_hoch: 'uploaded', z_dateien: 'Files', formate: 'Formats', z_farben: 'House colours',
  stand: '{0} photos · {1} files',
  alles_zip: 'All files (ZIP)',
  b_titel: 'All photos', b_satz: 'Click a photo to open it. There you get it in the size you need, and for post and story you choose the crop.',
  suchen: 'Search: ' + (LI.suche || []).join(', '), bereich: 'Section', format: 'Format', herkunft: 'Source', alle: 'All',
  f_hoch: 'Portrait', f_quer: 'Landscape', f_quadrat: 'Square',
  h_haus: 'Of the house', h_hochgeladen: 'Uploaded',
  im_titel: 'Design in {druck}', im_beitrag: 'As an Instagram post', im_story: 'As a story', im_satz: 'Opens {druck} with this photo.',
  treffer: '{0} of {1} photos', keine: 'No photo fits. Try one filter less.', mehr: 'Show more', zuruecksetzen: 'Reset filters',
  hoch_lang: 'Uploaded', hoch_satz: 'Uploaded in the {markeneditor}. Use it only if you know who took it.',
  ohne_titel: 'Photo {0}', adresse_unbekannt: 'Nothing found at this address.', titel_fehlt: 'No description yet. It can be added in the {markeneditor}.',
  quelle: 'Source', quelle_link: 'View source', original: 'Largest version', laden: 'Get', grossen: 'Sizes', ausschnitt: 'Crop: drag the frame in the picture.',
  g_instagram: 'Instagram post', g_story: 'Story', g_web: 'Website', g_druck: 'Print',
  i_instagram: '1080 × 1350, JPG', i_story: '1080 × 1920, JPG', i_web: 'longest side 2000 px, JPG', i_druck: 'full size, {0} × {1}, JPG', i_druck_web: 'website size (no original stored), JPG',
  ohne_server: 'Without the server part the sizes are cut here in the browser from the website version.',
  d_titel: 'Logo & files', d_satz: 'What a designer or a print shop needs. SVG stays sharp at any size, PNG has a clear background. Every file comes from the brand book as it is published.',
  d_logo: 'The logo', d_logo_s: 'TIDE in capitals with the wave in the D, below it BOUTIQUE HOTEL · HAMBURG. In Kiefer for light grounds, in Kalk for dark grounds. Only from the file, without shadow, gradient or outline.',
  d_wortmarke: 'The wave', d_wortmarke_s: 'The D with the wave on its own, where there is little room: app icon, favicon, seal.',
  d_tapete: 'Pattern', d_tapete_s: 'The wave small and tone on tone, from the brand book: on Kiefer and on Kalk.',
  d_farben: 'Colour values', d_farben_s: 'A click copies the value. Each group is a palette of the brand book.', d_schriften: 'Fonts',
  d_schriften_s: 'The fonts of the website and the print pieces, exactly the files of the brand book, as WOFF2. All of them in one ZIP.',
  hell: 'for light grounds', dunkel: 'for dark grounds', kopiert: 'Copied',
  v_schwarz: 'Kiefer · on light', v_weiss: 'Kalk · on dark', v_dunkel: 'On dark', v_hell: 'On light',
  datei_wird: 'The file is being made.',
  p_titel: 'Colour check', p_satz: 'Load a draft, for example a poster, a post or a flyer from a designer. The colours are measured and compared with the colours of the house, right here in the browser.',
  p_feld: 'Drag a draft here', p_feld2: 'or choose one · JPG, PNG or WebP, up to 30 MB', p_waehlen: 'Choose file', p_pruefen: 'Measure', p_beispiel: 'View example',
  p_beispiel_h: 'This draft was drawn for this example, the way a designer might send it. The colours are measured exactly as with your own draft.',
  p_privat: 'Nothing is saved or sent. The draft stays in this browser.',
  p_schritt1: 'Read the picture', p_schritt2: 'Measure the colours', p_schritt3: 'Compare with the house', p_dauer: 'This takes a few seconds.',
  p_farben: 'Colours in the design', p_farben_s: 'The strip shows all colours of the design by size. Photos in the design count too.',
  p_liste: 'Colour by colour', p_liste_s: 'The check finds the main colours in the design and puts each one next to the closest colour of the house.',
  p_entwurf: 'Design', p_rest: 'Plus {0} smaller colours, each a small part of the design.',
  p_gleich: 'This is the house colour {0}.', p_nah: 'Close to {0}. Switch to {0} to match the brand.', p_fremd: 'Not a house colour. Nearest is {0}.',
  a_fast_alles: 'Most of the design', a_haelfte: 'About half of the design', a_viertel: 'About a quarter of the design', a_etwas: 'Some of the design', a_klein: 'A small part of the design', a_nichts: 'Almost none of the design',
  p_rahmen: '{0} is in the colours of the house.', p_neu: 'Check a new draft', p_sichern: 'Save result', p_kopie: 'Copy as text',
  p_schwarz: '{0} is pure black. Pure black is not a house colour. The darkest colour of the house is called {1}.',
  p_fazit_gut: 'Most of the draft is in the colours of the house.', p_fazit_mittel: 'Part of the draft is in the colours of the house. The list shows which colours to change.', p_fazit_schlecht: 'Most of the draft is in colours that are not in the brand book.',
  w_titel: 'What to do now', w_unter: 'With this result',
  w_1: 'Send the designer these changes', w_1s: 'Each line says which colour in the draft to replace and with which colour of the house. The button below copies the list, ready to paste into a mail or a chat.',
  w_2: 'Colours from photos can stay', w_2s: 'If a colour comes from a photo in the draft, it stays. Only the colours of text, areas, lines and shapes are changed.',
  w_3: 'Check the new version', w_3s: 'When the designer sends the new version, load it here again. It fits when the list above is empty.',
  w_gut: 'Nothing needs to change', w_guts: 'The main colours of the draft are colours of the house. The draft can be used as it is.',
  w_zeile: 'Replace with', w_kopie: 'Copy list for the designer', w_kopiert: 'List copied',
  w_text_kopf: 'Please change these colours in «{0}» to the colours of {haus}:', w_text_foto: 'Colours that come from a photo can stay.',
  p_gesamt: 'Result', p_fehler: 'The check did not work', p_seiten: '{0} × {1} px',
  schliessen: 'Close', fehler_json: 'The brand book data could not be read.',
  p_typ: 'This file is not a picture. Allowed are JPG, PNG and WebP. For a PDF, save the first page as a picture.', p_gross: 'The file is larger than 30 MB.',
  p_kaputt: 'The picture cannot be read. Please save it again as JPG or PNG.', p_riesig: 'The picture has {0} × {1} pixels. Please save it smaller (under 100 megapixels).',
  p_keine_farben: 'The brand book has no visible colours to compare with. Show at least one colour in the {markeneditor}.',
  p_klein: 'The picture is only {0} pixels wide. The colours are measured anyway; for print it is too small.',
  fehler_code: 'The server answered with error {0}.', offline: 'No connection. Please try again when the network is back.',
  tuer_t: '{marke} does not start.', tuer_neu: 'Reload', tuer_hilfe: 'If that does not help: open the guide.',
  neu_da: 'The brand book was changed. This page now shows the new state.'
}
};
const SP = 'en';
/* Namen der Werkzeuge: eine Stelle, WO_HAUS.namen im gemeinsamen Kleid */
let NAMEN = Object.assign({}, (window.WO_HAUS && WO_HAUS.namen) || {});
const mitNamen = s => s.replace(/\{(zentrale|website|karten|gaeste|marke|markeneditor|sticker|besuche|druck)\}/g, (m, k) => NAMEN[k] || m).split('{haus}').join(HAUS_NAME);
const umbenannt = html => { if (!window.WO || !WO.namen) return html; let h = html; for (const k in WO.namen) if (NAMEN[k] && WO.namen[k] && WO.namen[k][1]) h = h.split(WO.namen[k][1]).join(NAMEN[k]); return h; };
const t = (k, ...a) => { let s = T[SP][k]; if (typeof s === 'string') { a.forEach((x, i) => { s = s.split('{' + i + '}').join(x); }); s = mitNamen(s); } return s; };
const zahl = n => Number(n).toLocaleString(window.HAUS_SPRACHE ? 'de-DE' : 'en-GB');   // KINILAW: deutsche Oberfläche (Sprachschicht des Tors), Tausender mit Punkt
const hamburg = new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', dateStyle: 'short', timeStyle: 'short', hourCycle: 'h23' });

/* ---------------------------------------------------------------- Zustand */
const S = { d: null, fd: null, server: null, ansicht: 'start', f: { q: '', b: 'alle', f: 'alle', h: 'alle' }, n: 48, datei: null, ergebnis: null };
const ANSICHTEN = ['start', 'bilder', 'farben', 'dateien', 'pruefung'];
const FORMATE = { instagram: [1080, 1350], story: [1080, 1920] };

/* ---------------------------------------------------------------- Daten aus dem Fundus in die Form der Vorlage */
function aufbereiten(fd) {
  const adr = p => AB_WURZEL(window.Fundus ? Fundus.adresse(p) : p);
  const fotos = (fd.fotos || []).map(f => {
    const q = String(f.quelle || ''), m = q.match(/https?:\/\/\S+/);
    const r = f.w && f.h ? f.w / f.h : 1;
    return { k: String(f.id == null ? '' : f.id), t: String(f.titel || '').trim(), fs: adr(f.klein || f.gross), fl: adr(f.gross || f.klein), w: f.w || 0, h: f.h || 0,
      f: r > 1.08 ? 'quer' : r < .93 ? 'hoch' : 'quadrat', art: f.herkunft === 'hochgeladen' ? 'hochgeladen' : 'haus',
      q: q.replace(/\s*·?\s*https?:\/\/\S+/, '').trim() || q, u: m ? m[0] : '' };
  });
  /* Prüfung 07.12.2026, livre-F52: kurze Farbwerte (#ffaa00) werden auf sechs Stellen gebracht, bevor RGB gelesen wird (sonst RGB 250, 0, 0 statt 255, 170, 0) */
  const hex6 = w => { let h = String(w || '#000000').trim().toLowerCase(); if (/^#?[0-9a-f]{3}$/.test(h)) h = '#' + h.replace('#', '').split('').map(c => c + c).join(''); if (/^[0-9a-f]{6}$/.test(h)) h = '#' + h; return /^#[0-9a-f]{6}$/.test(h) ? h : '#000000'; };
  const farben = (fd.farben || []).map(f => { const h = hex6(f.wert); return { k: f.id, n: f.name, h, r: f.notiz || '', rgb: [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) || 0), welt: f.welt }; });
  const gruppen = (fd.welten || []).map(w => ({ k: w.id, n: w.name, s: w.satz || '', farben: (w.farben || []).map(id => farben.find(f => f.k === id)).filter(Boolean) })).filter(g => g.farben.length);
  /* Prüfung 07.12.2026, livre-F53: Farben ohne Farbwelt stehen in einer eigenen Gruppe am Ende, damit jede gezählte Farbe zu sehen, zu kopieren und in den Farbdateien ist */
  const inGruppe = new Set(gruppen.flatMap(g => g.farben.map(f => f.k))), ohne = farben.filter(f => !inGruppe.has(f.k));
  if (ohne.length) gruppen.push({ k: '_ohne', n: 'Weitere Farben', s: 'Farben ohne Gruppe im Markenbuch.', farben: ohne });
  const schriften = (fd.schriften || []).map(s => {
    const rollen = (fd.rollen || []).filter(r => r.schrift === s.id).map(r => r.name);
    return { k: s.id, n: s.name, fam: cssName(s.familie || s.name), p: s.probe || s.name, r: rollen.join(' · ') || s.wo || '', e: s.wo || '', w: (s.erlaubt || s.schnitte || []).join(' · '), d: adr(s.datei), datei: String(s.datei || '').split('/').pop() };
  });
  /* Prüfung 07.12.2026, livre-F51: ein Zeichen ohne Namen bekommt seine Kennung als Namen, damit Logo & files nicht abbricht */
  const zeichen = (fd.elemente || []).filter(e => e && e.art === 'zeichen').map(e => ({ ...e, id: String(e.id == null ? '' : e.id), name: String(e.name || e.id || 'Mark') }));
  const n_dat = zeichen.length * 2 * 2 + 2 * 2 + 3 + schriften.length + 3;   // wie livre.py zahl_dateien(); livre-F25: so viele Dateien wie im ZIP «All files» (Schriften mit README, LICENCE und OFL)
  return { fotos, farben, gruppen, schriften, zeichen, texte: fd.texte || [], kennung: fd.kennung || '',
    stand: { fotos: fotos.length, haus: fotos.filter(f => f.art === 'haus').length, hochgeladen: fotos.filter(f => f.art === 'hochgeladen').length, dateien: n_dat, farben: farben.length } };
}

/* ---------------------------------------------------------------- Grundgerüst im Look des Control panel (Robert 26.11.2026) */
/* Bausteine aus dem Bereichs-Entwurf (_entwurf-dashboard/brandbook-bereich/bau.py: ic, knopf, st, rail, held, drei, fotos, farben, dateien, bleiste),
   Klassen mit der Vorsilbe dx- wie dash.css des Control panel (look.css, gebaut von look_bau.py). Seitenleiste wie im Control panel (Fassung 6 «Lack und Gold»),
   «Brand book» darin gold. Unter 1180 px fällt die Seitenleiste weg wie im Control panel; dann führt der Kopf mit «Control panel» zurück. */
const IC = {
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
  foto: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
  check: '<path d="m5 12 4 4 10-10"/>',
  stift: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  lupe: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  zurueck: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
  auge: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  zip: '<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M10 7h1M10 10h1M10 13h1M10 16h2v3h-2z"/>',
  pipette: '<path d="m14 4 6 6M17 7l-9 9H5v-3l9-9"/>',
  rahmen: '<path d="M7 3v14h14M3 7h14v14"/>',
  kopie: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  hoch: '<rect x="7" y="3" width="10" height="18" rx="2"/>', quer: '<rect x="3" y="7" width="18" height="10" rx="2"/>',
  insta: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8"/>',
  datei: '<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5"/>',
  download: '<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
  pfeil: '<path d="M5 12h14M13 6l6 6-6 6"/>', oben: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  aussen: '<path d="M7 17 17 7M8 7h9v9"/>',
  links: '<path d="M19 12H5M11 6l-6 6 6 6"/>', rechts: '<path d="M5 12h14M13 6l6 6-6 6"/>'   /* Einklapp-Knopf, Zeichen der internen Zentrale (oberflaeche.js) */
};
const ic = (n, c = 'ico') => `<svg class="dx-${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[n] || ''}</svg>`;
/* Knopf der Vorlage (website-bereich bau.py knopf: .wk, .wk.gold); a mit href, sonst button */
function knopf(text, i, art = '', o = {}) {
  const kl = `dx-wk${art ? ' dx-' + art : ''}${o.kl ? ' ' + o.kl : ''}`, inn = `${i ? ic(i) : ''}<span>${text}</span>`;
  return o.href != null ? `<a class="${kl}" href="${esc(o.href)}"${o.neu ? ' target="_blank" rel="noopener"' : ''} ${o.attr || ''}>${inn}</a>` : `<button class="${kl}" type="button" ${o.attr || ''}>${inn}</button>`;
}
/* Abschnittstitel der Vorlage (st): Zeichen im Kreis, Titel, Zeile in Versalien */
const st = (i, titelT, s, satz = '') => `<div class="dx-stitel"><span class="dx-snr">${ic(i)}</span><div><h3>${titelT}</h3><span class="dx-mono">${s}</span>${satz ? `<p class="li-stsatz">${esc(satz)}</p>` : ''}</div></div>`;
/* Fotos des Fundus in der passenden Fassung der Website (480 / 800 / 1800) */
const fotoVon = k => (S.d && (S.d.fotos.find(f => f.k === k) || null));
function fassung(f, n) {
  if (!f) return '';
  if (n <= 480) return f.fs;
  const m = /-(\d+)\.webp$/.exec(f.fl || '');
  /* TIDE 13.12.2026: Zwischengrössen (800, 1200) nur bei den Fotoplätzen der Website (/tide-werkbank/werkzeuge/assets/bild/bNN-…); die übrigen Fotos des Fundus (/tide-werkbank/werkzeuge/assets/img/…)
     gibt es nur in ihren eigenen Grössen, dort gilt die grosse Fassung */
  if (!/\/assets\/bild\//.test(f.fl || '')) return f.fl || f.fs;
  return m && +m[1] > n ? f.fl.replace(/-\d+\.webp$/, `-${n}.webp`) : f.fl;
}
/* Bilder in Anzeigegrösse (Oberchat 06.12.2026, LEISTUNG.md Regel 7, Vorlage Visitors b14561ad): höchstens doppelt so gross wie angezeigt. Kleine Kacheln
   nehmen die Fassung mit 240 px (klein/, von bau.py aus den Fotos des Hauses gerechnet, Liste in klein.js), sonst 480, 800, 1200, 1800; der Browser wählt nach
   Anzeigegrösse und Pixeldichte. Hochgeladene Fotos ohne diese Fassungen bleiben wie bisher. */
const KLEIN = new Set(window.LI_KLEIN || []);
function fotoSet(f, sizes, bis = 800) {
  if (!f || !/-480\.webp$/.test(f.fs || '')) return '';
  const s = [], da = new Set();
  const dazu = (u, w) => { if (u && !da.has(u)) { da.add(u); s.push(`${u} ${w}w`); } };
  if (KLEIN.has(f.k)) dazu(`klein/${f.k}-240.webp`, 240);
  dazu(f.fs, 480);
  for (const n of [800, 1200, 1800]) { if (n > bis) break; const u = fassung(f, n), m = /-(\d+)\.webp$/.exec(u || ''); if (m) dazu(u, +m[1]); }
  return ` srcset="${esc(s.join(', '))}" sizes="${sizes}"`;
}
/* Liste fester Fotos des Entwurfs; fehlt eines im Fundus, rückt das nächste unbenutzte Foto nach (nie ein Loch) */
function fotoReihe(ids) {
  const alle = (S.d && S.d.fotos) || [], da = new Set(ids.filter(k => fotoVon(k)));
  const rest = alle.filter(f => !da.has(f.k));
  return ids.map(k => fotoVon(k) || rest.shift()).filter(Boolean);
}
/* Seitenleiste wie im Control panel (maison/index.html, .dx-rail.dx-lack6): acht Werkzeuge mit Tasten 1–8, Öffnungszeit und Telefon, Guides */
const RAIL = [['website', 'web', 'Website', 'Texts, photos, opening hours'], ['karten', 'menu', 'Menus', 'Food and drinks with prices'], ['gaeste', 'chat', 'Guests', 'Guest questions and the chat'],
  ['marke', 'buch', 'Brand book', ''], ['markeneditor', 'palette', 'Brand editor', 'Keeping the brand book up to date'], ['sticker', 'sticker', 'Stickers', 'Stickers with the logo'],
  ['druck', 'druck', 'Print & feed', 'Signs, coasters, posts'], ['besuche', 'besuch', 'Visitors', 'Visits to the website']];
/* gemeinsam-F48 (09.12.2026): Namen der Einträge aus der einen Quelle im Kleid (WO_HAUS.leistennamen) */
RAIL.forEach(r => { r[2] = ((window.WO_HAUS && WO_HAUS.leistennamen) || {})[{ website: 'bureau', karten: 'carte', gaeste: 'reception', marke: 'livre', markeneditor: 'markenbuch-editor', editor: 'markenbuch-editor', sticker: 'sticker', druck: 'imprimerie', besuche: 'registre' }[r[0]]] || r[2]; });
const RAIL_WEG = {
  website: WEG_ZU('website', '/tide-werkbank/werkzeuge/_werkzeuge/bureau/'), karten: WEG_ZU('karten', '/tide-werkbank/werkzeuge/_werkzeuge/carte/'), gaeste: WEG_ZU('gaeste', '/tide-werkbank/werkzeuge/_werkzeuge/reception/'), marke: '#start',
  markeneditor: EDITOR, sticker: WEG_ZU('sticker', '/tide-werkbank/werkzeuge/_werkzeuge/sticker/'), druck: IMPRIMERIE, besuche: WEG_ZU('besuche', '/tide-werkbank/werkzeuge/_werkzeuge/registre/')
};
const GUIDES = (LI.guides && LI.guides.adresse) || '', GUIDES_ZAHL = (LI.guides && LI.guides.zahl) || '';
const standZeile = () => S.d ? t('stand', zahl(S.d.stand.fotos), zahl(S.d.stand.dateien)) : '';
function kopf() {
  /* Kopf nur ohne Seitenleiste (unter 1180 px): Wortmarke und der Weg zurück ins Control panel.
     Nur neu geschrieben, wenn sich sein Inhalt geändert hat (Vorgehen Visitors, Schritt 9: unveränderte Teile nicht neu bauen) */
  const h = `<a class="li-mkopf__m" href="${esc(MAISON)}" aria-label="${esc(HAUS_NAME)} · ${esc(t('maison'))}"><span class="li-wm" aria-hidden="true"></span></a>
    <div class="li-mkopf__r"><button type="button" class="li-mkopf__hoch" data-hoch hidden>${ic('oben')}<span>To the top</span></button>${knopf(esc(t('maison')), 'haus', '', { href: MAISON, kl: 'li-mkopf__k' })}</div>`;
  if (kopf.alt !== h) { $('#kopf').innerHTML = h; kopf.alt = h; HOCH_SICHT = null; }
  hochSieh();
}
/* Bereiche unter «Brand book» in der Seitenleiste (Robert 05.12.2026: «bei allem was aufklappt», Vorlage Menus look/leiste.js o.unter, r-unter/r-ur):
   genau die Reiter, gleiche Namen und Reihenfolge, der Style guide als eigene Seite. Ein Klick wechselt wie der Reiter; unterMarke() hält beide gleich. */
function unterListe(name) {
  const b = ANSICHTEN.map(a => `<li><button type="button" class="r-ur" data-gehe="${a}" data-ur="${a}"><span>${esc(t(a))}</span></button></li>`).join('')
    + `<li><button type="button" class="r-ur" data-ur-weg="${esc(MARKE)}"><span>${esc(t('buch'))}</span></button></li>`;
  return `<div class="li-unter"><ul class="r-unter" aria-label="${esc(name)}">${b}</ul></div>`;
}
function unterMarke() {
  $$('#rand .r-ur[data-ur]').forEach(b => { const an = b.dataset.ur === S.ansicht; b.classList.toggle('an', an); if (an) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
}
function rand() {
  const nav = RAIL.map(([k, i, n, s], x) => {
    const jetzt = k === 'marke';
    return `<a class="${jetzt ? 'dx-jetzt' : ''}" href="${esc(RAIL_WEG[k])}"${jetzt ? ' data-gehe="start" aria-current="page"' : ' data-werkzeug'} data-tip="${esc(n)}" data-taste="${x + 1}">${jetzt ? '<mark class="nl-mark" aria-hidden="true"></mark>' : ''}<kbd>${x + 1}</kbd>${ic(i)}<span><b>${esc(n)}</b><i>${esc(((window.WO_HAUS && WO_HAUS.unterzeilen) || {})[{ website: 'bureau', karten: 'carte', gaeste: 'reception', marke: 'livre', markeneditor: 'markenbuch-editor', editor: 'markenbuch-editor', sticker: 'sticker', druck: 'imprimerie', besuche: 'registre' }[k]] || (jetzt ? 'Logo, colours, fonts, photos' : s))}</i></span></a>${jetzt ? unterListe(n) : ''}`;
  }).join('');
  fuelle($('#rand'), `<div class="dx-s6rahmen"><div class="li-rkopf"><div class="dx-marke"><a class="li-marke-a" href="${esc(MAISON)}" title="${esc(t('maison'))}" data-werkzeug><span class="li-wm" role="img" aria-label="${esc(HAUS_NAME)}"></span></a><span class="dx-mono">${esc(HAUS_ORT)}</span></div><button class="li-klapp" type="button" aria-controls="rand" data-tip=""></button></div>
    <div class="dx-mono dx-rk">Tools <span>keys 1–8</span></div><nav aria-label="Tools">${nav}</nav>
    ${S.haus && (S.haus.zeiten || S.haus.tel) ? `<div class="dx-rhaus">${S.haus.zeiten ? `<span>${ic('uhr')}${esc(S.haus.zeiten)}</span>` : ''}${S.haus.tel ? `<span>${ic('tel')}${esc(S.haus.tel)}</span>` : ''}</div>` : ''}
    <div class="dx-rfuss"><a href="${esc(MAISON)}" data-werkzeug data-tip="${esc(t('maison'))}">${ic('haus')}<span><b>${esc(t('maison'))}</b><i>All tools of the house</i></span></a><a href="anleitung.html" target="_blank" rel="noopener" data-tip="${esc(t('anleitung'))}">${ic('buch')}<span><b>${esc(t('anleitung'))}</b><i>How the ${esc(NAMEN.marke || 'Brand book')} works</i></span></a><a href="./?rundgang#start" data-tip="${esc(t('rundgang'))}">${ic('auge')}<span><b>${esc(t('rundgang'))}</b><i>What is where in this tool</i></span></a>${GUIDES ? `<a href="${esc(GUIDES)}" target="_blank" rel="noopener" data-tip="Guides">${ic('guide')}<span><b>Guides</b><i>${esc(GUIDES_ZAHL)}</i></span></a>` : ''}</div><button type="button" class="li-hoch" data-hoch data-tip="To the top" hidden>${ic('oben')}<span><b>To the top</b></span></button></div>`);
  $$('#rand [data-werkzeug]').forEach(a => { a.dataset.weg = a.getAttribute('href'); });
  $$('#rand [data-tip]').forEach(a => { a.addEventListener('mouseenter', () => tipZeige(a)); a.addEventListener('mouseleave', tipWeg); a.addEventListener('focus', () => tipZeige(a)); a.addEventListener('blur', tipWeg); });
  $('#rand .li-klapp').onclick = () => leisteSetze(!leisteIstZu());
  leisteZeige(); hochSieh();
  $$('#rand [data-gehe]').forEach(b => b.onclick = e => { e.preventDefault(); gehe(b.dataset.gehe, b.classList.contains('r-ur') ? 'leiste' : false); });
  $$('#rand [data-ur-weg]').forEach(b => b.onclick = () => wegZu(b.dataset.urWeg));
  unterMarke();
}
/* Seitenleiste einklappen (Robert 03.12.2026: «ich will, dass man diese Seitenleiste links auch einklappen kann»; gleich in allen neun Werkzeugen):
   runder Knopf ‹ / › an der rechten Kante auf Höhe der Wortmarke, Taste [, eingeklappt 88 px nur mit Symbolen, Name als Hinweis beim Darüberfahren.
   Zustand in localStorage «cg-leiste» und beim Wechsel über die Leiste als ?leiste=zu ins nächste Werkzeug. Ab 1200 px; darunter bleibt alles wie vorher. */
const LEISTE_K = 'cg-leiste', BREIT = matchMedia('(min-width:1200px)');
const leisteIstZu = () => document.documentElement.classList.contains('leiste-zu');
(function leisteStart() {
  let zu = false, ausAdresse = false;
  try { const q = new URLSearchParams(location.search); if (q.has('leiste')) { ausAdresse = true; zu = q.get('leiste') === 'zu'; q.delete('leiste'); const s = q.toString(); history.replaceState(history.state, '', location.pathname + (s ? '?' + s : '') + location.hash); } } catch (e) { /* alte Browser */ }
  if (ausAdresse) { try { localStorage.setItem(LEISTE_K, zu ? 'zu' : 'auf'); } catch (e) { /* privat */ } }
  else { try { zu = localStorage.getItem(LEISTE_K) === 'zu'; } catch (e) { /* privat */ } }
  document.documentElement.classList.toggle('leiste-zu', zu);
  /* der Übergang erst nach dem ersten Bild: beim Laden steht die Leiste sofort richtig */
  requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('leiste-weich')));
})();
function leisteSetze(zu) {
  const h = document.documentElement;
  /* livre-F06 (Robert 09.12.2026, «Bewegungen anpassen»): Breite und Spalten gleiten nicht mehr, sonst legt jedes Bild den ganzen Inhalt neu aus (Safari bis
     87 ms). Die Leiste steht sofort in ihrer neuen Breite, Inhalt und Fotoraster sind sofort für die neue Breite verteilt (livre-F54); dann gleiten Leiste und
     Inhalt als Ganzes über transform von der alten Lage in die neue, 250 ms in der Kurve der Leiste. Die Kante zwischen Leiste und Inhalt läuft so durchgehend. */
  const rand = $('#rand'), haupt = $('#haupt');
  const weich = BREIT.matches && h.classList.contains('leiste-weich') && !wenigBewegung() && rand && haupt;
  const vorR = weich && rand.getBoundingClientRect(), vorH = weich && haupt.getBoundingClientRect();
  clearTimeout(leisteSetze.z);
  if (weich) fernRuhe($('#ansicht'));   // Blöcke weit unter dem Fenster werden für die neue Breite erst ausgelegt, wenn sie ans Bild kommen (wie livre-F03)
  h.classList.toggle('leiste-zu', zu);
  if (weich) {
    ordneAlle();
    const nachR = rand.getBoundingClientRect(), nachH = haupt.getBoundingClientRect();
    const kurve = getComputedStyle(h).getPropertyValue('--e1').trim() || 'cubic-bezier(.16,1,.3,1)';
    [[rand, vorR.right - nachR.right], [haupt, vorH.left - nachH.left]].forEach(([el, dx]) => {
      if (el.__fahrt) el.__fahrt.cancel();
      if (Math.abs(dx) < 1) return;
      el.__fahrt = el.animate([{ translate: `${Math.round(dx)}px 0` }, { translate: '0 0' }], { duration: 250, easing: kurve });
      el.__fahrt.onfinish = el.__fahrt.oncancel = () => { el.__fahrt = null; };
    });
  } else leisteSetze.z = setTimeout(() => ordneAlle(), 300);
  paletteBald(); fotokanteSpaeter();
  try { localStorage.setItem(LEISTE_K, zu ? 'zu' : 'auf'); } catch (e) { /* privat */ }
  tipWeg(); leisteZeige();
  /* steht die Maus noch auf dem Knopf, zeigt das Schild nach der Bewegung den neuen Namen (Open / Collapse) */
  const k = $('#rand .li-klapp'); if (k && k.matches(':hover')) setTimeout(() => { if (k.matches(':hover')) tipZeige(k); }, 280);
}
function leisteZeige() {
  const zu = leisteIstZu(), k = $('#rand .li-klapp');
  /* Knopf wie in der internen Zentrale (Robert 05.12.2026; zentrale.js m-leiste__klapp): Linienpfeil ← aufgeklappt, → eingeklappt, Namensschild Collapse / Open */
  if (k) { k.innerHTML = ic(zu ? 'rechts' : 'links'); k.dataset.tip = zu ? 'Open' : 'Collapse'; k.setAttribute('aria-expanded', String(!zu)); k.setAttribute('aria-label', zu ? 'Open the sidebar' : 'Collapse the sidebar'); }
  $$('#rand [data-werkzeug]').forEach(a => {
    const w = a.dataset.weg || a.getAttribute('href');
    if (!zu || !w || w[0] === '#') { a.setAttribute('href', w); return; }
    try { const u = new URL(w, location.href); u.searchParams.set('leiste', 'zu'); a.setAttribute('href', u.origin === location.origin ? u.pathname + u.search + u.hash : u.href); } catch (e) { a.setAttribute('href', w); }
  });
  $$('#rand [data-tip]:not(.li-klapp)').forEach(a => { if (zu && BREIT.matches) a.setAttribute('aria-label', a.dataset.tip); else a.removeAttribute('aria-label'); });
}
BREIT.addEventListener ? BREIT.addEventListener('change', leisteZeige) : BREIT.addListener(leisteZeige);
/* Hinweis mit dem Namen beim Darüberfahren, an den Werkzeugen nur eingeklappt, am Einklapp-Knopf immer; liegt fest im Fenster, damit die Leiste ihn nicht abschneidet */
function tipZeige(a) {
  if (!BREIT.matches || (!leisteIstZu() && !a.classList.contains('li-klapp'))) return;
  let tp = $('#li-tip'); if (!tp) { tp = document.createElement('div'); tp.id = 'li-tip'; tp.className = 'li-tip'; tp.setAttribute('role', 'tooltip'); document.body.appendChild(tp); }
  const r = a.getBoundingClientRect(), rr = $('#rand').getBoundingClientRect();
  tp.textContent = tt(a.dataset.tip); tp.style.left = (rr.right + 12) + 'px'; tp.style.top = (r.top + r.height / 2) + 'px'; tp.classList.add('an');
}
function tipWeg() { const tp = $('#li-tip'); if (tp && tp.classList.contains('an')) tp.classList.remove('an'); }
addEventListener('scroll', tipWeg, { passive: true });
/* mitfahren() ist weg (Oberchat 06.12.2026, LEISTE-FEST.md, Robert: «… ich sehe es nicht mehr in der Seitenleiste, weil ich wieder hochgedrückt werde»):
   ab 1200 px steht die Leiste fest im Fenster und scrollt für sich (look-werkzeug.css). Kein Skript setzt mehr top an der Leiste, ein Klick bewegt sie nie;
   beim Werkzeugwechsel hält die Schicht am Tor ihre Lage. */
/* Tasten 1–8 wie im Control panel: nicht beim Schreiben, nicht mit Zusatztaste */
addEventListener('keydown', e => {
  /* Taste [ klappt die Leiste auf und zu (auf der deutschen Mac-Tastatur liegt [ auf Wahl+5, darum hier mit Wahltaste erlaubt) */
  if (e.key === '[' && !e.metaKey && !e.ctrlKey && !e.defaultPrevented && BREIT.matches) {
    const z = e.target; if (z && (z.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(z.tagName))) return;
    e.preventDefault(); leisteSetze(!leisteIstZu()); return;
  }
  if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented || !/^[1-8]$/.test(e.key)) return;
  const z = e.target; if (z && (z.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(z.tagName))) return;
  const a = $(`#rand a[data-taste="${e.key}"]`); if (!a) return;
  e.preventDefault(); if (a.dataset.gehe) gehe(a.dataset.gehe); else a.click();   /* der Eintrag selbst: über das Tor übernimmt die Schicht den Wechsel (EINBAU.md) */
});
function leiste() { $('#leiste').innerHTML = ''; }
/* Übergang zwischen den Werkzeugen (Robert 05.12.2026: «… so richtig smooth, elegante Übergänge»), gleiches Muster in allen neun Werkzeugen:
   Weggehen: der Inhalt rechts blendet in 220 ms aus, dann erst der Wechsel; Grund, Foto und Seitenleiste bleiben stehen. Beim Darüberfahren über einen
   Weg in ein anderes Werkzeug wird die Zielseite vorgeladen. Gilt für jeden Link, der diese Seite verlässt (nicht neue Fenster, Downloads, Sprünge im Bereich). */
const ziehtWeg = a => { if (!a || !a.href || a.target === '_blank' || a.hasAttribute('download')) return null;
  let u; try { u = new URL(a.href, location.href); } catch (e) { return null; }
  if (!/^https?:$/.test(u.protocol) || (u.origin === location.origin && u.pathname === location.pathname)) return null; return u; };
function wegZu(url) {
  if (wegZu.los) return; wegZu.los = true;
  location.href = mitVon(url);   /* sofort, ohne eigenes Ausblenden (Robert 05.12.2026: «dann wird der Bildschirm dunkel»); über das Tor macht der Browser den Seitenübergang */
}
/* Vorlage Guests wechsel/uebergang.js: Tor erkennen (lokal, aber nicht auf einem eigenen Port aus WO_HAUS.ports); die Wege der Leiste sind hier schon relativ
   (wege.js), über das Tor bleiben sie unter derselben Adresse. Kam die Seite mit Seitenübergang, kein eigenes Einblenden dazu. Die goldene Markierung bleibt
   beim neuen Füllen der Leiste dasselbe Element, sonst verliert der Übergang sie. */
const TOR = (() => { const P = (window.WO_HAUS || {}).ports || {}; if (window.SCH_DIREKT || !/^(127\.0\.0\.1|localhost|\[::1\])$/.test(location.hostname)) return false; for (const k in P) if (String(P[k]) === location.port) return false; return true; })();
function fuelle(a, h) { if (!a) return; const alt = a.querySelector('.nl-mark'); a.innerHTML = h; const neu = a.querySelector('.nl-mark'); if (alt && neu && alt !== neu) neu.replaceWith(alt); }
document.addEventListener('click', e => {
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const u = ziehtWeg(e.target.closest && e.target.closest('a[href]')); if (!u) return;
  e.preventDefault(); wegZu(u.href);
});
/* gemeinsam-R2-N03 (08.12.2026): kein eigenes Vorladen beim Vorbeifahren mehr; die gemeinsame Schicht (_schicht/wechsel.js) lädt nur bei Absicht (150 ms Verweilen, Fokus, Drücken) */
addEventListener('pageshow', () => { wegZu.los = false; });

/* Rückweg über alle Werkzeuge (Oberchat 05.12.2026, alle neun gleich): zwischen den Ports gibt der Browser keine Herkunft mit. Darum trägt jeder Wechsel in ein
   anderes Werkzeug ?von=livre; beim Ankommen liest das Brand book ?von=… für den Zurück-Knopf und nimmt den Zusatz aus der Adresse. Online zusätzlich sessionStorage. */
const WZ_NAME = { maison: (window.WO_HAUS && WO_HAUS.namen && WO_HAUS.namen.zentrale) || 'Control panel', ...((window.WO_HAUS && WO_HAUS.leistennamen) || {}) };   // livre-F65: Namen aus dem Kleid (eine Schreibweise)
const WZ_WEG = { maison: MAISON, bureau: RAIL_WEG.website, carte: RAIL_WEG.karten, reception: RAIL_WEG.gaeste, 'markenbuch-editor': EDITOR, sticker: RAIL_WEG.sticker, imprimerie: IMPRIMERIE, registre: RAIL_WEG.besuche };
function mitVon(url) {
  try { const u = new URL(url, location.href), w = (/\/_werkzeuge\/([^/]+)\//.exec(u.pathname) || [])[1];
    if (!w || w === 'livre' || !WZ_NAME[w]) return url; u.searchParams.set('von', 'livre'); return u.href; } catch (e) { return url; }
}
const HERKUNFT = (() => { let k = null;
  try { const q = new URLSearchParams(location.search); k = q.get('von');
    if (q.has('von')) { q.delete('von'); const r = q.toString(); history.replaceState(history.state, '', location.pathname + (r ? '?' + r : '') + location.hash); }
    if (k && WZ_NAME[k] && k !== 'livre') { try { (window.TS_SICHER ? TS_SICHER.sitzung() : sessionStorage).setItem('catgun-von', k); } catch (e) { /* privat */ } }
    else if (!k && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) { try { k = (window.TS_SICHER ? TS_SICHER.sitzung() : sessionStorage).getItem('catgun-von'); } catch (e) { k = null; } }
  } catch (e) { k = null; }
  return k && WZ_NAME[k] && WZ_WEG[k] && k !== 'livre' ? { name: WZ_NAME[k], url: WZ_WEG[k] } : null; })();
/* Zurück-Knopf unten links (Robert 05.12.2026: «… einen Zurück-Button, … wo ich dann schnell dahin zurückgehen kann, wo ich herkomme»): erst die vorherige Ansicht
   im Brand book (wie der Zurück-Knopf des Browsers), sonst das Werkzeug, aus dem man kam, sonst die Übersicht. In der ersten Ansicht ohne Vorgänger nicht da.
   Er kommt beim Hochscrollen und geht beim Runterscrollen (das Brand book hat keine schwebende Leiste). Am Handy nur der Pfeil. */
/* Prüfung 07.12.2026, livre-F55: der Verlauf steht im Eintrag des Browsers selbst (history.state: Stelle li und vorherige Ansicht vor).
   Zurück und Vorwärts lesen ihn von dort, nur popstate wird verfolgt; so stimmt «Back to …» auch nach Vorwärts und nach neu laden. */
const VERLAUF = { pos: 0, vor: null };
const hashJetzt = () => S.foto ? '#bilder/' + encodeURIComponent(S.foto) : S.ansicht && S.ansicht !== 'start' ? '#' + S.ansicht : '';
const ansichtVonHash = h => { const a = String(h || '').replace(/^#/, ''); return a === '' || a === 'start' ? t('start') : /^bilder\//.test(a) ? t('bilder') : ANSICHTEN.includes(a) ? t(a) : t('start'); };
function zurueckZiel() {
  if (VERLAUF.vor != null) return { art: 'ansicht', name: ansichtVonHash(VERLAUF.vor) };
  if (HERKUNFT) return { art: 'werkzeug', name: HERKUNFT.name, url: HERKUNFT.url };
  if (S.ansicht !== 'start' || S.foto) return { art: 'start', name: t('start') };
  return null;
}
/* «← Back to …» rechts in der Kennzeile über dem Titel (Robert 06.12.2026, 23:43 über den Oberchat: «Back to …» deckt nie Inhalt zu, gleich in allen neun
   Werkzeugen; Vorlage Visitors 8c3d2b4e): gleiche Schrift wie die Kennzeile, Pfeil links, liegt im Fluss der Zeile und wandert mit in den Kopf jeder Ansicht.
   Nichts mit position:fixed. Ohne Ziel (erste Ansicht ohne Vorgänger) ist er nicht da. */
const ZK_PFEIL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
function zk() {
  const z = zurueckZiel(), n = z ? 'Back to ' + z.name : '';
  return `<button type="button" class="li-zk" data-zk${z ? '' : ' hidden'} aria-label="${esc(n)}">${ZK_PFEIL}<span>${esc(n)}</span></button>`;
}
function zurueckKnopf() {
  const z = zurueckZiel(), n = z ? 'Back to ' + z.name : '';
  $$('#ansicht [data-zk]').forEach(b => { b.hidden = !z; b.setAttribute('aria-label', n); b.querySelector('span').textContent = n; });
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-zk]'); if (!b) return;
  const z = zurueckZiel(); if (!z) return;
  if (z.art === 'ansicht') history.back();
  else if (z.art === 'werkzeug') { const a = $$('#rand a[data-werkzeug]').find(x => x.dataset.weg === z.url); if (a) a.click(); else wegZu(z.url); }
  else gehe('start');
});
/* «To the top» (Oberchat 06.12.2026, ZURUECK.md «Knöpfe liegen nie übereinander», Vorlage Visitors b14561ad): ab 1200 px als letzte Zeile der Seitenleiste
   in der Schrift ihrer Einträge, darunter in der Kopfleiste neben dem Knopf zum Control panel. Nie eine Pille über dem Inhalt. Erscheint ab 400 px gescrollt,
   ein Klick bringt weich nach oben. */
var HOCH_SICHT = null;
function hochSieh(neu = true) {
  const z = scrollY >= 400; if (!neu && z === HOCH_SICHT) return; HOCH_SICHT = z;
  $$('[data-hoch]').forEach(k => { k.hidden = !z; });
}
addEventListener('scroll', () => hochSieh(false), { passive: true });
document.addEventListener('click', e => {
  const k = e.target.closest && e.target.closest('[data-hoch]'); if (!k) return;
  e.preventDefault(); tipWeg(); scrollTo({ top: 0, behavior: RUHIG() ? 'auto' : 'smooth' });
});
/* Leiste unten in jeder Ansicht (bleiste der Vorlage): wo geändert wird, Anleitung, Website, ändern, alle Dateien */
const bleiste = () => `<div class="dx-wleist dx-p li-bleiste" data-r><span class="dx-stp">${ic('check', 'ck')}${esc(mitNamen('Changes are made in the {markeneditor}'))}</span>
  <span class="dx-wr">${knopf(esc(t('anleitung')), 'guide', '', { href: 'anleitung.html', neu: true })}${knopf(esc(t('website')), 'web', '', { href: WEBSITE })}${knopf(esc(t('aendern')), 'stift', '', { href: EDITOR })}${knopf(esc(t('alles_zip')), 'zip', 'gold', { attr: 'data-zip-alle' })}</span></div>`;
/* Reiter der Ansichten im Kopf (tabs der Vorlage), der Style guide als eigene Seite */
const reiter = () => `<nav class="dx-tabs li-mitzug" aria-label="${esc(t('bereiche'))}">${ANSICHTEN.map(a => `<a class="dx-tab${S.ansicht === a ? ' dx-an' : ''}" href="#${a}" data-gehe="${a}"${S.ansicht === a ? ' aria-current="page"' : ''}>${esc(t(a))}</a>`).join('')}<a class="dx-tab" href="${MARKE}">${esc(t('buch'))}</a></nav>`;

/* Weg zurück (Robert 05.12.2026: «… wieder dahin klicken können muss, wo man vorher gekommen ist»): jeder Bereichswechsel und jedes geöffnete Foto
   ist ein eigener Schritt im Verlauf, der Zurück-Knopf des Browsers führt in die vorherige Ansicht statt aus dem Werkzeug. Beim Blättern zwischen
   zwei offenen Fotos wird der Schritt ersetzt, damit «zurück» wieder bei allen Fotos landet. Kommt der Wechsel selbst aus dem Verlauf, wird nichts eingetragen. */
/* Reiterleiste als eingeprägte Mulde, der aktive Reiter als erhabener Knopf wie im haptischen Schalter des Backoffice (Robert 05.12.2026: «in so einer richtigen
   3D-Strukturmulde»). Der Knopf (.li-zug) liegt unter dem aktiven Reiter und gleitet beim Wechsel federnd vom alten zum neuen (0,45 s, cubic-bezier(.5,1.6,.4,1)). */
/* Goldmasse aus Visitors (Robert 05.12.2026: «Da war zwischendurch so eine Zwischenstufe mit dem Schleim, mit diesem Goldschleim … die war gut»):
   goldtropfen.js (Vorlage für alle neun Werkzeuge, unverändert) lässt den Knopf als zähe Goldmasse von Reiter zu Reiter fliessen. Die Reiterleiste wird
   bei jedem Wechsel neu gezeichnet, darum der feste Name «livre-tabs»: die neue Leiste übernimmt Lage und Flug der alten. */
function zugSetzen() {
  wahlGold();
  $$('#ansicht .dx-tabs').forEach(nav => {
    let z = nav.querySelector(':scope > .li-zug');
    if (!z) { z = document.createElement('i'); z.className = 'li-zug nl-knopf'; z.setAttribute('aria-hidden', 'true'); z.setAttribute('data-wo-bw-nie', ''); nav.prepend(z); }
    nav.classList.add('li-mitzug');
    if (window.goldTropfen) goldTropfen(nav, ':scope > .dx-tab.dx-an', 'livre-tabs');
    goldSchrift(nav, ':scope > .dx-tab');
  });
}
/* Das Gold trägt immer seine Beschriftung (Robert 06.12.2026 über den Oberchat: «The gold always carries its label, never an empty gold slab»): im Goldknopf
   liegt eine dunkle Abschrift aller Knöpfe der Leiste, jede genau an ihrem Platz. Sie wird mit derselben Form beschnitten wie das Gold (clip-path aus
   goldtropfen.js, unverändert), darum steht auf jedem Stück Gold die Schrift des Knopfs darunter, auch mitten im Fluss. Die Knöpfe selbst stehen in heller
   Schrift unter dem Gold. */
function goldSchrift(leiste, sel) {
  const z = leiste.querySelector(':scope > .li-zug'); if (!z) return;
  let s = z.querySelector(':scope > .li-zs');
  if (!s) {
    s = document.createElement('span'); s.className = 'li-zs'; z.append(s);
    const schieb = () => { const m = /translate3d\(\s*(-?[\d.]+)px,\s*(-?[\d.]+)px/.exec(z.style.transform); if (m) s.style.transform = `translate3d(${-m[1]}px,${-m[2]}px,0)`; };
    const ohneFokus = () => z.querySelectorAll(':scope > .nl-kopie:not([inert])').forEach(kopie => { kopie.inert = true; });
    ohneFokus();
    new MutationObserver(eintraege => {
      if (eintraege.some(e => e.type === 'attributes')) schieb();
      if (eintraege.some(e => e.type === 'childList')) ohneFokus();
    }).observe(z, { attributes: true, attributeFilter: ['style'], childList: true });
    z.liSchieb = schieb;
  }
  s.textContent = '';
  leiste.querySelectorAll(sel).forEach(k => {
    const cs = getComputedStyle(k), t = document.createElement('span');
    t.innerHTML = k.innerHTML;
    t.style.cssText = `left:${k.offsetLeft}px;top:${k.offsetTop}px;width:${k.offsetWidth}px;height:${k.offsetHeight}px;font-size:${cs.fontSize};font-weight:${cs.fontWeight};letter-spacing:${cs.letterSpacing};gap:${cs.gap}`;
    s.append(t);
  });
  z.liSchieb();
  /* TIDE 13.12.2026: die Abschrift wird neu gelegt, wenn ein Knopf seine Breite ändert. Die Sprachschicht übersetzt die Reiter erst nach dem Zeichnen
     («Logo & files» → «Logo & Dateien»); vorher stand die dunkle Schrift auf dem Gold an der englischen Stelle und lief über den Rand. */
  if (window.ResizeObserver && !leiste.liRO) {
    leiste.liRO = new ResizeObserver(() => { clearTimeout(leiste.liRT); leiste.liRT = setTimeout(() => { if (leiste.isConnected) goldSchrift(leiste, sel); }, 60); });
    leiste.querySelectorAll(sel).forEach(k => leiste.liRO.observe(k));
  }
}
addEventListener('resize', () => { clearTimeout(goldSchrift.u); goldSchrift.u = setTimeout(() => { $$('#ansicht .dx-tabs.li-mitzug').forEach(n => goldSchrift(n, ':scope > .dx-tab')); $$('#ansicht .li-wahl.li-mitzug').forEach(r => goldSchrift(r, ':scope > button')); }, 120); });
function adresse(h, ersetzen = false) {
  if (S.ausVerlauf || location.hash === h) return;
  const u = location.pathname + location.search + h;
  if (ersetzen) history.replaceState({ li: VERLAUF.pos, vor: VERLAUF.vor }, '', u);
  else { VERLAUF.vor = location.hash; VERLAUF.pos++; history.pushState({ li: VERLAUF.pos, vor: VERLAUF.vor }, '', u); }
}
/* Foto-Kennung aus der Adresse: jedes Zeichen ausser dem Schrägstrich, auch kodiert (livre-F55) */
const fotoAusHash = a => { const m = /^bilder\/([^/]+)$/.exec(a); if (!m) return null; try { return decodeURIComponent(m[1]); } catch (e) { return m[1]; } };
/* Prüfung 07.12.2026, livre-F23: eine Adresse, die es nicht gibt (altes Foto, Tippfehler), wird durch die gezeigte Ansicht ersetzt und gemeldet */
function unbekannteAdresse() {
  history.replaceState({ li: VERLAUF.pos, vor: VERLAUF.vor }, '', location.pathname + location.search + hashJetzt());
  melde(t('adresse_unbekannt'), true); zurueckKnopf();
}
function ausVerlauf(e) {
  const st = e && e.state, a = location.hash.slice(1), fk = fotoAusHash(a);
  if (st && typeof st.li === 'number') { VERLAUF.pos = st.li; VERLAUF.vor = st.vor == null ? null : st.vor; }
  else {   // von Hand geänderte Adresse: neuer Eintrag; führt sie ins Leere, geht der Browser einen Schritt zurück auf die gezeigte Ansicht
    if (fk != null ? !fotoVon(fk) : !ANSICHTEN.includes(a === '' ? 'start' : a)) { melde(t('adresse_unbekannt'), true); history.back(); return; }
    VERLAUF.vor = hashJetzt(); VERLAUF.pos++; history.replaceState({ li: VERLAUF.pos, vor: VERLAUF.vor }, '', location.href);
  }
  S.ausVerlauf = true;
  try {
    if (fk != null) { if (!fotoVon(fk)) return unbekannteAdresse(); if (fk !== S.foto) detail(fk); return; }
    const z = a === '' ? 'start' : a;
    if (!ANSICHTEN.includes(z)) return unbekannteAdresse();
    if (z === 'bilder' && S.foto && S.ansicht === 'bilder') zurueckZuFotos();
    else if (z !== S.ansicht || S.foto) gehe(z);
  } finally { S.ausVerlauf = false; zurueckKnopf(); }
}
function gehe(a, reiter = false) {
  // Die Seitenleiste ist schon bedienbar, während der Fundus noch lädt.
  if (!S.d) { adresse('#' + a, true); return; }
  if (S.fensterZu) { S.fensterZu(); S.fensterZu = null; }
  const war = S.ansicht, warFoto = S.foto;
  S.ansicht = a; S.foto = null;
  /* Ansicht wird nicht mehr gemerkt (Robert 05.12.2026: «es verstellt sich immer wieder alles zurück … und zwar in jedem Abschnitt») */
  adresse('#' + a);
  /* Ein Reiter im Kopf scrollt nie (Robert 06.12.2026 in Safari): die Reiterleiste bleibt unter dem Zeiger, nur der Inhalt wechselt.
     Ein Unterpunkt der Seitenleiste (reiter = 'leiste') öffnet die neue Ansicht oben (FLUESSIG.md Punkt 2, Robert 09:36): der Sprung geschieht sofort und
     unsichtbar zwischen dem Ausblenden der alten und dem Einkommen der neuen Ansicht (wechsle); Seitenleiste, Gold und aktiver Punkt stehen. */
  /* livre-F09 (09.12.2026): Browser-Zurück stellt die Ansicht sofort im Endzustand her, ohne Auftritte (Robert: «Bewegungen anpassen») */
  const tun = () => { kopf(); if (!$('#rand .r-unter')) rand(); zeichne(!!S.ausVerlauf); if (!reiter) scrollTo({ top: 0 }); };
  if (!reiter || (war === a && !warFoto)) { tun(); return; }
  zeigeWahl();
  wechsle(tun, reiter === 'leiste');
}
/* Reiterwechsel (Robert 06.12.2026 in Safari: Kachelwechsel kaputt; Oberchat: «never two views on top of each other», «feedback within 100 ms», «never scroll»):
   1. Sofort: der gewählte Reiter und der Eintrag der Seitenleiste gelten, das Gold fliesst los (goldtropfen.js unverändert).
   2. Der alte Inhalt blendet in 160 ms aus, die Reiterleiste bleibt stehen. Erst dann kommt die neue Ansicht mit allen ihren Auftritten.
   3. Jeder Kopf ist so hoch wie der höchste (kopfMass), darum steht die Reiterleiste in jeder Ansicht an derselben Stelle.
   Klickt man schnell weiter, fliesst nur das Gold weiter; gezeichnet wird am Ende die zuletzt gewählte Ansicht. Bei «weniger Bewegung» wechselt alles sofort. */
const WECHSEL_MS = 640, WECHSEL_KURVE = 'cubic-bezier(.32,.72,0,1)', WEG_MS = 160;
const wenigBewegung = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);
function zeigeWahl() {
  $$('#ansicht .dx-tabs .dx-tab[data-gehe]').forEach(x => { const an = x.dataset.gehe === S.ansicht; x.classList.toggle('dx-an', an); if (an) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
  unterMarke(); zugSetzen();
}
/* Flüssig (FLUESSIG.md Punkt 1, Robert 06.12.2026 über den Oberchat: kein Bild über 20 ms beim Umschalten):
   - Die neue Ansicht wird gebaut, während die alte ausblendet (vorbereiten: Aufbau, Wörter der Titel, Zeichen, Kopffoto entschlüsselt). Beim Umschalten wird sie
     nur eingesetzt; was Mass braucht (Reihen, Farbleisten), folgt im Bild danach, solange die Stücke noch unsichtbar auf ihren Auftritt warten.
   - Nur was im Bild steht, blendet in 160 ms aus; was ausserhalb liegt, ist sofort weg (keine eigene Ebene für Unsichtbares).
   - Kopf-Rahmen und Foto blenden nie nach Schwarz: das Kopffoto bleibt stehen, beim Umschalten liegt sein Abbild im neuen Kopf, das neue Foto blendet mit
     seinem Auftritt darüber, dann geht das alte (altesFoto). */
function wechsle(tun, oben = false) {
  if (wenigBewegung() || !document.documentElement.classList.contains('li-da')) { tun(); if (oben) scrollTo({ top: 0, behavior: 'instant' }); return; }
  if (oben) wechsle.oben = true;
  if (wechsle.uhr) return;
  const el = $('#ansicht'), nav = $('#ansicht .dx-tabs'), H = innerHeight;
  const weg = [];
  if (nav) { for (let n = nav; n && n.parentElement && n !== el; n = n.parentElement) [...n.parentElement.children].forEach(s => { if (s !== n) weg.push(s); }); }
  else weg.push(...el.children);
  const lage = weg.filter(x => !x.matches('.dx-wkb, .dx-hcol')).map(x => { const r = x.getBoundingClientRect(); return [x, r.bottom > 0 && r.top < H]; });
  lage.forEach(([x, sicht]) => x.classList.add(sicht ? 'li-weg' : 'li-weg-sofort'));
  /* Prüfung 07.12.2026, livre-F32: das Abbild des alten Kopffotos (17 berechnete Stilwerte je Foto) entsteht beim Klick, solange der Goldknopf noch nicht
     fliesst, und nicht mehr mitten in seiner Bewegung; das Kopffoto blendet beim Ausblenden nicht mit aus, das Abbild bleibt gleich */
  const alt = altesFotoMerken(el);
  requestAnimationFrame(() => setTimeout(vorbereiten, 0));
  wechsle.uhr = setTimeout(() => {
    wechsle.uhr = 0;
    if (wechsle.oben) { wechsle.oben = false; scrollTo({ top: 0, behavior: 'instant' }); }
    tun();
    altesFoto(el, alt);
  }, WEG_MS);
}
/* Neue Ansicht im Voraus bauen (ausserhalb des Dokuments): gilt nur, solange S.ansicht noch dieselbe ist */
const B_ANSICHT = () => ({ start, bilder, farben: farbenAnsicht, dateien, pruefung });
/* Aufbau in kleinen Schritten (je ein Schritt je Aufgabe, so verteilt er sich über mehrere Bilder): Aufbau, Auftritte markieren, Zeichen, Reihen, Fotos */
function vorratSchritte(a) {
  const v = { a, f: null, halte: [], w: innerWidth, zu: leisteIstZu(), n: 0 };
  v.schritte = [
    () => { kopfMass(); v.f = document.createElement('div'); v.f.innerHTML = B_ANSICHT()[a](); },
    () => markiere(v.f),
    () => zeichenEinsetzen(v.f),
    () => vorVerteilen(a, v.f),
    /* Kopffotos jetzt entschlüsseln, damit das Einsetzen sie nur zeigt (gehalten, solange der Vorrat steht) */
    () => { v.halte = [...v.f.querySelectorAll('.dx-wkb, .dx-hcf, .li-drop-foto')].map(x => /url\(["']?([^"')]+)/.exec(x.getAttribute('style') || '')).filter(Boolean).map(m => {
      const i = new Image(); i.decoding = 'async'; i.src = m[1]; if (i.decode) i.decode().catch(() => {}); return i; }); }
  ];
  return v;
}
const vorratFertig = v => v.n >= v.schritte.length;
function vorratSchritt(v) { if (!vorratFertig(v)) v.schritte[v.n++](); return vorratFertig(v); }
function vorratGanz(v) { while (!vorratFertig(v)) vorratSchritt(v); return v; }
/* Beim Klick: liegt die Ansicht im Vorrat, ist nichts zu tun; sonst wird sie während des Ausblendens Schritt für Schritt gebaut (zeichne holt den Rest) */
function vorbereiten() {
  const a = S.ansicht; if (S.foto || (S.bereit && S.bereit.a === a)) return;
  let v = VORRAT.get(a); VORRAT.delete(a);
  if (!v || v.w !== innerWidth || v.zu !== leisteIstZu()) v = vorratSchritte(a);
  S.bereit = v;
  const weiter = () => { if (S.bereit !== v) return; try { if (!vorratSchritt(v)) setTimeout(weiter, 0); } catch (e) { S.bereit = null; } };
  weiter();
}
/* Vorrat: die anderen Ansichten werden in ruhigen Momenten fertig gebaut (je eine, mit Abstand, nach dem Auftritt der jetzigen), damit ein Reiter oder ein
   Unterpunkt der Seitenleiste nur noch umschaltet. Neu bei anderer Fensterbreite oder ein- und ausgeklappter Seitenleiste. */
const VORRAT = new Map();
/* Prüfung 07.12.2026, livre-F39, F02 (Rest 09.12.2026): gebaut wird nur in echten Pausen des Browsers (requestIdleCallback, je Schritt mindestens 12 ms frei)
   und nie, solange Julie scrollt oder gerade gescrollt hat (500 ms); vorher lief jeder Schritt über einen festen Zeitgeber, auch mitten ins Scrollen. */
let ZULETZT_GESCROLLT = 0;
addEventListener('scroll', () => { ZULETZT_GESCROLLT = performance.now(); }, { passive: true });
addEventListener('wheel', () => { ZULETZT_GESCROLLT = performance.now(); }, { passive: true });
const inRuhe = (f, ms) => window.requestIdleCallback ? setTimeout(() => requestIdleCallback(f, { timeout: 4000 }), ms) : setTimeout(() => f(null), ms + 60);
function vorratPlanen(ms = 1800) {
  clearTimeout(vorratPlanen.u); vorratPlanen.n = (vorratPlanen.n || 0) + 1;
  const lauf = vorratPlanen.n;
  const weiter = frei => {
    if (lauf !== vorratPlanen.n) return;
    if (wechsle.uhr || document.hidden || performance.now() - ZULETZT_GESCROLLT < 500 || (frei && !frei.didTimeout && frei.timeRemaining() < 12)) { vorratPlanen.u = inRuhe(weiter, 300); return; }
    VORRAT.forEach((v, k) => { if (v.w !== innerWidth || v.zu !== leisteIstZu()) VORRAT.delete(k); });
    /* zuerst die Nachbarn der jetzigen Ansicht (die nächsten Reiter), dann die übrigen */
    const i = ANSICHTEN.indexOf(S.ansicht), reihe = ANSICHTEN.map((x, k) => [x, Math.min(Math.abs(k - i), ANSICHTEN.length - Math.abs(k - i))]).filter(x => x[1]).sort((p, q) => p[1] - q[1]).map(x => x[0]);
    const a = reihe.find(x => !VORRAT.has(x) || !vorratFertig(VORRAT.get(x))); if (!a) return;
    if (!VORRAT.has(a)) VORRAT.set(a, vorratSchritte(a));
    try { vorratSchritt(VORRAT.get(a)); } catch (e) { VORRAT.delete(a); return; }
    vorratPlanen.u = inRuhe(weiter, 60);
  };
  vorratPlanen.u = inRuhe(weiter, ms);
}
/* Altes Kopffoto: Lage und Aussehen (Bild, Rundung, Maske, Beschnitt, Drehung) als Abbild, das im neuen Kopf an derselben Stelle liegt */
const ABBILD = ['overflow', 'backgroundImage', 'backgroundSize', 'backgroundPosition', 'backgroundRepeat', 'backgroundColor', 'borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomLeftRadius', 'borderBottomRightRadius',
  'webkitMaskImage', 'maskImage', 'clipPath', 'transform', 'transformOrigin', 'boxShadow', 'rotate'];   // ruhendes Foto: ohne Deckkraft, Zoom und Unschärfe des Auftritts
function abbild(x, dx, dy) {
  const cs = getComputedStyle(x), d = document.createElement('i');
  let st = `position:absolute;left:${(x.offsetLeft + dx).toFixed(1)}px;top:${(x.offsetTop + dy).toFixed(1)}px;width:${x.offsetWidth}px;height:${x.offsetHeight}px;margin:0;display:block;`;
  ABBILD.forEach(k => { const v = cs[k]; if (v && v !== 'none' && v !== 'auto' && v !== 'normal') st += k.replace(/[A-Z]/g, m => '-' + m.toLowerCase()).replace(/^webkit/, '-webkit') + ':' + v + ';'; });
  d.style.cssText = st;
  return d;
}
function altesFotoMerken(el) {
  const k = el.querySelector(':scope > .li-kopf, :scope > .li-held'); if (!k) return null;
  const f = k.querySelector(':scope > .dx-wkb, :scope .dx-hcol'); if (!f || !f.offsetWidth) return null;
  const kr = k.getBoundingClientRect(), fr = f.getBoundingClientRect();
  const imKopf = f.offsetParent === k, box = abbild(f, imKopf ? 0 : fr.left - kr.left - f.offsetLeft, imKopf ? 0 : fr.top - kr.top - f.offsetTop);
  /* Spalten der Übersicht: jede Kachel mit ihrer Lage und Drehung im Abbild der Spalte */
  if (f.matches('.dx-hcol')) [...f.children].filter(c => c.matches('.dx-hcf')).forEach(c => box.appendChild(abbild(c, 0, 0)));
  box.className = 'li-altfoto'; box.setAttribute('aria-hidden', 'true');
  return { box, w: k.offsetWidth };
}
/* Erst schreiben, dann messen (Vorgehen Visitors, Schritt 6): das Abbild wird ohne Messung eingesetzt; ob der neue Kopf gleich breit ist, wird im nächsten Bild
   geprüft (bis dahin liegt das Abbild unter dem neuen Foto, das noch auf seinen Auftritt wartet) */
function altesFoto(el, alt) {
  if (!alt) return;
  const k = el.querySelector(':scope > .li-kopf, :scope > .li-held'); if (!k) return;
  const box = alt.box;
  k.classList.add('li-kreuz'); k.prepend(box);
  requestAnimationFrame(() => { if (Math.abs(k.offsetWidth - alt.w) > 2) { box.remove(); if (!k.querySelector('.li-altfoto')) k.classList.remove('li-kreuz'); return; }
    requestAnimationFrame(() => { box.classList.add('li-altfoto--weg'); }); });
  setTimeout(() => { box.remove(); if (!k.querySelector('.li-altfoto')) k.classList.remove('li-kreuz'); }, 1500);
}
/* Kopfhöhe aller Ansichten gleich: die fünf Köpfe werden unsichtbar neben der Ansicht gebaut und gemessen, der höchste gilt für alle (--li-kopfh).
   Neu bei jeder Breite und sobald die Schriften geladen sind. */
function kopfMass() {
  const el = $('#ansicht'); if (!el || !S.d) return;
  const w = el.clientWidth; if (!w || kopfMass.w === w) return;
  const B = { start, bilder, farben: farbenAnsicht, dateien, pruefung };
  const mass = document.createElement('div'); mass.className = 'li-ansicht li-mass'; mass.setAttribute('aria-hidden', 'true');
  mass.style.cssText = `position:absolute;left:0;top:0;width:${w}px;visibility:hidden;pointer-events:none;z-index:-1;display:block`;
  const vorher = S.ansicht;
  try {
    for (const a of ANSICHTEN) { S.ansicht = a; const tp = document.createElement('template'); tp.innerHTML = B[a](); const k = tp.content.querySelector('.li-held, .li-kopf'); if (k) mass.append(k); }
  } catch (e) { /* ohne Mass bleibt jeder Kopf so hoch wie sein Inhalt */ } finally { S.ansicht = vorher; }
  const lang = [...Object.values(WZ_NAME), ...ANSICHTEN.map(a => t(a))].reduce((m, s) => s.length > m.length ? s : m, '');
  mass.querySelectorAll('[data-zk]').forEach(b => { b.hidden = false; b.querySelector('span').textContent = 'Back to ' + lang; });
  el.parentElement.append(mass);
  let h = 0; [...mass.children].forEach(k => { h = Math.max(h, k.offsetHeight); });
  /* Reiterleiste der Übersicht genau dort, wo sie in den anderen Ansichten steht (gleich weit links, gleich breit, gleich weit über der Unterkante) */
  const ks = mass.querySelector('.li-held'), kb = mass.querySelector('.li-kopf'), ns = ks && ks.querySelector('.dx-tabs'), nb = kb && kb.querySelector('.dx-tabs');
  if (ns && nb) {
    const rs = ks.getBoundingClientRect(), rb = kb.getBoundingClientRect(), qs = ns.getBoundingClientRect(), qb = nb.getBoundingClientRect();
    const fuss = parseFloat(getComputedStyle(ns.parentElement).paddingBottom) + parseFloat(getComputedStyle(ks).borderBottomWidth);
    el.style.setProperty('--li-tabdx', ((qb.left - rb.left) - (qs.left - rs.left)).toFixed(2) + 'px');
    el.style.setProperty('--li-tabw', qb.width.toFixed(2) + 'px');
    el.style.setProperty('--li-tabdu', (rb.bottom - qb.bottom - fuss).toFixed(2) + 'px');
  }
  el.parentElement.removeChild(mass);
  if (h) { el.style.setProperty('--li-kopfh', h + 'px'); kopfMass.w = w; }
}
addEventListener('resize', () => { clearTimeout(kopfMass.u); kopfMass.u = setTimeout(() => { kopfMass.w = 0; kopfMass(); }, 80); });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { kopfMass.w = 0; kopfMass(); });
/* Firefox-Durchgang 10.12.2026: In Firefox meldet document.fonts.ready «fertig», bevor die Schrift des Titels überhaupt angefragt ist; das Mass kam
   36 px zu klein (756 statt 792 px bei 390), die Reiterleiste sprang beim Wechsel um 24 bis 40 px. Jede fertig geladene Schrift misst einmal nach. */
if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { kopfMass.w = 0; kopfMass(); });
/* Prüfung 07.12.2026, livre-F04, F38 (Rest 09.12.2026): das Fotoraster gleitet nicht mehr auf seine neue Höhe. Der Übergang auf height liess die Seite
   640 ms lang in jedem Bild neu setzen und neu malen (Chromium 5 bis 10 Bilder über 50 ms). Die neue Höhe gilt sofort; die alten Fotos blenden aus, die
   neuen kommen mit ihren Auftritten wie bisher. */

/* Startfoto je Ansicht (Kopf rechts, wkopf der Vorlage); bereit() wartet darauf */
const SB_FOTO = LI_F.buehne || {};
/* Prüfung 07.12.2026, livre-F27 (livre-032, höchstens doppelte Anzeigegrösse): am Handy ist das Kopffoto rund 370 px breit, dort die 800er-Fassung statt 1200 */
const KOPF_N = () => innerWidth <= 600 ? 800 : 1200;
const buehneVon = a => fassung(fotoVon(SB_FOTO[a] || LI_F.buehneSonst) || (S.d && S.d.fotos[0]), a === 'start' ? 800 : KOPF_N()) || ((window.WO_HAUS && WO_HAUS.foto) || '');
/* Kopf einer Ansicht (wkopf klein der Vorlage, Bild rechts, Reiter unten) */
function titel(ansicht, h1, satz, kn = '', foto = '', deutsch = false) {
  return `<header class="dx-wkopf dx-p dx-klein li-kopf" data-r><div class="dx-wkb" style="background-image:url('${esc(cssUrl(foto || buehneVon(ansicht)))}')"></div>
    <div class="dx-wki"><div class="dx-mono">${ic('buch', 'mi')}${esc(NAMEN.marke || 'Brand book')} · ${esc(t(ansicht))}${zk()}</div><h2>${esc(h1)}</h2><p${deutsch ? ' data-sprache-nicht' : ''}>${esc(satz)}</p>
    ${kn ? `<div class="dx-wkst">${kn}</div>` : ''}</div>${reiter()}</header>`;
}

function teile(s) { const i = s.lastIndexOf(' '); return i > 0 ? [s.slice(0, i), s.slice(i + 1)] : [s]; }

function zeichne(still = false) {
  clearTimeout(bilderLeben.uhr);
  clearTimeout(wechsle.uhr);
  wechsle.uhr = 0; wechsle.oben = false;
  if (S.mehrIO) S.mehrIO.disconnect();
  const el = $('#ansicht');
  const a = S.ansicht;
  if (a === 'bilder' && S.foto && fotoVon(S.foto)) return detail(S.foto, still);
  S.foto = null;
  /* Jede Ansicht spielt ihre Auftritte bei jedem Besuch (Robert 06.12.2026, Oberchat: «Every view replays its entrance animations on every visit») */
  let fertig = null;
  if (S.bereit && S.bereit.a === a && !still) { try { fertig = vorratGanz(S.bereit).f; } catch (e) { fertig = null; } }
  S.bereit = null;
  /* Vorbereitet: die Reiterleiste bleibt dieselbe (mit dem Gold mitten im Fluss und seiner Beschriftung), sie wechselt nur in den neuen Kopf */
  const altNav = fertig ? el.querySelector('.dx-tabs.li-mitzug') : null;
  if (fertig) {
    el.replaceChildren(...fertig.childNodes);
    const neuNav = el.querySelector('.dx-tabs');
    if (altNav && neuNav && altNav.children.length === neuNav.children.length + 1) neuNav.replaceWith(altNav); else altNav && (altNav.__weg = 1);
  } else { kopfMass(); el.innerHTML = B_ANSICHT()[a](); }
  palRuhe(el);
  if (!fertig && (!window.LIVRE_BEREIT || S.ausVerlauf)) spaeter(el);
  if (a === 'bilder') bilderLeben(); else if (a === 'dateien') dateienLeben(); else if (a === 'pruefung') pruefungLeben(); else startLeben();
  binde(el, !!fertig);
  auftritte(el, still);
  if (fertig && altNav && !altNav.__weg) fernRuhe(el);
  zurueckKnopf(); unterMarke();
  if (fertig && altNav && !altNav.__weg) requestAnimationFrame(() => { if (S.ansicht === a) { ordneAlle(true); paletteAlle(true); fotokante(); wahlGold(); } });
  else { zugSetzen(); ordneAlle(); paletteAlle(); fotokante(); }
  palWach(el);
  if (!still && S.d) vorratPlanen();
}
/* livre-F05, F03, F09 (09.12.2026): Die Karten der Farbleisten kosteten in WebKit beim Laden und beim Einsetzen einer Ansicht ein Bild über 50 ms (Stil und
   Satz aller Karten, auch weit unter dem Fenster, auch mit content-visibility). Farbleisten weiter als anderthalb Fensterhöhen unter dem Bild bekommen ihre
   Karten darum erst, wenn sie bis auf anderthalb Fensterhöhen herankommen, spätestens nacheinander in Ruhepausen nach den Auftritten. Im Bild sieht man das nie. */
/* livre-F05, F09 (09.12.2026, Robert: «Bewegungen anpassen»): Beim Laden und beim Browser-Zurück kam die ganze Ansicht in einem Bild (WebKit 52–82 ms).
   Die ersten drei Blöcke (Kopf und was im Fenster steht) kommen im ersten Bild, die Blöcke darunter je einer pro Bild danach; sie liegen unter dem Fenster.
   Raster und Farbleisten ordnen sich beim Erscheinen nach ihrer Breite. */
function spaeter(el) {
  const rest = [...el.children].slice(3).filter(x => !x.matches('.dx-tabs, .dx-wkopf'));
  if (!rest.length) return;
  rest.forEach(x => x.classList.add('li-spaeter'));
  const los = () => { const x = rest.shift(); if (!x) { ordneAlle(true); paletteBald(); return; } x.classList.remove('li-spaeter'); if (x.querySelector('[data-ordne]') || x.matches('[data-ordne]')) ordneAlle(true); requestAnimationFrame(los); };
  requestAnimationFrame(() => requestAnimationFrame(los));
}
function palRuhe(el) { if (window.IntersectionObserver) el.querySelectorAll('[data-palette]').forEach(x => x.classList.add('pal-ruht')); }
function palWach(el) {
  const alle = [...el.querySelectorAll('[data-palette].pal-ruht')]; if (!alle.length) return;
  const H = innerHeight, wach = x => { x.classList.remove('pal-ruht'); paletteBald(); };
  const ruht = alle.filter(x => { const r = x.getBoundingClientRect(); if (r.height && r.top < H * 1.5) { wach(x); return false; } return true; });
  if (palWach.io) palWach.io.disconnect();
  if (!ruht.length) return;
  const io = palWach.io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); wach(e.target); } }), { rootMargin: '150% 0px 150% 0px' });
  ruht.forEach(x => io.observe(x));
  const ruhe = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 1500 }) : f => setTimeout(f, 200);
  setTimeout(function naechste() { if (palWach.io !== io) return; const x = ruht.find(y => y.isConnected && y.classList.contains('pal-ruht')); if (!x) return;
    ruhe(() => { if (palWach.io !== io) return; io.unobserve(x); wach(x); setTimeout(naechste, 120); }); }, 1600);
}
/* livre-F03, F09, F06 (09.12.2026): Beim Einsetzen einer Ansicht zeichnete der Browser im selben Bild auch alles weit unterhalb des Fensters (Spur Photos →
   Colours: 41 ms Rastern, ein Bild 58–111 ms). Blöcke, die mehr als anderthalb Fensterhöhen tiefer beginnen, ruhen darum beim Einsetzen (content-visibility:auto
   mit ihrer gemessenen Höhe) und werden ganz normal, sobald sie bis auf eine Fensterhöhe ans Bild kommen, spätestens nach den Auftritten in Ruhepausen. Im Bild sieht man sie nur ohne diese Regel, Aussehen
   und Auftritte bleiben gleich; beim Klappen der Seitenleiste werden ruhende Blöcke nicht jedes Bild neu ausgelegt. */
function fernRuhe(el) {
  if (!('contentVisibility' in document.documentElement.style) || !window.IntersectionObserver) return;
  if (fernRuhe.io) fernRuhe.io.disconnect();
  const H = innerHeight, oben = el.getBoundingClientRect().top;
  const fern = [...el.children].filter(x => { const top = oben + x.offsetTop, h = x.offsetHeight;
    if (!(top > H * 1.5 && h > 0) || x.matches('.dx-tabs, .dx-wkopf, .li-held')) return false;
    x.style.containIntrinsicSize = `auto ${x.offsetWidth}px auto ${h}px`; x.style.contentVisibility = 'auto'; return true; });
  if (!fern.length) return;
  const frei = x => { x.style.contentVisibility = ''; x.style.containIntrinsicSize = ''; };
  /* Im nächsten Bild ordnen ordneAlle/paletteAlle Reihen und Farbleisten, das ändert die Höhen: im Bild danach bekommt jeder ruhende Block seine neue Höhe
     (Unterkante des letzten Stücks; der Block bleibt dabei ruhend, ein kurzes Aufheben liess Chromium alles zeichnen). Dann wacht ein Beobachter, wann ein Block ans Bild kommt. */
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (!fern[0].isConnected) return;
    fern.forEach(x => { if (x.style.contentVisibility !== 'auto') return; const k = x.lastElementChild; if (!k) return;
      const r = x.getBoundingClientRect(), cs = getComputedStyle(x);
      const h = Math.round(k.getBoundingClientRect().bottom - r.top + parseFloat(getComputedStyle(k).marginBottom || 0) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderBottomWidth));
      if (h > 0) x.style.containIntrinsicSize = `auto ${Math.round(r.width)}px auto ${h}px`; });
    const io = fernRuhe.io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); frei(e.target); } }), { rootMargin: '100% 0px 100% 0px' });
    fern.forEach(x => io.observe(x));
    /* Nach den Auftritten (1,6 s) werden die übrigen Blöcke in Ruhepausen einzeln normal, damit späteres Scrollen nichts mehr auslegen muss */
    const ruhe = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 1500 }) : f => setTimeout(f, 200);
    setTimeout(function naechster() { if (fernRuhe.io !== io) return; const x = fern.find(y => y.isConnected && y.style.contentVisibility === 'auto'); if (!x) return;
      ruhe(() => { if (fernRuhe.io !== io) return; io.unobserve(x); frei(x); setTimeout(naechster, 120); }); }, 1600);
  }));
}
/* Reiterleiste über dem Foto deckend (Robert 05.12.2026, Prüfpunkt 45: «Ab dem Moment und erst ab dem Moment, wo diese Leiste in das Bild reinragt …
   nicht mehr transparent»). Berichtigt 05.12.2026: die deckende Fläche folgt der Form des Fotos («mit der Rundung des Bildes»), kein senkrechter Schnitt.
   Darum liegt sie als eigene Ebene (.li-deck) IM Foto (Kopf: .dx-wkb, Übersicht: jede Kachel .dx-hcf), genau unter der Leiste und mit deren Rundung;
   das Foto beschneidet sie selbst (Rundung, Verlauf, Drehung der Kacheln). Die Lage wird über drei Messpunkte im Foto zurückgerechnet, so stimmt sie auch
   bei gedrehten und gerade zoomenden Kacheln. Neu bei jeder Ansicht, jeder Grösse, beim Ein- und Ausklappen der Seitenleiste und während der Zoombewegung. */
function fotokante() {
  $$('#ansicht .dx-tabs').forEach(nav => {
    const kopf = nav.closest('.li-kopf, .li-held'); if (!kopf) return;
    const n = nav.getBoundingClientRect(), rad = parseFloat(getComputedStyle(nav).borderTopLeftRadius) || 0;
    $$('.dx-wkb, .dx-hcf', kopf).forEach(f => kanteIn(f, n));
  });
}
/* Ohne Kasten um die Leiste (Robert 05.12.2026, Vorlage Print & feed f7993232): das Foto steht ganz, mit runder Kante unten, und endet 20 px über den Reitern
   (am Handy 14 px). Die Oberkante der Leiste wird in die Lage des (gedrehten, zoomenden) Fotos umgerechnet; das Foto wird unten parallel zu seiner eigenen
   Kante gekürzt (clip-path inset mit Rundung), so dass seine tiefste Ecke den Abstand hält. */
function kanteIn(f, n) {
  if (!f.querySelector(':scope > .li-pp')) f.insertAdjacentHTML('beforeend', '<i class="li-pp"></i><i class="li-pp" style="left:100%"></i><i class="li-pp" style="top:100%"></i>');
  const fr = f.getBoundingClientRect(), W = f.clientWidth, H = f.clientHeight;
  const ab = innerWidth <= 760 ? 14 : 20;
  const drin = W && H && fr.left < n.right && fr.right > n.left && fr.bottom > n.top - ab && n.width > 0;
  const leer = () => { if (f.style.clipPath) f.style.clipPath = ''; if (f.classList.contains('li-kz')) { f.classList.remove('li-kz'); f.style.removeProperty('--kz0'); f.style.removeProperty('--kz1'); } };
  if (!drin) { leer(); return; }
  const [p0, px, py] = $$(':scope > .li-pp', f).map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top]; });
  const a = (px[0] - p0[0]) / W, b = (px[1] - p0[1]) / W, c = (py[0] - p0[0]) / H, e = (py[1] - p0[1]) / H, det = a * e - b * c;
  if (Math.abs(det) < 1e-6) return;
  const lok = (sx, sy) => { const dx = sx - p0[0], dy = sy - p0[1]; return [(e * dx - c * dy) / det, (-b * dx + a * dy) / det]; };
  const L1 = lok(fr.left - 200, n.top), L2 = lok(fr.right + 200, n.top), m = (L2[1] - L1[1]) / ((L2[0] - L1[0]) || 1e-6);
  const y0 = L1[1] + (0 - L1[0]) * m, yW = L1[1] + (W - L1[0]) * m, schritt = Math.hypot(a, b) || 1;
  /* Prüfung 07.12.2026, livre-F31, F03: einmal messen statt 2,8 s lang in jedem Bild. Der Zoom des Auftritts (wk-bild, scale 1,15 → 1 um die Mitte) staucht
     die Lage der Leiste im Foto um 1/scale zur Mitte hin; daraus folgen der Beschnitt in Ruhe (--kz1) und am Anfang des Zooms (--kz0). Die Animation wk-kante
     (look-werkzeug.css) läuft mit derselben Dauer, Kurve und Verzögerung wie der Zoom, ohne Skript. */
  const sk = parseFloat(getComputedStyle(f).scale) || 1;
  const b1 = H / 2 + (Math.min(y0, yW) - ab / schritt - H / 2) * sk;
  if (b1 >= H) { leer(); return; }
  const b0 = H / 2 + (b1 - H / 2) / 1.15;
  const rund = parseFloat(getComputedStyle(f).borderTopLeftRadius) || 18;
  const kz = bb => `inset(0 0 ${Math.min(H, H - Math.max(0, bb)).toFixed(1)}px 0 round ${rund}px)`;
  f.style.setProperty('--kz0', kz(b0)); f.style.setProperty('--kz1', kz(b1)); f.style.clipPath = kz(b1); f.classList.add('li-kz');
}
function deckeIn(f, n, rad) {
  let d = f.querySelector(':scope > .li-deck');
  if (!d) { f.insertAdjacentHTML('beforeend', '<i class="li-deck" aria-hidden="true"></i><i class="li-pp"></i><i class="li-pp" style="left:100%"></i><i class="li-pp" style="top:100%"></i>'); d = f.querySelector(':scope > .li-deck'); }
  const fr = f.getBoundingClientRect(), W = f.clientWidth, H = f.clientHeight;
  const drin = W && H && fr.left < n.right && fr.right > n.left && fr.top < n.bottom && fr.bottom > n.top && n.width > 0;
  d.hidden = !drin; if (!drin) return;
  const [p0, px, py] = $$(':scope > .li-pp', f).map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top]; });
  /* Abbildung Foto → Bildschirm: Spalten (px − p0) / W und (py − p0) / H; die Ebene braucht die Umkehrung, angesetzt an der linken oberen Ecke der Leiste */
  const a = (px[0] - p0[0]) / W, b = (px[1] - p0[1]) / W, c = (py[0] - p0[0]) / H, e = (py[1] - p0[1]) / H, det = a * e - b * c;
  if (Math.abs(det) < 1e-6) { d.hidden = true; return; }
  const ia = e / det, ib = -b / det, ic = -c / det, id = a / det, tx = n.left - p0[0], ty = n.top - p0[1];
  d.style.cssText = `width:${n.width.toFixed(1)}px;height:${n.height.toFixed(1)}px;border-radius:${rad}px;transform:matrix(${[ia, ib, ic, id, ia * tx + ic * ty, ib * tx + id * ty].map(x => +x.toFixed(5)).join(',')})`;
}
/* Prüfung 07.12.2026, livre-F31, F33, F06: einmal je Ansicht messen (im nächsten Bild, mehrere Aufrufe zählen als einer); bei Grössenänderung (Fenster,
   Seitenleiste ein- und ausklappen) erst, wenn die Breite steht. Die Höhe des Kopffotos bleibt beim Klappen gleich, darum stimmt der Beschnitt auch währenddessen. */
function fotokanteEine() { cancelAnimationFrame(fotokanteEine.r); fotokanteEine.r = requestAnimationFrame(() => fotokante()); }
const fotokanteSpaeter = () => { clearTimeout(fotokanteSpaeter.u); fotokanteSpaeter.u = setTimeout(fotokanteEine, 120); };
addEventListener('resize', fotokanteSpaeter);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => fotokante());
/* Gemeinsame Knöpfe jeder Ansicht: Reiter, Foto öffnen, Farbe kopieren, Datei holen, alle Dateien */
function binde(el, zeichenDa = false) {
  $$('[data-gehe]', el).forEach(b => b.onclick = e => { e.preventDefault(); gehe(b.dataset.gehe, !!b.closest('.dx-tabs')); });
  $$('[data-foto]', el).forEach(b => b.onclick = e => { e.preventDefault(); detail(b.dataset.foto); });
  $$('[data-kopie]', el).forEach(b => b.onclick = e => { const w = e.target.closest('[data-kopie-w]'); kopiere(w ? w.dataset.kopieW : b.dataset.kopie, b); });
  $$('[data-datei]', el).forEach(a => a.onclick = async e => {
    e.preventDefault(); if (a.dataset.laeuft) return; a.dataset.laeuft = '1';
    try { speichereBlob(await eineDatei(a.dataset.datei, { zeichen: a.dataset.z, v: a.dataset.v, fmt: a.dataset.fmt }), DATEINAME(a)); }
    catch (x) { dateiFehler(); }
    finally { delete a.dataset.laeuft; }
  });
  $$('[data-zip-alle]', el).forEach(z => z.onclick = e => { e.preventDefault(); zipAlle(z); });
  if (!zeichenDa) zeichenEinsetzen();
}

/* Auftritte nach TEMPO.md (Oberchat 06.12.2026, nach Robert: «… das passiert alles zu schnell») mit Wiederkehr beim Scrollen (wiederkehr.js, unverändert aus
   der gemeinsamen Vorlage kopiert; Robert 06.12.2026: «Ich will, dass es in beide Richtungen immer wieder passiert. Egal wie oft ich hoch oder runter scrolle.
   auf allen seiten.»). Jedes Stück spielt, sobald es ins Bild kommt, nach unten und nach oben; ganz aus dem Bild (160 px jenseits des Rands) geht es ohne
   Übergang auf den Anfang zurück. Richtung des Scrollens in --wk-dir (1 von unten, -1 von oben), Staffel 110 ms (--i bis 7). Beim ersten Zeigen einer Ansicht
   kommt alles von unten. Klassen: wk (beobachtet, vor dem Auftritt unsichtbar), da (spielt), wk-kl (kleine Karte), wk-b (Unschärfe, nur kleine Karten, höchstens acht zugleich), steht (still gezeigt).
   Titel rollen Wort für Wort aus der Maske, je Zeile 110 ms, je Wort 45 ms. Seitenleiste, Reiterleiste und Goldknopf bewegen sich nie. Werte in look-werkzeug.css. */
const RUHIG = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const FD = [
  ['t', '.li-kopf .dx-wki > h2, .li-held .dx-ghi > h2, .dx-stitel h3'],
  ['a', '.li-kopf .dx-wki > .dx-mono, .li-kopf .dx-wki > p, .li-kopf .dx-wki > .dx-wkst, .li-held .dx-ghi > .dx-mono, .li-held .dx-ghi > .dx-ghs, .li-held .dx-ghi > .dx-wkst, .dx-stitel .dx-mono, .dx-stitel .li-stsatz'],
  ['z', '.li-kopf .dx-wkb, .li-held .dx-hcf'],
  ['k', '.dx-stitel .dx-snr']
];
const UNSCHARF = new Set(), BEOBACHTET = new Map();
/* Staffel der Auftritte (FLUESSIG.md Punkt 1: höchstens etwa 8 Stücke beginnen im selben Bild, der Rest gestaffelt): je Bild beginnen höchstens STAFFEL_N
   Stücke ihren Auftritt (ihre Ebene wird dann gemalt), die übrigen im nächsten Bild. Tempo und Verzögerung der Auftritte bleiben wie in TEMPO.md. */
const STAFFEL_N = 8, STAFFEL = [];
function staffel() {
  STAFFEL.uhr = 0;
  const budget = innerWidth * innerHeight * .5;
  for (let k = 0, f = 0; k < STAFFEL_N && STAFFEL.length;) {
    const el = STAFFEL[0]; if (!el.__wkq) { STAFFEL.shift(); continue; }
    if (k && f + el.__wkf > budget) break;
    STAFFEL.shift(); el.__wkq = 0; el.classList.add('da'); k++; f += el.__wkf;
  }
  if (STAFFEL.length) STAFFEL.uhr = requestAnimationFrame(staffel);
}
const WK = window.Wiederkehr ? Wiederkehr({
  an(el, dir, i, sofort) {   /* sofort: liegt beim Laden ausserhalb des Bilds, steht ohne Staffel gleich fertig (Oberchat 17.12.2026) */
    if (performance.now() - (BEOBACHTET.get(el) || 0) < 600) dir = 1;
    /* Prüfung 07.12.2026, livre-F35, F02: Grösse zuerst lesen und je Stück und Fensterbreite merken; bisher wurde erst geschrieben (--wk-dir, Klassen) und
       dann offsetWidth/offsetHeight gelesen, das erzwang bei jedem Auftritt beim Scrollen ein neues Layout. Kacheln ändern ihre Grösse nur mit dem Fenster. */
    if (!el.__wkm || el.__wkm[2] !== innerWidth || el.__wkm[3] !== leisteIstZu()) el.__wkm = [el.offsetWidth, el.offsetHeight, innerWidth, leisteIstZu()];
    const [ow, oh] = el.__wkm;
    /* Die grosse Überschrift im Kopf ohne Wartezeit (Robert 06.12.2026: «… brauchen die großen Überschriften immer einen Moment zu lange»): kein Platz in der
       Staffel (--i 0); Richtung, Weg aus der Maske, Dauer, 110 ms je Zeile und 45 ms je Wort bleiben (TEMPO.md) */
    const imKopf = !!el.closest('.li-kopf, .li-held');
    el.style.setProperty('--wk-dir', dir); el.style.setProperty('--i', imKopf && el.hasAttribute('data-fd-t') ? 0 : i);
    if (el.classList.contains('wk-still')) { el.classList.remove('wk-still'); el.classList.add('da', 'steht'); return; }
    if (el.hasAttribute('data-fd-t')) fdZeilen(el);
    el.classList.remove('wk-b', 'steht');
    /* Unschärfe nur auf kleinen Karten (LEISTUNG.md Regel 12: nie auf grossen Fotos oder ganzen Tafeln, höchstens acht zugleich) */
    el.__wkf = ow * Math.min(oh, innerHeight);
    /* livre-F05, F09 (09.12.2026, Robert: «Bewegungen anpassen»): keine Unschärfe mehr im Auftritt; filter:blur malte WebKit in jedem Bild neu (Laden und
       Browser-Zurück je ein Bild über 50 ms). Die Karten kommen mit opacity, Weg und Grösse wie bisher; im Stillstand gleich. */
    if (false && el.hasAttribute('data-r') && ow * oh < innerWidth * innerHeight * .2) { UNSCHARF.forEach(x => { if (!x.isConnected) UNSCHARF.delete(x); }); if (UNSCHARF.size < 8) { UNSCHARF.add(el); el.classList.add('wk-b'); } }
    /* Stücke des Kopfs warten nie in der Schlange «höchstens 8 Starts je Bild»: sie beginnen im ersten Bild der neuen Ansicht */
    if (sofort) { el.__wkq = 0; el.classList.add('da', 'steht'); return; }   /* steht: ohne Auftritt, auch was der Browser erst beim Hereinscrollen zeichnet (Farbfüllung) */
    if (imKopf) { el.__wkq = 0; el.classList.add('da'); return; }
    el.__wkq = 1; STAFFEL.push(el);
    if (!STAFFEL.uhr) staffel();
  },
  aus(el) { el.__wkq = 0; el.classList.remove('da', 'steht', 'wk-still', 'wk-b'); UNSCHARF.delete(el); }
}) : null;
/* die Unschärfe zählt nur, solange sie läuft */
addEventListener('animationend', e => { if (e.animationName === 'wk-karte-b' || e.animationName === 'wk-foto-b') UNSCHARF.delete(e.target); });
function fdWoerter(el) {
  const gehe = k => [...k.childNodes].forEach(n => {
    if (n.nodeType === 1) { if (!/^(svg|i|img)$/i.test(n.tagName)) gehe(n); return; }
    if (n.nodeType !== 3 || !n.nodeValue.trim()) return;
    const f = document.createDocumentFragment();
    /* KINILAW 11.12.2026: erst übersetzen (sprache.js), dann in Wörter teilen; sonst übersetzte die Sprachschicht jedes Wort einzeln («Marke book»).
       Lange Wörter der Hausdatei (LI.trenn) bekommen eine weiche Trennstelle für die grossen Titel. */
    const roh = (window.HAUS_T && !(n.parentNode.closest && n.parentNode.closest('[data-sprache-nicht]'))) ? window.HAUS_T(n.nodeValue) : n.nodeValue;
    roh.replace(/\S+/g, w => (LI.trenn || {})[w] || w).split(/(\s+)/).forEach(x => {
      if (!x) return;
      if (/^\s+$/.test(x)) { f.appendChild(document.createTextNode(x)); return; }
      const m = document.createElement('span'), i = document.createElement('span');
      m.className = 'fd-w'; m.setAttribute('data-sprache-nicht', ''); i.textContent = x; m.appendChild(i); f.appendChild(m);   // schon übersetzt (KINILAW)
    });
    n.parentNode.replaceChild(f, n);
  });
  gehe(el);
}
/* Zeile und Platz in der Zeile je Wort, gemessen beim Auftritt (die Breite kann sich seit dem letzten Mal geändert haben) */
function fdZeilen(el) {
  let oben = null, z = -1, w = 0;
  $$('.fd-w', el).forEach(m => { const y = m.offsetTop; if (oben === null || Math.abs(y - oben) > 4) { oben = y; z++; w = 0; } m.firstChild.style.setProperty('--z', Math.min(z, 7)); m.firstChild.style.setProperty('--w', Math.min(w++, 10)); });
}
/* Stücke mit Auftritt markieren (Klasse wk, Wörter der Titel); geht auch für eine vorbereitete Ansicht ausserhalb des Dokuments */
function markiere(r) {
  $$('[data-r]', r).forEach(x => { if (!x.matches('.li-kopf, .li-held')) x.classList.add('wk'); });
  /* Stücke mit Foto (Oberchat 06.12.2026, Robert: «Die Bilder … erscheinen aus dem Nichts, überblenden sich»): Fotos sind ab dem ersten Bild voll sichtbar. Die
     Karte kommt mit demselben Weg, Mass, Unschärfe und derselben Dauer, nur ohne Einblenden; das Foto darin zoomt wie bisher (look-werkzeug.css wk-foto). */
  $$('[data-r]', r).forEach(x => { if (x.classList.contains('wk') && x.querySelector(wkFoto())) fotoKarte(x); });
  FD.forEach(([k, sel]) => $$(sel, r).forEach(el => {
    if (el.hasAttribute('data-fd-' + k)) return;
    el.setAttribute('data-fd-' + k, '');
    if (k === 't' && !RUHIG()) fdWoerter(el);
    el.classList.add('wk');
  }));
}
/* Was als Foto zählt: Bilder, Logos (blob) und Fotos als Hintergrund. Fotos und Logos, die erst nach dem Markieren eingesetzt werden (Logos aus dem Fundus,
   Vorschauen), machen ihre Karte beim Einsetzen zur Fotokarte. */
function wkFoto() { return 'img, .dx-bdm, .dx-muster, .li-drop-foto, [style*="background-image"]'; }
new MutationObserver(l => l.forEach(m => { if (m.type === 'attributes') { if (m.target.decode && m.target.src) m.target.decode().catch(() => {}); return; } m.addedNodes.forEach(n => {
  if (n.nodeType !== 1) return;
  /* eingesetzte Bilder (Logos aus dem Fundus, Vorschauen) gleich dekodieren, damit sie beim Hereinscrollen fertig sind (fluss.js: späte Bilder) */
  (n.tagName === 'IMG' ? [n] : n.querySelectorAll ? n.querySelectorAll('img') : []).forEach(i => { if (i.decode) i.decode().catch(() => {}); });
  const k = n.closest('.wk[data-r]:not(.wk-foto)');
  if (k && (n.matches(wkFoto()) || n.querySelector(wkFoto()))) fotoKarte(k);
}); })).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
/* Fotokarte (Klarstellung des Oberchats 06.12.2026): Das Foto ist ab dem ersten Bild voll sichtbar, sitzt an seinem Platz in der Karte und zoomt nur. Die Karte
   steigt mit Weg und Mass wie bisher, Einblenden und Unschärfe laufen auf den Teilen ohne Foto (Text, Knöpfe; Klasse wk-teil), mit gleicher Dauer. */
function fotoKarte(k) {
  k.classList.add('wk-foto');
  [...k.children].forEach(c => c.classList.toggle('wk-teil', !(c.matches(wkFoto()) || c.querySelector(wkFoto()))));
}
/* Fotos einer Ansicht vorab dekodieren, wenn der Browser Zeit hat (Oberchat 06.12.2026: «Bilder unterhalb des ersten Bildes rechtzeitig vorladen und dekodieren,
   ohne den Start zu bremsen»): seit die Fotos ab dem ersten Bild deckend stehen, müsste das erste Hereinscrollen sie sonst im selben Bild fertig machen. Auch
   Fotos als Hintergrund (Collage der Übersicht). Jedes Bild nur einmal. */
const VORDEK = new Set();
function vorDekodieren(r) {
  const jetzt = f => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 1200 }) : setTimeout(f, 250));
  jetzt(() => {
    const urls = [];
    r.querySelectorAll('img').forEach(i => { const u = i.currentSrc || i.src; if (u && !VORDEK.has(u) && i.decode) { VORDEK.add(u); i.decode().catch(() => {}); } });
    r.querySelectorAll('[style*="url("]').forEach(e => { const m = e.getAttribute('style').match(/url\(['"]?([^'")]+)/); if (m && !VORDEK.has(m[1])) { VORDEK.add(m[1]); urls.push(m[1]); } });
    urls.forEach(u => { const i = new Image(); i.decoding = 'async'; i.src = u; if (i.decode) i.decode().catch(() => {}); });
  });
}
function auftritte(r, still) {
  if (!r) return;
  vorDekodieren(r);
  BEOBACHTET.forEach((_, x) => { if (!x.isConnected) { if (WK) WK.lass(x); BEOBACHTET.delete(x); UNSCHARF.delete(x); } });
  markiere(r);
  const neu = $$('.wk', r).filter(x => !BEOBACHTET.has(x));
  const H = innerHeight, jetzt = performance.now();
  neu.forEach(el => {
    BEOBACHTET.set(el, jetzt);
    if (!WK) { el.classList.add('da', 'steht'); return; }
    /* still neu gezeichnet (z. B. nach einer Prüfung): was im Bild steht, steht sofort; beim nächsten Hereinkommen spielt es wieder */
    if (still) { const b = el.getBoundingClientRect(); if (b.top < H && b.bottom > 0) el.classList.add('da', 'steht', 'wk-still'); }
    WK.beobachte(el);
  });
}

/* Reihen gleichmässig (Fehlerbuch 10a: keine halb leeren Reihen, die letzte Reihe mittig): je Raster die Spaltenzahl, bei der die letzte Reihe am vollsten ist */
function ordne(el, mass) {
  const n = el.children.length; if (!n) return;
  const min = innerWidth < 600 ? parseFloat(el.dataset.minHandy || 140) : parseFloat(el.dataset.min || 180), gap = mass ? mass.gap : parseFloat(getComputedStyle(el).columnGap) || 16, W = mass ? mass.w : el.clientWidth;
  const cmax = Math.max(1, Math.min(n, +(el.dataset.max || 4), Math.floor((W + gap) / (min + gap)))), cmin = Math.max(1, Math.min(cmax, Math.ceil(cmax * .6)));
  let best = cmax, wert = -1;
  for (let c = cmax; c >= cmin; c--) { const rest = n % c, v = rest === 0 ? 2 : rest / c; if (v > wert + 1e-9) { wert = v; best = c; } }
  if (el.id === 'li-raster') {
    let index = 0;
    for (const reihe of reihenGroessen(n, best)) {
      const breite = `calc((100% - ${gap * (reihe - 1)}px) / ${reihe})`;
      for (let i = 0; i < reihe; i++) el.children[index++].style.flexBasis = breite;
    }
  }
  el.style.setProperty('--sp', best);
  if (el.dataset.hoch) el.style.setProperty('--kh', Math.round((W - (best - 1) * gap) / best * +el.dataset.hoch) + 'px');
}
function ordneAlle(vor) {
  $$('[data-ordne]').forEach((el, i) => {
    if (vor && el.dataset.ow && Math.round(el.clientWidth) === +el.dataset.ow) return;
    ordne(el); MASS.set(massKey(S.ansicht, 'o', i), { w: el.clientWidth, gap: parseFloat(getComputedStyle(el).columnGap) || 16 });
  });
}
addEventListener('resize', () => { clearTimeout(ordneAlle.u); ordneAlle.u = setTimeout(ordneAlle, 80); });

/* ---------------------------------------------------------------- Übersicht (Fassung A des Bereichs-Entwurfs) */
const HELD_FOTOS = LI_F.held || [];
const MOSAIK = LI_F.mosaik || [];
function zeichenKachel(z, v, grund, name, satz, klein) {
  return `<div class="dx-dk dx-p" data-r><div class="dx-dkf dx-${grund}${klein ? ' li-dkf--et' : ''}"><span class="li-zfeld" data-zeichen="${esc(z)}" data-farbe="${v}"></span></div>
    <div class="dx-dkt"><div><b>${esc(name)}</b><i>${esc(satz)}</i></div><span class="dx-dkb">${['svg', 'png'].map(f => `<button type="button" data-datei="zeichen" data-z="${esc(z)}" data-v="${v}" data-fmt="${f}" aria-label="${esc(name)} ${f.toUpperCase()}">${f.toUpperCase()}</button>`).join('')}</span></div></div>`;
}
const farbKarte = (f, i = 0) => `<button class="dx-fk dx-p li-fk" type="button" data-r data-kopie="${esc(f.h.toUpperCase())}" style="--i:${i % 6}" aria-label="${esc(f.n)} ${esc(f.h.toUpperCase())}">
    <span class="dx-fkf" style="background:${esc(f.h)}"><span class="li-ok">${esc(t('kopiert'))}</span></span>
    <span class="dx-fkt"><b>${esc(f.n)}</b><span data-kopie-w="${esc(f.h.toUpperCase())}">${esc(f.h.toUpperCase())}</span><em data-kopie-w="rgb(${f.rgb.join(', ')})">RGB ${f.rgb.join(', ')}</em></span></button>`;
/* Farbfeld der Farbleiste in «Logo & files»: dieselben Werte und dasselbe Kopieren wie farbKarte */
const farbFeld = f => `<button class="li-fz" type="button" data-kopie="${esc(f.h.toUpperCase())}" aria-label="${esc(f.n)} ${esc(f.h.toUpperCase())}">
    <span class="li-fz__f" style="background:${esc(f.h)}"><span class="li-ok">${esc(t('kopiert'))}</span></span>
    <span class="li-fz__t"><b>${esc(f.n)}</b><span data-kopie-w="${esc(f.h.toUpperCase())}">${esc(f.h.toUpperCase())}</span><em data-kopie-w="rgb(${f.rgb.join(', ')})">RGB ${f.rgb.join(', ')}</em></span></button>`;
/* Ordnung der Farben: Grundtöne (kaum Buntheit) von dunkel nach hell, Farben nach dem Farbkreis ab Rot, gleicher Ton von dunkel nach hell */
function farbOrdnung(liste) {
  const mass = f => { const [r, g, b] = f.rgb.map(x => x / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), c = mx - mn, l = (mx + mn) / 2;
    let h = 0; if (c) h = mx === r ? ((g - b) / c + 6) % 6 : mx === g ? (b - r) / c + 2 : (r - g) / c + 4;
    return { f, c, l, h: (h * 60 + 20) % 360 }; };
  const m = liste.map(mass);
  return { grund: m.filter(x => x.c < .12).sort((a, b) => a.l - b.l).map(x => x.f), bunt: m.filter(x => x.c >= .12).sort((a, b) => Math.round(a.h / 8) - Math.round(b.h / 8) || a.l - b.l).map(x => x.f) };
}
/* Verteilt die Karten in möglichst gleich grosse Reihen. Kurze Reihen füllen ihre Breite ebenso wie volle Reihen. */
function reihenGroessen(anzahl, spalten) {
  const reihen = Math.ceil(anzahl / spalten);
  return Array.from({ length: reihen }, (_, i) => Math.floor(anzahl / reihen) + Number(i < anzahl % reihen));
}
/* Höchstens vier Karten je Farbreihe am Rechner, drei auf schmalen und zwei auf kleinen Bildschirmen. */
const palSpalten = (W, gap, max) => { const soll = innerWidth >= 900 ? 4 : innerWidth >= 600 ? 3 : 2, min = innerWidth < 600 ? 120 : 140;
  return Math.max(1, Math.min(soll, max || 9, Math.floor((W + gap) / (min + gap)))); };
function palette(el, mass) {
  const felder = $$('.li-fz, .li-fk2', el); if (!felder.length) return;
  /* Reihenfolge für das Einlaufen von links nach rechts (Robert 05.12.2026) */
  felder.forEach((x, i) => x.style.setProperty('--i', i));
  const W = mass ? mass.w : el.clientWidth, gap = innerWidth <= 600 ? 12 : 16, c = palSpalten(W, gap, +(el.dataset.max || 9)), reihen = [];
  let index = 0;
  for (const anzahl of reihenGroessen(felder.length, c)) {
    const reihe = document.createElement('div'); reihe.className = 'li-pal__r';
    reihe.append(...felder.slice(index, index + anzahl)); reihen.push(reihe);
    index += anzahl;
  }
  el.dataset.sp = c;
  el.replaceChildren(...reihen);
}
/* Breite nach Fensterwechsel, Seitenleiste und Einsetzen der Ansicht neu messen.
   Eine Höhenänderung beim Scrollen braucht keinen Beobachter an den Farbleisten. */
const MASS = new Map();
const massKey = (a, art, i) => [a, art, i, innerWidth, leisteIstZu() ? 1 : 0].join('|');
function paletteAlle(vor) {
  const masse = $$('[data-palette]').map(el => [el, el.clientWidth]);
  masse.forEach(([el, breite], i) => {
    if (!breite || (vor && el.dataset.w === String(breite))) return;
    if (String(palSpalten(breite, innerWidth <= 600 ? 12 : 16, +(el.dataset.max || 9))) !== el.dataset.sp) palette(el, { w: breite });
    el.dataset.w = breite;
    MASS.set(massKey(S.ansicht, 'p', i), { w: breite });
  });
}
function paletteBald() {
  if (paletteBald.r) return;
  paletteBald.r = requestAnimationFrame(() => { paletteBald.r = 0; paletteAlle(true); });
}
function vorVerteilen(a, f) {
  $$('[data-palette]', f).forEach((el, i) => { const m = MASS.get(massKey(a, 'p', i)); if (m) { palette(el, m); el.dataset.w = Math.round(m.w); } });
  $$('[data-ordne]', f).forEach((el, i) => { const m = MASS.get(massKey(a, 'o', i)); if (m) { ordne(el, m); el.dataset.ow = Math.round(m.w); } });
}
addEventListener('resize', paletteBald);
const farbHinweis = () => `<div class="dx-fhin dx-p" data-r><span class="dx-stp">${ic('kopie', 'mi')}Click a colour: the value is copied. A click on the RGB line copies the RGB values.</span>
    <span class="dx-wr">${['css', 'json', 'ase'].map(x => `<button class="dx-chip" type="button" data-datei="farben" data-fmt="${x}">${ic('download')}${x.toUpperCase()}</button>`).join('')}</span></div>`;
/* Farbleisten je Gruppe (Logo & files und Übersicht): zuerst die Grundtöne, dann die Farben, jede Reihe voll breit. Jede Farbe als Karte mit Mulde wie bei Colours
   (Robert 06.12.2026: «Mach die Farbpalette in der Overview bitte genauso wie bei Colors mit mulden … Und bei Logos und Files auch.») */
function farbLeisten() {
  return S.d.gruppen.map(g => { const { grund, bunt } = farbOrdnung(g.farben);
    const leiste = (liste, name) => liste.length ? `<div class="li-pal__teil"><span class="li-pal__name dx-mono">${name} · ${liste.length}</span><div class="li-pal li-pal--mulde dx-p" data-r data-palette data-min="184" data-max="5">${liste.map(farbZeile).join('')}</div></div>` : '';
    return `<div class="li-fg"><div class="li-fg__t" data-r><h4>${esc(g.n)}</h4><p>${esc(g.s)}</p></div>${leiste(grund, 'Neutrals')}${leiste(bunt, 'Colours')}</div>`; }).join('');
}
/* ---------------------------------------------------------------- Colours: eigener Bereich (Robert 05.12.2026: «es gibt keinen eigenen Bereich, wo ich … in die Farben
   reingehen kann. Das kann ich dann erst im Brand-Editor»). Aufbau der Farbgruppen wie in den Markenbüchern KINILAW und TIDE: links Name und Satz der Gruppe, rechts
   flache Farbfelder mit Name, Einsatz (Notiz aus dem Fundus), HEX und RGB. Reihen voll breit (palette()), die Farbe läuft beim Erscheinen von links nach rechts ein. */
const farbZeile = (f, i) => `<button class="li-fk2" type="button" data-kopie="${esc(f.h.toUpperCase())}" style="--c:${esc(f.h)};--i:${i % 6}" aria-label="${esc(f.n)} ${esc(f.h.toUpperCase())}">
    <span class="li-fk2__f"><span class="li-ok">${esc(t('kopiert'))}</span></span><b>${esc(f.n)}</b><i>${esc(f.r || '')}</i>
    <span class="li-fk2__w"><span data-kopie-w="${esc(f.h.toUpperCase())}"><small>HEX</small> ${esc(f.h.toUpperCase())}</span><span data-kopie-w="rgb(${f.rgb.join(', ')})"><small>RGB</small> ${f.rgb.join(' · ')}</span></span></button>`;
function farbenAnsicht() {
  const gruppen = S.d.gruppen.map(g => { const { grund, bunt } = farbOrdnung(g.farben);
    /* Jede Gruppe geteilt in «Neutrals» und «Colours», jeweils mit Anzahl (Prüfung 07.12.2026, livre-F15, livre-014), wie in Overview und Logo & files */
    const teil = (liste, name) => liste.length ? `<div class="li-pal__teil"><span class="li-pal__name dx-mono">${name} · ${liste.length}</span><div class="li-fgr__l" data-palette data-min="184" data-max="5">${liste.map(farbZeile).join('')}</div></div>` : '';
    return `<section class="li-fgr dx-p" data-r><div class="li-fgr__k" data-sprache-nicht><span class="dx-mono">${zahl(g.farben.length)} ${g.farben.length === 1 ? 'Farbe' : 'Farben'}</span><h3>${esc(g.n)}</h3><p>${esc(g.s)}</p></div>
      ${teil(grund, 'Neutrals')}${teil(bunt, 'Colours')}</section>`; }).join('');
  const { farben } = S.d.stand, gruppenzahl = S.d.gruppen.length;
  const satz = gruppenzahl
    ? `${zahl(farben)} ${farben === 1 ? 'Farbe' : 'Farben'} in ${zahl(gruppenzahl)} ${gruppenzahl === 1 ? 'Gruppe' : 'Gruppen'}: ${S.d.gruppen.map(g => g.n).join(', ')}. Jeweils mit Name, Einsatz, HEX und RGB. Ein Klick kopiert den Farbwert.`
    : 'Im veröffentlichten Markenbuch sind keine Farben sichtbar.';
  return `${titel('farben', t('farben'), satz,
      knopf(esc(t('buch')), 'buch', '', { href: MARKE }) + knopf(esc(t('aendern_lang')), 'stift', '', { href: EDITOR + '#farben' }), '', true)}
    ${gruppen}${farbHinweis()}${bleiste()}`;
}
function start() {
  const st_ = S.d.stand;
  const col = fotoReihe(HELD_FOTOS).map(f => `<div class="dx-hcf" style="background-image:url('${esc(cssUrl(innerWidth < 700 && KLEIN.has(f.k) ? `klein/${f.k}-240.webp` : fassung(f, 480)))}')"></div>`).join('');   // livre-F27: am Handy (Kacheln rund 115 px) 240 px
  /* Prüfung 07.12.2026, livre-F27: die vier kleinen Bilder (rund 160 px breit) nehmen die Fassung mit 240 px aus klein/ statt 480 px (höchstens doppelte Anzeigegrösse) */
  const vier = fotoReihe(LI_F.vier || []).map(f => `<i style="background-image:url('${esc(cssUrl(KLEIN.has(f.k) ? `klein/${f.k}-240.webp` : f.fs))}')"></i>`).join('');
  /* Kachel «Colour check» mit einem Foto des Hauses wie ihre Nachbarn (Robert 05.12.2026, Wahl «Foto, Feld bleibt nutzbar»): Gast mit rotem Saft
     (b20, hell und farbig, in der Übersicht sonst nicht verwendet); das Ablegefeld liegt darüber und nimmt weiter Entwürfe an */
  const pf = fotoReihe(LI_F.pruefung ? [LI_F.pruefung] : [])[0], pfStil = pf ? ` style="--bild:url('${esc(cssUrl(pf.fs))}')"` : '';
  const mos = MOSAIK.map(([id, hoch]) => {
    const f = fotoVon(id);
    return f ? `<button class="dx-mf${hoch ? ' dx-hoch' : ''}" type="button" data-foto="${esc(f.k)}" aria-label="${esc(titelVon(f))}"><img src="${esc(fassung(f, 800))}"${fotoSet(f, '(max-width:600px) 45vw, 220px')} alt="" loading="lazy" decoding="async" draggable="false"></button>` : '';
  }).join('');
  const zeichen = (id, name, klein = false) => S.d.zeichen.some(e => e.id === id) ? VARIANTEN.map(v =>
    zeichenKachel(id, v.k, v.grund, name + ' · ' + vName(v.k), v.grund === 'hell' ? 'For light grounds' : 'For dark grounds', klein)
  ).join('') : '';
  const schrift = S.d.schriften.map(s => `<span style="font-family:'${esc(s.fam).replace(/'/g, '')}'">${esc(s.n)}</span>`).join('');
  return `<div class="dx-bheld dx-p li-held" data-r><div class="dx-hcol">${col}</div>
      <div class="dx-ghi"><div class="dx-mono">${ic('buch', 'mi')}<span>${esc(NAMEN.marke || 'Brand book')}</span><span data-sprache-nicht> · ${esc(HAUS_NAME)}</span>${zk()}</div><h2>${esc(NAMEN.marke || 'Brand book')}</h2>
      <p class="dx-ghs" data-sprache-nicht>Fotos in vier Grössen, Logodateien und Farbwerte zum Herunterladen.</p>
      <div class="dx-wkst"><span class="dx-stp"><i class="dx-pt dx-gr"></i>${esc(standZeile())}</span>${knopf(esc(t('buch')), 'buch', '', { href: MARKE })}${knopf(esc(t('alles_zip')), 'zip', 'gold', { attr: 'data-zip-alle' })}</div>
      ${reiter()}</div></div>
    ${st('buch', '<span data-sprache-nicht>Fotos, Dateien und Farbprüfung</span>', 'Three parts')}
    <div class="dx-bdrei">
      <a class="dx-bd dx-p" href="#bilder" data-gehe="bilder" data-r><div class="dx-bdm">${vier}</div>
        <div class="dx-bdt"><span class="dx-o2i">${ic('foto')}</span><b>${esc(t('bilder'))}</b><i>Search, portrait or landscape, four ready sizes</i></div></a>
      <a class="dx-bd dx-p" href="#dateien" data-gehe="dateien" data-r><div class="dx-bdl">${S.d.zeichen.some(e => e.id === 'wortmarke') ? '<div class="dx-hell"><span class="li-zfeld" data-zeichen="wortmarke" data-farbe="schwarz"></span></div><div class="dx-dunkel"><span class="li-zfeld" data-zeichen="wortmarke" data-farbe="weiss"></span></div>' : '<span data-sprache-nicht>Keine veröffentlichten Logodateien.</span>'}</div>
        <div class="dx-bdt"><span class="dx-o2i">${ic('datei')}</span><b>${esc(t('dateien'))}</b><i>Everything a designer or a print shop needs</i></div></a>
      <a class="dx-bd dx-p" href="#pruefung" data-gehe="pruefung" data-r><div class="dx-bdc"><div class="dx-drop${pf ? ' li-drop-foto' : ''}" id="li-drop-start"${pfStil}>${ic('pipette')}<span>${esc(t('p_feld'))}</span><em>JPG, PNG or WebP, up to 30 MB</em></div></div>
        <div class="dx-bdt"><span class="dx-o2i">${ic('pipette')}</span><b>${esc(t('pruefung'))}</b><i>Does a designer's draft fit the colours of the house?</i></div></a>
    </div>
    ${st('foto', t('bilder'), 'All photos of the house')}
    <div class="dx-bfotos dx-p" data-r><div class="dx-bfk"><a class="dx-such" href="#bilder" data-gehe="bilder">${ic('lupe')}<span>Search, for example</span>${(LI.suche || []).map(x => `<span class="dx-chip" data-sprache-nicht>${esc(x)}</span>`).join('')}</a>
      <a class="dx-wk li-alle" href="#bilder" data-gehe="bilder">${ic('foto')}<span>${esc(t('b_titel'))}</span></a><span class="dx-mono">${esc(t('treffer', zahl(st_.fotos), zahl(st_.fotos)))}</span></div>
      ${mos ? `<div class="dx-mosaik">${mos}</div>` : '<p class="li-leer" data-sprache-nicht>Keine Fotos für diese Übersicht.</p>'}</div>
    ${st('palette', 'Colours of the house', `${zahl(S.d.stand.farben)} colours in ${zahl(S.d.gruppen.length)} groups`)}
    ${farbLeisten()}<div class="dx-fhin dx-p" data-r><span class="dx-stp">${ic('kopie', 'mi')}Click a colour: the value is copied. Name, use and source of each colour are under ${esc(t('farben'))}.</span>
    <span class="dx-wr"><a class="dx-chip" href="#farben" data-gehe="farben">${ic('palette')}${esc(t('farben'))}</a>${['css', 'json', 'ase'].map(x => `<button class="dx-chip" type="button" data-datei="farben" data-fmt="${x}">${ic('download')}${x.toUpperCase()}</button>`).join('')}</span></div>
    ${st('datei', t('dateien'), 'Made from the brand book as it is published')}
    <div class="dx-bdat">
      ${zeichen('wortmarke', 'Logo')}${zeichen(ET, 'Wave', true)}
      <div class="dx-dk dx-p" data-r><div class="dx-dkf dx-muster"></div><div class="dx-dkt"><div><b>Pattern</b><i>The wave tone on tone as a tile</i></div><span class="dx-dkb"><button type="button" data-datei="tapete" data-v="dunkel" data-fmt="svg">SVG</button><button type="button" data-datei="tapete" data-v="dunkel" data-fmt="png">PNG</button></span></div></div>
      ${schrift ? `<div class="dx-dk dx-p" data-r><div class="dx-dkf dx-schrift">${schrift}</div><div class="dx-dkt"><div><b>${esc(t('d_schriften'))}</b><i>As WOFF2 or in the ZIP</i></div><span class="dx-dkb"><button type="button" data-datei="schriften" data-fmt="zip">ZIP</button></span></div></div>` : ''}
    </div>
    ${bleiste()}`;
}
function startLeben() {
  /* Entwurf auf die Kachel «Colour check» ziehen: gleich wie im Colour check */
  const d = $('#li-drop-start'); if (!d) return;
  const k = d.closest('.dx-bd');
  ['dragenter', 'dragover'].forEach(n => k.addEventListener(n, e => { e.preventDefault(); d.classList.add('ueber'); }));
  ['dragleave', 'drop'].forEach(n => k.addEventListener(n, e => { e.preventDefault(); d.classList.remove('ueber'); }));
  k.addEventListener('drop', e => { const f = e.dataTransfer.files[0]; if (f) { gehe('pruefung'); nimm(f); } });
}
/* ---------------------------------------------------------------- Bildarchiv */
function titelVon(f) { return f.t || t('ohne_titel', String(f.k).replace(/^b0?/, '')); }
function gefiltert() {
  const F = S.f, q = F.q.trim().toLowerCase();
  return S.d.fotos.filter(f => (F.f === 'alle' || f.f === F.f || (F.f === 'quer' && f.f === 'quadrat'))
    && (F.h === 'alle' || f.art === F.h) && (!q || (f.t + ' ' + f.k + ' ' + f.q).toLowerCase().includes(q)));
}
/* Umschalter der Vorlage (umsch): Format, bei hochgeladenen Fotos auch die Herkunft */
function wahl(key, werte) {
  const sym = { hoch: 'hoch', quer: 'quer' };
  return `<div class="dx-umsch li-wahl li-mitzug" role="group" aria-label="${esc(t(key === 'f' ? 'format' : 'herkunft'))}">
    ${[['alle', t('alle')], ...werte].map(([w, n]) => `<button type="button" data-f="${key}" data-w="${w}" aria-pressed="${S.f[key] === w}">${sym[w] ? ic(sym[w]) : ''}${esc(n)}</button>`).join('')}</div>`;
}
function bilder() {
  const herk = [['haus', t('h_haus')], ['hochgeladen', t('h_hochgeladen')]].filter(([w]) => S.d.fotos.some(f => f.art === w));
  return `${titel('bilder', t('bilder'), t('b_satz'), knopf(esc(t('aendern_lang')), 'stift', '', { href: EDITOR + '#fotos' }))}
    <div class="dx-bfotos dx-p li-filter" data-r>
      <div class="dx-bfk"><label class="dx-such li-suche">${ic('lupe')}<input type="search" id="li-q" value="${esc(S.f.q)}" placeholder="${esc(t('suchen'))}" autocomplete="off" maxlength="200" aria-label="${esc(t('suchen'))}"></label>
        ${wahl('f', [['hoch', t('f_hoch')], ['quer', t('f_quer')]])}${herk.length > 1 ? wahl('h', herk) : ''}
        <span class="li-treffer"><span class="dx-mono" id="li-n"></span><button class="li-link" type="button" id="li-reset">${esc(t('zuruecksetzen'))}</button></span></div>
      <div class="li-raster" id="li-raster" data-ordne data-min="140" data-min-handy="140" data-max="6" data-hoch="1"></div>
      <div class="li-mehr" id="li-mehr"></div>
      ${S.fotoquelle ? `<p class="dx-abf li-quelle">${ic('foto', 'mi')}<span data-sprache-nicht><b>${esc(S.fotoquelle.titel)}.</b> ${esc(S.fotoquelle.text)}</span></p>` : ''}
    </div>
    ${bleiste()}`;
}
function kachel(f, i) {
  return `<button class="li-f li-f--${f.f}" type="button" data-k="${esc(f.k)}" data-r style="--i:${i % 6}" aria-label="${esc(titelVon(f))}">
    <img src="${esc(fassung(f, 800))}"${fotoSet(f, '(max-width:600px) 45vw, 220px')} alt=""${i >= 12 ? ' loading="lazy"' : ''} decoding="async" draggable="false">
    ${f.art === 'hochgeladen' ? `<span class="li-ki li-ki--fremd" title="${esc(t('hoch_lang'))}">${esc(t('hoch_lang'))}</span>` : ''}
    <span class="li-f__n">${esc(titelVon(f))}</span></button>`;
}
function raster(neu = false, mehr = false) {
  const L = gefiltert();
  if (neu) S.n = 48;
  $('#li-n').textContent = t('treffer', zahl(L.length), zahl(S.d.fotos.length));
  const r = $('#li-raster');
  const vor = mehr && !r.querySelector('.li-leer') ? r.children.length : 0;
  if (vor) r.insertAdjacentHTML('beforeend', L.slice(vor, S.n).map((f, i) => kachel(f, vor + i)).join(''));
  else r.innerHTML = L.length ? L.slice(0, S.n).map(kachel).join('') : `<p class="li-leer">${esc(t('keine'))}</p>`;
  r.classList.toggle('li-raster--leer', !L.length);
  $('#li-mehr').innerHTML = L.length > S.n ? knopf(esc(t('mehr')), 'download', '', { attr: 'id="li-mehr-k"' }) : '';
  if ($('#li-mehr-k')) $('#li-mehr-k').onclick = () => { S.n += 48; raster(false, true); };
  [].slice.call(r.children, vor).forEach(b => { if (b.dataset.k) b.onclick = () => detail(b.dataset.k); });
  ordne(r);
  auftritte(r);
  if (S.mehrIO) S.mehrIO.disconnect();
  if ($('#li-mehr-k') && 'IntersectionObserver' in window) { S.mehrIO = new IntersectionObserver(es => { if (es[0].isIntersecting) { S.n += 48; raster(false, true); } }, { rootMargin: '600px' }); S.mehrIO.observe($('#li-mehr-k')); }
}
/* Goldknopf auch im Umschalter der Fotos (All / Portrait / Landscape, Oberchat 05.12.2026: «JEDE Knopfreihe bekommt genau einen Aufruf»): dieselbe Goldmasse
   wie die Reiter (goldtropfen.js), jede Reihe ihr eigener Name, der gewählte Knopf ohne eigenen Hintergrund */
function wahlGold() {
  $$('#ansicht .li-wahl').forEach(row => {
    let z = row.querySelector(':scope > .li-zug');
    if (!z) { z = document.createElement('i'); z.className = 'li-zug nl-knopf'; z.setAttribute('aria-hidden', 'true'); z.setAttribute('data-wo-bw-nie', ''); row.prepend(z); }
    row.classList.add('li-mitzug');
    const b = row.querySelector('[data-f]');
    if (window.goldTropfen) goldTropfen(row, ':scope > [aria-pressed="true"]', 'livre-wahl-' + (b ? b.dataset.f : 'f'));
    goldSchrift(row, ':scope > button');
  });
}
function bilderLeben() {
  /* Prüfung 07.12.2026, livre-F50 (Rest 09.12.2026): zurück aus einem Foto zeigt die Liste wieder so lang wie vorher (nachgeladene Fotos bleiben), erst dann
     geht es auf die alte Höhe; sonst stünde die Liste wieder bei 48 Fotos und die Höhe gäbe es nicht mehr */
  if (S.zurueckN && S.zurueckY != null) { S.n = S.zurueckN; S.zurueckN = null; raster(false); } else { S.zurueckN = null; raster(true); }
  /* Prüfung 07.12.2026, livre-F08 (Rest 09.12.2026): die Liste filtert mit jedem Buchstaben im nächsten Bild, statt 160 ms nach dem letzten zu warten */
  let bild = 0;
  const suche = $('#li-q');
  suche.oninput = () => { S.f.q = suche.value; if (!bild) bild = requestAnimationFrame(() => { bild = 0; if (suche.isConnected) raster(true); }); };
  $$('[data-f]').forEach(b => b.onclick = () => {
    if (S.f[b.dataset.f] === b.dataset.w) return;
    /* Wie beim Reiter: Gold sofort, die alten Fotos blenden in 160 ms aus, dann kommen die neuen (livre-F04, F38: ohne Gleiten der Höhe) */
    S.f[b.dataset.f] = b.dataset.w;
    $$(`[data-f="${b.dataset.f}"]`).forEach(x => x.setAttribute('aria-pressed', x === b));
    wahlGold();
    const r = $('#li-raster');
    const neu = () => { if (r.isConnected) raster(true); };
    if (wenigBewegung()) { neu(); return; }
    clearTimeout(bilderLeben.uhr);
    [...r.children].forEach(x => x.classList.add('li-weg'));
    bilderLeben.uhr = setTimeout(neu, WEG_MS);
  });
  $('#li-reset').onclick = () => { S.f = { q: '', b: 'alle', f: 'alle', h: 'alle' }; zeichne(true); };
  if (S.zurueckY != null) { const y = S.zurueckY; S.zurueckY = null; requestAnimationFrame(() => scrollTo({ top: y })); }
}

/* Ein Foto geöffnet (Fassung B des Bereichs-Entwurfs): Kopf, Streifen mit den Nachbarn, grosses Bild mit Rahmen, vier fertige Grössen, Print & feed */
const zusammen = s => { const w = esc(s).split(' '); if (w.length < 2) return w.join(' '); const n = w.length < 3 ? 1 : 2;
  return w.slice(0, -n).join(' ') + ' <span class="li-zus">' + w.slice(-n).join('&nbsp;').replace(/-/g, '&#8209;') + '</span>'; };
const GR_SYM = { instagram: 'insta', story: 'hoch', web: 'web', druck: 'druck' };
function zurueckZuFotos() {
  if (S.fensterZu) { S.fensterZu(); S.fensterZu = null; }
  S.foto = null; adresse('#bilder');
  zeichne(true);
}
function detail(k, still = false) {
  kopfMass();
  const f = S.d.fotos.find(x => x.k === k); if (!f) return;
  if (S.fensterZu) { S.fensterZu(); S.fensterZu = null; }
  if (!S.foto && S.ansicht === 'bilder') { S.zurueckY = scrollY; S.zurueckN = S.n; }   /* livre-F50: auch die Zahl der gezeigten Fotos */
  const blaettern = !!S.foto;
  S.ansicht = 'bilder'; S.foto = k;
  adresse('#bilder/' + encodeURIComponent(k), blaettern);
  const fx = { instagram: { x: .5, y: .5 }, story: { x: .5, y: .5 } };
  let aktiv = 'instagram';
  const imp = g => `${IMPRIMERIE}?foto=${encodeURIComponent(k)}&art=${g === 'story' ? 'story' : 'insta'}&x=${fx[g].x.toFixed(3)}&y=${fx[g].y.toFixed(3)}`;
  const link = g => S.server ? `api/bild?k=${encodeURIComponent(k)}&f=${g}${fx[g] ? `&x=${fx[g].x.toFixed(3)}&y=${fx[g].y.toFixed(3)}` : ''}` : '#';
  const nurWeb = !S.server || (S.nurWeb && S.nurWeb.has(k));
  const webBreite = nurWeb && f.w && f.h && /\/assets\/bild\/b\d+-(\d+)\.webp(?:\?|$)/.exec(f.fl);
  const bildBreite = webBreite ? Number(webBreite[1]) : f.w;
  const bildHoehe = webBreite ? Math.round(f.h * bildBreite / f.w) : f.h;
  const zeile = g => `<div class="dx-gz li-gr" data-g="${g}" tabindex="0"><span class="dx-dsym">${ic(GR_SYM[g])}</span><div><b>${esc(t('g_' + g))}</b><i>${esc(g === 'druck' ? (nurWeb ? t('i_druck_web') : t('i_druck', zahl(f.w), zahl(f.h))) : t('i_' + g))}</i></div>
    <a class="dx-wk" href="${esc(link(g))}" download data-laden="${g}">${ic('download')}<span>${esc(t('laden'))}</span></a></div>`;
  const art = f.art === 'hochgeladen' ? `<p class="li-hinweis"><b>${esc(t('hoch_lang'))}.</b> ${esc(t('hoch_satz'))}</p>` : !f.t ? `<p class="li-hinweis">${esc(t('titel_fehlt'))}</p>` : '';
  /* Streifen: acht Fotos der gefilterten Reihe rund um das offene Foto, das offene hervorgehoben */
  const L = gefiltert().some(x => x.k === k) ? gefiltert() : S.d.fotos, i0 = L.findIndex(x => x.k === k), n = Math.min(8, L.length);
  const ab = Math.max(0, Math.min(i0 - 1, L.length - n)), streifen = L.slice(ab, ab + n);
  const schmalN = Math.min(4, n), schmalAb = Math.max(0, Math.min(i0 - ab - 1, n - schmalN));
  /* Prüfung 07.12.2026, livre-F36, F09: das Kopffoto wechselt wie beim Reiterwechsel über einem Abbild des alten (altesFoto), bis das neue geladen ist */
  const altK = altesFotoMerken($('#ansicht'));
  $('#ansicht').innerHTML = `${titel('bilder', t('bilder'), 'A click on a photo opens it large, with four ready sizes. Drag the frame to the part that should show.', knopf(esc(t('b_titel')), 'zurueck', '', { attr: 'data-zurueck' }), fassung(f, KOPF_N()))}
    <div class="dx-reiter dx-p li-streifen" style="--n:${n};--n-schmal:${schmalN}" data-r>${streifen.map((x, i) => `<button class="dx-rt${x.k === k ? ' dx-an' : ''}" type="button" data-foto="${esc(x.k)}"${i >= schmalAb && i < schmalAb + schmalN ? ' data-foto-schmal' : ''} aria-label="${esc(titelVon(x))}"${x.k === k ? ' aria-current="true"' : ''}><img src="${esc(x.fs)}"${fotoSet(x, '130px', 480)} alt="" decoding="async"></button>`).join('')}</div>
    <div class="dx-r dx-r-bb li-det">
    <div class="dx-wfl dx-p dx-bgross" data-r><div class="dx-vsk"><div class="dx-mono" id="li-gross-t">${ic('rahmen', 'mi')}<span data-sprache-nicht>${esc(tt(t('g_instagram')))} · 1080 × 1350</span></div><span class="dx-mono li-zieh" data-sprache-nicht>Ziehen oder Pfeiltasten nutzen</span></div>
        <div class="li-bildfeld"><div class="dx-bbild li-det__bild" id="li-bild" tabindex="-1"${f.w && f.h ? ` style="--li-r:${(f.w / f.h).toFixed(4)};--li-ar:${f.w}/${f.h}"` : ''}><img src="${esc(fassung(f, 1200))}"${fotoSet(f, '(max-width:900px) 92vw, 42vw', 1800)}${f.w && f.h ? ` width="${f.w}" height="${f.h}"` : ''} alt="${esc(titelVon(f))}" decoding="async" draggable="false"><span class="li-rahmen" id="li-rahmen" role="group" aria-label="Bildausschnitt" data-sprache-nicht hidden><i></i><i></i><i></i><i></i></span></div></div></div>
      <div class="dx-wab dx-p" data-r><div class="dx-kopf"><div><div class="dx-mono">${ic('foto', 'mi')}Four ready sizes</div><h4>Choose a size</h4></div></div>
        ${['instagram', 'story', 'web', 'druck'].map(zeile).join('')}
        <div class="dx-pzf">${knopf(mitNamen('Post in {druck}').replace(/&/g, '&amp;'), 'druck', '', { href: imp('instagram'), neu: true, attr: 'data-imp="instagram"' })}${knopf(mitNamen('Story in {druck}').replace(/&/g, '&amp;'), 'druck', '', { href: imp('story'), neu: true, attr: 'data-imp="story"' })}</div>
        <div class="li-fotot"><div><p class="dx-mono">${esc(t(f.art === 'hochgeladen' ? 'h_hochgeladen' : 'h_haus'))} · ${esc(t('f_' + f.f))}</p><h3 data-sprache-nicht>${zusammen(titelVon(f))}</h3>${art}</div>
          <dl class="li-meta"><div><dt>${esc(t('quelle'))}</dt><dd data-sprache-nicht>${f.u ? `<a class="li-qlink" href="${esc(f.u)}" target="_blank" rel="noopener noreferrer" title="${esc(tt(t('quelle_link')))}"><span>${esc(f.q)}</span>${ic('aussen', 'mi')}</a>` : esc(f.q)}</dd></div><div><dt>${esc(t('original'))}</dt><dd>${zahl(bildBreite)} × ${zahl(bildHoehe)} px</dd></div></dl></div>
        ${S.server ? '' : `<div class="dx-abf li-abf">${ic('web', 'mi')}<span>${esc(t('ohne_server'))}</span></div>`}
        <div class="dx-abf">${ic('foto', 'mi')}<span>For an Instagram post choose «Portrait»: then the least is cut away.</span></div></div>
    </div>
    ${bleiste()}`;
  const el = $('#ansicht');
  altesFoto(el, altK);
  binde(el);
  $('[data-zurueck]', el).onclick = zurueckZuFotos;
  auftritte(el, still);
  fotokante(); zurueckKnopf(); zugSetzen(); unterMarke();
  /* beim Blättern im Streifen bleibt die Seite stehen (livre-F36), nur beim Öffnen aus der Liste geht sie nach oben */
  if (!still && !blaettern) scrollTo({ top: 0 });
  const bildEl = $('#li-bild'), rahmen = $('#li-rahmen'), img = $('img', bildEl);
  /* Prüfung 07.12.2026, livre-F37 (Rest 09.12.2026): beim Ziehen höchstens einmal je Bild, ohne erzwungenes Layout; die Masse des Bildfelds werden je Grösse
     gemerkt, der Blitz spielt nur, wenn Format oder Grösse wechseln (nicht bei jeder Mausbewegung), die Adressen der Knöpfe erst beim Loslassen */
  let massB = null, letzt = '';
  const feldMass = () => (massB && massB.k === innerWidth + '|' + aktiv) ? massB : (massB = { k: innerWidth + '|' + aktiv, W: bildEl.clientWidth, H: bildEl.clientHeight });
  function setze(ziehen = false) {
    const g = FORMATE[aktiv];
    if (!img.naturalWidth || !bildEl.isConnected) { rahmen.hidden = true; return; }
    if (!ziehen) massB = null;
    const { W, H } = feldMass(), ziel = g ? g[0] / g[1] : W / H;
    let w = W, h = H;
    if (W / H > ziel) w = H * ziel; else h = W / ziel;
    const p = fx[aktiv] || { x: .5, y: .5 };
    rahmen.classList.toggle('li-rahmen--ganz', !g);
    rahmen.tabIndex = g ? 0 : -1;
    let tx = (W - w) * p.x, ty = (H - h) * p.y;
    rahmen.style.transform = `translate(${tx}px,${ty}px)`;
    const sk = aktiv === 'web' ? Math.min(1, 2000 / Math.max(bildBreite, bildHoehe)) : 1;
    const masse = g ? `${g[0]} × ${g[1]}` : `${zahl(Math.round(bildBreite * sk))} × ${zahl(Math.round(bildHoehe * sk))}`;
    if (w > W - 6 && h > H - 6) { w -= 12; h -= 12; tx = ty = 6; rahmen.style.transform = 'translate(6px,6px)'; }
    rahmen.__w = w; rahmen.__h = h;
    if (ziehen) return;
    rahmen.style.width = w + 'px'; rahmen.style.height = h + 'px';
    const lt = $('#li-gross-t span'); if (lt) lt.textContent = `${tt(t('g_' + aktiv))} · ${masse}`;
    const zh = $('.li-zieh'); if (zh) zh.style.visibility = g ? '' : 'hidden';
    const jetzt = aktiv + '|' + Math.round(w) + '|' + Math.round(h);
    if (jetzt !== letzt) { letzt = jetzt; rahmen.classList.remove('blitz'); requestAnimationFrame(() => rahmen.classList.add('blitz')); }
    rahmen.hidden = false;
    $$('[data-laden]').forEach(a => a.href = link(a.dataset.laden));
    $$('[data-imp]').forEach(a => a.href = imp(a.dataset.imp));
  }
  img.complete ? setze() : img.addEventListener('load', () => setze());
  $$('.li-gr').forEach(li => {
    const an = () => { if (aktiv === li.dataset.g && li.classList.contains('dx-an')) return; aktiv = li.dataset.g; $$('.li-gr').forEach(x => x.classList.toggle('dx-an', x === li)); setze(); };
    li.addEventListener('mouseenter', an); li.addEventListener('focusin', an); li.addEventListener('touchstart', an, { passive: true }); li.addEventListener('click', an);
  });
  $('.li-gr').classList.add('dx-an');
  /* Ohne Server-Teil (online): die Grösse schneidet der Browser aus der Website-Fassung (unterbau/WEGE.md 2.6) */
  $$('[data-laden]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); if (!S.server) return browserBild(f, a.dataset.laden, fx[a.dataset.laden]); serverBild(a); }));
  let zug = null;
  rahmen.addEventListener('pointerdown', e => { e.preventDefault(); zug = { x: e.clientX, y: e.clientY, p: { ...(fx[aktiv] || { x: .5, y: .5 }) } }; rahmen.setPointerCapture(e.pointerId); rahmen.classList.add('zieht'); });
  let zugBild = 0;
  const ziehen = e => {
    const { W, H } = feldMass(), w = rahmen.__w || 0, h = rahmen.__h || 0;
    fx[aktiv] = { x: W - w > 1 ? Math.min(1, Math.max(0, zug.p.x + (e.clientX - zug.x) / (W - w))) : .5, y: H - h > 1 ? Math.min(1, Math.max(0, zug.p.y + (e.clientY - zug.y) / (H - h))) : .5 };
    setze(true);
  };
  let letzterPunkt;
  rahmen.addEventListener('pointermove', e => {
    if (!zug || !fx[aktiv]) return;
    letzterPunkt = e;
    if (zugBild) return;
    zugBild = requestAnimationFrame(() => {
      zugBild = 0;
      if (zug && fx[aktiv]) ziehen(letzterPunkt);
    });
  });
  const los = e => {
    if (!zug) return;
    cancelAnimationFrame(zugBild); zugBild = 0;
    if (e.type === 'pointerup' && fx[aktiv]) ziehen(e);
    zug = null; rahmen.classList.remove('zieht'); setze();
  };
  rahmen.addEventListener('pointerup', los); rahmen.addEventListener('pointercancel', los);
  rahmen.addEventListener('keydown', e => {
    const richtung = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    const p = fx[aktiv];
    if (!p || !richtung) return;
    e.preventDefault();
    const schritt = e.shiftKey ? .1 : .02;
    p.x = Math.min(1, Math.max(0, p.x + richtung[0] * schritt));
    p.y = Math.min(1, Math.max(0, p.y + richtung[1] * schritt));
    setze();
  });
  bildEl.addEventListener('dragstart', e => e.preventDefault());
  const neuMass = () => setze();
  addEventListener('resize', neuMass);
  S.fensterZu = () => removeEventListener('resize', neuMass);
}
/* Fertige Grösse im Browser (Canvas): gleiche Masse und Namen wie livre.py bild() */
function browserBild(f, g, p) {
  const i = new Image(); i.crossOrigin = 'anonymous';
  i.onload = () => {
    let sx = 0, sy = 0, sw = i.naturalWidth, sh = i.naturalHeight, W, H;
    if (FORMATE[g]) { [W, H] = FORMATE[g]; p = p || { x: .5, y: .5 }; if (sw / sh > W / H) { const nw = Math.max(1, Math.round(sh * W / H)); sx = Math.round((sw - nw) * p.x); sw = nw; } else { const nh = Math.max(1, Math.round(sw * H / W)); sy = Math.round((sh - nh) * p.y); sh = nh; } }
    else { const sk = g === 'web' ? Math.min(1, 2000 / Math.max(sw, sh)) : 1; W = Math.max(1, Math.round(sw * sk)); H = Math.max(1, Math.round(sh * sk)); }
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d'); x.fillStyle = '#f7eee0'; x.fillRect(0, 0, W, H); x.imageSmoothingQuality = 'high'; x.drawImage(i, sx, sy, sw, sh, 0, 0, W, H);
    /* Prüfung 07.12.2026, livre-F62: wird hochgerechnet (Ausschnitt schmaler als das Format), sagt es der Dateiname wie lokal (livre.py «-upscaled») */
    const hoch = sw < W ? '-vergroessert' : '';
    c.toBlob(b => { if (!b) return melde(t('p_fehler'), true); speichereBlob(b, `${S_}-${f.k}-${{ druck: 'website-groesse-druck', instagram: 'instagram-beitrag', web: 'website', story: 'story' }[g]}-${W}x${H}${hoch}.jpg`); }, 'image/jpeg', .9);
  };
  i.onerror = () => melde(navigator.onLine === false ? t('offline') : t('p_fehler'), true);
  i.src = f.fl;
}
/* Fertige Grösse vom Server: erst holen, dann speichern. So meldet jeder Browser ein fehlendes Netz (Firefox liess einen toten Download sonst still fallen, Prüfung A4) */
async function serverBild(a) {
  if (a.dataset.holt) return; a.dataset.holt = '1'; a.setAttribute('aria-busy', 'true');
  try {
    const r = await fetch(a.href, { cache: 'no-store' });
    if (!r.ok) { let m = ''; try { m = (await r.json()).fehler || ''; } catch (x) { /* kein JSON */ } return melde(m ? m.replace(/^[A-Z]+ · /, '') : tt(t('fehler_code', r.status)), true, true); }
    const n = /filename="([^"]+)"/.exec(r.headers.get('Content-Disposition') || '');
    speichereBlob(await r.blob(), n ? n[1] : `${S_}-${a.dataset.laden}.jpg`);
  } catch (x) { melde(t('offline'), true); }
  finally { delete a.dataset.holt; a.removeAttribute('aria-busy'); }
}
function dateiFehler() {
  melde(navigator.onLine === false ? tt(t('offline')) : 'Die Datei konnte nicht erstellt werden. Bitte versuchen Sie es noch einmal.', true, true);
}
function speichereBlob(b, name) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}

/* ---------------------------------------------------------------- Dateien: alles im Browser aus dem Fundus gemacht (Farben und Zeichen wie veröffentlicht) */
/* KINILAW 11.12.2026: dunkle und helle Fassung aus der Hausdatei (LI.farben: schwarz = Tablea, weiss = Kokos), Namen der Farben aus dem Fundus */
const V_ID = k => ((LI.farben || {})[k]) || ((window.Fundus && Fundus.farbe && Fundus.farbe(k)) ? k : ({ schwarz: 'kiefer', weiss: 'kalk' })[k] || k);   // Fundus kennt kein «schwarz»/«weiss» (FORMAT.md), Rückfall bei TIDE kiefer/kalk
const VARIANTEN = [{ k: 'schwarz', grund: 'hell', farbe: () => (window.Fundus && Fundus.wert(V_ID('schwarz'))) || '#16140e' }, { k: 'weiss', grund: 'dunkel', farbe: () => (window.Fundus && Fundus.wert(V_ID('weiss'))) || '#ffffff' }];
const vName = k => { const f = window.Fundus && Fundus.farbe && Fundus.farbe(V_ID(k)); return (f && f.name) || (k === 'schwarz' ? 'Schwarz' : 'Weiss'); };
const ET = (LI.zeichen && LI.zeichen.klein) || 'et';   // das Zeichen für wenig Platz (The Cat & Gun: Ampersand, KINILAW: das K, TIDE: das D mit der Welle)
/* TIDE 13.12.2026: Weg und Kachelgrösse des Musters aus der Hausdatei (LI.tapete.wege, .kachel, .png): bei TIDE die Tapete des Markenbuchs (Fundus, 180 × 180 mit eigenem Grund) */
const TW = (LI.tapete && LI.tapete.wege) || {}, TK = (LI.tapete && LI.tapete.kachel) || 46, TPNG = (LI.tapete && LI.tapete.png) || 1196, TPK = (LI.tapete && LI.tapete.pngKachel) || 92;
const TAPETEN = [{ k: 'dunkel', grund: 'dunkel', svg: AB_WURZEL(TW.dunkel || '/tide-werkbank/werkzeuge/_werkzeuge/livre/_ob/kleid/tapete-dunkel.svg'), boden: (LI.tapete || {}).dunkel }, { k: 'hell', grund: 'hell', svg: AB_WURZEL(TW.hell || '/tide-werkbank/werkzeuge/_werkzeuge/livre/_ob/kleid/tapete-hell.svg'), boden: (LI.tapete || {}).hell }];
function zeichenSvg(id, farbe) {
  const e = Fundus.elemente({ art: 'zeichen' }).find(x => x.id === id); if (!e) return Promise.reject(new Error('FUNDUS · ' + id));
  const teile = {}, dunkel = V_ID('schwarz'), gegen = farbe === VARIANTEN[0].farbe() ? VARIANTEN[1].farbe() : VARIANTEN[0].farbe();
  (e.teile || []).forEach(p => { teile[p.id] = (e.teile.length < 2 || p.farbe === dunkel) ? farbe : gegen; });   // KINILAW 11.12.2026: mehrteilige Zeichen (App-Logo) behalten ihren Gegensatz
  return Fundus.element(id, { teile });
}
/* Zeichen als Bild (Prüfung 23.11.2026, A2 und A1/3): als <img> zeigt der Browser nur die viewBox. Pfade unterhalb der viewBox (bei «THE CAT» die Zeile «GUN»)
   bleiben verborgen wie in der PNG, keine Seitenregel legt eine Kontur auf das Zeichen, und die Tafel trägt sichtbar ein Bild. */
const ZB = new Map();
/* Prüfung 07.12.2026, livre-F27: Zeichen höchstens in doppelter Anzeigegrösse (Feld in der Übersicht 88 px → 176, Etikett 70 px → 140, Etikett gross 96 px → 192) */
function zeichenBild(svg, cap = 240) {
  const zk = cap + '|' + svg;
  if (!ZB.has(zk)) {
    const m = svg.match(/viewBox="([\d.\s-]+)"/), vb = m ? m[1].trim().split(/\s+/).map(Number) : [0, 0, 1000, 1000];
    let s = svg.replace(/<svg([^>]*?)\swidth="[^"]*"/, '<svg$1').replace(/<svg([^>]*?)\sheight="[^"]*"/, '<svg$1').replace('<svg', `<svg width="${vb[2]}" height="${vb[3]}"`);
    if (!/xmlns=/.test(s.slice(0, 400))) s = s.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    const k = Math.min(1, cap / (vb[2] || cap)), w = Math.round(vb[2] * k * 100) / 100, h = Math.round(vb[3] * k * 100) / 100;
    s = s.replace(` width="${vb[2]}" height="${vb[3]}"`, ` width="${w}" height="${h}"`);
    ZB.set(zk, { u: URL.createObjectURL(new Blob([s], { type: 'image/svg+xml' })), w, h });
  }
  const b = ZB.get(zk);
  return `<img src="${b.u}" width="${b.w}" height="${b.h}" alt="" data-fundus decoding="sync">`;
}
function svgZuPng(svg, breite) {
  return new Promise((ok, nein) => {
    const m = svg.match(/viewBox="([\d.\s-]+)"/), vb = m ? m[1].trim().split(/\s+/).map(Number) : [0, 0, 1000, 1000];
    const W = breite, H = Math.round(breite * vb[3] / vb[2]);
    const s = svg.replace(/<svg([^>]*?)\swidth="[^"]*"/, '<svg$1').replace(/<svg([^>]*?)\sheight="[^"]*"/, '<svg$1').replace('<svg', `<svg width="${W}" height="${H}"`);
    const i = new Image(), u = URL.createObjectURL(new Blob([s], { type: 'image/svg+xml' }));
    i.onload = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(i, 0, 0, W, H); URL.revokeObjectURL(u); c.toBlob(b => b ? ok(b) : nein(new Error('PNG')), 'image/png'); };
    i.onerror = () => { URL.revokeObjectURL(u); nein(new Error('SVG')); };
    i.src = u;
  });
}
/* Kachel der Tapete (SVG des Kleids) als 46er-Feld; PNG in 1200 × 1200 gekachelt */
function tapetePng(v) {
  return fetch(v.svg).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); }).then(svg => new Promise((ok, nein) => {
    const i = new Image(), u = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    i.onload = () => { const c = document.createElement('canvas'); c.width = c.height = TPNG; const x = c.getContext('2d'); x.fillStyle = v.boden; x.fillRect(0, 0, TPNG, TPNG);
      for (let a = 0; a < TPNG; a += TPK) for (let b = 0; b < TPNG; b += TPK) x.drawImage(i, a, b, TPK, TPK); URL.revokeObjectURL(u); c.toBlob(bb => bb ? ok(bb) : nein(new Error('PNG')), 'image/png'); };
    i.onerror = () => { URL.revokeObjectURL(u); nein(new Error('SVG')); }; i.src = u;
  }));
}
/* Muster als SVG zum Mitnehmen (Abnahme 28.11.2026): die Kachel der Website hat keinen Grund, nur Striche mit 5 % Deckung. Allein geöffnet war die Datei
   leer. Die Datei bekommt deshalb denselben Grund wie die PNG. */
const tapeteSvg = v => fetch(v.svg).then(r => r.ok ? r.text() : Promise.reject(new Error(r.status)))
  .then(s => new Blob([s.replace(/(<svg[^>]*>)/, `$1<rect width="100%" height="100%" fill="${v.boden}"/>`)], { type: 'image/svg+xml' }));
/* Namen in den Dateien englisch (Robert 28.11.2026): die Kennungen des Fundus sind deutsch (wortmarke, et, schwarz, rot-hell). Dateinamen und die Namen
   in der Farbdatei kommen deshalb aus den englischen Namen, die das Brand book zeigt. */
const DATEI_TEIL = { schwarz: 'schwarz', weiss: 'weiss', dunkel: 'dunkel', hell: 'hell', ...((LI.zeichen && LI.zeichen.dateinamen) || {}) };
const dateiTeil = k => DATEI_TEIL[k] || k;
const kurz = x => String(x).toLowerCase().replace(/ß/g, 'ss').normalize('NFKD').replace(/\p{Mark}+/gu, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
function farbDateien() {
  const fs = S.d.gruppen.flatMap(g => g.farben.map(f => ({ ...f, gruppe: g.n })));
  const frei = new Set(), nm = f => { let n = `${kurz(f.gruppe)}-${kurz(f.n)}`; while (frei.has(n)) n += '-2'; frei.add(n); return n; };
  const css = ':root{\n' + fs.map(f => `  --cg-${nm(f)}: ${f.h}; /* ${f.n.replace(/\*\//g, '')} · ${f.gruppe.replace(/\*\//g, '')} */`).join('\n') + '\n}\n';
  const json = JSON.stringify({ house: HAUS_NAME, version: S.d.kennung, groups: S.d.gruppen.map(g => ({ name: g.n, colours: g.farben.map(f => ({ name: f.n, hex: f.h, rgb: f.rgb })) })) }, null, 2);
  const download = { type: 'application/octet-stream' }; // WebKit speichert CSS und JSON als Datei, wenn der Blob als Download gekennzeichnet ist.
  return { css: new Blob([css], download), json: new Blob([json], download), ase: new Blob([ase(S.d.gruppen)], download) };
}
/* Adobe Swatch Exchange (ASE 1.0): Gruppen mit RGB-Farben */
function ase(gruppen) {
  const teile = [];
  const u16 = n => [n >> 8 & 255, n & 255], u32 = n => [n >>> 24 & 255, n >>> 16 & 255, n >>> 8 & 255, n & 255];
  const f32 = x => { const b = new DataView(new ArrayBuffer(4)); b.setFloat32(0, x); return [0, 1, 2, 3].map(i => b.getUint8(i)); };
  const name = s => {
    const z = [...String(s)].slice(0, 60).join(''), o = u16(z.length + 1);
    for (let i = 0; i < z.length; i++) o.push(...u16(z.charCodeAt(i)));
    o.push(0, 0);
    return o;
  };
  let n = 0;
  gruppen.forEach(g => {
    const nm = name(g.n); teile.push(...u16(0xC001), ...u32(nm.length), ...nm); n++;
    g.farben.forEach(f => { const nm2 = name(f.n), d = [...nm2, ...[82, 71, 66, 32], ...f32(f.rgb[0] / 255), ...f32(f.rgb[1] / 255), ...f32(f.rgb[2] / 255), ...u16(2)]; teile.push(...u16(1), ...u32(d.length), ...d); n++; });
    teile.push(...u16(0xC002), ...u32(0)); n++;
  });
  const kopf = [65, 83, 69, 70, ...u16(1), ...u16(0), ...u32(n)];
  const datei = new Uint8Array(kopf.length + teile.length);
  datei.set(kopf);
  datei.set(teile, kopf.length);
  return datei;
}
/* ZIP ohne Packen (STORE), mit CRC-32 */
const CRC = (() => { const tb = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; tb[n] = c >>> 0; } return tb; })();
function crc32(u) { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
async function zip(dateien) {
  const enc = new TextEncoder(), lokal = [], zentral = []; let pos = 0;
  const u16 = n => [n & 255, n >> 8 & 255], u32 = n => [n & 255, n >>> 8 & 255, n >>> 16 & 255, n >>> 24 & 255];
  for (const [nm, blob] of dateien) {
    const d = new Uint8Array(await blob.arrayBuffer()), n = enc.encode(nm), c = crc32(d);
    const kopf = [...u32(0x04034b50), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(c), ...u32(d.length), ...u32(d.length), ...u16(n.length), ...u16(0)];
    lokal.push(new Uint8Array(kopf), n, d);
    zentral.push(new Uint8Array([...u32(0x02014b50), ...u16(20), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(c), ...u32(d.length), ...u32(d.length), ...u16(n.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(pos)]), n);
    pos += kopf.length + n.length + d.length;
  }
  const zl = zentral.reduce((a, x) => a + x.length, 0);
  return new Blob([...lokal, ...zentral, new Uint8Array([...u32(0x06054b50), ...u16(0), ...u16(0), ...u16(dateien.length), ...u16(dateien.length), ...u32(zl), ...u32(pos), ...u16(0)])], { type: 'application/zip' });
}
async function schriftDateien() {
  const l = [];
  for (const s of S.d.schriften) { const r = await fetch(s.d); if (!r.ok) throw new Error(s.datei); l.push([`schriften/${s.datei}`, await r.blob()]); }
  l.push(['schriften/HINWEISE.txt', new Blob([`Schriften von ${HAUS_NAME}\n\n${S.d.schriften.map(s => `${s.n} · ${s.r}${s.e && s.e !== s.r ? ' · ' + s.e : ''} (${s.datei})`).join('\n')}\n`], { type: 'text/plain' })]);
  /* Copyright und Lizenz je Schrift (Robert 28.11.2026), wörtlich aus den Schriftdateien gelesen (lizenz_bau.js → schriften-lizenz.json). Ein voller
     Lizenztext liegt im Projekt nicht vor; fehlt die Angabe zu einer Schrift, steht sie hier nicht. */
  try {
    const lz = await (await fetch('schriften-lizenz.json', { cache: 'no-store' })).json();
    const z = S.d.schriften.filter(s => lz[s.datei] && (lz[s.datei].copyright || lz[s.datei].lizenz_adresse)).map(s => { const a = lz[s.datei];
      return [`${s.n} (${s.datei})`, a.copyright, a.lizenz, a.lizenz_adresse ? 'Lizenz · ' + a.lizenz_adresse : ''].filter(Boolean).join('\n'); });
    if (z.length) l.push(['schriften/LIZENZ.txt', new Blob([`Schriften von ${HAUS_NAME} · Urheberrecht und Lizenz\nAngaben aus den Schriftdateien.\n\n${z.join('\n\n')}\n`], { type: 'text/plain' })]);
  } catch (e) { /* ohne die Datei bleibt der ZIP wie vorher */ }
  /* Text der SIL Open Font License 1.1, unverändert von openfontlicense.org/documents/OFL.txt (Robert 28.11.2026: «Ja, Lizenztext beilegen»).
     Alle vier Schriften nennen in ihrer Datei diese Lizenz. Die Kopfzeilen mit <dates> sind Teil der Vorlage; die echten Copyright-Zeilen stehen in LICENCE.txt. */
  /* Der Server liefert keine .txt-Dateien aus (server.py, gesperrte Endungen); der Text liegt deshalb wörtlich in schriften-ofl.json (Quelle OFL.txt daneben). */
  try { const r = await fetch('schriften-ofl.json', { cache: 'no-store' }); if (r.ok) { const o = await r.json(); if (o.text) l.push(['schriften/OFL.txt', new Blob([o.text], { type: 'text/plain' })]); } } catch (e) { /* ohne Netz bleibt der ZIP ohne den Text */ }
  return l;
}
/* Alle Dateien der Ansicht als Liste [name, Blob] */
async function alleDateien() {
  const l = [];
  for (const e of S.d.zeichen) for (const v of VARIANTEN) { const svg = await zeichenSvg(e.id, v.farbe()); l.push([`${S_}-${dateiTeil(e.id)}-${dateiTeil(v.k)}.svg`, new Blob([svg], { type: 'image/svg+xml' })], [`${S_}-${dateiTeil(e.id)}-${dateiTeil(v.k)}.png`, await svgZuPng(svg, 2000)]); }
  for (const v of TAPETEN) l.push([`${S_}-muster-${dateiTeil(v.k)}.svg`, await tapeteSvg(v)], [`${S_}-muster-${dateiTeil(v.k)}.png`, await tapetePng(v)]);
  const fd = farbDateien(); l.push([`${S_}-farben.css`, fd.css], [`${S_}-farben.json`, fd.json], [`${S_}-farben.ase`, fd.ase]);
  l.push(...await schriftDateien());
  return l;
}
async function zipAlle(knopf) {
  if (knopf.dataset.laeuft) return; knopf.dataset.laeuft = '1'; melde(t('datei_wird'));
  try { speichereBlob(await zip(await alleDateien()), `${S_}-markendateien.zip`); }
  catch (e) { dateiFehler(); }
  finally { delete knopf.dataset.laeuft; }
}
/* Ein Knopf einer Datei: erst beim Klick gemacht (immer aus dem aktuellen Stand) */
async function eineDatei(art, a) {
  if (art === 'zeichen') { const svg = await zeichenSvg(a.zeichen, VARIANTEN.find(v => v.k === a.v).farbe()); return a.fmt === 'svg' ? new Blob([svg], { type: 'image/svg+xml' }) : svgZuPng(svg, 2000); }
  if (art === 'tapete') { const v = TAPETEN.find(x => x.k === a.v); return a.fmt === 'svg' ? tapeteSvg(v) : tapetePng(v); }
  if (art === 'farben') return farbDateien()[a.fmt];
  if (art === 'schriften') return zip(await schriftDateien());
  throw new Error('?');
}
/* Muster als Bild (Prüfung 23.11.2026): dieselben 46-px-Kacheln wie der Hintergrund, aber als <img>, damit die Tafel sichtbar ein Bild trägt.
   Ein grosses SVG mit dem Muster als Füllung, ungestreckt (object-fit:none) oben links angesetzt. */
const TB = new Map();
function tapetenEinsetzen(w = document) {
  $$('[data-tapete]', w).forEach(el => {
    const v = TAPETEN.find(x => x.k === el.dataset.tapete); if (!v || el.querySelector('img')) return;
    if (!TB.has(v.k)) TB.set(v.k, fetch(v.svg).then(r => r.ok ? r.text() : Promise.reject(new Error(r.status))).then(svg => {
      const innen = svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
      /* Prüfung 07.12.2026, livre-F27: Vorschau 1104 × 736 (24 × 16 Felder) statt 2024 × 1380; das Feld ist höchstens rund 535 px breit */
      const gross = `<svg xmlns="http://www.w3.org/2000/svg" width="1104" height="736" viewBox="0 0 1104 736"><defs><pattern id="m" width="${TK}" height="${TK}" patternUnits="userSpaceOnUse">${innen}</pattern></defs><rect width="1104" height="736" fill="${v.boden}"/><rect width="1104" height="736" fill="url(#m)"/></svg>`;
      return URL.createObjectURL(new Blob([gross], { type: 'image/svg+xml' }));
    }).catch(e => { TB.delete(v.k); throw e; }));
    TB.get(v.k).then(u => { if (!el.querySelector('img')) el.insertAdjacentHTML('afterbegin', `<img src="${u}" width="1104" height="736" alt="" decoding="sync">`); }, () => { /* fehlt: der Hintergrund zeigt das Muster */ });
  });
}
function zeichenEinsetzen(w = document) {
  tapetenEinsetzen(w);
  $$('[data-zeichen]', w).forEach(el => {
    const v = VARIANTEN.find(x => x.k === el.dataset.farbe) || VARIANTEN[0];
    const cap = el.closest('.dx-bdl') ? 176 : el.closest('.li-dkf--et') ? (el.closest('.li-zwei') ? 192 : 140) : 240;
    zeichenSvg(el.dataset.zeichen, v.farbe()).then(svg => { el.innerHTML = zeichenBild(svg, cap); }, () => { /* fehlt im Fundus: Feld bleibt leer */ });
  });
}
const NAME_E = (LI.zeichen && LI.zeichen.block) || {};   // Blöcke der Vorlage: Wortmarke · Ampersand (THE CAT ohne GUN raus, Robert 23.11.2026)
function dateien() {
  const tafeln = e => { const b = NAME_E[e.id]; const n = b ? t('d_' + b) : e.name;
    return VARIANTEN.map(v => zeichenKachel(e.id, v.k, v.grund, `${(x => x[0].toUpperCase() + x.slice(1))(n.replace(/^The /, ''))} · ${vName(v.k)}`, (x => x[0].toUpperCase() + x.slice(1))(t(v.grund)) + ' · SVG, PNG 2000 px', e.id === ET)).join(''); };
  const zeichenBloecke = S.d.zeichen.map(e => { const b = NAME_E[e.id];
    return `${st(e.id === ET ? 'kopie' : 'datei', esc(b ? t('d_' + b) : e.name), e.id === ET ? 'Where there is little room' : `${vName('schwarz')} for light grounds, ${vName('weiss')} for dark grounds`, b ? t('d_' + b + '_s') : (e.satz || ''))}<div class="dx-bdat li-zwei">${tafeln(e)}</div>`; }).join('');
  const muster = TAPETEN.map(v => `<div class="dx-dk dx-p" data-r><div class="dx-dkf li-tapete li-tapete--${v.grund}" data-tapete="${v.k}" style="background-image:url(${v.svg});background-color:${v.boden}"></div>
      <div class="dx-dkt"><div><b>${esc(t('v_' + v.k))}</b><i>SVG · PNG ${TPNG} px</i></div><span class="dx-dkb">${['svg', 'png'].map(f => `<button type="button" data-datei="tapete" data-v="${v.k}" data-fmt="${f}" aria-label="${esc(t('d_tapete'))} ${esc(t('v_' + v.k))} ${f.toUpperCase()}">${f.toUpperCase()}</button>`).join('')}</span></div></div>`).join('');
  /* Farben sortiert und als Farbleiste (Robert 05.12.2026: «besser sortieren, … strukturieren … schöner dargestellt … von links nach rechts auffüllen»):
     je Gruppe zuerst die Grundtöne von dunkel nach hell, dann die Farben nach dem Farbkreis (Rot, Braun und Orange, Gelb, Grün, Violett).
     Die Felder stossen aneinander wie auf einer Farbkarte; jede Reihe ist voll breit (palette() verteilt die Felder gleichmässig auf die Reihen). */
  const gruppen = farbLeisten();
  /* Schriften als Liste, eine Zeile je Schrift (Robert 05.12.2026: «übersichtlicher»): Probe, Name mit Einsatz und Stärken, Satzprobe, Datei */
  const schriften = S.d.schriften.map(s => { const fam = esc(s.fam).replace(/'/g, '');
    return `<div class="li-sz"><em class="li-sz__aa" style="font-family:'${fam}',serif" aria-hidden="true">Aa</em><div class="li-sz__n" data-sprache-nicht><b>${esc(s.n)}</b><i>${esc(s.r)}</i>${s.w ? `<i class="li-sz__w">${esc(s.w)}</i>` : ''}</div>
      <span class="li-sz__p" data-sprache-nicht style="font-family:'${fam}',serif">${esc(s.p)}</span><span class="dx-dkb"><a href="${esc(s.d)}" download="${esc(s.datei)}">WOFF2</a></span></div>`; }).join('');
  return `${titel('dateien', t('d_titel'), t('d_satz'), knopf(esc(t('alles_zip')), 'zip', 'gold', { attr: 'data-zip-alle' }) + knopf(esc(t('buch')), 'buch', '', { href: MARKE }))}
    ${zeichenBloecke}
    ${st('rahmen', esc(t('d_tapete')), 'On dark and on light', t('d_tapete_s'))}<div class="dx-bdat li-zwei">${muster}</div>
    ${st('palette', esc(t('d_farben')), `${zahl(S.d.stand.farben)} colours in ${zahl(S.d.gruppen.length)} groups`, t('d_farben_s'))}${gruppen}${farbHinweis()}
    ${schriften ? `${st('buch', esc(t('d_schriften')), 'WOFF2, all of them in one ZIP', t('d_schriften_s'))}<div class="li-sliste dx-p" data-r>${schriften}</div>
    <div class="dx-fhin dx-p" data-r><span class="dx-stp">${ic('zip', 'mi')}${esc(t('d_schriften'))}: ${S.d.schriften.map(s => esc(s.n)).join(', ')}</span><span class="dx-wr"><button class="dx-chip" type="button" data-datei="schriften" data-fmt="zip">${ic('download')}ZIP</button></span></div>` : ''}
    ${bleiste()}`;
}
function zwei(s) { const i = s.lastIndexOf(' '); return i > 0 ? `${esc(s.slice(0, i))} <em>${esc(s.slice(i + 1))}</em>` : esc(s); }
/* Fehlerjagd 14.12.2026: die Meldung «Copied · #25210F» blieb englisch (die Wortliste kennt nur «Copied» allein); sie wird hier übersetzt gesetzt */
async function kopiere(w, el, meldung = null) {
  let kopiert = false;
  try {
    await navigator.clipboard.writeText(w);
    kopiert = true;
  } catch (e) {
    const fokus = document.activeElement;
    const x = document.createElement('textarea');
    x.value = w;
    x.readOnly = true;
    x.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(x);
    x.select();
    try { kopiert = document.execCommand('copy'); }
    catch (e) { /* Der Browser lässt Kopieren nicht zu. */ }
    finally { x.remove(); fokus?.focus({ preventScroll: true }); }
  }
  if (!kopiert) return melde('Das Kopieren hat nicht geklappt. Markieren Sie den Text und kopieren Sie ihn von Hand.', true, true);
  if (el) { el.classList.add('kopiert'); setTimeout(() => el.classList.remove('kopiert'), 1400); }
  melde(meldung ? tt(meldung) : tt(t('kopiert')) + ' · ' + w, false, true);
}
const DATEINAME = a => a.dataset.datei === 'zeichen' ? `${S_}-${dateiTeil(a.dataset.z)}-${dateiTeil(a.dataset.v)}.${a.dataset.fmt}` : a.dataset.datei === 'tapete' ? `${S_}-muster-${dateiTeil(a.dataset.v)}.${a.dataset.fmt}`
  : a.dataset.datei === 'farben' ? `${S_}-farben.${a.dataset.fmt}` : `${S_}-schriften.zip`;
function dateienLeben() { /* Knöpfe bindet binde() für jede Ansicht */ }

/* ---------------------------------------------------------------- Colour check (Farbmessung der Vorlage ohne KI, im Browser gerechnet) */
function pruefung() {
  return `${titel('pruefung', t('p_titel'), t('p_satz'))}<div id="li-pr"></div><div id="li-bsp-erg"></div>${bleiste()}`;
}
function pruefungLeben() { S.ergebnis ? ergebnis(S.ergebnis) : feld(); if (!S.ergebnis && /[?&]beispiel=1/.test(location.search)) beispielPruefung(); }
/* Beispiel: ein eigens gezeichneter Entwurf (beispiel/entwurf.png), gemessen mit derselben Messung, als Beispiel beschriftet */
async function beispielMessung() {
  if (S.bspJ) return S.bspJ;
  const r = await fetch('beispiel/entwurf.png'); if (!r.ok) throw new Error(r.status);
  const url = URL.createObjectURL(await r.blob());
  const stand = S.d;
  try {
    const j = await messe({ name: 'beispiel-entwurf.png', daten: url });
    if (stand !== S.d) { URL.revokeObjectURL(j.vorschau); return null; }
    j.beispiel = true; S.bspJ = j; return j;
  } finally { URL.revokeObjectURL(url); }
}
async function beispielPruefung() {
  if (S.bspLauf) return;
  const lauf = S.bspLauf = {};
  try {
    const j = await beispielMessung();
    if (!j || lauf !== S.bspLauf || S.datei || S.ergebnis) return;
    S.ergebnis = j;
    if (S.ansicht === 'pruefung') ergebnis(j);
  } catch (e) {
    if (lauf === S.bspLauf && S.ansicht === 'pruefung') melde(t('p_fehler'), true);
  } finally { if (lauf === S.bspLauf) S.bspLauf = null; }
}
function feld() {
  const d = S.datei;
  $('#li-pr').innerHTML = `<div class="dx-p li-feld" id="li-feld" data-r>
      <input type="file" id="li-datei" accept="image/jpeg,image/png,image/webp" hidden>
      <div class="dx-drop li-feld__in">
        ${d ? `<div class="li-feld__vor"><img src="${d.bild}" alt=""></div><p class="li-feld__name"><b data-sprache-nicht>${esc(d.name)}</b><small>${(d.groesse / 1e6).toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} MB</small></p>`
          : `${ic('pipette')}<span>${esc(t('p_feld'))}</span><em>${esc(t('p_feld2'))}</em>`}
        <div class="li-feld__kn">${knopf(esc(t('p_waehlen')), 'upload', d ? '' : 'gold', { attr: 'id="li-waehle"' })}${d ? knopf(esc(t('p_pruefen')), 'pipette', 'gold', { attr: 'id="li-los"' }) : ''}</div>
        ${d ? '' : `<p class="li-bsp"><button class="li-link" type="button" id="li-bsp">${esc(t('p_beispiel'))}</button></p>`}
      </div>
      <p class="dx-abf li-privat">${ic('check', 'ck')}<span>${esc(t('p_privat'))}</span></p>
    </div>`;
  const inp = $('#li-datei'), fl = $('#li-feld');
  $('#li-waehle').onclick = () => inp.click();
  inp.onchange = () => inp.files[0] && nimm(inp.files[0]);
  ['dragenter', 'dragover'].forEach(n => fl.addEventListener(n, e => { e.preventDefault(); fl.classList.add('ueber'); }));
  ['dragleave', 'drop'].forEach(n => fl.addEventListener(n, e => { e.preventDefault(); fl.classList.remove('ueber'); }));
  fl.addEventListener('drop', e => { const f = e.dataTransfer.files[0]; if (f) nimm(f); });
  if ($('#li-los')) $('#li-los').onclick = pruefe;
  if ($('#li-bsp')) $('#li-bsp').onclick = () => { const u = $('#li-bsp-erg'); if (u && u.firstChild) u.scrollIntoView({ behavior: RUHIG() ? 'auto' : 'smooth', block: 'start' }); else beispielPruefung(); };
  auftritte($('#li-pr'), true);
  beispielUnten(!d);
}
/* R20: unter dem leeren Feld steht immer eine fertige Beispiel-Messung, deutlich als Beispiel beschriftet */
async function beispielUnten(an) {
  const u = $('#li-bsp-erg'); if (!u) return;
  if (!an) { u.innerHTML = ''; return; }
  /* Flüssig (Oberchat 06.12.2026, LEISTUNG.md): die Beispiel-Messung rechnet erst, wenn die Auftritte der Ansicht durch sind (1,7 s), in einer ruhigen Pause,
     damit sie keinen Auftritt anhält; einmal gerechnet steht sie bei jedem weiteren Besuch sofort da */
  if (!S.bspJ) { await new Promise(r => setTimeout(r, 1700)); await new Promise(r => (window.requestIdleCallback ? requestIdleCallback(r, { timeout: 800 }) : setTimeout(r, 0))); }
  try {
    const j = await beispielMessung();
    if (!j || S.datei || S.ergebnis || S.ansicht !== 'pruefung' || u !== $('#li-bsp-erg')) return;
    $('#li-bsp-erg').innerHTML = '<div class="li-bsp-unten"></div>'; ergebnis(j, $('#li-bsp-erg .li-bsp-unten'));
  } catch (e) { /* ohne Beispiel bleibt das Feld */ }
}
/* Eine Fehlermeldung des Colour check gilt nur für den Versuch, der sie ausgelöst hat (Prüfung 07.12.2026, livre-F11): sobald ein neuer Entwurf kommt oder ein
   Ergebnis steht, geht sie weg, statt 9 s über «What to do now» zu liegen */
function fehlerWeg() { $$('#meldung .quit.fehl').forEach(q => q.remove()); }
function nimm(f) {
  fehlerWeg();
  if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { melde(t('p_typ'), true); return; }
  if (f.size > 30 * 1024 * 1024) { melde(t('p_gross'), true); return; }
  S.bspLauf = null;
  pruefErgebnisWeg();
  /* Prüfung 07.12.2026, livre-F44 (Rest 09.12.2026): der Entwurf bleibt eine Datei im Speicher (Objekt-Adresse) statt eines Texts von bis zu 40 MB, der zweimal
     ins HTML geschrieben wurde; die alte Adresse wird freigegeben */
  dateiWeg();
  const u = URL.createObjectURL(f);
  S.datei = { name: f.name, typ: f.type, groesse: f.size, daten: u, bild: u };
  feld();
}
function dateiWeg() { if (S.datei && /^blob:/.test(S.datei.daten || '')) URL.revokeObjectURL(S.datei.daten); S.datei = null; }
function pruefErgebnisWeg() {
  if (S.ergebnis && S.ergebnis !== S.bspJ) URL.revokeObjectURL(S.ergebnis.vorschau);
  S.ergebnis = null;
}
async function pruefe() {
  const d = S.datei; if (!d) return;
  fehlerWeg();
  const lauf = {};
  S.prueflauf = lauf;
  const aktuell = () => S.prueflauf === lauf && S.datei === d;
  const schritte = [t('p_schritt1'), t('p_schritt2'), t('p_schritt3')];
  $('#li-pr').innerHTML = `<div class="dx-p li-lauf" data-r><div class="li-lauf__b"><img src="${d.bild}" alt=""><span class="li-scan"></span></div>
    <div><p class="dx-mono">${ic('pipette', 'mi')}${esc(t('pruefung'))}</p><ol class="li-schritte">${schritte.map((s, i) => `<li data-i="${i}"><i></i><span>${esc(s)}</span></li>`).join('')}</ol><p class="leise">${esc(t('p_dauer'))}</p></div></div>`;
  auftritte($('#li-pr'), true);
  const li = $$('.li-schritte li');
  let n = 0; li[0].classList.add('an');
  const uhr = setInterval(() => { if (n < 2) { li[n].classList.replace('an', 'fertig'); n++; li[n].classList.add('an'); } }, 700);
  try {
    const [j] = await Promise.all([messe(d), new Promise(r => setTimeout(r, 1500))]);
    clearInterval(uhr); li.forEach(x => { x.classList.remove('an'); x.classList.add('fertig'); });
    if (!aktuell()) { URL.revokeObjectURL(j.vorschau); return; }
    S.ergebnis = j;
    setTimeout(() => { if (aktuell() && S.ansicht === 'pruefung') ergebnis(j); }, 380);
  } catch (e) {
    clearInterval(uhr);
    if (aktuell() && S.ansicht === 'pruefung') {
      melde(tt(t('p_fehler')) + ' · ' + tt(e.message), true, true);
      feld();
    }
  }
}
/* Messung (Umbau von livre.py farben() der Vorlage): Bild auf 600 px, unruhige Stellen (Kanten, Schrift) weglassen, Töne nach Median-Schnitt,
   je Ton Anteil, nächste Farbe des Hauses und Abstand ΔE 2000 (unter 5 gleich, bis 12 nah, darüber fremd); dazu reines Schwarz gesondert. */
/* Rechnen im Worker (Prüfung 07.12.2026, livre-F01, livre-F34): messung.js zählt, schneidet und vergleicht ausserhalb des Hauptprogramms, Klicks, Scrollen und
   die Laufanzeige bleiben frei. Ein Worker für alle Messungen; kann der Browser keinen starten, rechnet dieselbe Datei als Skript im Hauptprogramm. */
let MESS_W = null, MESS_N = 0;
const MESS_OFFEN = new Map();
function messWorker() {
  if (MESS_W !== null) return MESS_W;
  try {
    MESS_W = new Worker('messung.js?v=09b353f144');
    MESS_W.onmessage = e => { const o = MESS_OFFEN.get(e.data.id); if (!o) return; MESS_OFFEN.delete(e.data.id); if (e.data.fehler) o.nein(new Error(e.data.fehler)); else o.ok(e.data.messung); };
    MESS_W.onerror = e => { e.preventDefault && e.preventDefault(); MESS_W = false; MESS_OFFEN.forEach(o => o.lokal()); MESS_OFFEN.clear(); };
  } catch (e) { MESS_W = false; }
  return MESS_W;
}
function messLokal() {
  if (window.LiMessung) return Promise.resolve(window.LiMessung);
  return new Promise((ok, nein) => { const sc = document.createElement('script'); sc.src = 'messung.js?v=09b353f144'; sc.onload = () => window.LiMessung ? ok(window.LiMessung) : nein(new Error('messung.js')); sc.onerror = () => nein(new Error('messung.js')); document.head.appendChild(sc); });
}
function rechne(px, W, H) {
  const farben = S.d.farben.map(f => ({ k: f.k, n: f.n, h: f.h, rgb: f.rgb }));
  const lokal = () => messLokal().then(m => m.auswerten(px, W, H, farben));
  const w = messWorker(); if (!w) return lokal();
  return new Promise((ok, nein) => {
    const id = ++MESS_N; MESS_OFFEN.set(id, { ok, nein, lokal: () => lokal().then(ok, nein) });
    const kopie = px.slice().buffer;   /* die Kopie wandert zum Worker, die Bildpunkte bleiben hier unberührt */
    try { w.postMessage({ id, px: kopie, W, H, farben }, [kopie]); } catch (e) { MESS_OFFEN.delete(id); lokal().then(ok, nein); }
  });
}
function messe(d) {
  return new Promise((ok, nein) => {
    const i = new Image();
    /* erst fertig entschlüsseln (ausserhalb des Hauptprogramms), dann zeichnen: drawImage muss das Bild nicht mehr im selben Schritt entpacken */
    /* Prüfung 07.12.2026, livre-F49 (Rest 09.12.2026): jeder Fehler in der Rechnung lehnt die Messung ab (Meldung statt einer Laufanzeige ohne Ende) */
    i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(weiter).catch(e => nein(e instanceof Error ? e : new Error(t('p_kaputt'))));
    const weiter = () => {
      if (!S.d || !S.d.farben.length) return nein(new Error(t('p_keine_farben')));
      const W0 = i.naturalWidth, H0 = i.naturalHeight;
      if (!W0 || !H0) return nein(new Error(t('p_kaputt')));
      if (W0 * H0 > 100e6) return nein(new Error(t('p_riesig', zahl(W0), zahl(H0))));
      const sk = Math.min(1, 600 / Math.max(W0, H0)), W = Math.max(1, Math.round(W0 * sk)), H = Math.max(1, Math.round(H0 * sk));
      /* Firefox-Durchgang 10.12.2026: drawImage verkleinert in jedem Browser anders (Firefox, Chromium und Safari mitteln die Bildpunkte verschieden), der
         Median-Schnitt teilte darum anders und «Colour check» meldete je Browser andere Töne und Anteile. Das Bild wird jetzt in Streifen 1:1 gelesen und hier
         selbst auf 600 px gemittelt (jeder Zielpunkt = Mittel der Bildpunkte darunter), in allen Browsern gleich. */
      const px = new Uint8ClampedArray(W * H * 4);
      if (sk === 1) {
        const c = document.createElement('canvas'); c.width = W; c.height = H;
        const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); x.drawImage(i, 0, 0);
        px.set(x.getImageData(0, 0, W, H).data);
      } else {
        const sum = new Float64Array(W * H * 3), zahlN = new Uint32Array(W * H), zx = new Uint32Array(W0);
        for (let a = 0; a < W0; a++) zx[a] = Math.min(W - 1, Math.floor(a * W / W0));
        const SH = Math.max(1, Math.min(H0, Math.floor(4e6 / W0))), c = document.createElement('canvas'); c.width = W0; c.height = SH;
        const x = c.getContext('2d', { willReadFrequently: true });
        for (let y0 = 0; y0 < H0; y0 += SH) {
          const hh = Math.min(SH, H0 - y0); x.fillStyle = '#ffffff'; x.fillRect(0, 0, W0, SH); x.drawImage(i, 0, y0, W0, hh, 0, 0, W0, hh);
          const q = x.getImageData(0, 0, W0, hh).data;
          for (let yy = 0; yy < hh; yy++) {
            const zr = Math.min(H - 1, Math.floor((y0 + yy) * H / H0)) * W, o0 = yy * W0 * 4;
            for (let a = 0; a < W0; a++) { const z = zr + zx[a], o = o0 + a * 4, z3 = z * 3; sum[z3] += q[o]; sum[z3 + 1] += q[o + 1]; sum[z3 + 2] += q[o + 2]; zahlN[z]++; }
          }
        }
        for (let z = 0; z < W * H; z++) { const n = zahlN[z] || 1; px[z * 4] = Math.round(sum[z * 3] / n); px[z * 4 + 1] = Math.round(sum[z * 3 + 1] / n); px[z * 4 + 2] = Math.round(sum[z * 3 + 2] / n); px[z * 4 + 3] = 255; }
      }
      const v = document.createElement('canvas'), vs = Math.min(1, 900 / Math.max(W0, H0)); v.width = Math.max(1, Math.round(W0 * vs)); v.height = Math.max(1, Math.round(H0 * vs));
      const vx = v.getContext('2d'); vx.fillStyle = '#ffffff'; vx.fillRect(0, 0, v.width, v.height); vx.drawImage(i, 0, 0, v.width, v.height);
      /* Vorschau als Datei im Speicher (toBlob packt ausserhalb des Hauptprogramms) und schon entschlüsselt, wenn das Ergebnis sie zeigt: ein grosses Bild als
         data:-Adresse wurde beim ersten Zeichnen im Hauptprogramm entpackt (ein Bild von 87 bis 177 ms, livre-F01). Für «Save result» wird sie erst beim Sichern
         zur data:-Adresse. */
      const vp = new Promise(r => v.toBlob(r, 'image/jpeg', .82)).then(b => {
        if (!b) return { u: v.toDataURL('image/jpeg', .82) };
        const u = URL.createObjectURL(b), vb = new Image(); vb.src = u;
        return (vb.decode ? vb.decode().catch(() => {}) : Promise.resolve()).then(() => ({ u, b, vb }));
      });
      Promise.all([rechne(px, W, H), vp]).then(([messung, vo]) => ok({ name: d.name, groesse: [W0, H0], messung, vorschau: vo.u, vblob: vo.b }), nein);
    };
    i.onerror = () => nein(new Error(t('p_kaputt')));
    i.src = d.daten;
  });
}
/* Anteil und Satz in Alltagswörtern (Robert 23.11.2026: «sowas versteht keiner»): keine Codes, kein ΔE, keine Prozentspalte */
function anteilWort(x, rahmen) { return t(rahmen && x < .01 ? 'a_nichts' : x >= .65 ? 'a_fast_alles' : x >= .35 ? 'a_haelfte' : x >= .18 ? 'a_viertel' : x >= .06 ? 'a_etwas' : 'a_klein'); }
const tonSatz = x => t('p_' + x.urteil, x.name);
/* Codex-Gegenprüfung 17.12.2026: «Colour by colour» zeigt die acht grössten Töne und dazu jeden kleineren, der nicht zum Haus gehört oder nur nahe dran ist
   (vorher fiel z. B. ein fremdes Blau mit 6,6 % als neunter Ton heraus). Bei ungerader Zahl kommt der nächste kleinere Ton dazu, damit die zwei Spalten voll bleiben. */
function toeneTeilen(m) {
  const haupt = m.toene.slice(0, 8), rest = [];
  m.toene.slice(8).forEach(x => (x.urteil !== 'gleich' ? haupt : rest).push(x));
  if (haupt.length > 8 && haupt.length % 2 && rest.length) haupt.push(rest.shift());
  return { haupt, rest };
}
function ergebnis(j, ziel) {
  const Z = ziel || $('#li-pr');
  if (!ziel) fehlerWeg();
  const m = j.messung;
  /* Anteilsband: die Füllung läuft beim Hereinscrollen von links ein, jedes Mal wieder (FLUESSIG.md Punkt 3), der Rahmen steht */
  const band = `<p class="li-fband" aria-hidden="true"><span class="li-fband__f">${m.toene.map(x => `<i style="flex:${Math.max(.004, x.anteil)};background:${x.hex}"></i>`).join('')}</span></p>`;
  const { haupt: HAUPT, rest: REST } = toeneTeilen(m);
  const schwarzName = (S.d.farben.find(f => f.k === V_ID('schwarz')) || {}).n || 'Black';   // KINILAW: dunkelste Hausfarbe aus der Hausdatei (Tablea)
  const sonder = [m.schwarz > .01 ? t('p_schwarz', anteilWort(m.schwarz), schwarzName) : '', j.groesse && j.groesse[0] < 900 ? t('p_klein', zahl(j.groesse[0])) : ''].filter(Boolean);
  /* Prüfung 07.12.2026, livre-F12: «Most of the draft is in the colours of the house» nur, wenn keine fremde Farbe einen sichtbaren Teil (ab 6 %) hat */
  const fremdGross = m.toene.some(x => x.urteil === 'fremd' && x.anteil >= .06);
  const fazit = m.im_rahmen >= .75 && !fremdGross ? t('p_fazit_gut') : m.im_rahmen >= .4 ? t('p_fazit_mittel') : t('p_fazit_schlecht');
  /* Farbe für Farbe: links die Farbe aus dem Entwurf, daneben die nächste Farbe des Hauses mit Namen; was nicht passt, zuerst */
  const reihe = { fremd: 0, nah: 1, gleich: 2 };
  const punkte = HAUPT.slice().sort((a, b) => reihe[a.urteil] - reihe[b.urteil] || b.anteil - a.anteil).map((p, i) => `<li class="li-pk li-pk--${p.urteil === 'fremd' ? 'passt_nicht' : p.urteil === 'nah' ? 'achten' : 'passt'}" data-r style="--i:${i}">
      <span class="li-pk__m"><span class="li-pk__f"><i style="background:${p.hex}"></i><small>${esc(t('p_entwurf'))}</small></span><span class="li-pk__f"><i style="background:${esc(p.palette)}"></i><small>${esc(p.name)}</small></span></span>
      <span class="li-pk__t"><b>${esc(tonSatz(p))}</b><span>${esc(anteilWort(p.anteil))}</span></span></li>`).join('');
  if (!ziel) { const u = $('#li-bsp-erg'); if (u) u.innerHTML = ''; }
  Z.innerHTML = `<div class="li-erg">
    <aside class="li-erg__l">
      <figure class="dx-p li-erg__bild" data-r><img src="${j.vorschau}" alt="${esc(j.name)}" data-sprache-nicht decoding="async"><figcaption><b data-sprache-nicht>${esc(j.name)}</b>${j.groesse ? `<small>${esc(t('p_seiten', zahl(j.groesse[0]), zahl(j.groesse[1])))}</small>` : ''}</figcaption></figure>
    </aside>
    <div class="li-erg__r">
      ${j.beispiel ? `<p class="dx-p li-hinweis li-hinweis--bsp" data-r><b class="dx-mono">Example</b>${esc(t('p_beispiel_h'))}</p>` : ''}
      <section class="dx-p li-gesamt" data-r><p class="dx-mono">${esc(t('p_gesamt'))}</p><p class="li-gesamt__s">${esc(fazit)}</p></section>
      <section class="dx-p li-erg__farben" data-r><h3>${esc(t('p_farben'))}</h3><p class="leise">${esc(t('p_farben_s'))}</p>
        ${band}<p class="li-rahmen-s">${esc(t('p_rahmen', anteilWort(m.im_rahmen, true)))}</p>
        ${sonder.length ? `<ul class="li-sonder">${sonder.map(s => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}</section>
    </div></div>
    ${wasTun(j)}
    <div class="li-erg-liste">
      ${st('pipette', esc(t('p_liste')), j.beispiel ? 'Example' : `<span data-sprache-nicht>${esc(j.name)}</span>`, t('p_liste_s'))}
      <ol class="li-punkte li-punkte--zwei">${punkte}</ol>${REST.length ? `<p class="leise li-rest">${esc(t('p_rest', REST.length))}</p>` : ''}
      <div class="dx-wleist dx-p li-erg__kn"><span class="dx-stp">${ic('check', 'ck')}${esc(t('p_privat'))}</span><span class="dx-wr">${knopf(esc(t('p_neu')), 'upload', 'gold', { attr: 'data-neu' })}${knopf(esc(t('p_kopie')), 'kopie', '', { attr: 'data-kopie-erg' })}${knopf(esc(t('p_sichern')), 'download', '', { attr: 'data-sichern' })}</span></div>
    </div>`;
  auftritte(Z);
  ausgleich(Z);
  const kn = x => Z.querySelector(x);
  kn('[data-neu]').onclick = () => { pruefErgebnisWeg(); dateiWeg(); feld(); scrollTo({ top: 0, behavior: RUHIG() ? 'auto' : 'smooth' }); };
  kn('[data-kopie-erg]').onclick = () => kopiere(alsText(j), null, t('kopiert'));
  if (kn('[data-kopie-gestalter]')) kn('[data-kopie-gestalter]').onclick = e => kopiere(gestalterText(j), e.currentTarget, t('w_kopiert'));
  kn('[data-sichern]').onclick = async e => {
    const b = e.currentTarget;
    b.disabled = true;
    try { await sichere(j); } catch (_) { dateiFehler(); }
    finally { b.disabled = false; }
  };
}
/* Beide Spalten des Ergebnisses enden auf einer Linie (Fehlerbuch «Karten nie versetzt enden», Prüfung 23.11.2026 A1/35): die Bildfläche des Entwurfs
   nimmt den Unterschied auf, das Bild steht darin ganz und mittig. Nur nebeneinander; untereinander bleibt das Bild in seiner Grösse. */
function ausgleich(Z) {
  const l = Z.querySelector('.li-erg__l'), r = Z.querySelector('.li-erg__r'), img = Z.querySelector('.li-erg__bild img');
  if (!l || !r || !img) return;
  const los = () => {
    if (!img.isConnected) { if (ro) ro.disconnect(); return removeEventListener('resize', los); }
    const lb = l.getBoundingClientRect(), rb = r.getBoundingClientRect(), ib = { width: img.offsetWidth, height: img.offsetHeight };   // Bild ohne die laufende Auftritts-Bewegung messen
    if (Math.abs(lb.top - rb.top) > 2 || rb.left < lb.right) { if (img.style.height) { img.style.height = ''; img.classList.remove('li-erg__fest'); } return; }   // untereinander
    const nat = img.naturalWidth ? ib.width * img.naturalHeight / img.naturalWidth : 0, d = rb.height - lb.height;
    if (!nat || Math.abs(d) < 1) return;
    const neu = Math.round(Math.min(Math.max(220, ib.height + d), nat * 1.9));
    if (Math.abs(neu - ib.height) >= 1) { img.style.height = neu + 'px'; img.classList.add('li-erg__fest'); }
  };
  const ro = 'ResizeObserver' in window ? new ResizeObserver(() => requestAnimationFrame(los)) : null;
  if (ro) { ro.observe(l); ro.observe(r); }
  if (img.complete) los(); else img.addEventListener('load', los, { once: true });
  addEventListener('resize', los);
}
/* Was tun mit dem Ergebnis (Robert 05.12.2026: «ich weiß immer noch nicht, was ich jetzt mit den Ergebnissen anfangen soll»): die Farben, die nicht
   zum Haus gehören oder nur nahe dran sind, als Liste zum Ersetzen (Farbe im Entwurf → Farbe des Hauses mit Wert), fertig zum Kopieren für den Gestalter,
   und die zwei Schritte danach. Passt alles, steht dort, dass nichts zu ändern ist. */
const aendern = j => j.messung.toene.filter(x => x.urteil !== 'gleich').sort((a, b) => b.anteil - a.anteil);   /* alle Töne, nicht nur die acht grössten (Codex-Gegenprüfung 17.12.2026) */
function wasTun(j) {
  const liste = aendern(j);
  if (!liste.length) return `${st('check', esc(t('w_titel')), esc(t('w_unter')))}<section class="dx-p li-tun" data-r><ol class="li-tun__s"><li><span class="li-tun__n">${ic('check')}</span><div><b>${esc(t('w_gut'))}</b><p>${esc(t('w_guts'))}</p></div></li></ol></section>`;
  const zeilen = liste.map(x => `<li class="li-tw"><span class="li-tw__f"><i style="background:${x.hex}"></i><span><small>${esc(t('p_entwurf'))}</small><b class="dx-mono">${esc(x.hex.toUpperCase())}</b></span></span>
      <span class="li-tw__p">${ic('pfeil')}<small>${esc(t('w_zeile'))}</small></span>
      <span class="li-tw__f"><i style="background:${esc(x.palette)}"></i><span><small>${esc(x.name)}</small><b class="dx-mono">${esc(String(x.palette).toUpperCase())}</b></span></span>
      <em>${esc(anteilWort(x.anteil))}</em></li>`).join('');
  return `${st('check', esc(t('w_titel')), esc(t('w_unter')))}<section class="dx-p li-tun" data-r><ol class="li-tun__s">
      <li><span class="li-tun__n">1</span><div><b>${esc(t('w_1'))}</b><p>${esc(t('w_1s'))}</p><ul class="li-tun__l">${zeilen}</ul>
        <div class="li-tun__kn">${knopf(esc(t('w_kopie')), 'kopie', 'gold', { attr: 'data-kopie-gestalter' })}</div></div></li>
      <li><span class="li-tun__n">2</span><div><b>${esc(t('w_2'))}</b><p>${esc(t('w_2s'))}</p></div></li>
      <li><span class="li-tun__n">3</span><div><b>${esc(t('w_3'))}</b><p>${esc(t('w_3s'))}</p></div></li></ol></section>`;
}
/* KINILAW: Text für die Zwischenablage und die Datei geht an der Sprachschicht vorbei (sie übersetzt nur die Seite); hier Satz für Satz über HAUS_T */
const tt = s => (window.HAUS_T ? window.HAUS_T(s) : s);
function gestalterText(j) {
  const z = [tt(t('w_text_kopf', j.name)), ''];
  aendern(j).forEach(x => z.push(`- ${x.hex.toUpperCase()} (${(w => w.charAt(0).toLowerCase() + w.slice(1))(tt(anteilWort(x.anteil)))}) → ${x.name} ${String(x.palette).toUpperCase()}`));
  z.push('', tt(t('w_text_foto')));
  return z.join('\n');
}
function alsText(j) {
  const m = j.messung;
  const z = [`${tt(t('name'))} · ${tt(t('pruefung'))} · ${j.name}`, ''];
  if (j.beispiel) z.push(tt(t('p_beispiel_h')), '');
  z.push(tt(t('p_rahmen', anteilWort(m.im_rahmen, true))), '', tt(t('p_liste')) + ':');
  const { haupt, rest } = toeneTeilen(m);
  haupt.forEach(x => z.push(`  ${tt(anteilWort(x.anteil))}: ${tt(tonSatz(x))}`));
  if (rest.length) z.push('  ' + tt(t('p_rest', rest.length)));
  return z.join('\n');
}
async function sichere(j) {
  // nur auf ausdrücklichen Wunsch: eine Datei auf diesem Rechner, nichts auf dem Server
  const vorschau = j.vblob ? await new Promise(ok => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.onerror = () => ok(''); fr.readAsDataURL(j.vblob); }) : j.vorschau;
  const html = `<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(tt(t('name')))} · ${esc(j.name)}</title><body style="font:15px/1.6 system-ui;max-width:820px;margin:40px auto;color:#1e1c14;background:#f7f1e8;padding:0 20px;overflow-wrap:anywhere">
    <h1 style="font:400 30px/1.15 Georgia,serif;color:#16150e">${esc(tt(t('pruefung')))} · ${esc(j.name)}</h1><img src="${vorschau}" alt="" style="max-width:min(100%,360px);border-radius:12px"><pre style="white-space:pre-wrap;font:14px/1.6 system-ui">${esc(alsText(j))}</pre>
    <p style="color:#63512f;font-size:13px">${esc(tt(t('name')))} · ${esc(HAUS_NAME)} · ${hamburg.format(new Date())}</p></body>`;
  speichereBlob(new Blob([html], { type: 'text/html' }), 'farbpruefung-' + (kurz(j.name.replace(/\.[a-z0-9]+$/i, '')).slice(0, 60) || 'entwurf') + '.html');
}

/* ---------------------------------------------------------------- Fenster, Meldung */
let VORHER_FOKUS = null;
function fenster(html, name) {
  const f = $('#fenster');
  VORHER_FOKUS = document.activeElement;
  f.innerHTML = `<div class="fenster__k li-fk" role="dialog" aria-modal="true" aria-label="${esc(name || t('bilder'))}"><button class="rund fenster__zu" type="button" data-zu aria-label="${esc(t('schliessen'))}">${ZU}</button>${html}</div>`;
  f.hidden = false; document.body.classList.add('li-zu');
  $$('[data-zu]', f).forEach(b => b.onclick = fensterZu);
  f.onclick = e => { if (e.target === f) fensterZu(); };
  const zu = $('[data-zu]', f); if (zu) zu.focus({ preventScroll: true });
}
function fensterZu() {
  if (S.fensterZu) { S.fensterZu(); S.fensterZu = null; }
  $('#fenster').hidden = true; $('#fenster').innerHTML = ''; document.body.classList.remove('li-zu');
  if (VORHER_FOKUS && VORHER_FOKUS.focus) VORHER_FOKUS.focus({ preventScroll: true });
}
/* Firefox-Durchgang 10.12.2026 (in allen Browsern): Esc führt aus dem grossen Foto zurück zu den Fotos wie «Back», wenn kein Fenster offen ist und nicht in ein Feld geschrieben wird */
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (!$('#fenster').hidden) return fensterZu();
  if (S.foto && S.ansicht === 'bilder' && !e.target.closest('input, textarea, select, [contenteditable]') && $('[data-zurueck]')) { e.preventDefault(); zurueckZuFotos(); } });
const OK_Z = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5 6.6 11.5 12.5 4.8"/></svg>';
const FEHL_Z = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3.5v5.5M8 11.6v.4"/></svg>';
function melde(text, fehl = false, uebersetzt = false) {
  const m = $('#meldung'); while (m.children.length >= 3) m.firstChild.remove();
  const q = document.createElement('div');
  q.className = 'quit' + (fehl ? ' fehl' : '');
  q.setAttribute('role', fehl ? 'alert' : 'status');
  q.innerHTML = `<i class="quit__z">${fehl ? FEHL_Z : OK_Z}</i><div><b${uebersetzt ? ' data-sprache-nicht' : ''}>${esc(text)}</b></div><button type="button" aria-label="${esc(t('schliessen'))}">${ZU}</button>`;
  q.querySelector('button').onclick = () => q.remove();
  m.appendChild(q);
  setTimeout(() => q.remove(), fehl ? 9000 : 2600);
}

/* ---------------------------------------------------------------- Start */
/* Startfehler-Tür (R04): statt einer leeren Fläche sagt das Werkzeug, dass und warum es nicht startet */
function startfehler(grund) {
  if (window.LIVRE_KANAL) LIVRE_KANAL('Tür beim Start: ' + grund);   /* livre-F47: geht online an den Fehler-Kanal */
  window.LIVRE_BEREIT = true; clearTimeout(window.LIVRE_LADE); document.body.classList.add('li-bereit'); document.documentElement.classList.add('li-da');
  $('#ansicht').innerHTML = `<div class="dx-p li-tuer" role="alert"><span class="li-tuer__z">${ZEICHEN_N}</span><h1>${esc(t('tuer_t'))}</h1>
    <p class="li-tuer__g" data-sprache-nicht>Die Daten konnten nicht geladen werden.</p><p>${esc(t('tuer_hilfe'))}</p>
    <div class="dx-wkst">${knopf(esc(t('tuer_neu')), 'zurueck', 'gold', { attr: 'data-neu' })}${knopf(esc(t('anleitung')), 'guide', '', { href: 'anleitung.html', neu: true })}${knopf(esc(t('maison')), 'haus', '', { href: MAISON })}</div></div>`;
  const b = $('#ansicht [data-neu]'); if (b) b.onclick = () => location.reload();
}
/* Beigaben wie in den anderen Werkzeugen: «Zur Werkbank» (R19, nur aus der Werkbank geöffnet) und der kurze Rundgang (R18), Fassung wie livre.js */
function beigabe(src, daten) {
  const s = document.createElement('script'); s.src = src + '?v=' + ((($('script[src*="livre.js"]') || {}).src || '').split('v=')[1] || 1); s.defer = true;
  Object.entries(daten || {}).forEach(([k, v]) => s.setAttribute('data-' + k, v));
  document.body.appendChild(s);
}
/* Auftakt (R02): ruhig warten, bis Schriften und das Foto der ersten Bühne da sind, höchstens 2,5 s, dann alles auf einmal */
function bereit(ansicht) {
  const bild = new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = buehneVon(ansicht); if (i.decode) i.decode().then(r, r); });
  return Promise.race([Promise.all([document.fonts ? document.fonts.ready : 0, bild]), new Promise(r => setTimeout(r, 2500))]);
}
/* Veröffentlichung im Brand book editor innert Sekunden zeigen (Prüfung 23.11.2026, A5: Abnahme verlangt 5 s). Der Editor läuft auf einer anderen Adresse,
   sein Bescheid im Browser (BroadcastChannel) kommt hier nicht an. Deshalb alle 4 s nach der Kennung des veröffentlichten Stands schauen, nur solange die
   Seite sichtbar ist, und sofort, wenn Julie aus dem Editor zurück in dieses Fenster wechselt. Online ist stand.json eine fertige Datei der Website. */
function nachsehen(jetzt, neu) {
  let laeuft = false;
  const schau = () => {
    if (document.hidden || laeuft) return; laeuft = true;
    fetch(Fundus.basis + 'stand.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : r.text().then(() => null))
      .then(d => { if (d && d.kennung && (S.rueckfall || d.kennung !== jetzt())) return neu(); }).catch(() => { /* Netz weg: alter Stand bleibt */ }).finally(() => { laeuft = false; });
  };
  /* Prüfung 07.12.2026, livre-F43: alle 4 s nur lokal (der Editor läuft daneben); online genügt ein Blick beim Zurückkommen ins Fenster */
  if (['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname)) setInterval(schau, 4000);
  addEventListener('focus', schau); addEventListener('pageshow', schau); document.addEventListener('visibilitychange', schau);
}
/* Änderung im Brand book editor (veröffentlicht): neu zeichnen, ohne die Ansicht zu verlassen */
/* Angabe «Photo source» aus dem Fundus (Robert 08.12.2026, livre-F13: Text in den Fundus übernommen, texte[id=fotoquelle]). Fehlt sie im veröffentlichten Stand
   (Stand von vor dem 08.12.2026), gilt der Ursprung fundus.json (FORMAT.md: «Fehlt er, gilt fundus.json»). Ohne beides steht die Zeile nicht da. */
async function fotoquelleLesen(fd) {
  const aus = d => ((d && d.texte) || []).find(x => x.id === 'fotoquelle' && !x.aus && x.text);
  let q = aus(fd);
  if (!q) { try { const r = await fetch(Fundus.basis + 'fundus.json', { cache: 'no-store' }); if (r.ok) q = aus(await r.json()); } catch (e) { /* ohne Netz: keine Zeile */ } }
  return q ? { titel: q.titel, text: q.text } : null;
}
async function neuerStand(fd) {
  if (!fd || (!S.rueckfall && fd.kennung === (S.d && S.d.kennung))) return;
  const lauf = {};
  S.standLauf = lauf;
  const fotoquelle = await fotoquelleLesen(fd);
  if (S.standLauf !== lauf) return;
  S.fotoquelle = fotoquelle; S.rueckfall = false;
  S.fd = fd; S.d = aufbereiten(fd); S.bspJ = null; S.bereit = null;
  VORRAT.clear();
  if (S.foto && !fotoVon(S.foto)) { S.foto = null; adresse('#bilder', true); }
  Fundus.schriftenLaden();
  kopf(); rand(); zeichne(true);
  melde(t('neu_da'));
}
/* livre-F64 (09.12.2026): Öffnungszeit und Telefon der Seitenleiste aus der veröffentlichten Website (Angaben, die Edit website in jede Seite schreibt:
   schema.org openingHoursSpecification und telephone). Ändert Julie sie in Edit website, steht hier nach dem Veröffentlichen der neue Wert. Ohne Website keine Zeile. */
function hausAusWebsite() {
  const uhr = z => /^(?:[01]?\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$|^24:00(?::00)?$/.test(z || '') ? z.split(':').slice(0, 2).join(':') : '';
  const woche = new Map([['Monday', 'Mo'], ['Tuesday', 'Di'], ['Wednesday', 'Mi'], ['Thursday', 'Do'], ['Friday', 'Fr'], ['Saturday', 'Sa'], ['Sunday', 'So']]);
  return fetch('/tide-werkbank/werkzeuge/index.html', { cache: 'no-cache' }).then(r => r.ok ? r.text() : '').then(h => {
    const m = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(h); if (!m) return;
    const j = JSON.parse(m[1]);
    const zeiten = [].concat(j.openingHoursSpecification || []).filter(Boolean).map(o => {
      const von = uhr(o.opens), bis = uhr(o.closes);
      if (!von || !bis) return '';
      const tage = new Set([].concat(o.dayOfWeek || []).map(d => woche.get(String(d).split('/').pop())).filter(Boolean));
      const tag = tage.size === 7 ? 'Täglich' : [...tage].join(', ');
      return [tag, von + '–' + bis + ' Uhr'].filter(Boolean).join(' ');
    }).filter(Boolean).join(' · ');
    S.haus = { zeiten, tel: String(j.telephone || '') };
  }).catch(() => { /* ohne Website keine Zeile */ });
}
(async function () {
  const hausDa = hausAusWebsite();
  try { rand(); } catch (e) { /* zeichnet sich nach dem Laden */ }
  let adresseFalsch = false;
  try {
    try {
      if (!window.Fundus) throw new Error('fundus.js');
      S.fd = await Fundus.laden({ ersatz: async () => {
        const r = await fetch('fundus-rueckfall.json');
        if (!r.ok) throw new Error(r.status);
        const daten = await r.json();
        S.rueckfall = true;
        return daten;
      } });
      if (!S.fd || !Array.isArray(S.fd.fotos) || !Array.isArray(S.fd.farben)) throw new Error('Form');
      S.d = aufbereiten(S.fd);
      S.fotoquelle = await fotoquelleLesen(S.fd);
      Fundus.schriftenLaden();
      document.title = `${tt(NAMEN.marke || 'Brand book')} · ${HAUS_NAME}`;   // TIDE: Werkzeugname übersetzt, Hausname bleibt (sonst «Markenbuch · TIDE» aus der gemeinsamen Wortliste)
    } catch (e) { return startfehler(t('fehler_json') + ' (' + (/Failed to fetch|Load failed|NetworkError/.test(e.message) ? 'offline' : e.message) + ')'); }
    /* Jeder Besuch beginnt am Anfang (Robert 05.12.2026, Vorlage Sticker editor 7e4a9346): keine gemerkte Ansicht mehr. Ein Bereich in der Adresse (#farben)
       gilt nur, wenn er beim Öffnen mitgegeben wurde (Link, neu laden); kommt man mit dem Zurück-Knopf wieder, steht die Übersicht da. */
    let rueck = false; try { rueck = (performance.getEntriesByType('navigation')[0] || {}).type === 'back_forward'; localStorage.removeItem('cg-livre-ansicht'); } catch (e) { /* alt oder privat */ }
    if (rueck && location.hash) history.replaceState(null, '', location.pathname + location.search);
    const h0 = rueck ? '' : location.hash.slice(1), fk = fotoAusHash(h0), h = fk != null ? 'bilder' : h0;
    if (fk != null && fotoVon(fk)) S.foto = fk;
    S.ansicht = ANSICHTEN.includes(h) ? h : 'start';
    adresseFalsch = h0 !== '' && h0 !== 'start' && (fk != null ? !S.foto : !ANSICHTEN.includes(h0));
    /* Abnahme 28.11.2026: ein Foto, das direkt über die Adresse offen ist (#bilder/<foto>, neu laden), wurde gezeichnet, bevor der Server geantwortet hat.
       Die Print-Zeile sagte dann «website size (no original stored)» und der Hinweis «Without the server part …» stand da, obwohl das Original da ist.
       Deshalb wartet nur diese Ansicht kurz (höchstens 1,5 s) auf die Antwort; kommt sie später, wird das Foto einmal neu gezeichnet. */
    /* livre-F62: api/stand gibt es am lokalen Server und online über weg.js (Originale beim Haus, unterbau/weg/wege/livre.js); ohne beides wird nicht gefragt */
    const lokal = ['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname) || !!(window.HAUS_WEG && window.HAUS_WEG.online);
    const standDa = !lokal ? Promise.resolve().then(() => { S.server = false; }) : fetch('api/stand', { cache: 'no-store' }).then(r => r.ok ? r.json() : Promise.reject()).then(j => { S.server = true; S.nurWeb = new Set(j.ohne_original || []); }).catch(() => { S.server = false; });
    await Promise.all([bereit(S.ansicht), Promise.race([hausDa, new Promise(r => setTimeout(r, 1500))]), S.foto ? Promise.race([standDa, new Promise(r => setTimeout(r, 1500))]) : 0]);
    const ohneAntwort = S.server == null;
    standDa.then(() => { if (ohneAntwort && S.server && S.ansicht === 'bilder' && S.foto) zeichne(true); });
    clearTimeout(window.LIVRE_LADE);
    kopf(); rand(); leiste(); zeichne();
    document.body.classList.add('li-bereit'); document.documentElement.classList.add('li-da'); window.LIVRE_BEREIT = true;
    if (!S.haus) hausDa.then(() => { if (S.haus) rand(); });   // Website antwortete später als 1,5 s
  } catch (e) { return startfehler(String(e && e.message || e).slice(0, 200)); }
  /* livre-F55: nur popstate (kommt auch bei einer Änderung des Hash); erster Eintrag bekommt seine Stelle */
  VERLAUF.pos = 0; VERLAUF.vor = null; history.replaceState({ li: 0, vor: null }, '', location.pathname + location.search + (adresseFalsch ? hashJetzt() : location.hash));
  if (adresseFalsch) melde(t('adresse_unbekannt'), true);
  if (S.rueckfall) melde('Der veröffentlichte Stand ist gerade nicht erreichbar. Sie sehen die mitgelieferten Daten.', true, true);
  addEventListener('popstate', ausVerlauf);
  Fundus.beiAenderung(neuerStand);
  nachsehen(() => S.d && S.d.kennung, () => Fundus.laden({ erneut: true }).then(neuerStand));
  /* Prüfung 07.12.2026, livre-F46: zur-werkbank.js wird nicht mehr geladen (endet bei Werkzeugen eines Kunden sofort mit return) */
  beigabe('rundgang.js', { werkzeug: 'livre' });
})();

/* Robert 05.12.2026: zurück ins Brand book heisst wieder am Anfang. Holt der Browser die Seite beim Zurückgehen aus seinem Zwischenspeicher (Safari, Chrome),
   stünde sie noch so da wie verlassen (Bereich offen, Entwurf im Colour check); dann frisch und ohne Bereich in der Adresse laden. Der Entwurf gilt damit als verworfen. */
/* Prüfung 07.12.2026, livre-F42: kommt die Seite mit Zurück aus dem Zwischenspeicher, steht sie an Ort und Stelle wieder auf der Übersicht (Start immer in der Übersicht,
   Robert 05.12.2026), ohne neu zu laden */
addEventListener('pageshow', e => {
  if (!e.persisted || !window.LIVRE_BEREIT) return;
  if (S.ansicht !== 'start' || S.foto) { S.ausVerlauf = true; try { gehe('start'); } finally { S.ausVerlauf = false; } }
  VERLAUF.pos = 0; VERLAUF.vor = null; history.replaceState({ li: 0, vor: null }, '', location.pathname + location.search);
  scrollTo(0, 0); zurueckKnopf();
});
/* Entscheidung Robert 08.12.2026 (alle-048): schwebende Leisten gleiten beim Runterscrollen weg und kommen beim Hochscrollen wieder. Die gemeinsame Schicht
   kennt die Leisten des Brand book nicht (Kopf am Handy #kopf, Leiste «To the top» .cg-hochleiste); das Brand book bewegt sie deshalb selbst, wie Control panel
   seine .m-oben: nur «translate» per Animation, gleiche Dauer und Kurven wie die Schicht (320 ms weg, 380 ms zurück), oben und am Ende der Seite immer da. */
(function () {
  const WEG = '0 calc(-100% - 64px)';
  let weg = false, alt = scrollY;
  const leisten = () => [document.getElementById('kopf'), document.querySelector('.cg-hochleiste.da')].filter(el => el && el.offsetWidth && /sticky|fixed/.test(getComputedStyle(el).position));
  function setze(an) {
    weg = an;
    leisten().forEach(el => {
      if (el.__ziel === an) return;   // steht schon so (eine Leiste, die erst beim Scrollen erscheint, wird beim nächsten Ereignis mitgenommen)
      el.__ziel = an;
      let von = '0 0';
      if (el.__gleit) { try { von = getComputedStyle(el).translate; if (!von || von === 'none') von = '0 0'; el.__gleit.cancel(); } catch (x) { /* alt */ } }
      el.__gleit = el.animate([{ translate: von }, { translate: an ? WEG : '0 0' }], { duration: an ? 320 : 380, easing: an ? 'cubic-bezier(.4,0,1,1)' : 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' });
    });
  }
  addEventListener('scroll', () => {
    const y = scrollY, d = y - alt, max = document.documentElement.scrollHeight - innerHeight;
    if (y < 80 || y >= max - 4) { alt = y; if (weg) setze(false); return; }
    if (d > 8) { alt = y; setze(true); } else if (d < -8) { alt = y; setze(false); } else if (weg) setze(true);
  }, { passive: true });
  /* alle-048 Nachprüfung: «To the top» erscheint erst ab einer Scrollhöhe; geschieht das beim Runterscrollen, steht sie sofort weggeglitten da (ohne Bewegung), statt bis zum nächsten Schritt über dem Inhalt zu stehen */
  function dazu(el) {
    if (!el.classList.contains('da')) { el.__ziel = undefined; if (el.__gleit) { el.__gleit.cancel(); el.__gleit = null; } return; }
    if (!weg || el.__ziel === true) return;
    el.__ziel = true;
    if (el.__gleit) el.__gleit.cancel();
    el.__gleit = el.animate([{ translate: WEG }, { translate: WEG }], { duration: 1, fill: 'forwards' });
  }
  const wache = new MutationObserver(ms => ms.forEach(m => m.target.classList && m.target.classList.contains('cg-hochleiste') && dazu(m.target)));
  const anmelden = () => document.querySelectorAll('.cg-hochleiste').forEach(el => { if (!el.__bewacht) { el.__bewacht = 1; wache.observe(el, { attributes: true, attributeFilter: ['class'] }); } });
  anmelden(); new MutationObserver(anmelden).observe(document.body, { childList: true });
  document.addEventListener('focusin', e => { if (weg && e.target.closest && e.target.closest('#kopf, .cg-hochleiste')) setze(false); });
  /* neue Ansicht oder Seitenleiste auf: die Leisten stehen wieder da */
  addEventListener('popstate', () => { if (weg) setze(false); });
  document.addEventListener('click', e => { if (weg && e.target.closest && e.target.closest('a.dx-tab, .sch-schub-kn, [data-hoch]')) setze(false); }, true);
})();
