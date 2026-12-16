/* Wege des Werkzeugs «reception» (Guests, Inquiries & chat) im Worker. Schnittstelle: LIES.md in diesem Ordner.
   Diese Datei schreibt nur der Werkzeug-Chat von reception.

   Nachbau von reception.py und den API-Wegen aus reception/server.py (Stand 09.12.2026, TIDE 13.12.2026), gleiche Wege und gleiche Antworten,
   damit das Werkzeug online so arbeitet wie am Rechner. Gespeichert wird nur über hilfe.H (SQLite im Durable Object):
     reception:fragen, reception:anfragen   Sammlungen {id: eintrag}, id wie die Dateinamen am Server (fragen/2026-12-09/10-12-30-a1b2c3.json).
                                            Die Fragen der Gäste legt der Unterbau ab (gaeste.js, POST …/api/formular), hier werden sie gelesen,
                                            beantwortet, abgehakt und gelöscht (reception-F65: das Haus sieht online jede Anfrage aus dem Website-Chat).
     reception:status                       { fragen_erledigt: [id …] }
     reception:entwurf / :stand / :verlauf  die Antworten des Chats: Entwurf, veröffentlichter Stand, frühere Stände {vid: stand} (höchstens 30)
     reception:beispiele                    Marke der Probedaten (wie daten/beispiele.json)
     reception:chatbilder                   Fotos, die gerade auf der Website liegen (für das Aufräumen beim Veröffentlichen, reception-F30)
   Fotos im Entwurf liegen als Datei /tide-werkbank/werkzeuge/_werkzeuge/reception/wissen-bilder/<id>.jpg (nur angemeldet), veröffentlicht unter
   /tide-werkbank/werkzeuge/_werkzeuge/reception/chat/bilder/<id>.jpg, die Antwortdatei unter /tide-werkbank/werkzeuge/_werkzeuge/reception/chat/antworten.json (beides Website, liest der Chat der Gäste).
   Ausgangsdaten wie am Server: steckbrief.json, haus.json und der Grundstand daten/wissen/stand.json aus den gebauten Dateien des Werkzeugs.
   Keine KI, kein fremder Dienst. Was der Worker nicht kann: die Liste ECHT der Chat-Suche (chat/suche.js) neu bauen; sie bleibt beim Veröffentlichen, wie sie ist. */

const R = '/tide-werkbank/werkzeuge/_werkzeuge/reception/';
const ANTWORTEN = R + 'chat/antworten.json';
const SUCHE = R + 'chat/suche.js';
const ECHT_STELLE = /(\/\* ECHT-LISTE:[^\n]*\*\/\n\s*)'[^']*'/;
const BILD_ENTWURF = bid => R + 'wissen-bilder/' + bid + '.jpg';
const BILD_WEBSITE = bid => R + 'chat/bilder/' + bid + '.jpg';
const VERLAUF_ZAHL = 30;
const BEISPIEL_STAND = 5;   // TIDE 13.12.2026 wie reception.py: Beispielfragen der TIDE-Zentrale, neuer Stand legt sie neu an
const GRENZE_BILD = 6 * 1024 * 1024;
const M3 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

class Fehler { constructor(m) { this.m = m; } }
const raus = m => { throw new Fehler(m); };
class Wieder {}   // Speicher meldet Konflikt (ein Gast oder ein anderes Fenster hat gerade geschrieben): Anfrage neu ausführen

// ---------------------------------------------------------------- Zeit wie der Server (Zeitzone des Hauses, ISO mit Versatz)
const z2 = n => String(n).padStart(2, '0');
function teile(ms, zone) {
  const d = new Date(ms), p = {};
  new Intl.DateTimeFormat('en-GB', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' })
    .formatToParts(d).forEach(x => { p[x.type] = x.value; });
  const t = { j: +p.year, m: +p.month, t: +p.day, h: +p.hour % 24, mi: +p.minute, s: +p.second };
  t.versatz = Math.round((Date.UTC(t.j, t.m - 1, t.t, t.h, t.mi, t.s) - Math.floor(ms / 1000) * 1000) / 60000);
  return t;
}
function iso(t) {
  const v = Math.abs(t.versatz);
  return `${t.j}-${z2(t.m)}-${z2(t.t)}T${z2(t.h)}:${z2(t.mi)}:${z2(t.s)}${t.versatz < 0 ? '-' : '+'}${z2(Math.floor(v / 60))}:${z2(v % 60)}`;
}
function zeitVor(zone, tage, h, m) {   // _zeit_vor: vor «tage» Kalendertagen um h:m (Versatz dieses Tages, wie ZoneInfo), nie in der Zukunft
  const ms = Date.now(), j = teile(ms, zone);
  const an = d => {
    const u = new Date(Date.UTC(j.j, j.m - 1, j.t - d, h, m, 0)), wand = u.getTime();
    let v = j.versatz; for (let i = 0; i < 2; i++) v = teile(wand - v * 60000, zone).versatz;
    return { t: { j: u.getUTCFullYear(), m: u.getUTCMonth() + 1, t: u.getUTCDate(), h, mi: m, s: 0, versatz: v }, ms: wand - v * 60000 };
  };
  let x = an(tage);
  if (x.ms > ms) x = an(tage + 1);
  return iso(x.t);
}
const hex = n => [...crypto.getRandomValues(new Uint8Array(Math.ceil(n / 2)))].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, n);
function tag(d) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(d || ''));
  return m ? `${+m[3]} ${M3[+m[2] - 1]} ${m[1]}` : String(d);
}
const kopie = x => x === undefined ? undefined : JSON.parse(JSON.stringify(x));
/* Muster der Themen (haus.json «themen») sind Python-re-Muster: dort ist \b eine Unicode-Wortgrenze (ß, ä … sind Wortzeichen),
   in JS ohne Umbau nur ASCII («Spaß» träfe sonst \bspa\b). Darum \b als Umschau mit \p{L}; ohne Umschau im Laufzeitsystem das Muster wie es ist. */
const WZ = '[\\p{L}\\p{N}\\p{M}_]';
export function pyMuster(q) {
  try { return new RegExp(String(q).replace(/\\b/g, `(?:(?<=${WZ})(?!${WZ})|(?<!${WZ})(?=${WZ}))`), 'u'); }
  catch (e) { try { return new RegExp(q); } catch (x) { return null; } }
}
const themenAus = h => (Array.isArray(h.themen) ? h.themen : []).map(t => { const re = Array.isArray(t) ? pyMuster(t[1]) : null; return re ? [String(t[0]), re] : null; }).filter(Boolean);
export const themaVon = (themen, t) => { t = String(t || '').toLowerCase(); for (const [n, re] of themen) if (re.test(t)) return n; return 'Other questions'; };
function sortiert(x) {   // json.dumps(sort_keys=True)
  if (Array.isArray(x)) return x.map(sortiert);
  if (x && typeof x === 'object') { const o = {}; for (const k of Object.keys(x).sort()) o[k] = sortiert(x[k]); return o; }
  return x;
}
const gleich = (a, b) => JSON.stringify(sortiert(a)) === JSON.stringify(sortiert(b));

