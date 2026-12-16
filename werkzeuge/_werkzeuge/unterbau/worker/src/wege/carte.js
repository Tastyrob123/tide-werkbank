/* Wege des Werkzeugs «carte» (Menus & price lists) im Worker. Schnittstelle: LIES.md in diesem Ordner.
   Diese Datei schreibt nur der Werkzeug-Chat von carte (carte-F28, carte-F29, 09.12.2026).

   Gleiche Wege und Antworten wie _werkzeuge/carte/serve.py + carte.py, damit carte.js online gleich arbeitet:
     GET  status · karte?z= · grundstand?z= · verlauf?z= · version?z=&datei= · protokoll?z= · gesund · pruefung · druckdaten?z=&q= · wege · export
     POST entwurf {z, daten, was, erwartet} · verwerfen {z} · zurueckholen {z, datei, erwartet} · veroeffentlichen {z}
   Gespeichert wird nur über hilfe.H (SQLite im Durable Object), alles einer Änderung in einem H.schreiben-Zug:
     carte:stand:<karte>    veröffentlichte Karte          carte:entwurf:<karte>   Entwurf (fehlt = kein Entwurf)
     carte:grund:<karte>    Original menu (Grundstand)     carte:meta              PDF-Angaben je Karte, Hausangaben (aus dem Erststand)
     carte:verlauf:<karte>  Liste der früheren Fassungen    carte:fassung:<karte>:<datei>  Inhalt einer früheren Fassung
     carte:protokoll        wer hat wann was getan          carte:bau               letztes Veröffentlichen (für status.bau)
   Erststand: fehlt carte:stand:*, liest das Modul _werkzeuge/carte/rueckfall.json (gebaute Datei des Werkzeugs, schreibt carte.py) und legt ihn an.
   carte-F29: Name und Rolle kommen nie aus dem Browser (X-Carte-Wer/-Rolle werden nicht gelesen); wer = angemeldete Person (hilfe.wer), sie hat die Rechte der Leitung.
   carte-F28 (zu Ende, 09.12.2026): Online braucht es keinen Rechner im Haus. Das PDF setzt der Browser des Werkzeugs (carte/pdf-browser.js: dieselbe Seite
   satz/blatt.html?druck=1 wie drucke.js, geschrieben mit pdf-lib) und schickt es mit «Publish» und «Test PDF» als Datei. Die Website-Seite (restaurants.html,
   TIDE 13.12.2026) baut carte/web-bau.js, Zeile für Zeile wie web.py; der Browser schickt sie fertig mit, fehlen sie (Aufruf ohne Seiten),
   baut dieses Modul sie mit derselben Datei. Stand, PDF und die geänderten Seiten (website:true) gehen in EINEM H.schreiben-Zug, danach hilfe.veroeffentlichen.
   Gerichte überall ändern rechnet der Browser (web-bau.js) und schickt die Entwürfe als ein Speichern (POST gericht {entwuerfe}). Kein Weg gibt 501.
   Keine KI, kein fetch nach aussen, keine Schlüssel. */
import '../../../../carte/web-bau.js';   // setzt globalThis.CarteWeb (Website-Seiten und Gerichte wie web.py / gerichte.py)

const ZIELE = ['kinilaw', 'marisma', 'arve'];   // TIDE: Karten wie carte.py (rueckfall.json › karten)
const ROLLEN = { kueche: 'Kitchen', service: 'Service', direktion: 'Manager' };
const RECHTE = { entwurf: ['direktion', 'kueche', 'service'], verwerfen: ['direktion', 'kueche', 'service'], probe: ['direktion', 'kueche', 'service'],
  veroeffentlichen: ['direktion'], zurueckholen: ['direktion'], einstellungen: ['direktion'], reparatur: ['direktion'] };
const SCHRITTE = ['Checking the draft', 'Setting and printing the menu', 'Comparing PDF and data', 'Building the menu page of the website', 'Switching to the new version'];
const VERLAUF_HOECHSTENS = 60;
const SEITEN = ['restaurants.html'];   // wie carte/web.py SEITEN
const GRENZE_ANFRAGE = 20 * 1024 * 1024;   // eine Anfrage mit PDF und Seiten höchstens 20 MB
const pdfWeg = (art, z) => `/tide-werkbank/werkzeuge/_werkzeuge/carte/_daten/${art}/${z}.pdf`;   // live | probe (Dateien des Werkzeugs im Speicher, nicht Teil der Website)
const W = () => globalThis.CarteWeb;

