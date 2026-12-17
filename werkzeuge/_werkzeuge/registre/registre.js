/* Besucherbuch (Visitors, Le Registre) · TIDE Boutique Hotel Hamburg (TIDE 13.12.2026; Vorlage The Cat & Gun 22.11.2026, Werkzeuge 2.0). Kopie von registre.js der Besucherliste des
   Culinarium Hannover (abgenommen), nur Kleid, Inhalt, Sprache (Englisch) und Umfang getauscht. Das Haus sieht, wer seine Website besucht:
   woher (Land, Ort), wann (Tag, Uhrzeit, Wochentag), was (Seiten, Zeit je Seite), wie es sich entwickelt (Verlauf) und ob ein Besuch
   weiterführt (Zimmer oder Tisch auf der Seite «Anfrage» angefragt). Nie ein Name, keine Adresse der Verbindung, kein Cookie.
   Quelle: /tide-werkbank/werkzeuge/api/registre. Lokal server.py (registre.py, Zählung in _daten/), online der Worker aus unterbau/ mit der eigenen Zählung der Website
   (unterbau/worker/src/zaehlung.js, WEGE.md Teil 4, seit 06.12.2026). Nie erfundene Zahlen in der echten Ansicht: solange nichts gezählt ist, steht die
   echte, leere Ansicht da (Prüfung 07.12.2026, registre-F01, F02). Testschalter (?beispiel=1, Knopf «Show test data»): Testdaten, überall als Testdaten
   beschriftet; Visitors öffnet nie von selbst damit. Testdaten liest das Werkzeug aus beispiel/<tage>.json und schiebt die Tage auf heute. */
'use strict';
/* Rest-Prüfung 09.12.2026, registre-F33: fehlt das Kleid des Hauses (oberflaeche/kleid/catgun.js, window.WO), brach das Skript beim ersten Namen ab und es blieben
   die grauen Platzhalter ohne Meldung. Dann steht die Tür «does not start» mit «Reload», und der Fehler geht an den Fehlermelder (ts-sicher.js). */
if (!window.WO || !window.WO_HAUS) {
  const t = document.getElementById('tuer'), a = document.getElementById('ansicht');
  if (t) { t.hidden = false; document.getElementById('tuer-t').textContent = 'A part of the page did not load. Please reload it.';
    const p = document.createElement('p'), b = document.createElement('button'); p.className = 'tuer-zu__kn'; b.type = 'button'; b.className = 'wk gold'; b.textContent = 'Reload';
    b.onclick = () => location.reload(); p.appendChild(b); t.appendChild(p); }
  if (a) a.innerHTML = '';
  throw new Error('Visitors: Kleid des Hauses fehlt (window.WO)');
}
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* Prüfung 22.11.2026, Abweichung 1: Angaben aus der Quelle (Ort, Herkunft, Region, unbekannte Seitennamen) können lange Stücke ohne Leerzeichen haben
   (Verweis-Adressen, Spam). Solche Texte bekommen die Klasse «lang» (catgun.css): sie brechen dann überall um, statt aus dem Blatt zu laufen.
   Kurze Namen bleiben wie bisher ganz (nie mitten im Wort getrennt). */
const LANG_MAX = 200;   /* mehr zeigt keine Liste (eine Herkunft von 5'000 Zeichen stünde sonst über Bildschirme); ganz steht der Text im Tipp und in der Tabelle */
const tx = t => { const s = String(t == null ? '' : t); if (s.length <= LANG_MAX && !/\S{25,}/.test(s)) return esc(s);
  return `<span class="lang"${s.length > LANG_MAX ? ` title="${esc(s.slice(0, 2000))}"` : ''}>${esc(s.length > LANG_MAX ? s.slice(0, LANG_MAX) + '…' : s)}</span>`; };
const PF = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12 12 4M5.5 4H12v6.5"/></svg>';
const ZVB = '4 11 24 12';   /* Ausschnitt des TIDE-Zeichens aus dem Kleid */
const ZT = `<svg class="zt" viewBox="${ZVB}" aria-hidden="true"><use href="#zeichen"/></svg>`;
const SYM = {
  buch: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 3.2c2-.8 3.8-.6 5.5.6 1.7-1.2 3.5-1.4 5.5-.6v9.6c-2-.8-3.8-.6-5.5.6-1.7-1.2-3.5-1.4-5.5-.6z"/><path d="M8 3.8v9.6"/></svg>',
  haus: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 7.2 8 2.8l5.5 4.4V13a.5.5 0 0 1-.5.5H3a.5.5 0 0 1-.5-.5z"/><path d="M6.5 13.5v-4h3v4"/></svg>',
  neu: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13 8a5 5 0 1 1-1.5-3.6M13 2.8v2.8h-2.8"/></svg>',
  auge: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1.8 8S4 3.8 8 3.8 14.2 8 14.2 8 12 12.2 8 12.2 1.8 8 1.8 8z"/><circle cx="8" cy="8" r="1.9"/></svg>',
  augezu: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1.8 8S4 3.8 8 3.8 14.2 8 14.2 8 12 12.2 8 12.2 1.8 8 1.8 8z"/><path d="M3 13 13 3"/></svg>',
  hoch: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 10V2.5M2.8 5.6 6 2.4l3.2 3.2"/></svg>',
  laden: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5v8M4.8 7.6 8 10.8l3.2-3.2M3 13.5h10"/></svg>',
  runter: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 2v7.5M2.8 6.4 6 9.6l3.2-3.2"/></svg>' };
const SPRACHE = { en: 'English', tl: 'Filipino', de: 'German', fr: 'French', it: 'Italian', nl: 'Dutch', es: 'Spanish', pt: 'Portuguese', zh: 'Chinese', ja: 'Japanese', ko: 'Korean', fi: 'Finnish', ar: 'Arabic', he: 'Hebrew', ru: 'Russian', xx: 'Other language' };
const GERAET = { handy: 'Mobile', tablet: 'Tablet', rechner: 'Computer' };
const EREIGNIS = { anruf: 'Asked for a room', route: 'Asked for a table' };
/* Schlüssel wie in allen Häusern (registre.py EREIGNISSE, Master G14). TIDE (13.12.2026, OFFEN-TIDE.md): die Website hat keine Telefonnummer und keinen Link
   nach aussen, ihr Weg ist die Seite «Anfrage» (kontakt.html): anruf = Zimmer angefragt, route = Tisch angefragt.
   Rest-Prüfung 09.12.2026, registre-F51: die Formular- und Buchungs-Ereignisse der Vorlage sind weg, die Website hat kein Formular und keine Buchung. */
const REIHE = ['anruf', 'route'];
const GOLD_E = ['anruf', 'route'];
const ZUR_BUCHUNG = ['anruf', 'route'];   /* «Unterwegs»: Zimmer oder Tisch angefragt (wie registre.py ZUR_BUCHUNG) */
const BEREICHE = LEISTE.BEREICHE;   /* registre-F41: die Bereiche stehen nur in leiste.js (Reiter, Seitenleiste und Titel aus derselben Liste) */
const TITEL = Object.assign(Object.create(null), Object.fromEntries(BEREICHE.filter(x => x[0]).map(x => [x[0], x[1]])));
const WTAG = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
/* Die Stube (La Maison): lokal liegt sie neben dem Besucherbuch (_werkzeuge/maison/), online unter /maison/ (wie im Doldenhorn; Andock-Datei der Stube: statik → maison) */
/* Lokal leitet der Server von Visitors /tide-werkbank/werkzeuge/_werkzeuge/maison/ auf ihren eigenen Server weiter (Mac-Prüfung 23.11.2026, Punkt 19) */
const MAISON = /\/_werkzeuge\/registre\//.test(location.pathname) ? '../maison/' : '../../maison/';
/* Werkzeuge 2.0: kein Vorführ-Betrieb. Die echte Ansicht zeigt nur echte Zahlen (lokal _daten/, online die eigene Zählung über den Worker);
   den Zugang regelt die Anmeldung im Worker (unterbau/), kein Schlüssel in der Adresse. Testdaten nur über den Testschalter. */
const S = { d: null, namen: {}, bilder: {}, fotos: {}, ansicht: 'start', tage: 30, beispiel: /[?&]beispiel=1/.test(location.search), echt: /[?&]echt=1/.test(location.search), wahl: 0, filter: 'alle', zeige: 40, ablage: false, raster: 'besuche' };

/* ---------- Helfer ---------- */
const n = x => Number(x || 0).toLocaleString('de-DE');   /* deutsche Zahlen (2.418, 2,4); die Zentrale schreibt 2’418, das erkennt die Sprachschicht nicht (OFFEN-TIDE.md) */
const mal = (z, eins, viele) => z === 1 ? eins : n(z) + ' ' + viele;
let LAND; try { LAND = new Intl.DisplayNames(['de'], { type: 'region' }); } catch (e) { LAND = null; }   /* KINILAW: Länder deutsch */
const LAND_EIGEN = { GB: 'Grossbritannien', US: 'USA', KR: 'Südkorea', AE: 'VAE' };
function land(code) { if (!code || code === '??') return ''; if (LAND_EIGEN[code]) return LAND_EIGEN[code]; try { return (LAND && LAND.of(code)) || code; } catch (e) { return code; } }
function ort(b) { const l = land(b.l); return b.o ? (l ? b.o + ', ' + l : b.o) : (l || 'Ort unbekannt'); }
/* KINILAW (11.12.2026): Uhrzeit wie im deutschen Kontrollpanel, 24 Stunden («21:33», «18:00») */
function uhr(z) { const t = String(z || '').split(':'); if (t.length < 2) return ''; return +t[0] + ':' + t[1]; }
const stunde = h => (h % 24) + ':00', bisStunde = h => h % 24 ? stunde(h) : '24:00';   /* Fehljagd 13.12.2026: Ende der letzten Stunde 24:00 wie im Band «23–24 Uhr» */
function seite(datei) { if (S.namen[datei]) return S.namen[datei]; const k = String(datei).replace(/\.html$/, '');   /* Fehljagd 13.12.2026: fehlt seiten.json (Netzfehler), nie «index» oder klein geschrieben */
  return k === 'index' ? 'Startseite' : k.charAt(0).toUpperCase() + k.slice(1); }
/* Bild je Seite (Fehlerbuch 10a, Robert 19.10.2026: jede Liste zeigt zu jedem Eintrag sein Bild): erstes eigenes Foto der Seite, kleine Fassung (seiten-bilder.json aus registre.py seiten) */
/* Mac-Prüfung 23.11.2026 (Punkt 5): in der Liste der Besuche stand dasselbe Seitenfoto bis zu 16-mal. Dort zeigt jede Zeile ein Foto DERSELBEN Seite
   (alle Fotos ihres Inhalts, seiten-fotos.json aus registre.py seiten), das in der Liste bisher am seltensten steht; nie das Kopfbild der Ansicht, kein Foto öfter als dreimal.
   ZUG zählt je Foto, wie oft es in der Liste steht; neu bei jeder Liste. */
let ZUG = {};
function fbild(datei) {
  const kopfbild = '/' + (BUEHNE[S.ansicht] || BUEHNE.start)[0] + '-', pool = (S.fotos[datei] || []).filter(f => f.indexOf(kopfbild) < 0);
  if (!pool.length) return sbild(datei);
  const wenigst = l => { let best = l[0]; l.forEach(f => { if ((ZUG[f] || 0) < (ZUG[best] || 0)) best = f; }); return best; };
  let best = wenigst(pool);
  if ((ZUG[best] || 0) >= 3) {   /* Seite mit wenigen Fotos (Visit): nie ein Foto viermal, dann ein anderes Foto des Hauses von der Website */
    const alle = [...new Set(Object.values(S.fotos).flat())].filter(f => f.indexOf(kopfbild) < 0);
    if (alle.length) best = wenigst(alle);
  }
  ZUG[best] = (ZUG[best] || 0) + 1;
  return sbild(datei, best);
}
/* Bilder in Anzeigegrösse (Oberchat 06.12.2026, LEISTUNG.md Regel 7): Fotos der Website (-480), Orte und Länder haben in look/klein/ eine Fassung
   mit 240 px; der Browser nimmt sie für kleine Bilder, die volle Fassung nur bei doppelter Pixeldichte */
const KLEIN_BILD = s => { const m = /(?:assets\/bild\/(b\d+-480)|look\/(?:ort|land)\/([a-z0-9-]+)|assets\/img\/([a-z0-9-]+?)-\d+)\.webp$/.exec(s); return m ? 'look/klein/' + (m[3] ? 's-' + m[3] : m[1] || m[2]) + '.webp' : ''; };   /* TIDE: Fotos je Seite (assets/img) als look/klein/s-<name>.webp */
const sset = (src, px) => { const k = KLEIN_BILD(src); return k ? ` srcset="${k} 240w, ${src} 480w" sizes="${px}px"` : ''; };
function sbild(datei, eigen) { const b = eigen || S.bilder[datei]; return b ? `<img class="sbild" src="../../${esc(b)}"${sset('../../' + esc(b), 120)} alt="" width="56" height="42" loading="lazy" decoding="async">` : '<i class="sbild sbild--leer" aria-hidden="true"></i>'; }
/* Tor 30.10.2026: ein kurzer Weg liess die Besuchskarte zur Hälfte leer. Die freie Höhe zeigt die Seite, auf der der Gast ankam; bei einem langen Weg bleibt dafür kein Platz und das Bild entfällt. */
/* Robert 05.12.2026: die Fotos der Website sind Hochformat (3:4). Statt eines beschnittenen oder kleinen Fotos stehen drei Fotos im Hochformat nebeneinander:
   die Seiten des Wegs in ihrer Reihenfolge, aufgefüllt mit Fotos der Ankunftsseite. Nie beschnitten, nie gestreckt (Fassung -480 reicht für die Kachelbreite und gibt es zu jedem Foto) */
const buehne = b => {
  const seiten = (b.weg || []).map(x => x.s), liste = [];
  seiten.forEach(s => { const f = S.bilder[s]; if (f && !liste.includes(f)) liste.push(f); });
  [seiten[0], ...seiten.slice(1)].forEach(s => (S.fotos[s] || []).forEach(f => { if (liste.length < 3 && !liste.includes(f)) liste.push(f); }));
  if (liste.length < 3) return '';
  return `<figure class="besuch__buehne bu3" aria-hidden="true">${liste.slice(0, 3).map(f => `<img src="../../${esc(f)}"${sset('../../' + esc(f), 176)} alt="" loading="lazy" decoding="async">`).join('')}</figure>`; };
/* Tor 30.10.2026: die letzten zwei Wörter bleiben zusammen («Frankfurt am Main, Deutschland» liess «Deutschland» allein stehen) */
const zusammen = t => { if (/\S{25,}/.test(String(t)) || String(t).length > LANG_MAX) return tx(t); const w = esc(t).split(' '); return w.length < 3 ? w.join(' ') : w.slice(0, -2).join(' ') + ' <span class="besuch__ortende">' + w.slice(-2).join(' ') + '</span>'; };
const mitBild = (datei, wechsel) => `<span class="mit-bild">${wechsel ? fbild(datei) : sbild(datei)}<span>${tx(seite(datei))}</span></span>`;
function dauer(sek, kurz) {
  if (sek == null) return '–';
  if (sek < 60) return sek + (kurz ? ' s' : (sek === 1 ? ' second' : ' seconds'));
  const m = Math.floor(sek / 60), s = sek % 60;
  if (kurz || m < 10) return m + ' min' + (s ? ' ' + s + ' s' : '');
  return m + ' minutes';
}
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function tagWort(iso, lang) {
  const d = new Date(iso + 'T12:00:00'), h = new Date(S.d.bis + 'T12:00:00'), diff = Math.round((h - d) / 864e5);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  return lang ? WTAG[(d.getDay() + 6) % 7] + ', ' + d.getDate() + ' ' + d.toLocaleDateString('en-GB', { month: 'long' }) : WTAG[(d.getDay() + 6) % 7].slice(0, 3) + ' ' + d.getDate() + ' ' + MON[d.getMonth()];
}
const datum = iso => { const t = String(iso || '').split('-'); return t.length === 3 ? +t[2] + ' ' + MON[+t[1] - 1] + ' ' + t[0] : ''; };
const kurzDatum = iso => +iso.slice(8) + ' ' + MON[+iso.slice(5, 7) - 1];
const tippDatum = new Intl.DateTimeFormat('de-DE', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
function tagesTipp(tag, zahl) {
  const wann = tag === S.d.bis ? 'Heute' : tag === schiebe(S.d.bis, -1) ? 'Gestern' : tippDatum.format(new Date(tag + 'T12:00:00Z'));
  return wann + ': ' + mal(zahl, 'ein Besuch', 'Besuche');
}
function prozent(x, stellen = 1) { return Number(x).toLocaleString('de-DE', { maximumFractionDigits: stellen }) + '%'; }
function quit(titel, text, fehl = false, zeit = 5000) {
  const q = document.createElement('div');
  q.className = 'quit' + (fehl ? ' fehl' : ''); q.dataset.t = titel;
  meldungWeg(titel);
  q.innerHTML = `<div><b>${esc(titel)}</b>${text ? `<span>${esc(text)}</span>` : ''}</div>`;
  const x = document.createElement('button'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 9.67 2.67 6.33 6 3M2.67 6.33h7.33a3.33 3.33 0 0 1 0 6.67h-2"/></svg>'; x.onclick = () => q.remove(); q.appendChild(x);
  $('#meldung').appendChild(q);
  while ($('#meldung').children.length > 3) $('#meldung').firstChild.remove();
  if (zeit) setTimeout(() => q.remove(), zeit);
}
function meldungWeg(titel) {
  $$('#meldung .quit').forEach(q => { if (q.dataset.t === titel) q.remove(); });
}
function heuteHaus(jetzt = new Date()) {   /* TIDE: Uhr in Hamburg (Europe/Berlin), wie registre.py jetzt() */
  const teile = new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(jetzt);
  return ['year', 'month', 'day'].map(k => teile.find(t => t.type === k).value).join('-');
}
function schiebe(iso, tage) { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + tage); return d.toISOString().slice(0, 10); }

/* ---------- Daten ---------- */
/* Prüfung 07.12.2026, registre-F01, F02, 007: Visitors öffnet immer mit den echten Zahlen. Ist noch nichts gezählt, im Zeitraum kein Besuch oder die
   Zählung noch nicht eingeschaltet (503 EINRICHTUNG, nur Demo), steht die echte, leere Ansicht da; Testdaten nur über «Show test data».
   registre-F04: jede Antwort trägt ihre Nummer, nur die zuletzt angefragte wird gezeigt (schnell 90 und gleich 7 Tage geklickt). */
let LADE = 0;
const ALT = { alt: true };
async function lade(nr = ++LADE, beispiel = S.beispiel, tage = S.tage) {
  if (beispiel && !S.ohneBsp) return ablageLaden(nr, tage);
  let r, d;
  try { r = await fetch('../../api/registre?tage=' + tage, { cache: 'no-store' }); }
  catch (e) { throw new Error('The server does not answer.'); }
  try { d = await r.json(); } catch (e) { throw new Error('The answer could not be read (' + r.status + ').'); }
  if (!r.ok && /^EINRICHTUNG/.test(String(d?.fehler || ''))) d = leerStand(tage);
  else if (!r.ok) throw new Error(String(d?.fehler || ('The answer could not be read (' + r.status + ').')).replace(/^[A-ZÄÖÜ]+ · /, ''));
  if (nr !== LADE) return ALT;
  d = inForm(d, tage);
  delete d.besuche_fehlen;
  S.d = d; S.ablage = false; S.beispiel = !!d.beispiel; S.uhr = undefined;
}
/* registre-F43: die Antwort vor «S.d = d» in Form bringen. Fehlt der Kern (Zahlen, Tage), steht eine Meldung statt einer leeren Ansicht;
   fehlt ein einzelner Teil (vorher, land_verlauf, raster, Listen), gilt der leere Wert aus leerStand, und die übrigen Ansichten bauen sich auf. */
const istObjekt = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const istDatum = x => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x) && Number.isFinite(Date.parse(x));
function inForm(d, tage) {
  if (!istObjekt(d) || !istObjekt(d.summe) || !istDatum(d.von) || !istDatum(d.bis)
      || !Array.isArray(d.je_tag) || d.je_tag.length !== tage || d.je_tag.some(t => !istDatum(t?.tag)))
    throw new Error('The answer from the server is incomplete. Please reload the page.');
  const leer = leerStand(tage, d.bis);
  Object.keys(leer).forEach(k => {
    const v = leer[k], x = d[k];
    if (Array.isArray(v)) { if (!Array.isArray(x)) d[k] = v; }
    else if (istObjekt(v)) d[k] = Object.assign({}, v, istObjekt(x) ? x : {});
    else if (x === undefined) d[k] = v;
  });
  if (d.raster.length !== 7 || d.raster.some(z => !Array.isArray(z) || z.length !== 24)) d.raster = leer.raster;
  if (d.stunden.length !== 24) d.stunden = leer.stunden;
  if (d.vor_tag.length !== tage) d.vor_tag = leer.vor_tag;
  d.tage = tage;
  for (const k of ['laender', 'orte', 'sprachen', 'geraete', 'herkunft', 'seiten']) d[k] = d[k].filter(istObjekt);
  d.wochen = d.wochen.filter(w => istDatum(w?.von) && istDatum(w?.bis));
  d.land_verlauf = d.land_verlauf.filter(x => Array.isArray(x?.n) && x.n.length === tage);
  d.besuche = d.besuche.filter(b => istDatum(b?.tag));
  d.besuche.forEach(b => { b.weg = Array.isArray(b.weg) ? b.weg.filter(istObjekt) : []; });
  return d;
}
/* echte, leere Ansicht in der Form von registre.py stand(): alle Zahlen 0, keine Liste */
function leerStand(tage, bis = heuteHaus()) {
  const tag = i => schiebe(bis, i - tage + 1), null0 = () => ({ besuche: 0, seiten: 0, buchung: 0, anfrage: 0, kontakt: 0, route: 0, dauer_mittel: null, seiten_je_besuch: null, laender: 0 });
  const je_tag = Array.from({ length: tage }, (_, i) => ({ tag: tag(i), besuche: 0, seiten: 0, buchung: 0 }));
  return { tage, von: tag(0), bis, seit: null, leer: true, beispiel: false, summe: Object.assign(null0(), { heute: 0 }),
    vorher: Object.assign(null0(), { von: schiebe(tag(0), -tage), bis: schiebe(tag(0), -1) }), je_tag, vor_tag: je_tag.map(() => 0), wochen: wochenAus(je_tag),
    land_verlauf: [], stunden: Array(24).fill(0), raster: Array.from({ length: 7 }, () => Array(24).fill(0)), laender: [], orte: [], sprachen: [], geraete: [], herkunft: [], seiten: [],
    werte: werteAus(() => 0), besuche: [] };
}
async function ablageLaden(nr, tage) {   /* abgelegte Beispielwerte (registre.py ablage), Tage auf heute geschoben */
  let r;
  try {
    r = await fetch('beispiel/' + tage + '.json', { cache: 'no-store' });
    if (!r.ok) throw new Error();
    const jetzt = new Date();
    const d = inForm(await r.json(), tage);
    return ablageZeigen(d, jetzt, nr);
  } catch (e) { throw new Error('Die Beispielzahlen sind gerade nicht verfügbar.'); }
}
function ablageZeigen(d, jetzt, nr) {
  const um = Math.round((new Date(heuteHaus(jetzt) + 'T12:00:00Z') - new Date(d.bis + 'T12:00:00Z')) / 864e5);
  if (um) {
    ['von', 'bis', 'seit'].forEach(k => { if (d[k]) d[k] = schiebe(d[k], um); });
    d.vorher.von = schiebe(d.vorher.von, um); d.vorher.bis = schiebe(d.vorher.bis, um);
    d.je_tag.forEach(t => t.tag = schiebe(t.tag, um));
    d.besuche.forEach(b => b.tag = schiebe(b.tag, um));
    /* Jeder Besuch rückt um «um» Tage, also auch um «um» Wochentage: das Raster Wochentag × Stunde dreht mit (sonst stünde der Besuch von heute beim Wochentag der Ablage) */
    const r7 = d.raster.slice(); d.raster = r7.map((_, w) => r7[((w - um) % 7 + 7) % 7]);
  }
  const uhrzeit = jetztHaus(jetzt);
  if (d.roh && d.roh.heute_voll) kuerzen(d, uhrzeit);
  d.wochen = wochenAus(d.je_tag);   /* Montag bis Sonntag nach den verschobenen Tagen */
  delete d.roh;
  if (nr !== undefined && nr !== LADE) return ALT;
  S.uhr = uhrzeit;   /* Uhrzeit in Hamburg (Europe/Berlin), auf die gekürzt wurde */
  S.d = d; S.ablage = true; S.beispiel = true;
}
function jetztHaus(jetzt) {
  try { return new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).format(jetzt); }
  catch (e) { return jetzt.toTimeString().slice(0, 8); }
}
/* Runden wie Python round(): genau am Dezimalwert der Zahl, bei genau halb zur geraden Ziffer (sonst wichen die Zahlen der Ablage um eins vom Dienst ab) */
function pyRund(x, st = 0) {
  if (x == null || !isFinite(x)) return x;
  const t = Math.abs(x).toFixed(st + 30), i = t.indexOf('.'), kopf = t.slice(0, i + 1 + st).replace('.', ''), rest = t.slice(i + 1 + st);
  let k = BigInt(kopf.replace(/^$/, '0'));
  if (rest[0] > '5' || (rest[0] === '5' && /[1-9]/.test(rest.slice(1))) || (rest[0] === '5' && !/[1-9]/.test(rest.slice(1)) && k % 2n === 1n)) k += 1n;
  const z = Number(k) / 10 ** st;
  return x < 0 ? -z : z;
}
const ART = { karte: ['zimmer.html'], abend: [], essen: ['restaurants.html'], erleben: ['bar.html', 'spa.html'], feste: [], weg: ['kontakt.html'] };   /* wie registre.py art_von */
const artVon = s => s === 'index.html' ? 'start' : Object.keys(ART).find(k => ART[k].includes(s)) || 'sonst';
const rang = (l, n) => l.filter(x => x.n > 0).sort((a, b) => b.n - a.n || (String(a.k) < String(b.k) ? -1 : String(a.k) > String(b.k) ? 1 : 0)).slice(0, n);
function wochenAus(jt) {   /* wie registre.py: Woche Montag bis Sonntag, angebrochene am Rand */
  const w = [];
  jt.forEach(t => {
    const d = new Date(t.tag + 'T12:00:00Z'), mo = schiebe(t.tag, -((d.getUTCDay() + 6) % 7)), x = w.length && w[w.length - 1].mo === mo ? w[w.length - 1] : null;
    if (x) { x.bis = t.tag; x.tage++; x.besuche += t.besuche; x.buchung += t.buchung; }
    else w.push({ mo, von: t.tag, bis: t.tag, tage: 1, besuche: t.besuche, buchung: t.buchung });
  });
  return w.map(({ mo, ...x }) => x);
}
/* Die Ablage enthält heute den ganzen Tag. Was nach der jetzigen Uhrzeit in Hamburg begänne, fällt hier weg, aus jeder Zahl genau wie im Dienst
   (registre.py lässt diese Besuche aus). Die Rohsummen (d.roh) machen das ohne Schätzen möglich. */