// ---------------------------------------------------------------- Eingaben wie reception.py
const text = (x, n) => String(x == null ? '' : x).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, '').trim().slice(0, n);
function datum(x) {
  x = String(x == null ? '' : x).trim();
  if (!x) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(x)) raus('DATE · Please pick a date from the calendar.');
  const j = +x.slice(0, 4), m = +x.slice(5, 7), t = +x.slice(8, 10), d = new Date(Date.UTC(j, m - 1, t));
  if (!j || d.getUTCFullYear() !== j || d.getUTCMonth() !== m - 1 || d.getUTCDate() !== t) raus('DATE · This date does not exist.');
  return x;
}
function woerter(x) {
  if (typeof x === 'string') x = x.split(/[,;\n]+/);
  if (!Array.isArray(x)) return [];
  return x.slice(0, 40).map(w => text(w, 40).toLowerCase()).filter(Boolean);
}
const fassungVon = d => Number.isInteger(d.fassung) && typeof d.fassung === 'number' ? d.fassung : null;
const kennung = () => hex(10);

// ---------------------------------------------------------------- Ausgangsdaten: gebaute Dateien des Werkzeugs (online Static Assets, am Mac der Python-Server)
let BASIS = null, BASIS_ZEIT = 0;   // höchstens eine Minute alt: ein umgestellter Zahlen-Schalter gilt online bald
async function holeJson(env, url, pfad) {
  try { const r = await env.ASSETS.fetch(new Request(url.origin + pfad)); if (r.ok && /json/.test(r.headers.get('Content-Type') || 'json')) return await r.json(); } catch (e) { /* weiter */ }
  if ((env.QUELLE || 'assets') === 'proxy') {   // nur wrangler dev am Mac: der Python-Server von Guests liefert die gebauten Dateien
    const port = (String(env.PORTS || '').match(/(?:^|,)reception:(\d+)/) || [])[1];
    if (port) try { const r = await fetch(`http://127.0.0.1:${port}${pfad}`); if (r.ok) return await r.json(); } catch (e) { /* weiter */ }
  }
  return null;
}
async function holeText(env, url, pfad) {
  try { const r = await env.ASSETS.fetch(new Request(url.origin + pfad)); if (r.ok) return await r.text(); } catch (e) { /* weiter */ }
  if ((env.QUELLE || 'assets') === 'proxy') {
    const port = (String(env.PORTS || '').match(/(?:^|,)reception:(\d+)/) || [])[1];
    if (port) try { const r = await fetch(`http://127.0.0.1:${port}${pfad}`); if (r.ok) return await r.text(); } catch (e) { /* weiter */ }
  }
  return null;
}
async function basis(env, url) {
  if (BASIS && Date.now() - BASIS_ZEIT < 60000) return BASIS;
  const [sb, hj, gem, st0] = await Promise.all([holeJson(env, url, R + 'steckbrief.json'), holeJson(env, url, R + 'haus.json'),
    holeJson(env, url, '/tide-werkbank/werkzeuge/_werkzeuge/_haus/haus.json'), holeJson(env, url, R + 'daten/wissen/stand.json')]);
  if (!sb || !Array.isArray(sb.bereiche)) raus('ANSWERS · The base answers of the website could not be read. Please try again in a moment.');
  const h = hj || {}, g = (gem && gem.haus) || {};
  const name = env.HAUS_NAME || g.name || h.name || '', person = env.HAUS_WER || g.ansprechperson || h.ansprechperson || '';
  BASIS = {
    sb: { bereiche: sb.bereiche, kontakt: sb.kontakt || {} },
    stand0: st0 && st0.daten ? st0 : null,
    name, zone: env.ZEITZONE || h.zeitzone || 'UTC',
    bereichAntworten: h.bereich_antworten || ('Answered by ' + (person || name)),
    kartenStart: Array.isArray(h.karten_start) ? h.karten_start : [],
    start: h.chat_start || '',
    themen: themenAus(h),
    zahlen: (gem && gem.zahlen) || 'echt'
  };
  BASIS_ZEIT = Date.now();
  return BASIS;
}

// ---------------------------------------------------------------- Eine Anfrage: gelesene Einträge (mit etag) und der Plan zum Schreiben
function arbeit(hilfe, env, B) {
  const H = hilfe.H, gelesen = {}, plan = new Map(), dateien = [], roh = [], weg = [];
  hilfe.env = env;
  const A = {
    B, H, hilfe,
    zeit: () => iso(teile(Date.now(), B.zone)),
    heute: () => A.zeit().slice(0, 10),
    async lies(k) {
      if (plan.has(k)) return kopie(plan.get(k).wert);
      if (!(k in gelesen)) { const e = await H.eintrag('reception:' + k); gelesen[k] = e ? { wert: JSON.parse(e.wert), etag: e.etag } : { wert: undefined, etag: 0 }; }
      return kopie(gelesen[k].wert);
    },
    setze(k, wert) { plan.set(k, { wert }); },
    datei(pfad, bytes, art, website) { roh.push(bytes); dateien.push({ pfad, art, teil: roh.length - 1, erwartet: null, website }); },
    wegDatei(pfad) { weg.push({ pfad, erwartet: null }); },
    async schreiben(wegName, notiz) {
      if (!plan.size && !dateien.length && !weg.length) return {};
      const eintraege = [...plan].map(([k, v]) => ({ name: 'reception:' + k, wert: v.wert === undefined || v.wert === null ? null : JSON.stringify(v.wert), erwartet: k in gelesen ? gelesen[k].etag : null }));
      const a = await H.schreiben({ wer: hilfe.wer || '', werkzeug: 'reception', weg: wegName, notiz: notiz || '', eintraege, dateien, weg_dateien: weg }, roh);
      if (!a.ok) throw new Wieder();
      for (const [k, v] of plan) gelesen[k] = { wert: kopie(v.wert), etag: a.etags['reception:' + k] || 0 };   // weitere Schritte derselben Anfrage schreiben mit dem neuen etag
      plan.clear(); dateien.length = 0; roh.length = 0; weg.length = 0;
      return a;
    }
  };
  return A;
}

// ---------------------------------------------------------------- Sammlungen (Fragen, Anfragen)
const ID = art => new RegExp('^' + art + '/\\d{4}-\\d{2}-\\d{2}/[\\w.-]+\\.json$');
async function sammlung(A, art) { const s = await A.lies(art); return s && typeof s === 'object' && !Array.isArray(s) ? s : {}; }
async function gueltig(A, id, art) { return typeof id === 'string' && ID(art).test(id) && Object.prototype.hasOwnProperty.call(await sammlung(A, art), id); }
async function alle(A, art) {
  const s = await sammlung(A, art);
  return Object.keys(s).sort().reverse().map(id => { const d = s[id] && typeof s[id] === 'object' ? s[id] : {}; d.id = id; return d; });
}
async function setzeIn(A, id, d) { const art = id.split('/')[0], s = await sammlung(A, art); const x = kopie(d); delete x.id; s[id] = x; A.setze(art, s); }
async function loesche(A, id) { const art = id.split('/')[0], s = await sammlung(A, art); delete s[id]; A.setze(art, s); }
async function status(A) { const s = await A.lies('status'); return s && typeof s === 'object' ? s : {}; }
/* aufraeumen() und reception-F69: älter als zwölf Monate fällt weg, «fragen_erledigt» nennt nur Fragen, die es noch gibt (beim Schreiben) */
async function aufraeumen(A) {
  const grenze = new Date(Date.now() - 365 * 864e5).toISOString().slice(0, 10);
  for (const art of ['fragen', 'anfragen']) {
    const s = await sammlung(A, art); let n = 0;
    for (const id of Object.keys(s)) if (id.split('/')[1] < grenze) { delete s[id]; n++; }
    if (n) A.setze(art, s);
  }
  const st = await status(A), fr = await sammlung(A, 'fragen'), alt = st.fragen_erledigt || [];
  const neu = alt.filter(i => typeof i === 'string' && Object.prototype.hasOwnProperty.call(fr, i));
  if (neu.length !== alt.length) { st.fragen_erledigt = neu; A.setze('status', st); }
}