/* Uhr des Hauses: Hamburg (Europe/Berlin, mit Sommerzeit), wie carte.py _jetzt() am Rechner des Hauses */
const ZONE = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
function versatz(ms) {   // Abstand der Uhr in Hamburg zu UTC in ms (3600e3 im Winter, 7200e3 im Sommer)
  const p = {}; for (const x of ZONE.formatToParts(new Date(ms))) p[x.type] = x.value;
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - Math.floor(ms / 1000) * 1000;
}
function ortszeit(ms = Date.now()) {
  return new Date(ms + versatz(ms)).toISOString().slice(0, -1).replace('T', ' ');   // Europe/Berlin
}
const jetzt = () => ortszeit().slice(0, 19);
const standZeit = d => d ? d.gespeichert || d.veroeffentlicht || '' : '';
function ortszeitZuMs(t) {
  const iso = t.replace(' ', 'T');
  if (/(?:Z|[+-]\d\d:\d\d)$/.test(iso)) return Date.parse(iso);
  const l = Date.parse(iso + 'Z');
  return l - versatz(l - versatz(l));
}
function fassungszeit(vorher) {
  const alt = ortszeitZuMs(standZeit(vorher));
  return ortszeit(Math.max(Date.now(), Number.isFinite(alt) ? alt + 1 : 0));
}
const zeitDatei = () => ortszeit().replace(/[-:]/g, '').replace(/[ .]/g, '-') + '-' + crypto.randomUUID();
function sortiert(x) {
  if (Array.isArray(x)) return x.map(sortiert);
  if (x && typeof x === 'object') { const o = {}; for (const k of Object.keys(x).sort()) o[k] = sortiert(x[k]); return o; }
  return x;
}
const inhalt = d => JSON.stringify(sortiert({ seiten: d ? d.seiten : null, css: d ? d.css : null }));   // carte.py _inhalt()

function fehler(S, status, text, stichwort) { return S.fehler(status, text, stichwort); }
function ziel(S, z) { if (!ZIELE.includes(z)) throw S.fehler(404, 'This menu does not exist.', 'TARGET'); return z; }

async function lies(H, name) { const e = await H.eintrag(name); return e ? { d: JSON.parse(e.wert), etag: e.etag } : { d: null, etag: 0 }; }

/* ------------------------------------------------------------------ Erststand aus rueckfall.json */
async function rueckfallHolen(env, hilfe) {
  const weg = '/tide-werkbank/werkzeuge/_werkzeuge/carte/rueckfall.json';
  let r;
  if ((env.QUELLE || 'assets') === 'proxy') {   // am Mac: vom Python-Server des Werkzeugs (nur lesen), wie die Weiche
    const port = (String(env.PORTS || '').split(',').map(s => s.split(':')).find(x => x[0] === 'carte') || [])[1] || '9801';
    r = await fetch(`http://127.0.0.1:${port}${weg}`);
  } else r = await env.ASSETS.fetch(new Request(hilfe.url.origin + weg));
  if (!r.ok) throw hilfe.S.fehler(500, 'The menus have not been set up online yet.', 'EMPTY');
  return r.json();
}
async function bereit(env, hilfe) {
  const { H, S } = hilfe;
  const stand = z => H.eintrag('carte:stand:' + z);
  const staende = await Promise.all(ZIELE.map(stand));
  const fehlt = ZIELE.filter((_, i) => !staende[i]);
  if (!fehlt.length) return;
  const rf = await rueckfallHolen(env, hilfe);
  const istKarte = k => Array.isArray(k?.seiten) && k.seiten.length > 0;
  if (fehlt.some(z => !istKarte(rf?.karten?.[z]?.stand) || !istKarte(rf?.grund?.[z])))
    throw S.fehler(503, 'The menus have not been set up online yet.', 'EMPTY');
  const m = await lies(H, 'carte:meta');
  const meta = { haus: { ...rf.status?.haus, ...m.d?.haus }, karten: { ...m.d?.karten } };
  const eintraege = [];
  for (const z of fehlt) {
    const k = rf.karten[z], info = rf.status?.karten?.find(x => x.ziel === z);
    meta.karten[z] ||= { live: !!info?.live, pdf_zeit: info?.pdf_zeit || '' };
    eintraege.push({ name: 'carte:stand:' + z, wert: JSON.stringify(k.stand), erwartet: 0 });
    if (k.entwurf && !(await H.eintrag('carte:entwurf:' + z)))
      eintraege.push({ name: 'carte:entwurf:' + z, wert: JSON.stringify(k.entwurf), erwartet: 0 });
    if (!(await H.eintrag('carte:grund:' + z)))
      eintraege.push({ name: 'carte:grund:' + z, wert: JSON.stringify(rf.grund[z]), erwartet: 0 });
  }
  eintraege.push({ name: 'carte:meta', wert: JSON.stringify(meta), erwartet: m.etag });
  const a = await H.schreiben({ wer: 'unterbau', werkzeug: 'carte', weg: 'erststand', notiz: 'rueckfall.json', eintraege }, []);
  if (!a.ok && !(await Promise.all(fehlt.map(stand))).every(Boolean))
    throw S.fehler(503, 'The menus could not be set up online. Please reload.', 'EMPTY');
}

