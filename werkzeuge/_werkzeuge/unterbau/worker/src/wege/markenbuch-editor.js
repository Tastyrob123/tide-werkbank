/* Wege des Werkzeugs «markenbuch-editor» («Ihr Markenbuch», Markenfundus) im Worker. Schnittstelle: LIES.md in diesem Ordner.
   Diese Datei schreibt nur der Werkzeug-Chat von «Ihr Markenbuch».

   Nachbau von markenbuch-editor/markenbuch.py und server.py, gleiche Wege, gleiche Antworten, gleiche Meldungen:
     GET  /tide-werkbank/werkzeuge/_werkzeuge/markenbuch-editor/api/fundus                     Ursprung, Stand, Entwurf, Verlauf, Kennung, wartet
     GET  /tide-werkbank/werkzeuge/_werkzeuge/markenbuch-editor/api/stand                      Zahlen für die Zentrale
     POST /tide-werkbank/werkzeuge/_werkzeuge/markenbuch-editor/api/fundus/speichern           {daten, erwartet}       409 KONFLIKT, wenn die Kennung abweicht
     POST /tide-werkbank/werkzeuge/_werkzeuge/markenbuch-editor/api/fundus/veroeffentlichen    {erwartet, notiz}       Entwurf → Stand
     POST /tide-werkbank/werkzeuge/_werkzeuge/markenbuch-editor/api/fundus/verwerfen           {erwartet}
     POST /tide-werkbank/werkzeuge/_werkzeuge/markenbuch-editor/api/fundus/zurueckholen        {nr | 'ursprung', erwartet}
     POST /tide-werkbank/werkzeuge/_werkzeuge/markenbuch-editor/api/hochladen                  {art: foto | schrift | element, name, daten, klein}
   (POST …/api/fehler beantwortet der Unterbau vor den Modulen.)

   Speicher (nur über H, ein Zug je Schreibweg):
     Eintrag markenbuch-editor:zustand          { entwurf, stand, verlauf: [{zeit, art, notiz, zahl, fp}], protokoll (≤ 400), online }
     Eintrag markenbuch-editor:fassung:<fp>     die Daten eines Verlauf-Eintrags (gleiche Daten liegen nur einmal da)
     Datei   /tide-werkbank/werkzeuge/_werkzeuge/fundus/stand.json      bei jeder Veröffentlichung (lesen die gestaltenden Werkzeuge)
     Datei   /tide-werkbank/werkzeuge/_werkzeuge/fundus/entwurf.json    bei jeder Änderung am Entwurf
     Datei   /tide-werkbank/werkzeuge/_werkzeuge/fundus/dateien/<name>  hochgeladene Fotos, Schriften, Elemente
   Ursprung ist die gebaute fundus/fundus.json (Assets; am Mac der Server des Werkzeugs, wie quelle() im Unterbau).

   Anders als am Mac (Worker im kostenlosen Plan, 10 ms Rechenzeit, keine Bildbearbeitung):
     · Fotos verkleinert der Browser (markenbuch.js fotoKleiner auf 2400 px, fotoVorschau auf 640 px, F29). Der Worker prüft das Bild an den ersten
       Bytes, liest die Grösse aus dem Dateikopf (JPEG, PNG, WebP, mit EXIF-Drehung) und legt Bild und Vorschau ab. Kommt keine Vorschau mit, gilt das
       Bild selbst als Vorschau. Die Endung folgt der Art (.webp, .jpg, .png).
     · Die SVG-Reinigung (F26, F36) läuft hier ohne XML-Bibliothek über einen eigenen Leser mit derselben Erlaubnisliste.
     · Kein Aufräumen alter Dateien (F54): der Speicher bietet keine Liste der Dateien. Hochgeladenes ohne Bezug bleibt liegen.
     · Kein .gut-Rückfall: ein Schreibweg ist ein Zug in SQLite, ganz oder gar nicht. */

const Z = 'markenbuch-editor:zustand';
const FASSUNG = 'markenbuch-editor:fassung:';
const FUNDUS = '/tide-werkbank/werkzeuge/_werkzeuge/fundus/';
const LISTEN = ['farben', 'welten', 'schriften', 'elemente', 'fotos', 'texte', 'rollen'];
const STUECKE = ['farben', 'welten', 'schriften', 'elemente', 'fotos', 'texte'];
const HOECHSTENS = { farben: 240, welten: 40, schriften: 30, fotos: 400, texte: 200, elemente: 200 };
const VERLAUF_MAX = 80, FOTO_MAX = 25 * 1024 * 1024, FOTO_MIN_PX = 900, SCHRIFT_MAX = 6 * 1024 * 1024, ELEMENT_MAX = 2 * 1024 * 1024;
const VORSCHAU_MAX = 1024 * 1024;

class Fehler extends Error {
  constructor(status, stichwort, text) { super(text); this.status = status; this.stichwort = stichwort; this.text = text; }
}
const wirf = (status, stichwort, text) => { throw new Fehler(status, stichwort, text); };
const kopie = x => (x == null ? x : JSON.parse(JSON.stringify(x)));
const enc = new TextEncoder(), dec = new TextDecoder();

function sortiert(x) {
  if (Array.isArray(x)) return x.map(sortiert);
  if (x && typeof x === 'object') { const o = {}; for (const k of Object.keys(x).sort()) o[k] = sortiert(x[k]); return o; }
  return x;
}
async function sha1(daten, n) {
  const d = await crypto.subtle.digest('SHA-1', typeof daten === 'string' ? enc.encode(daten) : daten);
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, n);
}
/* fingerabdruck() in markenbuch.py: sha1 der sortierten Daten ohne kennung/gebaut/veroeffentlicht, 12 Zeichen */
function ohne(d, ...weg) { const x = {}; for (const k of Object.keys(d || {})) if (!weg.includes(k)) x[k] = d[k]; return x; }
const fingerabdruck = d => sha1(JSON.stringify(sortiert(ohne(d, 'kennung', 'gebaut', 'veroeffentlicht'))), 12);
async function mitKennung(f) { f = kopie(f); f.kennung = await fingerabdruck(f); return f; }
const gleich = (a, b) => JSON.stringify(sortiert(a)) === JSON.stringify(sortiert(b));

function jetzt(env) {
  try { return new Date().toLocaleString('sv-SE', { timeZone: env.ZEITZONE || 'Europe/Berlin', hour12: false }).replace(' ', 'T').slice(0, 19); }
  catch (e) { return new Date().toISOString().slice(0, 19); }
}

// ---------------------------------------------------------------- Ursprung (gebaute fundus/fundus.json)
async function ursprung(env, url) {
  const weg = FUNDUS + 'fundus.json';
  const lies = async r => { try { if (r && r.ok) { const d = await r.json(); if (d && typeof d === 'object' && !Array.isArray(d)) return d; } } catch (e) { /* nächste Quelle */ } return null; };
  let d = null;
  try { d = await lies(await env.ASSETS.fetch(new Request(url.origin + weg))); } catch (e) { d = null; }
  if (!d && (env.QUELLE || 'assets') === 'proxy') {   // am Mac: der Server des Werkzeugs (wie quelle() in index.js)
    const port = (String(env.PORTS || '').split(',').map(s => s.split(':')).find(x => x[0] === 'markenbuch-editor') || [])[1];
    if (port) try { d = await lies(await fetch(`http://127.0.0.1:${port}${weg}`)); } catch (e) { d = null; }
  }
  if (!d) wirf(503, 'fundus-quelle', 'FUNDUS · Die Markensammlung (fundus/fundus.json) lässt sich nicht lesen.');
  return d;
}