// ---------------------------------------------------------------- Wissen: Entwurf, Stand, Verlauf
const leer = B => ({ fassung: 0, team: {}, eintraege: [], nachgetragen: [], aenderungen: [], karten: kopie(B.kartenStart) });
async function stand(A) { const s = await A.lies('stand'); return s === undefined ? kopie(A.B.stand0) : s; }
async function entwurf(A) {
  let e = await A.lies('entwurf');
  if (!e || typeof e !== 'object') { e = leer(A.B); const st = await stand(A); if (st && st.daten) Object.assign(e, kopie(st.daten)); }
  for (const [k, v] of Object.entries(leer(A.B))) if (e[k] === undefined) e[k] = v;
  return e;
}
const inhalt = e => ({ team: e.team, eintraege: e.eintraege, nachgetragen: e.nachgetragen, karten: e.karten });
const karten = (B, daten) => Array.isArray((daten || {}).karten) ? daten.karten : kopie(B.kartenStart);
function merke(A, e, art, titel, bereich) { e.aenderungen = [{ zeit: A.zeit(), art, titel: String(titel).slice(0, 160), bereich: bereich || '' }].concat(e.aenderungen || []).slice(0, 80); }
function speichere(A, e, fassung, art, titel, bereich) {
  if (fassung !== null && fassung !== (e.fassung || 0)) raus('CONFLICT · Someone changed the answers in another window. Your text is still here. Copy it, reload and add it again.');
  e.fassung = (e.fassung || 0) + 1;
  merke(A, e, art, titel, bereich);
  A.setze('entwurf', e);
  return e.fassung;
}
function zeilen(B) { const l = []; for (const b of B.sb.bereiche) for (const g of b.gruppen || []) for (const z of g.zeilen || []) l.push({ b, z }); return l; }
function flach(B, daten, mitAus) {
  daten = daten || {};
  const team = daten.team || {}, aus = [];
  for (const { b, z } of zeilen(B)) {
    const t = team[z.fid] || {};
    const a = { id: 'f:' + z.fid, bereich: b.bereich, frage: z.was, antwort: t.angabe || z.angabe, woerter: z.woerter || [], bis: t.bis || null, aus: !!t.aus };
    if (z.link) a.link = z.link;
    if (z.braucht) a.braucht = z.braucht;
    aus.push(a);
  }
  for (const x of daten.eintraege || []) {
    const a = { id: 'e:' + x.wid, bereich: x.bereich || B.name, frage: x.titel || '', antwort: x.text || '', woerter: x.woerter || [], bis: x.bis || null, aus: !!x.aus };
    if (x.bild) a.bild = 'bilder/' + x.bild + '.jpg';
    aus.push(a);
  }
  for (const x of daten.nachgetragen || []) {
    if (x.beispiel) continue;   // Probedaten nie in die Antwortdatei des Website-Chats
    aus.push({ id: 'n:' + x.nid, bereich: B.bereichAntworten, frage: x.frage || '', antwort: x.antwort || '', woerter: x.woerter || [], bis: x.bis || null, aus: !!x.aus });
  }
  if (mitAus) return aus;
  return aus.filter(a => !a.aus).map(a => { delete a.aus; if (!a.bis) delete a.bis; return a; });
}
async function unterschiede(A) {
  const B = A.B, st = await stand(A), e = await entwurf(A), alt = {}, neu = {}, l = [];
  for (const a of flach(B, (st || {}).daten || leer(B))) alt[a.id] = a;
  const nl = flach(B, e);
  for (const a of nl) neu[a.id] = a;
  for (const a of nl) {
    const v = alt[a.id];
    if (!v) l.push({ id: a.id, art: 'neu', frage: a.frage, nachher: a.antwort, vorher: '' });
    else if (!gleich(a, v)) l.push({ id: a.id, art: 'geaendert', frage: a.frage, nachher: a.antwort + (a.bis ? ` (valid until ${tag(a.bis)})` : ''), vorher: v.antwort + (v.bis ? ` (valid until ${tag(v.bis)})` : '') });
  }
  for (const i of Object.keys(alt)) if (!neu[i]) l.push({ id: i, art: 'weg', frage: alt[i].frage, vorher: alt[i].antwort, nachher: '' });
  const ka = karten(B, (st || {}).daten), kn = karten(B, e);
  const kartentext = liste => liste.map(k => [k.titel, k.zeile, k.frage].filter(Boolean).join(' / ')).join(' · ') || 'none';
  if (JSON.stringify(ka) !== JSON.stringify(kn)) l.push({ id: 'karten', art: 'geaendert', frage: 'Suggestions in the chat', vorher: kartentext(ka), nachher: kartentext(kn) });
  return l;
}
function bereiche(B, e) {
  const l = B.sb.bereiche.map(b => b.bereich);
  for (const x of e.eintraege) { const b = x.bereich; if (b && !l.includes(b) && b !== 'Your answers') l.push(b); }
  return l;
}
async function wissen(A) {
  const B = A.B, e = await entwurf(A), h = A.heute();
  for (const x of e.eintraege) x.abgelaufen = !!(x.bis && x.bis < h);
  return { steckbrief: B.sb.bereiche, kontakt: B.sb.kontakt, team: e.team, eintraege: e.eintraege, nachgetragen: e.nachgetragen, verlauf: (e.aenderungen || []).slice(0, 20),
    fassung: e.fassung, heute: h, bereiche: bereiche(B, e), karten: karten(B, e) };
}
async function verlaufListe(A) {
  const B = A.B, v = (await A.lies('verlauf')) || {}, s = await stand(A);
  return { stand: s ? { zeit: s.zeit, notiz: s.notiz || '', zahl: flach(B, s.daten).length } : null,
    verlauf: Object.keys(v).sort().reverse().slice(0, VERLAUF_ZAHL).map(vid => ({ vid, zeit: v[vid].zeit, notiz: v[vid].notiz || '', zahl: flach(B, v[vid].daten || {}).length })),
    ursprung: flach(B, leer(B)).length };
}
async function ueberblick(A) {
  const an = await alle(A, 'anfragen'), fr = await alle(A, 'fragen'), erl = new Set((await status(A)).fragen_erledigt || []), e = await entwurf(A), s = await stand(A);
  return { anfragen_neu: an.filter(a => a.status === 'neu').length, anfragen_offen: an.filter(a => a.status !== 'erledigt').length,
    anfragen_gesamt: an.length, fragen_gesamt: fr.length, ohne_antwort: fr.filter(f => !erl.has(f.id)).length,
    letzte_frage: fr.length ? fr[0].zeit : '', nachgetragen_gesamt: e.nachgetragen.length,
    entwurf: (await unterschiede(A)).length, stand_zeit: s ? s.zeit : '', fassung: e.fassung, antworten: flach(A.B, e).length };
}
const thema = (B, t) => themaVon(B.themen, t);