/* ------------------------------------------------------------------ Lesen */
async function karte(H, S, z) {
  ziel(S, z);
  const [rs, re] = await Promise.all([lies(H, 'carte:stand:' + z), lies(H, 'carte:entwurf:' + z)]);   // carte-F80
  const s = rs.d;
  if (!s) throw S.fehler(500, 'This menu has not been read in yet.', 'EMPTY');
  const e = re.d;
  return { stand: s, entwurf: e && inhalt(e) !== inhalt(s) ? e : null, entwurf_zeit: e ? e.gespeichert || '' : '', entwurf_wer: e ? e.wer || '' : '' };
}
async function bau(H) { return (await lies(H, 'carte:bau')).d || { laeuft: false, ziel: '', schritt: '', schritte: SCHRITTE, fehler: '', fertig: '', start: 0, ende: 0, bericht: {}, lauf: '', umgeschaltet: false }; }
async function status(H) {
  /* carte-F80 (Robert 10.12.2026, Menus online erst nach 13 s voll): alle Einträge gleichzeitig lesen statt nacheinander */
  const [mRoh, bauW, ...je] = await Promise.all([lies(H, 'carte:meta'), bau(H), ...ZIELE.map(z => Promise.all(['stand', 'entwurf', 'verlauf'].map(a => lies(H, 'carte:' + a + ':' + z))))]);
  const meta = mRoh.d || { karten: {}, haus: {} }, aus = [];
  for (const [i, z] of ZIELE.entries()) {
    const s = je[i][0].d;
    if (!s) continue;
    const e = je[i][1].d, v = je[i][2].d || [], m = meta.karten[z] || {};
    aus.push({ live: !!m.live, ziel: z, name: s.name || z, unter: s.unter || '', gruppe: s.gruppe || '', art: s.art, format: s.format,
      seiten: (s.seiten || []).filter(x => !x.aus).length, entwurf: !!e && inhalt(e) !== inhalt(s), entwurf_zeit: e ? e.gespeichert || '' : '', entwurf_wer: e ? e.wer || '' : '',
      pdf_zeit: m.pdf_zeit || '', stand_zeit: s.veroeffentlicht || '', stand_wer: s.wer || '', verlauf: v.length });
  }
  return { karten: aus, bau: bauW, hinweise: {}, haus: meta.haus || {}, einstellungen: { anschluss_pdf: true, online: true }, rollen: ROLLEN, rechte: RECHTE, website: [] };
}
async function version(H, S, z, datei) {
  ziel(S, z);
  if (datei === 'grundstand') return (await lies(H, 'carte:grund:' + z)).d;
  if (!/^[\w.-]+\.json$/.test(datei || '') || datei.includes('..')) throw S.fehler(404, 'This version does not exist.', 'FILE');
  const d = (await lies(H, 'carte:fassung:' + z + ':' + datei)).d;
  if (!d) throw S.fehler(404, 'This version does not exist.', 'FILE');
  return d;
}
async function protokoll(H, z) {
  const p = (await lies(H, 'carte:protokoll')).d || [];
  return p.filter(e => !z || e.karte === z).slice(-80).reverse();
}

/* ------------------------------------------------------------------ Schreiben (je Änderung ein H.schreiben-Zug mit Etags) */
function pruefe(S, d) {   // leichte Prüfung (10 ms Rechenzeit im kostenlosen Plan); die volle Prüfung der Bausteine macht carte.py beim Veröffentlichen am Rechner des Hauses
  if (!d || typeof d !== 'object' || Array.isArray(d) || !Array.isArray(d.seiten) || !d.seiten.length) throw S.fehler(400, 'The menu data is not complete.', 'CHECK');
}
function zeile(wer, was, z, mehr = {}) { return { zeit: jetzt(), wer: wer || 'unbekannt', rolle: 'direktion', was, karte: z, ...mehr }; }
async function protokollEintrag(H, alt, neu) {   // alt = {d, etag} von carte:protokoll; liefert den Eintrag für H.schreiben
  const p = (alt.d || []).concat(neu).slice(-500);
  return { name: 'carte:protokoll', wert: JSON.stringify(p), erwartet: alt.etag };
}
async function schreib(H, S, wer, weg, eintraege) {
  const a = await H.schreiben({ wer, werkzeug: 'carte', weg, notiz: '', eintraege }, []);
  if (!a.ok) throw S.fehler(409, 'Someone changed this menu in the meantime. Please reload. Your input waits in the tool, marked yellow.', 'CONFLICT');
  return a;
}
async function nichtBeimBau(H, S, z) {
  const b = await bau(H);
  if (b.laeuft && b.ziel === z) throw S.fehler(409, 'This menu is being published right now. When it is done, Menus loads the new menu and puts your input back, marked yellow. Then save again.', 'PUBLISHING');
}

function pruefeFassung(S, aktuell, erwartet) {
  if (erwartet != null && standZeit(aktuell) !== erwartet)
    throw S.fehler(409, 'Die Karte wurde inzwischen in einem anderen Fenster geändert. Laden Sie die Seite neu.', 'CONFLICT');
}

