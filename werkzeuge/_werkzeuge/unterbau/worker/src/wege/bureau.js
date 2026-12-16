/* Wege des Werkzeugs «bureau» (Edit website) im Worker. Schnittstelle: LIES.md in diesem Ordner.
   Diese Datei schreibt nur der Werkzeug-Chat von bureau (bureau-F26, 09.12.2026).

   Nachbau von bureau/serve.py mit stamm/werkzeuge/website/api.py, schicht.py, ausgabe.py und stamm/unterbau/speicher.py. Ausgangspunkt ist die
   Fassung für den Browser (unterbau/weg/wege/bureau.js): dieselbe Logik, derselbe Speicher (gleiche Namen, gleiche Form, gleiche Kennung wie weg.js),
   statt D.lies/D.schreib nur hilfe.H, alles einer Änderung in einem H.schreiben-Zug mit dem gelesenen Etag.
   Wege (rest nach /tide-werkbank/werkzeuge/_werkzeuge/bureau/api/):
     GET  x/website/<was>/catgun[/…]   haus · stand · pruefung · ueberblick · seite/<s> · stelle/<s>/<h>/<n> · foto/<s>/<b>/<n> · fotos · google · angaben
                                       vorschau/<zustand>/<sprache>/<s> · zahlen · bereich/<key> · sprachen · verlauf · fassung/<name>
     POST x/website/<was>/catgun        aendern · veroeffentlichen · reparieren
     PUT|DELETE entwurf/catgun/website · POST zurueckholen/catgun/website   (Rückgängig, Verwerfen, frühere Fassung)
     GET  ueberblick (Control panel) · fehler (Fehlermeldungen der Seite, legt gaeste.js unter «fehler:bureau» ab)
   Speicher: bureau:speicher   { live, entwurf, verlauf, protokoll }   (wie speicher.py, eine Zeile je Haus)
             bureau:fotos      eigene Fotos (schreibt nur der Weg «hochladen» im Browser, hier nur gelesen)
   Veröffentlichen schreibt jede Seite, die sich gegenüber der gebauten Website ändert, als Website-Datei (website: true) im selben Zug wie den Speicher;
   eine Seite, die wieder der gebauten gleicht, wird aus dem Speicher genommen (dann gilt die gebaute Datei). Danach hilfe.veroeffentlichen(webstand).
   Seiten, Stellen und Fotos der Website: Aufnahme /tide-werkbank/werkzeuge/_haus/demo/bureau-daten.json (aus den gebauten Dateien, env.ASSETS), einmal je Isolate gelesen.
   Was hier nicht läuft: «hochladen» (eigenes Foto). Der Server der Vorlage setzt das Foto mit PIL in vier Grössen neu, das geht im kostenlosen Plan
   (10 ms Rechenzeit) nicht. Online macht das weiter die Regel in weg.js im Browser (Canvas, WebP); dieser Weg antwortet nur mit einer klaren Meldung.
   Keine KI, kein fetch nach aussen, keine Schlüssel, kein R2/KV. */

import { pruefsumme } from '../speicher.js';   // gleiche Prüfsumme wie der Speicher (Besitz der Seiten, siehe ablegen)

const SK = 'bureau:speicher', FK = 'bureau:fotos';
const BESITZ = 'bureau:seiten-besitz';   // {weg: prüfsumme} der Seiten, die Edit website selbst abgelegt hat
let DATEN = null, KURZ = null;

/* Aufnahme aus den gebauten Dateien (Assets), einmal je Isolate */
async function aufnahme(env, url, S, datei) {
  const r = await env.ASSETS.fetch(new Request(url.origin + '/tide-werkbank/werkzeuge/_haus/demo/' + datei, { headers: { Accept: 'application/json' } }));
  if (!r.ok) throw S.fehler(503, 'DATEN · The page data of Edit website is missing (' + datei + '). Please build the tools again.', 'daten-fehlen');
  return r.json();
}
async function daten(env, url, S) {
  if (DATEN) return DATEN;
  // Der laufende Abruf gehört zur jeweiligen Worker-Anfrage. Nur fertige Daten teilen.
  const gelesen = await aufnahme(env, url, S, 'bureau-daten.json');
  return DATEN ??= gelesen;
}

/* Wie weg.js (kern.js): gleiche Kennung, damit Browser-Regeln und Worker dieselben Stände erkennen */
function sortiert(x) { if (Array.isArray(x)) return x.map(sortiert); if (x && typeof x === 'object') { const o = {}; Object.keys(x).sort().forEach(k => { o[k] = sortiert(x[k]); }); return o; } return x; }
function kennungVon(d, laenge) {
  let s = JSON.stringify(sortiert(d === undefined ? null : d)), h1 = 0x811c9dc5, h2 = 0x01000193, h3 = 0x2545f491, h4 = 0x9e3779b9;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 16777619); h2 = Math.imul(h2 ^ c, 2246822507); h3 = Math.imul(h3 ^ c, 3266489909); h4 = Math.imul(h4 ^ c, 668265263); }
  return [h1, h2, h3, h4].map(h => ('0000000' + (h >>> 0).toString(16)).slice(-8)).join('').slice(0, laenge || 16);
}
/* Ortszeit des Hauses ohne Versatz, Form wie D.jetzt (2026-12-09T14:05:00).
   Rechenzeit (Unterbau 10.12.2026): das erste Intl.DateTimeFormat in einem Isolat lädt die Zeitzonen und kostete allein rund 10 ms, so viel wie
   der ganze kostenlose Plan erlaubt. Darum ohne Intl, wo die Regel fest ist: Zonen ohne Sommerzeit (FESTER_VERSATZ) und Zonen mit der Sommerzeit
   der EU (EU_ZONEN: Grundversatz; Sommerzeit vom letzten Sonntag im März 01:00 UTC bis zum letzten Sonntag im Oktober 01:00 UTC, TIDE: Europe/Berlin).
   Jede andere Zone einmal je Isolat mit Intl. */
const FESTER_VERSATZ = { UTC: 0, 'Etc/UTC': 0 };
const EU_ZONEN = { 'Europe/Berlin': 60 };
function euVersatz(ms, grund) {
  const j = new Date(ms).getUTCFullYear();
  const letzterSonntag = m => { const d = new Date(Date.UTC(j, m + 1, 0)); return Date.UTC(j, m, d.getUTCDate() - d.getUTCDay(), 1); };
  return grund + (ms >= letzterSonntag(2) && ms < letzterSonntag(9) ? 60 : 0);
}
let FORMAT = null, FORMAT_ZONE = '';
function jetztIn(zone, ms) {
  ms = ms == null ? Date.now() : ms;
  if (FESTER_VERSATZ[zone] != null) return new Date(ms + FESTER_VERSATZ[zone] * 60000).toISOString().slice(0, 19);
  if (EU_ZONEN[zone] != null) return new Date(ms + euVersatz(ms, EU_ZONEN[zone]) * 60000).toISOString().slice(0, 19);
  const p = {};
  if (!FORMAT || FORMAT_ZONE !== zone) { FORMAT = new Intl.DateTimeFormat('en-GB', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }); FORMAT_ZONE = zone; }
  FORMAT.formatToParts(new Date(ms)).forEach(x => { p[x.type] = x.value; });
  return `${p.year}-${p.month}-${p.day}T${String(+p.hour % 24).padStart(2, '0')}:${p.minute}:${p.second}`;
}
/* HTML-Zeichen lesen (statt textarea im Browser) */
const BENANNT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', shy: '­', ndash: '–', mdash: '—', lsquo: '‘', rsquo: '’',
  ldquo: '“', rdquo: '”', sbquo: '‚', bdquo: '„', hellip: '…', middot: '·', bull: '•', euro: '€', copy: '©', reg: '®', trade: '™',
  times: '×', deg: '°', laquo: '«', raquo: '»', thinsp: ' ', ensp: ' ', emsp: ' ', frac12: '½', frac14: '¼', frac34: '¾',
  eacute: 'é', egrave: 'è', aacute: 'á', agrave: 'à', iacute: 'í', oacute: 'ó', uacute: 'ú', ntilde: 'ñ', ccedil: 'ç',
  auml: 'ä', ouml: 'ö', uuml: 'ü', Auml: 'Ä', Ouml: 'Ö', Uuml: 'Ü', szlig: 'ß' };