// ---------------------------------------------------------------- Probedaten (reception.py beispiele(), Stand 5): einmal anlegen, Marke reception:beispiele
async function beispiele(A) {
  const B = A.B, m = (await A.lies('beispiele')) || {};
  /* Online gilt der Zahlen-Schalter des Hauses (_haus/haus.json «zahlen», wie Visitors): Probedaten nur bei «beispiel», dann trägt jede Ansicht
     das Band «Test data» (reception.js, reception-N12). Steht er auf «echt», verschwinden die Probedaten auf einmal (wie beispiele_weg() am Server),
     die eigenen Einträge des Hauses bleiben. */
  if (B.zahlen !== 'beispiel') { if (m.stand !== 'weg') await beispieleWeg(A); return; }
  if (m.stand === BEISPIEL_STAND) return;
  for (const art of ['anfragen', 'fragen']) {   // Probedaten einer älteren Runde
    const s = await sammlung(A, art); let n = 0;
    for (const id of Object.keys(s)) if (s[id] && s[id].beispiel) { delete s[id]; n++; }
    if (n) A.setze(art, s);
  }
  // TIDE 13.12.2026 wie reception.py: die sechs Gästefragen der TIDE-Zentrale, die die Website nicht beantwortet (OFFEN-TIDE.md von reception)
  const L = [[[0, 9, 48], 'Kann man die Bar am Steg für eine Feier mieten?', 'gast@example.com'], [[0, 7, 30], 'Gibt es Parkplätze am Hotel?', ''],
    [[1, 12, 21], 'Ist KINILAW am Montagabend geöffnet?', ''], [[2, 17, 5], 'Darf unser Hund mit ins Elbzimmer?', '+49 40 000 000 00'],
    [[3, 10, 40], 'Können wir mit zwei Kindern im Steghaus übernachten?', 'gast@example.com'], [[4, 8, 12], 'Fährt die Fähre 62 auch am Sonntag bis Övelgönne?', '']];
  for (const [[t, h, mi], frage, kontakt] of L) {
    const z = zeitVor(B.zone, t, h, mi), stamm = `${z.slice(0, 10)}/${z.slice(11, 19).replace(/:/g, '-')}-beispiel.json`, fid = 'fragen/' + stamm;
    const f = { zeit: z, frage, thema: thema(B, frage), name: '', kontakt, seite: '/tide-werkbank/werkzeuge/index.html', beispiel: true, anfrage: '' };
    if (kontakt) {
      const aid = 'anfragen/' + stamm;
      await setzeIn(A, aid, { zeit: z, art: 'frage', frage, name: '', kontakt, seite: '/tide-werkbank/werkzeuge/index.html', status: t === 0 ? 'neu' : t >= 5 ? 'erledigt' : 'gelesen', antwort: { text: '', fassung: 0 }, frage_id: fid, beispiel: true });
      f.anfrage = aid;
    }
    await setzeIn(A, fid, f);
  }
  const fakten = {}; for (const { z } of zeilen(B)) fakten[z.fid] = z;
  const AW = [[[1, 9, 30], 'Bis wann hat die Bar am Steg geöffnet?', 'bar-zeiten', 'bar, geöffnet, mitternacht'], [[1, 14, 0], 'Kann man im Hotel schwimmen?', 'schwimmen', 'schwimmen, becken, pool'],
    [[2, 10, 20], 'Hat die Lotsensuite eine eigene Sauna?', 'lotsensauna', 'sauna, lotsensuite'], [[2, 15, 40], 'Was kostet eine Nacht im Steghaus?', 'steghaus', 'steghaus, preis, nacht'],
    [[3, 12, 10], 'Was gibt es zum Frühstück?', 'fruehstueck', 'frühstück, franzbrötchen'], [[4, 16, 0], 'Wie komme ich mit der Fähre zu Ihnen?', 'faehre', 'fähre, anreise, landungsbrücken']];
  const ALT = ['is there parking?', 'gibt es parkplätze in der nähe?'];   // standen früher als Antwort, die Website sagt nichts über Parkplätze
  const e = await entwurf(A);
  e.nachgetragen = e.nachgetragen.filter(x => !x.beispiel && !ALT.includes(String(x.frage || '').trim().toLowerCase()));
  e.aenderungen = (e.aenderungen || []).filter(x => !x.beispiel && !ALT.includes(String(x.titel || '').trim().toLowerCase()));
  AW.forEach(([[t, h, mi], frage, fid, w], i) => {
    const z = fakten[fid]; if (!z) return;
    const zeit = zeitVor(B.zone, t, h, mi);
    e.nachgetragen.push({ nid: 'beispiel-' + (i + 1), zeit, geaendert: zeit, frage, antwort: z.angabe, woerter: woerter(w), bis: null, beispiel: true });
    e.aenderungen.push({ zeit, art: 'nachgetragen', titel: frage, bereich: B.bereichAntworten, beispiel: true });
  });
  e.aenderungen = e.aenderungen.sort((a, b) => String(b.zeit || '').localeCompare(String(a.zeit || ''))).slice(0, 80);
  A.setze('entwurf', e);
  A.setze('beispiele', { stand: BEISPIEL_STAND, zeit: A.zeit() });
  await A.schreiben('beispiele');
}

async function beispieleWeg(A) {
  for (const art of ['anfragen', 'fragen']) {
    const s = await sammlung(A, art); let n = 0;
    for (const id of Object.keys(s)) if (s[id] && s[id].beispiel) { delete s[id]; n++; }
    if (n) A.setze(art, s);
  }
  const roh = await A.lies('entwurf');
  if (roh && typeof roh === 'object') {
    const e = await entwurf(A);
    e.nachgetragen = e.nachgetragen.filter(x => !x.beispiel);
    e.aenderungen = (e.aenderungen || []).filter(x => !x.beispiel);
    A.setze('entwurf', e);
  }
  await aufraeumen(A);
  A.setze('beispiele', { stand: 'weg', zeit: A.zeit() });
  await A.schreiben('beispiele weg');
}