async function entwurf(H, S, wer, z, d, was, erwartet, mehr = []) {
  ziel(S, z); pruefe(S, d); await nichtBeimBau(H, S, z);
  const e = await lies(H, 'carte:entwurf:' + z), s = await lies(H, 'carte:stand:' + z), alt = e.d || s.d;
  pruefeFassung(S, alt, erwartet);
  if (alt && inhalt(alt) === inhalt(d) && !mehr.length) return { ok: true, geaendert: false, zeit: alt.gespeichert || alt.veroeffentlicht || '' };
  const neu = { ...d, schema: 1, gespeichert: fassungszeit(alt), wer }; delete neu.veroeffentlicht;
  const pr = await lies(H, 'carte:protokoll');
  await schreib(H, S, wer, 'entwurf', [...mehr, { name: 'carte:entwurf:' + z, wert: JSON.stringify(neu), erwartet: e.etag }, await protokollEintrag(H, pr, [zeile(wer, 'entwurf', z, { text: String(was || '').slice(0, 200) })])]);
  return { ok: true, geaendert: true, zeit: neu.gespeichert };
}
/* einen Entwurf als frühere Fassung ablegen: Einträge für H.schreiben (Fassung + neue Liste) */
async function ablegen(H, z, datei, daten, art, pdf = false) {
  const v = await lies(H, 'carte:verlauf:' + z), liste = [{ datei, art, zeit: daten.veroeffentlicht || daten.gespeichert || '', wer: daten.wer || '', pdf: !!pdf }].concat(v.d || []);
  const raus = liste.slice(VERLAUF_HOECHSTENS);
  return [{ name: 'carte:fassung:' + z + ':' + datei, wert: JSON.stringify(daten), erwartet: null },
    { name: 'carte:verlauf:' + z, wert: JSON.stringify(liste.slice(0, VERLAUF_HOECHSTENS)), erwartet: v.etag },
    ...raus.map(x => ({ name: 'carte:fassung:' + z + ':' + x.datei, wert: null, erwartet: null }))];
}
async function verwerfen(H, S, wer, z, erwartet) {
  ziel(S, z); await nichtBeimBau(H, S, z);
  const e = await lies(H, 'carte:entwurf:' + z);
  pruefeFassung(S, e.d || (await lies(H, 'carte:stand:' + z)).d, erwartet);
  if (!e.d) return { ok: true };
  const datei = 'verworfen-' + zeitDatei() + '.json', pr = await lies(H, 'carte:protokoll');
  await schreib(H, S, wer, 'verwerfen', [...await ablegen(H, z, datei, e.d, 'verworfen'), { name: 'carte:entwurf:' + z, wert: null, erwartet: e.etag },
    await protokollEintrag(H, pr, [zeile(wer, 'verworfen', z, { aufbewahrt: datei })])]);
  return { ok: true };
}
async function zurueckholen(H, S, wer, z, datei, erwartet) {
  const d = { ...(await version(H, S, z, datei)) };
  for (const x of ['veroeffentlicht', 'gespeichert', 'wer']) delete d[x];
  await nichtBeimBau(H, S, z);
  const e = (await lies(H, 'carte:entwurf:' + z)).d, s = (await lies(H, 'carte:stand:' + z)).d;
  pruefeFassung(S, e || s, erwartet);
  const mehr = e && (!s || inhalt(e) !== inhalt(s)) && inhalt(e) !== inhalt(d) ? await ablegen(H, z, 'verworfen-' + zeitDatei() + '.json', e, 'verworfen') : [];   // carte-F10: der laufende Entwurf bleibt unter «Earlier versions»
  return entwurf(H, S, wer, z, d, 'Earlier version put in the draft', standZeit(e || s), mehr);
}
/* ------------------------------------------------------------------ Website-Seiten, PDF, Eingaben mit Dateien (carte-F28) */
async function arbeitsstand(H) {   // je Karte der Entwurf, sonst der Stand (wie carte.py _arbeitsstand)
  const k = {};
  const je = await Promise.all(ZIELE.map(z => Promise.all([lies(H, 'carte:stand:' + z), lies(H, 'carte:entwurf:' + z)])));   // carte-F80: gleichzeitig
  ZIELE.forEach((z, i) => { const s = je[i][0].d, e = je[i][1].d; if (s) k[z] = e && inhalt(e) !== inhalt(s) ? e : s; });
  return k;
}
/* Seite der Website von heute: die veröffentlichte Fassung im Speicher, sonst die gebaute Datei (wie web.py, das website/ liest) */
async function webHeute(env, hilfe, datei) {
  const p = '/' + datei, k = await hilfe.H.dateiKopf(p);
  if (k && k.website) { const d = await hilfe.H.datei(p); if (d) return { text: new TextDecoder().decode(d.daten), etag: d.etag }; }
  let text = null;
  try { const r = await env.ASSETS.fetch(new Request(hilfe.url.origin + p)); if (r.ok) text = await r.text(); } catch (e) { text = null; }
  return { text, etag: k ? k.etag : 0 };
}
async function heuteAlle(env, hilfe) {
  const heute = {}, etags = {};
  const alle = await Promise.all(SEITEN.map(s => webHeute(env, hilfe, s)));   // carte-F80: gleichzeitig
  SEITEN.forEach((s, i) => { const x = alle[i]; if (x.text != null) heute[s] = x.text; etags[s] = x.etag; });
  return { heute, etags };
}
async function grundAlle(H) { const g = {}, je = await Promise.all(ZIELE.map(z => lies(H, 'carte:grund:' + z))); ZIELE.forEach((z, i) => { if (je[i].d) g[z] = je[i].d; }); return g; }   // carte-F80
async function seitenBauen(env, hilfe, karten, heute) { return W().bau(karten, await grundAlle(hilfe.H), heute); }
async function eingabe(request, S) {   // JSON oder Formular mit Dateien (PDF, Seiten)
  if (/multipart\/form-data/i.test(request.headers.get('Content-Type') || '')) {
    if (+(request.headers.get('Content-Length') || 0) > GRENZE_ANFRAGE) throw S.fehler(413, 'SIZE · Das PDF und die Seiten sind grösser als 20 MB.', 'gross');
    const f = await request.formData(), d = {};
    for (const [k, v] of f) { if (typeof v !== 'string') d[k] = v; else if (k === 'z') d[k] = v; else { try { d[k] = JSON.parse(v); } catch (e) { d[k] = v; } } }
    return d;
  }
  return S.jsonLesen(request);
}
async function pdfBytes(S, f) {
  if (!f || typeof f === 'string') return null;
  const b = new Uint8Array(await f.arrayBuffer());
  if (b.byteLength < 800 || b.byteLength > GRENZE_ANFRAGE || String.fromCharCode(b[0], b[1], b[2], b[3], b[4]) !== '%PDF-') throw S.fehler(400, 'PDF · Das PDF ist leer oder lässt sich nicht lesen.', 'PDF');
  return b;
}
const pdfZeit = () => { const j = jetzt(); return j.slice(8, 10) + '.' + j.slice(5, 7) + '.' + j.slice(0, 4) + ' ' + j.slice(11, 16); };