// ---------------------------------------------------------------- Prüfen und Reinigen (pruefe() in markenbuch.py)
const STEUER = /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f​-‏‪-‮⁦-⁩]/g;
const KENNUNG = /^[a-z0-9][a-z0-9-]{0,47}$/;
const HEX = /^#[0-9a-f]{6}$/;
const DATEI = /^dateien\/[0-9a-f]{20}(-k)?\.(webp|jpg|png|woff2|woff|ttf|otf|svg)$/;
const zeichen = s => Array.from(s).length;
const ja = x => !!x && !(Array.isArray(x) && !x.length) && !(typeof x === 'object' && !Array.isArray(x) && !Object.keys(x).length);
const eintrag = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
const str = x => (x == null ? '' : String(x));
const pyName = x => (x == null ? 'None' : String(x));

function text(x, feld, hoechstens, leerOk = false, mehrzeilig = false) {
  if (x == null) x = '';
  if (typeof x !== 'string') wirf(400, 'eingabe', `EINGABE · «${feld}» ist kein Text.`);
  let s = x.replace(/\r\n/g, '\n').replace(STEUER, '');
  if (!mehrzeilig) s = s.replace(/\s+/g, ' ');
  s = s.trim();
  if (!s && !leerOk) wirf(400, 'leer', `LEER · «${feld}» ist leer. Bitte schreiben Sie mindestens ein Zeichen.`);
  const n = zeichen(s);
  if (n > hoechstens) wirf(400, 'zu-lang', `ZU LANG · «${feld}» hat ${n} Zeichen. Höchstens ${hoechstens} gehen.`);
  return s;
}
function kennung(x, feld) {
  if (typeof x !== 'string' || !KENNUNG.test(x)) wirf(400, 'eingabe', `EINGABE · Ein Eintrag «${feld}» hat keine gültige Kennung.`);
  return x;
}

/* Dateien, die schon in einem gespeicherten Stand stehen, wurden beim ersten Speichern geprüft; nur neue Namen fragen den Speicher (Rechenzeit) */
function bekannteDateien(z) {
  const s = new Set(z.online || []);
  for (const f of [z.stand, z.entwurf]) if (f && typeof f === 'object') for (const x of dateienVon(f)) s.add(x);
  return s;
}
function pruefer(H, z) {
  const bekannt = bekannteDateien(z), gefragt = new Map();
  return {
    async da(p) {
      if (typeof p !== 'string' || !DATEI.test(p)) return false;
      if (bekannt.has(p)) return true;
      if (!gefragt.has(p)) gefragt.set(p, !!(await H.dateiKopf(FUNDUS + p)));
      return gefragt.get(p);
    },
    async inhalt(p) { const d = await H.datei(FUNDUS + p); return d ? dec.decode(d.daten) : ''; }
  };
}

async function pruefe(d, u, P) {
  if (!d || typeof d !== 'object' || Array.isArray(d)) wirf(400, 'eingabe', 'EINGABE · Die Anfrage enthält keine Markendaten.');
  const U = {};
  for (const k of STUECKE) { U[k] = {}; for (const x of u[k] || []) U[k][x.id] = x; }
  const aus = { format: u.format, haus: u.haus, ort: u.ort };
  for (const k of LISTEN) {
    if (!Array.isArray(d[k])) wirf(400, 'eingabe', `EINGABE · Die Liste «${k}» fehlt.`);
    if (HOECHSTENS[k] && d[k].length > HOECHSTENS[k]) wirf(400, 'zu-viele', `ZU VIELE · Höchstens ${HOECHSTENS[k]} Einträge in «${k}».`);
  }
  const eindeutig = (liste, was) => {
    const ids = liste.map(x => x.id), s = new Set(ids);
    if (s.size !== ids.length) wirf(400, 'doppelt', `DOPPELT · Zwei Einträge in «${was}» haben dieselbe Kennung.`);
    return s;
  };
  const farben = d.farben.map(f => {
    if (!f || typeof f !== 'object' || Array.isArray(f)) wirf(400, 'eingabe', 'EINGABE · Eine Farbe ist kein gültiger Eintrag.');
    const w = str(f.wert || '').trim().toLowerCase();
    if (!HEX.test(w)) wirf(400, 'farbe', `FARBE · «${w || 'leer'}» ist kein Farbwert. Schreiben Sie ihn als HEX, etwa #40391a.`);
    const fid = kennung(f.id, 'Farbe'), o = U.farben[fid] || {};
    const name = text(f.name, 'Name der Farbe', 80), welt = kennung(f.welt || 'eigene', 'Palette');
    const quelle = o.quelle || text(f.quelle, 'Quelle', 200, true) || 'Ihr Markenbuch';
    return { id: fid, name, wert: w, welt, quelle, notiz: text(f.notiz, 'Notiz', 400, true), aus: ja(f.aus) };
  });
  const fids = eindeutig(farben, 'colours');
  const welten = d.welten.map(w0 => {
    const w = eintrag(w0), wid = kennung(w.id, 'Palette'), o = U.welten[wid] || {};
    const liste = (Array.isArray(w.farben) ? w.farben : []).filter(x => typeof x === 'string');
    if (liste.some(x => !fids.has(x))) wirf(400, 'farbe-fehlt', `FARBE FEHLT · Die Palette «${pyName(w.name)}» nennt eine Farbe, die es nicht gibt.`);
    return { id: wid, name: text(w.name, 'Name der Palette', 80), satz: text(w.satz, 'Satz der Palette', 400, true),
      farben: [...new Set(liste)], quelle: o.quelle || 'Ihr Markenbuch', aus: ja(w.aus) };
  });
  eindeutig(welten, 'palettes');
  const schriften = [];
  for (const s0 of d.schriften) {
    const s = eintrag(s0), sid = kennung(s.id, 'Schrift'), o = U.schriften[sid];
    const datei = o ? o.datei : s.datei;
    if (!o && !(await P.da(datei))) wirf(400, 'schrift', 'SCHRIFT · Die Datei einer neuen Schrift fehlt. Bitte laden Sie die Schrift noch einmal hoch.');
    let schnitte = o ? o.schnitte : (Array.isArray(s.schnitte) && s.schnitte.length ? s.schnitte : [400]).filter(x => Number.isInteger(x) && x >= 100 && x <= 900).slice(0, 9);
    if (!schnitte.length) schnitte = [400];
    let erlaubt = (Array.isArray(s.erlaubt) && s.erlaubt.length ? s.erlaubt : schnitte).filter(x => schnitte.includes(x));
    if (!erlaubt.length) erlaubt = schnitte.slice(0, 1);
    schriften.push({ id: sid, name: text(s.name, 'Name der Schrift', 60), datei, familie: o ? o.familie : 'Own ' + sid, schnitte, erlaubt,
      rolle: o ? o.rolle : '', probe: text(s.probe, 'Probe', 200, true) || (o || {}).probe || '',
      wo: text(s.wo, 'Einsatz', 200, true), quelle: o ? o.quelle : 'In «Ihr Markenbuch» hochgeladen', aus: ja(s.aus) });
  }
  const sids = eindeutig(schriften, 'fonts');
  const rollen = (u.rollen || []).map(r => {
    const neu = d.rollen.find(x => x && typeof x === 'object' && x.id === r.id) || r;
    return { id: r.id, name: r.name, schrift: sids.has(neu.schrift) ? neu.schrift : r.schrift };
  });
  const elemente = [];
  for (const e0 of d.elemente) {
    const e = eintrag(e0), eid = kennung(e.id, 'Element'), o = U.elemente[eid];
    if (eid === 'sticker-siargao') continue;   // aus dem TIDE-Fundus entfernt (markenbuch.py)
    if (!o) { elemente.push(await neuesElement(e, eid, fids, P)); continue; }
    const teile = (o.teile || []).map(t0 => {
      const t = (Array.isArray(e.teile) ? e.teile : []).find(x => x && typeof x === 'object' && x.id === t0.id) || t0;
      const teil = { id: t0.id, name: t0.name, farbe: fids.has(t.farbe) ? t.farbe : t0.farbe }, tw = str(t.wert || '').toLowerCase();
      if (HEX.test(tw)) teil.wert = tw;
      return teil;
    });
    elemente.push({ ...kopie(o), name: text(e.name, 'Name des Elements', 80), teile, aus: ja(e.aus) });
  }
  eindeutig(elemente, 'elements');
  const fotos = [];
  for (const f0 of d.fotos) {
    const f = eintrag(f0), fid = kennung(f.id, 'Foto'), o = U.fotos[fid];
    let neu;
    if (o) neu = kopie(o);
    else {
      if (!((await P.da(f.klein)) && (await P.da(f.gross)))) wirf(400, 'bild', 'FOTO · Ein neues Foto kam nicht ganz an. Bitte wählen Sie es noch einmal.');
      neu = { id: fid, klein: f.klein, gross: f.gross, w: parseInt(f.w || 0, 10) || 0, h: parseInt(f.h || 0, 10) || 0,
        quelle: 'In «Ihr Markenbuch» hochgeladen', herkunft: 'hochgeladen' };
    }
    neu.titel = text(f.titel, 'Titel des Fotos', 200, true);
    neu.aus = ja(f.aus);
    fotos.push(neu);
  }
  eindeutig(fotos, 'photos');
  const texte = d.texte.map(t0 => {
    const t = eintrag(t0), tid = kennung(t.id, 'Satz'), o = U.texte[tid] || {};
    return { id: tid, titel: text(t.titel, 'Titel des Satzes', 80), text: text(t.text, 'Satz', 5000, ja(t.aus), true),   // ausgeblendet darf leer sein
      quelle: o.quelle || 'Ihr Markenbuch', aus: ja(t.aus) };
  });
  eindeutig(texte, 'lines');
  return Object.assign(aus, { farben, welten, schriften, rollen, elemente, fotos, texte });
}