// ---------------------------------------------------------------- Fotos
const b64 = s => { const t = atob(s.replace(/\s+/g, '')), b = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i); return b; };
async function sha1hex(b) { return [...new Uint8Array(await crypto.subtle.digest('SHA-1', b))].map(x => x.toString(16).padStart(2, '0')).join(''); }
async function bildDa(A, bid) { return typeof bid === 'string' && /^[0-9a-f]{16}$/.test(bid) && !!(await A.H.dateiKopf(BILD_ENTWURF(bid))); }
async function bild(A, d) {
  const m = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=\s]+)$/.exec(String(d.daten || ''));
  if (!m) raus('PHOTO · This file is not a photo. Please choose a JPG, PNG or WebP photo.');
  let b; try { b = b64(m[2]); } catch (e) { raus('PHOTO · This photo could not be read.'); }
  if (b.length > GRENZE_BILD) raus('PHOTO · This photo is too large, even after making it smaller.');
  const art = A.hilfe.S.bildArt(b.subarray(0, 16));
  if (!art || art === 'image/gif') raus('PHOTO · This file is not a photo. Please choose a JPG, PNG or WebP photo.');
  const bid = (await sha1hex(b)).slice(0, 16);
  if (!(await A.H.dateiKopf(BILD_ENTWURF(bid)))) { A.datei(BILD_ENTWURF(bid), b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), art, false); await A.schreiben('bild'); }
  return { bild: bid };
}

// ---------------------------------------------------------------- Veröffentlichen und Zurückholen
async function veroeffentlichen(A, notiz, fassung, echt) {
  const B = A.B, e = await entwurf(A);
  if (Number.isInteger(fassung) && fassung !== (e.fassung || 0)) raus('CONFLICT · The answers were changed in another window. Reload to see the changes, then publish.');
  const altStand = await stand(A);
  if (!(await unterschiede(A)).length && altStand) raus('NOTHING · Nothing changed, nothing published.');
  const liste = flach(B, e), z = A.zeit();
  const daten = { haus: B.name, start: B.start, stand: z, kontakt: B.sb.kontakt, antworten: liste, karten: karten(B, e).map(k => [k.titel, k.zeile || '', k.frage]) };
  const genannt = [...new Set(liste.filter(a => a.bild).map(a => a.bild.slice(7, -4)))];
  for (const bid of genannt) {   // nur, was sich geändert hat: Fotos, die schon liegen, bleiben
    const q = await A.H.datei(BILD_ENTWURF(bid));
    if (!q) raus('PHOTO · A photo of an answer is missing. Please add it again.');
    const da = await A.H.dateiKopf(BILD_WEBSITE(bid));
    if (!da || da.hash !== q.hash) A.datei(BILD_WEBSITE(bid), q.daten.buffer.slice(q.daten.byteOffset, q.daten.byteOffset + q.daten.byteLength), q.art || 'image/jpeg', true);
  }
  const vorher = (await A.lies('chatbilder')) || [];
  for (const bid of vorher) if (!genannt.includes(bid)) A.wegDatei(BILD_WEBSITE(bid));   // reception-F30: Fotos ohne veröffentlichte Antwort verlassen die Website
  A.setze('chatbilder', genannt);
  A.datei(ANTWORTEN, new TextEncoder().encode(JSON.stringify(daten, null, 1)).buffer, 'application/json; charset=utf-8', true);
  /* reception-F70 online: die Liste ECHT der Chat-Suche baut der Browser des Werkzeugs (reception.js echtListe, gleiche Regel wie _bau/echt_bau.js);
     hier wird nur die Liste in chat/suche.js eingesetzt, der übrige Code bleibt Byte für Byte, wie er ist. */
  if (typeof echt === 'string' && /^[a-z ]{0,200000}$/.test(echt)) {
    const da = await A.H.datei(SUCHE);
    const alt = da ? new TextDecoder().decode(da.daten) : await holeText(A.hilfe.env, A.hilfe.url, SUCHE);
    if (alt && ECHT_STELLE.test(alt) && alt.includes('/* ECHT-ENDE */')) {
      const neu = alt.replace(ECHT_STELLE, (m, a) => a + "'" + echt + "'");
      if (neu !== alt) A.datei(SUCHE, new TextEncoder().encode(neu).buffer, 'text/javascript; charset=utf-8', true);
    }
  }
  if (altStand) {   // reception-F34: es bleiben die jüngsten 30 früheren Stände
    const v = (await A.lies('verlauf')) || {};
    const zeit = String(altStand.zeit).replace(/:/g, '-').slice(0, 19);
    const vid = Number.isSafeInteger(altStand.fassung) ? zeit + '-' + String(altStand.fassung).padStart(16, '0') : zeit;
    v[vid] = altStand;
    for (const k of Object.keys(v).sort().reverse().slice(VERLAUF_ZAHL)) delete v[k];
    A.setze('verlauf', v);
  }
  A.setze('stand', { zeit: z, fassung: e.fassung || 0, notiz: text(notiz, 300), daten: kopie(inhalt(e)) });
  A.setze('entwurf', e);   // mit etag: hat ein anderes Fenster gerade geändert, wird nichts veröffentlicht
  const a = await A.schreiben('veroeffentlichen', text(notiz, 300) || 'Guests: answers of the chat');
  const r = { ok: true, zahl: liste.length, zeit: z };
  if (a.webstand) { try { const id = await A.hilfe.veroeffentlichen(a.webstand); if (id) r.ziel = id; } catch (x) { r.ziel_fehler = String(x.message || x).slice(0, 200); } }
  return r;
}
async function zurueckholen(A, vid, fassung) {
  const B = A.B, e = await entwurf(A);
  let daten, titel;
  if (vid === 'ursprung') { daten = leer(B); titel = 'Original state'; }
  else if (vid === 'stand') { const s = await stand(A); if (!s) raus('HISTORY · Nothing has been published yet.'); daten = s.daten; titel = 'Published state'; }
  else {
    if (!/^[0-9T-]{19}(?:-[0-9]{16})?$/.test(vid || '')) raus('HISTORY · This version does not exist.');
    const v = ((await A.lies('verlauf')) || {})[vid];
    if (!v) raus('HISTORY · This version does not exist.');
    daten = v.daten; titel = 'Version of ' + String(v.zeit).slice(0, 16).replace('T', ' ');
  }
  for (const k of ['team', 'eintraege', 'nachgetragen']) e[k] = kopie(daten[k] || leer(B)[k]);
  e.karten = karten(B, daten);
  speichere(A, e, fassung, 'zurueck', titel);
  return { ok: true, fassung: e.fassung };
}