function kuerzen(d, jetzt) {
  const R = d.roh, u = d.summe, L = d.je_tag.length - 1, heute = d.bis;
  const weg = d.besuche.filter(b => b.tag === heute && (b.zs || b.z + ':00') > jetzt);
  const minus = (liste, k, l) => { const x = liste.find(y => y.k === k && (l === undefined || y.l === l)); if (x) x.n--; };
  const SS = new Map(R.S.map(([e, a, g, z]) => [e + '|' + a + '|' + g, z]));
  const wtag = (new Date(heute + 'T12:00:00Z').getUTCDay() + 6) % 7;
  weg.forEach(b => {
    u.besuche--; u.seiten -= b.seiten; if (b.buchung) u.buchung--; if (b.anfrage) u.anfrage--; if (b.kontakt) u.kontakt--; if (b.route) u.route--; u.heute--;
    if (b.dauer > 0) { R.dauer[0] -= b.dauer; R.dauer[1]--; }
    const t = d.je_tag[L]; t.besuche--; t.seiten -= b.seiten; if (b.buchung) t.buchung--;
    const l = b.l || '??'; minus(R.laender, l); if (R.land_tag[l]) R.land_tag[l][L]--;
    if (b.o) minus(R.orte, b.o, b.l);
    minus(d.sprachen, b.sp); minus(d.geraete, b.g); minus(R.herkunft, b.h);
    const h = +b.z.slice(0, 2); d.stunden[h]--; d.raster[wtag][h]--;
    const pb = platzBis(b.weg);
    b.weg.forEach((x, i) => {
      const s = d.seiten.find(y => y.s === x.s); if (s) { s.n--; if (i <= pb) s.buchung--; }
      if (x.sek > 0 && R.seiten_sek[x.s]) { R.seiten_sek[x.s][0] -= x.sek; R.seiten_sek[x.s][1]--; }
      const a = artVon(x.s); ['seite'].concat(x.e || [], i <= pb ? ['platz'] : []).forEach(e => { const k = e + '|' + a + '|' + b.g; SS.set(k, (SS.get(k) || 0) - 1); });
    });
  });
  if (!weg.length) { d.besuche = d.besuche.slice(0, 400); return; }   /* wie registre.py _kuerzen: auch ohne Wegfallendes die neuesten 400 (Prüfung 17.10.2026: nach dem letzten Besuch des Tages standen 432 statt 400) */
  const raus = new Set(weg);
  d.besuche = d.besuche.filter(b => !raus.has(b)).slice(0, 400);
  u.dauer_mittel = R.dauer[1] ? pyRund(R.dauer[0] / R.dauer[1]) : null;
  u.seiten_je_besuch = u.besuche ? pyRund(u.seiten / u.besuche, 1) : null;
  u.laender = R.laender.filter(x => x.n > 0 && x.k !== '??' && x.k !== '').length;
  d.laender = rang(R.laender, 20); d.herkunft = rang(R.herkunft, 14); d.sprachen = rang(d.sprachen, 12); d.geraete = rang(d.geraete, 12);
  d.orte = R.orte.filter(x => x.n > 0).sort((a, b) => b.n - a.n || (a.k < b.k ? -1 : a.k > b.k ? 1 : a.l < b.l ? -1 : a.l > b.l ? 1 : 0)).slice(0, 20);
  d.seiten = d.seiten.filter(x => x.n > 0).map(x => { const q = R.seiten_sek[x.s]; return Object.assign(x, { sek: q && q[1] ? pyRund(q[0] / q[1]) : null }); })
    .sort((a, b) => b.n - a.n || (a.s < b.s ? -1 : a.s > b.s ? 1 : 0));
  const top = rang(R.laender, 5).map(x => x.k).filter(k => k !== '??').slice(0, 4);
  d.land_verlauf = top.map(k => ({ k, n: R.land_tag[k] || d.je_tag.map(() => 0) }));
  const sum = (e, a, g) => { let z = 0; SS.forEach((v, k) => { const [e2, a2, g2] = k.split('|'); if (e2 === e && (a == null || a2 === a) && (g == null || g2 === g)) z += v; }); return z; };
  d.werte = werteAus(sum);
  const mit = d.je_tag.filter(t => t.besuche); d.seit = mit.length ? mit[0].tag : null; d.leer = !u.besuche;
}

/* Stelle der Seite, auf der ein Besuch zum Platz kam, sonst -1 (wie registre.py platz_bis): jede Seite bis dahin lag auf dem Weg zum Platz */
const platzBis = weg => weg.findIndex(x => (x.e || []).some(e => ZUR_BUCHUNG.includes(e)));
/* Die neun Werte «Zum Platz», dieselbe Rechnung wie registre.py werte_aus */
function werteAus(sum) {   /* TIDE: «Unterwegs» = Zimmer oder Tisch angefragt; Schlüssel der neun Werte wie in allen Häusern, Bedeutung bei registre.py werte_aus */
  const wert = (z, v, mehr) => Object.assign({ zahl: z, von: v, anteil: v ? pyRund(Math.min(100, 100 * z / v), 1) : null }, mehr || {});
  const auf = sum('seite');
  return { start: wert(sum('platz', 'start'), sum('seite', 'start')), karte: wert(sum('platz', 'karte'), sum('seite', 'karte')),
    booking: wert(sum('anruf'), sum('anruf') + sum('route'), { anfrage: sum('route') }), abbruch: wert(Math.max(0, sum('seite', 'weg') - sum('platz', 'weg')), sum('seite', 'weg')),
    tisch: wert(sum('platz', 'erleben'), sum('seite', 'erleben')),
    anfrage: wert(sum('platz', 'essen'), sum('seite', 'essen')),
    kontakt: wert(sum('anruf') + sum('mail'), auf, { anruf: sum('anruf'), mail: sum('mail') }), chat: wert(sum('chat'), auf, { dc: sum('chat', 'karte') }),
    route: wert(sum('route'), auf, { weg: sum('route', 'weg') }) };
}

/* ---------- Rahmen: neuer Look des Control panels (26.11.2026) ----------
   Vorlage _entwurf-dashboard/visitors-bereich: Seitenleiste wie im Control panel (Marke, die acht Werkzeuge mit Tasten 1–8, Öffnungszeit und Telefon, Guides),
   Kopfkarte mit geschwungenem Foto, die acht Ansichten als Reiter darin, unten die Leiste mit Stand und Knöpfen. Ids, data-gehe und Klick-Handler bleiben. */
const STUBE = MAISON;
/* Namen der Werkzeuge: nur aus dem Kleid des Hauses (kleid/catgun.js → WO_HAUS.namen, einzige Stelle), hier nie abgetippt.
   NAME am Satzanfang («Visitors»), KLEIN im Satz (Englisch ohne Artikel: gleich). */
const NAME = WO.name('besuche'), KLEIN = NAME, STUBE_N = WO.name('zentrale');
/* Symbole aus der Vorlage (runde2/bau.py ICONS, visitors-bereich/bau.py) */
/* registre-F41 (09.12.2026): die Symbole der Seitenleiste (web, menu, chat, buch, palette, sticker, druck, besuch, uhr, tel, haus, auge, guide) stehen nur in leiste.js; hier die übrigen */
const IC = Object.assign({}, LEISTE.IC, {"bett":"<path d=\"M3 19V6M3 14h18v5M21 14v-2a3 3 0 0 0-3-3h-7v5\"/><circle cx=\"7\" cy=\"10.5\" r=\"1.8\"/>","seiten":"<rect x=\"4\" y=\"3\" width=\"12\" height=\"16\" rx=\"2\"/><path d=\"M8 21h10a2 2 0 0 0 2-2V7\"/>","weg":"<path d=\"M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11Z\"/><circle cx=\"12\" cy=\"10\" r=\"2.5\"/>","flagge":"<path d=\"M5 21V4M5 4h11l-2 4 2 4H5\"/>","link":"<path d=\"M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1\"/><path d=\"M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1\"/>","insta":"<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"4\"/><circle cx=\"17.5\" cy=\"6.5\" r=\".8\"/>","google":"<path d=\"M20 12.2c0-.6-.1-1.2-.2-1.7H12v3.3h4.5a4 4 0 0 1-1.7 2.6v2.2h2.8A8.6 8.6 0 0 0 20 12.2Z\"/><path d=\"M12 21c2.4 0 4.4-.8 5.6-2.2l-2.8-2.2c-.8.5-1.7.8-2.8.8a5 5 0 0 1-4.7-3.4H4.4v2.2A9 9 0 0 0 12 21Z\"/>","pin":"<path d=\"M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11Z\"/><circle cx=\"12\" cy=\"10\" r=\"2.5\"/>","fb":"<path d=\"M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8Z\"/>","handy":"<rect x=\"7\" y=\"2.5\" width=\"10\" height=\"19\" rx=\"2.5\"/><path d=\"M11 18.5h2\"/>","tablet":"<rect x=\"4\" y=\"3\" width=\"16\" height=\"18\" rx=\"2\"/><path d=\"M11 18h2\"/>","rechner":"<rect x=\"3\" y=\"4\" width=\"18\" height=\"12\" rx=\"2\"/><path d=\"M8 20h8M12 16v4\"/>","schloss":"<rect x=\"5\" y=\"11\" width=\"14\" height=\"10\" rx=\"2\"/><path d=\"M8 11V7a4 4 0 0 1 8 0v4\"/>","speichern":"<path d=\"M5 3h11l3 3v15H5z\"/><path d=\"M8 3v5h7V3M8 21v-7h8v7\"/>","verlauf":"<path d=\"M3 12a9 9 0 1 0 3-6.7L3 8\"/><path d=\"M3 3v5h5M12 7v5l3 2\"/>","play":"<path d=\"M8 5v14l11-7z\" fill=\"currentColor\" stroke=\"none\"/>","pfeil":"<path d=\"M5 12h14M13 6l6 6-6 6\"/>","trend":"<path d=\"M3 17l6-6 4 4 8-8M15 7h6v6\"/>","kalender":"<rect x=\"3\" y=\"5\" width=\"18\" height=\"16\" rx=\"3\"/><path d=\"M3 10h18M8 3v4M16 3v4\"/>","person":"<circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4 21a8 8 0 0 1 16 0\"/>","mail":"<rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"2\"/><path d=\"m3 7 9 6 9-6\"/>","tastatur":"<rect x=\"2\" y=\"6\" width=\"20\" height=\"12\" rx=\"2\"/><path d=\"M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10\"/>","keks":"<path d=\"M21 12.5A9 9 0 1 1 11.5 3a3 3 0 0 0 3.5 3.5 3 3 0 0 0 3.5 3.5 3 3 0 0 0 2.5 2.5Z\"/><path d=\"M8.5 9.5h.01M15.5 15.5h.01M10 15h.01M12 12h.01\"/>","haken":"<path d=\"m5 12 5 5 9-10\"/>","kreuz":"<path d=\"M6 6l12 12M18 6 6 18\"/>","zurueck":"<path d=\"M9 14 4 9l5-5\"/><path d=\"M4 9h11a5 5 0 0 1 0 10h-3\"/>"});
const ic = (n, k = '') => `<svg class="ico${k ? ' ' + k : ''}" viewBox="0 0 24 24" aria-hidden="true">${IC[n] || IC.pfeil}</svg>`;
const pf = () => `<span class="pf">${ic('pfeil')}</span>`;
const wk = (text, i, attr = '', art = '') => `<button type="button" class="wk${art ? ' ' + art : ''}" ${attr}>${i ? ic(i) : ''}${text}</button>`;
function heuteSeiten() { const t = S.d && S.d.je_tag && S.d.je_tag[S.d.je_tag.length - 1]; return t && t.tag === S.d.bis ? t.seiten || 0 : 0; }
function stand() {
  if (!S.d) return '';
  const u = S.d.summe, satz = (wort, b, s) => wort + ' ' + n(b) + ' ' + (b === 1 ? 'Besuch' : 'Besuche') + ' · ' + n(s) + ' ' + (s === 1 ? 'Seite' : 'Seiten');
  /* Rest-Prüfung 09.12.2026, registre-F13: die Testdaten sind auf die jetzige Uhrzeit in Hamburg gekürzt; kurz nach Mitternacht stand dort «today 0 visits» neben
     Hunderten Besuchen. Hat heute in den Testdaten noch niemand besucht, nennt die Zeile den Vortag. Echte Zahlen zeigen immer heute, auch 0. */
  if (S.beispiel) {
    const jt = S.d.je_tag || [], gestern = jt.length > 1 ? jt[jt.length - 2] : null;
    if (!(u.heute > 0) && gestern && gestern.besuche) return 'Beispielzahlen · ' + satz('gestern', gestern.besuche, gestern.seiten || 0);
    return 'Beispielzahlen · ' + satz('heute', u.heute || 0, heuteSeiten());
  }
  return satz('Heute', u.heute || 0, heuteSeiten());
}
let KOPF_ALT = '';
function kopfLeiste() {   /* schmal (unter 1181 px) steht die Seitenleiste nicht: oben die Marke und der Weg zum Control panel */
  const h = `<a class="marke" href="${esc(STUBE)}" aria-label="${esc(STUBE_N)}"><img src="look/wortmarke-weiss.svg" alt="TIDE" width="124" height="40"><span class="mono">${ic('besuch', 'mi')}${esc(NAME)}</span></a>
    <div class="kopf-r"><a class="wk" href="${esc(STUBE)}">${ic('haus')}${esc(STUBE_N)}</a></div>`;
  if (h === KOPF_ALT && $('#kopf').children.length) return;   /* Flüssig (FLUESSIG.md): beim Wechsel der Ansicht bleibt die gleiche Kopfleiste stehen, kein Neubau */
  KOPF_ALT = h; $('#kopf').innerHTML = h;
}
/* Seitenleiste genau wie bei Edit website, auf jeder Seite gleich (leiste.js und leiste.css, Robert 27.11.2026); fährt ab 1200 px mit, Tasten 1–8 in leiste.js */
const unterBereiche = () => BEREICHE.filter(x => x[0]).map(([k, text]) => ({ k, text, an: S.ansicht === k }));   /* dieselben Bereiche wie die Reiter */
function rand() {
  const r = $('#rand');
  if (r.querySelector('.dx-unter')) LEISTE.auffrisch(r, stand(), S.ansicht);   /* Bereichswechsel: die Leiste bleibt stehen */
  else LEISTE.setze(r, 'registre', stand(), unterBereiche());
  $$('#rand [data-gehe]').forEach(a => a.onclick = e => { e.preventDefault(); gehe(a.dataset.gehe, undefined, false, true); });   /* Unterpunkt der Seitenleiste: die neue Ansicht beginnt oben (gehe › oben) */
  kopfLeiste();
}
function leiste() {
  const d = S.d, u = d.summe;
  const satz = d.leer ? '' : `Letzte ${n(d.tage)} Tage · ${mal(u.besuche, 'ein Besuch', 'Besuche')}${u.laender ? ' · ' + mal(u.laender, 'ein Land', 'Länder') : ''} · ${n(u.buchung)} unterwegs`;
  const titel = S.beispiel ? 'You are looking at test data' : stand();
  const kn = (S.zahlenBsp ? '' : S.beispiel ? wk('Back to real visits', 'zurueck', 'id="l-echt"', 'gold') : S.ohneBsp ? '' : wk('Show test data', 'auge', 'id="l-bsp"'))
    + wk('Save as table', 'speichern', 'id="l-export" title="All visits of the chosen period as a table (CSV, opens in Excel, Numbers and Google Sheets)"')
    + (S.beispiel ? '' : wk('Reload', 'verlauf', 'id="l-neu"'));
  const mitte = S.beispiel ? `<span class="wsatz">Made up, so you can see how ${esc(KLEIN)} looks with visits.</span>` : satz ? `<span class="wsatz" data-sprache-nicht>${esc(satz)}</span>` : '<span class="mono wsatz">Here you only read</span>';
  $('#leiste').innerHTML = `<span class="stp"${S.beispiel ? '' : ' data-sprache-nicht'}>${ic('besuch')}${esc(titel)}</span>${mitte}<span class="wr">${kn}</span>`;
  $('#l-export').onclick = () => sichern(); sichertZeigen();
  if ($('#l-neu')) $('#l-neu').onclick = () => frisch(true);
  if ($('#l-echt')) $('#l-echt').onclick = () => beispiel(false);
  if ($('#l-bsp')) $('#l-bsp').onclick = () => beispiel(true);
}
/* Je Ansicht ein eigenes Foto des Hauses in der Kopfkarte (website/assets/bild/<schlüssel>-1200.webp); Übersicht und Origin wie in der Vorlage (b19, b29).
   Nie ein Foto, das die Ansicht darunter als Seitenbild zeigt (fbild meidet das Kopfbild). */
const BUEHNE = { start: ['b19', '50% 50%'], besuche: ['b27', '50% 45%'], herkunft: ['b29', '50% 60%'], zeit: ['b22', '50% 50%'], seiten: ['b26', '50% 55%'], verlauf: ['b35', '50% 50%'], buchung: ['b31', '50% 30%'], zaehlung: ['b32', '50% 50%'] };
function kopf(mono, titel, satz, rechts = '') {
  const [bild, lage] = BUEHNE[S.ansicht] || BUEHNE.start, voll = S.ansicht === 'start';
  const tabs = BEREICHE.filter(x => x[0]).map(([k, name]) => `<a class="tab${S.ansicht === k ? ' an' : ''}" href="#${k}" data-gehe="${k}"${S.ansicht === k ? ' aria-current="page"' : ''}>${esc(name)}</a>`).join('');
  return `<section class="wkopf p${voll ? '' : ' klein'}" data-a="${esc(S.ansicht)}"><img class="wkb" src="../../assets/bild/${bild}-1200.webp" alt="" style="object-position:${lage}" decoding="sync" fetchpriority="high">
    <div class="wki"><div class="mono">${ic('besuch', 'mi')}${voll ? '<span><span>' + esc(NAME) + '</span> · ' + esc(WO.haus.name) + '</span>' : esc(NAME + ' · ' + (TITEL[S.ansicht] || ''))}</div><h2 data-wo-bw-nie>${esc(voll ? NAME : TITEL[S.ansicht] || NAME)}</h2>
      <p>${satz}</p>
      <div class="wkst"><span class="stp" data-sprache-nicht><i class="pt ku"></i>${esc(stand())}</span><a class="wk wk--kalk" href="../../index.html" target="_blank" rel="noopener"><span>View website</span><i>${ic('pfeil')}</i></a>${rechts}</div></div>
    <nav class="tabs" aria-label="Views">${tabs}</nav></section>`;
}
function zeitraum() {
  const k = t => `<button type="button" data-tage="${t}" class="${S.tage === t ? 'an' : ''}" aria-pressed="${S.tage === t}">${t} days</button>`;
  return `<div class="seg zeit zeitraum" role="group" aria-label="Period">${k(7)}${k(30)}${k(90)}</div>`;
}
const st = (i, t, s) => `<div class="stitel"><span class="snr">${ic(i)}</span><div><h3>${t}</h3><span class="mono">${s}</span></div></div>`;
/* Herkunft: Symbol je Quelle (Vorlage QUELLEN), sonst das Netz */
const QSYM = { 'Instagram': 'insta', 'Google': 'google', 'Google Maps': 'pin', 'Facebook': 'fb', 'Typed in directly': 'link' };
/* TIDE: die Quellen wie in der Zentrale (Google, Instagram, Google Maps, Booking.com, Tripadvisor) */
const QUELLEN = ['Google', 'Instagram', 'Google Maps', 'Booking.com', 'Tripadvisor'];
/* Robert 28.11.2026: bei «Came from» die echten Logos (Simple Icons, gemeinfrei; Google-«G» in seinen vier Farben).
   Für «Typed in directly», Bing, ChatGPT und unbekannte Quellen bleibt das Zeichen des Hauses. */
const QLOGO = { 'Instagram': 'instagram.svg', 'Google': 'google.svg', 'Google Maps': 'googlemaps.svg', 'Facebook': 'facebook.svg', 'TikTok': 'tiktok.svg', 'Tripadvisor': 'tripadvisor.svg', 'Booking.com': 'booking.svg' };
/* «Typed in directly» hat kein fremdes Logo: dort steht das Zeichen von TIDE als Kachel, damit kein allgemeines Zeichen zwischen den Logos steht (Robert 05.12.2026) */
const quelleZ = (k, klasse) => k === 'Typed in directly' ? `<span class="${klasse} qlogo qhaus">${ZT}</span>` : QLOGO[k] ? `<span class="${klasse} qlogo"><img src="look/logo/${QLOGO[k]}" alt="" decoding="async"></span>` : `<span class="${klasse}">${ic(QSYM[k] || 'web')}</span>`;
/* Liste der Vorlage (.dl.vdl): Symbol oder Foto, Name mit Balken darunter, rechts Zahl und Anteil; leer mit grauem Balken und «–» */
function dliste(liste, kopfteil, name, ges, klein) {
  const max = Math.max(1, ...liste.map(x => x.n || 0));
  return `<ul class="dl vdl${klein ? ' vimg' : ''}">${liste.map((x, i) => `<li style="--i:${i}">${kopfteil(x)}<div><b>${name(x)}</b>${x.n == null ? '<i class="grau"></i>' : `<span class="bal"><i style="--w:${Math.max(.02, x.n / max).toFixed(3)}"></i></span>`}</div>
    <span class="dz">${x.n == null ? '–' : n(x.n) + (ges ? `<em>${Math.round(100 * x.n / ges)}%</em>` : '')}</span></li>`).join('')}</ul>`;
}
/* Einzelne Besuche (Ort, Sprache, Zeit je Seite, Taps) zählt die Website selbst (WEGE.md Teil 4); leer gibt es nichts zu zeigen */
const einzeln = () => !!(S.d && !S.d.leer);
function hinweisBeispiel() {
  return S.beispiel ? `<p class="bsp-band"><b>Test data.</b> The visits and clicks shown here are examples.</p>` : '';
}
/* Bereichswechsel folgt der Richtung (Robert 05.12.2026: «Das, was drin ist, fliegt nach oben und das Neue kommt von unten irgendwie. Oder andersrum, je nachdem,
   in welche Richtung ich mich klicke»): Liegt der neue Bereich weiter unten in der Seitenleiste (weiter rechts in den Reitern), gleitet der jetzige Inhalt nach oben
   hinaus und der neue kommt von unten; liegt er weiter oben, umgekehrt. Beides gleichzeitig. Der alte Inhalt bleibt dafür als stilles Bild (Geist, ohne Ereignisse)
   an der Stelle stehen, wo er zu sehen war, und gleitet in 0,48 s aus; der neue kommt in 0,75 s weich herein (ease-out). Kopffoto und Reiter bleiben, wo sie sind:
   das alte Foto blendet über dem neuen aus, die Reiter des Geists sind unsichtbar, das Gold fliesst in den echten Reitern. */
