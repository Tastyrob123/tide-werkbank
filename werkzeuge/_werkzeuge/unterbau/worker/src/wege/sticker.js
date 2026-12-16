/* Wege des Werkzeugs «sticker» im Worker. Schnittstelle: LIES.md in diesem Ordner.
   Diese Datei schreibt nur der Werkzeug-Chat von sticker.

   Gleiche Wege und Antworten wie sticker/server.py (lokal 9805), damit «Ihre Sticker» online gleich arbeitet:
     GET    stand · verlauf · protokoll · fassung/<f>
     PUT    entwurf        {daten, erwartet, wer}             → 409 konflikt, nichts überschrieben
     DELETE entwurf        {wer, ablegen}                     ein wartender Entwurf kommt vorher als «Discarded draft» in den Verlauf (sticker-F01)
     POST   zurueckholen   {fassung, wer, ablegen}            dito
     POST   grundstand     {daten, wer}
     POST   veroeffentlichen {notiz, erwartet, dateien, wer}  Abschluss in einem Zug: index.json (und kleine PDFs), Wegräumen, Stand, Fassung, Protokoll
     POST   druckteil?pfad=…&erwartet=…   eine PDF vorab (Rumpf roh, unter 26 MB); grosse Veröffentlichungen gehen so in Teilen, der Abschluss schaltet um
     POST   hochladen      {name, daten: data-URL, alt}       Foto, Antwort {b, w, h, alt, art, groesse, adresse}
     GET    website        nicht zuständig (null): online liest die Seite den Stand von Edit website selbst (neu.js)

   Live und Entwurf liegen im Speicher der Vorlage (H.speicher…, Namen speicher:sticker:…), so liest die Zentrale denselben Stand.
   Abgelegte Entwürfe liegen unter eigenen Namen: sticker:abgelegt (Liste ohne Daten) und sticker:fassung:<f> (Daten).
   Fotos liegen als Datei unter /tide-werkbank/werkzeuge/_werkzeuge/api/foto/<b> (wie lokal), Druckdateien als Website-Dateien unter /tide-werkbank/werkzeuge/drucksachen/sticker/editor/. */

import { kennung, istKonflikt as speicherKonflikt, konfliktText } from '../speicher.js';   // gleiche Kennung wie speicherLesen (Abschluss prüft den Entwurf)

const W = 'sticker';
const ERLAUBT_PFAD = /^drucksachen\/sticker\/editor\/[a-z0-9][a-z0-9-]{0,80}\.(pdf|json)$/;
const LISTE = 'drucksachen/sticker/editor/index.json';
const ABGELEGT_MAX = 20;            // so viele abgelegte Entwürfe bleiben (speicher.py VERLAUF_MAX hält die neuesten im Verlauf)
const FASSUNG = /^[0-9]{8}-[0-9]{6}-[0-9a-f]{16}$/;
const enc = new TextEncoder(), dec = new TextDecoder();
class Konflikt extends Error {}
const jetzt = () => new Date().toISOString().slice(0, 19);
const fassungsZeit = () => jetzt().replace(/[-:]/g, '').replace('T', '-');