// ---------------------------------------------------------------- GET
async function lesen(A, was) {
  await beispiele(A);
  if (was === 'ueberblick') return ueberblick(A);
  if (was === 'anfragen') return { anfragen: await alle(A, 'anfragen'), ...(await ueberblick(A)) };
  if (was === 'fragen') {
    const erl = new Set((await status(A)).fragen_erledigt || []);
    const fr = (await alle(A, 'fragen')).map(f => { f.erledigt = erl.has(f.id); f.belegt = false; f.gruppe = thema(A.B, f.frage); return f; });
    return { fragen: fr, nachgetragen: (await entwurf(A)).nachgetragen, ...(await ueberblick(A)) };
  }
  if (was === 'wissen') return wissen(A);
  if (was === 'entwurf_antworten') { const e = await entwurf(A); return { antworten: flach(A.B, e), kontakt: A.B.sb.kontakt, karten: karten(A.B, e).map(k => [k.titel, k.zeile || '', k.frage]) }; }
  if (was === 'unterschiede') return { liste: await unterschiede(A), stand_zeit: ((await stand(A)) || {}).zeit || '' };
  if (was === 'verlauf') return verlaufListe(A);
  if (was === 'zustand') return zustand(A);
  raus('REQUEST · Unknown view.');
}
/* pruefung.html: läuft alles? (wie server.py zustand(), mit den Angaben, die es online gibt) */
async function zustand(A) {
  const p = [], punkt = (gruppe, was, st, t, stichwort = '') => p.push({ gruppe, was, stand: st, text: t, stichwort });
  punkt('Server', 'Server part is running', 'gut', 'Online in the house account (Worker), signed in');
  punkt('Server', 'No AI', 'gut', 'The chat searches the answers file in the guest\'s browser. No AI, no key, no cost per question.');
  const an = await alle(A, 'anfragen'), fr = await alle(A, 'fragen');
  punkt('Data', 'Inquiries and questions readable', 'gut', `${an.length} inquiries, ${fr.length} questions, all readable`);
  const z = zeilen(A.B).length;
  punkt('Answers', 'Base answers from the website', z ? 'gut' : 'rot', `${z} lines, each checked against the website or the source material`, z ? '' : 'ANSWERS');
  const f = await A.H.datei(ANTWORTEN);
  let a = null; try { a = f ? JSON.parse(new TextDecoder().decode(f.daten)) : null; } catch (e) { a = null; }
  if (a) punkt('Answers', 'Answers file on the website (chat/antworten.json)', 'gut', `${(a.antworten || []).length} answers, published ${String(a.stand || '').slice(0, 16).replace('T', ' ')}`);
  else punkt('Answers', 'Answers file on the website (chat/antworten.json)', 'gelb', 'not published yet: the chat has no answers until the first «Publish»', 'PUBLISH');
  const u = await unterschiede(A);
  punkt('Answers', 'Draft', u.length ? 'gelb' : 'gut', u.length ? `${u.length} changes waiting for «Publish»` : 'Everything is published', u.length ? 'PUBLISH' : '');
  punkt('Safety', 'Sign-in', 'gut', 'Only signed-in people see and change Guests');
  const fehler = ((await A.H.eintrag('fehler:reception')) || {}).wert;
  const ab = (await A.lies('fehler_geleert')) || '';
  let fl = []; try { fl = (JSON.parse(fehler || '[]') || []).filter(x => !ab || String(x.zeit || '') > ab.slice(0, 19)).slice(-30).reverse(); } catch (e) { fl = []; }
  return { zeit: A.zeit(), punkte: p, fehler: fl };
}