const RUHIG = matchMedia('(prefers-reduced-motion:reduce)');
const reihe = k => BEREICHE.filter(x => x[0]).findIndex(x => x[0] === k);
const AUS = 'cubic-bezier(.4,0,.7,.4)', EIN = 'cubic-bezier(.22,1,.36,1)';
let GEIST = null;
/* Der Geist hat keine id: Regeln, die an #ansicht hängen, fehlen ihm, seine Stücke rücken sonst je Abschnittstitel 16 px tiefer.
   Darum jedes Stück der obersten Ebene genau dorthin, wo es im alten Inhalt stand. */
function richte(g, alt) {
  [...g.children].forEach((c, i) => { const a = alt[i]; if (!a) return; const b = c.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top;
    if (Math.abs(dx) > .5 || Math.abs(dy) > .5) c.style.transform = `translate(${dx}px,${dy}px)`; });
}
/* Flüssig (FLUESSIG.md, Robert 06.12.2026: 60 Bilder pro Sekunde bei jedem Umschalten): der alte Inhalt gleitet an Ort und Stelle hinaus, keine Kopie der
   ganzen Ansicht mehr (die Kopie kostete im Klickbild bis zu 50 ms). Bewegt werden nur transform und opacity. Kopfkarte, Reiter und Kopffoto bleiben stehen:
   das neue Foto blendet später direkt über das alte (zeige() unten), nie nach Dunkel. Weg, Richtung, Dauer und Kurve wie bisher. */
function abflug(von, nach) {
  const el = $('#ansicht');
  if (RUHIG.matches || !el || !el.querySelector('.wkopf') || !el.animate) return 0;
  const dir = reihe(nach) >= reihe(von) ? 1 : -1;
  /* Flüssig (FLUESSIG.md): nur was im Fenster steht, gleitet hinaus; Stücke ausserhalb des Fensters (sieht niemand) gehen sofort auf 0.
     Jede Bewegung baut eine eigene Ebene, so baut der Browser im Klick-Bild nur die sichtbaren. Bild für Bild gleich. */
  const H = innerHeight;
  const gehen = (x, weg) => { const r = x.getBoundingClientRect(); if (r.bottom < 0 || r.top > H) { x.style.opacity = '0'; return; } x.animate([{ transform: 'none', opacity: 1 }, { transform: `translateY(${-dir * weg}px)`, opacity: 0 }], { duration: AUSZEIT, easing: AUS, fill: 'forwards' }); };
  [...el.children].forEach(c => { if (c.classList.contains('wkopf')) [...c.children].forEach(k => { if (!k.matches('.tabs, .wkb')) gehen(k, 24); }); else gehen(c, 32); });
  el.__raus = true;   /* gleitet hinaus (nur ein Merker, keine Klasse: eine Klasse an #ansicht liess den Browser alle Stücke neu berechnen) */
  GEIST = el;
  return dir;
}
/* das alte Kopffoto bleibt liegen, bis das neue ganz eingeblendet ist (Auftritt des Fotos 1,8 s): kein dunkles Loch beim Wechsel */
function fotoUeber(alt) {
  const k = $('#ansicht > .wkopf'), neu = k && k.querySelector(':scope > .wkb');
  if (!alt || !neu || alt.getAttribute('src') === neu.getAttribute('src')) return;
  alt.classList.add('wkb-alt'); alt.removeAttribute('fetchpriority'); alt.setAttribute('aria-hidden', 'true');
  k.insertBefore(alt, neu);
  setTimeout(() => alt.remove(), 2700);
}
/* Robert 06.12.2026, 00:05 (Safari): der alte Bereich ist weg, bevor der neue kommt, nie zwei übereinander; der Klick antwortet sofort (Gold, Abflug),
   der neue Bereich spielt danach seine vollen Auftritte (registre.css, look.css), aus der Richtung des Klicks (--rg-dir) */
const AUSZEIT = 160;   /* die alte Ansicht blendet in 160 ms aus, der Klick antwortet sofort (TEMPO.md 06.12.2026) */
let WECHSEL = 0, AUS_ENDE = 0;
function reiterGold(ziel) {   /* sofort, im ersten Bild: .an auf den neuen Reiter, die Masse fliesst (die neue Leiste übernimmt den Flug mit demselben Namen) */
  const t = $('#ansicht .wkopf .tabs'); if (!t) return;
  const neu = t.querySelector(`:scope > [data-gehe="${ziel}"]`); if (!neu) return;
  t.querySelectorAll(':scope > .an').forEach(a => { a.classList.remove('an'); a.removeAttribute('aria-current'); });
  neu.classList.add('an'); neu.setAttribute('aria-current', 'page');
  goldTropfen(t, ':scope > .an', 'registre-tabs-1');
}
/* Kopffotos der Bereiche: nach dem Laden nur in den Zwischenspeicher des Browsers geholt, nicht entschlüsselt (Rest-Prüfung 09.12.2026, registre-F38: acht Fotos
   1200×1600 entschlüsselt hielten über 60 MB). Entschlüsselt wird erst bei Absicht (vorEntschluesseln unten). */
function fotosVorladen() {
  const los = () => Object.values(BUEHNE).forEach(([b]) => { const i = new Image(); i.decoding = 'async'; i.src = `../../assets/bild/${b}-1200.webp`; });
  if (document.documentElement.classList.contains('auftakt')) addEventListener('load', () => setTimeout(los, 600), { once: true }); else setTimeout(los, 600);
}
/* Flüssig (FLUESSIG.md): die Bilder der nächsten Ansicht (Kopffoto, Zahlen-Fotos, Orte, Länder, Seiten, Geräte) sind entschlüsselt, bevor man hinwechselt.
   Rest-Prüfung 09.12.2026, registre-F38, F21: nicht mehr alle acht Ansichten nach jedem Laden (alle Kopffotos und alle Bilder blieben für immer im Speicher,
   das Bauen der acht Ansichten lief beim Start als lange Aufgaben), sondern nur die Ansicht, auf die der Zeiger 120 ms zeigt, die den Fokus hat oder gedrückt wird
   (wie der Werkzeugwechsel, gemeinsam-F11). Der Speicher hält nur die Bilder dieser einen Ansicht; neue Zahlen leeren ihn. Bilder mit loading="lazy" nicht. */
const VOR_BILD = new Map();
let VOR_K = '', VOR_UHR = 0;
function vorNeu() { VOR_K = ''; VOR_BILD.clear(); }
function vorEntschluesseln(v) {
  const fs = { start, besuche, herkunft, zeit, seiten, verlauf, buchung, zaehlung }, f = fs[v];
  if (!f || !S.d || v === S.ansicht || v === VOR_K) return;
  VOR_K = v; VOR_BILD.clear();
  const ruhe = cb => (window.requestIdleCallback ? requestIdleCallback(cb, { timeout: 250 }) : setTimeout(cb, 30));
  ruhe(() => {
    if (VOR_K !== v || !S.d) return;
    const a = S.ansicht, w = S.wahl, z = Object.assign({}, ZUG); let html = '';
    try { S.ansicht = v; html = f(); } catch (e) { html = ''; } finally { S.ansicht = a; S.wahl = w; ZUG = z; }
    const t = document.createElement('template'); t.innerHTML = html;   /* Vorlage: nichts lädt, nichts läuft */
    t.content.querySelectorAll('img[src]:not([loading="lazy"])').forEach(i => {
      const src = i.getAttribute('src'), ss = i.getAttribute('srcset') || '', key = src + '|' + ss; if (VOR_BILD.has(key)) return;
      const b = new Image(); if (ss) { b.sizes = i.getAttribute('sizes') || ''; b.srcset = ss; } b.src = src;
      VOR_BILD.set(key, b); if (b.decode) b.decode().catch(() => {});
    });
  });
}
['pointerover', 'focusin', 'pointerdown', 'touchstart'].forEach(typ => document.addEventListener(typ, e => {
  const g = e.target && e.target.closest && e.target.closest('[data-gehe]'); if (!g || g.dataset.wahl !== undefined) return;
  clearTimeout(VOR_UHR);
  if (typ === 'pointerover') VOR_UHR = setTimeout(() => vorEntschluesseln(g.dataset.gehe), 120); else vorEntschluesseln(g.dataset.gehe);
}, { capture: true, passive: true }));
/* ---------- Knopfleiste wechseln ohne Springen (Robert 05.12.2026: «zwischen den Tabs hin und her zu wechseln, das muss noch viel flüssiger … diese
   verschiedenen Höhen … mega nervig») ----------
   Zeitraum (7/30/90 days) und Filter zeichnen die Ansicht neu. weich() legt das stille Bild des alten Inhalts darüber (Geist wie beim Bereichswechsel) und
   vergleicht Stück für Stück: Was gleich geblieben ist, steht still und gleitet höchstens an seinen neuen Platz; was sich geändert hat, blendet im Takt des
   Goldes über (alt aus 0–380 ms, neu ein 140–640 ms). Die Knopfleisten selbst und ihr Gold stehen still, das Gold fliesst (goldtropfen.js, 640 ms).
   Die Höhe der Ansicht gleitet in 640 ms vom alten zum neuen Wert (Rand unten), darum springt nichts darunter. */
const TAKT = { duration: 640, easing: 'cubic-bezier(.37,0,.63,1)' };
const KNOPFLEISTE = '.tabs, .mulde, .seg, .wahl3';
let BLENDE = null;
function raumJetzt(el) { return el.offsetHeight + (parseFloat(getComputedStyle(el).marginBottom) || 0); }
/* Flüssig (FLUESSIG.md): die Höhe gleitet wie bisher in 640 ms, aber über transform der Leiste darunter statt über margin (margin rechnete in jedem Bild
   die ganze Seite neu); was unter der Ansicht steht, startet am alten Platz und gleitet an den neuen */
function gleite(el, h0) {
  const unten = $('#leiste');
  if (RUHIG.matches || !el || !unten || !unten.animate) return;
  if (el.__gleit) { el.__gleit.cancel(); el.__gleit = null; }
  const d = h0 - el.offsetHeight; if (Math.abs(d) < 2) return;
  const a = unten.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], TAKT); el.__gleit = a;
  const fertig = () => { if (el.__gleit === a) el.__gleit = null; }; a.finished.then(fertig, fertig);
}
/* gleich geblieben: gleicher Text, gleiche Bilder, gleiche Masse (Balken). Erst der Text (schnell, unterscheidet fast immer), Bilder und Masse nur bei gleichem Text */
function gleich(a, b) {
  if (a.tagName !== b.tagName || a.textContent.replace(/\s+/g, ' ') !== b.textContent.replace(/\s+/g, ' ')) return false;
  const rest = n => [...n.querySelectorAll('img')].map(i => i.getAttribute('src')).join(',')
    + '|' + [...n.querySelectorAll('[style]')].map(x => x.getAttribute('style').replace(/--[\w-]+\s*:[^;]*;?/g, '').trim()).join(';');   /* Staffelwerte (--i, --w) zählen nicht */
  return rest(a) === rest(b);
}
/* Prüfung 07.12.2026, registre-F27, F18: das stille Bild ist der alte Inhalt selbst (verschoben, nicht kopiert: bis 400 Besuchskarten mit Bildern wurden
   im Klick verdoppelt). Gemessen werden nur die Stücke, die beim Paaren gebraucht werden (oberste Ebene und die Träger der Knopfleisten), nicht mehr jeder
   Knoten bis zur fünften Ebene; erst alles messen, dann alle Bewegungen starten. Was gleich bleibt, was überblendet und wie weit etwas gleitet, wie bisher. */
function weich(neuZeichnen) {
  const el = $('#ansicht');
  if (RUHIG.matches || !el || !el.animate || !el.firstElementChild) { neuZeichnen(); return; }
  if (BLENDE) { BLENDE.remove(); BLENDE = null; }
  const h0 = raumJetzt(el), q = el.getBoundingClientRect(), altLage = [...el.children].map(c => c.getBoundingClientRect());
  const lage = new Map();
  (function miss(o, t) { [...o.children].forEach(c => { if (c.classList.contains('wkb-alt') || c.matches(KNOPFLEISTE)) return; lage.set(c, c.getBoundingClientRect());
    if (t < 6 && c.querySelector(KNOPFLEISTE)) miss(c, t + 1); }); })(el, 0);
  const g = el.cloneNode(false);
  g.append(...el.childNodes);
  neuZeichnen();
  g.removeAttribute('id'); g.removeAttribute('aria-live'); g.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'));
  g.className = 'wx-geist wx-blende'; g.setAttribute('aria-hidden', 'true'); g.inert = true;
  g.style.cssText = `position:fixed;left:${q.left}px;top:${q.top}px;width:${q.width}px;margin:0;z-index:3;pointer-events:none`;
  const tun = [];   /* [art, neues Stück, altes Stück]: aus · ein · steht · gleitet */
  (function paar(n, a, t) {
    /* das alte Kopffoto (.wkb-alt, liegt nach einem Bereichswechsel noch 2,7 s in der Kopfkarte) zählt beim Paaren nicht mit: sonst verschob es die Reihe um eins,
       und der Kopftext samt Zeitraum-Gold glitt vom Platz des Fotos herein (Goldtropfen-Prüfung 06.12.2026, 477 px). Im stillen Bild bleibt es unsichtbar. */
    const nk = [...n.children].filter(x => !x.classList.contains('wkb-alt')), ak = [...a.children].filter(x => { if (!x.classList.contains('wkb-alt')) return true; x.style.visibility = 'hidden'; return false; });
    nk.forEach((c, i) => {
      const o = ak[i];
      if (c.matches(KNOPFLEISTE)) { if (o) o.style.visibility = 'hidden'; return; }   /* die Leiste steht, ihr Gold fliesst */
      if (o && t < 6 && c.querySelector(KNOPFLEISTE) && o.querySelector(KNOPFLEISTE)) { o.classList.add('wx-traeger'); paar(c, o, t + 1); return; }
      if (o && gleich(o, c)) { o.style.visibility = 'hidden'; tun.push(['steht', c, o]); return; }
      if (o) tun.push(['aus', c, o]);   /* der neue beginnt, wo der alte stand, und gleitet an seinen Platz: nie doppelt versetzt */
      tun.push(['ein', c, null]);
    });
    ak.slice(nk.length).forEach(o => tun.push(['aus', null, o]));
  })(el, g, 0);
  const neuLage = new Map(tun.filter(x => x[0] !== 'ein' && x[1]).map(x => [x[1], x[1].getBoundingClientRect()]));   /* alles messen, bevor sich etwas bewegt */
  const an = [];
  const rueck = (c, alt) => { const b = neuLage.get(c); if (!alt || !b) return; const dx = alt.left - b.left, dy = alt.top - b.top;
    if (Math.abs(dx) > 1 || Math.abs(dy) > 1) c.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], TAKT); };
  tun.forEach(([art, c, o]) => {
    if (art === 'steht') { c.getAnimations({ subtree: true }).forEach(x => { if (window.CSSAnimation && x instanceof CSSAnimation) x.finish(); }); rueck(c, lage.get(o)); }   /* Unverändertes spielt seinen Auftritt nicht noch einmal */
    else if (art === 'aus') { an.push(o.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: 'ease-in', fill: 'forwards' })); if (c) rueck(c, lage.get(o)); }
    else c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 440, delay: 200, easing: 'ease-out', fill: 'backwards' });   /* erst, wenn das alte weg ist */
  });
  /* jedes Stück des stillen Bilds steht genau, wo es stand (gemessen vor dem Neuzeichnen): nur schreiben, nicht noch einmal messen (registre-F27) */
  [...g.children].forEach((c, i) => { const a = altLage[i]; if (!a) return; c.style.position = 'absolute'; c.style.left = (a.left - q.left) + 'px'; c.style.top = (a.top - q.top) + 'px'; c.style.width = a.width + 'px'; c.style.margin = '0'; });
  /* Nachprüfung 08.12.2026 (registre-F18): Stücke des stillen Bilds, die ohnehin unsichtbar stehen (gleich geblieben, Knopfleisten), kommen gar nicht erst mit
     auf die Seite; jedes eingesetzte Stück musste der Browser im Wechselbild neu berechnen. Alle anderen stehen absolut, ihre Lage ändert sich nicht. */
  [...g.children].forEach(c => { if (c.style.visibility === 'hidden') c.remove(); });
  gleite(el, h0);   /* liest die neue Höhe, bevor das stille Bild eingesetzt ist */
  el.after(g); BLENDE = g;
  const weg = () => { if (BLENDE === g) BLENDE = null; g.remove(); };
  if (an.length) { Promise.all(an.map(x => x.finished)).then(weg, weg); setTimeout(weg, 3000); } else weg();
}
function gehe(ziel, wahl, ausVerlauf, oben) {
  if (!TITEL[ziel]) ziel = 'start';
  /* Besuch in der Liste wählen: nur die Karte rechts wechselt, die Seite bleibt, wo sie ist (Vorlage Grand Beau-Rivage, Robert 15.10.2026: «springe immer wieder nach oben») */
  const fach = $('#ansicht .detail');
  if (ziel === 'besuche' && S.ansicht === 'besuche' && wahl !== undefined && fach && S.d.besuche[+wahl]) {
    S.wahl = +wahl;
    $$('#ansicht .liste .besuch').forEach(a => { const an = +a.dataset.wahl === S.wahl; a.classList.toggle('aktiv', an); a.setAttribute('aria-pressed', an); });
    fach.innerHTML = detail(S.d.besuche[S.wahl]);
    $('#rand').classList.remove('auf');
    if (matchMedia('(max-width:1180px)').matches && fach.getBoundingClientRect().top < 0) window.scrollBy({ top: fach.getBoundingClientRect().top - 90, behavior: 'instant' });   /* schmal steht die Karte über der Liste */
    return;
  }
  const neu = ziel !== S.ansicht, vorher = S.ansicht, el0 = $('#ansicht');
  const laeuft = !!(el0 && el0.__raus && GEIST);   /* schnell weitergeklickt: der Abflug läuft noch, er wird nicht wiederholt */
  const hAlt = neu && el0 && !laeuft ? raumJetzt(el0) : (el0 && el0.__hAlt) || 0;
  if (neu) reiterGold(ziel);
  const dir = neu ? (laeuft ? (el0.__dir || 1) : abflug(vorher, ziel)) : 0;
  if (neu && dir && !laeuft) { AUS_ENDE = performance.now() + AUSZEIT; el0.__dir = dir; el0.__hAlt = hAlt; }
  S.ansicht = ziel;
  if (wahl !== undefined) {
    S.wahl = +wahl || 0;
    if (ziel === 'besuche' && S.filter !== 'alle' && !nachFilter().l.some(([, i]) => i === S.wahl)) {
      S.filter = 'alle';
      S.zeige = 40;
    }
  }
  /* Robert 05.12.2026: der Zurück-Knopf des Browsers führt in die vorherige Ansicht, nicht aus dem Werkzeug; jeder Wechsel der Ansicht ist darum ein Schritt im Verlauf */
  if (neu) { if (ausVerlauf) { if (WEGE.length && WEGE[WEGE.length - 1] === ziel) WEGE.pop(); else WEGE.push(vorher); } else WEGE.push(vorher); }
  if (!ausVerlauf && location.hash.slice(1) !== ziel) { if (neu) history.pushState(null, '', location.pathname + location.search + '#' + ziel); else history.replaceState(null, '', location.pathname + location.search + '#' + ziel); }
  rand();   /* Seitenleiste sofort: ihr Gold fliesst im selben Moment wie das der Reiter */
  $('#rand').classList.remove('auf');
  /* Robert 06.12.2026, 00:05: ein Klick auf einen Reiter scrollt die Seite nie; der neue Bereich kommt, wenn der alte hinaus ist */
  const nr = ++WECHSEL;
  const zeige = () => { if (nr !== WECHSEL) return; const el = $('#ansicht'); if (!el) return;
    const altFoto = neu && el.querySelector(':scope > .wkopf > .wkb:not(.wkb-alt)');
    GEIST = null;   /* der alte Bereich ist ausgeglitten: zeichne() ersetzt ihn, kein Bild, in dem alter und neuer Inhalt zugleich stehen */
    el.__raus = false; el.style.setProperty('--rg-dir', dir < 0 ? -1 : 1);
    /* Unterpunkt der Seitenleiste (FLUESSIG.md Punkt 2, Robert 06.12.2026): die neue Ansicht beginnt oben auf der Seite. Der Sprung geschieht hier,
       zwischen dem Ausblenden der alten Ansicht und dem Einkommen der neuen, sofort (kein animiertes Scrollen): man sieht ihn nie. Die Seitenleiste steht fest
       im Fenster und bewegt sich nicht. Die Reiter im Kopf scrollen nie (oben = false). */
    if (oben && neu && scrollY > 0) { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); if (window.Wiederkehr && Wiederkehr.sprung) Wiederkehr.sprung(dir < 0 ? -1 : 1); }
    const fertig = VORBAU && VORBAU.nr === nr && VORBAU.k === S.ansicht ? VORBAU.frag : null; VORBAU = null;
    zeichne(false, fertig, () => { zurueckKnopf(); fotoUeber(altFoto); });
    if (neu && hAlt) gleite(el, hAlt);   /* die Höhe gleitet zum neuen Bereich, nichts darunter springt */
    el.__hAlt = 0; };
  /* registre-F22: eingesetzt wird ein Bild vor dem Ende des Ausblendens (die alte Ansicht steht dann noch mit etwa 10 % Deckung), damit kein leeres Bild dazwischen liegt */
  if (neu && dir) { setTimeout(zeige, Math.max(0, AUS_ENDE - performance.now() - 16)); requestAnimationFrame(() => setTimeout(() => vorbau(nr), 0)); } else zeige();
}
/* Flüssig (FLUESSIG.md): die neue Ansicht wird gebaut, während die alte hinausgleitet (nach dem Klickbild, als Vorlage ausserhalb der Seite);
   im Wechselbild wird sie nur noch eingesetzt. Inhalt und Zähler genau wie beim Zeichnen im Wechselbild. */
let VORBAU = null;
function vorbau(nr) {
  if (nr !== WECHSEL) return;
  const f = { besuche, herkunft, zeit, seiten, verlauf, buchung, zaehlung }[S.ansicht] || start;
  const t = document.createElement('template'); t.innerHTML = f();
  VORBAU = { nr, k: S.ansicht, frag: t.content };
}
let GELADEN = Date.now(), LADE_TAGE = null;
const LADE_FEHLER = NAME + ' cannot be loaded right now';
async function frisch(sagen = false, sanft = false, zielBeispiel = S.beispiel, tage = S.tage) {
  const nr = ++LADE;
  LADE_TAGE = tage;
  try {
    const vorherBeispiel = S.beispiel;
    if (await lade(nr, zielBeispiel, tage) === ALT) return false;
    const D0 = S.d;
    VORBAU = null;
    if (S.beispiel !== vorherBeispiel || S.tage !== tage) { S.wahl = 0; S.zeige = 40; }
    S.tage = tage;
    if (S.wahl >= S.d.besuche.length) S.wahl = 0;
    /* registre-F18 (Robert 09.12.2026 über den Oberchat: «nimm die Bewegung dort heraus»): Zeitraum ohne Überblenden (weich() kopierte und vermass die ganze
       Ansicht im Klickbild, gedrosselt 174 ms). Die Zahlen kommen in einem Bild, das Zeichnen im nächsten; das Bild im Stillstand bleibt gleich. */
    const zeichnen = !GEIST;
    const wechsel = WECHSEL;
    rand(); leiste();
    if (sanft && zeichnen) { staffelMessen();   /* Seitenleiste und Kennzeile im Bild der Antwort, die Ansicht im nächsten */
      { const f = { besuche, herkunft, zeit, seiten, verlauf, buchung, zaehlung }[S.ansicht] || start, t = document.createElement('template'); t.innerHTML = f(); STAFFEL_VOR = { a: S.ansicht, t };   /* der Bau der Ansicht (Text und Zerlegen) auch schon hier */ }
      await new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));
      if (S.d === D0 && wechsel === WECHSEL) { GOLD_STILL = true; try { zeichne(true); } finally { GOLD_STILL = false; } }
    } else if (zeichnen) zeichne();
    if (nr !== LADE) return false;
    vorNeu(); GELADEN = Date.now();
    meldungWeg(LADE_FEHLER);
    if (sagen) quit('Reloaded', '', false, 2500);
    return true;
  } catch (e) {
    if (nr !== LADE) return false;
    quit(LADE_FEHLER, e.message, true, 0);
    return false;
  } finally {
    if (nr === LADE) LADE_TAGE = null;
  }
}
function beispielAdresse(an) {
  const url = new URL(location.href);
  url.searchParams.delete(an ? 'echt' : 'beispiel');
  url.searchParams.set(an ? 'beispiel' : 'echt', '1');
  url.hash = S.ansicht;
  history.replaceState(null, '', url);
}
async function beispiel(an) {
  if (await frisch(false, false, an) && S.beispiel === an) beispielAdresse(an);
}