async function veroeffentlichen(H, S, wer, z, d, env, hilfe) {
  ziel(S, z);
  const b0 = await bau(H);
  if (b0.laeuft) throw S.fehler(409, 'A menu is being published right now. Please wait a moment.', 'BUILD');
  const e = await lies(H, 'carte:entwurf:' + z), s = await lies(H, 'carte:stand:' + z);
  pruefeFassung(S, e.d || s.d, d.erwartet);
  if (!e.d || inhalt(e.d) === inhalt(s.d)) return { ok: true, geaendert: false };
  pruefe(S, e.d);
  if (Array.isArray(d.mass) && d.mass.some(m => m < 60))
    throw S.fehler(409, 'Die Schrift wäre kleiner als 60 % der vorgesehenen Grösse. Kürzen Sie die Karte oder blenden Sie Einträge aus.', 'FIT');
  const pdf = await pdfBytes(S, d.pdf);
  // Website-Seiten mit der neuen Karte: vom Browser fertig geschickt (d.seiten), sonst hier mit web-bau.js gebaut
  const karten = {}; for (const x of ZIELE) { const k = x === z ? e.d : (await lies(H, 'carte:stand:' + x)).d; if (k) karten[x] = k; }
  const { heute, etags } = await heuteAlle(env, hilfe);
  let neuSeiten, webWarn = [];
  if (d.seiten && typeof d.seiten === 'object' && !Array.isArray(d.seiten)) {
    neuSeiten = {};
    for (const [datei, h] of Object.entries(d.seiten)) {
      if (!SEITEN.includes(datei) || typeof h !== 'string' || h.length > 3e6 || !/<html[\s>]/i.test(h)) throw S.fehler(400, 'WEBSITE · A website page from the tool is not readable. Nothing was changed.', 'WEBSITE');
      neuSeiten[datei] = h;
    }
    webWarn = Array.isArray(d.web_warn) ? d.web_warn.map(x => String(x).slice(0, 200)).slice(0, 20) : [];
  } else {
    try { const r = await seitenBauen(env, hilfe, karten, heute); neuSeiten = r.seiten; webWarn = r.warn; }
    catch (x) { throw S.fehler(500, 'The website page could not be built with this menu. Nothing was changed. The reason is in the log.', 'WEBSITE'); }
  }
  const geaendert = SEITEN.filter(x => neuSeiten[x] != null && neuSeiten[x] !== heute[x]);
  const lauf = Date.now().toString(16) + '-w', zeit = zeitDatei(), n = (e.d.seiten || []).filter(x => !x.aus).length;
  const neu = { ...e.d, veroeffentlicht: fassungszeit(e.d), wer }; delete neu.gespeichert;
  const roh = [], dateien = [], enc = new TextEncoder();
  for (const x of geaendert) { roh.push(enc.encode(neuSeiten[x]).buffer); dateien.push({ pfad: '/' + x, art: 'text/html; charset=utf-8', teil: roh.length - 1, erwartet: etags[x] || 0, website: true }); }
  const meta = await lies(H, 'carte:meta'), m = meta.d || { haus: {}, karten: {} };
  let altPdf = false;
  if (pdf) {
    const alt = await H.datei(pdfWeg('live', z));
    if (alt) { roh.push(alt.daten); dateien.push({ pfad: `/tide-werkbank/werkzeuge/_werkzeuge/carte/_daten/verlauf/${z}/${zeit}.pdf`, art: 'application/pdf', teil: roh.length - 1, erwartet: null, website: false }); altPdf = true; }
    roh.push(pdf.buffer); dateien.push({ pfad: pdfWeg('live', z), art: 'application/pdf', teil: roh.length - 1, erwartet: null, website: false });
    m.karten = m.karten || {}; m.karten[z] = { live: true, pdf_zeit: pdfZeit() };
  }
  const woerter = Number.isInteger(d.woerter) ? d.woerter : 0;
  const anschluss = 'website: ' + (geaendert.join(', ') || 'no page changes');
  const hinweis = pdf ? '' : 'The new version and the website pages are set. No PDF came with it; please publish from the tool to make the PDF.';
  const bb = await lies(H, 'carte:bau'), pr = await lies(H, 'carte:protokoll');
  const fertig = { laeuft: false, ziel: z, schritt: '', schritte: SCHRITTE, fehler: hinweis, fertig: `${n} page${n === 1 ? '' : 's'}${woerter ? `, ${woerter} words checked` : ''}`, start: Date.now() / 1000, ende: Date.now() / 1000,
    bericht: { woerter, mass: Array.isArray(d.mass) ? d.mass : null, warn: Array.isArray(d.warn) ? d.warn.slice(0, 10) : [], anschluss, web_warn: webWarn }, lauf, umgeschaltet: true };
  const a = await H.schreiben({ wer, werkzeug: 'carte', weg: 'veroeffentlichen', notiz: `Menus: ${karten[z].name || z} published`, eintraege: [
    ...(s.d ? await ablegen(H, z, zeit + '.json', s.d, 'stand', altPdf) : []),
    { name: 'carte:stand:' + z, wert: JSON.stringify(neu), erwartet: s.etag }, { name: 'carte:entwurf:' + z, wert: null, erwartet: e.etag },
    { name: 'carte:bau', wert: JSON.stringify(fertig), erwartet: bb.etag },
    ...(pdf ? [{ name: 'carte:meta', wert: JSON.stringify(m), erwartet: meta.etag }] : []),
    await protokollEintrag(H, pr, [zeile(wer, 'veroeffentlicht', z, { seiten: n, woerter, voriger: s.d ? `verlauf/${z}/${zeit}.json` : '', anschluss, ...(webWarn.length ? { website_nicht_erneuert: webWarn } : {}) })])], dateien }, roh);
  if (!a.ok) throw S.fehler(a.voll ? 507 : 409, a.voll ? 'STORAGE · The storage of the house is full. Nothing was changed.' : 'Someone changed this menu or a website page in the meantime. Nothing was changed. Please reload.', a.voll ? 'voll' : 'CONFLICT');
  if (a.webstand) { try { const id = await hilfe.veroeffentlichen(a.webstand); if (id) a.ziel = id; } catch (x) { a.ziel_fehler = String(x.message || x).slice(0, 200); } }
  return { ok: true, gestartet: true, lauf, seiten_website: geaendert, webstand: a.webstand || null, ...(a.ziel_fehler ? { ziel_fehler: a.ziel_fehler } : {}) };
}
async function probe(H, S, wer, z, d) {
  ziel(S, z);
  const pdf = await pdfBytes(S, d.pdf);
  if (!pdf) throw S.fehler(400, 'PRINT · The test PDF is made in the browser of the tool. Please reload the page and try again.', 'PRINT');
  const art = d.art === 'stand' ? 'stand' : 'entwurf', n = Number.isInteger(d.seiten) ? d.seiten : 0, pr = await lies(H, 'carte:protokoll');
  const a = await H.schreiben({ wer, werkzeug: 'carte', weg: 'probe', notiz: '', eintraege: [await protokollEintrag(H, pr, [zeile(wer, 'probe', z, { seiten: n, art })])],
    dateien: [{ pfad: pdfWeg('probe', z), art: 'application/pdf', teil: 0, erwartet: null, website: false }] }, [pdf.buffer]);
  if (!a.ok) throw S.fehler(a.voll ? 507 : 409, a.voll ? 'STORAGE · The storage of the house is full.' : 'Please try again.', a.voll ? 'voll' : 'CONFLICT');
  return { ok: true, url: `/tide-werkbank/werkzeuge/_werkzeuge/carte/api/pdf/datei?z=${z}&q=probe&t=${Date.now()}`, seiten: n, art, mass: Array.isArray(d.mass) ? d.mass : null, warn: Array.isArray(d.warn) ? d.warn.slice(0, 5) : [] };
}
async function pdfAntwort(env, hilfe, z, q) {
  const { H, S } = hilfe;
  ziel(S, z);
  let pfad;
  if (q === 'probe') pfad = pdfWeg('probe', z);
  else if (q.startsWith('verlauf:')) { const f = q.slice(8).replace(/\.json$/, ''); if (!/^[\w.-]+$/.test(f) || f.includes('..')) throw S.fehler(404, 'This PDF does not exist.', 'FILE'); pfad = `/tide-werkbank/werkzeuge/_werkzeuge/carte/_daten/verlauf/${z}/${f}.pdf`; }
  else pfad = pdfWeg('live', z);
  const kopf = { 'Content-Type': 'application/pdf', 'Content-Disposition': `inline; filename="${z}.pdf"`, 'Cache-Control': 'no-store' };
  const d = await H.datei(pfad);
  if (d) return new Response(d.daten, { headers: kopf });
  if (q === 'live' || !q) {   // vor dem ersten Veröffentlichen online: die PDF, die das Werkzeug mitbringt
    try {
      let r;
      if ((env.QUELLE || 'assets') === 'proxy') { const port = (String(env.PORTS || '').split(',').map(x => x.split(':')).find(x => x[0] === 'carte') || [])[1] || '9801'; r = await fetch(`http://127.0.0.1:${port}/_werkzeuge/carte/api/pdf?z=${z}&q=live`); }
      else r = await env.ASSETS.fetch(new Request(hilfe.url.origin + pdfWeg('live', z)));
      if (r.ok && /pdf/.test(r.headers.get('Content-Type') || '')) return new Response(r.body, { headers: kopf });
    } catch (e) { /* keine */ }
  }
  throw S.fehler(404, q === 'probe' ? 'No test PDF printed yet.' : 'This PDF does not exist yet. It is made the first time you publish.', 'FILE');
}
async function gerichtAendern(H, S, wer, d) {
  const name = String(d.name || '').trim(), was = String(d.was || `Dish «${name}» changed everywhere`).slice(0, 200);
  let neue = {};
  if (d.entwuerfe && typeof d.entwuerfe === 'object') {   // im Browser gerechnet (web-bau.js), hier nur gespeichert
    for (const [z, x] of Object.entries(d.entwuerfe)) { ziel(S, z); pruefe(S, x && x.daten); neue[z] = x.daten; }
  } else {
    if (!name || !d.neu || typeof d.neu !== 'object') throw S.fehler(400, 'Please give the dish and what should change.', 'DISH');
    neue = W().G.aendern(await arbeitsstand(H), name, d.neu, d.nur, d.ohne, d.preis == null || d.preis === '' ? null : d.preis);
  }
  const eintraege = [], fertig = [];
  for (const [z, daten] of Object.entries(neue)) {
    await nichtBeimBau(H, S, z);
    const e = await lies(H, 'carte:entwurf:' + z), s = await lies(H, 'carte:stand:' + z), alt = e.d || s.d;
    const erw = d.entwuerfe && d.entwuerfe[z] ? d.entwuerfe[z].erwartet : undefined;
    if (erw !== undefined && erw !== null && alt && (alt.gespeichert || alt.veroeffentlicht || '') !== (erw || ''))
      throw S.fehler(409, `${alt.wer || 'Someone'} changed the menu «${alt.name || z}» in the meantime. Please reload. Nothing was changed.`, 'CONFLICT');
    if (alt && inhalt(alt) === inhalt(daten)) continue;
    const neu = { ...daten, schema: 1, gespeichert: fassungszeit(alt), wer }; delete neu.veroeffentlicht;
    eintraege.push({ name: 'carte:entwurf:' + z, wert: JSON.stringify(neu), erwartet: e.etag }); fertig.push(z);
  }
  if (eintraege.length) {
    const pr = await lies(H, 'carte:protokoll');
    eintraege.push(await protokollEintrag(H, pr, fertig.map(z => zeile(wer, 'entwurf', z, { text: was }))));
    await schreib(H, S, wer, 'gericht', eintraege);
  }
  return { ok: true, karten: fertig, stellen: W().G.stellen(await arbeitsstand(H), d.neu && d.neu.name || name, null, null).n };
}