// ---------------------------------------------------------------- POST
async function schreibweg(A, was, d) {
  const B = A.B;
  await beispiele(A);
  let e, x, f, id, st;
  if (was === 'anfrage') {   // Status oder persönliche Antwort an den Gast (nur gespeichert, nichts wird verschickt)
    id = d.id;
    if (!(await gueltig(A, id, 'anfragen'))) raus('REQUEST · This inquiry no longer exists.');
    const a = (await sammlung(A, 'anfragen'))[id];
    if (!a || typeof a !== 'object') raus('FILE · This inquiry could not be read. Nothing was changed. The file is kept as it is.');
    if (!a.antwort || typeof a.antwort !== 'object') a.antwort = { text: '', fassung: 0 };
    if (typeof d.antwort_text === 'string') {
      if (fassungVon(d) !== null && d.fassung !== (a.antwort.fassung || 0)) raus('CONFLICT · This reply was changed in another window. Your text is still here. Copy it, reload and add it again.');
      a.antwort = { text: text(d.antwort_text, 5000), fassung: (a.antwort.fassung || 0) + 1, geaendert: A.zeit() };
    }
    if (['neu', 'gelesen', 'erledigt'].includes(d.status)) a.status = d.status;
    await setzeIn(A, id, a);
    await A.schreiben('anfrage');
    return { ...(await ueberblick(A)), ok: true, antwort_fassung: a.antwort.fassung || 0 };
  }
  if (was === 'weg') {   // Anfrage oder Frage löschen (Wunsch des Gastes, Probe)
    id = typeof d.id === 'string' ? d.id : '';
    const art = id.split('/')[0];
    if ((art !== 'anfragen' && art !== 'fragen') || !(await gueltig(A, id, art))) raus('REQUEST · This entry no longer exists.');
    x = (await sammlung(A, art))[id] || {};
    await loesche(A, id);
    const partner = art === 'anfragen' ? x.frage_id : x.anfrage;
    if (partner && d.beide === true && (await gueltig(A, partner, art === 'anfragen' ? 'fragen' : 'anfragen'))) await loesche(A, partner);
    await aufraeumen(A);
    await A.schreiben('weg');
    return { ok: true, ...(await ueberblick(A)) };
  }
  if (was === 'frage') {   // Frage ohne Antwort abhaken (bleibt im Protokoll)
    id = typeof d.id === 'string' ? d.id : '';
    if (!(await gueltig(A, id, 'fragen'))) raus('REQUEST · This question no longer exists.');
    st = await status(A);
    const l = new Set(st.fragen_erledigt || []);
    if (d.erledigt === undefined || d.erledigt) l.add(id); else l.delete(id);
    st.fragen_erledigt = [...l].sort();
    A.setze('status', st);
    await A.schreiben('frage');
    return { ok: true, ...(await ueberblick(A)) };
  }
  if (was === 'nachtragen') {   // Antwort für alle Gäste (in den Entwurf; gilt nach «Publish»)
    const frage = text(d.frage, 300), antwort = text(d.antwort, 5000);
    if (frage.length < 2) raus('INPUT · Please write the question.');
    if (antwort.length < 2) raus('INPUT · Please write the answer.');
    e = await entwurf(A);
    x = d.nid ? e.nachgetragen.find(y => y.nid === d.nid) : null;
    const neu = !x;
    if (neu) { x = { nid: kennung(), zeit: A.zeit() }; e.nachgetragen.push(x); }
    Object.assign(x, { frage, antwort, woerter: woerter(d.woerter), bis: datum(d.bis), geaendert: A.zeit() });
    delete x.beispiel;   // vom Haus geändert: ab jetzt seine Antwort
    if ('aus' in d) x.aus = d.aus === true;
    const quelle = typeof d.quelle === 'string' && (await gueltig(A, d.quelle, 'fragen')) ? d.quelle : '';
    if (quelle) x.quelle = quelle;
    f = speichere(A, e, fassungVon(d), neu ? 'nachgetragen' : 'geaendert', frage, B.bereichAntworten);
    if (quelle) {   // reception-F29: im selben Zug wie die Antwort, bei KONFLIKT bleibt die Frage unter «Without answer»
      st = await status(A);
      st.fragen_erledigt = [...new Set([...(st.fragen_erledigt || []), quelle])].sort();
      A.setze('status', st);
    }
    await A.schreiben('nachtragen');
    return { ok: true, nid: x.nid, fassung: f, ...(await ueberblick(A)) };
  }
  if (was === 'nachtragen_weg') {
    e = await entwurf(A);
    x = e.nachgetragen.find(y => y.nid === d.nid);
    if (!x) raus('INPUT · This answer no longer exists.');
    e.nachgetragen.splice(e.nachgetragen.indexOf(x), 1);
    f = speichere(A, e, fassungVon(d), 'entfernt', x.frage, B.bereichAntworten);
    await A.schreiben('nachtragen_weg');
    return { ok: true, fassung: f, ...(await ueberblick(A)) };
  }
  if (was === 'wissen_fakt') {   // Grundwissen ändern, ausblenden, «Valid until», zurück wie belegt
    const fid = d.fid, z = (zeilen(B).find(y => y.z.fid === fid) || {}).z;
    if (!z) raus('INPUT · This line no longer exists.');
    e = await entwurf(A);
    let art;
    if (d.zurueck) { delete e.team[fid]; art = 'zurueck'; }
    else {
      let t = { ...(e.team[fid] || {}) };
      const warAus = !!t.aus;
      if (typeof d.angabe === 'string') {
        const ang = text(d.angabe, 5000);
        if (ang.length < 2) raus('INPUT · Please write what the chat should say, or choose «Hide».');
        if (ang === z.angabe) delete t.angabe; else t.angabe = ang;
      }
      if ('bis' in d) t.bis = datum(d.bis);
      if ('aus' in d) t.aus = d.aus === true;
      delete t.zeit;
      t = Object.fromEntries(Object.entries(t).filter(([, v]) => v !== null && v !== undefined && v !== false && v !== ''));
      art = t.aus && !warAus ? 'aus' : warAus && !t.aus ? 'an' : 'geaendert';
      if (Object.keys(t).length) { t.zeit = A.zeit(); e.team[fid] = t; } else delete e.team[fid];
    }
    f = speichere(A, e, fassungVon(d), art, z.was);
    await A.schreiben('wissen_fakt');
    return { ok: true, fassung: f, ...(await ueberblick(A)) };
  }
  if (was === 'wissen_eintrag') {   // eigener Eintrag (neue Öffnungszeit, Angebot, Event), auf Wunsch mit Foto
    const titel = text(d.titel, 200), inhaltT = text(d.text, 5000);
    if (titel.length < 2) raus('INPUT · Please write a title, the way a guest would ask.');
    if (inhaltT.length < 2) raus('INPUT · Please write what the chat should know.');
    let bereich = text(d.bereich, 40).replace(/\s+/g, ' ').trim() || B.name;
    if (['your answers', B.bereichAntworten.toLowerCase()].includes(bereich.toLowerCase())) raus('INPUT · Please choose another name for the area.');   // Bereich der eigenen Antworten («Vom Haus beantwortet»)
    if (bereich.length < 2) raus('INPUT · Please write a name for the new area.');
    e = await entwurf(A);
    const bekannt = {}; for (const b of bereiche(B, e)) bekannt[b.toLowerCase()] = b;
    bereich = bekannt[bereich.toLowerCase()] || bereich;
    const bid = d.bild;
    if (bid && !(await bildDa(A, bid))) raus('PHOTO · This photo is missing. Please add it again.');
    x = d.wid ? e.eintraege.find(y => y.wid === d.wid) : null;
    const neu = !x;
    if (neu) { x = { wid: kennung(), zeit: A.zeit() }; e.eintraege.push(x); }
    Object.assign(x, { bereich, titel, text: inhaltT, woerter: woerter(d.woerter), bis: datum(d.bis), bild: bid || null, geaendert: A.zeit() });
    if ('aus' in d) x.aus = d.aus === true;
    f = speichere(A, e, fassungVon(d), neu ? 'neu' : 'geaendert', titel, bereich);
    await A.schreiben('wissen_eintrag');
    return { ok: true, wid: x.wid, fassung: f, ...(await ueberblick(A)) };
  }
  if (was === 'karten') {   // Vorschläge im Chat (in den Entwurf; gilt nach «Publish»)
    const roh = d.karten;
    if (!Array.isArray(roh) || roh.length > 8) raus('INPUT · At most eight suggestions.');
    const l = roh.map(k => {
      k = k && typeof k === 'object' ? k : {};
      const t = text(k.titel, 40), z = text(k.zeile, 40), fr = text(k.frage, 200);
      if (t.length < 2 || fr.length < 2) raus('INPUT · Each suggestion needs a title and the question a guest asks.');
      return { titel: t, zeile: z, frage: fr };
    });
    e = await entwurf(A);
    const alt = karten(B, e), art = l.length > alt.length ? 'neu' : l.length < alt.length ? 'entfernt' : 'geaendert';
    e.karten = l;
    f = speichere(A, e, fassungVon(d), art, 'Suggestions in the chat');
    await A.schreiben('karten');
    return { ok: true, fassung: f, karten: l, ...(await ueberblick(A)) };
  }
  if (was === 'wissen_eintrag_weg') {
    e = await entwurf(A);
    x = e.eintraege.find(y => y.wid === d.wid);
    if (!x) raus('INPUT · This entry no longer exists.');
    e.eintraege.splice(e.eintraege.indexOf(x), 1);
    f = speichere(A, e, fassungVon(d), 'entfernt', x.titel, x.bereich || '');
    await A.schreiben('wissen_eintrag_weg');
    return { ok: true, fassung: f, ...(await ueberblick(A)) };
  }
  if (was === 'bild') return bild(A, d);
  if (was === 'veroeffentlichen') return { ...(await veroeffentlichen(A, d.notiz || '', fassungVon(d), d.echt)), ...(await ueberblick(A)) };
  if (was === 'zurueckholen') { const r = await zurueckholen(A, String(d.vid || ''), fassungVon(d)); await A.schreiben('zurueckholen'); return { ...r, ...(await ueberblick(A)) }; }
  if (was === 'fehler_leeren') { A.setze('fehler_geleert', new Date().toISOString().slice(0, 19));   /* UTC wie die Zeit der Fehlerliste (gaeste.js) */ await A.schreiben('fehler_leeren'); return { ok: true }; }   // die Liste fehler:reception gehört dem Unterbau: hier nur die Marke, ab wann pruefung.html zeigt
  raus('REQUEST · Unknown action.');
}