/* Ein Element, das das Haus im Editor hinzugefügt hat (SVG-Datei), wie neues_element() in markenbuch.py */
async function neuesElement(e, eid, fids, P) {
  const datei = e.datei;
  if (!((await P.da(datei)) && String(datei).endsWith('.svg'))) wirf(400, 'element', 'ELEMENT · Die Datei eines neuen Elements fehlt. Bitte fügen Sie es noch einmal hinzu.');
  const inhalt = await P.inhalt(datei);
  const teile = [];
  for (const t of (Array.isArray(e.teile) ? e.teile : []).slice(0, 24)) {
    if (!t || typeof t !== 'object' || !/^c\d{1,2}$/.test(str(t.id))) continue;
    if (!inhalt.includes(`data-tf="${t.id}"`) && !inhalt.includes(`data-ts="${t.id}"`)) continue;
    const teil = { id: t.id, name: text(t.name, 'Name des Teils', 60), farbe: fids.has(t.farbe) ? t.farbe : [...fids][0] }, tw = str(t.wert || '').toLowerCase();
    if (HEX.test(tw)) teil.wert = tw;
    teile.push(teil);
  }
  let b = Math.round((parseFloat(e.b) || 0) * 100) / 100, h = Math.round((parseFloat(e.h) || 0) * 100) / 100;
  if (!isFinite(b) || !isFinite(h)) b = h = 0;
  return { id: eid, name: text(e.name, 'Name des Elements', 80), art: e.art === 'zeichen' ? 'zeichen' : 'sticker',
    datei, b, h, einheit: 'mm', satz: text(e.satz, 'Satz des Elements', 200, true),
    teile, quelle: 'In «Ihr Markenbuch» hinzugefügt', herkunft: 'hochgeladen', aus: ja(e.aus) };
}

// ---------------------------------------------------------------- SVG-Reinigung (svg_aufbereiten() in markenbuch.py, F26, F36)
const SVG_NS = 'http://www.w3.org/2000/svg', XLINK_NS = 'http://www.w3.org/1999/xlink', XML_NS = 'http://www.w3.org/XML/1998/namespace';
const _CSS = `aliceblue f0f8ff antiquewhite faebd7 aqua 00ffff aquamarine 7fffd4 azure f0ffff beige f5f5dc bisque ffe4c4 black 000000 blanchedalmond ffebcd blue 0000ff
blueviolet 8a2be2 brown a52a2a burlywood deb887 cadetblue 5f9ea0 chartreuse 7fff00 chocolate d2691e coral ff7f50 cornflowerblue 6495ed cornsilk fff8dc crimson dc143c
cyan 00ffff darkblue 00008b darkcyan 008b8b darkgoldenrod b8860b darkgray a9a9a9 darkgreen 006400 darkgrey a9a9a9 darkkhaki bdb76b darkmagenta 8b008b
darkolivegreen 556b2f darkorange ff8c00 darkorchid 9932cc darkred 8b0000 darksalmon e9967a darkseagreen 8fbc8f darkslateblue 483d8b darkslategray 2f4f4f
darkslategrey 2f4f4f darkturquoise 00ced1 darkviolet 9400d3 deeppink ff1493 deepskyblue 00bfff dimgray 696969 dimgrey 696969 dodgerblue 1e90ff firebrick b22222
floralwhite fffaf0 forestgreen 228b22 fuchsia ff00ff gainsboro dcdcdc ghostwhite f8f8ff gold ffd700 goldenrod daa520 gray 808080 green 008000 greenyellow adff2f
grey 808080 honeydew f0fff0 hotpink ff69b4 indianred cd5c5c indigo 4b0082 ivory fffff0 khaki f0e68c lavender e6e6fa lavenderblush fff0f5 lawngreen 7cfc00
lemonchiffon fffacd lightblue add8e6 lightcoral f08080 lightcyan e0ffff lightgoldenrodyellow fafad2 lightgray d3d3d3 lightgreen 90ee90 lightgrey d3d3d3
lightpink ffb6c1 lightsalmon ffa07a lightseagreen 20b2aa lightskyblue 87cefa lightslategray 778899 lightslategrey 778899 lightsteelblue b0c4de lightyellow ffffe0
lime 00ff00 limegreen 32cd32 linen faf0e6 magenta ff00ff maroon 800000 mediumaquamarine 66cdaa mediumblue 0000cd mediumorchid ba55d3 mediumpurple 9370db
mediumseagreen 3cb371 mediumslateblue 7b68ee mediumspringgreen 00fa9a mediumturquoise 48d1cc mediumvioletred c71585 midnightblue 191970 mintcream f5fffa
mistyrose ffe4e1 moccasin ffe4b5 navajowhite ffdead navy 000080 oldlace fdf5e6 olive 808000 olivedrab 6b8e23 orange ffa500 orangered ff4500 orchid da70d6
palegoldenrod eee8aa palegreen 98fb98 paleturquoise afeeee palevioletred db7093 papayawhip ffefd5 peachpuff ffdab9 peru cd853f pink ffc0cb plum dda0dd
powderblue b0e0e6 purple 800080 rebeccapurple 663399 red ff0000 rosybrown bc8f8f royalblue 4169e1 saddlebrown 8b4513 salmon fa8072 sandybrown f4a460
seagreen 2e8b57 seashell fff5ee sienna a0522d silver c0c0c0 skyblue 87ceeb slateblue 6a5acd slategray 708090 slategrey 708090 snow fffafa springgreen 00ff7f
steelblue 4682b4 tan d2b48c teal 008080 thistle d8bfd8 tomato ff6347 turquoise 40e0d0 violet ee82ee wheat f5deb3 white ffffff whitesmoke f5f5f5 yellow ffff00
yellowgreen 9acd32`.split(/\s+/);
const NAMEN_FARBE = {};
for (let i = 0; i < _CSS.length; i += 2) NAMEN_FARBE[_CSS[i]] = '#' + _CSS[i + 1];