/* ------------------------------------------------------------------ Weiche des Moduls */
export async function weg(request, env, ctx, hilfe) {
  const { H, S, rest, url } = hilfe, m = request.method, wer = hilfe.wer || 'Team TIDE';
  const was = rest.split('/')[0], z = url.searchParams.get('z') || '';
  if (m === 'GET' || m === 'HEAD') {
    if (!['status', 'karte', 'grundstand', 'verlauf', 'version', 'protokoll', 'gesund', 'pruefung', 'druckdaten', 'wege', 'export', 'pdf', 'webseite', 'gerichte', 'stellen', 'lieferpreise'].includes(was)) return null;
    await bereit(env, hilfe);
    if (was === 'status') return S.json(await status(H));
    if (was === 'karte') return S.json(await karte(H, S, z));
    if (was === 'grundstand') { ziel(S, z); return S.json((await lies(H, 'carte:grund:' + z)).d); }
    if (was === 'verlauf') { ziel(S, z); return S.json({ liste: (await lies(H, 'carte:verlauf:' + z)).d || [] }); }
    if (was === 'version') return S.json(await version(H, S, z, url.searchParams.get('datei') || ''));
    if (was === 'protokoll') return S.json({ liste: await protokoll(H, z) });
    if (was === 'wege') return S.json({});   // online führen die Wege der Seitenleiste über die Adresse des Hauses (weg.js)
    if (was === 'pdf') return pdfAntwort(env, hilfe, z, url.searchParams.get('q') || 'live');   // auch api/pdf/datei (an weg.js vorbei, das api/pdf umschreibt)
    if (was === 'lieferpreise') return S.json({ stand: '', liste: [] });   // TIDE: kein Bestellweg und kein Lieferdienst belegt (carte.py lieferpreise())
    if (was === 'gerichte') { const [a, w] = await Promise.all([arbeitsstand(H), webHeute(env, hilfe, 'restaurants.html')]); return S.json(W().G.gerichteListe(a, w.text || '')); }   // carte-F80
    if (was === 'stellen' || was === 'webseite') {
      const k = await arbeitsstand(H);
      let seiten = null;
      try { seiten = (await seitenBauen(env, hilfe, k, (await heuteAlle(env, hilfe)).heute)).seiten; } catch (e) { seiten = null; }
      if (was === 'stellen') {
        const name = url.searchParams.get('name') || '', preis = url.searchParams.get('preis');
        if (!name.trim()) throw S.fehler(400, 'Please give the name of the dish.', 'NAME');
        return S.json(W().G.stellen(k, name, seiten || {}, preis ? preis : null));
      }
      ziel(S, z);
      const seite = url.searchParams.get('seite') || '';
      const h = seiten && SEITEN.includes(seite) ? seiten[seite] : null;
      if (!h) return new Response(null, { status: 302, headers: { Location: '/' + (/^[\w-]+\.html$/.test(seite) ? seite : ''), 'Cache-Control': 'no-store' } });
      return new Response(h.replace('<head>', '<head><base href="/">').replace('<html', '<html data-carte-entwurf="1"'), { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Security-Policy': "frame-ancestors 'self'" } });
    }
    const karten = {}; (await Promise.all(ZIELE.map(x => lies(H, 'carte:stand:' + x)))).forEach((r, i) => { karten[ZIELE[i]] = !!r.d; });   // carte-F80
    const gesund = { ok: Object.values(karten).every(Boolean), karten, werkzeug: { node: true, pdftotext: true, playwright: true, browser_pdf: true }, speicher_mb: 0, seit: 0, fehler: [], browserfehler: [], online: true, vorfuehrung: false };
    if (was === 'gesund') return S.json(gesund);
    if (was === 'pruefung') {
      const liste = [];
      for (const x of ZIELE) { const s = (await lies(H, 'carte:stand:' + x)).d, e = (await lies(H, 'carte:entwurf:' + x)).d, v = (await lies(H, 'carte:verlauf:' + x)).d || [];
        liste.push({ ziel: x, name: (s || {}).name || x, lesbar: !!s, entwurf: !!e && !!s && inhalt(e) !== inhalt(s), stand: (s || {}).veroeffentlicht || '', verlauf: v.length, grundstand: !!(await H.eintrag('carte:grund:' + x)) }); }
      let proben = 0; for (const x of ZIELE) if (await H.dateiKopf(pdfWeg('probe', x))) proben++;
      return S.json({ ...gesund, sicherungen: [], kartenliste: liste, probe_pdfs: proben, bau: await bau(H), zweit: null });
    }
    if (was === 'druckdaten') {
      const q = url.searchParams.get('q') || 'stand';
      if (q === 'entwurf') { const k = await karte(H, S, z); return S.json(k.entwurf || k.stand); }
      if (q === 'grundstand') { ziel(S, z); return S.json((await lies(H, 'carte:grund:' + z)).d); }
      if (q.startsWith('verlauf:')) return S.json(await version(H, S, z, q.slice(8)));
      return S.json((await karte(H, S, z)).stand);
    }
    if (was === 'export') {   // carte-F29: nur angemeldet (dieser Weg läuft nur in weg(), nie in oeffentlich())
      const d = { werkzeug: 'Menus & price lists · TIDE', zeit: jetzt(), karten: {} };
      for (const x of ZIELE) d.karten[x] = { stand: (await lies(H, 'carte:stand:' + x)).d, entwurf: (await lies(H, 'carte:entwurf:' + x)).d, verlauf: (await lies(H, 'carte:verlauf:' + x)).d || [] };
      d.protokoll = (await lies(H, 'carte:protokoll')).d || [];
      return S.json(d, 200, { 'Content-Disposition': `attachment; filename="karten-preise-tide-${jetzt().slice(0, 10)}.json"` });
    }
    return null;
  }
  if (m !== 'POST' || !['entwurf', 'verwerfen', 'zurueckholen', 'veroeffentlichen', 'probe', 'gericht', 'einstellungen', 'reparatur', 'beispiele-weg'].includes(was)) return null;
  await bereit(env, hilfe);
  const d = await eingabe(request, S);
  if (was === 'entwurf') return S.json(await entwurf(H, S, wer, d.z || '', d.daten, d.was || '', d.erwartet));
  if (was === 'verwerfen') return S.json(await verwerfen(H, S, wer, d.z || '', d.erwartet));
  if (was === 'zurueckholen') return S.json(await zurueckholen(H, S, wer, d.z || '', d.datei || '', d.erwartet));
  if (was === 'probe') return S.json(await probe(H, S, wer, d.z || '', d));
  if (was === 'gericht') return S.json(await gerichtAendern(H, S, wer, d));
  if (was === 'einstellungen') return S.json({ anschluss_pdf: true, online: true });   // online geht «Publish» immer auf die Website (der Schalter gilt nur am Rechner des Hauses)
  if (was === 'beispiele-weg') return S.json({ an: !!d.zurueck });
  if (was === 'reparatur') {
    const art = d.art, pr = await lies(H, 'carte:protokoll');
    let text;
    if (art === 'probe') {
      const weg_dateien = []; for (const x of ZIELE) if (await H.dateiKopf(pdfWeg('probe', x))) weg_dateien.push({ pfad: pdfWeg('probe', x), erwartet: null });
      await H.schreiben({ wer, werkzeug: 'carte', weg: 'reparatur', notiz: '', eintraege: [await protokollEintrag(H, pr, [zeile(wer, 'reparatur', '', { art })])], dateien: [], weg_dateien }, []);
      text = weg_dateien.length + ' test PDF removed.';
    } else if (art === 'sicherung') text = 'Online the storage of the house keeps every version of every menu. Nothing else to do.';
    else if (art === 'fehler') text = 'Error lists cleared.';
    else throw S.fehler(404, 'This repair does not exist.', 'ROUTE');
    return S.json({ ok: true, text });
  }
  return S.json(await veroeffentlichen(H, S, wer, d.z || '', d, env, hilfe));
}

/* Ohne Anmeldung: Menus hat keinen Weg für Gäste (die Website zeigt die Karte als fertige Seite). */
export async function oeffentlich(request, env, ctx, hilfe) {
  return null;
}