/* ---------- Datenexport (Website-Bau-Master 9d Punkt 21, Prüfung 16.10.2026): alle Besuche des Zeitraums als Tabelle, ohne uns ----------
   Echte Werte: der Dienst gibt alle Besuche des Zeitraums heraus (?export=1), nicht nur die neuesten 400 (lokal registre.py ausfuhr, online zaehlung.js).
   Testdaten: was die Liste zeigt, im Dateinamen und in der ersten Spalte als Testdaten gekennzeichnet. Nur Angaben, die das Besucherbuch ohnehin zeigt: kein Name, keine Adresse, kein Kürzel. */
function zelle(x) {
  let t = String(x == null ? '' : x);
  if (/^[=+\-@\t\r]/.test(t)) t = "'" + t;   /* keine Formeln in Excel (CSV-Einschleusung) */
  return /[";\r\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t;
}
function tabelle(liste, bsp) {
  /* TIDE: die Tabelle ist deutsch. Feste Wörter laufen durch die Wortliste des Hauses (window.HAUS_T, _schicht/sprache.js), Länder und Seiten sind schon deutsch */
  const T = t => (window.HAUS_T ? window.HAUS_T(String(t)) : String(t));
  const kopf = ['Kind', 'Day', 'Time', 'Country', 'Town', 'Region', 'Device', 'Browser language', 'Came from', 'Stayed (seconds)', 'Pages', 'Path through the website']
    .concat(REIHE.map(k => EREIGNIS[k])).map(T);
  const hat = (b, e) => T(b.weg.some(x => (x.e || []).includes(e)) ? 'yes' : 'no');
  const zeilen = liste.map(b => [T(bsp ? 'Test data' : 'Visit'), b.tag, b.z, land(b.l), b.o, b.r, T(GERAET[b.g] || b.g), T(SPRACHE[b.sp] || b.sp), T(b.h), b.dauer, b.seiten,
    b.weg.map(x => seite(x.s) + ' (' + x.sek + ' s)').join(' > ')].concat(REIHE.map(k => hat(b, k))));
  return '\ufeff' + [kopf].concat(zeilen).map(z => z.map(zelle).join(';')).join('\r\n') + '\r\n';
}
/* registre-F44: während des Abrufs ist der Knopf gesperrt und zeigt den Lauf (aria-busy), ein zweiter Klick lädt nichts ein zweites Mal */
let SICHERT = false;
function sichertZeigen() { const k = $('#l-export'); if (!k) return; k.disabled = SICHERT; if (SICHERT) k.setAttribute('aria-busy', 'true'); else k.removeAttribute('aria-busy'); }
async function sichern() {
  if (SICHERT) return;
  SICHERT = true; sichertZeigen();
  const d = S.d, bsp = !!d.beispiel, ablage = S.ablage, uhrzeit = S.uhr;
  try {
    let liste = d.besuche;
    if (!bsp && !d.leer) {
      const r = await fetch('../../api/registre?export=1&tage=' + d.tage, { cache: 'no-store' }).catch(() => null);
      if (!r) throw new Error('The server does not answer.');
      const x = await r.json().catch(() => ({}));
      if (!r.ok || !Array.isArray(x?.besuche)) throw new Error(String(x?.fehler || 'The server did not hand out the visits (' + r.status + ').').replace(/^[A-ZÄÖÜ]+ · /, ''));
      if (x.bis !== d.bis || x.von !== d.von) throw new Error('The period has changed. Reload the visits and save the table again.');
      liste = x.besuche;
    }
    /* registre-F06 (Robert 08.12.2026): auch mit Testdaten alle Besuche des gewählten Zeitraums, nicht nur die neuesten der Liste. beispiel/alle.json trägt jeden
       Beispielbesuch der 90 Tage; Tage auf heute geschoben wie in ablageLaden, heute nur bis zur Uhrzeit, auf die gekürzt wurde (S.uhr), wie die Zahlen. */
    if (bsp && ablage && d.summe.besuche > liste.length) {
      const r = await fetch('beispiel/alle.json', { cache: 'no-cache' }).catch(() => null);
      const x = r && r.ok ? await r.json().catch(() => null) : null;
      if (!x || !Array.isArray(x.besuche) || !/^\d{4}-\d{2}-\d{2}$/.test(x.bis))
        throw new Error('Die vollständigen Beispielzahlen sind gerade nicht verfügbar.');
      const um = Math.round((new Date(d.bis + 'T12:00:00Z') - new Date(x.bis + 'T12:00:00Z')) / 864e5);
      liste = x.besuche.map(b => Object.assign({}, b, { tag: um ? schiebe(b.tag, um) : b.tag }))
        .filter(b => b.tag >= d.von && b.tag <= d.bis && !(b.tag === d.bis && uhrzeit && (b.zs || b.z + ':00') > uhrzeit));
      if (liste.length !== d.summe.besuche) throw new Error('Die vollständigen Beispielzahlen sind gerade nicht verfügbar.');
    }
    const name = 'besucherbuch-tide-' + d.von + '-bis-' + d.bis + (bsp ? '-beispielzahlen' : '') + '.csv';
    const url = URL.createObjectURL(new Blob([tabelle(liste, bsp)], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    meldungWeg('The table could not be saved');
    quit('Saved as table', name + ' · ' + mal(liste.length, 'one visit', 'visits') + (bsp ? ' · test data' : ''));
  } catch (e) { quit('The table could not be saved', e.message, true, 0); }
  finally { SICHERT = false; sichertZeigen(); }
}

/* ---------- Bausteine ---------- */
function balken(liste, name, klein, gesamt) {   /* Rangliste: Name, Balken, Zahl, Anteil. Der Balken wächst nur über transform. */
  if (!liste.length) return '<p class="nichts">Nothing counted yet.</p>';
  /* Anteil an allen Besuchen (bzw. allen Aufrufen), nicht nur an den gezeigten Plätzen (Prüfung 16.10.2026: «Schweiz 57 %» neben «Aus der Schweiz 47 %») */
  const max = Math.max(1, ...liste.map(x => x.n)), ges = gesamt || liste.reduce((a, x) => a + x.n, 0) || 1;
  return `<ol class="rang">${liste.map((x, i) => `<li style="--i:${i}"><span class="rang__n">${name(x)}${klein ? `<small>${klein(x)}</small>` : ''}</span>
    <span class="rang__b"><i style="--w:${Math.max(.02, x.n / max).toFixed(3)}"></i></span><b>${n(x.n)}</b><em>${Math.round(100 * x.n / ges)}%</em></li>`).join('')}</ol>`;
}
function vergleich(jetzt, vorher, umgekehrt) {
  if (jetzt == null || !vorher) return '<small class="vgl">&nbsp;</small>';
  const p = Math.round(100 * (jetzt - vorher) / vorher);
  if (!p) return '<small class="vgl">same as before</small>';
  const gut = umgekehrt ? p < 0 : p > 0;
  return `<small class="vgl ${gut ? 'gut' : 'weniger'}">${p > 0 ? SYM.hoch : SYM.runter}${p > 0 ? '+' : '−'}${Math.abs(p)}% on before</small>`;
}
function saeulen(werte, beschrift, tip, klasse = '', vorher) {
  const max = Math.max(1, ...werte, ...(vorher || []));
  /* Prüfung 5, Abweichung 1: am Handy lagen «18 Nov» und «23 Nov» übereinander. Jede zweite Marke, vom heutigen Tag aus gezählt, trägt .zw;
     registre.css blendet sie am Handy aus, die heutige Marke bleibt immer stehen. */
  const marken = werte.map((z, i) => beschrift(i)), nr = [];
  for (let i = marken.length - 1, k = 0; i >= 0; i--) if (marken[i]) nr[i] = k++;
  return `<div class="saeulen ${klasse}" style="--n:${werte.length}" role="img" aria-label="${esc(tip.label)}">
    ${werte.map((z, i) => {
      const position = (i + .5) * 100 / werte.length;
      return `<div class="s" style="--i:${Math.round(i * 30 / werte.length)};--tipp-pos:${position.toFixed(3)}cqw" data-t="${esc(tip(i, z))}">${vorher ? `<u style="--h:${(vorher[i] / max).toFixed(3)}"></u>` : ''}<i style="--h:${z ? Math.max(.025, z / max).toFixed(3) : 0}"></i>${marken[i] ? `<span${nr[i] % 2 ? ' class="zw"' : ''}>${marken[i]}</span>` : ''}</div>`;
    }).join('')}
  </div>`;
}
/* Robert 28.11.2026: die Karte eines Besuchs zeigt den Ort, aus dem der Gast kam (look/ort/), sonst sein Land (look/land/), nicht ein Foto des Hauses */
function besuchBild(b) {
  const s = slug(b.o) + '-' + String(b.l || '').toLowerCase(), l = String(b.l || '');
  /* Orte mit vielen Gästen haben mehrere Bilder (ORT_VAR), die sich in einer Liste abwechseln. 
     TIDE: jedes Orts- und Länderbild höchstens einmal je Ansicht (nie zweimal in einer Reihe); ist es schon da, steht ein Foto
     der Ankunftsseite (fbild). ZUG zählt je Ansicht. */
  const kand = [];
  if (b.o && ORT_BILD.has(s)) { const v = ORT_VAR[s] || 1, k = 'ort:' + s, z = ZUG[k] || 0; ZUG[k] = z + 1;
    for (let i = 0; i < v; i++) { const j = (z + i) % v; kand.push('look/ort/' + s + (j ? '-' + (j + 1) : '') + '.webp'); } }
  if (LAND_BILD.has(l)) kand.push('look/land/' + l.toLowerCase() + '.webp');
  const src = kand.find(x => !ZUG['b:' + x]);
  if (src) ZUG['b:' + src] = (ZUG['b:' + src] || 0) + 1;
  return src ? `<img class="sbild" src="${src}"${sset(src, 120)} alt="" width="56" height="42" loading="lazy" decoding="async">` : fbild(b.weg && b.weg[0] ? b.weg[0].s : '');
}
function karteBesuch(b, i, aktiv) {
  const hat = e => b.weg.some(x => (x.e || []).includes(e));
  const marke = b.buchung ? (hat('anruf') ? 'Asked for a room' : 'Asked for a table') : tx(GERAET[b.g] || b.g || '');
  /* Tor 6 Fund 31 (30.10.2026): Seiten und Dauer sind zwei Teile; der Trenner «·» gehört zum zweiten und wird am Zeilenanfang abgeschnitten (culinarium.css),
     steht also nie am Anfang oder Ende einer Zeile. Das Etikett «Bar · Dirty Chicken» steht in schmalen Karten zweizeilig. */
  /* Demo-Check 21.10.2026: die Zeile unter dem Ort bricht nur zwischen Uhrzeit, Seiten und Dauer um, nie mitten in «5 Min. 28 Sek.» (culinarium.css lässt sie umbrechen statt kürzen) */
  return `<button class="besuch rg-a${b.buchung ? ' gold' : ''}${aktiv ? ' aktiv' : ''}" type="button" data-gehe="besuche" data-wahl="${i}" aria-pressed="${aktiv}">
    <span class="besuch__b">${besuchBild(b)}<span class="besuch__l">${esc(/^[A-Za-z]{2,3}$/.test(b.l || '') ? b.l : '–')}</span></span>
    <span class="besuch__n"><b data-sprache-nicht>${zusammen(ort(b))}</b><small><i class="besuch__w">${esc(tagWort(b.tag) + ', ' + uhr(b.z)).replace(/ /g, '\u00a0')}</i><i class="besuch__t"> · </i><i class="besuch__r">${[mal(b.seiten, 'one page', 'pages')].concat(b.dauer ? [dauer(b.dauer, true)] : []).map(x => `<i class="besuch__s">${esc(x).replace(/ /g, '\u00a0')}</i>`).join('')}</i></small></span>
    <span class="besuch__z">${marke}<small>${tx(SPRACHE[b.sp] || b.sp)}</small></span></button>`;
}
const LEER_SATZ = () => 'No visits in the last ' + n(S.d ? S.d.tage : S.tage) + ' days';
const LEER_TEXT = 'There are no visit figures for this period.';
function leer() {   /* leere Ansicht: das Foto mit dem Satz wie die Länderkarte der Vorlage, darunter die Erklärung und «Show test data» */
  const [bild] = BUEHNE[S.ansicht] || BUEHNE.start, foto = bild === 'b19' ? 'b24' : 'b19';
  return `<section class="wdt p vleer leer-blatt"><div class="mono">${ic('besuch', 'mi')}${esc(NAME + ' · ' + (TITEL[S.ansicht] || ''))}</div>
    <div class="karte"><img src="../../assets/bild/${foto}-800.webp" alt="" decoding="sync"><span>${esc(LEER_SATZ())}</span></div>
    <p>${LEER_TEXT}</p>
    ${S.ohneBsp ? '' : `<div class="wr">${wk('Show test data', 'auge', 'data-bsp')}</div>`}</section>`;
}


/* ---------- Ansichten ---------- */
/* Bereichswechsel (Robert 05.12.2026: «der soll stets auf der Höhe bleiben», «nicht so … hoch und runter und wackeln»): Kopfkarte, Reiter und Zeitraum
   stehen still, der Goldknopf gleitet nur zur Seite; der Titel steigt nicht Wort für Wort, der neue Text blendet ruhig ein (.wx-text, nur Deckkraft). */
let ZULETZT = null;
function zeichne(ruhig, fertig, davor) {
  const el = $('#ansicht');
  const aktiv = document.activeElement;
  const fokus = aktiv?.closest('.tabs .tab, [data-tage], [data-filter]');
  const fokusGruppe = fokus?.closest('.tabs, .zeitraum, .wahl3--filter');
  const fokusIndex = fokusGruppe && $$('.tabs, .zeitraum, .wahl3--filter', el).indexOf(fokusGruppe);
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches && 'IntersectionObserver' in window) wkAlle();
  wkLage();
  const f = { besuche, herkunft, zeit, seiten, verlauf, buchung, zaehlung }[S.ansicht] || start;
  if (!ruhig) { STAFFEL_WEGE = null; STAFFEL_VOR = null; }
  if (fertig) el.replaceChildren(fertig);   /* fertig: schon während des Abflugs gebaut (vorbau) */
  else if (ruhig && GOLD_STILL && STAFFEL_WEGE) {   /* registre-F18 Runde 3: stilles Neuzeichnen behält jeden Abschnitt, dessen Bau gleich bleibt (Kopfkarte, Hinweis), samt Stil und Bild */
    const t = STAFFEL_VOR && STAFFEL_VOR.a === S.ansicht ? STAFFEL_VOR.t : document.createElement('template'); if (t !== (STAFFEL_VOR && STAFFEL_VOR.t)) t.innerHTML = f(); STAFFEL_VOR = null; const alt = [...el.children];
    [...t.content.children].forEach((c, i) => { const a = alt[i]; if (a && bauTausch(a, c, 0)) c.replaceWith(a); else bauMerke(c, 0); });
    el.replaceChildren(t.content);
  } else { el.innerHTML = f(); [...el.children].forEach(c => bauMerke(c, 0)); }
  /* registre-F18 Runde 3 (09.12.2026): beim stillen Neuzeichnen (Zeitraum, Filter) wird erst gebaut, was im Fenster steht; jeder Abschnitt darunter kommt
     in den Bildern danach dazu, einer je Bild. Gemessen wird an der alten Ansicht (gleicher Aufbau), daher bleibt das Fenster voll und der Blick still. */
  const staffel = ruhig && GOLD_STILL && !fertig ? STAFFEL_WEGE : null, lauf = ++STAFFEL_LAUF; STAFFEL_WEGE = null;
  if (staffel && staffel.length) { const spaet = staffel.map(w => w.reduce((x, k) => x && x.children[k], el)).filter(Boolean), tief = new Set(spaet.filter(c => c.parentElement !== el));
    spaet.forEach(c => { c.style.display = 'none'; });
    const weiter = () => { if (lauf !== STAFFEL_LAUF) { spaet.forEach(c => { c.style.display = ''; }); return; }
      let z = 0; while (spaet.length && z < 8) { const c = spaet[0]; if (z && !tief.has(c)) break; spaet.shift(); z = tief.has(c) ? z + 1 : 8; c.style.display = '';   /* je Bild ein Abschnitt oder acht Einträge einer Liste */
        if (c.querySelector('.tabs, .seg.zeitraum, .wahl3--filter')) { GOLD_STILL = true; try { mulden(c); } finally { GOLD_STILL = false; } } }
      if (spaet.length) requestAnimationFrame(weiter); };
    requestAnimationFrame(() => requestAnimationFrame(weiter)); }   /* zwei Bilder: ein rAF aus dieser Aufgabe liefe noch vor dem ersten Malen */
  const wechsel = ZULETZT !== null && ZULETZT !== S.ansicht; ZULETZT = S.ansicht;
  /* Auftritt (Robert 05.12.2026, Vorlage Sticker editor auftritt.js): jeder Bereich spielt ihn einmal, beim ersten Zeigen; ein schon gezeigter Bereich
     steht beim Zurückwechseln still (kein Hereinschweben, kein Hochzählen), dort blendet nur der Text der Kopfkarte ruhig ein */
  const erst = !ruhig;   /* Robert 06.12.2026: jeder Bereich spielt seine Auftritte bei jedem Besuch, auch zurück zur Übersicht */
  el.toggleAttribute('data-wo-zl-nie', !erst);
  if (erst) auftritt(el); else if (wechsel) $$('.wkopf .wki', el).forEach(w => w.classList.add('wx-text'));
  /* registre-F22: beim Wechsel der Ansicht beginnt der Auftritt der Kopfkarte im Bild, in dem sie eingesetzt wird, nicht erst nach der ersten Meldung des
     Beobachters (ein Bild später); sonst stand nach dem Ausblenden der alten Ansicht kurz nur Foto und Reiterreihe da. Der Beobachter bestätigt danach nur. */
  if (erst && wechsel && WK_FD) $$('.wkopf[data-fd-z], .wkopf [data-fd-t], .wkopf [data-fd-a]', el).forEach((x, i) => {
    if (!x.hasAttribute('data-fd-a') && x.matches('.wkopf .wki h2')) x.style.setProperty('--i', 0);
    x.classList.add('da'); clearTimeout(x.__fdT); x.__fdT = setTimeout(() => x.classList.add('gespielt'), 2400 + Math.min(i, 6) * 110); });
  $$('[data-gehe]', el).forEach(b => b.onclick = e => { e.preventDefault(); gehe(b.dataset.gehe, b.dataset.wahl); });
  $$('[data-tage]', el).forEach(b => b.onclick = () => {
    const tage = +b.dataset.tage;
    if (tage !== (LADE_TAGE ?? S.tage)) frisch(false, true, S.beispiel, tage);
  });
  $$('[data-bsp]', el).forEach(b => b.onclick = () => beispiel(true));
  $$('[data-rundgang]', el).forEach(b => b.onclick = () => { if (window.rundgang) window.rundgang(); });
  $$('[data-sichern]', el).forEach(b => b.onclick = () => sichern());
  $$('[data-filter]', el).forEach(b => b.onclick = () => { if (S.filter === b.dataset.filter) return; staffelMessen(); S.filter = b.dataset.filter; S.wahl = -1; S.zeige = 40; GOLD_STILL = true; try { zeichne(true); } finally { GOLD_STILL = false; } });   /* registre-F18: Filter ohne Überblenden (Bewegung heraus, Robert 09.12.2026) */
  $$('[data-mehr]', el).forEach(b => b.onclick = () => mehrZeigen(b));
  $$('.raster', el).forEach(rasterTipp);
  $$('[data-raster]', el).forEach(b => b.onclick = () => { S.raster = b.dataset.raster; zeichne(); });
  document.title = (TITEL[S.ansicht] || NAME) + ' · ' + NAME + ' · ' + WO.haus.name;
  schweben(el, ruhig || !erst);
  if (davor) davor(); else zurueckKnopf();   /* registre-F03: «Back to …» steht nach jedem Neuzeichnen wieder in der Kennzeile (Zeitraum, Filter, Weitere) */
  if (fokusGruppe && fokusIndex >= 0 && document.activeElement !== fokus) {
    const gruppe = $$('.tabs, .zeitraum, .wahl3--filter', el)[fokusIndex];
    if (gruppe) for (const attribut of ['data-gehe', 'data-tage', 'data-filter']) {
      if (fokus.hasAttribute(attribut)) {
        $$('[' + attribut + ']', gruppe).find(k => k.getAttribute(attribut) === fokus.getAttribute(attribut))?.focus({ preventScroll: true });
        break;
      }
    }
  }
  /* Flüssig (FLUESSIG.md): erst alles schreiben, dann einmal messen. mulden() misst die Knopfleisten (Gold, Fotokante) und rechnet damit das Layout der
     neuen Ansicht genau einmal; vorher stand es vor schweben(), das danach Klassen und Werte schrieb und ein zweites Layout im selben Bild erzwang. */
  /* Rest-Prüfung 09.12.2026, registre-F21: beim Start (Seite noch verborgen, auftakt.js) misst mulden() erst im nächsten Bild, zusammen mit dem Layout, das der
     Browser für dieses Bild ohnehin rechnet; vorher erzwang das erste Messen des Goldknopfs das Layout der ganzen Ansicht im selben Zug wie das Bauen (eine
     lange Aufgabe von rund 150 ms, viermal gebremst). Beim Wechsel der Ansicht bleibt es im selben Bild (sonst stünde ein Bild lang kein Goldknopf). */
  /* Runde 2 (registre-F21): solange die Seite noch verborgen ist, misst mulden() in einer eigenen Aufgabe nach dem ersten Bild; Stil und Layout dieses Bilds
     sind dann schon gerechnet, das Messen kostet nur noch den Goldknopf (vorher eine Aufgabe von rund 60 ms, viermal gebremst, aus Bild und Messen zusammen). */
  if (MULDEN_SPAETER) { MULDEN_SPAETER = false; requestAnimationFrame(() => { const los = () => { if (el.isConnected) mulden(el); };
    if (document.documentElement.classList.contains('auftakt')) setTimeout(los, 0); else los(); }); }
  else mulden(el);
}
let MULDEN_SPAETER = false;
let STAFFEL_WEGE = null, STAFFEL_LAUF = 0, STAFFEL_VOR = null;
/* registre-F18: Bau jedes Abschnitts (und zwei Ebenen darunter) merken; beim stillen Neuzeichnen bleibt ein gleicher Teil stehen, ein Abschnitt mit gleichem
   Rahmen (Kopfkarte) bleibt und tauscht nur seine geänderten Kinder (Zeitraum-Leiste). bauTausch: true = alter Teil bleibt (ggf. innen ergänzt). */
const bauKopf = c => c.outerHTML.slice(0, c.outerHTML.indexOf('>') + 1);
function bauMerke(c, d) { c.__bau = c.outerHTML; c.__kopf = bauKopf(c); if (d < 2) [...c.children].forEach(k => bauMerke(k, d + 1)); }
function bauTausch(a, n, d) {
  const h = n.outerHTML; if (a.__bau === h) return true;
  if (d >= 2 || a.__kopf !== bauKopf(n) || a.children.length !== n.children.length || !a.__bau) return false;
  const ak = [...a.children], nk = [...n.children];
  if (ak.some(k => !k.__bau)) return false;
  if (a.childNodes.length !== a.children.length && a.__bau.replace(/<[^>]*>/g, '') !== h.replace(/<[^>]*>/g, '')) return false;   /* freier Text daneben geändert: ganz neu */
  ak.forEach((k, i) => { if (!bauTausch(k, nk[i], d + 1)) { bauMerke(nk[i], d + 1); k.replaceWith(nk[i]); } });
  a.__bau = h; return true;
}
/* registre-F18: Wege (Folge der Kind-Nummern ab #ansicht) zu allem, was vor dem stillen Neuzeichnen ganz unter dem Fensterrand steht; ein Abschnitt, der über
   den Rand reicht und viele Kinder hat (Besuchsliste), wird darin weiter aufgeteilt. Vor dem ersten Schreiben messen; die neue Ansicht hat denselben Aufbau. */
function staffelMessen() { const H = innerHeight, wege = [];
  const geh = (x, w, tiefe) => [...x.children].forEach((c, k) => { const q = c.getBoundingClientRect();
    if (q.top > H) wege.push(w.concat(k)); else if (q.bottom > H && tiefe < 3 && c.children.length >= 2) geh(c, w.concat(k), tiefe + 1); });
  geh($('#ansicht'), [], 0); STAFFEL_WEGE = wege; }
/* Auftritt beim ersten Zeigen eines Bereichs (Vorlage Sticker editor auftritt.js/auftritt.css, Robert 05.12.2026: «hochzoomen, fliegen und reinrollen der
   Texte»): Titel der Kopfkarte und Abschnittstitel rollen Wort für Wort aus einer Maske hoch (70 ms), Zeile über dem Titel, Satz, Stand und die beiden Knöpfe
   steigen gestaffelt herauf, das Kopffoto zoomt von 1,08 auf 1. Reiterleiste, Zeitraum und Goldknopf bewegen sich nie. Tafeln und Kacheln: schweben() unten. */
/* Wiederkehr (Vorlage laden/wiederkehr.js, ins Werkzeug kopiert; Robert 06.12.2026: «Ich will, dass es in beide Richtungen immer wieder passiert. Egal wie oft
   ich hoch oder runter scrolle. auf allen seiten.»): die Vorlage sagt, WANN ein Stück spielt (ab 15 % sichtbar, sehr hohe Stücke ab einem Viertel der
   Fensterhöhe), WANN es auf den Anfang zurückgeht (160 px jenseits des Rands, nichts flackert) und aus welcher Richtung es kommt (Richtung des Scrollens,
   Staffel in Scrollrichtung). Klassen, Keyframes und Werte bleiben die von Visitors. Beim ersten Zeigen einer Ansicht gilt, solange nicht gescrollt wurde,
   die Richtung des Klicks (von #ansicht geerbt). */
/* Flüssig (FLUESSIG.md): höchstens 8 Stücke beginnen ihren Auftritt im selben Bild, die übrigen im nächsten Bild (16 ms später, für das Auge gleichzeitig,
   ihre Staffel von 110 ms bleibt). Eine gemeinsame Schlange für Kopfkarte und Tafeln. */
const WK_SCHLANGE = []; let WK_BILD = 0, WK_ZAHL = 0;
function wkBild() {   /* neues Bild: wieder 8 frei, die Wartenden der Reihe nach */
  WK_BILD = 0; WK_ZAHL = 0;
  while (WK_SCHLANGE.length && WK_ZAHL < 8) { const [o, x, d, i] = WK_SCHLANGE.shift(); if (x.__wkWart) { x.__wkWart = false; WK_ZAHL++; o.an(x, d, i); } }
  if (WK_SCHLANGE.length || WK_ZAHL) WK_BILD = requestAnimationFrame(wkBild);
}
function wkGestaffelt(o) {
  return Object.assign({}, o, {
    an(x, d, i) {
      if (x.closest('.wkopf')) { o.an(x, d, i); return; }   /* die Kopfkarte (höchstens sieben Stücke) wartet nie in der Schlange: ihr Auftritt beginnt im ersten Bild der neuen Ansicht */
      if (WK_ZAHL < 8 && !WK_SCHLANGE.length) { WK_ZAHL++; o.an(x, d, i); } else { x.__wkWart = true; WK_SCHLANGE.push([o, x, d, i]); }
      if (!WK_BILD) WK_BILD = requestAnimationFrame(wkBild);
    },
    aus(x) { if (x.__wkWart) { x.__wkWart = false; return; } o.aus(x); }
  });
}
const WK = o => (window.Wiederkehr ? window.Wiederkehr(wkGestaffelt(o)) : { beobachte: x => o.an(x, 1, 0), lass() {} });   /* ohne Vorlage: alles spielt einmal sofort */
/* registre-F36: die Scroll-Lage wird einmal gelesen, bevor gezeichnet wird (zeichne, mehrZeigen); scrollY nach dem Schreiben zwang den Browser zu einem
   zusätzlichen Layout je Stück */
let WK_SY = null;
const wkLage = () => { WK_SY = scrollY; setTimeout(() => { WK_SY = null; }, 0); };
/* Rest-Prüfung 09.12.2026, registre-F21, F20: die Scroll-Lage wird in einem Beobachter-Aufruf nur einmal gelesen (syJetzt). Jedes weitere Lesen nach dem
   Setzen einer Klasse zwang den Browser, die Stile der ganzen Ansicht neu zu rechnen (beim Start 33 ms, viermal gebremst). */
let SY_C = null;
const syJetzt = () => { if (SY_C === null) { SY_C = scrollY; queueMicrotask(() => { SY_C = null; }); } return SY_C; };
const wkMerke = x => { x.__wkY = WK_SY === null ? syJetzt() : WK_SY; };
const wkRichtung = (x, dir) => { if (x.__gesehen || syJetzt() !== x.__wkY) x.style.setProperty('--rg-dir', dir); x.__gesehen = true; };
/* Nachprüfung 08.12.2026 (registre-F21, F18): die vier Beobachter entstehen, bevor der neue Inhalt eingesetzt ist. Wiederkehr liest beim Entstehen die
   Scroll-Lage; nach dem Einsetzen zwang das den Browser beim Start zweimal, die ganze neue Ansicht im selben Zug zu berechnen. */
function wkAlle() {
  if (!WK_FD) WK_FD = WK({
    an(x, dir, i) {
      wkRichtung(x, dir);
      /* die grosse Überschrift der Kopfkarte startet mit dem Wechsel, ohne Platz in der Staffel (Robert 06.12.2026: «… dauert einen Moment zu lange»);
         Richtung, Weg, Maske und die Staffel der Wörter (45 ms) bleiben */
      if (!x.hasAttribute('data-fd-a')) x.style.setProperty('--i', x.matches('.wkopf .wki h2') ? 0 : Math.min(i, 6));
      x.classList.add('da'); clearTimeout(x.__fdT); x.__fdT = setTimeout(() => x.classList.add('gespielt'), 2400 + Math.min(i, 6) * 110);   /* nach dem längsten Auftritt (Foto 1,8 s, Titel 1,4 s + Staffel) */
    },
    aus(x) { clearTimeout(x.__fdT); x.classList.remove('da', 'gespielt'); x.style.removeProperty('--rg-dir'); }
  });
  if (!WK_R) WK_R = WK({
    /* registre-F24: Unschärfe nur beim Zeigen der Ansicht; beim Scrollen oder bei jedem weiteren Mal derselbe Auftritt ohne Unschärfe.
       registre-F25: die Ebene (will-change) gilt nur bis kurz nach dem Auftritt (.rg-ende) */
    an(x, dir, i) { if (x.__gesehen || syJetzt() !== x.__wkY) x.classList.add('rg-oblur'); wkRichtung(x, dir); x.style.setProperty('--i', i); x.classList.remove('rg-ende'); x.classList.add('rg-da'); x.__daT = performance.now();
      clearTimeout(x.__endeT); x.__endeT = setTimeout(() => x.classList.add('rg-ende'), 2000 + Math.min(i, 7) * 110); },
    /* ganz draussen: zurück auf den Anfang; Balken leeren sich, damit sie sich beim nächsten Hereinkommen neu füllen */
    aus(x) { clearTimeout(x.__endeT); x.classList.remove('rg-da', 'rg-ruhig', 'rg-ende'); x.style.removeProperty('--rg-dir'); if (x.__los) x.classList.remove('rg-los'); }
  });
  if (!WK_B) WK_B = WK({
    an(x, dir, i) {
      const p = x.closest('[data-r]'), mitTafel = !!p && (!p.classList.contains('rg-da') || performance.now() - (p.__daT || 0) < 400);
      x.style.setProperty('--bi', Math.min(i, 6)); x.style.setProperty('--b0', mitTafel ? '225ms' : '0ms'); x.classList.add('bl-da');
    },
    aus(x) { x.classList.remove('bl-da'); }
  });
  if (!WK_Z) WK_Z = WK({
    an(x, dir, i) { x.style.setProperty('--i', Math.min(i, 7)); x.classList.add('zl-da'); },
    aus(x) { x.classList.toggle('zl-da', false); }
  });
}
/* Auftritt beim Zeigen eines Bereichs (Vorlage Sticker editor auftritt.js/auftritt.css, Robert 05.12.2026: «hochzoomen, fliegen und reinrollen der Texte»):
   Titel der Kopfkarte und Abschnittstitel rollen Wort für Wort aus einer Maske, Zeile über dem Titel, Satz, Stand und die beiden Knöpfe steigen gestaffelt,
   das Kopffoto zoomt und blendet ein. Reiterleiste, Zeitraum und Goldknopf bewegen sich nie. Tafeln und Kacheln: schweben() unten. */
let WK_FD = null, FD_ZIELE = [];
function auftritt(el) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches || !('IntersectionObserver' in window)) return;
  wkAlle();
  FD_ZIELE.forEach(x => WK_FD.lass(x)); FD_ZIELE = [];
  const beob = x => { wkMerke(x); FD_ZIELE.push(x); WK_FD.beobachte(x); };
  const woerter = h => { let w = 0; const gehe = k => [...k.childNodes].forEach(nd => {
    if (nd.nodeType === 1) { if (!/^(svg|i|img)$/i.test(nd.tagName)) gehe(nd); return; }
    if (nd.nodeType !== 3 || !nd.nodeValue.trim()) return;
    const fr = document.createDocumentFragment();
    /* KINILAW: erst übersetzen (Wortliste des Hauses, _schicht/sprache.js), dann in Wörter teilen; sonst würde «On the way» Wort für Wort übersetzt */
    const txt = window.HAUS_T ? window.HAUS_T(nd.nodeValue) : nd.nodeValue;
    if (window.HAUS_T) h.setAttribute('data-sprache-nicht', '');   /* die einzelnen Wörter nicht noch einmal einzeln übersetzen */
    txt.split(/(\s+)/).forEach(s => { if (!s) return; if (/^\s+$/.test(s)) { fr.appendChild(document.createTextNode(s)); return; }
      const m = document.createElement('span'), i = document.createElement('span'); m.className = 'fd-w'; i.textContent = s; i.style.setProperty('--w', Math.min(w++, 10)); m.appendChild(i); fr.appendChild(m); });
    nd.parentNode.replaceChild(fr, nd); }); gehe(h); };
  $$('.wkopf .wki h2, .stitel h3', el).forEach(h => { h.setAttribute('data-fd-t', ''); h.setAttribute('data-wo-bw-nie', ''); woerter(h); beob(h); });
  $$('.wkopf .wki > .mono, .wkopf .wki > p, .wkopf .wkst > .stp, .wkopf .wkst > .wk', el).forEach((x, i) => { x.setAttribute('data-fd-a', ''); x.style.setProperty('--i', Math.min(i, 6)); beob(x); });
  $$('.wkopf', el).forEach(k => { k.setAttribute('data-fd-z', ''); beob(k); });
}
/* Schweben (Gefühl der Carlton-Seiten, Rezeptur des Le Registre im Grand Beau-Rivage, Robert 16.10.2026: «darf nicht an den Scroll geknüpft sein, muss luxuriös
   reingeschwebt kommen»): Sobald ein Blatt am Rand auftaucht, schwebt es nach der Uhr an seinen Platz (.rg-da). Balken und Säulen wachsen erst, wenn ihr Blatt
   gut zur Hälfte im Bild ist (.rg-los). Beides kommt bei jedem Hereinscrollen wieder (Wiederkehr oben). */