function farbe(v) {
  v = str(v).trim().toLowerCase().replace('!important', '').trim();
  v = NAMEN_FARBE[v] || v;
  const m = v.match(/^rgba?\(\s*([\d.]+%?)[\s,]+([\d.]+%?)[\s,]+([\d.]+%?)(?:[\s,/]+[\d.]+%?)?\s*\)$/);
  if (m) {
    const kanal = x => { const n = x.endsWith('%') ? parseFloat(x) * 2.55 : parseFloat(x); return Math.max(0, Math.min(255, Math.round(n))); };
    if ([m[1], m[2], m[3]].some(x => isNaN(parseFloat(x)))) return null;
    v = '#' + [m[1], m[2], m[3]].map(x => kanal(x).toString(16).padStart(2, '0')).join('');
  }
  if (/^#[0-9a-f]{3}$/.test(v)) v = '#' + [...v.slice(1)].map(c => c + c).join('');
  if (/^#[0-9a-f]{8}$/.test(v)) v = v.slice(0, 7);
  return HEX.test(v) ? v : null;
}

const FORMEN = new Set(['path', 'rect', 'circle', 'ellipse', 'polygon', 'polyline', 'text']);
const NICHT_GEZEICHNET = new Set(['defs', 'symbol', 'clipPath', 'mask', 'pattern', 'marker', 'linearGradient', 'radialGradient', 'filter']);
const SVG_ELEMENTE = new Set(['svg', 'g', 'path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'text', 'tspan', 'textPath', 'defs', 'use', 'symbol',
  'clipPath', 'mask', 'linearGradient', 'radialGradient', 'stop', 'pattern', 'title', 'desc', 'image', 'marker', 'filter',
  'feGaussianBlur', 'feOffset', 'feBlend', 'feColorMatrix', 'feComposite', 'feFlood', 'feMerge', 'feMergeNode', 'feMorphology', 'feDropShadow']);
const SVG_ATTRIBUTE = new Set(`id viewBox preserveAspectRatio width height x y x1 y1 x2 y2 cx cy r rx ry fx fy fr d points transform pathLength
 fill fill-opacity fill-rule stroke stroke-width stroke-opacity stroke-linecap stroke-linejoin stroke-miterlimit stroke-dasharray stroke-dashoffset
 opacity clip-path clip-rule mask color display visibility overflow paint-order vector-effect isolation mix-blend-mode
 font-family font-size font-weight font-style font-variant font-stretch letter-spacing word-spacing text-anchor dominant-baseline alignment-baseline
 baseline-shift text-decoration writing-mode dx dy rotate textLength lengthAdjust startOffset method spacing side
 offset stop-color stop-opacity gradientUnits gradientTransform spreadMethod patternUnits patternContentUnits patternTransform
 clipPathUnits maskUnits maskContentUnits filter filterUnits primitiveUnits stdDeviation in in2 result operator k1 k2 k3 k4 values type mode
 flood-color flood-opacity radius refX refY markerWidth markerHeight markerUnits orient marker-start marker-mid marker-end href style version space`.split(/\s+/).filter(Boolean));
const STIL_EIGENSCHAFTEN = new Set([...SVG_ATTRIBUTE].filter(a => !['id', 'viewBox', 'preserveAspectRatio', 'd', 'points', 'href', 'style', 'version', 'space', 'in', 'in2', 'result'].includes(a)));

function wertSicher(v) {
  const s = String(v), roh = s.replace(/[\x00-\x20]+/g, '').toLowerCase();
  if (s.includes('\\') || roh.includes('javascript:') || roh.includes('expression(') || roh.includes('@import') || s.includes('<')) return false;
  return (roh.match(/url\([^)]*\)?/g) || []).every(u => /^url\(['"]?#[\w.:-]+['"]?\)$/.test(u));
}
function stilSauber(stil) {
  const rest = [];
  for (const teil of String(stil).split(';')) {
    const i = teil.indexOf(':'), k = (i < 0 ? teil : teil.slice(0, i)).trim().toLowerCase(), v = i < 0 ? '' : teil.slice(i + 1).trim();
    if (STIL_EIGENSCHAFTEN.has(k) && v && wertSicher(v)) rest.push(`${k}:${v}`);
  }
  return rest.join(';');
}
function stilRegeln(t) {
  t = String(t || '').replace(/\/\*[\s\S]*?\*\//g, '');
  const regeln = [];
  for (const [, wahl, block] of t.matchAll(/([^{}@]+)\{([^{}]*)\}/g)) {
    const decl = {};
    for (const teil of block.split(';')) {
      const i = teil.indexOf(':'), k = (i < 0 ? teil : teil.slice(0, i)).trim().toLowerCase(), v = i < 0 ? '' : teil.slice(i + 1).trim().replace('!important', '').trim();
      if (STIL_EIGENSCHAFTEN.has(k) && v && wertSicher(v)) decl[k] = v;
    }
    if (!Object.keys(decl).length) continue;
    for (let s of wahl.split(',')) {
      s = s.trim();
      if (/^\.[\w-]+$/.test(s)) regeln.push(['klasse', s.slice(1), decl]);
      else if (/^[a-zA-Z]+$/.test(s) && SVG_ELEMENTE.has(s)) regeln.push(['element', s, decl]);
    }
  }
  return regeln;
}

/* Kleiner XML-Leser: Elemente mit Namensraum, Attribute (Reihenfolge bleibt, wie ElementTree), Text. Kommentare und Anweisungen fallen weg wie dort. */
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
function entschluesseln(s) {
  return s.replace(/&(#x[0-9a-fA-F]+|#[0-9]+|[A-Za-z][\w.-]*);?/g, (m, e) => {
    if (!m.endsWith(';')) throw new Fehler(400, 'element-art', 'ELEMENT · Diese Datei ist keine SVG-Zeichnung.');
    if (e[0] === '#') {
      const n = e[1] === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      if (!(n > 0 && n <= 0x10ffff)) throw new Fehler(400, 'element-art', 'ELEMENT · Diese Datei ist keine SVG-Zeichnung.');
      return String.fromCodePoint(n);
    }
    if (!(e in ENT)) throw new Fehler(400, 'element-art', 'ELEMENT · Diese Datei ist keine SVG-Zeichnung.');
    return ENT[e];
  });
}
function xmlLesen(txt) {
  const kaputt = () => wirf(400, 'element-art', 'ELEMENT · Diese Datei ist keine SVG-Zeichnung.');
  const TOKEN = /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[([\s\S]*?)\]\]>|<\/([^\s>]+)\s*>|<([^\s/>!?]+)((?:\s+[^\s=/>]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|([^<]+)|(<)/g;
  const ATTR = /([^\s=/>]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  const wurzelKind = { kinder: [], ns: { '': null, xml: XML_NS } };
  const stapel = [wurzelKind];
  let wurzel = null, m;
  while ((m = TOKEN.exec(txt))) {
    const oben = stapel[stapel.length - 1];
    if (m[0].startsWith('<!--') || m[0].startsWith('<?')) continue;
    if (m[7]) kaputt();
    if (m[1] !== undefined || m[6] !== undefined) {   // Text oder CDATA
      const t = (m[1] !== undefined ? m[1] : entschluesseln(m[6])).replace(/\r\n?/g, '\n');
      if (stapel.length === 1) { if (t.trim()) kaputt(); continue; }
      oben.kinder.push({ text: t });
      continue;
    }
    if (m[2]) {   // schliessend
      if (stapel.length === 1 || oben.qname !== m[2]) kaputt();
      stapel.pop();
      continue;
    }
    if (stapel.length === 1 && wurzel) kaputt();   // zweite Wurzel
    const roh = [];
    const ns = { ...oben.ns };
    for (const a of m[4].matchAll(ATTR)) {
      const n = a[1], v = entschluesseln((a[2] !== undefined ? a[2] : a[3]).replace(/\r\n|[\t\n\r]/g, ' '));   // XML: Zeilenwechsel im Wert werden Leerzeichen
      if (n === 'xmlns') ns[''] = v || null;
      else if (n.startsWith('xmlns:')) ns[n.slice(6)] = v;
      else roh.push([n, v]);
    }
    const teil = q => { const i = q.indexOf(':'); return i < 0 ? ['', q] : [q.slice(0, i), q.slice(i + 1)]; };
    const [p, lokal] = teil(m[3]);
    if (p && !(p in ns)) kaputt();
    const el = { qname: m[3], name: lokal, uri: p ? ns[p] : ns[''], attrs: new Map(), kinder: [], ns };
    for (const [n, v] of roh) {
      const [ap, al] = teil(n);
      if (ap && !(ap in ns)) kaputt();
      const schluessel = ap ? `{${ns[ap]}}${al}` : al;
      if (el.attrs.has(schluessel)) kaputt();
      el.attrs.set(schluessel, v);
    }
    if (stapel.length === 1) wurzel = el; else oben.kinder.push(el);
    if (!m[5]) stapel.push(el);
  }
  if (stapel.length !== 1 || !wurzel) kaputt();
  return wurzel;
}
function* alle(el) { yield el; for (const k of el.kinder) if (k.name !== undefined) yield* alle(k); }
const imSvg = el => el.uri === SVG_NS || el.uri == null;

function reinigen(wurzel) {
  let regeln = [];
  const textVon = el => el.kinder.map(k => (k.text !== undefined ? k.text : textVon(k))).join('');
  (function gehe(el) {
    let weg = false;   // ein entferntes Element nimmt seinen folgenden Text mit (tail in ElementTree)
    el.kinder = el.kinder.filter(k => {
      if (k.text !== undefined) { const bleibt = !weg; weg = false; return bleibt; }
      weg = true;
      if (!imSvg(k) || !(SVG_ELEMENTE.has(k.name) || k.name === 'style')) return false;
      if (k.name === 'style') { regeln = regeln.concat(stilRegeln(textVon(k))); return false; }
      weg = false;
      return true;
    });
    for (const k of el.kinder) if (k.name !== undefined) gehe(k);
  })(wurzel);
  const folge = regeln.slice().sort((a, b) => (a[0] === 'klasse') - (b[0] === 'klasse'));   // erst Elementregeln, dann Klassen
  for (const el of alle(wurzel)) {
    const klassen = new Set(str(el.attrs.get('class')).split(/\s+/).filter(Boolean));
    for (const [art, n, decl] of folge) {
      if ((art === 'element' && el.name === n) || (art === 'klasse' && klassen.has(n))) for (const [k, v] of Object.entries(decl)) el.attrs.set(k, v);
    }
  }
  for (const el of alle(wurzel)) {
    for (const a of [...el.attrs.keys()]) {
      const v = el.attrs.get(a), n = a.startsWith('{') ? a.slice(a.indexOf('}') + 1) : a;
      if (a.startsWith('{') && !(a.startsWith(`{${XLINK_NS}}`) || a === `{${XML_NS}}space`)) el.attrs.delete(a);
      else if (!SVG_ATTRIBUTE.has(n)) el.attrs.delete(a);
      else if (n === 'href') { if (!(v.startsWith('#') || /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=\s]+$/.test(v))) el.attrs.delete(a); }
      else if (n === 'style') { const s = stilSauber(v); if (s) el.attrs.set(a, s); else el.attrs.delete(a); }
      else if (!wertSicher(v)) el.attrs.delete(a);
    }
    if (el.name === 'image' && ![...el.attrs.keys()].some(a => a === 'href' || a.endsWith('}href'))) el.attrs.set('width', '0');
  }
}
function vorgabeSchwarz(el, geerbt = false) {   // F36: eine Form ganz ohne fill zeichnet der Browser schwarz; das wird ein Teil
  if (NICHT_GEZEICHNET.has(el.name)) return;
  const hat = geerbt || el.attrs.has('fill');
  if (!hat && FORMEN.has(el.name)) el.attrs.set('fill', '#000000');
  for (const k of el.kinder) if (k.name !== undefined) vorgabeSchwarz(k, hat);
}
const xa = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/\n/g, '&#10;').replace(/\r/g, '&#13;').replace(/\t/g, '&#09;');
const xt = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function schreibeXml(wurzel) {   // wie ET.tostring mit register_namespace('', SVG) und ('xlink', XLINK)
  let xlink = false;
  for (const el of alle(wurzel)) for (const a of el.attrs.keys()) if (a.startsWith(`{${XLINK_NS}}`)) xlink = true;
  const name = a => (a.startsWith(`{${XLINK_NS}}`) ? 'xlink:' + a.slice(XLINK_NS.length + 2) : a.startsWith(`{${XML_NS}}`) ? 'xml:' + a.slice(XML_NS.length + 2) : a);
  const aus = el => {
    let s = '<' + el.name;
    if (el === wurzel) { if (wurzel.uri === SVG_NS) s += ` xmlns="${SVG_NS}"`; if (xlink) s += ` xmlns:xlink="${XLINK_NS}"`; }
    for (const [a, v] of el.attrs) s += ` ${name(a)}="${xa(v)}"`;
    if (!el.kinder.length) return s + ' />';
    return s + '>' + el.kinder.map(k => (k.text !== undefined ? xt(k.text) : aus(k))).join('') + '</' + el.name + '>';
  };
  return aus(wurzel);
}
const g = x => String(Number(Number(x).toPrecision(6)));   // wie f'{x:g}'

function svgAufbereiten(roh) {
  if (roh.byteLength > ELEMENT_MAX) wirf(400, 'element-gross', 'ELEMENT · Die Datei ist grösser als 2 MB.');
  let txt;
  try { txt = new TextDecoder('utf-8', { fatal: true }).decode(roh).replace(/^﻿/, ''); }
  catch (e) { wirf(400, 'element-art', 'ELEMENT · Diese Datei ist keine SVG-Zeichnung.'); }
  if (/<!(DOCTYPE|ENTITY)/i.test(txt)) wirf(400, 'element-art', 'ELEMENT · Diese SVG-Datei enthält Teile, die nicht erlaubt sind. Bitte exportieren Sie sie noch einmal als einfaches SVG.');
  const wurzel = xmlLesen(txt);
  if (wurzel.name !== 'svg' || !imSvg(wurzel)) wirf(400, 'element-art', 'ELEMENT · Diese Datei ist keine SVG-Zeichnung.');
  reinigen(wurzel);
  for (const el of alle(wurzel)) {   // Farben aus dem Stil als Attribut, damit sie ein Teil werden können
    const stil = el.attrs.get('style');
    if (!stil) continue;
    const rest = [];
    for (const teil of stil.split(';')) {
      const i = teil.indexOf(':'), k = (i < 0 ? teil : teil.slice(0, i)).trim(), v = i < 0 ? '' : teil.slice(i + 1);
      if ((k === 'fill' || k === 'stroke') && (farbe(v) || v.trim().toLowerCase() === 'none')) el.attrs.set(k, v.trim());
      else if (teil.trim()) rest.push(teil.trim());
    }
    if (rest.length) el.attrs.set('style', rest.join(';')); else el.attrs.delete('style');
  }
  vorgabeSchwarz(wurzel);
  const farben = new Map();
  for (const el of alle(wurzel)) {
    for (const [art, kenn] of [['fill', 'data-tf'], ['stroke', 'data-ts']]) {
      const f = farbe(el.attrs.get(art));
      if (!f) continue;
      if (!farben.has(f)) farben.set(f, 'c' + (farben.size + 1));
      if (farben.size > 24) wirf(400, 'element-farben', 'ELEMENT · Die Zeichnung hat mehr als 24 Farben. Bitte verwenden Sie weniger.');
      el.attrs.delete(art); el.attrs.delete(kenn);
      el.attrs.set(art, f); el.attrs.set(kenn, farben.get(f));
    }
  }
  let vb = wurzel.attrs.get('viewBox') ? (wurzel.attrs.get('viewBox').match(/-?[\d.]+/g) || []).slice(0, 4).map(Number) : [];
  if (vb.length !== 4 || vb.some(x => isNaN(x))) {
    const zahl = a => { const t = str(wurzel.attrs.get(a) || '0').replace(/[a-z%]+$/, ''); return /^\s*[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?\s*$/.test(t) ? parseFloat(t) : NaN; };
    const w = zahl('width'), h = zahl('height');
    if (!(w > 0 && h > 0)) wirf(400, 'element-art', 'ELEMENT · Die Zeichnung hat keine Grösse. Bitte exportieren Sie sie noch einmal mit viewBox.');
    vb = [0, 0, w, h];
    wurzel.attrs.set('viewBox', `0 0 ${g(w)} ${g(h)}`);
  }
  wurzel.attrs.delete('width'); wurzel.attrs.delete('height');
  wurzel.attrs.set('width', g(vb[2]) + 'mm'); wurzel.attrs.set('height', g(vb[3]) + 'mm');
  return { svg: schreibeXml(wurzel), teile: [...farben].map(([f, id]) => ({ id, wert: f })), b: vb[2], h: vb[3] };
}

// ---------------------------------------------------------------- Bilder: Grösse aus dem Dateikopf (keine Bildbearbeitung im Worker)
function bildGroesse(b, art) {
  const u16 = (i, le) => (le ? b[i] | (b[i + 1] << 8) : (b[i] << 8) | b[i + 1]);
  const u32 = (i, le) => (le ? (b[i] | (b[i + 1] << 8) | (b[i + 2] << 16)) + b[i + 3] * 16777216 : b[i] * 16777216 + ((b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]));
  if (art === 'image/png') return b.length >= 24 ? { w: u32(16), h: u32(20) } : null;
  if (art === 'image/webp') {
    const k = String.fromCharCode(b[12], b[13], b[14], b[15]);
    if (k === 'VP8 ' && b.length >= 30) return { w: u16(26, true) & 0x3fff, h: u16(28, true) & 0x3fff };
    if (k === 'VP8L' && b.length >= 25) { const x = u32(21, true); return { w: (x & 0x3fff) + 1, h: ((x >>> 14) & 0x3fff) + 1 }; }
    if (k === 'VP8X' && b.length >= 30) return { w: 1 + (b[24] | (b[25] << 8) | (b[26] << 16)), h: 1 + (b[27] | (b[28] << 8) | (b[29] << 16)) };
    return null;
  }
  if (art === 'image/jpeg') {
    let i = 2, dreh = 1;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) return null;
      const t = b[i + 1], len = u16(i + 2);
      if (t === 0xe1 && String.fromCharCode(b[i + 4], b[i + 5], b[i + 6], b[i + 7]) === 'Exif') {   // EXIF-Drehung (wie ImageOps.exif_transpose)
        const o = i + 10, le = b[o] === 0x49;
        const ifd = o + u32(o + 4, le), n = u16(ifd, le);
        for (let e = 0; e < n && ifd + 2 + e * 12 + 10 < b.length; e++) {
          const p = ifd + 2 + e * 12;
          if (u16(p, le) === 0x0112) dreh = u16(p + 8, le);
        }
      }
      if ((t >= 0xc0 && t <= 0xcf) && t !== 0xc4 && t !== 0xc8 && t !== 0xcc) {
        const h = u16(i + 5), w = u16(i + 7);
        return dreh >= 5 && dreh <= 8 ? { w: h, h: w } : { w, h };
      }
      i += 2 + len;
    }
  }
  return null;
}

function base64(daten) {
  if (typeof daten !== 'string' || !daten) wirf(400, 'datei', 'DATEI · Es kam keine Datei an.');
  if (daten.startsWith('data:')) daten = daten.slice(daten.indexOf(',') + 1);
  let s;
  try { s = atob(daten.replace(/[^A-Za-z0-9+/=]/g, '')); } catch (e) { wirf(400, 'datei', 'DATEI · Die Datei kam beschädigt an. Bitte wählen Sie sie noch einmal.'); }
  const a = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
  return a;
}
const ENDUNG = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' };

async function ablegen(H, wer, dateien) {   // [{name, art, roh}] in einem Zug unter /tide-werkbank/werkzeuge/_werkzeuge/fundus/dateien/
  const a = await H.schreiben({ wer, werkzeug: 'markenbuch-editor', weg: 'hochladen',
    dateien: dateien.map((d, i) => ({ pfad: FUNDUS + 'dateien/' + d.name, art: d.art, teil: i, erwartet: null, website: false })) },
  dateien.map(d => d.roh.buffer.slice(d.roh.byteOffset, d.roh.byteOffset + d.roh.byteLength)));
  if (!a || !a.ok) wirf(500, 'speicher', 'SPEICHER · Die Datei liess sich nicht ablegen. Bitte versuchen Sie es noch einmal.');
}

async function hochladen(H, wer, d) {
  const art = d.art, roh = base64(d.daten);
  const h = await sha1(roh, 20);
  if (art === 'foto') {
    if (roh.byteLength > FOTO_MAX) wirf(400, 'bild-gross', `FOTO · Das Foto hat ${Math.round(roh.byteLength / 1048576)} MB. Höchstens 25 MB gehen.`);
    const typ = ENDUNG[bildArtVon(roh)] ? bildArtVon(roh) : null;
    const gr = typ && bildGroesse(roh, typ);
    if (!gr || !(gr.w > 0 && gr.h > 0)) wirf(400, 'bild-art', 'FOTO · Diese Datei ist kein Foto. JPG, PNG und WebP gehen.');
    if (Math.max(gr.w, gr.h) < FOTO_MIN_PX) wirf(400, 'bild-klein', `FOTO · Das Foto hat nur ${gr.w} × ${gr.h} Pixel. Druck und Website brauchen auf der langen Seite mindestens ${FOTO_MIN_PX} Pixel.`);
    const gross = `${h}.${ENDUNG[typ]}`, liste = [{ name: gross, art: typ, roh }];
    let klein = gross;
    if (typeof d.klein === 'string' && d.klein) {   // Vorschau aus dem Browser (640 px); passt sie nicht, gilt das Bild selbst
      try {
        const k = base64(d.klein), kt = bildArtVon(k), kg = ENDUNG[kt] && bildGroesse(k, kt);
        if (kg && k.byteLength <= VORSCHAU_MAX && Math.max(kg.w, kg.h) <= 800) { klein = `${h}-k.${ENDUNG[kt]}`; liste.push({ name: klein, art: kt, roh: k }); }
      } catch (e) { klein = gross; }
    }
    await ablegen(H, wer, liste);
    return { klein: 'dateien/' + klein, gross: 'dateien/' + gross, w: gr.w, h: gr.h, id: 'f' + h.slice(0, 10) };
  }
  if (art === 'schrift') {
    if (roh.byteLength > SCHRIFT_MAX) wirf(400, 'schrift-gross', 'SCHRIFT · Die Schriftdatei ist grösser als 6 MB.');
    const kopf = String.fromCharCode(...roh.slice(0, 4));
    const endung = { wOF2: 'woff2', wOFF: 'woff', '\x00\x01\x00\x00': 'ttf', true: 'ttf', OTTO: 'otf' }[kopf];
    if (!endung) wirf(400, 'schrift-art', 'SCHRIFT · Diese Datei ist keine Schrift. WOFF2, WOFF, TTF und OTF gehen.');
    await ablegen(H, wer, [{ name: `${h}.${endung}`, art: { woff2: 'font/woff2', woff: 'font/woff', ttf: 'font/ttf', otf: 'font/otf' }[endung], roh }]);
    return { datei: `dateien/${h}.${endung}`, id: 's' + h.slice(0, 10) };
  }
  if (art === 'element') {
    const x = svgAufbereiten(roh);
    await ablegen(H, wer, [{ name: `${h}.svg`, art: 'image/svg+xml', roh: enc.encode(x.svg) }]);
    return { datei: `dateien/${h}.svg`, id: 'e' + h.slice(0, 10), teile: x.teile, b: Math.round(x.b * 100) / 100, h: Math.round(x.h * 100) / 100 };
  }
  wirf(400, 'datei', 'DATEI · Unbekannte Art.');
}
let bildArtVon = () => null;   // wird mit S.bildArt belegt (schutz.js)

// ---------------------------------------------------------------- Speicher
async function lade(H) {
  const e = await H.eintrag(Z);
  let z = null;
  if (e) { try { z = JSON.parse(e.wert); } catch (x) { wirf(500, 'speicher', 'SPEICHER · Die gespeicherten Markendaten lassen sich nicht lesen.'); } }
  if (!z || typeof z !== 'object' || !Array.isArray(z.verlauf)) z = { entwurf: null, stand: null, verlauf: [], protokoll: [], online: [] };
  z.online = z.online || []; z.protokoll = z.protokoll || [];
  if (z.entwurf === undefined) z.entwurf = null;
  if (z.stand === undefined) z.stand = null;
  return { z, etag: e ? e.etag : 0 };
}

/* _neue() in markenbuch.py (F35): Stücke, die nach dem ersten Speichern neu im Ursprung gebaut wurden, kommen in Stand und Entwurf dazu */
function neue(f, u) {
  if (f == null) return null;
  f = kopie(f);
  // Frühere Stände können den aus dem TIDE-Fundus entfernten Sticker noch enthalten (markenbuch.py)
  f.elemente = (Array.isArray(f.elemente) ? f.elemente : []).filter(e => !(e && typeof e === 'object' && e.id === 'sticker-siargao'));
  const neuFarben = new Set();
  for (const k of STUECKE) {
    const liste = f[k] = Array.isArray(f[k]) ? f[k] : [];
    const da = new Set(liste.filter(x => x && typeof x === 'object').map(x => x.id));
    for (const x of u[k] || []) if (!da.has(x.id)) { liste.push(kopie(x)); if (k === 'farben') neuFarben.add(x.id); }
  }
  if (neuFarben.size) for (const w of u.welten || []) {
    const ziel = f.welten.find(y => y.id === w.id);
    if (ziel) { const alt = Array.isArray(ziel.farben) ? ziel.farben : []; ziel.farben = alt.concat((w.farben || []).filter(x => neuFarben.has(x) && !alt.includes(x))); }
  }
  return f;
}

async function lage(z, u) {
  const stand = z.stand != null ? neue(z.stand, u) : u, entwurf = neue(z.entwurf, u);
  const fs = await fingerabdruck(stand), fe = entwurf != null ? await fingerabdruck(entwurf) : null;
  let zuletzt = null;
  for (let i = z.verlauf.length - 1; i >= 0; i--) if (z.verlauf[i].art === 'veroeffentlicht') { const v = z.verlauf[i]; zuletzt = { zeit: v.zeit, art: v.art, notiz: v.notiz || '', zahl: v.zahl || 0 }; break; }
  return {
    ursprung: await mitKennung(u), stand: await mitKennung(stand), entwurf: entwurf != null ? await mitKennung(entwurf) : null,
    wartet: entwurf != null && fe !== fs,
    kennung: entwurf != null ? fe : fs,
    zuletzt,
    verlauf: z.verlauf.map((v, nr) => ({ nr, zeit: v.zeit, art: v.art, notiz: v.notiz || '', zahl: v.zahl || 0 })).reverse()
  };
}
async function bewache(z, u, erwartet) {
  const l = await lage(z, u);
  if (erwartet !== l.kennung) wirf(409, 'konflikt', 'KONFLIKT · In einem anderen Fenster wurde inzwischen gespeichert. Ihre Änderungen sind noch da. Es wurde nichts überschrieben.');
  return l;
}
function zaehle(alt, neu) {
  let n = 0;
  for (const k of LISTEN) {
    const a = new Map((alt[k] || []).map(x => [x.id, x])), b = new Map((neu[k] || []).map(x => [x.id, x]));
    for (const [i, x] of b) if (!a.has(i) || !gleich(a.get(i), x)) n++;
    for (const i of a.keys()) if (!b.has(i)) n++;
  }
  return n;
}
function dateienVon(f) {
  const s = new Set();
  for (const x of f.fotos || []) for (const k of ['klein', 'gross']) if (str(x[k]).startsWith('dateien/')) s.add(x[k]);
  for (const x of (f.schriften || []).concat(f.elemente || [])) if (str(x.datei).startsWith('dateien/')) s.add(x.datei);
  return s;
}

/* Ein Schreibweg in einem Zug: Zustand (mit Etag, sonst 409), Daten des neuen Verlauf-Eintrags, Dateien stand.json / entwurf.json */
async function sichern(H, env, wer, etag, z, u, was, mehr = {}) {
  const { art, daten, notiz = '', zahl = 0, protokoll, stand } = mehr;
  const vorher = new Set(z.verlauf.map(v => v.fp));
  const eintraege = [];
  if (art) {
    const fp = await fingerabdruck(daten);
    const v = z.verlauf.concat([{ zeit: jetzt(env), art, notiz: str(notiz).slice(0, 200), zahl, fp }]);
    const andere = v.map((x, i) => (x.art !== 'veroeffentlicht' ? i : -1)).filter(i => i >= 0);   // F34: Veröffentlichungen bleiben immer
    const weg = new Set(andere.slice(0, Math.max(0, andere.length - VERLAUF_MAX)));
    z.verlauf = v.filter((x, i) => !weg.has(i));
    const bleibt = new Set(z.verlauf.map(x => x.fp));
    if (!vorher.has(fp)) eintraege.push({ name: FASSUNG + fp, wert: JSON.stringify(daten), erwartet: null });
    for (const alt of vorher) if (!bleibt.has(alt)) eintraege.push({ name: FASSUNG + alt, wert: null, erwartet: null });
  }
  if (protokoll) z.protokoll = z.protokoll.concat([{ zeit: jetzt(env), wer: wer || '', was: protokoll }]).slice(-400);
  eintraege.unshift({ name: Z, wert: JSON.stringify(z), erwartet: etag });
  const roh = [], dateien = [];
  const datei = (pfad, inhalt) => { roh.push(enc.encode(JSON.stringify(inhalt, null, 1)).buffer); dateien.push({ pfad, art: 'application/json; charset=utf-8', teil: roh.length - 1, erwartet: null, website: false }); };
  const st = z.stand != null ? neue(z.stand, u) : u;
  datei(FUNDUS + 'entwurf.json', await mitKennung(z.entwurf != null ? neue(z.entwurf, u) : st));
  if (stand) datei(FUNDUS + 'stand.json', await mitKennung(stand));
  const a = await H.schreiben({ wer: wer || '', werkzeug: 'markenbuch-editor', weg: was, notiz: str(notiz).slice(0, 200), eintraege, dateien }, roh);
  if (!a || !a.ok) wirf(409, 'konflikt', 'KONFLIKT · In einem anderen Fenster wurde inzwischen gespeichert. Ihre Änderungen sind noch da. Es wurde nichts überschrieben.');
  return a;
}

// ---------------------------------------------------------------- Schreibwege (markenbuch.py)
async function speichern(H, env, url, wer, daten, erwartet) {
  const u = await ursprung(env, url), { z, etag } = await lade(H), l = await bewache(z, u, erwartet);
  const neu = neue(await pruefe(daten, u, pruefer(H, z)), u);
  const alt = ohne(l.entwurf || l.stand, 'kennung');
  if ((await fingerabdruck(neu)) === (await fingerabdruck(alt))) return { nichts: true, meldung: 'NICHTS · Nichts geändert, nichts gespeichert.', ...l };
  const stand = ohne(l.stand, 'kennung'), n = zaehle(alt, neu);
  z.entwurf = (await fingerabdruck(neu)) === (await fingerabdruck(stand)) ? null : neu;
  await sichern(H, env, wer, etag, z, u, 'fundus speichern', { art: 'gespeichert', daten: neu, zahl: n, protokoll: `Fundus im Entwurf gespeichert (${n} Änderungen)` });
  return { vorher: alt, zahl: n, ...(await lage(z, u)) };
}

async function veroeffentlichen(H, env, url, wer, erwartet, notiz) {
  const u = await ursprung(env, url), { z, etag } = await lade(H), l = await bewache(z, u, erwartet);
  if (!l.wartet) return { nichts: true, meldung: 'NICHTS · Nichts geändert, nichts veröffentlicht.', ...l };
  const neu = ohne(l.entwurf, 'kennung');   // F35: mit den Stücken, die seit dem Speichern neu im Ursprung sind
  const neuDateien = [...dateienVon(neu)].filter(x => !z.online.includes(x)).sort();
  for (const x of neuDateien) if (!DATEI.test(x) || !(await H.dateiKopf(FUNDUS + x))) wirf(500, 'datei-fehlt', 'DATEI FEHLT · Eine hochgeladene Datei ist nicht mehr da. Es wurde nichts veröffentlicht.');
  const n = zaehle(ohne(l.stand, 'kennung'), neu);
  z.stand = neu; z.entwurf = null;
  z.online = [...new Set(z.online.concat(neuDateien))].sort();
  try {
    await sichern(H, env, wer, etag, z, u, 'fundus veroeffentlichen', { art: 'veroeffentlicht', daten: neu, notiz, zahl: n, protokoll: `Fundus veröffentlicht (${n} Änderungen)`, stand: neu });
  } catch (e) {
    if (e instanceof Fehler) throw e;
    wirf(500, 'veroeffentlichen', 'NICHT VERÖFFENTLICHT · Die neue Fassung liess sich nicht schreiben. Alles ist wie vorher.');
  }
  return { geschrieben: ['fundus/stand.json'].concat(neuDateien.map(x => 'fundus/' + x)), zahl: n, ...(await lage(z, u)) };
}

async function verwerfen(H, env, url, wer, erwartet) {
  const u = await ursprung(env, url), { z, etag } = await lade(H);
  await bewache(z, u, erwartet);
  const vorher = z.entwurf;
  if (vorher == null) return { nichts: true, meldung: 'NICHTS · Es wartet kein Entwurf.', ...(await lage(z, u)) };
  z.entwurf = null;
  await sichern(H, env, wer, etag, z, u, 'fundus verwerfen', { art: 'verworfen', daten: z.stand != null ? z.stand : u, protokoll: 'Entwurf verworfen' });
  return { vorher, ...(await lage(z, u)) };
}

function verlaufNr(nr, laenge) {   // int(nr) in Python: Zahl, Text mit Ziffern, negative Zählung von hinten
  let i = NaN;
  if (typeof nr === 'number' && isFinite(nr)) i = Math.trunc(nr);
  else if (typeof nr === 'boolean') i = nr ? 1 : 0;
  else if (typeof nr === 'string' && /^\s*[+-]?\d+\s*$/.test(nr)) i = parseInt(nr, 10);
  if (!Number.isInteger(i)) return -1;
  if (i < 0) i += laenge;
  return i >= 0 && i < laenge ? i : -1;
}

async function zurueckholen(H, env, url, wer, nr, erwartet) {
  const u = await ursprung(env, url), { z, etag } = await lade(H), l = await bewache(z, u, erwartet);
  let t;
  if (nr === 'ursprung') t = ohne(u, 'kennung', 'gebaut');
  else {
    const i = verlaufNr(nr, z.verlauf.length);
    const e = i >= 0 ? await H.eintrag(FASSUNG + z.verlauf[i].fp) : null;
    if (!e) wirf(404, 'fassung', 'FASSUNG · Diese frühere Fassung gibt es nicht.');
    t = JSON.parse(e.wert);
  }
  t = neue(await pruefe(t, u, pruefer(H, z)), u);
  const neu = (await fingerabdruck(t)) === (await fingerabdruck(l.stand)) ? null : t;
  const alt = z.entwurf;
  if ((neu == null && alt == null) || (neu != null && alt != null && (await fingerabdruck(neu)) === (await fingerabdruck(alt)))) return { nichts: true, ...l };   // N02
  z.entwurf = neu;
  await sichern(H, env, wer, etag, z, u, 'fundus zurueckholen', { art: 'zurueckgeholt', daten: t, zahl: zaehle(ohne(l.stand, 'kennung'), t), protokoll: 'Frühere Fassung in den Entwurf geholt' });
  return lage(z, u);
}

async function zahlen(H, env, url) {   // für die Zentrale
  const u = await ursprung(env, url), { z } = await lade(H), l = await lage(z, u), s = l.stand;
  const sicht = k => (s[k] || []).filter(x => !x.aus).length;
  return { farben: sicht('farben'), welten: sicht('welten'), schriften: sicht('schriften'), elemente: sicht('elemente'), fotos: sicht('fotos'),
    texte: sicht('texte'), wartet: l.wartet ? zaehle(s, l.entwurf) : 0, zuletzt: l.zuletzt };
}

// ---------------------------------------------------------------- Weiche
const SCHREIBEN = new Set(['fundus/speichern', 'fundus/veroeffentlichen', 'fundus/verwerfen', 'fundus/zurueckholen']);

/* Angemeldet: /tide-werkbank/werkzeuge/_werkzeuge/markenbuch-editor/api/<rest> */
export async function weg(request, env, ctx, hilfe) {
  const { H, S, url, wer } = hilfe, m = request.method, was = str(hilfe.rest).replace(/^\/+|\/+$/g, '');
  bildArtVon = S.bildArt;
  const antwort = (daten, status = 200) => S.json(daten, status);
  try {
    if (m === 'GET' || m === 'HEAD') {
      if (was === 'fundus') return antwort(await lage((await lade(H)).z, await ursprung(env, url)));
      if (was === 'stand') return antwort(await zahlen(H, env, url));
      return antwort({ fehler: 'ROUTE · Unknown request.' }, 404);
    }
    if (m !== 'POST') return null;
    if (was !== 'hochladen' && !SCHREIBEN.has(was)) return antwort({ fehler: 'ROUTE · Unknown request.' }, 404);
    if (!/json/.test(request.headers.get('Content-Type') || '')) return antwort({ fehler: 'INPUT · JSON expected.', stichwort: 'eingabe' }, 415);
    let d;
    try { d = await S.jsonLesen(request, was === 'hochladen' ? S.GROESSE.schreiben : S.GROESSE.json); }
    catch (r) {
      if (r instanceof Response && r.status === 413) return antwort({ fehler: was === 'hochladen' ? 'SIZE · The file is too large (25 MB is the most).' : 'SIZE · Too large.', stichwort: 'groesse' }, 413);
      if (r instanceof Response) return antwort({ fehler: 'INPUT · The request is not readable JSON.' }, 400);
      throw r;
    }
    if (was === 'hochladen') return antwort(await hochladen(H, wer, d));
    if (was === 'fundus/speichern') return antwort(await speichern(H, env, url, wer, d.daten, d.erwartet));
    if (was === 'fundus/veroeffentlichen') return antwort(await veroeffentlichen(H, env, url, wer, d.erwartet, str(d.notiz).slice(0, 200)));
    if (was === 'fundus/verwerfen') return antwort(await verwerfen(H, env, url, wer, d.erwartet));
    return antwort(await zurueckholen(H, env, url, wer, d.nr, d.erwartet));
  } catch (e) {
    if (e instanceof Fehler) return antwort({ fehler: e.text, stichwort: e.stichwort }, e.status);
    if (e instanceof Response) return e;
    return antwort({ fehler: 'SERVER · ' + ((e && e.name) || 'Error'), stichwort: 'server' }, 500);
  }
}

/* Kein «oeffentlich»: ein Gast der Website braucht von «Ihr Markenbuch» nichts. Die Funktion fehlt mit Absicht, denn schon ihr Dasein lässt die Weiche
   jeden Schreibweg des Werkzeugs auf die Gäste-Grenze (6 je Minute) zählen, auch für das angemeldete Haus (geprüft mit wrangler dev, 09.12.2026). */