function unesc(s) {
  return String(s).replace(/&(#[xX][0-9a-fA-F]{1,6}|#[0-9]{1,7}|[A-Za-z][A-Za-z0-9]{1,10});/g, (m, g) => {
    if (g[0] !== '#') return Object.prototype.hasOwnProperty.call(BENANNT, g) ? BENANNT[g] : m;
    const n = g[1] === 'x' || g[1] === 'X' ? parseInt(g.slice(2), 16) : parseInt(g.slice(1), 10);
    return n > 0 && n <= 0x10ffff && !(n >= 0xd800 && n <= 0xdfff) ? String.fromCodePoint(n) : '�';
  });
}
function attribute(roh) {
  const a = {};
  String(roh || '').replace(/([^\s=\/"'>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g, (m, n, x, y, z) => {
    n = n.toLowerCase(); if (!(n in a)) a[n] = unesc(x != null ? x : y != null ? y : z != null ? z : ''); return m;
  });
  return a;
}

/* Logik des Werkzeugs (wie unterbau/weg/wege/bureau.js), je Anfrage mit der Aufnahme, den eigenen Fotos und dem gelesenen Speicher */
function werk(DATEN, EIG, S, jetzt, S0) {
    var ZEIT = DATEN.zeit, ZUSTAND = S0, GEAENDERT = false, D = { jetzt: jetzt };
    var FEST_NAME = { header: 'Header and menu', nav: 'Menu', footer: 'Page footer' };
    var FEST_NAME_DE = { header: 'Kopf und Menü', nav: 'Menü', footer: 'Fuss der Seite' };   // api.FEST_NAME_DE
    var FELD = { texte: 'h', bilder: 'b', links: 'h', aus: 'h', seo: 'h' };
    var ARTEN = ['texte', 'bilder', 'links', 'aus', 'seo'];
    var PROTOKOLL_WAS = { grundstand: 'first version', entwurf: 'draft saved', veroeffentlicht: 'published', verworfen: 'draft discarded', zurueckgeholt: 'earlier version restored', 'aus-sicherung': 'taken from the backup' };
    var MONATE = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
    var W_ = '[\\p{L}\\p{N}_]', D_ = '\\p{Nd}';   // \w und \d wie in Python (Unicode)

    function F(status, stichwort, text, mehr) { return S.fehler(status, text, stichwort, mehr); }
    function kopie(x) { return x == null ? x : JSON.parse(JSON.stringify(x)); }
    function gleichD(a, b) { return JSON.stringify(sortiert(a === undefined ? null : a)) === JSON.stringify(sortiert(b === undefined ? null : b)); }
    function kennung(d) { return kennungVon(d, 16); }
    /* wie schicht.LEER (Unterbau 14.12.2026): mit zusatz, kopien, hinweise, woche, neue_seiten, sonst fielen diese Teile beim Lesen des Speichers weg */
    function leer() { return { texte: [], bilder: [], links: [], aus: [], hinweis: {}, seo: [], angaben: {}, zusatz: [], kopien: [], hinweise: [], woche: {}, neue_seiten: [] }; }
    function istLeer(c) {   // wie schicht.ist_leer: kein Teil hat einen Inhalt
      c = c || {}; var l = leer();
      return !Object.keys(l).some(function (k) { var x = c[k]; return Array.isArray(l[k]) ? !!(x && x.length) : !!(x && typeof x === 'object' && Object.keys(x).length); });
    }
    function schicht(d) {
      var c = leer();
      if (d && typeof d === 'object' && !Array.isArray(d)) Object.keys(c).forEach(function (k) { if (Array.isArray(c[k]) ? Array.isArray(d[k]) : (d[k] && typeof d[k] === 'object' && !Array.isArray(d[k]))) c[k] = d[k]; });
      return c;
    }
    function klar(s) { return unesc(String(s == null ? '' : s).replace(/<[^>]*>/g, ' ')).replace(/\u00ad/g, '').replace(/\s+/g, ' ').trim(); }
    function esc(s, quote) { s = String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); return quote ? s.replace(/"/g, '&quot;').replace(/'/g, '&#x27;') : s; }
    function reEsc(s) { return String(s).replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&'); }   // ohne «-»: «\-» ist mit Flag u ungültig (Telefon «040-…»)
    function zs(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

    // ------------------------------------------------------------------ Speicher (wie unterbau/speicher.py)
    function sp() {
      if (!ZUSTAND || typeof ZUSTAND !== 'object') ZUSTAND = { live: leer(), entwurf: null, verlauf: [], protokoll: [{ zeit: ZEIT, was: 'grundstand', wer: 'werkzeug', kennung: kennung(leer()) }] };
      return ZUSTAND;
    }
    function spSchreib(s) { ZUSTAND = s; GEAENDERT = true; }
    function lesen(s) {
      var kl = s.live != null ? kennung(s.live) : null, ke = s.entwurf != null ? kennung(s.entwurf) : null;
      return { live: s.live, entwurf: s.entwurf, kennung_live: kl, kennung_entwurf: ke, offen: s.entwurf != null && (s.live == null || ke !== kl) };
    }
    function vermerk(s, was, wer, mehr) {
      var z = { zeit: D.jetzt(), was: was, wer: wer || '' };
      for (var k in mehr || {}) z[k] = mehr[k];
      s.protokoll.unshift(z);
      if (s.protokoll.length > 300) s.protokoll.length = 300;
    }
    function arbeits(s) { return schicht(s.entwurf != null ? s.entwurf : s.live); }
    function konflikt(text) { return F(409, 'konflikt', text || 'Someone else changed this in another window.'); }
    function fassungLesen(s, name) {
      var f = /^[0-9]{8}-[0-9]{6}-[0-9a-f]{16}$/.test(name || '') ? s.verlauf.filter(function (v) { return v.fassung === name; })[0] : null;
      if (!f) throw F(404, 'unbekannt', 'Unknown version');
      return f;
    }

    // ------------------------------------------------------------------ Seiten, Stellen, Fotos der Website
    function seiten() { return Object.keys(DATEN.seiten); }
    function seite(n) { var p = DATEN.seiten[n]; if (!p) throw F(404, 'seite-unbekannt', '“' + n + '” is not a page of this website.'); return p; }
    function name(n) { return DATEN.namen[n] || n; }
    function stelleVon(n, h, nr) { return seite(n).texte.filter(function (t) { return t.h === h && t.n === nr; })[0] || null; }
    function html(n, st) { return seite(n).src.slice(st.s, st.e); }
    function regel(c, art, s, a, n) { var f = FELD[art]; return (c[art] || []).filter(function (x) { return x.seite === s && x[f] === a && +(x.n || 0) === n; })[0] || null; }
    function wegR(c, art, s, a, n) { var f = FELD[art]; c[art] = (c[art] || []).filter(function (x) { return !(x.seite === s && x[f] === a && +(x.n || 0) === n); }); }
    function schluessel(art, s, a, n) { return art + '|' + s + '|' + a + '|' + n; }
    function kontext(n, st) { return seite(n).kontext[st.h + '|' + st.n] || ['', '', '', 0]; }
    function gleiche(n, st) {
      var kx = JSON.stringify(kontext(n, st)), aus = [];
      seiten().forEach(function (m) {
        var p = seite(m);
        Object.keys(p.kontext).forEach(function (key) {
          var i = key.lastIndexOf('|'), h = key.slice(0, i), nr = +key.slice(i + 1);
          if (h === st.h && JSON.stringify(p.kontext[key]) === kx && !(stelleVon(m, h, nr) || {}).zu) aus.push({ seite: m, n: nr });
        });
      });
      return aus;
    }
    function ahnen(n, blk, c) {
      var p = seite(n), aus = [];
      while (blk != null) {
        var b = p.bloecke[blk];
        if (!b.fest && !b.zu) aus.push({ h: b.h, n: b.n, tag: b.tag, t: b.t.slice(0, 90), aus: !!regel(c, 'aus', n, b.h, b.n) });
        blk = b.eltern;
      }
      return aus;
    }
    // Eigene Fotos (wie api._hochgeladen, _spender_eigene): {schlüssel: {w, h, alt, breiten, name, zeit}}
    function eigene() { return EIG && typeof EIG === 'object' ? EIG : {}; }
    function eigenTag(k, m) {
      var o = DATEN.foto_ziel, br = m.breiten, mitte = br.filter(function (w) { return w >= 900; })[0] || br[br.length - 1];
      return '<img src="' + o + '/' + k + '-' + mitte + '.webp" srcset="' + br.map(function (w) { return o + '/' + k + '-' + w + '.webp ' + w + 'w'; }).join(', ') + '" width="' + m.w + '" height="' + m.h + '" alt="' + esc(m.alt || '', true) + '">';
    }
    function spender() {
      var aus = {}; Object.keys(DATEN.spender).forEach(function (k) { aus[k] = DATEN.spender[k]; });
      if (DATEN.hochladen) { var e = eigene(); Object.keys(e).sort().forEach(function (k) { aus[k] = eigenTag(k, e[k]); }); }
      return aus;
    }
    function rohAttr(tag, n) { var m = new RegExp('\\s' + reEsc(n) + '="([^"]*)"').exec(tag); return m ? m[1] : null; }
    function kurz(b) {
      if (Object.prototype.hasOwnProperty.call(DATEN.kurz_bild, b)) return DATEN.kurz_bild[b];
      var t = spender()[b]; if (!t) return '';
      var satz = rohAttr(t, 'data-srcset') || rohAttr(t, 'srcset');
      return satz ? satz.split(',')[0].trim().split(' ')[0] : (rohAttr(t, 'data-src') || rohAttr(t, 'src') || '');
    }

    // ------------------------------------------------------------------ Was offen ist (wie api.aenderungen)
    function paar(art, c, s) {
      var f = FELD[art], a = {}, b = {}, keys = [];
      (s[art] || []).forEach(function (x) { var k = x.seite + '\u0001' + x[f] + '\u0001' + (+(x.n || 0)); a[k] = x; if (keys.indexOf(k) < 0) keys.push(k); });
      (c[art] || []).forEach(function (x) { var k = x.seite + '\u0001' + x[f] + '\u0001' + (+(x.n || 0)); b[k] = x; if (keys.indexOf(k) < 0) keys.push(k); });
      return keys.filter(function (k) { return !gleichD(a[k], b[k]); }).map(function (k) { var t = k.split('\u0001'); return [[t[0], t[1], +t[2]], a[k], b[k]]; });
    }
    function aenderungen(c, s) {
      var aus = [];
      paar('texte', c, s).forEach(function (p) {
        var k = p[0], a = p[1], b = p[2], x = b || a;
        var e = { key: schluessel('text', k[0], k[1], k[2]), art: 'text', seite: k[0], h: k[1], n: k[2], wo: name(k[0]), was: 'Text',
          vorher: a ? klar(a.neu) : (x.alt || ''), nachher: b ? klar(b.neu) : (x.alt || ''), zurueck: !b };
        if (b && b.nur_sprachen) { e.was = 'Translation'; e.nur = true; e.nachher = Object.keys(b.sprachen || {}).map(function (q) { return q + ': ' + klar(b.sprachen[q]); }).join(' · '); }
        aus.push(e);
      });
      paar('bilder', c, s).forEach(function (p) {
        var k = p[0], a = p[1] || {}, b = p[2] || {}, x = p[2] || p[1];
        aus.push({ key: schluessel('bild', k[0], k[1], k[2]), art: 'bild', seite: k[0], b: k[1], n: k[2], wo: name(k[0]), was: 'Photo',
          vorher: a.neu || k[1], nachher: b.neu || k[1], vorher_bild: kurz(a.neu || k[1]), nachher_bild: kurz(b.neu || k[1]), alt: b.alt || x.alt_alt || '', zurueck: !p[2] });
      });
      paar('links', c, s).forEach(function (p) {
        var k = p[0], a = p[1], b = p[2], x = b || a;
        aus.push({ key: schluessel('link', k[0], k[1], k[2]), art: 'link', seite: k[0], h: k[1], n: k[2], wo: name(k[0]), was: 'Link “' + (x.t || '') + '”',
          vorher: a ? a.neu : (x.alt || ''), nachher: b ? b.neu : (x.alt || ''), zurueck: !b });
      });
      paar('aus', c, s).forEach(function (p) {
        var k = p[0], b = p[2], x = p[2] || p[1];
        aus.push({ key: schluessel('aus', k[0], k[1], k[2]), art: 'aus', seite: k[0], h: k[1], n: k[2], wo: name(k[0]),
          was: b ? 'Section hidden' : 'Section shown again', vorher: b ? (x.t || '') : '', nachher: b ? '' : (x.t || ''), zurueck: !b });
      });
      var aS = {}, bS = {}, ks = [];
      (s.seo || []).forEach(function (x) { aS[x.seite] = x; if (ks.indexOf(x.seite) < 0) ks.push(x.seite); });
      (c.seo || []).forEach(function (x) { bS[x.seite] = x; if (ks.indexOf(x.seite) < 0) ks.push(x.seite); });
      ks.forEach(function (n) {
        var a = aS[n], b = bS[n];
        if (gleichD(a, b)) return;
        var x = b || a, alt = [x.alt_titel || '', x.alt_beschreibung || ''].filter(Boolean).join(' · ');
        var t = function (y) { return [(y || {}).titel || '', (y || {}).beschreibung || ''].filter(Boolean).join(' · '); };
        aus.push({ key: schluessel('seo', n, 'kopf', 0), art: 'seo', seite: n, h: 'kopf', n: 0, wo: name(n), was: 'Google texts', vorher: t(a) || alt, nachher: t(b) || alt, zurueck: !b });
      });
      weitere(c, s, name).forEach(function (e) { aus.push(e); });
      if (!gleichD(s.hinweis || {}, c.hinweis || {})) {
        var ha = s.hinweis || {}, hb = c.hinweis || {};
        aus.push({ key: 'hinweis', art: 'hinweis', seite: '', wo: 'All pages', was: 'Notice for guests', vorher: ha.an ? (ha.text || '') : '', nachher: hb.an ? (hb.text || '') : '', zurueck: false });
      }
      return aus;
    }
    function zahlAenderungen(c, s) {   // nur die Zahl (Control panel), ohne die Daten der Seiten
      var n = 0;
      ['texte', 'bilder', 'links', 'aus'].forEach(function (art) { n += paar(art, c, s).length; });
      var aS = {}, bS = {}, ks = [];
      (s.seo || []).forEach(function (x) { aS[x.seite] = x; if (ks.indexOf(x.seite) < 0) ks.push(x.seite); });
      (c.seo || []).forEach(function (x) { bS[x.seite] = x; if (ks.indexOf(x.seite) < 0) ks.push(x.seite); });
      ks.forEach(function (k) { if (!gleichD(aS[k], bS[k])) n++; });
      n += weitere(c, s, null).length;
      if (!gleichD(s.hinweis || {}, c.hinweis || {})) n++;
      return n;
    }
    /* Unterbau 14.12.2026: die Arten woche, hinweise, kopie, seite, zusatz (api.aenderungen, schicht.wochen, schicht._woche_satz).
       nm: Name einer Seite; null beim Control panel (nur die Zahl, ohne die Daten der Seiten) */
    var TAG_NAMEN = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];   // schicht.TAG_NAMEN (Website deutsch)
    function wochen(c) {
      var w = (c && c.woche) || {};
      if (w.seiten && typeof w.seiten === 'object' && !Array.isArray(w.seiten)) return w.seiten;
      var o = {}; if (w.seite && w.tage) o[w.seite] = w.tage;
      return o;
    }
    function wocheSatz(tage) {
      var teile = [];
      [1, 2, 3, 4, 5, 6, 0].forEach(function (i) {
        var x = (tage || {})[String(i)] || {};
        if (x.art === 'zu') teile.push(TAG_NAMEN[i] + ' geschlossen');
        else if (x.art === 'zeit' && x.auf && x.zu) teile.push(TAG_NAMEN[i] + ' ' + x.auf + '–' + x.zu + (!/[AP]M/i.test(x.auf + x.zu) ? ' Uhr' : ''));
      });
      return teile.join(' · ');
    }
    function zusatzDef() { return ((DATEN && DATEN.info) || {}).zusatz || {}; }
    function weitere(c, s, nm) {
      var aus = [], wn = function (n) { return nm ? nm(n) : n; };
      var aw = wochen(s), nw = wochen(c), orte = [];
      Object.keys(aw).concat(Object.keys(nw)).forEach(function (o) { if (orte.indexOf(o) < 0) orte.push(o); });
      orte.sort().forEach(function (ort) {
        if (gleichD(aw[ort], nw[ort])) return;
        aus.push({ key: 'woche|' + ort, art: 'woche', seite: ort, wo: wn(ort), was: 'Opening hours', vorher: wocheSatz(aw[ort]) || 'daily', nachher: wocheSatz(nw[ort]) || 'daily', zurueck: false });
      });
      var texte = function (l) { return (l || []).map(function (x) { return x.text || ''; }).join(' · '); };
      if (!gleichD(s.hinweise || [], c.hinweise || [])) aus.push({ key: 'hinweise', art: 'hinweise', seite: '', wo: 'All pages', was: 'More notices', vorher: texte(s.hinweise), nachher: texte(c.hinweise) || 'nothing', zurueck: false });
      var nach = function (l, feld) { var o = Object.create(null), reihe = []; (l || []).forEach(function (x) { o[x[feld]] = x; reihe.push(x[feld]); }); return [o, reihe]; };
      var lk = nach(s.kopien, 'id'), ck = nach(c.kopien, 'id'), ids = [];
      ck[1].concat(lk[1]).forEach(function (k) { if (ids.indexOf(k) < 0) ids.push(k); });
      ids.forEach(function (kid) {
        var a = lk[0][kid], b = ck[0][kid];
        if (gleichD(a, b)) return;
        var x = b || a, t = function (y) { return ((y || {}).texte || []).filter(Boolean).join(' · '); };
        aus.push({ key: schluessel('kopie', x.seite, kid, 0), art: 'kopie', seite: x.seite, wo: wn(x.seite), was: x.abschnitt ? 'New section' : 'New card', vorher: t(a), nachher: t(b) || 'removed', zurueck: false });
      });
      var ls = nach(s.neue_seiten, 'datei'), cs = nach(c.neue_seiten, 'datei'), dateien = [];
      cs[1].concat(ls[1]).forEach(function (k) { if (dateien.indexOf(k) < 0) dateien.push(k); });
      dateien.forEach(function (datei) {
        var a = ls[0][datei], b = cs[0][datei];
        if (gleichD(a, b)) return;
        var x = b || a;
        aus.push({ key: schluessel('seite', datei, datei, 0), art: 'seite', seite: b ? datei : '', wo: x.name || datei, was: 'New page', vorher: (a || {}).name || 'nothing', nachher: (b || {}).name || 'removed', zurueck: false });
      });
      if (!gleichD(s.zusatz || [], c.zusatz || [])) {
        var fasse = function (l) { return l.map(function (x) { return x.label + ': ' + x.wert; }).join(' · '); }, ort = zusatzDef().seite || '';
        aus.push({ key: 'zusatz', art: 'zusatz', seite: ort, wo: ort ? wn(ort) : 'Visit', was: 'Extra details', vorher: fasse(s.zusatz || []), nachher: fasse(c.zusatz || []), zurueck: false });
      }
      return aus;
    }
    function zuletztVon(s) { return s.protokoll.filter(function (z) { return z.was === 'veroeffentlicht'; })[0] || null; }
    function stand(s) {
      s = s || sp();
      var l = lesen(s), live = schicht(s.live), c = arbeits(s), ae = l.offen ? aenderungen(c, live) : [];
      return { kennung: l.kennung_entwurf || l.kennung_live, kennung_live: l.kennung_live, offen: l.offen, aenderungen: ae, zuletzt: zuletztVon(s), fehlt: 0, daten: c, angaben_neu: angabenGruppen(c, live, ae) };
    }

    // ------------------------------------------------------------------ Angaben des Hauses (wie api._muster, _angabe_orte, _op_angabe, _angaben_gruppen)
    var ZEIT_FORM = /^(\d{1,2}(?:[:.]\d{2})?)\s*([A-Za-z]{1,4})$/;
    function muster(wert, g, uhr) {   // uhr: auch nicht nach «:» oder «.» (api._uhr_muster)
      var teile = String(wert).split(/\s+/).filter(Boolean).map(function (t) { return reEsc(esc(t)).replace(/&amp;/g, '(?:&|&amp;)'); });
      var rechts = new RegExp('^' + W_ + '$', 'u').test(String(wert).slice(-1)) ? '(?!' + W_ + ')' : '';
      return new RegExp('(?<![' + D_ + '\\p{L}\\p{N}_' + (uhr ? ':.' : '') + '])' + teile.join('(?:\\s|&nbsp;|&#160;|\\u00a0)+') + rechts, 'u' + (g ? 'g' : ''));
    }
    function musterGeteilt(wert, g) {
      var m = ZEIT_FORM.exec(String(wert).trim());
      if (!m) return null;
      return new RegExp('(?<![' + D_ + '\\p{L}\\p{N}_:.])' + reEsc(m[1]) + '((?:\\s|&nbsp;)*<(?:small|span|sup|sub|b|i|em|strong)\\b[^>]*>(?:\\s|&nbsp;)*)' + reEsc(m[2]) + '(?!' + W_ + ')', 'u' + (g ? 'g' : ''));
    }
    function geteiltErsetzen(h, wert, neu) {
      var mu = musterGeteilt(wert, true);
      if (!mu) return h;
      var n = ZEIT_FORM.exec(String(neu).trim());
      return h.replace(mu, function (m, g1) { return n ? esc(n[1]) + g1 + esc(n[2]) : esc(neu) + g1; });
    }
    function trifft(w, h) { var g = musterGeteilt(w); return muster(w).test(h) || (!!g && g.test(h)); }
    function telLink(w, vw) {   // wie api._tel_link: Vorwahl der Angabe («vorwahl»), sonst die des Hauses
      var z = String(w).replace(/\D/g, '');
      if (String(w).trim().charAt(0) === '+') return 'tel:+' + z;
      vw = vw || DATEN.vorwahl || '';
      return vw && z.charAt(0) === '0' ? 'tel:' + vw + z.slice(1) : 'tel:' + z;
    }
    function uniq(l) { return l.filter(function (w, i) { return l.indexOf(w) === i; }); }
    /* Stand 11.12.2026 (api._fest_name): Abschnittsnamen deutsch, wenn die Website deutsch ist (haus-bureau.json «log_sprache») */
    function festName(tag) { var tab = DATEN.log_sprache === 'de' ? FEST_NAME_DE : FEST_NAME; return Object.prototype.hasOwnProperty.call(tab, tag) ? tab[tag] : tag; }
    /* Texte des Gerichts im nächsten Menüposten (li, article.gang, article.kachel; Marke «p» aus der Aufnahme), wie api._posten */
    function posten(n, blk) {
      var p = seite(n);
      while (blk != null && !p.bloecke[blk].p) blk = p.bloecke[blk].eltern;
      if (blk == null) return null;
      var b = p.bloecke[blk];
      return p.texte.filter(function (t) { return b.s <= t.s && t.e <= b.ee; }).sort(function (x, y) { return x.s - y.s; }).map(function (t) { return t.t; }).slice(0, 10);
    }
    /* Stand 11.12.2026 («wahl»): Stellen und Links in der Liste einer Angabe. Der Worker hat den Baum der Seite nicht; die Aufnahme legt die
       Stellen je Angabe (Schlüssel) und je weiterer Form (Schlüssel#Nummer) ab: angaben_rahmen[k][seite] = {t: ['h|n'], l: ['h|n']} */
    var RAHMEN = {};
    function rahmenVon(k, n) {
      var key = k + '\u0001' + n;
      if (!RAHMEN[key]) {
        var r = ((DATEN.angaben_rahmen || {})[k] || {})[n] || {}, o = { t: {}, l: {} };
        (r.t || []).forEach(function (x) { o.t[x] = 1; }); (r.l || []).forEach(function (x) { o.l[x] = 1; });
        RAHMEN[key] = o;
      }
      return RAHMEN[key];
    }
    /* TIDE 13.12.2026: Uhrzeiten der Bar (Angaben mit «uhr»: auf/zu) und weitere Formen derselben Angabe («auch», Kachel «16–24»), wie api._als,
       _uhr_muster, _uhr_ersetzen, _uhr_de, _formen_orte */
    function als(form, wert) {
      var w = String(wert == null ? '' : wert).trim();
      if (form && form.als === 'stunde') {
        if (w.toLowerCase() === 'mitternacht') return '24';
        var m = /^(\d{1,2}(?:[:.]\d{2})?)\s*(?:Uhr)?$/i.exec(w);
        return m ? m[1] : w;
      }
      return w;
    }
    function uhrMuster(a, wert, form, g) {
      if (form) {   // in «16–24» haben Beginn und Ende je einen festen Platz, auch wenn beide dieselbe Zahl zeigen
        var zeit = reEsc(als(form, wert));
        return new RegExp(form.teil === 'auf' ? '^' + zeit + '(?=–)' : '(?<=–)' + zeit + '$', 'u' + (g ? 'g' : ''));
      }
      return muster(a.uhr === 'auf' ? wert + ' Uhr' : wert, g, true);
    }
    function uhrErsetzen(text, a, alt, neu, form) {
      var mu = uhrMuster(a, alt, form, true), treffer = [], m;
      while ((m = mu.exec(text))) { treffer.push(m); if (!m[0]) mu.lastIndex++; }
      if (!treffer.length) return text;
      m = a.uhr === 'auf' ? treffer[0] : treffer[treffer.length - 1];   // in «16 Uhr bis 16 Uhr» ist der erste Treffer der Beginn, der letzte das Ende
      var wert = form ? als(form, neu) : neu + (a.uhr === 'auf' ? ' Uhr' : '');
      return text.slice(0, m.index) + esc(wert) + text.slice(m.index + m[0].length);
    }
    function uhrDe(a, neu) {   // so, wie es auf der Website steht: «Öffnet» als Zahl («16»), «Schliesst» mit «Uhr» («23 Uhr») oder «Mitternacht»
      var art = a.uhr;
      if (!art) return neu;
      if (neu.toLowerCase() === 'mitternacht') return art === 'zu' ? 'Mitternacht' : '0';
      var m = /^(\d{1,2})(?:[:.](\d{2}))?\s*(?:Uhr)?$/i.exec(neu);
      if (!m || +m[1] > 24 || +(m[2] || 0) > 59 || (+m[1] === 24 && +(m[2] || 0))) throw F(422, 'zeit', 'Write a time like 10 or 21:30.');
      var h = +m[1], mi = m[2];
      if (art === 'zu' && (h === 0 || h === 24) && !(mi && mi !== '00')) return 'Mitternacht';
      if (h === 24) h = 0;
      var z = String(h) + (mi && mi !== '00' ? ':' + mi : '');
      return art === 'zu' ? z + ' Uhr' : z;
    }
    function formenOrte(c, a, jetzt) {
      var aus = [];
      (a.auch || []).forEach(function (f, i) {
        var werte = uniq([jetzt, a.wert]).filter(Boolean);
        seiten().forEach(function (n) {
          if (f.seiten && f.seiten.length && f.seiten.indexOf(n) < 0) return;
          var p = seite(n), rahmen = f.wahl ? rahmenVon(a.key + '#' + i, n) : null;
          p.texte.forEach(function (st) {
            if (st.zu || (rahmen && !rahmen.t[st.h + '|' + st.n])) return;
            var quelle = html(n, st);
            if (!uhrMuster(a, a.wert, f).test(quelle)) return;
            var r = regel(c, 'texte', n, st.h, st.n), h = r ? r.neu : quelle;
            if (werte.some(function (w) { return uhrMuster(a, w, f).test(h); })) aus.push({ seite: n, h: st.h, n: st.n, html: h, t: klar(h), form: i });
          });
        });
      });
      return aus;
    }
    /* bureau-F01 (api._zeit24, _zeiten_im_kopf, _google_orte): eine geänderte Uhrzeit gilt auch in der Beschreibung für Google und in den Angaben
       für Suchmaschinen im Seitenkopf (TIDE: bar.html «geöffnet von 16 Uhr bis Mitternacht») */
    var LDJSON = /(<script\b[^>]*type="application\/ld\+json"[^>]*>)([\s\S]*?)(<\/script>)/g;
    var META = /(<meta\b[^>]*\b(?:name|property)="(?:description|og:description|twitter:description)"[^>]*\bcontent=")([^"]*)(")/g;
    var BESCHR = /<meta\b[^>]*\bname="description"[^>]*\bcontent="([^"]*)"/;
    function zwei(x) { return ('0' + x).slice(-2); }
    function zeit24(w) {
      var m = /^(\d{1,2})(?:[:.](\d{2}))?\s*(AM|PM)?$/i.exec(String(w == null ? '' : w).trim());
      if (!m || (!m[3] && !m[2])) return null;
      var h = +m[1], mi = +(m[2] || 0);
      if (m[3]) { if (!(h >= 1 && h <= 12)) return null; h = h % 12 + (m[3].toUpperCase() === 'PM' ? 12 : 0); }
      return h < 24 && mi < 60 ? zwei(h) + ':' + zwei(mi) : null;
    }
    function zeitenImKopf(h, c) {
      var ende = h.indexOf('</head>');
      if (ende < 0) return h;
      var kopf = h.slice(0, ende);
      (DATEN.angaben_def || []).forEach(function (a) {
        var alt = a.wert || '', neu = String((c.angaben || {})[a.key] || '').trim(), z = ZEIT_FORM.exec(alt.trim()), zn = ZEIT_FORM.exec(neu);
        if (a.uhr && neu && neu !== alt) {
          kopf = kopf.replace(META, function (m0, g1, g2, g3) { return g1 + uhrErsetzen(g2, a, alt, neu) + g3; });
          return;
        }
        if (!z || !neu || neu === alt || !zeit24(alt)) return;
        var mu = new RegExp('(?<![' + D_ + '\\p{L}\\p{N}_:.])' + reEsc(z[1]) + '(\\s*)' + reEsc(z[2]) + '(?!' + W_ + ')', 'gu');
        kopf = kopf.replace(META, function (m0, g1, g2, g3) { return g1 + g2.replace(mu, function (x, s1) { return esc(zn ? zn[1] + s1 + zn[2] : neu, true); }) + g3; });
        var a24 = zeit24(alt), n24 = zeit24(neu);
        if (n24) kopf = kopf.replace(LDJSON, function (m0, g1, g2, g3) { return g1 + g2.replace(new RegExp('("(?:opens|closes)"\\s*:\\s*")' + reEsc(a24) + '"', 'g'), function (x, s1) { return s1 + n24 + '"'; }) + g3; });
      });
      return kopf + h.slice(ende);
    }
    function googleOrte(c, a) {   // die Stellen im Seitenkopf mit einer Uhrzeit-Angabe für Google («Where exactly?»)
      var aus = [], kopfVon = function (src) { return src.slice(0, Math.max(0, src.indexOf('</head>'))); };
      if (a.uhr) {
        var mu = uhrMuster(a, a.wert);
        seiten().forEach(function (n) {
          var src = seite(n).src, m = BESCHR.exec(kopfVon(src));
          if (m && mu.test(m[1])) aus.push({ seite: n, name: name(n) + ' · Google', t: kurzSatz(unesc(BESCHR.exec(zeitenImKopf(src, c))[1])) });
        });
        return aus;
      }
      var z = ZEIT_FORM.exec(String(a.wert || '').trim()), a24 = zeit24(a.wert || '');
      if (!a24 || !z) return [];
      var mz = new RegExp('(?<![' + D_ + '\\p{L}\\p{N}_:.])' + reEsc(z[1]) + '\\s*' + reEsc(z[2]) + '(?!' + W_ + ')', 'u');
      seiten().forEach(function (n) {
        var kopf = kopfVon(seite(n).src), m = BESCHR.exec(kopf), oz = new RegExp('"(?:opens|closes)"\\s*:\\s*"' + reEsc(a24) + '"'), ld = false;
        if (m && mz.test(unesc(m[1]))) aus.push({ seite: n, name: name(n) + ' · Google', t: kurzSatz(unesc(m[1])) });
        kopf.replace(LDJSON, function (m0, g1, g2) { if (oz.test(g2)) ld = true; return m0; });
        if (ld) aus.push({ seite: n, name: name(n) + ' · Google', t: 'Opening hours for Google: ' + a.wert });
      });
      return aus;
    }
    function angabeDef(key) { var a = (DATEN.angaben_def || []).filter(function (x) { return x.key === key; })[0]; if (!a) throw F(404, 'angabe-unbekannt', 'The tool does not know this detail.'); return a; }
    function angabeOrte(c, a) {   // wie api._angabe_orte (11.12.2026: «seiten», «wahl», «vorwahl»; TIDE: «uhr», «auch», Platzhalter-Link)
      var jetzt = (c.angaben || {})[a.key] || a.wert, werte = uniq([jetzt, a.wert]).filter(Boolean);
      var hrefAlt = {};
      hrefAlt[a.wert] = a.link || (a.art === 'mail' ? 'mailto:' + a.wert : a.art === 'link' ? a.wert : a.art === 'telefon' ? telLink(a.wert, a.vorwahl) : null);
      var hrefOrig = hrefAlt[a.wert];   // Ziel auf der gebauten Seite
      hrefAlt[jetzt] = a.art === 'telefon' ? telLink(jetzt, a.vorwahl) : a.art === 'mail' ? 'mailto:' + jetzt : a.art === 'link' ? jetzt : null;
      var hrefs = Object.keys(hrefAlt).map(function (k) { return hrefAlt[k]; }).filter(Boolean).concat(hrefOrig ? [hrefOrig] : []), texte = [], links = [];
      var passt = function (w, t) { return a.uhr ? uhrMuster(a, w).test(t) : trifft(w, t); };
      seiten().forEach(function (n) {
        if (a.seiten && a.seiten.length && a.seiten.indexOf(n) < 0) return;   // Angabe eines Orts nur auf dessen Seite
        var p = seite(n), rahmen = a.wahl ? rahmenVon(a.key, n) : null;
        if (a.art !== 'link') p.texte.forEach(function (st) {
          if (st.zu || (rahmen && !rahmen.t[st.h + '|' + st.n])) return;
          var quelle = html(n, st);
          if (!passt(a.wert, quelle)) return;
          var r = regel(c, 'texte', n, st.h, st.n), h = r ? r.neu : quelle;
          if (werte.some(function (w) { return passt(w, h); })) texte.push({ seite: n, h: st.h, n: st.n, html: h, t: klar(h) });
        });
        p.links.forEach(function (x) {
          if (x.zu || (rahmen && !rahmen.l[x.h + '|' + x.n])) return;
          var r = regel(c, 'links', n, x.h, x.n), href = unesc(r ? r.neu : x.href);
          if (hrefs.indexOf(href) >= 0 && unesc(x.href) === hrefOrig) links.push({ seite: n, h: x.h, n: x.n, href: href, t: x.t });
        });
      });
      return [jetzt, texte.concat(formenOrte(c, a, jetzt)), links];
    }
    function kurzSatz(t, n) { n = n || 110; return t.length <= n ? t : t.slice(0, n - 1) + '…'; }
    function angaben(c) {
      return { angaben: (DATEN.angaben_def || []).map(function (a) {
        var o = angabeOrte(c, a), sz = {}, leer = !!a.leer, uhr = a.uhr == null ? null : a.uhr;   // TIDE: «leer» = nicht belegt, auf der Website ausgeblendet
        o[1].concat(o[2]).forEach(function (x) { sz[x.seite] = 1; });
        var bsp = o[1].map(function (x) { return { seite: x.seite, name: name(x.seite), t: kurzSatz(x.t), kompakt: x.form !== undefined }; }).concat(googleOrte(c, a));
        return { key: a.key, label: a.label, art: a.art, uhr: uhr, wert: leer && o[0] === a.wert ? '' : o[0], original: leer ? '' : a.wert, geaendert: o[0] !== a.wert,
          leer: leer, platz: leer ? a.wert : '', stellen: o[1].length, links: o[2].length, seiten: Object.keys(sz).length,
          beispiel: bsp.map(function (x) { return Object.assign({}, x, { uhr: uhr }); }) };
      }) };
    }
    function angabenGruppen(c, live, ae) {
      var gew = [];
      (DATEN.angaben_def || []).forEach(function (a) {
        var alt = (live.angaben || {})[a.key] || a.wert, neu = (c.angaben || {})[a.key] || a.wert;
        if (alt !== neu) gew.push([a, alt, neu]);
      });
      if (!gew.length) return [];
      var ziel = function (a, wert) {
        if (a.art === 'telefon') { var z = [telLink(wert, a.vorwahl)]; if (a.link && wert === a.wert) z.push(a.link); return z; }
        return a.art === 'mail' ? ['mailto:' + wert] : a.art === 'link' ? [wert] : [];
      };
      var nachgezogen = function (t, a, alt, neu) {
        if (a.art === 'link') return t;
        if (a.uhr) {
          t = uhrErsetzen(t, a, alt, neu);
          (a.auch || []).forEach(function (f) { t = uhrErsetzen(t, a, alt, neu, f); });
          return t;
        }
        var z = ZEIT_FORM.exec(alt.trim()), zn = ZEIT_FORM.exec(neu.trim());
        if (z) t = t.replace(new RegExp('(?<![' + D_ + '\\p{L}\\p{N}_:.])' + reEsc(z[1]) + '(\\s*)' + reEsc(z[2]) + '(?!' + W_ + ')', 'gu'), function (m, g1) { return zn ? zn[1] + g1 + zn[2] : neu; });
        else t = t.replace(muster(alt, true), function () { return neu; });
        (a.auch || []).forEach(function (f) { var an = als(f, neu); t = t.replace(muster(als(f, alt), true), function () { return an; }); });   // TIDE: Kachel «16–24»
        return t;
      };
      var zeig = function (a, w) { return a.leer && w === a.wert ? '' : w; };   // TIDE: der Platzhalter eines nicht belegten Felds heisst «leer»
      var gruppen = {}, reihe = [];
      gew.forEach(function (x) { gruppen[x[0].key] = { key: x[0].key, label: x[0].label, vorher: zeig(x[0], x[1]), nachher: zeig(x[0], x[2]), stellen: 0, seiten: {} }; reihe.push(x[0].key); });
      ae.forEach(function (e) {
        var dabei = [];
        if (e.art === 'text' && !e.nur) {
          var t = e.vorher;
          gew.forEach(function (x) { var t2 = nachgezogen(t, x[0], x[1], x[2]); if (t2 !== t) dabei.push(x[0].key); t = t2; });
          if (t !== e.nachher) dabei = [];
        } else if (e.art === 'link') {
          dabei = gew.filter(function (x) { return ziel(x[0], x[1]).indexOf(unesc(e.vorher)) >= 0 && ziel(x[0], x[2]).indexOf(unesc(e.nachher)) >= 0; }).map(function (x) { return x[0].key; });
        }
        if (dabei.length) {
          e.angabe = dabei;
          dabei.forEach(function (k) { gruppen[k].stellen += 1; gruppen[k].seiten[e.seite] = 1; });
        }
      });
      return reihe.map(function (k) { var g = gruppen[k]; return { key: g.key, label: g.label, vorher: g.vorher, nachher: g.nachher, stellen: g.stellen, seiten: Object.keys(g.seiten).length }; }).filter(function (g) { return g.stellen; });
    }

    // ------------------------------------------------------------------ Verzeichnis, Stelle, Foto, Fotos
    function verzeichnis(n, c) {
      var p = seite(n);
      return { seite: n, name: name(n), gruppen: p.gruppen.map(function (g) {
        var ng = { h: g.h, n: g.n, titel: g.titel, tag: g.tag, fest: g.fest, zu: g.zu };
        ng.aus = g.h ? !!regel(c, 'aus', n, g.h, g.n) : false;
        ng.stellen = g.stellen.map(function (st) {
          var r = regel(c, 'texte', n, st.h, st.n), x = Object.assign({}, st, { gleich: p.mal[st.h] || 1 });
          if (r) { x.neu = klar(r.neu); x.nur = !!r.nur_sprachen; }
          return x;
        });
        ng.fotos = g.fotos.map(function (f) {
          var r = regel(c, 'bilder', n, f.b, f.n), hier = p.fotos.filter(function (x) { return x.b === f.b && x.n === f.n; })[0];
          return Object.assign({}, f, { klein: kurz((r || {}).neu || f.b) || (hier ? hier.klein_hier : ''), neu: !!r });
        });
        return ng;
      }), ausgeblendet: (c.aus || []).filter(function (a) { return a.seite === n; }).map(function (a) { return { h: a.h, n: +(a.n || 0), t: a.t || '' }; }) };
    }
    function stelle(n, h, nr, c, live) {
      var st = stelleVon(n, h, nr);
      if (!st) throw F(404, 'stelle-fehlt', 'This spot is no longer on the page.');
      var r = regel(c, 'texte', n, h, nr), rl = regel(live, 'texte', n, h, nr), original = html(n, st), kx = kontext(n, st);
      return { seite: n, seite_name: name(n), h: h, n: nr, tag: st.tag, art: st.art, zu: st.zu || '', original: original, original_text: st.t, wert: r ? r.neu : original, stand: rl ? rl.neu : original,
        geaendert: !!r, nur: !!(r && r.nur_sprachen), abschnitt: festName(kx[0]), ober: kx[1] !== kx[2] ? kx[1] : '', vor: kx[2], zahl: !!st.zahl, gleiche: gleiche(n, st), sprachen: [],
        bloecke: ahnen(n, st.blk, c), karte: karte(n, st.blk, c), um: posten(n, st.blk) };
    }
    function foto(n, b, nr, c) {
      var f = seite(n).fotos.filter(function (x) { return x.b === b && x.n === nr; })[0];
      if (!f) throw F(404, 'stelle-fehlt', 'This photo is no longer on the page.');
      var r = regel(c, 'bilder', n, b, nr), j = (r || {}).neu || b;
      return { seite: n, seite_name: name(n), b: b, n: nr, zu: f.zu || '', original: b, wert: j, klein: kurz(j), klein_original: kurz(b), alt_original: f.alt, alt: (r || {}).alt || f.alt,
        geaendert: !!r, sprachen: [], bloecke: ahnen(n, f.blk, c), karte: karte(n, f.blk, c) };
    }
    /* wie api._karte (Unterbau 14.12.2026, Art «kopie»): die Karte in ihrer Reihe, ihre Texte, ihr erstes Foto und die neuen Karten dahinter.
       Welcher Block die Karte ist und wie viele in der Reihe stehen, legt die Aufnahme ab (bloecke[i].k = [Index, Zahl]). */
    function karte(n, blk, c) {
      if (blk == null) return null;
      var p = seite(n), k = p.bloecke[blk].k;
      if (!k) return null;
      var b = p.bloecke[k[0]], a = b.s, e = b.ee, f = p.fotos.filter(function (x) { return a <= x.s && x.s < e; })[0];
      return { h: b.h, n: b.n, tag: b.tag, texte: p.texte.filter(function (t) { return a <= t.s && t.e <= e; }).sort(function (x, y) { return x.s - y.s; }).map(function (t) { return t.t; }),
        foto: f ? f.b : '', zahl: k[1], aus: !!regel(c, 'aus', n, b.h, b.n),
        kopien: (c.kopien || []).filter(function (x) { return x.seite === n && x.h === b.h && x.n === b.n; }) };
    }
    /* GET block/<haus>/<seite>/<h>/<n> (api.bearbeite «block»): Abschnitt wie diesen anlegen, Texte und Fotos in Reihenfolge */
    function block(n, h, nr, c) {
      var p = seite(n), b = p.bloecke.filter(function (x) { return x.h === h && x.n === nr; })[0];
      if (!b) throw F(404, 'stelle-fehlt', 'This section is no longer on the page.');
      var a = b.s, e = b.ee, nachS = function (x, y) { return x.s - y.s; };
      return { h: b.h, n: b.n, tag: b.tag,
        texte: p.texte.filter(function (t) { return a <= t.s && t.e <= e; }).sort(nachS).map(function (t) { return t.t; }),
        fotos: p.fotos.filter(function (x) { return a <= x.s && x.s < e; }).sort(nachS).map(function (x) { return x.b; }),
        kopien: (c.kopien || []).filter(function (x) { return x.seite === n && x.h === b.h && x.n === b.n; }) };
    }
    /* GET werte/<haus>/<tok|tok…> (api.werte, _zeit_muster): jede Textstelle mit einer dieser Uhrzeiten (Entwurf, sonst gebaut) */
    function zeitMuster(tok) {
      tok = String(tok).trim();
      var m = /^(\d{1,2})([:.])(\d{2})$/.exec(tok);
      if (m) return new RegExp('(?<![' + D_ + ':.])' + m[1] + '[:.]' + m[3] + '(?!' + D_ + ')', 'u');
      m = /^(\d{1,2})\s*(AM|PM)$/i.exec(tok);
      return m ? new RegExp('(?<![\\p{L}\\p{N}_:.])' + m[1] + '\\s*' + m[2] + '(?!' + W_ + ')', 'iu') : null;
    }
    function werte(c, toks) {
      var mus = toks.slice(0, 6).map(zeitMuster).filter(Boolean), aus = [];
      if (!mus.length) return { stellen: aus };
      seiten().forEach(function (n) {
        seite(n).texte.forEach(function (st) {
          var r = regel(c, 'texte', n, st.h, st.n), h = r ? r.neu : html(n, st), t = klar(h);
          if (Array.from(t).length > 320 || !mus.some(function (m) { return m.test(t); })) return;
          aus.push({ seite: n, seite_name: name(n), h: st.h, n: st.n, html: h, t: t, zu: st.zu || '' });
        });
      });
      return { stellen: aus };
    }
    function fotos() {
      var e = DATEN.hochladen ? eigene() : {};
      var eigen = Object.keys(e).sort().map(function (k) { return { b: k, klein: kurz(k), alt: e[k].alt || '', w: e[k].w, h: e[k].h, eigen: true }; });
      return { basis: '/', fotos: eigen.concat(kopie(DATEN.fotos)) };
    }

    // ------------------------------------------------------------------ Zeiten, Bereiche, Google, Sprachen
    function zahlen(c) {
      var d = kopie(DATEN.zahlen);
      d.gruppen.forEach(function (g) {
        g.zeilen.forEach(function (z) {
          var werte = {}, alle = true;
          z.orte.forEach(function (o) { var r = regel(c, 'texte', o.seite, z.h, o.n); if (r) werte[klar(r.neu)] = 1; else alle = false; });
          var w = Object.keys(werte);
          z.neu = w.length === 1 && alle ? w[0] : '';
          z.teils = w.length > 0 && !z.neu;
        });
      });
      return d;
    }
    function bereich(key, c) {
      var d = kopie((DATEN.bereiche || {})[key]);
      if (!d) throw F(404, 'bereich-aus', 'The house does not have this section.');
      d.eintraege.forEach(function (e) {
        if (e.blk) e.aus = !!regel(c, 'aus', e.seite, e.blk.h, e.blk.n);
        e.felder.forEach(function (f) {
          f.teile.forEach(function (x) {
            if ('b' in x) { var rb = regel(c, 'bilder', e.seite, x.b, x.n); x.klein = kurz((rb || {}).neu || x.b); x.alt = (rb || {}).alt || x.alt; x.neu = !!rb; }
            else if ('wert' in x) { var rl = regel(c, 'links', e.seite, x.h, x.n); x.wert = rl ? rl.neu : x.original; x.neu = !!rl; }
            else if ('original' in x) { var r = regel(c, 'texte', e.seite, x.h, x.n); x.t = r ? klar(r.neu) : x.original; x.neu = !!r; }
          });
        });
        var tf = e.felder.filter(function (f) { return f.teile.length && 't' in f.teile[0] && !('wert' in f.teile[0]); })[0];
        if (tf) e.titel = tf.teile.map(function (x) { return x.t; }).join(' ').slice(0, 120);
      });
      return d;
    }
    function google(c) {
      if (!DATEN.google) throw F(404, 'weg-unbekannt', 'Google texts are not switched on for this house.');
      var d = kopie(DATEN.google);
      d.seiten.forEach(function (x) {
        var r = regel(c, 'seo', x.seite, 'kopf', 0) || {};
        x.titel = r.titel || x.original_titel; x.beschreibung = r.beschreibung || x.original_beschreibung; x.geaendert = !!regel(c, 'seo', x.seite, 'kopf', 0);
      });
      return d;
    }
    function sprachenListe(c, live) {
      var aus = [];
      aenderungen(c, live).forEach(function (a) {
        if (a.art === 'text' && !a.zurueck) {
          var r = regel(c, 'texte', a.seite, a.h, a.n);
          if (!stelleVon(a.seite, a.h, a.n)) return;
          aus.push({ key: a.key, art: 'text', wo: a.wo, seite: a.seite, h: a.h, n: a.n, vorher: r.alt || '', nachher: klar(r.neu), nur: !!r.nur_sprachen, sp: {} });
        } else if (a.art === 'hinweis' && (c.hinweis || {}).an) {
          aus.push({ key: 'hinweis', art: 'hinweis', wo: 'All pages', vorher: a.vorher, nachher: c.hinweis.text || '', sp: {} });
        }
      });
      return { sprachen: [], zeilen: aus };
    }

    // ------------------------------------------------------------------ Eingaben säubern (wie schicht.sauber, schicht.link_gut)
    function linkGut(l) { if (/^\/\//.test(l || '') || String(l || '').indexOf('\\') >= 0) return false; return /^(https?:\/\/[^\s"<>]+|mailto:[^\s"<>]+|tel:[+\d][\d ]*|#[\w-]*|[\w\-./]+\.(?:html|pdf)(?:#[\w-]*)?)$/.test(l || '') && !/[\s"'<>`]/.test(l); }
    function klassenIn(h) { var k = {}; String(h || '').replace(/class="([^"]*)"/g, function (m, g) { g.split(/\s+/).forEach(function (x) { if (x) k[x] = 1; }); }); return k; }
    var ERLAUBT = { b: 1, strong: 1, i: 1, em: 1, span: 1, small: 1, a: 1, br: 1, sup: 1, sub: 1 };
    /* wie schicht.sauber: nur erlaubte Auszeichnungen, Klassen der Stelle, gute Links; Text neu maskiert (Zerlegen ohne DOM, statt template im Browser) */
    function sauber(h, klassen) {
      var s = String(h == null ? '' : h), aus = [], stapel = [], skip = null, m;
      var RE = /<!--[\s\S]*?(?:-->|$)|<(\/?)([a-zA-Z][a-zA-Z0-9-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>|<|[^<]+/g;
      while ((m = RE.exec(s))) {
        var x = m[0];
        if (x.slice(0, 4) === '<!--') continue;
        if (!m[2]) { if (!skip) aus.push(esc(unesc(x)).replace(/ /g, '&nbsp;')); continue; }
        var t = m[2].toLowerCase(), zu = !!m[1];
        if (skip) { if (zu && t === skip) skip = null; continue; }
        if (!zu && (t === 'script' || t === 'style')) { skip = t; continue; }   // Inhalt von Skripten und Stilen fällt ganz weg
        if (zu) {
          var i = t === 'br' ? -1 : stapel.lastIndexOf(t);
          if (i >= 0) while (stapel.length > i) aus.push('</' + stapel.pop() + '>');
          continue;
        }
        if ((t === 'div' || t === 'p') && aus.length && aus[aus.length - 1] !== '<br>') aus.push('<br>');
        if (!ERLAUBT[t]) continue;
        var at = attribute(m[3]), o = '', kl = (at['class'] || '').split(/\s+/).filter(function (z) { return z && klassen[z]; }).join(' ');
        if (kl) o += ' class="' + kl + '"';
        if (t === 'br') { aus.push('<br' + o + '>'); continue; }
        if (t === 'a') { var hr = at.href || ''; if (!linkGut(hr)) continue; o += ' href="' + esc(hr, true) + '"' + (/^http/.test(hr) ? ' target="_blank" rel="noopener"' : ''); }
        aus.push('<' + t + o + '>');
        if (!/\/\s*$/.test(m[3])) stapel.push(t); else aus.push('</' + t + '>');
      }
      while (stapel.length) aus.push('</' + stapel.pop() + '>');
      return aus.join('').replace(/(<br>\s*)+$/, '').replace(/[ \t\r\n]+/g, ' ').trim();
    }
    function datum(t) {
      t = String(t == null ? '' : t).trim();
      if (!t) return '';
      var m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(t);
      if (m) t = m[3] + '-' + ('0' + +m[2]).slice(-2) + '-' + ('0' + +m[1]).slice(-2);
      m = /^(\d{1,2})\.?\s+([A-Za-z]{3,9})\.?,?\s+(\d{4})$/.exec(t);
      if (m && MONATE.indexOf(m[2].slice(0, 3).toLowerCase()) >= 0) t = m[3] + '-' + ('0' + (MONATE.indexOf(m[2].slice(0, 3).toLowerCase()) + 1)).slice(-2) + '-' + ('0' + +m[1]).slice(-2);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) throw F(422, 'datum', 'Write a date like this: 24 Dec 2026');
      var d = new Date(Date.UTC(+t.slice(0, 4), +t.slice(5, 7) - 1, +t.slice(8, 10)));
      if (isNaN(d) || d.toISOString().slice(0, 10) !== t) throw F(422, 'datum', 'This date does not exist.');
      return t;
    }

    var MONATE_DE = ['jan', 'feb', 'mär', 'apr', 'mai', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dez'];
    function monat(w) { var k = String(w || '').slice(0, 3).toLowerCase(); return MONATE.indexOf(k) >= 0 ? MONATE.indexOf(k) + 1 : k === 'mrz' ? 3 : MONATE_DE.indexOf(k) + 1; }
    function zwei_(x) { return ('0' + x).slice(-2); }
    function datumFeld(t, feld) {   // wie api._datum (mit Feld in der Meldung), für die weiteren Hinweise
      var roh = t = String(t || '').trim(), m;
      if (!t) return '';
      var vor = feld ? feld + ': ' : '';
      if ((m = /^(\d{1,2})[./](\d{1,2})[./](\d{4})$/.exec(t))) t = m[3] + '-' + zwei_(+m[2]) + '-' + zwei_(+m[1]);
      if ((m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(t))) t = m[1] + '-' + zwei_(+m[2]) + '-' + zwei_(+m[3]);
      if ((m = /^([A-Za-zÄäÖöÜü]{3,9})\.?\s+(\d{1,2}),?\s+(\d{4})$/.exec(t)) && monat(m[1])) t = m[3] + '-' + zwei_(monat(m[1])) + '-' + zwei_(+m[2]);
      if ((m = /^(\d{1,2})\.?\s+([A-Za-zÄäÖöÜü]{3,9})\.?,?\s+(\d{4})$/.exec(t)) && monat(m[2])) t = m[3] + '-' + zwei_(monat(m[2])) + '-' + zwei_(+m[1]);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) throw F(422, 'datum', vor + 'write a date like this: 24 Dec 2026 (it says “' + roh.slice(0, 40) + '”).', { feld: feld });
      var j = +t.slice(0, 4), d = new Date(0);
      d.setUTCFullYear(j, +t.slice(5, 7) - 1, +t.slice(8, 10));
      if (j < 1 || d.getUTCFullYear() !== j || d.getUTCMonth() !== +t.slice(5, 7) - 1 || d.getUTCDate() !== +t.slice(8, 10)) throw F(422, 'datum', vor + 'this date does not exist (“' + roh.slice(0, 40) + '”).', { feld: feld });
      return t;
    }
    function wocheZeit(wert, ende) {   // wie api._woche_zeit
      var zeit = String(wert || '').replace(/\s+/g, '').toUpperCase().replace(/UHR$/, '');
      if (zeit === 'MITTERNACHT' || (ende && ['0', '00', '0:00', '00:00', '0.00', '00.00'].indexOf(zeit) >= 0)) zeit = ende ? '24' : '0';
      zeit = zeit.replace(/^(\d{1,2})\.(\d{2})$/, '$1:$2');
      if (/[AP]M$/.test(zeit) && DATEN.log_sprache === 'de') throw F(422, 'zeit', 'Write a time like 10 or 21:30.');
      if (['24', '24:00', '24.00'].indexOf(zeit) >= 0 || zeit24(/^\d+$/.test(zeit) ? zeit + ':00' : zeit)) return zeit;
      throw F(422, 'zeit', 'Write a time like 10 or 21:30.');
    }
    function unlesbar() { return F(422, 'eingabe-unlesbar', 'Part of this entry came in a form the tool cannot read. Nothing was saved. Please reload the page and enter it again.'); }
    function pyListe(x) {   // «x or []» wie in Python durchlaufen: Liste, Text (Zeichen), Objekt (Schlüssel); eine Zahl ist eine Eingabe in falscher Form
      if (!x) return [];
      if (Array.isArray(x)) return x;
      if (typeof x === 'string') return Array.from(x);
      if (typeof x === 'object') return Object.keys(x);
      throw unlesbar();
    }
    function pyDict(x) { if (!x || typeof x !== 'object' || Array.isArray(x)) throw unlesbar(); return x; }
    function hat(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }

    // ------------------------------------------------------------------ Speichern in den Entwurf (wie api._op, _op_seo, _op_angabe, aendern)
    function op_(c, live, op, quittung) {
      var art = op.art, s = op.seite || '';
      if (['text', 'bild', 'link', 'aus'].indexOf(art) >= 0 && !DATEN.seiten[s]) throw F(404, 'seite-unbekannt', 'This page is not part of the website.');
      if (art === 'text') {
        var orte = op.orte || [{ seite: s, n: +(op.n || 0) }], erste = stelleVon(s, op.h, +(op.n || 0));
        if (!erste) throw F(404, 'stelle-fehlt', 'This spot is no longer on the page. Please reload the page.');
        var erlaubt = {}; (op.orte ? gleiche(s, erste) : []).forEach(function (o) { erlaubt[o.seite + '|' + o.n] = 1; }); erlaubt[s + '|' + erste.n] = 1;
        orte.forEach(function (o) {
          if (!erlaubt[o.seite + '|' + (+(o.n || 0))]) throw F(422, 'stelle-fehlt', 'One of the spots does not match this detail.');
          var st = stelleVon(o.seite, op.h, +o.n);
          if (st.zu) throw F(423, 'gesperrt', 'Another tool looks after this spot.', { werkzeug: st.zu });
          var original = html(o.seite, st), neu = sauber(op.neu == null ? '' : op.neu, klassenIn(original));
          if (!klar(neu)) throw F(422, 'leer', 'An empty text leaves a gap. To remove something, use “Hide section”.');
          if (neu.length > 6000) throw F(422, 'zu-lang', 'This text is too long for one spot.');
          var vor = regel(c, 'texte', o.seite, st.h, st.n), ue = Object.assign({}, (vor || {}).sprachen || {});
          wegR(c, 'texte', o.seite, st.h, st.n);
          var form = function (x) { return x.replace(/<[^>]*>/g, '<>').replace(/\s+/g, ' '); };
          var gleich = klar(neu) === st.t && form(neu) === form(sauber(original, klassenIn(original)));
          if (!gleich) c.texte.push({ seite: o.seite, h: st.h, n: st.n, neu: neu, alt: st.t, sprachen: ue });
          else if (Object.keys(ue).length) c.texte.push({ seite: o.seite, h: st.h, n: st.n, neu: original, alt: st.t, sprachen: ue, nur_sprachen: true });
          var rl = regel(live, 'texte', o.seite, st.h, st.n);
          quittung.push({ key: schluessel('text', o.seite, st.h, st.n), wo: name(o.seite), was: 'Text', vorher: vor ? klar(vor.neu) : st.t, nachher: klar(neu), stand: rl ? klar(rl.neu) : st.t });
        });
      } else if (art === 'bild') {
        var f = seite(s).fotos.filter(function (x) { return x.b === op.b && x.n === +(op.n || 0); })[0];
        if (!f) throw F(404, 'stelle-fehlt', 'This photo is no longer on the page.');
        if (f.zu) throw F(423, 'gesperrt', 'Another tool looks after this photo.', { werkzeug: f.zu });
        var ziel = op.neu || f.b;
        if (!spender()[ziel]) throw F(422, 'foto-unbekannt', 'This photo is not on the website.');
        var alt = zs(op.alt != null ? op.alt : f.alt).slice(0, 400), vb = regel(c, 'bilder', s, f.b, f.n), ueb = Object.assign({}, (vb || {}).alt_sprachen || {});
        wegR(c, 'bilder', s, f.b, f.n);
        if (ziel !== f.b || alt !== f.alt) c.bilder.push({ seite: s, b: f.b, n: f.n, neu: ziel, alt: alt, alt_alt: f.alt, alt_sprachen: ueb });
        quittung.push({ key: schluessel('bild', s, f.b, f.n), wo: name(s), was: 'Photo', vorher: (vb || {}).neu || f.b, nachher: ziel, vorher_bild: kurz((vb || {}).neu || f.b), nachher_bild: kurz(ziel) });
      } else if (art === 'link') {
        var x = seite(s).links.filter(function (l) { return l.h === op.h && l.n === +(op.n || 0); })[0];
        if (!x) throw F(404, 'stelle-fehlt', 'This link is no longer on the page.');
        if (x.zu) throw F(423, 'gesperrt', 'Another tool looks after this link.', { werkzeug: x.zu });
        var zl = String(op.neu || '').trim();
        if (!linkGut(zl)) throw F(422, 'link', 'An address starts with https://, mailto: or tel:, or it names a page or a PDF of the website.');
        var vl = regel(c, 'links', s, x.h, x.n);
        wegR(c, 'links', s, x.h, x.n);
        if (zl !== x.href) c.links.push({ seite: s, h: x.h, n: x.n, neu: zl, alt: x.href, t: x.t });
        quittung.push({ key: schluessel('link', s, x.h, x.n), wo: name(s), was: 'Link “' + x.t + '”', vorher: vl ? vl.neu : x.href, nachher: zl });
      } else if (art === 'aus') {
        var blk = seite(s).bloecke.filter(function (b) { return b.h === op.h && b.n === +(op.n || 0); })[0];
        if (!blk) throw F(404, 'stelle-fehlt', 'This section is no longer on the page.');
        if (blk.fest || blk.zu) throw F(423, 'gesperrt', 'This section cannot be hidden here.', { werkzeug: blk.zu || '' });
        var war = !!regel(c, 'aus', s, blk.h, blk.n);
        wegR(c, 'aus', s, blk.h, blk.n);
        if (op.an) c.aus.push({ seite: s, h: blk.h, n: blk.n, t: blk.t.slice(0, 120) });
        quittung.push({ key: schluessel('aus', s, blk.h, blk.n), wo: name(s), was: 'Section', vorher: war ? 'hidden' : 'shown', nachher: op.an ? 'hidden' : 'shown' });
      } else if (art === 'hinweis') {
        var ha = c.hinweis || {}, text = zs(op.text).slice(0, 300), link = String(op.link || '').trim();
        if (link && !linkGut(link)) throw F(422, 'link', 'An address starts with https://, mailto: or tel:, or it names a page or a PDF of the website.');
        var von = datum(op.von), bis = datum(op.bis);
        if (von && bis && von > bis) throw F(422, 'datum', '“Until” is before “From”.');
        if (op.an && !text) throw F(422, 'leer', 'A notice without text stays invisible. Write a sentence or switch the notice off.');
        var nh = { an: !!op.an, text: text, von: von, bis: bis, link: link, linktext: zs(op.linktext).slice(0, 60), sprachen: {} };
        c.hinweis = (nh.an || text) ? nh : {};
        quittung.push({ key: 'hinweis', wo: 'All pages', was: 'Notice for guests', vorher: ha.an ? (ha.text || '') : 'off', nachher: nh.an ? text : 'off' });
      } else if (['woche', 'kopie', 'seite'].indexOf(art) >= 0 && 'seite' in op && typeof op.seite !== 'string') {
        throw unlesbar();   // api._form_pruefen
      } else if (art === 'woche') {   // wie api._op «woche» (Robert 05.12.2026): Öffnungszeiten je Wochentag, nur abweichende Tage
        var zd = zusatzDef(), ort = op.seite || zd.seite;
        if (!ort || (zd.seiten && zd.seiten.length ? zd.seiten : [zd.seite]).indexOf(ort) < 0) throw F(404, 'seite-fehlt', 'This page does not exist in this language.');
        var wo_ = Object.assign({}, wochen(c)), altW = wo_[ort], tage = {}, td = pyDict(op.tage || {});
        Object.keys(td).forEach(function (k) {
          var x = td[k];
          if (['0', '1', '2', '3', '4', '5', '6'].indexOf(k) < 0 || !x || typeof x !== 'object' || Array.isArray(x)) return;
          if (x.art === 'zu') tage[k] = { art: 'zu' };
          else if (x.art === 'zeit') tage[k] = { art: 'zeit', auf: wocheZeit(x.auf), zu: wocheZeit(x.zu, true) };
        });
        if (Object.keys(tage).length) wo_[ort] = tage; else delete wo_[ort];
        c.woche = Object.keys(wo_).length ? { seiten: wo_ } : {};
        quittung.push({ key: 'woche|' + ort, wo: name(ort), was: 'Opening hours', vorher: wocheSatz(altW) || 'daily', nachher: wocheSatz(tage) || 'daily' });
      } else if (art === 'hinweise') {   // wie api._op «hinweise»: weitere Hinweise für Gäste, jeder mit Datum von/bis
        var altL = c.hinweise || [], liste = [], eintraege = pyListe(op.liste);
        if (eintraege.length > 8) throw F(422, 'anfrage', DATEN.log_sprache === 'de' ? 'Es sind bis zu acht weitere Hinweise möglich.' : 'You can add up to eight more notices.');
        eintraege.forEach(function (x, i) {
          x = pyDict(x);
          var text = zs(x.text || '').slice(0, 300);
          if (!text) return;
          var link = String(x.link || '').trim();
          if (link && !linkGut(link)) throw F(422, 'link', 'An address starts with https://, mailto: or tel:, or it names a page or a PDF of the website.');
          var von = datumFeld(x.von, 'Notice ' + (i + 2) + ' · Show from'), bis = datumFeld(x.bis, 'Notice ' + (i + 2) + ' · Show until');
          if (von && bis && von > bis) throw F(422, 'datum', 'Notice ' + (i + 2) + ': “Until” is before “From”.');
          liste.push({ id: String(x.id || 'h' + i).slice(0, 20), an: true, text: text, von: von, bis: bis, link: link, linktext: zs(x.linktext || '').slice(0, 60) });
        });
        c.hinweise = liste;
        var fasseH = function (l) { return l.map(function (x) { return x.text; }).join(' · ') || 'nothing'; };
        quittung.push({ key: 'hinweise', wo: 'All pages', was: 'More notices', vorher: fasseH(altL), nachher: fasseH(liste) });
      } else if (art === 'kopie') {   // wie api._op «kopie»: weitere Karte (oder Abschnitt) wie diese anlegen, ändern, entfernen
        var kl = c.kopien || [], kid = String(op.id || '').slice(0, 20), altK = kl.filter(function (k) { return k.id === kid; })[0] || null;
        if (op.weg) {
          if (!altK) throw F(404, 'stelle-fehlt', 'This card does not exist any more.');
          c.kopien = kl.filter(function (k) { return k.id !== kid; });
          quittung.push({ key: schluessel('kopie', altK.seite, kid, 0), wo: name(altK.seite), was: 'New card', vorher: (altK.texte || []).join(' · '), nachher: 'removed' });
        } else {
          var bk = seite(s).bloecke.filter(function (b) { return b.h === op.h && b.n === +(op.n || 0); })[0];
          if (!bk || bk.zu || bk.fest) throw F(404, 'stelle-fehlt', 'This card is no longer on the page.');
          var texteK = pyListe(op.texte).map(function (t) { return zs(t || '').slice(0, 600); }).slice(0, 60);
          var fotosK = pyListe(op.fotos).map(function (f) { return String(f || ''); }).slice(0, 20);
          var fotoK = String(op.foto || (fotosK.length ? fotosK[0] : ''));
          if (!texteK.some(Boolean) && !fotoK) throw F(422, 'leer', 'Write at least one text for the new card.');
          var sdK = spender(), namePass = new RegExp('^(?:' + W_ + '|-){1,40}$', 'u');
          [fotoK].concat(fotosK).forEach(function (f) { if (f && (!namePass.test(f) || !hat(sdK, f))) throw F(422, 'foto', 'This photo is not known.'); });
          var neuK = { id: kid || ('k' + kennung(s + ' ' + Date.now() + ' ' + Math.random()).slice(0, 8)), seite: s, h: bk.h, n: bk.n, texte: texteK, foto: fotoK, fotos: fotosK,
            alt: zs(op.alt || '').slice(0, 200), abschnitt: !!op.abschnitt };
          c.kopien = altK ? kl.map(function (k) { return k.id === neuK.id ? neuK : k; }) : kl.concat([neuK]);
          quittung.push({ key: schluessel('kopie', s, neuK.id, 0), wo: name(s), was: op.abschnitt ? 'New section' : 'New card', vorher: ((altK || {}).texte || []).join(' · ') || 'nothing',
            nachher: texteK.filter(Boolean).join(' · ') });
        }
      } else if (art === 'seite') {
        /* wie api._op «seite»: ohne «neue_seiten» in der Beschreibung des Hauses gibt es keine neuen Seiten. TIDE hat keine (catgun.json), die Aufnahme
           (info.neue_seiten) ist false. Neue Seiten selbst (eigene Datei, Menü-Links) baut der Worker nicht nach. */
        throw F(404, 'weg-unbekannt', 'This website cannot get new pages.');
      } else if (art === 'zusatz') {   // wie api._op «zusatz»: weitere Zeiten, Telefonnummern, Adressen, Links als eigene Zeile in der Liste der Angaben
        var zd2 = zusatzDef(), ortZ = zd2.seite;
        if (!ortZ) throw F(404, 'weg-unbekannt', 'This house has no list for extra details.');
        var altZ = c.zusatz || [], listeZ = [], telPass = new RegExp('^\\+?[' + D_ + ' ]{8,20}$', 'u');
        pyListe(op.liste).slice(0, 12).forEach(function (z) {
          z = pyDict(z);
          var a_ = ['zeit', 'telefon', 'adresse', 'link'].indexOf(z.art) >= 0 ? z.art : 'zeit';
          var label = zs(z.label || '').slice(0, 40), wert = zs(z.wert || '').slice(0, 140);
          if (!wert) return;
          if (a_ === 'telefon' && !telPass.test(wert)) throw F(422, 'telefon', 'A phone number has only digits and spaces, with at most one “+” at the start.');
          var ziel = String(z.ziel || '').trim().slice(0, 300);
          if (a_ === 'link') {
            if (ziel && ziel.indexOf('http') !== 0) ziel = 'https://' + ziel;
            if (!linkGut(ziel)) throw F(422, 'link', 'A web address starts with https://');
          }
          var eZ = { seite: (zd2.seiten || []).indexOf(z.seite) >= 0 ? z.seite : ortZ, art: a_, label: label || { zeit: 'Zeiten', telefon: 'Telefon', adresse: 'Ort', link: 'Link' }[a_], wert: wert };
          if (a_ === 'link') eZ.ziel = ziel;
          listeZ.push(eZ);
        });
        c.zusatz = listeZ;
        var fasseZ = function (l) { return l.map(function (x) { return x.label + ': ' + x.wert; }).join(' · ') || 'nothing'; };
        quittung.push({ key: 'zusatz', wo: name(ortZ), was: 'Extra details', vorher: fasseZ(altZ), nachher: fasseZ(listeZ) });
      } else if (art === 'wort') {
        throw F(404, 'sprache-unbekannt', 'The house does not have this language.');
      } else if (art === 'weg') {
        var key = String(op.key || '');
        if (key === 'hinweis') { c.hinweis = kopie(live.hinweis || {}); quittung.push({ key: key, wo: 'All pages', was: 'Notice for guests', vorher: 'changed', nachher: 'as published' }); }
        else if (key.indexOf('woche|') === 0) {   // wie api._op «weg»: die Wochentage dieser Seite wie veröffentlicht
          var ortW = key.slice(6), ww = Object.assign({}, wochen(c)), stW = wochen(live);
          if (hat(stW, ortW)) ww[ortW] = stW[ortW]; else delete ww[ortW];
          c.woche = Object.keys(ww).length ? { seiten: ww } : {};
          quittung.push({ key: key, wo: name(ortW), was: 'Opening hours', vorher: 'changed', nachher: 'as published' });
        } else if (key === 'hinweise') {
          c.hinweise = kopie(live.hinweise || []);
          quittung.push({ key: key, wo: 'All pages', was: 'More notices', vorher: 'changed', nachher: 'as published' });
        } else if (key.indexOf('kopie|') === 0) {
          var tk = key.split('|'), kidW = tk.length > 2 ? tk[2] : '', altLive = (live.kopien || []).filter(function (k) { return k.id === kidW; })[0];
          c.kopien = (c.kopien || []).filter(function (k) { return k.id !== kidW; }).concat(altLive ? [kopie(altLive)] : []);
          quittung.push({ key: key, wo: 'Card', was: 'New card', vorher: 'changed', nachher: 'as published' });
        } else if (key.indexOf('seite|') === 0) {
          var tsW = key.split('|'), dateiW = tsW.length > 1 ? tsW[1] : '', altP = (live.neue_seiten || []).filter(function (p) { return p.datei === dateiW; })[0];
          c.neue_seiten = (c.neue_seiten || []).filter(function (p) { return p.datei !== dateiW; }).concat(altP ? [kopie(altP)] : []);
          if (!altP) ['texte', 'bilder', 'links', 'aus', 'seo', 'kopien'].forEach(function (k) { c[k] = (c[k] || []).filter(function (r) { return r.seite !== dateiW; }); });
          quittung.push({ key: key, wo: 'Pages', was: 'New page', vorher: 'changed', nachher: 'as published' });
        } else if (key === 'zusatz') {
          c.zusatz = kopie(live.zusatz || []);
          var ortZW = zusatzDef().seite || '';
          quittung.push({ key: key, wo: ortZW ? name(ortZW) : 'Visit', was: 'Extra details', vorher: 'changed', nachher: 'as published' });
        }
        else {
          var t = key.split('|');
          if (t.length !== 4 || ['text', 'bild', 'link', 'aus', 'seo'].indexOf(t[0]) < 0) throw F(422, 'stelle-fehlt', 'This change does not exist.');
          var fe = { text: 'texte', bild: 'bilder', link: 'links', aus: 'aus', seo: 'seo' }[t[0]], nn = parseInt(t[3], 10), alt_ = regel(live, fe, t[1], t[2], nn);
          wegR(c, fe, t[1], t[2], nn);
          if (alt_) c[fe].push(kopie(alt_));
          quittung.push({ key: key, wo: name(t[1]), was: 'Change undone', vorher: 'changed', nachher: 'as published' });
        }
      } else if (art === 'seo') {
        if (!DATEN.seiten[s]) throw F(404, 'seite-unbekannt', 'This page is not part of the website.');
        var o0 = seite(s).seo, titel = zs(klar(String(op.titel || ''))), be = zs(klar(String(op.beschreibung || '')));
        if (!titel) throw F(422, 'leer', 'Without a title, Google shows the page with its address. Please write a title.');
        if (titel.length > 120 || be.length > 320) throw F(422, 'zu-lang', 'Google cuts off texts this long. Title at most 120 characters, description at most 320.');
        if (be && !o0[2]) throw F(422, 'stelle-fehlt', 'This page has no Google description that could be changed.');
        var vs = regel(c, 'seo', s, 'kopf', 0);
        wegR(c, 'seo', s, 'kopf', 0);
        if (titel !== o0[0] || (be && be !== o0[1])) c.seo.push({ seite: s, h: 'kopf', n: 0, titel: titel, beschreibung: be !== o0[1] ? be : '', alt_titel: o0[0], alt_beschreibung: o0[1] });
        quittung.push({ key: schluessel('seo', s, 'kopf', 0), wo: name(s), was: 'Google texts', vorher: (vs || {}).titel || o0[0], nachher: titel });
      } else if (art === 'angabe') {   // wie api._op_angabe
        var a = angabeDef(op.key), neuW = zs(op.neu);
        if (!neuW && a.leer) neuW = a.wert;   // TIDE: ein nicht belegtes Feld leeren = zurück zum Platzhalter, die Zeile verschwindet wieder von der Website
        if (!neuW) throw F(422, 'leer', 'A detail without a value leaves a gap on the website.');
        neuW = uhrDe(a, neuW);
        if (neuW === a.wert && a.leer) { /* Platzhalter */ }
        else if (a.art === 'telefon' && !/^\+?[\d ]{8,20}$/.test(neuW)) throw F(422, 'angabe-telefon', 'A phone number has only digits and spaces, with at most one ‘+’ at the start.');
        else if (a.art === 'mail' && !/^[^@\s<>"]+@[^@\s<>"]+\.[a-z]{2,}$/i.test(neuW)) throw F(422, 'angabe-mail', 'An email address looks like this: name@example.com');
        if (a.art === 'link' && !/^https:\/\/[^\s"<>]+$/.test(neuW)) throw F(422, 'link', 'An address starts with https://');
        if (neuW.length > 200) throw F(422, 'zu-lang', 'This detail is too long.');
        var or = angabeOrte(c, a), jw = or[0];
        if (neuW === jw) return;
        if (!or[1].length && !or[2].length) throw F(422, 'stelle-fehlt', 'This detail is no longer on any page.');
        var ersatz = esc(neuW);
        or[1].forEach(function (y) {
          var hh = y.html, ws = uniq([jw, a.wert]);
          if (a.uhr) {
            var form = y.form !== undefined ? a.auch[y.form] : null;
            for (var i = 0; i < ws.length; i++) { var k2 = uhrErsetzen(hh, a, ws[i], neuW, form); if (k2 !== hh) { hh = k2; break; } }
          } else ws.forEach(function (w) { hh = geteiltErsetzen(hh.replace(muster(w, true), function () { return ersatz; }), w, neuW); });
          op_(c, live, { art: 'text', seite: y.seite, h: y.h, n: y.n, neu: hh }, []);
        });
        var zg = a.art === 'telefon' ? telLink(neuW, a.vorwahl) : a.art === 'mail' ? 'mailto:' + neuW : a.art === 'link' ? neuW : null;
        if (a.leer && a.link && neuW === a.wert) zg = a.link;   // TIDE: zurück zum Platzhalter, der Link zeigt wieder auf «tel:» bzw. «mailto:» wie gebaut
        if (zg) or[2].forEach(function (y) { if (zg === a.link) wegR(c, 'links', y.seite, y.h, y.n); else op_(c, live, { art: 'link', seite: y.seite, h: y.h, n: y.n, neu: zg }, []); });
        c.angaben = c.angaben || {}; c.angaben[a.key] = neuW;
        if (neuW === a.wert) delete c.angaben[a.key];
        var sz = {}; or[1].concat(or[2]).forEach(function (y) { sz[y.seite] = 1; });
        var ns = Object.keys(sz).length;
        quittung.push({ key: 'angabe|' + a.key, wo: (or[1].length === 1 ? '1 spot' : or[1].length + ' spots') + (ns === 1 ? ' on 1 page' : ' on ' + ns + ' pages'), was: a.label,
          vorher: a.leer && jw === a.wert ? '' : jw, nachher: a.leer && neuW === a.wert ? '' : neuW });
      } else throw F(400, 'anfrage', 'The tool does not know this kind of change.');
    }
    function vergleiche(a, b) {   // wie Python (seite, str(h oder b), n)
      var x = [a.seite || '', String(a.h || a.b), +(a.n || 0)], y = [b.seite || '', String(b.h || b.b), +(b.n || 0)];
      for (var i = 0; i < 3; i++) { if (x[i] < y[i]) return -1; if (x[i] > y[i]) return 1; }
      return 0;
    }
    function aendern(d) {
      d = d || {};
      var ops = d.ops;
      if (!Array.isArray(ops) || !ops.length || ops.length > 400) throw F(400, 'anfrage', 'What should be changed is missing.');
      var s = sp(), l = lesen(s), jetzt = l.kennung_entwurf || l.kennung_live;
      if (d.erwartet !== jetzt) throw konflikt('Someone else changed this in another window.');
      var live = schicht(s.live), c = kopie(arbeits(s)), vorher = kopie(c), quittung = [];
      ops.forEach(function (o) { op_(c, live, o || {}, quittung); });
      ['texte', 'bilder', 'links', 'aus', 'seo'].forEach(function (k) { c[k].sort(vergleiche); });
      if (kennung(c) === kennung(vorher)) return { nichts: true, meldung: 'Nothing changed, nothing saved.', stand: stand(s) };
      if (s.entwurf != null && kennung(c) === kennung(live)) { s.entwurf = null; vermerk(s, 'verworfen', d.wer); }   // wie api.aendern (bureau-F08): alles wie veröffentlicht, kein Entwurf mehr
      else { s.entwurf = c; vermerk(s, 'entwurf', d.wer, { kennung: kennung(c) }); }
      spSchreib(s);
      return { nichts: false, quittung: quittung, vorher_daten: vorher, stand: stand(s) };
    }

    // ------------------------------------------------------------------ Die Schicht über eine Seite legen (wie schicht.anwenden, _schnitte, bild_tag, hinweis_html)
    function setzeRoh(tag, n, roh) {
      var mu = new RegExp('(\\s)' + reEsc(n) + '="[^"]*"');
      if (roh == null) return tag.replace(mu, '');
      if (mu.test(tag)) return tag.replace(mu, function (m, g) { return g + n + '="' + roh + '"'; });
      var e = tag.length - (/\/>$/.test(tag) ? 2 : 1);
      return tag.slice(0, e).replace(/\s+$/, '') + ' ' + n + '="' + roh + '"' + tag.slice(e);
    }
    function attr(tag, n, wert) {
      var mu = new RegExp('(\\s)' + reEsc(n) + '(?:=(?:"[^"]*"|\'[^\']*\'|[^\\s>]+))?(?=[\\s/>])');
      if (wert == null) return tag.replace(mu, '');
      var neu = n + '="' + esc(wert, true) + '"';
      if (mu.test(tag)) return tag.replace(mu, function (m, g) { return g + neu; });
      var e = tag.length - (/\/>$/.test(tag) ? 2 : 1);
      return tag.slice(0, e).replace(/\s+$/, '') + ' ' + neu + tag.slice(e);
    }
    var HG = /background:[^;"]*url\([^)]*\)[^;"]*;?/g, HG1 = /background:[^;"]*url\([^)]*\)[^;"]*;?/, OP = /object-position:[^;"]*;?/g;
    function bildTag(tag, sp_, alt) {
      var quelle = rohAttr(sp_, 'data-src') || rohAttr(sp_, 'src') || '', satz = rohAttr(sp_, 'data-srcset') || rohAttr(sp_, 'srcset'), spaet = rohAttr(tag, 'data-src') != null;
      tag = setzeRoh(tag, spaet ? 'data-src' : 'src', quelle.trim());
      tag = setzeRoh(tag, spaet ? 'data-srcset' : 'srcset', satz ? satz.split(',').map(function (t) { return t.trim(); }).join(', ') : null);
      var w = rohAttr(sp_, 'width'), h = rohAttr(sp_, 'height');
      if (w && h) {
        tag = setzeRoh(setzeRoh(tag, 'width', w), 'height', h);
        if (spaet) tag = setzeRoh(tag, 'src', (rohAttr(tag, 'src') || '').replace(/width='\d+' height='\d+'/g, "width='" + w + "' height='" + h + "'"));
      }
      var stil = rohAttr(tag, 'style');
      if (stil != null) {
        var neu = stil.replace(HG, '').replace(OP, '').trim().replace(/;+$/, '');
        var vorab = HG1.exec(rohAttr(sp_, 'style') || '');
        if (vorab) neu = (neu ? neu + ';' : '') + vorab[0].replace(/;+$/, '');
        tag = setzeRoh(tag, 'style', neu || null);
      }
      if (alt != null) tag = attr(tag, 'alt', alt);
      return tag;
    }
    /* Hinweis für Gäste wie schicht.hinweis_html und _hinweis_zeile: Band fest oben in den Farben des Hauses (Stil aus der Aufnahme, info.hinweis_stil),
       schiebt Seite und feste Leisten nach unten. Der Kalendertag zählt nach der Uhr des Hauses (info.uhr_zeitzone, mit Sommerzeit; sonst uhr_versatz). */
    var HB_JS = 'function o(){var x=b.hidden?0:b.offsetHeight;document.body.style.paddingTop=x?x+"px":"";[].forEach.call(document.querySelectorAll("body > *, body > * > header"),function(f){if(f===b)return;var c=getComputedStyle(f);if(c.position!=="fixed")return;if(!f.hasAttribute("data-ws-hb")){if(c.top!=="0px")return;f.setAttribute("data-ws-hb","")}f.style.top=x+"px"})}document.addEventListener("DOMContentLoaded",o);addEventListener("load",o);addEventListener("resize",o);o();';
    function hinweisZeile(h) {
      if (!h || !h.an || !String(h.text || '').trim()) return '';
      var tag = function (k) { return /^\d{4}-\d{2}-\d{2}$/.test(String(h[k] || '')) ? String(h[k]) : ''; }, von = tag('von'), bis = tag('bis'), link = String(h.link || '').trim(), knopf = '';
      if (link && linkGut(link)) knopf = ' <a href="' + esc(link, true) + '" style="color:inherit;text-decoration:underline;text-underline-offset:3px">' + esc(String(h.linktext || 'Mehr erfahren')) + '</a>';
      return '<p data-ws-hz' + (von ? ' data-von="' + von + '"' : '') + (bis ? ' data-bis="' + bis + '"' : '') + ' style="margin:0 auto;max-width:72ch">' + esc(String(h.text || '').trim()) + knopf + '</p>';
    }
    function hinweisHtml(h, mehr) {
      var zeilen = [hinweisZeile(h)].concat((mehr || []).map(hinweisZeile)).filter(Boolean);
      if (!zeilen.length) return '';
      var i = DATEN.info || {}, zone = i.uhr_zeitzone || '', datum;
      if (zone) datum = 'var teile=new Intl.DateTimeFormat("en-CA",{timeZone:' + JSON.stringify(zone).replace(/</g, '\\u003c') +
        ',year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date()),t={};teile.forEach(function(p){t[p.type]=p.value});var h=t.year+"-"+t.month+"-"+t.day;';
      else datum = 'var d=new Date(Date.now()+' + Math.trunc((+i.uhr_versatz || 0) * 3600000) + '),h=d.getUTCFullYear()+"-"+("0"+(d.getUTCMonth()+1)).slice(-2)+"-"+("0"+d.getUTCDate()).slice(-2);';
      var selbst = '<script>(function(b){' + datum + 'var n=0;' +
        '[].forEach.call(b.querySelectorAll("[data-ws-hz]"),function(p){var v=p.getAttribute("data-von"),e=p.getAttribute("data-bis");p.hidden=!!(v&&h<v||e&&h>e);if(!p.hidden)p.style.marginTop=n++?"6px":"0"});' +
        'b.hidden=!n;' + HB_JS + '})(document.currentScript.previousElementSibling)<\/script>';
      return '<div class="ws-hinweis" role="status" style="' + (i.hinweis_stil || '') + '">' + zeilen.join('') + '</div>' + selbst;
    }
    function leereZeilen(src) {   // TIDE 13.12.2026 (schicht._leere_zeilen): eingetragene Angaben auf kontakt.html sichtbar, Platzhalter ausgeblendet
      if (src.indexOf('data-ws-leer=') < 0) return src;
      return src.replace(/(<div\b[^>]*\sdata-ws-leer="[^"]*"[^>]*>)([\s\S]*?)<\/div>/g, function (m, tag, innen) {
        var platz = /\sdata-ws-platz="([^"]*)"/.exec(tag), dd = /<dd\b[^>]*>([\s\S]*?)<\/dd>/.exec(innen);
        var text = dd ? unesc(dd[1].replace(/<[^>]+>/g, '')).trim() : '';
        var voll = !!(platz && text && text !== unesc(platz[1]).trim());
        tag = tag.replace(/\shidden(?:="[^"]*")?(?=[\s>])/g, '');
        return (voll ? tag : tag.slice(0, -1) + ' hidden>') + innen + '</div>';
      });
    }
    /* wie schicht._kopien: die neue Karte ist der Aufbau der Vorlage-Karte mit eigenen Texten (Reihenfolge der Vorlage) und eigenen Fotos (je <img> eines),
       direkt hinter der Vorlage; mehrere hinter derselben Vorlage in der Reihenfolge der Liste */
    function kopienSchnitte(n, src, c, sd, marken, nurNeu) {
      var p = seite(n), zusammen = {}, reihe = [];
      (c.kopien || []).forEach(function (kp) {
        if (kp.seite !== n) return;
        var blk = p.bloecke.filter(function (b) { return b.h === kp.h && b.n === +(kp.n || 0); })[0];
        if (!blk) return;
        var a = blk.s, e = blk.ee, teile = [], neuT = kp.texte || [];
        p.texte.filter(function (t) { return a <= t.s && t.e <= e; }).sort(function (x, y) { return x.s - y.s; }).forEach(function (t, i) {
          teile.push([t.s - a, t.e - a, esc(i < neuT.length && neuT[i] != null ? String(neuT[i]) : '')]);
        });
        var fotos = (kp.fotos || []).length ? kp.fotos : (kp.foto ? [kp.foto] : []), roh = src.slice(a, e), IMG = /<img\b[^>]*>/g, m, i = 0;
        while ((m = IMG.exec(roh))) {
          var f = i < fotos.length ? fotos[i] : '';
          if (f && hat(sd, f) && sd[f]) teile.push([m.index, m.index + m[0].length, bildTag(m[0], sd[f], (i === 0 ? kp.alt : '') || unesc(rohAttr(sd[f], 'alt') || '') || null)]);
          i++;
        }
        teile.sort(function (x, y) { return y[0] - x[0]; }).forEach(function (t) { roh = roh.slice(0, t[0]) + t[2] + roh.slice(t[1]); });
        if (kp.foto || (kp.fotos || []).length) roh = roh.replace(/--lq:url\([^)]*\);?/g, '');   // die unscharfe Vorschau gehört zum Foto der Vorlage
        roh = roh.replace(/^(<[a-zA-Z][^>]*?)\s+id="[^"]*"/, '$1');   // die Sprungmarke gehört nur der Vorlage
        var neu = marken && (nurNeu == null || nurNeu[schluessel('kopie', n, kp.id, 0)]);
        roh = roh.replace(/^(<[a-zA-Z][\w-]*)/, function (x, g) { return g + ' data-ws-kopie="' + esc(String(kp.id || ''), true) + '"' + (neu ? ' data-ws-neu' : ''); });
        if (!hat(zusammen, e)) { zusammen[e] = ''; reihe.push(e); }
        zusammen[e] += roh;
      });
      return reihe.map(function (e) { return [e, e, zusammen[e]]; });
    }
    function telLinkS(wert, vorwahl) {   // wie schicht.tel_link (Zeilen der weiteren Angaben)
      var z = String(wert || '').replace(new RegExp('[^' + D_ + '+]', 'gu'), '');
      if (!z) return '';
      var vw = String(vorwahl != null ? vorwahl : (DATEN.vorwahl || ''));
      return 'tel:' + (z.charAt(0) === '+' ? z : vw && z.charAt(0) === '0' ? vw + z.slice(1) : z);
    }
    function vorwahlVon(n) { var v = null; (DATEN.angaben_def || []).forEach(function (a) { if (a.vorwahl && a.seiten && a.seiten.length && a.seiten[0] === n) v = a.vorwahl; }); return v; }
    /* wie schicht._zusatz mit _woche_heute: abweichende Wochentage («Ausser …») und weitere Angaben als eigene Zeile in der Liste der Angaben */
    function zusatzZeilen(src, c, n, marke) {
      var tage = wochen(c)[n] || {};
      if (Object.keys(tage).length && src.indexOf('data-heute') >= 0) {
        var wj = esc(JSON.stringify(tage).replace(/[\u0080-\uffff]/g, function (z) { return '\\u' + ('000' + z.charCodeAt(0).toString(16)).slice(-4); }), true);
        src = src.replace(/(<[^>]*\sdata-heute\b)/g, function (x) { return x + ' data-woche="' + wj + '"'; });
      }
      var zeilen = (c.zusatz || []).filter(function (z) { return z && z.seite === n && String(z.wert || '').trim(); }), woche = wocheSatz(tage);
      if (woche) zeilen = [{ art: 'woche', label: 'Ausser', wert: woche }].concat(zeilen);
      if (!zeilen.length) return src;
      var m = /<dl\b[^>]*\bdata-ws-angaben\b[^>]*>/.exec(src) || /<dl\b[^>]*>/.exec(src);
      if (!m) return src;
      var ende = src.indexOf('</dl>', m.index + m[0].length);
      if (ende < 0) return src;
      var vw = vorwahlVon(n);
      return src.slice(0, ende) + zeilen.map(function (z) {
        var w = esc(String(z.wert || '').trim()), tel = z.art === 'telefon' ? telLinkS(z.wert, vw) : '';
        if (tel) w = '<a href="' + esc(tel, true) + '">' + w + '</a>';
        else if (z.art === 'link' && linkGut(String(z.ziel || ''))) w = '<a href="' + esc(String(z.ziel), true) + '" target="_blank" rel="noopener">' + w + '</a>';
        return '<div data-ws-zusatz="' + esc(String(z.art || ''), true) + '"' + (marke ? ' data-ws-neu' : '') + '><dt>' + esc(String(z.label || '').trim()) + '</dt><dd>' + w + '</dd></div>';
      }).join('') + src.slice(ende);
    }
    function regelnVon(c, n) {
      var nach = function (feld, was) { var m = {}; (c[feld] || []).forEach(function (x, i) { if (x.seite === n) m[x[was] + '\u0001' + (+(x.n || 0))] = [i, x]; }); return m; };
      return { text: nach('texte', 'h'), aus: nach('aus', 'h'), bild: nach('bilder', 'b'), link: nach('links', 'h') };
    }
    function anwenden(n, c, marken, benutzt, nurNeu) {
      var p = seite(n), src = p.src;
      if (istLeer(c) && !marken) return src;
      var r = regelnVon(c, n), sd = spender(), schnitte = [], wegs = [], ersetzt = [];
      var nk = function (h, nr) { return h + '\u0001' + nr; };
      var neuMarke = function (key, rg) { return (nurNeu == null ? !!rg : !!nurNeu[key]) ? ' data-ws-neu' : ''; };
      var bn = function (art, i) { if (benutzt) benutzt[art + '|' + i] = 1; };
      p.bloecke.forEach(function (b) {
        var rg = r.aus[nk(b.h, b.n)];
        if (rg && !b.fest && !b.zu) { wegs.push([b.s, b.ee]); bn('aus', rg[0]); }
        else if (marken) schnitte.push([b.se - 1, b.se - 1, ' data-ws-blk="' + b.h + '" data-ws-bln="' + b.n + '"' + (b.zu ? ' data-ws-zu="' + b.zu + '"' : '') + (nurNeu && nurNeu[schluessel('aus', n, b.h, b.n)] ? ' data-ws-neu' : '')]);
      });
      var drin = function (s) { return wegs.some(function (w) { return w[0] <= s && s < w[1]; }); };
      p.texte.forEach(function (st) {
        if (drin(st.s)) return;
        var rg = st.zu ? null : r.text[nk(st.h, st.n)], key = schluessel('text', n, st.h, st.n), neu = null;
        if (rg) { neu = rg[1].neu || ''; bn('text', rg[0]); }
        var at = ' data-ws-e="' + st.h + '" data-ws-n="' + st.n + '"' + (st.zu ? ' data-ws-zu="' + st.zu + '"' : '') + neuMarke(key, rg);
        if (st.art === 'el') {
          if (neu != null) { ersetzt.push([st.s, st.e, schnitte.length]); schnitte.push([st.s, st.e, neu]); }
          if (marken) schnitte.push([st.ein, st.ein, at]);
        } else {
          var text = neu != null ? neu : src.slice(st.s, st.e);
          if (marken) schnitte.push([st.s, st.e, '<span' + at + ' data-ws-lauf>' + text + '</span>']);
          else if (neu != null) schnitte.push([st.s, st.e, text]);
        }
      });
      p.fotos.forEach(function (f) {
        if (drin(f.s)) return;
        var rg = f.zu ? null : r.bild[nk(f.b, f.n)], tag = src.slice(f.s, f.se), key = schluessel('bild', n, f.b, f.n);
        if (rg) {
          var x = rg[1], alt = String(x.alt || '').trim() ? x.alt : null, ziel = x.neu || f.b;
          if (ziel !== f.b && sd[ziel]) tag = bildTag(tag, sd[ziel], alt); else if (alt != null) tag = attr(tag, 'alt', alt);
          bn('bild', rg[0]);
        }
        if (marken) {
          var e = tag.length - (/\/>$/.test(tag) ? 2 : 1);
          tag = tag.slice(0, e).replace(/\s+$/, '') + ' data-ws-b="' + f.b + '" data-ws-bn="' + f.n + '"' + (f.zu ? ' data-ws-zu="' + f.zu + '"' : '') + neuMarke(key, rg) + tag.slice(e);
        }
        if (rg || marken) schnitte.push([f.s, f.se, tag]);
      });
      p.links.forEach(function (x) {
        if (drin(x.s)) return;
        var rg = x.zu ? null : r.link[nk(x.h, x.n)];
        var innen = ersetzt.filter(function (y) { return y[0] <= x.s && x.s < y[1]; })[0];
        if (innen) {   // der Link steht in einem Text, den eine Regel ganz ersetzt: sein neues Ziel kommt in den neuen Text (Abnahme 28.11.2026)
          if (rg) {
            var z0 = String(rg[1].neu || '');
            bn('link', rg[0]);
            if (linkGut(z0)) { var sn = schnitte[innen[2]]; schnitte[innen[2]] = [sn[0], sn[1], sn[2].replace('href="' + esc(x.href, true) + '"', 'href="' + esc(z0, true) + '"')]; }
          }
          return;
        }
        var marke = marken ? neuMarke(schluessel('link', n, x.h, x.n), rg) : '', tag = src.slice(x.s, x.se);
        if (rg) {
          var ziel = String(rg[1].neu || '');
          bn('link', rg[0]);
          if (linkGut(ziel)) tag = attr(tag, 'href', ziel);
        }
        if (marke) tag = tag.slice(0, -1) + marke + '>';
        if (tag !== src.slice(x.s, x.se)) schnitte.push([x.s, x.se, tag]);
      });
      wegs.forEach(function (w) { schnitte.push([w[0], w[1], '']); });
      kopienSchnitte(n, src, c, sd, marken, nurNeu).forEach(function (x) { schnitte.push(x); });
      schnitte.sort(function (a, b) { return b[0] - a[0] || b[1] - a[1]; });
      schnitte.forEach(function (sn) {
        var s = sn[0], e = sn[1];
        if (wegs.some(function (w) { return !(w[0] === s && w[1] === e) && ((w[0] < s && s < w[1]) || (w[0] < e && e < w[1])); })) return;
        src = src.slice(0, s) + sn[2] + src.slice(e);
      });
      src = zusatzZeilen(leereZeilen(src), c, n, !!(marken && nurNeu && Object.keys(nurNeu).length && (nurNeu.zusatz || nurNeu['woche|' + n])));
      var band = hinweisHtml(c.hinweis || {}, c.hinweise || []);   // wie schicht._band: direkt nach <body>
      if (band) {
        if (marken && nurNeu && nurNeu.hinweis) band = band.replace('<div class="ws-hinweis"', '<div class="ws-hinweis" data-ws-neu');
        src = src.replace(/<body\b[^>]*>/, function (m) { return m + band; });
      }
      (c.seo || []).forEach(function (x, i) {
        if (x.seite !== n) return;
        var neu = src, TI = /(<title\b[^>]*>)([\s\S]*?)(<\/title>)/, BE = /(<meta\b[^>]*\bname="description"[^>]*\bcontent=")([^"]*)(")/;
        if (String(x.titel || '').trim()) neu = neu.replace(TI, function (m, a, b, d) { return a + esc(x.titel) + d; });
        if (String(x.beschreibung || '').trim()) neu = neu.replace(BE, function (m, a, b, d) { return a + esc(x.beschreibung, true) + d; });
        if (TI.test(src) && (!String(x.beschreibung || '').trim() || BE.test(src))) bn('seo', i);
        src = neu;
      });
      return src;
    }
    /* Jede Seite, wie sie mit der Schicht online stehen muss, und welche Regel keinen Platz fand (wie api.soll) */
    function soll(c) {
      var aus = {}, benutzt = {}, ohne = [];
      seiten().forEach(function (n) { aus[n] = zeitenImKopf(anwenden(n, c, false, benutzt, null), c); });   // wie api._soll
      [['text', 'texte'], ['bild', 'bilder'], ['link', 'links'], ['aus', 'aus'], ['seo', 'seo']].forEach(function (af) {
        (c[af[1]] || []).forEach(function (r, i) {
          if (!benutzt[af[0] + '|' + i]) ohne.push({ art: af[0], seite: r.seite, was: r.alt || r.b || r.t || '', key: schluessel(af[0], r.seite, r.h || r.b, +(r.n || 0)) });
        });
      });
      return [aus, ohne];
    }

    // ------------------------------------------------------------------ Adressen im statischen Stand: die Website liegt in der Wurzel des Hauses (D.basis)
    function praefix(h) {   // Wege mit «/» am Anfang (z. B. /tide-werkbank/werkzeuge/_werkzeuge/reception/chat/chat.js) bekommen das Präfix des Hauses, wie im statischen Bau
      return h;   // online liegt die Website an der Wurzel der Adresse (weg.js: BASIS leer)
    }
    function normpath(p) {
      var aus = [];
      p.split('/').forEach(function (t, i) { if (t === '..') { if (aus.length > 1) aus.pop(); } else if (t !== '.' && (t !== '' || i === 0)) aus.push(t); });
      return aus.join('/') || '/';
    }
    function festeAdressen(h, basis) {   // wie api._feste_adressen
      var REL = '(?!https?:|//|/|#|data:|blob:|mailto:|tel:|javascript:|about:)';
      var fest = function (u) { return /^(https?:|\/\/|\/|#|data:|blob:)/.test(u) ? u : normpath(basis + u.split('?')[0]) + (u.indexOf('?') >= 0 ? '?' + u.split('?').slice(1).join('?') : ''); };
      h = h.replace(new RegExp('(<(?:img|script|source|video|audio|iframe|embed|track|input)\\b[^>]*?\\s(?:src|poster)=")' + REL + '([^"]+)"', 'g'), function (m, a, u) { return a + fest(u) + '"'; });
      h = h.replace(new RegExp('(<link\\b[^>]*?\\shref=")' + REL + '([^"]+)"', 'g'), function (m, a, u) { return a + fest(u) + '"'; });
      return h.replace(/(<(?:img|source|link)\b[^>]*?\s(?:srcset|imagesrcset)=")([^"]+)"/g, function (m, a, satz) {
        return a + satz.split(',').map(function (t) { var w = t.trim().split(' '); return [fest(w[0])].concat(w.slice(1)).join(' '); }).join(', ') + '"';
      });
    }
    function demoSkript() { return ''; }   // online ohne demo.js (weg.js ersetzt den Demo-Modus)
    function ruhig(t) { return t.replace(/\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/g, '(min-width:0)').replace(/\(\s*prefers-reduced-motion\s*:\s*no-preference\s*\)/g, '(max-width:0)'); }
    function vorschau(zustand, sprache, n) {
      if (['entwurf', 'stand', 'vorher', 'nachher'].indexOf(zustand) < 0) throw F(404, 'weg-unbekannt', 'This preview does not exist.');
      seite(n);
      var s = sp(), live = schicht(s.live), c = arbeits(s), nur = null;
      if (zustand === 'vorher' || zustand === 'nachher') { nur = {}; aenderungen(c, live).forEach(function (a) { nur[a.key] = 1; }); }
      var h = anwenden(n, zustand === 'stand' || zustand === 'vorher' ? live : c, true, null, nur);
      h = h.replace(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g, function (m, href) { var css = DATEN.css[href]; return css == null ? m : '<style data-ws-von="' + href.split('?')[0] + '">' + css + '</style>'; });
      h = ruhig(h);
      if ((DATEN.ohne_skripte || []).length) h = h.replace(/<script\b[^>]*\bsrc="([^"]+)"[^>]*><\/script>/g, function (m, u) { return DATEN.ohne_skripte.some(function (o) { return u.indexOf(o) >= 0; }) ? '' : m; });
      var basis = '/';
      h = festeAdressen(praefix(h), basis);
      var kopf = '<base href="' + basis + '">' + demoSkript() + DATEN.ruhig_js + (DATEN.zusatz_css ? '<style>' + DATEN.zusatz_css + '</style>' : '');
      h = h.replace(/<head\b[^>]*>/, function (m) { return m + kopf; });
      var skript = DATEN.vorschau_js.replace('<script>', '<script data-modus="' + (nur ? 'vgl' : 'an') + '">');
      return { html: h.indexOf('</body>') >= 0 ? h.replace('</body>', skript + '</body>') : h + skript, seite: n, sprache: 'de', zustand: zustand, marken: nur ? Object.keys(nur).length : null };
    }

    // ------------------------------------------------------------------ Veröffentlichen, Verlauf, Zurückholen, Entwurf (wie api.veroeffentlichen, speicher.*)
    function veroeffentlichen(d) {
      d = d || {};
      var s = sp(), l = lesen(s);
      if (!l.offen) throw F(409, 'nichts-offen', 'Nothing changed, nothing published.');
      if (d.erwartet && d.erwartet !== l.kennung_entwurf) throw konflikt('Someone else changed the draft in another window.');
      var c = schicht(s.entwurf), so = soll(c), ohne = so[1];
      if (ohne.length) throw F(422, 'stelle-fehlt', (ohne.length === 1 ? '1 change can no longer find its spot' : ohne.length + ' changes can no longer find their spot') + ' on the website. Nothing was published.', { ohne: ohne });
      var nAend = aenderungen(c, schicht(s.live)).length, z = D.jetzt(), notiz = String(d.notiz || '').slice(0, 300);
      if (s.live != null) {
        var name_ = z.replace(/[-:]/g, '').replace('T', '-') + '-' + l.kennung_live;
        s.verlauf = s.verlauf.filter(function (v) { return v.fassung !== name_; });
        s.verlauf.unshift({ fassung: name_, abgeloest: z, wer: d.wer || '', notiz: notiz, daten: s.live });
        s.verlauf.sort(function (a, b) { return a.fassung < b.fassung ? 1 : a.fassung > b.fassung ? -1 : 0; });
      }
      var basis = s.live != null ? soll(schicht(s.live))[0] : null;   // Grundlage für den Abgleich mit Seiten anderer Werkzeuge (ablegen)
      s.live = s.entwurf; s.entwurf = null;
      vermerk(s, 'veroeffentlicht', d.wer, { kennung: l.kennung_entwurf, notiz: notiz });
      spSchreib(s);
      return { _seiten: so[0], _basis: basis, aenderungen: nAend, fehlt: {}, online: '/', stand: stand(s) };   // die Seiten schreibt der Weg im selben Zug wie den Speicher
    }
    function verlauf() {
      var s = sp(), live = schicht(s.live);
      var aus = s.verlauf.map(function (v) { return { fassung: v.fassung, abgeloest: v.abgeloest, wer: v.wer, notiz: v.notiz, unterschiede: aenderungen(schicht(v.daten), live).length, ursprung: false }; });
      if (aus.length && istLeer(schicht(s.verlauf[s.verlauf.length - 1].daten))) aus[aus.length - 1].ursprung = true;
      return { verlauf: aus, protokoll: s.protokoll.slice(0, 30) };
    }
    function pruefung() {
      var s = sp(), l = lesen(s), d = kopie(DATEN.pruefung), live = schicht(s.live), c = arbeits(s);
      d.punkte.forEach(function (p) {
        if (p.id === 'speicher') p.text = 'The published version can be read' + (l.offen ? ', a draft is open.' : ', no draft is open.');
        if (p.id === 'online') { p.gut = true; p.lex = ''; p.text = seiten().length + ' files compared.'; }
        if (p.id.indexOf('platz-') === 0) {
          var ohne = soll(p.id === 'platz-entwurf' ? c : live)[1];
          p.gut = !ohne.length; p.lex = ohne.length ? 'stelle-fehlt' : '';
          p.text = !ohne.length ? 'Every change has its spot.' : ohne.length + ' without a spot: ' + ohne.slice(0, 4).map(function (o) { return o.seite + ' “' + String(o.was).slice(0, 40) + '”'; }).join('; ');
        }
        if (p.id === 'protokoll') { var pr = s.protokoll; p.text = (pr.length === 1 ? '1 entry' : pr.length + ' entries') + ', last: ' + (PROTOKOLL_WAS[pr[0].was] || pr[0].was) + ' ' + String(pr[0].zeit).replace('T', ' '); }
      });
      d.verlauf = s.verlauf.length;
      return d;
    }


    // ------------------------------------------------------------------ Wege (wie api.bearbeite, unterbau/serve.py, bureau/serve.py)
    function info() {
      var i = kopie(DATEN.info), wurzel = '/';
      i.online = wurzel;   // statisch liegt die Website (Grundlage und veröffentlichter Stand) in der Wurzel des Hauses
      ['zeichen', 'tapete'].forEach(function (k) { if (i.kleid && i.kleid[k] && !/^(\/|https?:)/.test(i.kleid[k])) i.kleid[k] = wurzel + i.kleid[k]; });
      return i;
    }
    function hausPruefen(h) { if (h !== DATEN.kurz) throw F(404, 'haus-unbekannt', 'There is no description for this house (“' + h + '”).'); }
    function reparieren(d) {
      var s = sp();
      if (d.was === 'ausgeben') { var aus_ = soll(schicht(s.live))[0]; return { _seiten: aus_, _basis: aus_, _meldung: true }; }   // Meldung setzt der Weg nach dem Schreiben
      if (d.was === 'ohne-platz') {
        var c = arbeits(s), ohne = soll(c)[1];
        if (!ohne.length) return { meldung: 'Every change has its spot. Nothing removed.' };
        ohne.forEach(function (o) { var t = o.key.split('|'); wegR(c, { text: 'texte', bild: 'bilder', link: 'links', aus: 'aus', seo: 'seo' }[o.art], t[1], t[2], parseInt(t[3], 10)); });
        s.entwurf = c; vermerk(s, 'entwurf', d.wer, { kennung: kennung(c) }); spSchreib(s);
        return { meldung: (ohne.length === 1 ? '1 change' : ohne.length + ' changes') + ' without a spot removed from the draft. The published version stays as it is.' };
      }
      throw F(400, 'anfrage', 'This repair does not exist.');
    }
    /* Stand-Weg für das Control panel (bureau/serve.py _ueberblick): ohne die Daten der Seiten (kleine Datei der Aufnahme) */
    function ueberblick() {
      var s = sp(), l = lesen(s), z = zuletztVon(s), k = DATEN.ueberblick;
      return { aenderungen: l.offen ? zahlAenderungen(arbeits(s), schicht(s.live)) : 0, zuletzt: z ? { zeit: z.zeit } : null, bereiche: k.bereiche, seiten: k.seiten };
    }

    // ------------------------------------------------------------------ Wege (wie api.bearbeite; Antwortform wie die Browser-Regel)
    function lesenGet(t) {
      var was = t[0], h = t[1], mehr = t.slice(2);
      if (t.length < 2) throw F(404, 'weg-unbekannt', 'Unknown route.');
      hausPruefen(h);
      if (was === 'haus') return info();
      if (was === 'stand') return stand();
      if (was === 'pruefung') return pruefung();
      if (was === 'ueberblick') return ueberblick();
      var s = sp(), live = schicht(s.live), c = arbeits(s);
      if (was === 'seite' && mehr.length === 1) return verzeichnis(mehr[0], c);
      if (was === 'stelle' && mehr.length === 3) { seite(mehr[0]); return stelle(mehr[0], mehr[1], parseInt(mehr[2], 10), c, live); }
      if (was === 'foto' && mehr.length === 3) { seite(mehr[0]); return foto(mehr[0], mehr[1], parseInt(mehr[2], 10), c); }
      if (was === 'fotos') return fotos();
      if (was === 'google') return google(c);
      if (was === 'angaben') return angaben(c);
      if (was === 'block' && mehr.length === 3) { seite(mehr[0]); return block(mehr[0], mehr[1], parseInt(mehr[2], 10), c); }
      if (was === 'werte' && mehr.length === 1) { var tw = mehr[0]; try { tw = decodeURIComponent(tw); } catch (e) { /* wie urllib.parse.unquote: bleibt, wie es ist */ } return werte(c, tw.split('|').filter(Boolean)); }
      if (was === 'vorschau' && mehr.length === 3) return vorschau(mehr[0], mehr[1], mehr[2]);
      if (was === 'zahlen') return zahlen(c);
      if (was === 'bereich' && mehr.length === 1) return bereich(mehr[0], c);
      if (was === 'sprachen') return sprachenListe(c, live);
      if (was === 'verlauf') return verlauf();
      if (was === 'fassung' && mehr.length === 1) { var f = fassungLesen(s, mehr[0]); return { fassung: f.fassung, abgeloest: f.abgeloest, wer: f.wer, notiz: f.notiz, aenderungen: aenderungen(schicht(f.daten), live) }; }
      throw F(404, 'weg-unbekannt', 'Unknown route.');
    }
    /* wie api.foto_weg (Unterbau 14.12.2026): ein eigenes, hochgeladenes Foto wieder aus der Auswahl nehmen. Nur, wenn es weder im Entwurf noch auf
       der veröffentlichten Website noch in einer früheren Fassung steht (bureau-F25). Fotos der Website selbst bleiben immer. */
    function zeigtFoto(x, b) {
      if (typeof x === 'string') return x === b;
      if (Array.isArray(x)) return x.some(function (v) { return zeigtFoto(v, b); });
      if (x && typeof x === 'object') return Object.keys(x).some(function (k) { return zeigtFoto(x[k], b); });
      return false;
    }
    function fotoPruefen(d) {
      d = d || {};
      var b = d.b ? String(d.b) : '';
      if (!new RegExp('^u-[\\p{L}\\p{N}_-]{1,40}$', 'u').test(b) || !Object.prototype.hasOwnProperty.call(eigene(), b)) throw F(404, 'foto', 'Only your own uploaded photos can be removed.');
      var s = sp();
      if (zeigtFoto(schicht(s.live), b) || zeigtFoto(arbeits(s), b)) throw F(422, 'foto-benutzt', 'This photo is on the website. Put another photo in its place first, then remove it.');
      if ((s.verlauf || []).some(function (v) { return zeigtFoto(v && v.daten, b); })) throw F(422, 'foto-benutzt', 'An earlier version of the website shows this photo (Earlier versions). It stays, so that version can still be restored.');
      return b;
    }
    function fotoWeg(d) {
      var b = fotoPruefen(d);
      return { ok: true, meldung: 'The photo is removed from your photos.', _foto_weg: { b: b, vorsilbe: '/' + DATEN.foto_ziel + '/' + b + '-' } };
    }
    function schreibPost(t, d) {
      var was = t[0];
      if (t.length < 2) throw F(404, 'weg-unbekannt', 'Unknown route.');
      hausPruefen(t[1]);
      if (was === 'aendern') return aendern(d);
      if (was === 'veroeffentlichen') return veroeffentlichen(d);
      if (was === 'foto-weg') return fotoWeg(d);
      if (was === 'hochladen') throw F(501, 'foto-browser', 'PHOTO · Fotos werden vor dem Speichern im Browser verkleinert. Bitte fügen Sie das Foto in «Ihre Website» noch einmal ein.');
      if (was === 'reparieren') return reparieren(d || {});
      throw F(404, 'weg-unbekannt', 'Unknown route.');
    }
    // Speicher-Wege des Stamms für das Werkzeug «website» (Rückgängig, Verwerfen, Zurückholen), wie die Browser-Regel
    function entwurfPut(h, k) {
      hausPruefen(h);
      if (!('daten' in k)) throw F(400, 'anfrage-unvollstaendig', 'data is missing');
      var s = sp(), l = lesen(s), jetzt_ = l.kennung_entwurf || l.kennung_live;
      if (jetzt_ != null && k.erwartet !== jetzt_) throw konflikt('Someone else changed this in another window.');
      s.entwurf = k.daten; vermerk(s, 'entwurf', k.wer, { kennung: kennung(k.daten) }); spSchreib(s);
      return lesen(s);
    }
    function entwurfDelete(h, k) {
      hausPruefen(h);
      var s = sp();
      s.entwurf = null; vermerk(s, 'verworfen', k.wer); spSchreib(s);
      return lesen(s);
    }
    function zurueckholenPost(h, k) {
      hausPruefen(h);
      var s = sp(), f = fassungLesen(s, k.fassung || '');
      s.entwurf = kopie(f.daten); vermerk(s, 'zurueckgeholt', k.wer, { fassung: k.fassung }); spSchreib(s);
      return lesen(s);
    }
    function seiteVon(n) { return seite(n).src; }
    function fotoFrei(t, d) { if (t.length < 2) throw F(404, 'weg-unbekannt', 'Unknown route.'); hausPruefen(t[1]); fotoPruefen(d); }
    return { lesenGet: lesenGet, schreibPost: schreibPost, fotoFrei: fotoFrei, entwurfPut: entwurfPut, entwurfDelete: entwurfDelete, zurueckholenPost: zurueckholenPost, ueberblick: ueberblick,
      seiteVon: seiteVon, name: name, start: DATEN.start, geaendert: function () { return GEAENDERT; }, zustand: function () { return ZUSTAND; } };
}

// ==================================================================== Einstieg
const json = x => { try { return JSON.parse(x); } catch (e) { return null; } };

/* Speicher lesen: { s: <bureau:speicher> | null, etag } und eigene Fotos */
async function speicherLesen(H) {
  const e = await H.eintrag(SK);
  return { s: e ? json(e.wert) : null, etag: e ? e.etag : 0 };
}
async function fotosLesen(H) {
  const e = await H.eintrag(FK);
  return e ? json(e.wert) : null;
}

/* Drei-Wege-Abgleich einer Seite (Fund 10.12.2026): vorher = Seite, wie Edit website sie zuletzt veröffentlicht hat, neu = Seite mit den Änderungen des Hauses,
   speicher = Seite, wie ein anderes Werkzeug sie danach abgelegt hat. Zerlegt in Marken (Tags und Text dazwischen), Unterschiede mit Myers; jede Änderung
   vorher→neu wird an derselben Stelle in speicher eingesetzt, wenn das andere Werkzeug diese Stelle und ihre Nachbarn nicht angefasst hat. Sonst null. */
const marken = t => t.split(/(<[^>]*>)/).filter(x => x !== '');
function zuordnung(a, b) {   // a[i] → Index in b oder -1 (gemeinsame Teilfolge)
  const m = new Int32Array(a.length).fill(-1);
  let p = 0, sa = a.length, sb = b.length;
  while (p < sa && p < sb && a[p] === b[p]) { m[p] = p; p++; }
  while (sa > p && sb > p && a[sa - 1] === b[sb - 1]) { sa--; sb--; m[sa] = sb; }
  const A = a.slice(p, sa), B = b.slice(p, sb), N = A.length, M = B.length, max = N + M, off = max + 1;
  if (!N || !M) return m;
  const v = new Int32Array(2 * max + 3), spur = [];
  let ende = -1;
  for (let d = 0; d <= max && ende < 0; d++) {
    spur.push(v.slice());
    for (let k = -d; k <= d; k += 2) {
      let x = (k === -d || (k !== d && v[off + k - 1] < v[off + k + 1])) ? v[off + k + 1] : v[off + k - 1] + 1, y = x - k;
      while (x < N && y < M && A[x] === B[y]) { x++; y++; }
      v[off + k] = x;
      if (x >= N && y >= M) { ende = d; break; }
    }
    if (d > 4000) return null;   // zu verschieden: kein Abgleich
  }
  let x = N, y = M;
  for (let d = ende; d > 0; d--) {
    const vv = spur[d], k = x - y;
    const vk = (k === -d || (k !== d && vv[off + k - 1] < vv[off + k + 1])) ? k + 1 : k - 1;
    const px = vv[off + vk], py = px - vk;
    while (x > px && y > py) { x--; y--; m[p + x] = p + y; }
    x = px; y = py;
  }
  while (x > 0 && y > 0) { x--; y--; m[p + x] = p + y; }
  return m;
}
function abgleich3(vorher, neu, speicher) {
  if (neu === vorher) return speicher;
  if (speicher === vorher) return neu;
  const P = marken(vorher), E = marken(neu), M = marken(speicher);
  const pe = zuordnung(P, E), pm = zuordnung(P, M);
  if (!pe || !pm) return null;
  const stuecke = [];   // Änderungen vorher→neu: P[s, e) wird zu r
  let i = 0, j = 0;
  while (i < P.length || j < E.length) {
    if (i < P.length && pe[i] === j) { i++; j++; continue; }
    const s = i, sj = j;
    while (i < P.length && pe[i] === -1) i++;
    const nj = i < P.length ? pe[i] : E.length;
    stuecke.push({ s, e: i, r: E.slice(sj, nj) }); j = nj;
  }
  const ersatz = [];
  for (const h of stuecke) {
    if (h.s > 0 && pm[h.s - 1] < 0) return null;            // linker Nachbar vom anderen Werkzeug geändert
    if (h.e < P.length && pm[h.e] < 0) return null;         // rechter Nachbar ebenso
    const a = h.s > 0 ? pm[h.s - 1] + 1 : 0, b = h.e < P.length ? pm[h.e] : M.length;
    if (b - a !== h.e - h.s) {
      if (M.slice(a, b).join('') === h.r.join('')) continue;   // steht schon so im Speicher
      return null;                                           // dazwischen hat das andere Werkzeug etwas eingefügt
    }
    for (let k = h.s; k < h.e; k++) if (pm[k] !== a + (k - h.s)) return null;
    ersatz.push({ a, b, r: h.r });
  }
  ersatz.sort((x, y) => y.a - x.a);
  for (const z of ersatz) M.splice(z.a, z.b - z.a, ...z.r);
  return M.join('');
}

/* Ergebnis eines Schreibwegs ablegen: Speicher (mit Etag) und, wenn es Seiten gibt, die Website-Dateien im selben Zug */
async function ablegen(hilfe, w, etag, ergebnis, wegName, notiz) {
  const { H, S } = hilfe;
  const plan = { wer: hilfe.wer || '', werkzeug: 'bureau', weg: wegName, notiz: String(notiz || '').slice(0, 300), eintraege: [], dateien: [], weg_dateien: [] };
  const roh = [], seitenPfad = {};
  if (w.geaendert()) plan.eintraege.push({ name: SK, wert: JSON.stringify(w.zustand()), erwartet: etag });
  const seiten = ergebnis && ergebnis._seiten;
  if (seiten) {
    /* Fund 10.12.2026 (Unterbau, zweite Fassung nach dem Oberchat): andere Werkzeuge veröffentlichen Seiten in denselben Speicher (Menus & price lists: die Seiten
       mit den Karten, bei TIDE restaurants.html). Beide Werkzeuge dürfen dieselbe Seite ändern, keines verliert etwas. Edit website merkt sich unter BESITZ die
       Prüfsumme jeder Seite, die es selbst abgelegt hat. Liegt unter einem Weg eine Datei mit anderer Prüfsumme, hat zuletzt ein anderes Werkzeug veröffentlicht:
       dann setzt «Publish» nur die Änderungen des Hauses seit dem letzten Veröffentlichen von Edit website (Grundlage _basis → neue Seite) auf die Fassung im Speicher
       (abgleich3). Hat das andere Werkzeug an genau derselben Stelle geändert, wird nichts veröffentlicht und das Haus bekommt einen klaren Hinweis. */
    const be = await H.eintrag(BESITZ), besitz = be ? (json(be.wert) || {}) : {}, besitzVorher = JSON.stringify(besitz);
    const basis = (ergebnis && ergebnis._basis) || {};
    const fremd = kopf => !!kopf && besitz[kopf.pfad] !== kopf.hash;
    const enc = new TextEncoder(), dec = new TextDecoder(), streit = [];
    const ablegenSeite = async (pfad, text, kopf) => {
      const bytes = enc.encode(text);
      roh.push(bytes.buffer); besitz[pfad] = await pruefsumme(bytes);
      plan.dateien.push({ pfad, art: 'text/html; charset=utf-8', teil: roh.length - 1, erwartet: kopf ? kopf.etag : 0, website: hilfe.istWebsite(pfad) });
    };
    for (const n of Object.keys(seiten)) {
      const pfad = '/' + n, kopf = await H.dateiKopf(pfad);
      if (kopf) kopf.pfad = pfad;
      seitenPfad[pfad] = n;
      if (fremd(kopf)) {
        const vorher = basis[n] != null ? basis[n] : w.seiteVon(n);
        if (seiten[n] === vorher) continue;   // Edit website hat hier seit dem letzten Mal nichts geändert: die Seite des anderen Werkzeugs bleibt, wie sie ist
        const d = await H.datei(pfad), imSpeicher = d ? dec.decode(d.daten) : '';
        const neu = abgleich3(vorher, seiten[n], imSpeicher);
        if (neu == null) { streit.push(n); continue; }
        if (neu !== imSpeicher) await ablegenSeite(pfad, neu, kopf);
        else besitz[pfad] = kopf.hash;
      }
      else if (seiten[n] === w.seiteVon(n)) { if (kopf) plan.weg_dateien.push({ pfad, erwartet: kopf.etag }); delete besitz[pfad]; }   // gleicht der gebauten Seite: die gebaute Datei gilt
      else await ablegenSeite(pfad, seiten[n], kopf);
      if (n === w.start) {   // eine alte Startseite unter «/» (frühere Ablage der Browser-Regel) darf die neue nicht verdecken; nur eine eigene
        const wurzel = await H.dateiKopf('/');
        if (wurzel && besitz['/'] === wurzel.hash) { plan.weg_dateien.push({ pfad: '/', erwartet: wurzel.etag }); delete besitz['/']; }
      }
    }
    if (streit.length) {
      const namen = streit.map(n => '“' + (w.name ? w.name(n) : n) + '” (' + n + ')').join(', ');
      throw S.fehler(409, 'PAGE · «Karten & Preise» hat dieselbe Stelle auf ' + namen + ' geändert. Es wurde nichts veröffentlicht, Ihr Entwurf bleibt erhalten. Ändern Sie diese Stelle in «Karten & Preise» oder nehmen Sie Ihre Änderung hier zurück und veröffentlichen Sie dann noch einmal.', 'seite-fremd', { seiten: streit });
    }
    if (JSON.stringify(besitz) !== besitzVorher) plan.eintraege.push({ name: BESITZ, wert: JSON.stringify(besitz), erwartet: be ? be.etag : null });
  }
  /* foto-weg (wie api.foto_weg): der Eintrag des Fotos unter «bureau:fotos» und seine Dateien (<ordner>/<b>-*.webp) gehen im selben Zug weg */
  const fw = ergebnis && ergebnis._foto_weg;
  if (fw) {
    delete ergebnis._foto_weg;
    const fe = await H.eintrag(FK), alle = fe ? (json(fe.wert) || {}) : {};
    delete alle[fw.b];
    plan.eintraege.push({ name: FK, wert: JSON.stringify(alle), erwartet: fe ? fe.etag : null });
    const liste = await H.dateiListe();
    for (const pfad of Object.keys(liste)) {
      if (!pfad.startsWith(fw.vorsilbe) || !pfad.endsWith('.webp')) continue;
      const kopf = await H.dateiKopf(pfad);
      if (kopf) plan.weg_dateien.push({ pfad, erwartet: kopf.etag });
    }
  }
  if (!plan.eintraege.length && !plan.dateien.length && !plan.weg_dateien.length) return { ok: true, geschrieben: [] };
  const a = await H.schreiben(plan, roh);
  if (!a.ok && a.voll) throw S.fehler(507, 'SPEICHER · Der Speicher des Hauses ist voll. Löschen Sie alte Fotos oder Entwürfe und speichern Sie dann noch einmal. Es wurde nichts überschrieben.', 'speicher-voll');
  if (!a.ok) throw S.fehler(409, 'KONFLIKT · In einem anderen Fenster wurde inzwischen gespeichert. Es wurde nichts überschrieben.', 'konflikt', { konflikt: a.konflikt });
  const geschrieben = [...new Set((a.geaendert_website || []).map(p => seitenPfad[p]).filter(Boolean))];
  const aus = { ok: true, geschrieben };
  if (a.webstand) { try { const id = await hilfe.veroeffentlichen(a.webstand); if (id) aus.ziel = id; } catch (e) { aus.ziel_fehler = String(e.message || e).slice(0, 200); } }
  return aus;
}

const werVon = (hilfe, d) => (d && typeof d.wer === 'string' && hilfe.S.sauber(d.wer, 60)) || hilfe.wer || '';

/* Angemeldet: /tide-werkbank/werkzeuge/_werkzeuge/bureau/api/<rest> */
export async function weg(request, env, ctx, hilfe) {
  const { rest, S, H, url } = hilfe, m = request.method;
  const zone = env.ZEITZONE || 'Europe/Berlin', jetzt = () => jetztIn(zone);
  const lesend = m === 'GET' || m === 'HEAD';

  // Control panel: Zahl der offenen Änderungen, ohne die grosse Aufnahme (bureau-kurz.json)
  if (rest === 'ueberblick' && lesend) {
    if (!KURZ) KURZ = await aufnahme(env, url, S, 'bureau-kurz.json');
    const sp = await speicherLesen(H);
    return S.json(werk({ zeit: KURZ.zeit, ueberblick: KURZ.ueberblick }, null, S, jetzt, sp.s).ueberblick());
  }
  // Fehlermeldungen der Seiten (POST beantwortet der Unterbau vor den Modulen und legt sie unter «fehler:bureau» ab)
  if (rest === 'fehler' && lesend) {
    const e = await H.eintrag('fehler:bureau'), liste = e ? json(e.wert) : [];
    return S.json({ fehler: Array.isArray(liste) ? liste.slice(-50) : [] });
  }

  let t = rest.match(/^x\/website\/(.+)$/), sw = rest.match(/^(entwurf|zurueckholen)\/([^/]+)\/website$/);
  if (!t && !sw) return null;
  if (t && t[1].startsWith('hochladen/') && request.headers.get('X-Weg-Modul') === '1') return null;   // die Regel in weg.js setzt das Foto im Browser

  /* Rechenzeit in Teilen (Unterbau 10.12.2026, kostenloser Plan 10 ms): Aufnahme lesen (~800 KB JSON) und Veröffentlichen zusammen gingen in einem
     frischen Isolat über 10 ms. Ein schreibender Weg ohne geladene Aufnahme lädt sie nur und antwortet 503 mit X-Unterbau-Nochmal, ohne etwas zu
     schreiben; weg.js (kern.js) schickt dieselbe Anfrage dann noch einmal. Gemessen: Laden ~6 ms, Veröffentlichen danach ~6 ms. */
  if (!lesend && !DATEN) {
    try { await daten(env, url, S); } catch (e) { if (e instanceof Response) return e; throw e; }
    return S.fehler(503, 'The page data of Edit website is loading. Please try again.', 'nochmal', {}, { 'X-Unterbau-Nochmal': '1', 'Retry-After': '0' });
  }
  try {
    const [D, sp, eig] = await Promise.all([daten(env, url, S), speicherLesen(H), fotosLesen(H)]);
    const w = werk(D, eig, S, jetzt, sp.s);
    if (t && lesend) {
      const teile = t[1].split('/');
      return S.json(w.lesenGet(teile));
    }
    /* foto-weg aus dem Werkzeug (X-Weg-Modul: 1): hier nur prüfen, mit dem aktuellen Stand (404 foto, 422 foto-benutzt). Ist das Foto frei, nimmt die Regel
       in weg.js Eintrag und Dateien weg, wie sie beim Hochladen «bureau:fotos» schreibt; sonst hielte sie im offenen Fenster einen alten Stand dieses Eintrags
       und das nächste Hochladen liefe in einen Konflikt. Ohne weg.js (direkter Aufruf) erledigt dieses Modul alles (fotoWeg). */
    if (t && m === 'POST' && t[1].startsWith('foto-weg/') && request.headers.get('X-Weg-Modul') === '1') {
      w.fotoFrei(t[1].split('/'), await S.jsonLesen(request));
      return null;
    }
    const d = lesend ? {} : await S.jsonLesen(request);
    d.wer = werVon(hilfe, d);
    let ergebnis, wegName;
    if (t && m === 'POST') { const teile = t[1].split('/'); wegName = 'website ' + teile[0]; ergebnis = w.schreibPost(teile, d); }
    else if (sw && sw[1] === 'entwurf' && m === 'PUT') { wegName = 'website entwurf'; ergebnis = w.entwurfPut(sw[2], d); }
    else if (sw && sw[1] === 'entwurf' && m === 'DELETE') { wegName = 'website verwerfen'; ergebnis = w.entwurfDelete(sw[2], d); }
    else if (sw && sw[1] === 'zurueckholen' && m === 'POST') { wegName = 'website zurueckholen'; ergebnis = w.zurueckholenPost(sw[2], d); }
    else return S.fehler(405, 'WEG · Not allowed.', 'weg-unbekannt');
    const a = await ablegen(hilfe, w, sp.etag, ergebnis, wegName, d.notiz);
    if (ergebnis && ergebnis._seiten) {
      delete ergebnis._seiten; delete ergebnis._basis;
      ergebnis.geschrieben = a.geschrieben;
      if (ergebnis._meldung) { delete ergebnis._meldung; ergebnis.meldung = a.geschrieben.length ? (a.geschrieben.length === 1 ? '1 page' : a.geschrieben.length + ' pages') + ' written again.' : 'All pages were already correct.'; }
      if (a.ziel) ergebnis.ziel = a.ziel;
      if (a.ziel_fehler) ergebnis.ziel_fehler = a.ziel_fehler;
    }
    return S.json(ergebnis);
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
}

/* Ohne Anmeldung: nichts. Die Gäste sehen nur die veröffentlichten Dateien der Website. */
export async function oeffentlich(request, env, ctx, hilfe) {
  return null;
}