let WK_R = null, R_ZIELE = [], IO_LOS = null;
/* Karten mit Fotos (Oberchat 07.12.2026, Klarstellung AUFTRAG-LEER-2330): Karte mit eigenem Foto bekommt .rg-bild. Darin: Fotos .rg-b (zoomen nur), Teile ohne Foto .rg-t (blenden ein, mit
   Unschärfe), Teile, in denen ein Foto liegt, .rg-z (stehen mit dem Foto, ihr Inhalt wird weiter aufgeteilt). Karten mit eigenem Auftritt darin
   (data-r) spielen ihren eigenen. Zeilen, Besuchskarten und Kacheln mit Foto sind schon so gebaut (registre.css, look.css) und bleiben, wie sie sind. */
function bildKarte(x) {
  if (x.matches('.tabelle > .zeile, .besuch, .v4 > .v4k, .vq > .qk, .vg > .gk')) return;
  const hatBild = e => [...e.querySelectorAll('img')].some(im => im.closest('[data-r]') === x);
  if (!hatBild(x)) return;
  x.classList.add('rg-bild');
  const geh = e => { for (const k of e.children) { if (k.dataset.r) continue; if (k.tagName === 'IMG') k.classList.add('rg-b'); else if (hatBild(k)) { k.classList.add('rg-z'); geh(k); } else k.classList.add('rg-t'); } };
  geh(x);
}
const SCHWEB_A = '.bsp-band, .band, .tabelle, .leer, h2.zw, .mehr, .wenig, #ansicht > .blatt, #ansicht > .tafel, #ansicht > .wdt, #ansicht > .vhin';
const SCHWEB_B = '.kkr > .kk, .zahlen > .blatt, .zwei > .blatt, .stapel > .blatt, .werte > .wert, .liste .besuch, .tabelle > .zeile:not(.zeile--kopf), .v4 > .v4k, .r2 > .wdt, .vq > .qk, .vg > .gk';
const SCHWEB_SEL = SCHWEB_A + ', ' + SCHWEB_B;
const BALKEN_SEL = '.rang__b, .vdl .bal, .trichter li, .wt__s, .saeulen, .vk__bars, .lk__linie, .sz-bar, .uw-bar, .uw-kreis, .raster';
function schweben(el, still) {
  if (IO_LOS) IO_LOS.disconnect();
  if (WK_R) R_ZIELE.forEach(x => WK_R.lass(x)); R_ZIELE = [];
  /* Prüfung 07.12.2026, registre-F36: Neuzeichnen in derselben Ansicht misst alle Stücke (Tafeln, Balken, Zeilen) in einem Zug, bevor eine Klasse gesetzt wird;
     vorher wechselten Messen und Schreiben Stück für Stück, jede Messung zwang den Browser, die Stile neu zu rechnen. */
  /* Nachprüfung 08.12.2026 (registre-F18): gemessen wird nicht mehr im Klick. Beim Neuzeichnen steht zuerst alles ruhig an seinem Platz; was ausserhalb des
     Fensters liegt, meldet der Beobachter nach dem ersten Bild (ohne erzwungenes Layout) und geht dort, ungesehen, auf seine Ausgangslage zurück (stillNachsehen). */
  const imBild = still ? ALLE_IM_BILD : null;
  const ziele = [];
  const nimm = (sel, reihe) => $$(sel, el).forEach(x => { if (x.dataset.r) return; x.dataset.r = '1'; x.style.setProperty('--i', reihe ? Math.min([...x.parentNode.children].indexOf(x), 7) : 0);   /* Staffel 70 ms, höchstens 490 ms (Bewegungs-Vorgabe 06.12.2026) */ ziele.push(x); });
  /* die Leiste unten (letzte Reihe wie in der Vorlage) steht in jeder Ansicht und kommt wie alles andere bei jedem Hereinscrollen wieder */
  const lst = $('#leiste'); if (lst) { lst.dataset.r = '1'; lst.style.setProperty('--i', 0); ziele.push(lst); }
  nimm(SCHWEB_A, false);   /* Abschnittstitel (.stitel) stehen still: im Einflug kreuzten sie die Kacheln darunter (Prüfpunkt 21, 27.11.2026). Die Filterleiste mit Goldknopf steht still (Robert 05.12.2026) */
  nimm(SCHWEB_B, true);   /* Zeilen langer Tabellen schweben einzeln herein (Mac-Prüfung 23.11.2026, Punkt 11) */
  ziele.forEach(x => { if (x.querySelector('.seg.zeitraum, .wahl3--filter')) x.classList.add('rg-steht'); });
  ziele.forEach((x, i) => x.classList.toggle('rg-oblur', i >= 12));   /* Unschärfe beim Auftritt höchstens auf zwölf Tafeln je Ansicht (Safari bleibt bei 60 Bildern/s) */   /* Tagesknöpfe und Filter: Tafel blendet nur ein (registre.css .rg-steht), nichts hängt beim Wechsel über anderen Teilen */
  ziele.forEach(bildKarte);
  const ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (ruhig || !('IntersectionObserver' in window)) { ziele.forEach(x => x.classList.add('rg-da', 'rg-los')); return; }
  const balken = x => !!(x.querySelector('.saeulen .s i,.rang__b i,.trichter li i,.vdl .bal i') || x.matches('.kk, .gk--bild'));
  /* Neuzeichnen in derselben Ansicht (Filter, Weitere zeigen): was im Bild ist, steht sofort ruhig an seinem Platz (einmal gemessen, nicht beim Scrollen);
     was ausserhalb liegt, wartet in der Ausgangslage und spielt seinen Auftritt beim Hereinkommen wie alles andere */
  if (still) ziele.forEach(x => { if (imBild.has(x)) x.classList.add('rg-da', 'rg-los', 'rg-ruhig'); else x.classList.remove('rg-da', 'rg-ruhig'); });
  wkAlle();
  /* Balken füllen sich, sobald knapp die Hälfte ihres Blatts sichtbar ist; zurückgesetzt werden sie mit dem Blatt (aus) */
  /* Oberchat 17.12.2026 (schnelles Scrollen, Regel 55): eine Tafel mit Balken, die beim ersten Bericht nicht zur Hälfte im Bild steht, ist sofort voll
     (Balken auf ihrem Wert, ohne Wachsen); vorher wuchsen alle Säulen beim Hereinscrollen */
  IO_LOS = new IntersectionObserver(es => es.forEach(e => {
    const t = e.target, voll = e.isIntersecting && (e.intersectionRatio >= .45 || e.intersectionRect.height >= innerHeight * .45);
    if (!t.__losErst && (e.boundingClientRect.width > 0 || e.boundingClientRect.height > 0)) {
      t.__losErst = 1;
      if (!voll) { t.classList.add('rg-los'); IO_LOS.unobserve(t); try { t.getAnimations({ subtree: true }).forEach(a => { try { a.finish(); } catch (x) {} }); } catch (x) {} return; }
    }
    if (voll) t.classList.add('rg-los');
  }), { threshold: [0, .15, .3, .45] });
  ziele.forEach(x => { if (balken(x)) { x.__los = true; IO_LOS.observe(x); } else x.classList.add('rg-los'); });
  ziele.forEach(x => { wkMerke(x); R_ZIELE.push(x); WK_R.beobachte(x); });
  balkenFuellen(el, still, imBild);
  if (still) stillNachsehen(el);
}
const ALLE_IM_BILD = { has: () => true };
let STILL_IO = null;
function stillNachsehen(el) {
  if (STILL_IO) STILL_IO.disconnect();
  const io = STILL_IO = new IntersectionObserver(es => {
    io.disconnect(); if (STILL_IO === io) STILL_IO = null;
    es.forEach(e => { if (e.isIntersecting) return; const x = e.target;
      if (x.matches(BALKEN_SEL)) x.classList.remove('bl-da');
      if (x.matches('.rang > li')) x.classList.remove('zl-da');
      if (x.dataset.r && x.classList.contains('rg-ruhig')) { x.classList.remove('rg-da', 'rg-ruhig'); if (x.__los) x.classList.remove('rg-los'); } });
  });
  $$(SCHWEB_SEL + ', ' + BALKEN_SEL + ', .rang > li', el).concat($('#leiste') || []).forEach(x => io.observe(x));
}
/* Balken füllen sich beim Hereinscrollen (FLUESSIG.md Punkt 3, Robert 06.12.2026): jeder Balken der Ranglisten (Came from, Pages, Trend), der Listen mit
   Anteil, der Stufen (On the way) und der Wochentage (Time) füllt sich von 0 auf seinen Wert, sobald ER ins Bild kommt, nicht schon, wenn seine Tafel halb zu sehen ist.
   1,4 s, cubic-bezier(.16,1,.3,1), 110 ms Staffel zwischen den Zeilen (höchstens 660 ms); kommt der Balken mit seiner Tafel herein, wartet er 225 ms
   auf sie. Bei jedem Hereinkommen wieder (Wiederkehr: zurück erst, wenn er ganz aus dem Bild ist). Nur transform: scaleX, Ursprung links (registre.css, look.css).
   Kacheln mit Balken (.kk, .gk) und die Säulen füllen sich wie bisher mit ihrer Kachel bzw. ihrem Blatt. */
let WK_B = null, B_ZIELE = [];
function balkenFuellen(el, still, imBild) {
  if (WK_B) B_ZIELE.forEach(x => WK_B.lass(x)); B_ZIELE = [];
  const bal = $$(BALKEN_SEL, el);   /* Säulen (Visits per day, Visits by hour), Linien der Vergleichskarten und Kurven der Länder (Trend), Balken der Seiten-Tabelle (Pages), Ring und Balken der Taps (On the way), Raster Wochentag und Stunde (Time): Robert 06.12.2026, 18:39/18:45 «… dass die Balken sich auffüllen und … die Linien … links nach rechts», «die Statistiken müssen sich auch so von links nach rechts auffüllen» */   /* beobachtet wird die Schiene, nicht der Balken: ein Balken mit Breite 0 meldet der Browser nicht zuverlässig als sichtbar */
  if (matchMedia('(prefers-reduced-motion:reduce)').matches || !('IntersectionObserver' in window)) { bal.forEach(x => x.classList.add('bl-da')); return; }
  if (still) bal.forEach(x => { if (imBild && imBild.has(x)) x.classList.add('bl-da'); });   /* Neuzeichnen in derselben Ansicht: was im Bild ist, steht voll */
  wkAlle();
  bal.forEach(x => { B_ZIELE.push(x); WK_B.beobachte(x); });
  zeilenFuellen(el, still, imBild);
}
/* Zeilen der Ranglisten (Oberchat 06.12.2026, Robert: «Die Sachen laden einfach nicht. Wenn ich hoch und runter gehe.»): jede Zeile rollt herein, sobald SIE ins
   Bild kommt. Vorher warteten alle Zeilen, bis ihre Tafel zu 45 % sichtbar war; bei hohen Tafeln am unteren Rand geschah das nie und die Zeilen blieben
   unsichtbar stehen. Weg (28 px), Dauer (1 s), Kurve und Staffel (60 ms je Zeile) bleiben; bei jedem Hereinkommen wieder (Wiederkehr). */
let WK_Z = null, Z_ZIELE = [];
function zeilenFuellen(el, still, imBild) {
  if (WK_Z) Z_ZIELE.forEach(x => WK_Z.lass(x)); Z_ZIELE = [];
  const zl = $$('.rang > li', el);
  if (matchMedia('(prefers-reduced-motion:reduce)').matches || !('IntersectionObserver' in window)) { zl.forEach(x => x.classList.add('zl-da')); return; }
  if (still) zl.forEach(x => { if (imBild && imBild.has(x)) x.classList.add('zl-da'); });
  wkAlle();
  zl.forEach(x => { Z_ZIELE.push(x); WK_Z.beobachte(x); });
}