/* Angemeldet: /tide-werkbank/werkzeuge/_werkzeuge/sticker/api/<rest> */
export async function weg(request, env, ctx, hilfe) {
  const { H, S } = hilfe, m = request.method, teile = hilfe.rest.split('/').filter(Boolean), was = teile[0] || '';
  const wer = d => S.sauber((d && d.wer) || hilfe.wer || '', 80);
  const mitEtag = s => S.json(s, 200, s && 'kennung_entwurf' in s ? { ETag: '"' + (s.kennung_entwurf || s.kennung_live || '') + '"' } : {});
  const konflikt = grund => konfliktAntwort(S, grund);
  /* Konflikt aus dem Speicher: über die Grenze des Durable Object kommt nur die Meldung an (Marke «KONFLIKT · »), nicht die Klasse */
  const istKonflikt = e => e && (e instanceof Konflikt || speicherKonflikt(e) || /^(Someone else changed this in another window|There is already a published version|Nothing changed, nothing published)\./.test(String(e.message || '')));
  try {
    if (m === 'GET' || m === 'HEAD') {
      if (was === 'stand' && teile.length === 1) return mitEtag(await H.speicherLesen(W));
      if (was === 'verlauf' && teile.length === 1) return S.json(await verlauf(H));
      if (was === 'protokoll' && teile.length === 1) return S.json((await H.speicherProtokoll(W)).slice(0, 80));
      if (was === 'fassung' && teile.length === 2) {
        const f = await fassungLesen(H, teile[1]);
        return f ? S.json(f) : S.json({ fehler: 'VERSION · This earlier version is not there.', stichwort: 'unbekannt' }, 404);
      }
      return null;   // website und alles andere: bisheriger Weg der Weiche
    }
    if (was === 'entwurf' && m === 'PUT') {
      const d = await S.jsonLesen(request);
      if (!('daten' in d)) return S.fehler(400, 'INPUT · «daten» is missing.', 'anfrage-unvollstaendig');
      const erwartet = 'erwartet' in d ? d.erwartet : ((request.headers.get('If-Match') || '').replace(/"/g, '') || null);
      return mitEtag(await H.speicherEntwurf(W, d.daten, erwartet, wer(d)));
    }
    if (was === 'entwurf' && m === 'DELETE') {
      const d = await S.jsonLesen(request);
      const abgelegt = d.ablegen === false ? null : await entwurfAblegen(H, wer(d));
      return mitEtag({ ...(await H.speicherVerwerfen(W, wer(d))), abgelegt: !!abgelegt });
    }
    if (was === 'zurueckholen' && m === 'POST') {
      const d = await S.jsonLesen(request), f = String(d.fassung || '');
      const alt = await fassungLesen(H, f);
      if (!alt) return S.json({ fehler: 'VERSION · This earlier version is not there.', stichwort: 'unbekannt' }, 404);
      const abgelegt = d.ablegen === false ? null : await entwurfAblegen(H, wer(d));
      let s;
      if (alt.art === 'entwurf') {   // abgelegter Entwurf: als Entwurf über den Speicher der Vorlage zurück
        const jetztS = await H.speicherLesen(W);
        s = await H.speicherEntwurf(W, alt.daten, jetztS.kennung_entwurf || jetztS.kennung_live, wer(d));
      } else s = await H.speicherZurueckholen(W, f, wer(d));
      return mitEtag({ ...s, abgelegt: !!abgelegt });
    }
    if (was === 'grundstand' && m === 'POST') {
      const d = await S.jsonLesen(request);
      if (!('daten' in d)) return S.fehler(400, 'INPUT · «daten» is missing.', 'anfrage-unvollstaendig');
      return mitEtag(await H.speicherGrundstand(W, d.daten, wer(d)));
    }
    if (was === 'veroeffentlichen' && m === 'POST') return await veroeffentlichen(request, hilfe, wer, mitEtag, konflikt);
    if (was === 'druckteil' && m === 'POST') return await druckteil(request, hilfe, wer);
    if (was === 'hochladen' && m === 'POST') return await hochladen(request, hilfe);
    return S.json({ fehler: 'Unknown address', stichwort: 'weg-unbekannt' }, 404);
  } catch (e) {
    if (e instanceof Response) throw e;
    if (istKonflikt(e)) return konflikt(e instanceof Konflikt ? e.message : konfliktText(e));
    throw e;
  }
}

/* Antwort auf einen Konflikt wie server.py (except speicher.Konflikt): «Nichts …» → nichts-offen, sonst CONFLICT mit englischem Grund */
function konfliktAntwort(S, grund) {
  const t = String(grund || '');
  if (/^(Nichts|Nothing changed)/.test(t)) return S.json({ fehler: 'Nothing changed, nothing published.', stichwort: 'nichts-offen' }, 409);
  const g = /^(Es gibt schon einen veröffentlichten Stand|There is already a published version)/.test(t) ? 'There is already a published version' : 'This was changed in the meantime';
  return S.json({ fehler: 'CONFLICT · ' + g + '. Nothing is overwritten.', stichwort: 'konflikt' }, 409);
}

/* Ohne Anmeldung: nichts («Ihre Sticker» hat keinen Weg für Gäste) */
export async function oeffentlich(request, env, ctx, hilfe) {
  return null;
}

// ------------------------------------------------------------------ Verlauf: veröffentlichte Fassungen und abgelegte Entwürfe, neueste zuerst
async function abgelegtListe(H) {
  const e = await H.eintrag('sticker:abgelegt');
  try { const l = e ? JSON.parse(e.wert) : []; return { liste: Array.isArray(l) ? l : [], etag: e ? e.etag : null }; } catch (x) { return { liste: [], etag: e ? e.etag : null }; }
}
async function verlauf(H) {
  const pub = (await H.speicherVerlauf(W)).map(v => ({ fassung: v.fassung, abgeloest: v.abgeloest, wer: v.wer, notiz: v.notiz, art: null }));
  const { liste } = await abgelegtListe(H);
  return pub.concat(liste).sort((a, b) => String(b.fassung).localeCompare(String(a.fassung)));
}
async function fassungLesen(H, f) {
  if (!FASSUNG.test(f || '')) return null;
  const { liste } = await abgelegtListe(H);
  if (liste.some(x => x.fassung === f)) {
    const e = await H.eintrag('sticker:fassung:' + f);
    if (!e) return null;
    try { return JSON.parse(e.wert); } catch (x) { return null; }
  }
  return await H.speicherFassung(W, f);
}
/* sticker-F01 wie speicher.py _entwurf_ablegen: ein wartender Entwurf geht beim Verwerfen und Zurückholen nie verloren.
   Nicht abgelegt wird ein Entwurf ohne Änderung oder einer, der schon im Verlauf liegt (gleiche Kennung). Liste und Daten in einem Zug. */
async function entwurfAblegen(H, wer) {
  const s = await H.speicherLesen(W);
  if (s.entwurf == null || !s.offen) return null;
  const v = await verlauf(H);
  if (v.some(x => String(x.fassung || '').endsWith('-' + s.kennung_entwurf))) return null;
  const { liste, etag } = await abgelegtListe(H);
  const fassung = fassungsZeit() + '-' + s.kennung_entwurf;
  const kopf = { fassung, abgeloest: jetzt(), wer: wer || '', notiz: 'Discarded draft', art: 'entwurf' };
  const neu = [kopf].concat(liste), weg = neu.slice(ABGELEGT_MAX);
  const a = await H.schreiben({
    wer, werkzeug: W, weg: 'entwurf ablegen',
    eintraege: [{ name: 'sticker:abgelegt', wert: JSON.stringify(neu.slice(0, ABGELEGT_MAX)), erwartet: etag },
      { name: 'sticker:fassung:' + fassung, wert: JSON.stringify({ ...kopf, daten: s.entwurf }), erwartet: null },
      ...weg.map(x => ({ name: 'sticker:fassung:' + x.fassung, wert: null, erwartet: null }))]
  });
  if (!a.ok) throw new Konflikt('Der Stand wurde inzwischen geändert');
  return fassung;
}

// ------------------------------------------------------------------ Veröffentlichen mit den Druckdateien (wie server.py veroeffentlichen)
function base64Bytes(t) {
  const s = atob(t), b = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
  return b;
}
/* Eine Druckdatei vorab (grosse Veröffentlichung in Teilen, jede Anfrage unter der Grenze von 26 MB):
   POST druckteil?pfad=drucksachen/sticker/editor/<id>-<abdruck>.pdf&erwartet=<kennung>, Rumpf = die PDF selbst (ohne Base64).
   Der Name trägt den Fingerabdruck des Stickers, darum ändert eine neue Datei nichts Sichtbares: die Liste index.json nennt sie erst nach dem Abschluss.
   Der Weg merkt sich die Datei in sticker:teile; der Abschluss nimmt sie in die Liste oder räumt sie weg. */
async function druckteil(request, hilfe, wer) {
  const { H, S, url } = hilfe;
  const pfad = String(url.searchParams.get('pfad') || '').replace(/^\/+/, '').slice(0, 200);
  if (!ERLAUBT_PFAD.test(pfad) || !pfad.endsWith('.pdf')) return S.fehler(422, 'FILE · This path is not allowed: ' + pfad.slice(0, 80), 'datei');
  const s = await H.speicherLesen(W), erwartet = url.searchParams.get('erwartet');
  if (!s.offen) return S.fehler(409, 'Nothing changed, nothing published.', 'nichts-offen');
  if (erwartet && erwartet !== (s.kennung_entwurf || s.kennung_live)) return konfliktAntwort(S, 'Der Stand wurde inzwischen geändert');
  const zuGross = S.groessePruefen(request, S.GROESSE.datei); if (zuGross) return zuGross;
  const b = await S.rumpfLesen(request, S.GROESSE.datei);
  if (dec.decode(b.subarray(0, 5)) !== '%PDF-') return S.fehler(422, 'FILE · A print file is not a PDF.', 'datei');
  const t = await H.eintrag('sticker:teile'); let l = [];
  try { l = t ? JSON.parse(t.wert) : []; } catch (e) { l = []; }
  if (!l.includes('/' + pfad)) l.push('/' + pfad);
  const a = await H.schreiben({ wer: wer(null), werkzeug: W, weg: 'sticker druckteil',
    eintraege: [{ name: 'sticker:teile', wert: JSON.stringify(l.slice(-5000)), erwartet: t ? t.etag : 0 }],
    dateien: [{ pfad: '/' + pfad, art: 'application/pdf', teil: 0, erwartet: null, website: hilfe.istWebsite('/' + pfad) }] }, [b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)]);
  if (!a.ok) return S.fehler(409, 'CONFLICT · This was changed in the meantime. Nothing is overwritten.', 'konflikt', { konflikt: a.konflikt });
  if (a.webstand) { try { await hilfe.veroeffentlichen(a.webstand); } catch (e) { /* die Datei liegt im Speicher; die Liste kommt mit dem Abschluss */ } }
  return S.json({ ok: true, pfad, geschrieben: a.geaendert_website.length > 0 || !!a.dateien['/' + pfad] });
}

/* Abschluss: Liste der Druckdateien, Wegräumen, neuer Stand, frühere Fassung und Protokoll in EINEM H.schreiben (ganz oder gar nicht).
   Schlägt er fehl, bleibt der veröffentlichte Stand samt Liste wie er war. Kleine Veröffentlichungen dürfen die PDFs noch direkt mitschicken. */
async function veroeffentlichen(request, hilfe, wer, mitEtag, konflikt) {
  const { H, S } = hilfe;
  const k = await S.jsonLesen(request, S.GROESSE.schreiben);
  const s = await H.speicherLesen(W);
  if (!s.offen) return S.fehler(409, 'Nothing changed, nothing published.', 'nichts-offen');
  if (k.erwartet !== undefined && k.erwartet !== null && k.erwartet !== (s.kennung_entwurf || s.kennung_live)) return konflikt('Der Stand wurde inzwischen geändert');
  const liste = Array.isArray(k.dateien) ? k.dateien : [];
  if (liste.length > 5000) return S.fehler(400, 'INPUT · Too many entries in one list.', 'eingabe');
  const neu = new Map();
  for (const d of liste) {
    if (!d || typeof d !== 'object') continue;
    const pfad = String(d.pfad || '').replace(/^\/+/, '').slice(0, 200);
    if (!ERLAUBT_PFAD.test(pfad)) return S.fehler(422, 'FILE · This path is not allowed: ' + pfad.slice(0, 80), 'datei');
    let inhalt;
    if (d.kodierung === 'base64') { try { inhalt = base64Bytes(String(d.inhalt || '')); } catch (e) { return S.fehler(422, 'FILE · A file cannot be read.', 'datei'); } }
    else inhalt = enc.encode(String(d.inhalt || ''));
    if (inhalt.byteLength > S.GROESSE.datei) return S.fehler(422, 'FILE · A file is larger than 25 MB.', 'datei');
    if (pfad.endsWith('.pdf') && dec.decode(inhalt.subarray(0, 5)) !== '%PDF-') return S.fehler(422, 'FILE · A print file is not a PDF.', 'datei');
    neu.set(pfad, inhalt);
  }
  // vorab hochgeladene Teile; was die neue Liste nicht nennt, geht im selben Zug weg
  const teileE = await H.eintrag('sticker:teile'); let teile = [];
  try { teile = teileE ? JSON.parse(teileE.wert) : []; } catch (e) { teile = []; }
  // Druckdateien, die die neue Liste nicht mehr nennt, gehen weg (der Verlauf des Speichers behält sie); was sie nennt, muss da sein
  const weg = [];
  if (neu.has(LISTE)) {
    let behalten;
    try { behalten = new Set([LISTE, ...(JSON.parse(dec.decode(neu.get(LISTE))).sticker || []).map(x => 'drucksachen/sticker/editor/' + String(x.pdf || ''))]); }
    catch (e) { return S.fehler(422, 'FILE · The list of print files cannot be read.', 'datei'); }
    const fehlt = [];
    for (const p of behalten) if (p !== LISTE && !neu.has(p) && !(await H.dateiKopf('/' + p))) fehlt.push(p);
    if (fehlt.length) return S.fehler(422, 'FILE · Print files are missing: ' + fehlt.sort().join(', ').slice(0, 200), 'datei');
    const altListe = await H.datei('/' + LISTE), wegSet = new Set();
    if (altListe) {
      try {
        for (const x of JSON.parse(dec.decode(altListe.daten)).sticker || []) {
          const p = 'drucksachen/sticker/editor/' + String(x.pdf || '');
          if (!behalten.has(p) && ERLAUBT_PFAD.test(p)) wegSet.add('/' + p);
        }
      } catch (e) { /* alte Liste unlesbar: nichts wegnehmen */ }
    }
    for (const p of teile) if (!behalten.has(String(p).replace(/^\//, '')) && ERLAUBT_PFAD.test(String(p).replace(/^\//, ''))) wegSet.add(p);
    for (const p of wegSet) if (await H.dateiKopf(p)) weg.push({ pfad: p, erwartet: null });
  }
  // Stand: Entwurf wird live, der alte Live-Stand kommt als Fassung in den Verlauf, Protokoll dazu (gleiche Namen und Form wie speicher.js)
  const [liveE, entwurfE, protE] = await Promise.all([H.eintrag(`speicher:${W}:live`), H.eintrag(`speicher:${W}:entwurf`), H.eintrag(`speicher:${W}:protokoll`)]);
  if (!entwurfE) return S.fehler(409, 'Nothing changed, nothing published.', 'nichts-offen');
  // server.py → speicher.veroeffentlichen(erwartet=s['kennung_entwurf']): umgeschaltet wird nur der Entwurf, der beim Prüfen galt
  let entwurfDaten = null; try { entwurfDaten = JSON.parse(entwurfE.wert); } catch (e) { entwurfDaten = null; }
  if (entwurfDaten == null || (await kennung(entwurfDaten)) !== s.kennung_entwurf) return konflikt('Der Stand wurde inzwischen geändert');
  let prot = []; try { prot = protE ? JSON.parse(protE.wert) : []; } catch (e) { prot = []; }
  const notiz = S.sauber(k.notiz, 300), zeit = jetzt();
  prot.push({ zeit, was: 'veroeffentlicht', wer: wer(k), kennung: s.kennung_entwurf, notiz });
  const eintraege = [
    { name: `speicher:${W}:live`, wert: entwurfE.wert, erwartet: liveE ? liveE.etag : 0 },
    { name: `speicher:${W}:entwurf`, wert: null, erwartet: entwurfE.etag },
    { name: `speicher:${W}:protokoll`, wert: JSON.stringify(prot.slice(-500)), erwartet: protE ? protE.etag : 0 },
    { name: 'sticker:teile', wert: null, erwartet: teileE ? teileE.etag : 0 }
  ];
  if (liveE) {
    const fassung = fassungsZeit() + '-' + s.kennung_live;
    eintraege.push({ name: `speicher:${W}:fassung:${fassung}`, wert: '{"fassung":' + JSON.stringify(fassung) + ',"abgeloest":' + JSON.stringify(zeit) + ',"wer":' + JSON.stringify(wer(k)) + ',"notiz":' + JSON.stringify(notiz) + ',"daten":' + liveE.wert + '}', erwartet: null });
  }
  const roh = [], dateien = [];
  for (const [pfad, inhalt] of neu) {
    dateien.push({ pfad: '/' + pfad, art: pfad.endsWith('.pdf') ? 'application/pdf' : 'application/json; charset=utf-8', teil: roh.length, erwartet: null, website: hilfe.istWebsite('/' + pfad) });
    roh.push(inhalt.buffer.slice(inhalt.byteOffset, inhalt.byteOffset + inhalt.byteLength));
  }
  const a = await H.schreiben({ wer: wer(k), werkzeug: W, weg: 'sticker veroeffentlichen', notiz, eintraege, dateien, weg_dateien: weg }, roh);
  if (!a.ok) return S.fehler(409, 'CONFLICT · This was changed in the meantime. Nothing is overwritten.', 'konflikt', { konflikt: a.konflikt });
  const website = { geschrieben: [], gleich: 0, fassung: fassungsZeit(), adresse: '/tide-werkbank/werkzeuge/drucksachen/sticker/editor/' };
  if (a.webstand) { try { const id = await hilfe.veroeffentlichen(a.webstand); if (id) website.ziel = id; } catch (e) { website.ziel_fehler = String(e.message || e).slice(0, 200); } }
  const geaendert = new Set(a.geaendert_website.map(p => p.replace(/^\//, '')));
  for (const p of teile) if (!weg.some(w => w.pfad === p)) geaendert.add(String(p).replace(/^\//, ''));   // vorab geschriebene Teile zählen als geschrieben
  website.geschrieben = [...geaendert];
  website.gleich = [...neu.keys()].filter(p => !geaendert.has(p)).length;
  return mitEtag({ ...(await H.speicherLesen(W)), website });
}

// ------------------------------------------------------------------ Foto (wie server.py hochladen): der Browser hat es schon verkleinert und neu kodiert
function masse(b, art) {
  const u16 = i => (b[i] << 8) | b[i + 1], l16 = i => b[i] | (b[i + 1] << 8), u32 = i => ((b[i] << 24) >>> 0) + (b[i + 1] << 16) + (b[i + 2] << 8) + b[i + 3];
  if (art === 'image/png' && b.length >= 24) return [u32(16), u32(20)];
  if (art === 'image/jpeg') {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) { i++; continue; }
      const t = b[i + 1];
      if (t >= 0xc0 && t <= 0xcf && t !== 0xc4 && t !== 0xc8 && t !== 0xcc) return [u16(i + 7), u16(i + 5)];
      if (t === 0xd8 || t === 0x01 || (t >= 0xd0 && t <= 0xd7)) { i += 2; continue; }
      i += 2 + u16(i + 2);
    }
    return null;
  }
  if (art === 'image/webp' && b.length >= 30) {
    const f = dec.decode(b.subarray(12, 16));
    if (f === 'VP8 ') return [l16(26) & 0x3fff, l16(28) & 0x3fff];
    if (f === 'VP8L') { const x = b[21] | (b[22] << 8) | (b[23] << 16) | (b[24] << 24); return [(x & 0x3fff) + 1, ((x >> 14) & 0x3fff) + 1]; }
    if (f === 'VP8X') return [1 + (b[24] | (b[25] << 8) | (b[26] << 16)), 1 + (b[27] | (b[28] << 8) | (b[29] << 16))];
  }
  return null;
}
async function hochladen(request, hilfe) {
  const { H, S } = hilfe;
  const k = await S.jsonLesen(request, S.GROESSE.schreiben);
  const m = String(k.daten || '').match(/^data:([a-z/+.-]+)?(;base64)?,(.*)$/s);
  if (!m || !m[2]) return S.fehler(400, 'PHOTO · This photo cannot be read.', 'bild-kaputt');
  let b;
  try { b = base64Bytes(m[3]); } catch (e) { return S.fehler(400, 'PHOTO · This photo cannot be read.', 'bild-kaputt'); }
  if (b.byteLength > S.GROESSE.datei) return S.fehler(413, 'PHOTO · The photo is larger than 25 MB.', 'zu-gross');
  const typ = S.bildArt(b), art = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[typ];
  if (!art) return S.fehler(422, 'PHOTO · That is not a photo (JPG, PNG or WebP).', 'bild-art');
  const wh = masse(b, typ);
  if (!wh || !wh[0] || !wh[1]) return S.fehler(400, 'PHOTO · This photo cannot be read.', 'bild-kaputt');
  const [w, h] = wh;
  if (Math.max(w, h) < 900) return S.fehler(422, `PHOTO · Das Foto ist nur ${Math.max(w, h)} Pixel breit. Es braucht mindestens 900.`, 'bild-klein');
  const d = await crypto.subtle.digest('SHA-256', b);
  const kenn = 'u-' + [...new Uint8Array(d)].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 12);
  const pfad = '/tide-werkbank/werkzeuge/_werkzeuge/api/foto/' + kenn;
  if (!(await H.dateiKopf(pfad))) {
    const a = await H.schreiben({ wer: S.sauber(hilfe.wer || '', 80), werkzeug: W, weg: 'foto hochladen',
      dateien: [{ pfad, art: typ, teil: 0, erwartet: null, website: false }] }, [b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)]);
    if (!a.ok) return S.fehler(409, 'CONFLICT · This was changed in the meantime. Nothing is overwritten.', 'konflikt', { konflikt: a.konflikt });
  }
  const alt = S.sauber(k.alt || k.name || '', 200);
  return S.json({ b: kenn, w, h, alt, art, groesse: b.byteLength, adresse: pfad });
}