// ---------------------------------------------------------------- «Download all data» (pruefung.html, api/export): ZIP wie export_zip() des Servers (ungepackt)
const CRC = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(a) { let c = 0xffffffff; for (let i = 0; i < a.length; i++) c = CRC[(c ^ a[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
function zip(dateien) {
  const teile = [], verz = [], d = new Date(); let ort = 0;
  const zt = (d.getUTCHours() << 11) | (d.getUTCMinutes() << 5) | (d.getUTCSeconds() >> 1), dt = ((d.getUTCFullYear() - 1980) << 9) | ((d.getUTCMonth() + 1) << 5) | d.getUTCDate();
  for (const f of dateien) {
    const name = new TextEncoder().encode(f.name), c = crc32(f.daten), n = f.daten.length;
    const l = new DataView(new ArrayBuffer(30));
    l.setUint32(0, 0x04034b50, true); l.setUint16(4, 20, true); l.setUint16(6, 0x0800, true); l.setUint16(10, zt, true); l.setUint16(12, dt, true);
    l.setUint32(14, c, true); l.setUint32(18, n, true); l.setUint32(22, n, true); l.setUint16(26, name.length, true);
    teile.push(new Uint8Array(l.buffer), name, f.daten);
    const z = new DataView(new ArrayBuffer(46));
    z.setUint32(0, 0x02014b50, true); z.setUint16(4, 20, true); z.setUint16(6, 20, true); z.setUint16(8, 0x0800, true); z.setUint16(12, zt, true); z.setUint16(14, dt, true);
    z.setUint32(16, c, true); z.setUint32(20, n, true); z.setUint32(24, n, true); z.setUint16(28, name.length, true); z.setUint32(42, ort, true);
    verz.push(new Uint8Array(z.buffer), name);
    ort += 30 + name.length + n;
  }
  const groesse = verz.reduce((s, x) => s + x.length, 0), e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, dateien.length, true); e.setUint16(10, dateien.length, true); e.setUint32(12, groesse, true); e.setUint32(16, ort, true);
  const alle_ = [...teile, ...verz, new Uint8Array(e.buffer)], aus = new Uint8Array(alle_.reduce((s, x) => s + x.length, 0));
  let o = 0; for (const x of alle_) { aus.set(x, o); o += x.length; }
  return aus;
}
async function exportZip(A) {
  const T = x => new TextEncoder().encode(JSON.stringify(x, null, 1)), l = [], bilder = new Set();
  const dazu = (name, x) => l.push({ name: 'Anfragen-Postfach/' + name, daten: typeof x === 'string' ? new TextEncoder().encode(x) : T(x) });
  const fotos = daten => { for (const x of (daten || {}).eintraege || []) if (x.bild) bilder.add(x.bild); };
  for (const art of ['anfragen', 'fragen']) { const s = await sammlung(A, art); for (const id of Object.keys(s).sort()) dazu(id, s[id]); }
  const m = await A.lies('beispiele'); if (m) dazu('beispiele.json', m);
  const st = await A.lies('status'); if (st) dazu('status.json', st);
  const e = await A.lies('entwurf'); if (e) { dazu('wissen/entwurf.json', e); fotos(e); }
  const s = await A.lies('stand'); if (s) { dazu('wissen/stand.json', s); fotos(s.daten); }
  const v = (await A.lies('verlauf')) || {};
  for (const vid of Object.keys(v).sort()) { dazu('wissen/verlauf/' + vid + '.json', v[vid]); fotos(v[vid].daten); }
  for (const bid of [...bilder].sort()) { const b = await A.H.datei(BILD_ENTWURF(bid)); if (b) l.push({ name: 'Anfragen-Postfach/wissen/bilder/' + bid + '.jpg', daten: b.daten }); }
  const t = teile(Date.now(), A.B.zone);
  dazu('LIESMICH.txt', `Anfragen-Postfach · ${A.B.name}\nDatenexport vom ${z2(t.t)}.${z2(t.m)}.${t.j}, ${z2(t.h)}:${z2(t.mi)} Uhr\n\nanfragen/ · Anfragen mit Ihren persönlichen Antworten\nfragen/ · Fragen aus dem Chat der letzten zwölf Monate\nwissen/ · Entwurf, veröffentlichter Stand, frühere Fassungen und Fotos\n`);   // TIDE-Fehlerjagd 14.12.2026: wie server.py (vorher guests/README.txt englisch)
  return zip(l);
}

// ---------------------------------------------------------------- Weiche des Moduls
async function antwort(hilfe, env, fn) {
  const S = hilfe.S;
  for (let versuch = 0; versuch < 4; versuch++) {
    try {
      const B = await basis(env, hilfe.url);
      return await fn(arbeit(hilfe, env, B));
    } catch (e) {
      if (e instanceof Wieder) continue;
      if (e instanceof Fehler) {
        const st = (/^([A-ZÄÖÜ-]+) · /.exec(e.m) || [])[1] || '';
        return S.fehler(e.m.startsWith('CONFLICT') ? 409 : 422, e.m, st.toLowerCase());
      }
      throw e;
    }
  }
  return S.fehler(409, 'CONFLICT · In einem anderen Fenster wurde inzwischen gespeichert. Es wurde nichts überschrieben. Bitte versuchen Sie es noch einmal.', 'konflikt');
}

/* Angemeldet: /tide-werkbank/werkzeuge/_werkzeuge/reception/api/<rest> */
export async function weg(request, env, ctx, hilfe) {
  const { S, rest } = hilfe, m = request.method;
  if (m === 'GET' || m === 'HEAD') {
    if (rest === 'bild') {   // Foto eines Eintrags im Entwurf (Vorschau im Werkzeug)
      const bid = hilfe.url.searchParams.get('id') || '';
      const b = /^[0-9a-f]{16}$/.test(bid) ? await hilfe.H.datei(BILD_ENTWURF(bid)) : null;
      return b ? new Response(m === 'HEAD' ? null : b.daten, { headers: { 'Content-Type': b.art || 'image/jpeg', 'Cache-Control': 'no-store' } }) : new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    }
    if (rest === 'export') {
      let r = null;
      const a = await antwort(hilfe, env, async A => { r = await exportZip(A); return null; });
      if (a) return a;
      // wie server.py: Anfragen-Postfach-TIDE-<datum>.zip (Datum im Haus)
      const name = 'Anfragen-Postfach-' + (BASIS.name || 'Haus').replace(/&/g, 'and').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + iso(teile(Date.now(), BASIS.zone)).slice(0, 10) + '.zip';
      return new Response(m === 'HEAD' ? null : r, { headers: { 'Content-Type': 'application/zip', 'Content-Disposition': `attachment; filename="${name}"`, 'Cache-Control': 'no-store' } });
    }
    if (/^(ueberblick|anfragen|fragen|wissen|entwurf_antworten|unterschiede|verlauf|zustand)$/.test(rest)) return antwort(hilfe, env, async A => S.json(await lesen(A, rest)));
    return null;
  }
  if (m === 'POST' && /^[a-z_]+$/.test(rest)) {
    if (rest === 'formular' || rest === 'fehler') return null;   // beantwortet der Unterbau vorher (gaeste.js)
    const d = await S.jsonLesen(request);
    return antwort(hilfe, env, async A => S.json(await schreibweg(A, rest, d)));
  }
  return null;
}

/* Ohne Anmeldung: kein eigener Weg, darum auch keine Funktion «oeffentlich» (die Weiche zählte sonst jeden Schreibweg des Hauses unter der Grenze
   für Gäste, 6 je Minute). Die Frage eines Gastes (…/api/formular) nimmt der Unterbau an (gaeste.js), die Antwortdatei und die Fotos des Chats
   liegen als Website-Dateien unter /tide-werkbank/werkzeuge/_werkzeuge/reception/chat/ und werden ohne Modul ausgeliefert. */

/* Für die Wege der Gäste (gaeste.js, POST …/api/formular): Zeitzone und Themen wie reception.py (ZEITZONE, thema_von aus haus.json),
   ohne steckbrief.json (die Frage eines Gastes wird auch angenommen, wenn die Antworten gerade nicht lesbar sind). Höchstens eine Minute alt. */
let GAST = null, GAST_ZEIT = 0;
export async function hausFuerGaeste(env, url) {
  if (!GAST || Date.now() - GAST_ZEIT >= 60000) {
    const h = (await holeJson(env, url, R + 'haus.json')) || {};
    GAST = { zone: env.ZEITZONE || h.zeitzone || 'Europe/Berlin', themen: themenAus(h) };
    GAST_ZEIT = Date.now();
  }
  return GAST;
}