function start() {
  const d = S.d, u = d.summe, v = d.vorher;
  const satzS = einzeln() ? 'Who visited your website: where guests come from, which pages they look at, how long they stay and who asks for a room or a table. No cookies are set and no names are stored.'
    : 'Who visited your website: from which country, from which website, on which device, and which pages they look at. No cookies are set and no names are stored.';
  let aus = kopf('', '', satzS, zeitraum()) + hinweisBeispiel();
  const zeitraumWort = 'Last ' + n(d.tage) + ' days';
  /* Vier Zahlen mit Foto (Vorlage .v4). Fotos des Hauses, die in dieser Ansicht sonst nirgends stehen (die Liste der Seiten meidet sie, ZUG unten). */
  const vgl = vergleich(u.besuche, v.besuche);
  const K = [['besuch', 'Visits', n(u.besuche), /&nbsp;/.test(vgl) ? `<i>${zeitraumWort}</i>` : vgl, 'b24'],
    ['seiten', 'Pages viewed', n(u.seiten), `<i>${u.seiten_je_besuch != null ? n(u.seiten_je_besuch) + ' per visit' : zeitraumWort}</i>`, 'b16'],
    ['uhr', 'Time per visit', u.dauer_mittel != null ? Math.floor(u.dauer_mittel / 60) + ':' + String(u.dauer_mittel % 60).padStart(2, '0') : '–', `<i>${u.dauer_mittel != null ? 'minutes on average' : 'no visit yet'}</i>`, 'b12'],
    ['weg', 'On the way', u.buchung == null ? '–' : n(u.buchung), `<i>${u.buchung == null ? 'no visit yet' : u.besuche ? prozent(100 * u.buchung / u.besuche) + ' of visits' : 'Asked for a room or a table'}</i>`, 'b33']];
  aus += st('besuch', 'Four numbers', zeitraumWort) + `<div class="v4 zahlen">${K.map(([i, name, z, s, f]) => `<div class="v4k p"><img class="v4b" src="../../assets/bild/${f}-480.webp" alt="" decoding="sync"><span class="ski">${ic(i)}</span>
      <div class="v4t"><b>${z}</b><span>${name}</span>${s}</div></div>`).join('')}</div>`;
  const viele = d.je_tag.length, schritt = viele <= 7 ? 1 : viele <= 31 ? 5 : 15;
  aus += `<section class="wdt p vkurve tafel"><div class="kopf"><div><div class="mono">${ic('besuch', 'mi')}Visits per day</div><h4>${d.leer ? esc(LEER_SATZ()) : esc(datum(d.von)) + ' to ' + esc(datum(d.bis))}</h4></div>${zeitraum()}</div>
      ${saeulen(d.je_tag.map(t => t.besuche), i => (viele - 1 - i) % schritt === 0 ? kurzDatum(d.je_tag[i].tag) : '', Object.assign((i, z) => tagesTipp(d.je_tag[i].tag, z), { label: 'Visits per day' }))}
      <p class="hin">${d.leer ? LEER_TEXT
        : 'Move the mouse over a column: day and number of visits appear.'} <button class="link" type="button" data-gehe="verlauf">Trend${pf()}</button></p></section>`;
  /* Herkunft und Seiten (Vorlage: «Came from» und «Pages of the website»). Leer: die Quellen und Seiten der Website mit grauem Balken und «–». */
  ZUG = {}; ['b24', 'b16', 'b12', 'b33', 'b18', 'b10', 'b14', 'b09', 'b08', 'b20', 'b15', 'b36', 'b26'].forEach(f => { ZUG['assets/bild/' + f + '-480.webp'] = 3; });   /* auch die Fotos der Kacheln «Counted by the website» unten */
  const herk = d.leer ? QUELLEN.map(k => ({ k, n: null })) : d.herkunft.slice(0, 6);
  const seitenL = d.leer ? Object.keys(S.namen).map(s => ({ s, n: null })) : d.seiten.slice(0, 6);
  const listenNeben = Math.max(herk.length, seitenL.length) - Math.min(herk.length, seitenL.length) <= 1;
  aus += st('flagge', 'Origin and pages', 'The first places') + `<div class="r zwei${listenNeben ? ' r2' : ' zwei--unter'}">
      <section class="wdt p"><div class="kopf"><div><div class="mono">${ic('flagge', 'mi')}Where guests come from</div><h4>Came from</h4></div><button class="link" type="button" data-gehe="herkunft">Whole list${pf()}</button></div>
        ${herk.length ? dliste(herk, x => quelleZ(x.k, 'dsym'), x => tx(x.k), u.besuche) : '<p class="nichts">Nothing counted yet.</p>'}</section>
      <section class="wdt p"><div class="kopf"><div><div class="mono">${ic('seiten', 'mi')}Viewed most</div><h4>Pages of the website</h4></div><button class="link" type="button" data-gehe="seiten">Pages${pf()}</button></div>
        ${seitenL.length ? dliste(seitenL, x => fbild(x.s), x => tx(seite(x.s)) + (x.sek != null ? `<small>${dauer(x.sek, true).replace(/ /g, ' ')} on average</small>` : ''), u.seiten, true) : '<p class="nichts">Nothing counted yet.</p>'}</section>
    </div>`;
  if (einzeln()) aus += st('uhr', 'Last visits', 'The newest five') + `<div class="liste liste--start">${(ZUG = {}, d.besuche.slice(0, 5)).map((b, i) => karteBesuch(b, i, false)).join('')}</div>
    <p class="mehr">${wk('All visits', 'pfeil', 'data-gehe="besuche"')}</p>`;
  /* So wird gezählt (Vorlage .vzaehl), Inhalt aus der Ansicht «How we count» */
  /* Robert 05.12.2026: «deutlich visuell ansprechender». Statt kleiner Pillen zwei Reihen grosser Kacheln (Counted 5, Never counted 4), je Reihe volle Breite */
  /* Robert 10.12.2026: «da kann man auch sicher noch mit Bildern arbeiten». Jede Kachel wie «Often used» in Edit website: Foto des Hauses oben
     (website/assets/bild, nie in der Kopfkarte, den vier Zahlen oder der Liste der Seiten dieser Ansicht, ZUG oben), Symbol-Knopf auf der Kante, Wort darunter.
     Never counted: dieselbe Karte, Foto abgedunkelt und ohne Farbe, Zeichen durchgestrichen. Fotos sofort geladen (kein lazy), Fassung -480 mit 240 px aus look/klein/ */
  const kachel = (i, t, f, nie) => `<li class="vzk${nie ? ' nie' : ''}"><span class="vzk__b"><img src="../../assets/bild/${f}-480.webp"${sset('../../assets/bild/' + f + '-480.webp', 240)} alt="" decoding="sync"></span><span class="vzk__i">${ic(i)}</span><b>${t}</b></li>`;
  const ja = [['seiten', 'Page', 'b18'], ['uhr', 'Time', 'b10'], ['flagge', 'Country', 'b14'], ['handy', 'Device', 'b09'], ['link', 'Website the guest came from', 'b08']].map(([i, t, f]) => kachel(i, t, f)).join('');
  const nie = [['person', 'Names', 'b20'], ['mail', 'Emails', 'b15'], ['tastatur', 'Anything a guest types', 'b36'], ['keks', 'Cookies', 'b26']].map(([i, t, f]) => kachel(i, t, f, true)).join('');
  aus += `<section class="wdt p vzaehl vz2"><div class="vz2__kopf"><span class="eqi">${ic('schloss')}</span><div class="vz2__t"><div class="mono">How we count</div><h4>${S.zahlenBsp ? 'Data in the examples' : 'Counted by the website'}</h4>
      <p class="hin">${S.zahlenBsp ? 'The visit log is not connected to the website. The figures shown are examples.' : 'No cookies are set. The address of the connection is not used to follow a guest.'}</p></div><button class="link" type="button" data-gehe="zaehlung">How we count${pf()}</button></div>
      <div class="vz2__reihe ja"><div class="vz2__l"><span class="vz2__m">${ic('haken')}</span><span class="mono">Counted</span></div><ul class="vz2__k n5">${ja}</ul></div>
      <div class="vz2__reihe nie"><div class="vz2__l"><span class="vz2__m">${ic('kreuz')}</span><span class="mono">Never counted</span></div><ul class="vz2__k n4">${nie}</ul></div></section>`;
  if (!S.beispiel && !S.ohneBsp && u.besuche < 8) aus += `<p class="wenig">Not much to see yet? <button class="link" type="button" data-bsp>Show test data${pf()}</button></p>`;
  return aus;
}

function besuche() {
  const d = S.d;
  let aus = (einzeln() ? kopf('Visits', 'Every visit, <em>step by step.</em>', 'When someone came, from where, what they looked at and for how long. No names are stored: each visit shows a place, a time and the pages in order.', zeitraum())
    : kopf('Visits', 'Visits <em>in this period.</em>', 'When someone came, from where, what they looked at and for how long. No names are stored.', zeitraum())) + hinweisBeispiel();
  if (d.leer) return aus + leer();
  const { nach, l } = nachFilter();
  if (!l.some(x => x[1] === S.wahl)) S.wahl = l.length ? l[0][1] : -1;
  const b = d.besuche[S.wahl];
  const f = (k, name) => `<button type="button" data-filter="${k}" class="${S.filter === k ? 'an' : ''}" aria-pressed="${S.filter === k}">${name} · ${n(nach[k].length)}</button>`;
  aus += `<div class="wahl3 wo-seg wahl3--filter" role="group" aria-label="Choice">${f('alle', 'All')}${f('buchung', 'On the way')}${f('kontakt', 'Asked for a room')}${f('route', 'Asked for a table')}${f('handy', 'On mobile')}</div>`;
  if (!l.length) return aus + `<div class="leer-hinweis"><b>No visit in this choice.</b> Nobody went this way in this period.</div>`;
  let letzter = '';
  ZUG = {};
  const liste = l.slice(0, S.zeige).map(([x, i]) => { const k = x.tag !== letzter ? `<p class="tagzeile">${esc(tagWort(x.tag, true))}</p>` : ''; letzter = x.tag; return k + karteBesuch(x, i, i === S.wahl); }).join('');
  aus += `<div class="eingang">
    <div class="liste">${liste}${l.length > S.zeige ? `<button class="link weitere" type="button" data-mehr>Show ${n(Math.min(60, l.length - S.zeige))} more</button>` : ''}
      ${d.summe.besuche > d.besuche.length ? `<p class="tagzeile">Showing the newest ${n(d.besuche.length)} visits.</p>` : ''}</div>
    <div class="detail rg-detail">${b ? detail(b) : ''}</div></div>
    <p class="mehr sichern">${wk('Save all visits as a table', 'speichern', 'data-sichern')}</p>`;
  return aus;
}
function nachFilter() {
  const alle = S.d.besuche.map((b, i) => [b, i]);
  const nach = { alle: alle, buchung: alle.filter(x => x[0].buchung), kontakt: alle.filter(x => x[0].kontakt), route: alle.filter(x => x[0].route), handy: alle.filter(x => x[0].g === 'handy') };
  return { nach, l: nach[S.filter] || alle };
}
/* «Show 60 more» (Prüfung 07.12.2026, registre-F37, F07): nur die 60 neuen Karten kommen unter die Liste, alles darüber bleibt stehen. Vorher baute der Klick
   die ganze Ansicht neu (bis 400 Karten), Safari sprang dabei um rund 850 px nach oben. Die neuen Karten schweben wie alle anderen beim Hereinkommen herein. */
function mehrZeigen(knopf) {
  wkLage();
  const { l } = nachFilter(), von = S.zeige; S.zeige += 60;
  let letzter = von > 0 && l[von - 1] ? l[von - 1][0].tag : '';
  const t = document.createElement('template');
  t.innerHTML = l.slice(von, S.zeige).map(([x, i]) => { const k = x.tag !== letzter ? `<p class="tagzeile">${esc(tagWort(x.tag, true))}</p>` : ''; letzter = x.tag; return k + karteBesuch(x, i, i === S.wahl); }).join('');
  const neu = [...t.content.querySelectorAll('.besuch')];
  knopf.before(t.content);
  if (l.length > S.zeige) knopf.textContent = 'Show ' + n(Math.min(60, l.length - S.zeige)) + ' more'; else knopf.remove();
  neu.forEach(b => b.onclick = e => { e.preventDefault(); gehe(b.dataset.gehe, b.dataset.wahl); });
  if (!WK_R || matchMedia('(prefers-reduced-motion:reduce)').matches) { neu.forEach(x => x.classList.add('rg-da', 'rg-los')); return; }
  neu.forEach((x, k) => { x.dataset.r = '1'; x.style.setProperty('--i', Math.min(k, 7)); x.classList.add('rg-los', 'rg-oblur'); wkMerke(x); R_ZIELE.push(x); WK_R.beobachte(x); });
}
function detail(b) {
  const schritte = b.weg.map((x, i) => {
    const e = REIHE.filter(k => (x.e || []).indexOf(k) > -1);   /* registre-F42: Schritt ohne Feld e */
    return `<li style="--i:${Math.min(i, 12)}"><time>${esc(uhr(x.z))}</time><div><b>${mitBild(x.s, true)}</b>${x.sp !== b.sp ? `<small>${tx(SPRACHE[x.sp] || x.sp)}</small>` : ''}
      ${e.length ? `<p>${e.map(k => `<span class="ereignis${GOLD_E.includes(k) ? ' gold' : ''}">${esc(EREIGNIS[k])}</span>`).join('')}</p>` : ''}</div><em>${x.sek ? dauer(x.sek, true) : '–'}</em></li>`;
  }).join('');
  const hat = e => b.weg.some(x => (x.e || []).includes(e));
  return `<article class="blatt besuchsblatt">
    <div class="besuchsblatt__kopf"><div><span class="mono">Visit · ${esc(tagWort(b.tag, true))}</span><h2 data-sprache-nicht>${tx(ort(b))}</h2></div>
      ${b.buchung ? `<span class="siegel">${hat('anruf') ? 'Asked for a room' : 'Asked for a table'}</span>` : ''}</div>
    <dl class="angaben">
      <div><dt>Arrived</dt><dd>${esc(uhr(b.z))}</dd></div>
      <div><dt>Stayed</dt><dd>${b.dauer ? dauer(b.dauer, true) : '–'}</dd></div>
      <div><dt>Pages</dt><dd>${n(b.seiten)}</dd></div>
      <div><dt>Device</dt><dd>${tx(GERAET[b.g] || b.g)}</dd></div>
      <div><dt>Language</dt><dd>${tx(SPRACHE[b.sp] || b.sp)}</dd></div>
      <div><dt>Came from</dt><dd>${tx(b.h)}</dd></div>
    </dl>
    <h3 class="wegtitel">The path through the website</h3>
    <ol class="weg">${schritte}</ol>
    ${buehne(b)}
    <p class="fein">Time only counts while the page was in front. The time is Hamburg time. Language: the one set in the browser.${b.r ? ' Region: ' + tx(b.r) + '.' : ''}</p>
  </article>`;
}

/* Miniaturbilder in Origin (Robert 28.11.2026): je Land und je Ort ein Bild, je Browsersprache die Flagge, im feinen Rahmen. Die Bilder sind Stimmungsbilder
   (erzeugt mit Higgsfield Soul Cinema, look/land/, look/ort/), keine Fotos des Hauses. Fehlt ein Bild, steht das Zeichen wie bisher. */
const LAND_BILD = new Set(["PH", "AU", "US", "CA", "GB", "DE", "CH", "NL", "FR", "ES", "RU", "KR", "JP", "IL", "SG", "CN", "HK", "TW", "IN", "ID", "MY", "TH", "VN", "NZ", "IT", "SE", "NO", "DK", "BE", "AT", "IE", "PT", "BR", "AE", "MX"]);
/* TIDE (13.12.2026, look/tide_bilder.py): Ortsfotos nur, wo die Website ein Foto des Ortes hat: Hamburg (Museumshafen und Lotsenhäuser in Övelgönne,
   website/assets/img). Alle anderen Orte ohne Ortsfoto, wie in der Vorlage für Orte ohne Bild (Länderbild, sonst Zeichen). */
const ORT_BILD = new Set(["hamburg-de"]);
const ORT_VAR = { 'hamburg-de': 2 };   /* hamburg-de.webp und hamburg-de-2.webp */
const FLAGGE = new Set(['de', 'en', 'es', 'fi', 'fr', 'he', 'it', 'ja', 'ko', 'nl', 'ru', 'tl', 'zh']);   /* fi und zh: Prüfung 07.12.2026, registre-F16 (registre-021) */
const slug = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const rahmen = (src, klasse) => `<span class="vrahmen ${klasse}"><img src="${src}" alt="" decoding="async"></span>`;
const landBild = k => LAND_BILD.has(k) ? rahmen('look/land/' + k.toLowerCase() + '.webp', 'vmini') : `<span class="dsym vmini-ers">${ic('flagge')}</span>`;
const ortBild = (o, l) => { const s = slug(o) + '-' + String(l || '').toLowerCase(); return ORT_BILD.has(s) ? rahmen('look/ort/' + s + '.webp', 'vmini') : `<span class="dsym vmini-ers">${ic('weg')}</span>`; };
const flagge = k => FLAGGE.has(k) ? rahmen('look/flagge/' + k + '.svg', 'vflag') : `<span class="dsym vflag-ers">${ic('chat')}</span>`;

/* Robert 28.11.2026 («überall so viel Leerraum … Linien so schmal, Zahlen so klein»): Länder, Orte und Sprachen als volle Kartenraster.
   Jede Karte: Bild (Land, Ort) oder Flagge (Sprache), Rangnummer, Name, grosse Zahl, Anteil und ein kräftiger Balken im Vergleich zum ersten Platz.
   Feste Spaltenzahl nach Anzahl (nie auto-fit): 12 = 4×3, 10 = 5×2, 8 = 4×2, 6 = 3×2, 4, 3, 2, 1. Was danach kommt, steht als eine Zeile Text darunter. */
const KN = [12, 10, 8, 6, 4, 3, 2, 1], KSP = { 12: 4, 10: 5, 8: 4, 6: 3, 4: 4, 3: 3, 2: 2, 1: 1 };
const landSrc = k => LAND_BILD.has(k) ? 'look/land/' + String(k).toLowerCase() + '.webp' : '';
/* TIDE: ein Ort ohne eigenes Foto zeigt im Raster das Zeichen (wie in der Vorlage ohne Bild), nicht das Länderbild: sonst stünde dasselbe Bild
   oder Deutschlands mehrfach in einer Reihe */
const ortSrc = (o, l) => { const s = slug(o) + '-' + String(l || '').toLowerCase(); return ORT_BILD.has(s) ? 'look/ort/' + s + '.webp' : ''; };
function kartenRaster(liste, art, ges, hoechstens) {
  if (!liste.length) return '<p class="nichts">Nothing counted yet.</p>';
  const zahl = KN.find(k => k <= Math.min(liste.length, hoechstens || 12)), oben = liste.slice(0, zahl), rest = liste.slice(zahl);
  const max = Math.max(1, ...liste.map(x => x.n));
  const name = x => art === 'land' ? land(x.k) || 'Place not known' : art === 'ort' ? x.k : SPRACHE[x.k] || x.k;
  const karte = (x, i) => {
    const src = art === 'land' ? landSrc(x.k) : art === 'ort' ? ortSrc(x.k, x.l) : '';
    const kopf = art === 'sprache' ? (FLAGGE.has(x.k) ? `<span class="kk__fl"><img src="look/flagge/${x.k}.svg" alt="" decoding="async"></span>` : `<span class="kk__fl kk__fl--ers">${ic('chat')}</span>`)
      : src ? `<img class="kk__b" src="${src}"${sset(src, 211)} alt="" decoding="async">` : `<span class="kk__ers">${ic(art === 'land' ? 'flagge' : 'weg')}</span>`;
    /* Länder und Orte im Atelier-Stil (Robert 05.12.2026: «viel mehr ateliermässig … besser strukturieren»): Bild im Passepartout ohne Schrift darauf,
       darunter in fester Ordnung Nummer und Anteil, Name (bei Orten das Land), Zahl, feine Linie */
    { const ant = ges ? Math.round(100 * x.n / ges) + '%' : '';
      const bildAt = art === 'sprache' ? (FLAGGE.has(x.k) ? `<img class="kk__b" src="look/flagge/${x.k}.svg" alt="" decoding="async">` : `<span class="kk__ers">${ic('chat')}</span>`) : kopf;
      return `<div class="kk kk--at kk--${art}" style="--w:${Math.max(.02, x.n / max).toFixed(3)}"><div class="kk__pp">${bildAt}</div>
        <div class="kk__cap"><div class="kk__zeile"><span class="kk__no">No. ${String(i + 1).padStart(2, '0')}</span><em>${ant}</em></div>
        <div class="kk__t"><b>${tx(name(x))}</b>${art === 'ort' ? `<small>${tx(land(x.l))}</small>` : ''}</div>
        <div class="kk__z"><strong>${n(x.n)}</strong><span>${x.n === 1 ? 'visit' : 'visits'}</span></div><span class="kk__bal"><i></i></span></div></div>`; }
    return `<div class="kk kk--${art}" style="--w:${Math.max(.02, x.n / max).toFixed(3)}">${kopf}<span class="kk__nr">${String(i + 1).padStart(2, '0')}</span>
      <div class="kk__t"><b>${tx(name(x))}</b>${art === 'ort' ? `<small>${tx(land(x.l))}</small>` : ''}</div>
      <div class="kk__z"><strong>${n(x.n)}</strong><em>${ges ? Math.round(100 * x.n / ges) + '%' : ''}</em></div><span class="kk__bal"><i></i></span></div>`;
  };
  return `<div class="kkr n${zahl}">${oben.map(karte).join('')}</div>`
    + (rest.length ? `<div class="kkmehr2"><span class="mono">Also</span><ul>${rest.map(x => `<li>${tx(name(x))}<b>${n(x.n)}</b></li>`).join('')}</ul></div>` : '');
}

function herkunft() {
  const d = S.d, u = d.summe, ges = u.besuche;
  let aus = kopf('Origin', '', einzeln() ? 'Country and town come from the connection, the language is the one set in the browser (the website is in German). «Came from» shows which website brought the guest to you.'
    : 'The country comes from the connection. «Came from» shows which website brought the guest to you, «Device» tells mobile, tablet and computer apart.', zeitraum()) + hinweisBeispiel();
  /* TIDE: Aus Hamburg (Stadt), aus dem übrigen Deutschland, aus anderen Ländern, Länder (Aufbau der Vorlage: vier Kacheln) */
  const de = d.laender.find(x => x.k === 'DE');
  const hh = (d.orte || []).filter(x => x.l === 'DE' && x.k === 'Hamburg').reduce((a, x) => a + x.n, 0);
  const unbekannt = d.laender.find(x => x.k === '??')?.n || 0;
  const deutschland = Math.max(de?.n || 0, hh);
  const ausland = Math.max(0, ges - deutschland - unbekannt), anteil = z => ges && z != null ? prozent(100 * z / ges, 0) : '–';
  const kacheln = d.leer ? [['From Hamburg', '–'], ['From the rest of Germany', '–']]
    : [['From Hamburg', anteil(hh)], ['From the rest of Germany', anteil(deutschland - hh)], ['From other countries', anteil(ausland)], ['Countries', n(u.laender)]];
  const fein = d.leer ? '' : 'Hamburg: the city. Rest of Germany: every other place in Germany. Other countries: outside Germany.';
  aus += `<section class="wdt p"><div class="kopf"><div><div class="mono">${ic('flagge', 'mi')}Countries · from the connection</div><h4>Hamburg, Germany and other countries</h4></div>${zeitraum()}</div>
      <div class="ph2${kacheln.length === 4 ? ' n4' : ''}">${kacheln.map(([t, z]) => `<div class="phk"><span class="mono">${t}</span><b>${z}</b></div>`).join('')}</div>
      ${d.leer ? `<div class="karte"><img src="../../assets/bild/b19-800.webp" alt="" decoding="sync"><span>No visits counted yet</span></div>`
        : kartenRaster(d.laender, 'land', ges, 10)}
      ${fein ? `<p class="hin">${fein}</p>` : ''}</section>`;
  const q = d.leer ? QUELLEN.map(k => ({ k, n: null })) : d.herkunft.slice(0, 6);
  aus += st('link', 'Came from', 'The website that brought the guest') + (q.length ? `<div class="vq n${q.length}">${q.map(x => `<div class="qk p">${quelleZ(x.k, 'o2i')}<b>${tx(x.k)}</b><i>${x.n == null ? '–' : n(x.n)}</i>${x.n == null ? '' : `<small>${anteil(x.n)} of visits</small>`}</div>`).join('')}</div>`
    : '<p class="nichts">Nothing counted yet.</p>');
  const g = ['handy', 'tablet', 'rechner'].map(k => ({ k, n: d.leer ? null : (((d.geraete.find(x => x.k === k) || {}).n) || 0) }));
  /* Robert 28.11.2026: je Gerät ein Blender-Gerät mit einem anderen Abschnitt der Website. TIDE (13.12.2026, look/tide_bilder.py): Handy: Startseite,
     Tablet: Zimmer, Rechner: Restaurants; Handy und Laptop im Gehäuse der Werkbank (Carlton geraet/), Tablet gerendert mit look/geraet/tablet_render.py. Darunter grosse Zahl, Anteil und Balken. */
  const gmax = Math.max(1, ...g.map(x => x.n || 0));
  aus += st('handy', 'Device', 'Mobile, tablet and computer') + `<div class="vg vg--bild">${g.map(x => `<div class="gk gk--bild p" style="--w:${x.n ? Math.max(.02, x.n / gmax).toFixed(3) : 0}"><div class="gk__buehne"><img src="look/geraet/${x.k}.webp" alt="" decoding="async"></div>
      <div class="gk__t"><b>${GERAET[x.k]}</b><span class="gk__z"><strong>${x.n == null ? '–' : n(x.n)}</strong><em>${x.n == null ? '' : anteil(x.n)}</em></span></div><span class="kk__bal"><i></i></span></div>`).join('')}</div>`;
  if (einzeln()) aus += `<section class="wdt p"><div class="kopf"><div><div class="mono">${ic('weg', 'mi')}Town · from the connection</div><h4>Places</h4></div></div>${kartenRaster(d.orte, 'ort', ges, 12)}</section>
    <section class="wdt p"><div class="kopf"><div><div class="mono">${ic('chat', 'mi')}Set in the browser</div><h4>Browser language</h4></div></div>${kartenRaster(d.sprachen, 'sprache', ges, 12)}</section>`;
  aus += `<p class="hin vhin">«Typed in directly» means the address was typed in, a bookmark or a link from a message.</p>`;
  return aus;
}

function zeit() {
  const d = S.d;
  let aus = kopf('Time', 'When guests <em>drop by.</em>', 'At which hour and on which weekday visits start. Hamburg time. So you see when a post reaches the most people.', zeitraum()) + hinweisBeispiel();
  if (d.leer) return aus + leer();
  const st = d.stunden, wt = d.raster.map(r => r.reduce((a, x) => a + x, 0));
  const spitze = st.indexOf(Math.max(...st)), wspitze = wt.indexOf(Math.max(...wt));
  const abend = st.slice(18).reduce((a, x) => a + x, 0), ges = st.reduce((a, x) => a + x, 0) || 1;
  aus += `<div class="band blatt"><div><span class="mono">Most visits</span><b>${spitze}–${(spitze + 1) % 24 || 24} Uhr</b></div>
      <div><span class="mono">Busiest day</span><b>${WTAG[wspitze]}</b></div>
      <div><span class="mono">From 6 PM</span><b>${prozent(100 * abend / ges, 0)}</b></div>
      <div><span class="mono">On weekends</span><b>${prozent(100 * (wt[5] + wt[6]) / ges, 0)}</b></div></div>
    <section class="blatt tafel">
      <header><h3>At what time</h3><p>Start of the visit</p></header>
      ${saeulen(st, i => i % 3 === 0 ? stunde(i) : '', Object.assign((i, z) => stunde(i) + '–' + bisStunde(i + 1) + ' Uhr: ' + mal(z, 'ein Besuch', 'Besuche'), { label: 'Visits by hour' }), 'saeulen--uhr')}
    </section>
    <section class="blatt tafel">
      <header><h3>Weekday and hour</h3><p>The brighter, the more visits</p></header>
      ${raster(d.raster)}
    </section>
    <section class="blatt tafel">
      <header><h3>By weekday</h3><p>Visits started on each day</p></header>
      ${wochentage(wt)}
    </section>`;
  return aus;
}
function raster(r) {
  const max = Math.max(1, ...r.flat());
  const kopfzeile = '<span></span>' + Array.from({ length: 24 }, (_, h) => `<span class="raster__h">${h % 3 === 0 ? h : ''}</span>`).join('');
  return `<div class="raster" role="img" aria-label="Visits by weekday and hour"><div class="rz-tip" hidden></div>${kopfzeile}
    ${r.map((zeile, w) => `<span class="raster__w">${WTAG[w].slice(0, 2)}</span>` + zeile.map((z, h) => `<i style="--a:${(z / max).toFixed(3)};--x:${h}" data-w="${w}" data-h="${h}" data-z="${z}"></i>`).join('')).join('')}</div>`;
}

/* Knopfleisten als Mulde (Robert 05.12.2026, Vorlage haptischer Schalter im Backoffice): der gewählte Knopf sitzt erhaben in Gold in der Mulde.
   Beim Wechsel fliesst er als zähe Goldmasse zum neuen Knopf (goldtropfen.js, Vorlage für alle neun Werkzeuge, Robert 05.12.2026: «so richtig elegant
   überfließen»). Die Leisten werden bei jedem Wechsel neu gezeichnet; der dritte Wert (Name der Leiste) lässt die neue Leiste den Fluss der alten übernehmen. */
const MK_AN = {};
/* registre-F18 (Robert 09.12.2026: Bewegung heraus, wo es ruckelt): nach Zeitraum und Filter steht der Goldknopf gleich auf der neuen Wahl, ohne Fluss */
let GOLD_STILL = false;
function mulden(el) {
  const zahl = {};   /* jede Leiste ihr eigener Name (Übersicht: zwei Zeitraum-Leisten; mit einem gemeinsamen Namen nahm die untere der oberen den Flug weg, der obere Knopf sprang) */
  $$('.tabs, .seg.zeitraum, .wahl3--filter', el).forEach(m => {
    const an = m.querySelector(':scope > .an'); if (!an) return;
    const key = m.classList.contains('tabs') ? 'tabs' : m.classList.contains('seg') ? 'seg' : 'filter';
    if (!GOLD_STILL && MK_AN[key] !== undefined && MK_AN[key] !== an.textContent) an.classList.add('mk-spaet');   /* Schrift wird dunkel, wenn das Gold ankommt (look.css) */
    MK_AN[key] = an.textContent;
    m.classList.add('mulde');
    if (!m.querySelector(':scope > .mk')) { const k = document.createElement('span'); k.className = 'mk nl-knopf'; k.setAttribute('aria-hidden', 'true'); k.setAttribute('data-wo-bw-nie', '');   /* nie im Einflug von unten: der Goldknopf bleibt auf der Höhe seines Knopfs (Robert 05.12.2026) */ m.prepend(k); }
    zahl[key] = (zahl[key] || 0) + 1;
    goldTropfen(m, ':scope > .an', 'registre-' + key + '-' + zahl[key], GOLD_STILL ? { still: true } : undefined);
  });
  $$('.wahl3--filter', el).forEach(streifen);
  fotoKante(el);
}
/* registre-F10: am Handy ist die Filterreihe ein Streifen zum Wischen. Beim Neuzeichnen nach einer Wahl steht er wieder dort, wo er war, und die gewählte
   Wahl liegt ganz im Bild (sonst stand er wieder am Anfang, «Called» ausserhalb). Ein weicher Rand rechts oder links zeigt, dass es dort weitergeht. */
let STREIFEN_X = 0;
function streifen(m) {
  const rand = () => { const mehr = m.scrollWidth - m.clientWidth;
    m.classList.toggle('mehr-l', mehr > 2 && m.scrollLeft > 2); m.classList.toggle('mehr-r', mehr > 2 && m.scrollLeft < mehr - 2); };
  if (m.scrollWidth - m.clientWidth > 2) {
    const an = m.querySelector(':scope > .an'), w = m.clientWidth, luft = 44;
    let x = STREIFEN_X;
    if (an) { const l = an.offsetLeft, r = l + an.offsetWidth; if (l - luft < x) x = l - luft; else if (r + luft > x + w) x = r + luft - w; }
    m.scrollLeft = Math.max(0, x);
  }
  rand();
  m.addEventListener('scroll', () => { STREIFEN_X = m.scrollLeft; rand(); }, { passive: true });
}
/* ohne Kasten um die Leiste: das Kopffoto endet 20 px über der Reiterleiste, am Handy 14 px (Robert 05.12.2026: «dass dieser Button nicht so nah an dem Bild ist»; Prüfpunkt 45) */
function fotoKante(el) { $$('.wkopf', el || document).forEach(k => { const tb = k.querySelector('.tabs'); if (tb) k.style.setProperty('--ly', (tb.offsetTop - (innerWidth <= 620 ? 14 : 20)) + 'px'); }); }
addEventListener('resize', () => fotoKante());
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => fotoKante());
/* Wochentag und Stunde (Robert 05.12.2026: «da passiert gar nichts, wenn ich darüber scrolle»): beim Darüberfahren eine Karte mit Tag, Stunde, Besuchen
   und Anteil; Zeile und Spalte leuchten mit, die anderen Felder treten zurück */
function rasterTipp(r) {
  const tip = r.querySelector('.rz-tip'), ges = [...r.querySelectorAll('i')].reduce((a, i) => a + (+i.dataset.z || 0), 0) || 1;
  const aus = () => { tip.hidden = true; r.classList.remove('rz-an'); r.querySelectorAll('.an').forEach(x => x.classList.remove('an')); };
  r.addEventListener('pointerover', e => { const i = e.target.closest('i'); if (!i || !r.contains(i)) return;
    const w = +i.dataset.w, h = +i.dataset.h, z = +i.dataset.z;
    r.querySelectorAll('.an').forEach(x => x.classList.remove('an')); r.classList.add('rz-an');
    r.querySelectorAll(`i[data-w="${w}"], i[data-h="${h}"]`).forEach(x => x.classList.add('an'));
    const lab = r.querySelectorAll('.raster__w')[w]; if (lab) lab.classList.add('an');
    tip.innerHTML = `<span class="mono">${WTAG[w]}</span><b>${stunde(h)} – ${bisStunde(h + 1)}</b><span class="rz-z"><strong>${n(z)}</strong> ${z === 1 ? 'visit' : 'visits'} · ${prozent(100 * z / ges, 1)}</span>`;
    tip.hidden = false;
    const ri = r.getBoundingClientRect(), ii = i.getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight;
    let x = ii.left - ri.left + ii.width / 2 - tw / 2; x = Math.max(0, Math.min(ri.width - tw, x));
    let y = ii.top - ri.top - th - 10; if (y < -40) y = ii.bottom - ri.top + 10;
    tip.style.transform = `translate(${x.toFixed(0)}px, ${y.toFixed(0)}px)`; });
  r.addEventListener('pointerleave', aus);
}
/* Nach Wochentag (Robert 05.12.2026: kein Loch zwischen Tag und Balken, mit Farben): sieben Säulen über die volle Breite, der stärkste Tag hervorgehoben */
function wochentage(wt) {
  const max = Math.max(1, ...wt), ges = wt.reduce((a, x) => a + x, 0) || 1, top = wt.indexOf(Math.max(...wt));
  return `<div class="wt-saeulen">${wt.map((z, i) => `<div class="wt${i === top ? ' top' : ''}${i > 4 ? ' we' : ''}" style="--h:${Math.max(.04, z / max).toFixed(3)};--i:${i}">
    <span class="wt__z"><strong>${n(z)}</strong><em>${prozent(100 * z / ges, 0)}</em></span><span class="wt__s"><i></i></span><span class="wt__t">${WTAG[i].slice(0, 3)}${i === top ? '<small>Busiest</small>' : ''}</span></div>`).join('')}</div>
    <p class="fein wt-fein"><span class="punkt wt-p1"></span>Monday to Friday <span class="punkt wt-p2"></span>Weekend</p>`;
}
/* ---------- Zurück (Robert 05.12.2026: «der begleitet mich immer … dahin, wo ich herkomme») ----------
   Ziel: erst die vorherige Ansicht in Visitors (wie der Zurück-Knopf des Browsers), sonst das Werkzeug, aus dem man kam, sonst die Overview.
   In der Overview ohne Vorgänger steht er nicht.
   Lage (Robert 06.12.2026, 23:43 über den Oberchat: «Back to …» deckt nie Inhalt zu, gleich in allen neun Werkzeugen): oben im Kopf, rechts in der kleinen
   Kennzeile über dem Titel, gleiche Schrift und Grösse wie die Kennzeile, Pfeil links. Keine schwebende Pille, nichts mit position:fixed oder sticky. */
const WEGE = [];
function zielZurueck() {
  if (WEGE.length) { const z = WEGE[WEGE.length - 1]; return { name: TITEL[z] || 'Overview', los: () => history.back() }; }
  const h = window.LEISTE && LEISTE.herkunft && LEISTE.herkunft();
  if (h) return { name: h.name, los: () => LEISTE.wechsle(h.url) };
  if (S.ansicht !== 'start') return { name: 'Overview', los: () => gehe('start') };
  return null;
}
/* To the top (Oberchat 06.12.2026, ZURUECK.md «Knöpfe liegen nie übereinander»; Robert: «Und es darf nicht passieren, dass die Buttons irgendwo so übereinander
   liegen»): nie als Pille über dem Inhalt. Mit Seitenleiste ist er ihre letzte Zeile, in der Schrift ihrer Einträge, mit Pfeil nach oben; schmal (Handy) steht er
   in der Kopfleiste neben dem Knopf zum Control panel. Er erscheint wie bisher ab 400 px gescrollt und führt weich nach oben. */
let ZO = [];
const zoLos = () => scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
function zoKnoepfe() {
  ZO = ZO.filter(k => k.isConnected);
  const rahmen = $('#rand .dx-s6rahmen');
  if (rahmen && !rahmen.querySelector(':scope > .dx-hoch')) {
    const k = document.createElement('button'); k.type = 'button'; k.className = 'dx-hoch'; k.setAttribute('data-tipp', window.HAUS_T ? window.HAUS_T('To the top') : 'To the top'); k.hidden = true;
    k.innerHTML = '<svg class="dx-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg><span><b>To the top</b></span>';
    k.onclick = zoLos; rahmen.appendChild(k); ZO.push(k); }
  const kopf = $('#kopf');
  if (kopf && kopf.children.length && !kopf.querySelector('.kopf-hoch')) {
    const k = document.createElement('button'); k.type = 'button'; k.className = 'wk kopf-hoch'; k.hidden = true;
    k.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg><span>To the top</span>';
    k.onclick = zoLos;
    let r = kopf.querySelector(':scope > .kopf-r'); if (!r) { r = document.createElement('div'); r.className = 'kopf-r'; [...kopf.querySelectorAll(':scope > .wk')].forEach(w => r.appendChild(w)); kopf.appendChild(r); }
    r.insertBefore(k, r.firstChild); ZO.push(k); }
  /* Oben rechts am Rechner (Oberchat 06.12.2026, Robert: «ganz oben rechts … To-the-Top, und dann bin ich wieder ganz oben … überall in allen Tools»):
     Visitors hat am Rechner keine stehende Kopfleiste. Ab 400 px gescrollt steht darum über der Inhaltsspalte eine schmale gefüllte Leiste im Grundton
     (wie die Kopfleiste am Handy) mit dem Knopf rechts; der Inhalt läuft unter ihr durch, nichts liegt über ihm. Der Eintrag unten links bleibt. */
  if (!$('body > .zo-leiste')) {
    const l = document.createElement('div'); l.className = 'zo-leiste';
    const k = document.createElement('button'); k.type = 'button'; k.className = 'wk zo-oben';
    k.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg><span>To the top</span>';
    k.onclick = zoLos; l.appendChild(k); document.body.appendChild(l); if (!window.ResizeObserver) zoMass();   /* Nachprüfung 08.12.2026 (registre-F21): sonst misst der Beobachter gleich nach dem ersten Bild, nicht mitten im Start */
    /* registre-F36: die Breite folgt der Inhaltsspalte über einen Beobachter (Fenster, Seitenleiste ein- und ausgeklappt), nicht bei jedem Neuzeichnen gemessen */
    if (window.ResizeObserver && $('#ansicht')) { let w = 0; new ResizeObserver(() => { if (!w) w = requestAnimationFrame(() => { w = 0; zoMass(); }); }).observe($('#ansicht')); } }
}
/* Leiste so breit wie die Inhaltsspalte (links bis an die Seitenleiste, rechts bündig mit dem Inhalt) */
function zoMass() { const a = $('#ansicht'), l = $('body > .zo-leiste'); if (!a || !l) return; const q = a.getBoundingClientRect(), r = $('#rand'), rq = r && innerWidth > 900 ? r.getBoundingClientRect() : null;
  l.style.setProperty('--zo-l', Math.max(0, rq && rq.width ? Math.round(rq.right) + 12 : Math.round(q.left) - 24) + 'px'); l.style.setProperty('--zo-r', Math.max(0, Math.round(innerWidth - q.right)) + 'px'); }
addEventListener('resize', () => zoMass());
let ZO_AN = false;
function zurueckKnopf() {
  if (!ZO_AN) { ZO_AN = true; addEventListener('scroll', zoLage, { passive: true }); }
  zoKnoepfe(); zoLage();
  const zeile = $('#ansicht .wkopf .wki > .mono'); if (!zeile) return;
  let k = zeile.querySelector(':scope > .zk');
  const z = zielZurueck();
  if (!z) { if (k) k.remove(); return; }
  if (!k) { k = document.createElement('button'); k.type = 'button'; k.className = 'zk'; zeile.appendChild(k); }
  k.onclick = () => { const zz = zielZurueck(); if (zz) zz.los(); };
  k.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg><span>Back to ${esc(z.name)}</span>`;
  k.setAttribute('aria-label', 'Back to ' + z.name);
}
function zoLage() { const weg = (WK_SY === null ? scrollY : WK_SY) < 400; ZO.forEach(k => { if (k.hidden !== weg) k.hidden = weg; });
  /* registre-F47: die Klasse sitzt an der Leiste selbst, nicht am html-Element (sonst rechnet der Browser beim Überschreiten der 400 px die Stile der ganzen Seite neu) */
  const l = $('body > .zo-leiste'); if (l && l.classList.contains('zo-an') === weg) l.classList.toggle('zo-an', !weg); }
function seiten() {
  const d = S.d;
  let aus = kopf('Pages', 'What guests <em>look at.</em>', einzeln() ? 'Every page of the website with the number of views, the time guests stay on it on average, and how often it lay on the path of a guest who then asked for a room or a table.'
    : 'Every page of the website with the number of views and the time guests stay on it on average.', zeitraum()) + hinweisBeispiel();
  if (d.leer) return aus + leer();
  const max = Math.max(1, ...d.seiten.map(x => x.n));
  /* Robert 05.12.2026: weniger Leerraum, breitere Balken; Zahl, Balken und Anteil in einer Spalte, Zeit und «On the way» mit Zeichen */
  const alle = d.seiten.reduce((a, x) => a + x.n, 0) || 1;
  aus += `<section class="blatt tabelle sz">
    <div class="zeile zeile--kopf"><span>Page</span><span>Views</span><span>Average time</span><span>On the way</span></div>
    ${d.seiten.map((x, i) => `<div class="zeile" style="--i:${Math.min(i, 20)}"><span class="zeile__n"><b>${mitBild(x.s)}</b></span>
      <span class="sz-v"><strong>${n(x.n)}</strong><span class="sz-bar"><i style="width:${(100 * Math.max(.02, x.n / max)).toFixed(1)}%"></i></span><em>${prozent(100 * x.n / alle, 0)}</em></span>
      <span class="sz-k">${ic('uhr')}${x.sek != null ? dauer(x.sek, true) : '–'}</span><span class="sz-k">${ic('weg')}${x.buchung ? n(x.buchung) : '–'}</span></div>`).join('')}
  </section>
  <p class="fein">Pages not listed were not opened in this period. The language the browser is set to is under «Origin».</p>`;
  return aus;
}

function verlauf() {
  const d = S.d, u = d.summe, v = d.vorher;
  let aus = kopf('Trend', 'How visits <em>develop.</em>', `The last ${n(d.tage)} days next to the ${n(d.tage)} days before (<span>${esc(datum(v.von))} to ${esc(datum(v.bis))}</span>). Light in the background: the same day in the period before.`, zeitraum()) + hinweisBeispiel();
  if (d.leer && !v.besuche) return aus + leer();
  const viele = d.je_tag.length, schritt = viele <= 7 ? 1 : viele <= 31 ? 5 : 15;
  const zeitFmt = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') + ' min';
  /* Robert 05.12.2026: «Next to the period before» als Karten mit Zeichen, grosser Zahl, zwei Balken (jetzt, vorher) und Veränderung; volle Breite */
  const zeile = (name, a, b, fmt = n, umgekehrt, i = 'besuch') => {
    const m = Math.max(+a || 0, +b || 0) || 1;
    return `<div class="vk"><div class="vk__k"><span class="vzk__i">${ic(i)}</span><span>${name}</span></div><b class="vk__z">${a == null ? '–' : fmt(a)}</b>
      <div class="vk__bars"><i style="width:${(100 * (+a || 0) / m).toFixed(1)}%"></i><i class="vor" style="width:${(100 * (+b || 0) / m).toFixed(1)}%"></i></div>
      <div class="vk__f"><span>Before ${b == null ? '–' : fmt(b)}</span>${vergleich(a, b, umgekehrt).replace(' on before', '').replace('same as before', 'same')}</div></div>`; };
  const karten = [zeile('Visits', u.besuche, v.besuche, n, false, 'besuch'), zeile('Pages viewed', u.seiten, v.seiten, n, false, 'seiten'),
    zeile('Pages per visit', u.seiten_je_besuch, v.seiten_je_besuch, x => Number(x).toLocaleString('de-DE'), false, 'buch'), zeile('Time per visit', u.dauer_mittel, v.dauer_mittel, x => zeitFmt(x), false, 'uhr'),
    /* TIDE (wie KINILAW): statt «Instagram or TravelGO» (gibt es nicht) die Zahl der Länder, damit acht Karten bleiben (4 + 4, nie eine halbe Reihe) */
    zeile('On the way', u.buchung, v.buchung, n, false, 'weg'), zeile('Countries', u.laender, v.laender, n, false, 'flagge'),
    zeile('Asked for a room', u.kontakt, v.kontakt, n, false, 'bett'), zeile('Asked for a table', u.route, v.route, n, false, 'menu')].filter(Boolean);
  const spalten = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 3, 7: 4, 8: 4 }[karten.length] || 4;
  aus += `<section class="blatt tafel">
      <header><h3>Visits per day</h3><p><span class="punkt"></span>this period <span class="punkt punkt--hell"></span>before</p></header>
      ${saeulen(d.je_tag.map(t => t.besuche), i => (viele - 1 - i) % schritt === 0 ? kurzDatum(d.je_tag[i].tag) : '', Object.assign((i, z) => tagesTipp(d.je_tag[i].tag, z) + ' · vorher ' + n(d.vor_tag[i]), { label: 'Visits per day next to the period before' }), 'saeulen--vgl', d.vor_tag)}
    </section>
    <section class="blatt vk-blatt"><header class="uw-kopf"><h3>Next to the period before</h3><span class="mono">${esc(datum(v.von))} to ${esc(datum(v.bis))}</span></header>
      <div class="vk-raster" style="--sp:${spalten};--sp2:${spalten % 2 ? spalten : 2}">${karten.join('')}</div>
    </section>
    <section class="blatt"><header><h3>Week by week</h3></header>
      ${wochen(d.wochen)}
    </section>`;
  if (d.land_verlauf.length) aus += `<section class="blatt tafel"><header><h3>Main countries over time</h3><p>Visits per day</p></header>
      <div class="lk-raster" style="--sp:${Math.max(1, d.land_verlauf.length)};--sp2:${d.land_verlauf.length % 2 ? d.land_verlauf.length : 2}">${d.land_verlauf.map(x => landKarte(x, u.besuche)).join('')}</div>
    </section>`;
  return aus;
}
function wochen(w) {
  const max = Math.max(1, ...w.map(x => x.besuche / x.tage));
  return `<ol class="wochen">${w.map((x, i) => `<li style="--i:${i}"><span>${kurzDatum(x.von)}–${kurzDatum(x.bis)}${x.tage < 7 ? `<small>${x.tage} ${x.tage === 1 ? 'day' : 'days'}</small>` : ''}</span>
    <span class="rang__b"><i style="--w:${Math.max(.02, (x.besuche / x.tage) / max).toFixed(3)}"></i></span><b>${n(x.besuche)}</b><em>${x.buchung == null ? n(x.besuche ? Math.round(x.besuche / x.tage) : 0) + ' a day' : n(x.buchung) + ' on the way'}</em></li>`).join('')}</ol>
    <p class="fein">Monday to Sunday. Weeks cut at the edge: the bar shows the average per day.</p>`;
}
/* Hauptländer im Verlauf (Robert 05.12.2026): je Land eine Karte mit dem Länderbild, Name, Besuchen, Anteil und weicher Verlaufslinie */
function landKarte(x, alle) {
  const z = x.n.reduce((a, b) => a + b, 0), hoch = Math.max(0, ...x.n), bild = LAND_BILD.has(x.k) ? `<img src="look/land/${x.k.toLowerCase()}.webp" alt="" decoding="async">` : `<span class="lk__ers">${ic('flagge')}</span>`;
  return `<div class="lk"><div class="lk__bild">${bild}<div class="lk__t"><b>${tx(land(x.k))}</b></div></div>
    <div class="lk__zahl"><strong>${n(z)}</strong><span>${z === 1 ? 'visit' : 'visits'}${alle ? ' · ' + prozent(100 * z / alle, 0) + ' of all' : ''}</span></div>
    <div class="lk__linie">${linieWeich(x.n)}</div><div class="lk__f"><span>Most in one day: ${n(hoch)}</span></div></div>`;
}
function linieWeich(werte) {   /* weiche Linie (Catmull-Rom), Fläche mit Verlauf nach unten */
  const b = 300, h = 80, max = Math.max(1, ...werte), st = werte.length > 1 ? b / (werte.length - 1) : b;
  const P = werte.map((z, i) => [i * st, h - 6 - (h - 16) * z / max]);
  let dpfad = `M${P[0][0].toFixed(1)},${P[0][1].toFixed(1)}`;
  for (let i = 0; i < P.length - 1; i++) { const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2;
    dpfad += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`; }
  const id = 'lkv' + Math.random().toString(36).slice(2, 8);
  return `<svg viewBox="0 0 ${b} ${h}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6d1ae" stop-opacity=".32"/><stop offset="1" stop-color="#e6d1ae" stop-opacity="0"/></linearGradient></defs>
    <path d="${dpfad} L${b},${h} L0,${h}Z" fill="url(#${id})"/><path class="lk__l" d="${dpfad}"/></svg>`;
}

function buchung() {
  const d = S.d, w = d.werte;
  let aus = kopf('On the way', 'How often guests <em>ask.</em>', einzeln() ? 'A guest is on the way when they send a room or table inquiry on the page «Inquiry». Here you see how often that happens and which pages the guest looked at before.'
    : 'A guest is on the way when they send a room or table inquiry on the page «Inquiry».', zeitraum()) + hinweisBeispiel();
  if (d.leer) return aus + leer();
  /* Robert 05.12.2026: je Kachel ein Ring mit dem Anteil; die Taps als Kreis und Balken mit den echten Logos und Farben der Dienste */
  const ring = (a, schlecht) => { const C = 119.38, v = Math.max(0, Math.min(100, +a || 0)); return `<svg class="uw-ring${schlecht ? ' schlecht' : ''}" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19"/><circle class="v" cx="22" cy="22" r="19" stroke-dasharray="${(C * v / 100).toFixed(2)} ${C}"/></svg>`; };
  const k = (key, name, text, ohne, schlecht) => { const x = w[key] || {}, da = x.von > 0;
    return `<div class="wert blatt uw-k"><span class="mono">${name}</span><div class="uw-z"><b>${da ? prozent(x.anteil) : '–'}</b>${ring(da ? x.anteil : 0, schlecht)}</div><p>${da ? text(x) : ohne}</p></div>`; };
  const auf = z => z === 1 ? 'view' : 'views';
  aus += `<div class="werte">
    ${k('start', 'From the start page', x => n(x.zahl) + ' of ' + n(x.von) + ' ' + auf(x.von) + ' of the start page were in visits that then asked for a room or a table', 'The start page was not opened yet.')}
    ${k('karte', 'From the rooms page', x => n(x.zahl) + ' of ' + n(x.von) + ' ' + auf(x.von) + ' of the rooms page were in visits that then asked for a room or a table', 'The rooms page was not opened yet.')}
    ${k('booking', 'Room inquiries', x => n(x.zahl) + ' of ' + n(x.von) + ' inquiries were for a room, ' + n(x.anfrage) + ' for a table', 'Nobody asked yet.')}
    ${k('abbruch', 'Inquiry page without an inquiry', x => n(x.zahl) + ' of ' + n(x.von) + ' views of the inquiry page ended without an inquiry', 'The inquiry page was not opened yet.', true)}
    ${k('tisch', 'From the bar and spa pages', x => n(x.zahl) + ' of ' + n(x.von) + ' ' + auf(x.von) + ' of the bar and spa pages were in visits that then asked for a room or a table', 'The bar and spa pages were not opened yet.')}
    ${k('anfrage', 'From the restaurants page', x => n(x.zahl) + ' of ' + n(x.von) + ' ' + auf(x.von) + ' of the restaurants page were in visits that then asked for a room or a table', 'The restaurants page was not opened yet.')}
  </div>
  ${taps(w)}
  <div class="zwei zwei--fuell">
    <section class="blatt"><header><h3>Pages before the next step</h3></header>
      ${balken(d.seiten.filter(x => x.buchung).sort((a, b) => b.buchung - a.buchung).slice(0, 8).map(x => ({ k: x.s, n: x.buchung })), x => mitBild(x.k), null, d.seiten.reduce((a, x) => a + (x.buchung || 0), 0))}</section>
    <div class="stapel">
      <section class="blatt"><header><h3>From visit to inquiry</h3></header>${trichter(w)}</section>
      <section class="blatt"><header><h3>Week by week</h3></header>${balken(d.wochen.map(x => ({ k: x, n: x.buchung })), x => kurzDatum(x.k.von) + '–' + kurzDatum(x.k.bis), x => x.k.tage < 7 ? x.k.tage + (x.k.tage === 1 ? ' day' : ' days') : '', d.summe.buchung)}</section>
    </div>
  </div>`;
  return aus;
}
/* Weg zur Tür: dieselben Stufen und Namen liest das Control panel (Fehlerbuch 10a: nie eine eigene Ableitung, kein Anteil über 100 %).
   Besuche → Seite «Visit» geöffnet (Aufrufe der Seite) → danach angerufen oder die Route geöffnet (Aufrufe von «Visit» auf dem Weg dahin, nie mehr als die Stufe davor). */
/* Taps auf der Website (Robert 05.12.2026): Kreis mit den Taps, daneben je Weg Zeichen, Balken, Zahl und Anteil.
   TIDE (13.12.2026): die zwei Wege der Website, Zimmer und Tisch auf der Seite «Anfrage» (Telefon, Route, Instagram, TravelGO gibt es dort nicht) */
function taps(w) {
  const ko = w.kontakt || {}, ro = w.route || {}, von = (w.abbruch || {}).von || 0;
  const reihen = [
    { k: 'tel', name: 'Room inquiry', z: ko.anruf || 0, f: '#F1DCAA', klasse: 'tel', zeichen: `<span class="uw-logo uw-logo--tel">${ic('bett')}</span>`, fein: 'Inquiry page · Room' },
    { k: 'tel2', name: 'Table inquiry', z: ro.zahl || 0, f: '#C9A15E', klasse: 'tel2', zeichen: `<span class="uw-logo uw-logo--tel2">${ic('menu')}</span>`, fein: 'Inquiry page · Table' }];
  const summe = reihen.reduce((a, r) => a + r.z, 0), gross = Math.max(1, ...reihen.map(r => r.z));
  if (!von) return `<section class="blatt uw-taps"><header><h3>Inquiries on the website</h3></header><p class="nichts">No page view yet.</p></section>`;
  const C = 2 * Math.PI * 70; let lauf = 0;
  const teile = summe ? reihen.map(r => { const l = C * r.z / summe, seg = `<circle cx="90" cy="90" r="70" stroke="${r.f}" stroke-dasharray="${Math.max(0, l - 3).toFixed(2)} ${C.toFixed(2)}" stroke-dashoffset="${(-lauf).toFixed(2)}" style="--c:${C.toFixed(2)}px;--f:${(l / C).toFixed(4)};--s:${(lauf / C).toFixed(4)}"/>`; lauf += l; return seg; }).join('') : '';
  return `<section class="blatt uw-taps"><header class="uw-kopf"><h3>Inquiries on the website</h3><span class="mono">In ${n(von)} page ${von === 1 ? 'view' : 'views'}</span></header>
    <div class="uw-in"><div class="uw-kreis"><svg viewBox="0 0 180 180" aria-hidden="true"><circle class="grund" cx="90" cy="90" r="70"/><g transform="rotate(-90 90 90)">${teile}</g></svg><div><b>${n(summe)}</b><span>${summe === 1 ? 'inquiry' : 'inquiries'}</span></div></div>
    <ul class="uw-reihen">${reihen.map(r => `<li class="uw-r ${r.klasse}">${r.zeichen}<div class="uw-n"><b>${r.name}</b>${r.fein ? `<small>${r.fein}</small>` : ''}</div><div class="uw-bar"><i style="width:${(100 * r.z / gross).toFixed(1)}%"></i></div><b class="uw-zahl">${n(r.z)}</b><span class="uw-ant">${summe ? prozent(100 * r.z / summe, 0) : '–'}</span></li>`).join('')}</ul></div></section>`;
}
function trichter(w) {
  const s = S.d.summe.besuche || 1, besuch = (S.d.seiten.find(x => x.s === 'kontakt.html') || {}), auf = Math.min(s, besuch.n || 0);
  const stufen = [['Visits', s], ['Inquiry page opened', auf], ['Then asked for a room or a table', Math.min(auf, besuch.buchung || 0)]];
  return `<ol class="trichter">${stufen.map(([name, z], i) => `<li style="--i:${i};--w:${Math.max(.04, (z || 0) / s).toFixed(3)}"><i></i><span>${name}</span><b>${z == null ? '–' : n(z)}</b>${i && z != null ? `<em>${prozent(100 * z / (stufen[i - 1][1] || 1), 0)} of these</em>` : '<em>&nbsp;</em>'}</li>`).join('')}</ol>
    <p class="fein">«Inquiry» counts every view of the page; a guest who opens it twice counts twice.</p>`;
}

/* registre-F01: die Website zählt selbst (unterbau/worker/src/zaehlung.js, messung.js; lokal registre.py). Was gezählt wird, steht dort. */
function zaehlung() {
  const satz = S.zahlenBsp ? 'The visit log is not connected to the website. The figures shown are examples.'
    : S.beispiel ? 'The examples show which details Visitors can display and how the visit count is designed.' : 'This view explains which details the visit count records and how long it keeps them.';
  return kopf('How we count', 'How visits <em>are counted.</em>', satz) + `
  <div class="zwei zx-zwei">
    <section class="blatt zx ja"><div class="zx__kopf"><span class="vz2__m">${ic('haken')}</span><h3>What is counted</h3></div><ul class="zx__l">
      ${zxz('seiten', 'Which pages were opened, in which order, and how long each one was in front')}
      ${zxz('flagge', 'Country and town, read from the connection')}
      ${zxz('handy', 'Whether it was a mobile phone, a tablet or a computer, and the language set in the browser')}
      ${zxz('link', 'Which website the guest came from (only the name, like google.com or instagram.com)')}
      ${zxz('mail', 'That a room or table inquiry was sent on the page «Inquiry», never what is written in it')}</ul></section>
    <section class="blatt zx nie"><div class="zx__kopf"><span class="vz2__m">${ic('kreuz')}</span><h3>What is never counted</h3></div><ul class="zx__l">
      ${zxz('tastatur', 'No name, no email, nothing a guest types')}
      ${zxz('keks', 'No cookie and nothing stored on the guest’s device')}
      ${zxz('weg', 'The address of the connection is never stored. Pages of one visit are joined by a code that changes every day')}
      ${zxz('auge', 'No ads and no sharing: the numbers stay with the house')}
      ${zxz('rechner', 'Robots, like search engines, are left out')}</ul></section>
  </div>
  <section class="blatt zx gut"><div class="zx__kopf"><span class="vz2__m">${ic('buch')}</span><h3>Good to know</h3></div><dl class="zx__d">
    ${zxg('haus', 'Your own devices', 'After you sign in, visits from this device are not counted.')}
    ${zxg('verlauf', 'How long', 'Visits are kept for 400 days, then deleted.')}
    ${zxg('uhr', 'Time', 'All times are Hamburg time.')}
    ${S.ohneBsp || S.zahlenBsp ? '' : zxg('besuch', 'Test data', 'The button «Show test data» shows made-up visits, marked as test data on every view. They never mix with the real numbers.')}
    ${zxg('schloss', 'Access', 'Use the Control panel to open Visitors.')}</dl></section>`;
}
/* «How we count» (Robert 05.12.2026: «eleganter, schöner, luxuriös und übersichtlicher»): je Punkt eine Zeile mit Zeichen, feine Linien dazwischen */
const zxz = (i, t) => `<li><span class="vzk__i">${ic(i)}</span><span>${t}</span></li>`;
const zxg = (i, k, t) => `<div><dt><span class="vzk__i">${ic(i)}</span>${k}</dt><dd>${t}</dd></div>`;

/* ---------- Start ---------- */
async function zeichenLaden() {   /* Die TIDE-Welle aus dem Kleid wird innerhalb der Kachel in ihrer Schriftfarbe gezeichnet. */
  try { const r = await fetch(WO_HAUS.zeichen); const t = await r.text(); const m = t.match(/<svg[^>]*>([\s\S]*)<\/svg>/); if (m) $('#zeichen').innerHTML = m[1]; } catch (e) { /* ohne Zeichen geht alles weiter */ }
}
(async function () {
  $('#tuer h1').textContent = NAME + ' does not start.'; document.title = NAME + ' · ' + WO.haus.name; $('#rand').setAttribute('aria-label', 'Tools of ' + WO.haus.name);   /* Name nur aus dem Kleid */
  /* Robert 05.12.2026: jeder Besuch beginnt wie beim ersten Öffnen (Overview, 30 days); nichts von der Ansicht wird gemerkt. Kommt man mit «Zurück»
     wieder her, gelten Ansicht und Testschalter aus der alten Adresse nicht. Ein Link mit #Ansicht (Guide, Control panel) öffnet weiter dort. */
  try { const nav = performance.getEntriesByType('navigation')[0]; if (nav && nav.type === 'back_forward') { history.replaceState(null, '', location.pathname); S.beispiel = false; S.echt = false; } } catch (e) { /* alte Browser */ }
  const h = location.hash.slice(1); if (TITEL[h]) S.ansicht = h;
  /* Die gemeinsame Handy-Schublade setzt «Tools» in den Kopf, bevor die Zahlen da sind. */
  kopfLeiste();
  /* Testdaten entfernen (Robert 05.12.2026): Ordner beispiel/ löschen. Fehlt er, gibt es keine Testdaten und keinen Knopf «Show test data» mehr */
  /* Seitenleiste sofort da (Werkzeugwechsel ohne leere Fläche, Robert 05.12.2026); der Stand kommt mit den Zahlen. Hat das kleine Skript in index.html
     sie schon im ersten Bild gezeichnet, nur den Bereich nachführen: neu zeichnen würde die Ankunft (Gold fliesst vom alten Werkzeug her) abbrechen */
  if ($('#rand .dx-unter')) LEISTE.auffrisch($('#rand'), '', S.ansicht); else LEISTE.setze($('#rand'), 'registre', '', unterBereiche());
  /* Prüfung 07.12.2026, registre-F28, F21: alle Abrufe gleichzeitig statt nacheinander; die festen Dateien dürfen aus dem Zwischenspeicher kommen
     (der Browser fragt nach, ob sie neu sind), nur die Zahlen kommen immer frisch. Die Testdaten (?beispiel=1) warten auf die Antwort, ob es sie gibt. */
  const json = (u, setze) => fetch(u, { cache: 'no-cache' }).then(r => r.ok ? r.json().then(setze) : null).catch(() => null);
  const bsp = fetch('beispiel/30.json', { cache: 'no-cache' }).then(r => { S.ohneBsp = r.status === 404 || r.status === 410; }, () => { S.ohneBsp = false; });
  const woerter = x => Object.fromEntries(Object.entries(istObjekt(x) ? x : {}).filter(([, v]) => typeof v === 'string'));
  const fest = Promise.all([zeichenLaden(), json('seiten.json', x => { S.namen = woerter(x); }),
    json('seiten-bilder.json', x => { S.bilder = woerter(x); }),
    json('seiten-fotos.json', x => {
      S.fotos = Object.fromEntries(Object.entries(istObjekt(x) ? x : {}).filter(([, v]) => Array.isArray(v) && v.every(f => typeof f === 'string')));
    })]);
  /* Zahlen-Schalter des Hauses (Robert 08.12.2026: «erstmal nur Demodaten bei Besuchern überall, wo Statistiken sind … alles erstmal Testdaten»):
     _werkzeuge/_haus/haus.json, Feld «zahlen». «beispiel»: Visitors zeigt immer die Testdaten (beispiel/<tage>.json), ohne «Back to real visits»; «echt» oder ohne
     Datei: wie bisher die gezählten Besuche. Julie sieht den Schalter nicht, umgestellt wird von uns. Die Zählung läuft in beiden Fällen weiter. */
  const schalter = (window.LEISTE && LEISTE.haus ? LEISTE.haus : fetch('../_haus/haus.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : {})).then(x => !!x && x.zahlen === 'beispiel').catch(() => false);   /* registre-F40: dieselbe Antwort wie die Seitenleiste */
  const zahlen = Promise.all([bsp, schalter]).then(([, sb]) => { if (sb && !S.ohneBsp) { S.zahlenBsp = true; S.beispiel = true; } return lade(); });
  try { await Promise.all([zahlen, bsp, fest]); }
  catch (e) {
    $('#tuer').hidden = false; $('#tuer-t').textContent = e.message; try { if (window.TS_SICHER) TS_SICHER.melden('Visitors · Tür beim Start: ' + e.message); } catch (x) { /* */ } $('#ansicht').innerHTML = ''; rand();
    $('#tuer').__start = false; $('#tuer .tuer-start')?.remove();
    const randStatus = $('#rand .dx-jetzt i'), randText = randStatus.textContent;
    randStatus.textContent = 'Does not start';
    /* registre-F33: antwortet unter dieser Adresse kein Dienst (404), führt ein Knopf zu den Testdaten, solange es sie gibt */
    $('#tuer').insertAdjacentHTML('beforeend', `<p class="tuer-zu__kn">${wk('Reload', 'verlauf', 'data-neu', 'gold')}${S.ohneBsp || S.beispiel ? '' : wk('Show test data', 'auge', 'data-tuer-bsp')}<a class="wk" href="${esc(STUBE)}">${ic('haus')}${esc(STUBE_N)}</a></p>`);
    $('#tuer [data-neu]').onclick = () => location.reload();
    const tb = $('#tuer [data-tuer-bsp]');
    if (!tb) return;
    await new Promise(resolve => {
      tb.onclick = async () => {
        tb.disabled = true;
        try {
          await Promise.all([lade(++LADE, true), fest]);
          beispielAdresse(true);
          resolve();
        } catch (fehler) {
          $('#tuer-t').textContent = fehler.message;
          tb.disabled = false;
        }
      };
    });
    $('#tuer').hidden = true;
    randStatus.textContent = randText;
  }
  /* Tor 30.10.2026: in niedrigen Fenstern kommt die Leiste erst nach dem ersten Scrollen (culinarium.css, Punkt 22).
     Rest-Prüfung 09.12.2026, registre-F21: die Scroll-Lage wird vor dem Zeichnen gelesen; danach gelesen erzwang sie Stil und Layout der neuen Ansicht (50 ms, viermal gebremst) */
  const gerollt = () => document.body.classList.toggle('rg-gerollt', scrollY > 40); gerollt();
  rand(); leiste(); MULDEN_SPAETER = true; zeichne(); zurueckKnopf();
  addEventListener('scroll', gerollt, { passive: true });
  const zurAdresse = () => { const z = location.hash.slice(1) || 'start'; if (TITEL[z] && z !== S.ansicht) gehe(z, undefined, true); };
  window.addEventListener('hashchange', zurAdresse); window.addEventListener('popstate', zurAdresse);
  /* Rest-Prüfung 09.12.2026, registre-F29: «Today» bleibt nicht der Tag, an dem die Seite geladen wurde. Kommt Julie in den Tab zurück und ist seit dem letzten
     Laden ein neuer Tag in Hamburg oder mehr als zehn Minuten vergangen, kommen die Zahlen still neu (wie «Reload», ohne Meldung). Bleibt der Tab offen und
     sichtbar, prüft eine Uhr jede Minute, ob in Hamburg ein neuer Tag begonnen hat. */
  GELADEN = Date.now();
  const nachsehen = (auchZeit) => {
    if (document.hidden || !S.d || GEIST || BLENDE || LADE_TAGE !== null) return;
    if (S.d.bis === heuteHaus() && !(auchZeit && Date.now() - GELADEN > 10 * 60e3)) return;
    frisch(false, true);
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) nachsehen(true); });
  setInterval(() => nachsehen(false), 60e3);
  /* Zurück-Knopf: holt der Browser die Seite aus dem Zwischenspeicher, öffnet sie neu wie beim ersten Mal */
  addEventListener('pageshow', e => { if (e.persisted) location.replace(location.pathname); });
  window.BG_REGISTRE = 1;
  window.BG_REGISTRE_STAND = () => JSON.parse(JSON.stringify(Object.assign({ _ablage: S.ablage, _uhr: S.uhr }, S.d)));   /* nur lesen: was gerade angezeigt wird (Prüfläufe) */
  document.dispatchEvent(new Event('registre-bereit'));
})();

/* Lange Besuche: Robert 28.11.2026 (Abnahme, Frage 2): «Kopf mit Ort im Bild». Die Karte des gewählten Besuchs steht nach jeder Wahl mit ihrem Kopf
   24 px unter dem Fensterrand. Ist sie höher als das Fenster, fährt sie beim Scrollen mit, bis ihr Ende 24 px über dem unteren Rand steht, und beim
   Hochscrollen wieder zurück, bis der Kopf oben steht (wie die Seitenleiste, leiste.js › mitfahren). Vorher klebte immer das Ende im Bild und der Ort lag
   über dem Rand (Vorlage Schäfli 21.10.2026). Nur am Rechner (ab 1181 px), nur über top. */
/* Prüfung 07.12.2026, registre-F34: Scrollen rechnet höchstens einmal je Bild (requestAnimationFrame). Die Karte kennt der Beobachter, gesucht wird sie nur,
   wenn sich die Ansicht ändert; Höhe der Karte und Breite des Fensters werden nur bei einer Änderung neu gelesen, top wird nur geschrieben, wenn es sich ändert. */
(function () {
  const RAND0 = 24, BREIT = matchMedia('(min-width:1181px)');
  let RAND = RAND0, y = null, letzt = 0, karte = null, w = 0, neu = false, f = null, h = 0, topAlt = '', suchen = true;
  const hoehe = new ResizeObserver(() => { h = f ? f.offsetHeight : 0; bald(); });
  /* ab 400 px gescrollt steht oben die Leiste mit «To the top» (zoKnoepfe): die Karte steht dann 24 px unter ihr statt unter dem Fensterrand */
  let zoH = 0; const randJetzt = () => { if (scrollY < 400) return RAND0; if (!zoH) { const l = $('body > .zo-leiste'); zoH = l ? l.offsetHeight : 0; } return RAND0 + zoH; };
  addEventListener('resize', () => { zoH = 0; });
  function setze() {
    w = 0;
    if (suchen) { suchen = false; const g = $('#ansicht .detail'); if (g !== f) { if (f) hoehe.unobserve(f); f = g; topAlt = ''; if (f) { hoehe.observe(f); h = f.offsetHeight; } } }
    if (!f) { karte = null; return; }
    const r0 = RAND; RAND = randJetzt(); if (y !== null && RAND !== r0) y += RAND - r0;
    if (!BREIT.matches) { if (topAlt) { f.style.top = ''; topAlt = ''; } y = null; return; }
    const unten = Math.min(RAND, innerHeight - RAND - h), p = scrollY;
    let erst = false;
    if (neu || y === null || f !== karte) { y = RAND; karte = f; erst = neu; neu = false; }
    else y = Math.max(unten, Math.min(RAND, y - (p - letzt)));
    letzt = p;
    const t = y + 'px'; if (t !== topAlt) { f.style.top = t; topAlt = t; }
    /* weit unten in der Liste stösst die Karte an das Ende der Liste und wird hochgeschoben: dann rückt die Seite so weit, dass der Kopf mit dem Ort zu sehen ist */
    if (erst) { const q = f.getBoundingClientRect().top; if (q < RAND - 1) window.scrollBy({ top: q - RAND, behavior: 'instant' }); }
  }
  const bald = () => { if (!w) w = requestAnimationFrame(setze); };
  /* eine neue Karte (Wahl eines Besuchs, neue Ansicht): wieder mit dem Kopf oben */
  new MutationObserver(ms => { suchen = true; if (ms.some(m => m.target.closest && (m.target.closest('.detail') || m.target.querySelector && m.target.querySelector('.detail')))) neu = true; bald(); })
    .observe($('#ansicht'), { childList: true, subtree: true });
  addEventListener('scroll', bald, { passive: true });
  addEventListener('resize', bald);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(bald);
})();

/* Kopffotos aller Bereiche vorladen (Robert 06.12.2026: kein unscharfer Platzhalter, der Klick wartet nie auf Bilder) */
fotosVorladen();

/* registre-F08 (Behebung Oberchef 09.12.2026): Die Leiste unten steht fest über der Inhaltsspalte; die Spalte bekommt unten so viel Platz, wie die Leiste hoch ist. */
(function () {
  function lege() {
    var l = document.querySelector('.vx footer.wleist'), m = document.querySelector('.vx-main'); if (!l || !m) return;
    var r = m.getBoundingClientRect(), h = l.offsetHeight;
    l.style.setProperty('--leiste-l', r.left + 'px'); l.style.setProperty('--leiste-b', r.width + 'px');
    m.style.setProperty('--leiste-h', h ? (h + 32) + 'px' : '0px');
  }
  function los() { lege(); var l = document.querySelector('.vx footer.wleist'), m = document.querySelector('.vx-main');
    if (window.ResizeObserver) { var ro = new ResizeObserver(lege); if (l) ro.observe(l); if (m) ro.observe(m); }
    if (l && window.MutationObserver) new MutationObserver(lege).observe(l, { childList: true, subtree: true });
    addEventListener('resize', lege); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', los); else los();
})();
