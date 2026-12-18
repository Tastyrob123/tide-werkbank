/* Unterbau · Zählung der Website für Visitors und das Control panel (Robert 06.12.2026: «Die müssen ja trotzdem alle irgendwie erfasst werden»).
   Cloudflare Web Analytics zählt nur Seiten, Länder, Geräte und Herkunft. Was Visitors darüber hinaus zeigt (einzelne Besuche, Ort, Sprache,
   Zeit auf einer Seite, gesendete Anfragen für Zimmer und Tisch), zählt die Website jetzt selbst: messung.js schickt je Seite eine Zeile hierher.
   Abweichung von Werkzeug-Master 2.0 («Website zählt nicht selbst»), bewusst: ohne eigene Zählung blieben diese Felder leer.

   Vorlage: registre/registre.py (melde, besuche_aus, stand, ausfuhr), hier dieselbe Rechnung in JavaScript, Antwort in derselben Form
   (registre.js liest sie unverändert). Gespeichert wird im Durable Object des Hauses (speicher.js, Tabellen besucher und aufruf).
   Ohne Cookie, ohne Adresse der Verbindung: Seiten eines Besuchs finden über ein Kürzel zusammen (HMAC aus Tag, Adresse und Browser mit einem
   Geheimnis des Hauses, 10 Zeichen), das jeden Tag neu ist. Land, Ort und Region liefert Cloudflare an der Anfrage (request.cf).

   POST /tide-werkbank/werkzeuge/api/registre        Zeile von messung.js:  r1 <seitenaufruf> <datei> <sprache> <geraet> <sekunden> <ereignisse|-> <herkunft|->  → 204
   GET  /tide-werkbank/werkzeuge/api/registre?tage=  Stand wie registre.py stand()   ·   ?export=1 alle Besuche wie ausfuhr()   (nur angemeldet, index.js) */

import { rumpfLesen } from './schutz.js';

export const EREIGNISSE = ['fenster', 'buchung', 'booking', 'tisch', 'anfrage', 'anruf', 'mail', 'chat', 'route'];
const ZUR_BUCHUNG = new Set(['anruf', 'route']);
const SPRACHEN = new Set(['en', 'tl', 'de', 'fr', 'it', 'nl', 'es', 'pt', 'fi', 'zh', 'ja', 'ko', 'ar', 'he', 'ru', 'xx']);
const GERAETE = new Set(['handy', 'tablet', 'rechner']);
const PAUSE = 30 * 60, LANG = 30 * 60;
export const MAX_TAG = 4000, JE_BESUCHER = 400, AUFBEWAHREN = 400;
const AUTOMAT = /bot|crawl|spider|slurp|headless|lighthouse|preview|monitor|uptime|curl|wget|python|scrapy|facebookexternalhit|whatsapp|telegram|vercel/i;

/* Seiten von TIDE nach Art wie registre.py (KARTE = Zimmer, ESSEN = Restaurants, ERLEBEN = Bar und Spa, WEG = Anfrage; Anreise gehört zu «sonst») */
const KARTE = ['zimmer.html'], ESSEN = ['restaurants.html'], ERLEBEN = ['bar.html', 'spa.html'], WEG = ['kontakt.html'];
function artVon(datei) {
  if (datei === 'index.html') return 'start';
  if (KARTE.includes(datei)) return 'karte';
  if (ESSEN.includes(datei)) return 'essen';
  if (ERLEBEN.includes(datei)) return 'erleben';
  if (WEG.includes(datei)) return 'weg';
  return 'sonst';
}
const HERKUNFT = [['maps.google.', 'Google Maps'], ['maps.app.goo.gl', 'Google Maps'], ['google.', 'Google'], ['bing.', 'Bing'], ['duckduckgo.', 'DuckDuckGo'],
  ['ecosia.', 'Ecosia'], ['yahoo.', 'Yahoo'], ['instagram.', 'Instagram'], ['facebook.', 'Facebook'], ['threads.', 'Threads'], ['tiktok.', 'TikTok'],
  ['tripadvisor.', 'Tripadvisor'], ['booking.', 'Booking.com'], ['chatgpt.', 'ChatGPT'], ['perplexity.', 'Perplexity']];
function herkunft(h) {
  if (!h) return 'Typed in directly';
  for (const [stueck, name] of HERKUNFT) if (h.includes(stueck)) return name;
  return h.startsWith('www.') ? h.slice(4) : h;
}

// ---------------------------------------------------------------- Zeit in Hamburg (Europe/Berlin, mit Sommerzeit, wie registre.py jetzt())
const ZONE = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
function ortszeit(ms = Date.now()) {
  const p = {}; for (const x of ZONE.formatToParts(new Date(ms))) p[x.type] = x.value;
  return { tag: `${p.year}-${p.month}-${p.day}`, uhr: `${p.hour}:${p.minute}:${p.second}` };
}
const plus = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const wochentag = iso => (new Date(iso + 'T12:00:00Z').getUTCDay() + 6) % 7;   // Montag = 0 wie Python weekday()

// Rundung wie Python round(): halbe Werte zur geraden Zahl
function pyRound(x, stellen = 0) {
  const f = 10 ** stellen, y = x * f, r = Math.round(y);
  const halb = Math.abs(y % 1) === 0.5;
  return (halb ? (r % 2 === 0 ? r : r - 1) : r) / f;
}
const vergleich = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

// ---------------------------------------------------------------- Annehmen
const wort = (s, n = 60) => String(s || '').replace(/[^\p{L}\p{N}_\s\-’'.()]/gu, '').trim().slice(0, n);

async function kuerzel(geheim, tag, ip, ua) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(geheim), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const s = await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(`${tag}|${ip}|${ua}`));
  return [...new Uint8Array(s)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 10);
}

/* Eine Zeile prüfen, wie registre.py melde(): angenommen wird nur, was genau dem Muster entspricht. Antwort: Zeile als Objekt oder null. */
export function zeileLesen(roh) {
  if (!roh || roh.length > 300 || /[^\x20-\x7e]/.test(roh)) return null;
  const t = roh.trim().split(' ');
  if (t.length !== 8 || t[0] !== 'r1') return null;
  const [, pv, datei, sp, geraet, sek, ereignisse, her] = t;
  if (!(/^[a-z0-9]{4,8}$/.test(pv) && /^[a-z0-9-]{1,60}\.html$/.test(datei) && SPRACHEN.has(sp) && GERAETE.has(geraet)
    && /^\d{1,5}$/.test(sek) && (her === '-' || /^[a-z0-9.-]{3,60}$/.test(her)))) return null;
  const e = ereignisse === '-' ? [] : ereignisse.split(',');
  if (e.some(x => !EREIGNISSE.includes(x)) || e.length > EREIGNISSE.length) return null;
  return { pv, datei, sp, geraet, sek: Math.min(Number(sek), LANG), e: [...new Set(e)].sort(), her: her === '-' ? '' : her };
}

export async function annehmen(request, H) {
  const ua = request.headers.get('User-Agent') || '';
  if (!ua.trim() || AUTOMAT.test(ua)) return new Response(null, { status: 204 });
  let roh = '';
  try { roh = new TextDecoder().decode(await rumpfLesen(request, 300)); } catch (e) { return new Response(null, { status: 204 }); }
  const z = zeileLesen(roh);
  if (!z) return new Response(null, { status: 204 });   // stillschweigend verworfen, nichts verraten
  const { tag, uhr } = ortszeit();
  const cf = request.cf || {};
  const kz = await kuerzel(await H.zaehlGeheimnis(), tag, request.headers.get('CF-Connecting-IP') || '', ua);
  await H.besuchMelden({
    tag, uhr, kz, ...z,
    land: String(cf.country || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 2),
    ort: wort(cf.city), region: wort(cf.regionCode || cf.region, 12),
  });
  return new Response(null, { status: 204 });
}

// ---------------------------------------------------------------- Auswerten (registre.py besuche_aus, stand, ausfuhr)
const sekVon = z => { const [h, m, s] = z.split(':').map(Number); return h * 3600 + m * 60 + s; };

export function besucheAus(inhalt) {
  const aus = [];
  for (const tag of Object.keys(inhalt).sort()) {
    for (const g of Object.values((inhalt[tag] || {}).b || {})) {
      const a = (g.a || []).filter(x => x && x.z && x.s).slice().sort((x, y) => vergleich(x.z, y.z));
      let teil = [];
      for (const x of a) {
        if (teil.length && sekVon(x.z) - (sekVon(teil[teil.length - 1].z) + Number(teil[teil.length - 1].sek || 0)) > PAUSE) { aus.push(besuch(tag, g, teil)); teil = []; }
        teil.push(x);
      }
      if (teil.length) aus.push(besuch(tag, g, teil));
    }
  }
  return aus;
}
function besuch(tag, g, a) {
  const e = new Set(a.flatMap(x => x.e || []));
  return {
    tag, z: a[0].z.slice(0, 5), zs: a[0].z.slice(0, 8), l: g.l || '', o: g.o || '', r: g.r || '', g: g.g || 'rechner',
    sp: a[0].sp || 'en', h: herkunft(g.h || ''), dauer: a.reduce((s, x) => s + Number(x.sek || 0), 0), seiten: a.length,
    buchung: [...e].some(x => ZUR_BUCHUNG.has(x)), anfrage: e.has('mail') || e.has('chat'), kontakt: e.has('anruf'), chat: e.has('chat'), route: e.has('route'),
    weg: a.map(x => ({ z: x.z.slice(0, 5), s: x.s, sp: x.sp || 'en', sek: Number(x.sek || 0), e: x.e || [] })),
  };
}
const anteil = (z, n) => (n ? pyRound(Math.min(100, 100 * z / n), 1) : null);
function rang(m, n = 12) {
  return [...m.entries()].sort((a, b) => b[1] - a[1] || vergleich(String(a[0]), String(b[0]))).slice(0, n).map(([k, v]) => ({ k, n: v }));
}
function kurz(B) {
  const mitZeit = B.map(b => b.dauer).filter(d => d > 0), seiten = B.reduce((s, b) => s + b.seiten, 0);
  return {
    besuche: B.length, seiten, buchung: B.filter(b => b.buchung).length, anfrage: B.filter(b => b.anfrage).length,
    kontakt: B.filter(b => b.kontakt).length, route: B.filter(b => b.route).length,
    dauer_mittel: mitZeit.length ? pyRound(mitZeit.reduce((s, d) => s + d, 0) / mitZeit.length) : null,
    seiten_je_besuch: B.length ? pyRound(seiten / B.length, 1) : null,
    laender: new Set(B.map(b => b.l).filter(l => l && l !== '??')).size,
  };
}
const platzBis = weg => weg.findIndex(x => (x.e || []).some(e => ZUR_BUCHUNG.has(e)));
function werteAus(summe) {
  const wert = (z, n, mehr = {}) => ({ zahl: z, von: n, anteil: anteil(z, n), ...mehr });
  const auf = summe('seite');
  return {
    start: wert(summe('platz', 'start'), summe('seite', 'start')),
    karte: wert(summe('platz', 'karte'), summe('seite', 'karte')),
    booking: wert(summe('anruf'), summe('anruf') + summe('route'), { anfrage: summe('route') }),
    abbruch: wert(Math.max(0, summe('seite', 'weg') - summe('platz', 'weg')), summe('seite', 'weg')),
    tisch: wert(summe('platz', 'erleben'), summe('seite', 'erleben')),
    anfrage: wert(summe('platz', 'essen'), summe('seite', 'essen')),
    kontakt: wert(summe('anruf') + summe('mail'), auf, { anruf: summe('anruf'), mail: summe('mail') }),
    chat: wert(summe('chat'), auf, { dc: summe('chat', 'karte') }),
    route: wert(summe('route'), auf, { weg: summe('route', 'weg') }),
  };
}
const zahl = (m, k, n = 1) => m.set(k, (m.get(k) || 0) + n);

/* inhalt: { tag: { b: { kuerzel: { l, o, r, g, h, a: [{ k, z, s, sp, sek, e }] } } } } wie die Tagesdateien von registre.py */
export function stand(inhalt, tage, heute) {
  tage = Math.max(1, Math.min(366, parseInt(tage, 10) || 30));
  const von = plus(heute, -(tage - 1));
  const liste = Array.from({ length: tage }, (_, i) => plus(von, i));
  const vorListe = Array.from({ length: tage }, (_, i) => plus(von, i - tage));
  const alle = besucheAus(inhalt), hier = new Set(liste);
  const B = alle.filter(b => hier.has(b.tag)), V = alle.filter(b => !hier.has(b.tag));
  const jeTag = Object.fromEntries(liste.map(t => [t, { tag: t, besuche: 0, seiten: 0, buchung: 0 }]));
  const vorTag = Object.fromEntries(vorListe.map(t => [t, 0]));
  const laender = new Map(), orte = new Map(), sprachen = new Map(), geraete = new Map(), her = new Map(), stunden = new Map();
  const raster = Array.from({ length: 7 }, () => Array(24).fill(0));
  const landTag = new Map(), seiten = new Map(), S = new Map();
  for (const b of V) if (b.tag in vorTag) vorTag[b.tag] += 1;
  for (const b of B) {
    const t = jeTag[b.tag];
    t.besuche += 1; t.seiten += b.seiten; t.buchung += b.buchung ? 1 : 0;
    const l = b.l || '??';
    zahl(laender, l);
    if (!landTag.has(l)) landTag.set(l, new Map());
    zahl(landTag.get(l), b.tag);
    if (b.o) zahl(orte, b.o + '\u0000' + b.l);
    zahl(sprachen, b.sp); zahl(geraete, b.g); zahl(her, b.h);
    const h = Number(b.z.slice(0, 2));
    zahl(stunden, h); raster[wochentag(b.tag)][h] += 1;
    const pb = platzBis(b.weg), offen = new Set();   // Codex-Gegenprüfung 17.12.2026: je Seite auch die Besuche, die sie geöffnet haben (wie registre.py)
    b.weg.forEach((x, i) => {
      if (!seiten.has(x.s)) seiten.set(x.s, { s: x.s, n: 0, besuche: 0, sek: 0, gemessen: 0, buchung: 0 });
      const s = seiten.get(x.s);
      s.n += 1;
      if (!offen.has(x.s)) { offen.add(x.s); s.besuche += 1; }
      if (x.sek > 0) { s.sek += x.sek; s.gemessen += 1; }
      const a = artVon(x.s);
      zahl(S, 'seite|' + a + '|' + b.g);
      if (i <= pb) { s.buchung += 1; zahl(S, 'platz|' + a + '|' + b.g); }
      for (const e of x.e) zahl(S, e + '|' + a + '|' + b.g);
    });
  }
  const summe = (ereignis, art = null, geraet = null) => {
    let n = 0;
    for (const [k, v] of S) { const [e, a, g] = k.split('|'); if (e === ereignis && (art === null || art === a) && (geraet === null || geraet === g)) n += v; }
    return n;
  };
  const mit = liste.filter(t => jeTag[t].besuche);
  const wochen = [];
  for (const t of liste) {
    const mo = plus(t, -wochentag(t)), w = wochen.length && wochen[wochen.length - 1]._mo === mo ? wochen[wochen.length - 1] : null;
    if (w) { w.bis = t; w.tage += 1; w.besuche += jeTag[t].besuche; w.buchung += jeTag[t].buchung; }
    else wochen.push({ _mo: mo, von: t, bis: t, tage: 1, besuche: jeTag[t].besuche, buchung: jeTag[t].buchung });
  }
  const top = rang(laender, 5).map(x => x.k).filter(k => k !== '??').slice(0, 4);
  const orteListe = [...orte.entries()].map(([k, n]) => { const [o, l] = k.split('\u0000'); return { k: o, l, n }; })
    .sort((a, b) => b.n - a.n || vergleich(a.k, b.k) || vergleich(a.l, b.l)).slice(0, 20);
  return {
    tage, von, bis: heute, seit: mit[0] || null, leer: !B.length, beispiel: false, quelle: 'eigen',
    summe: { ...kurz(B), heute: jeTag[heute].besuche },
    vorher: { ...kurz(V), von: vorListe[0], bis: vorListe[vorListe.length - 1] },
    je_tag: liste.map(t => jeTag[t]),
    vor_tag: vorListe.map(t => vorTag[t]),
    wochen: wochen.map(({ _mo, ...w }) => w),
    land_verlauf: top.map(l => ({ k: l, n: liste.map(t => landTag.get(l).get(t) || 0) })),
    stunden: Array.from({ length: 24 }, (_, h) => stunden.get(h) || 0),
    raster,
    laender: rang(laender, 20), orte: orteListe,
    sprachen: rang(sprachen), geraete: rang(geraete), herkunft: rang(her, 14),
    seiten: [...seiten.values()].map(s => ({ s: s.s, n: s.n, besuche: s.besuche, sek: s.gemessen ? pyRound(s.sek / s.gemessen) : null, buchung: s.buchung }))
      .sort((a, b) => b.n - a.n || vergleich(a.s, b.s)),
    werte: werteAus(summe),
    besuche: B.slice().sort((a, b) => vergleich(b.tag, a.tag) || vergleich(b.zs, a.zs)).slice(0, 400),
  };
}

export function ausfuhr(inhalt, tage, heute) {
  tage = Math.max(1, Math.min(AUFBEWAHREN, parseInt(tage, 10) || 30));
  const liste = Array.from({ length: tage }, (_, i) => plus(heute, i - (tage - 1)));
  const B = besucheAus(inhalt).filter(b => b.tag >= liste[0]);
  return { tage, von: liste[0], bis: heute, besuche: B.sort((a, b) => vergleich(b.tag, a.tag) || vergleich(b.zs, a.zs)) };
}

const json = (code, d) => new Response(JSON.stringify(d), { status: code, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

export async function auswerten(request, H) {
  const q = new URL(request.url).searchParams;
  const heute = ortszeit().tag;
  try {
    if (q.get('export')) {
      if (q.get('beispiel')) return json(403, { fehler: 'ZUGANG · Testdaten werden aus der Liste im Browser gespeichert.' });
      const t = Math.max(1, Math.min(AUFBEWAHREN, parseInt(q.get('tage'), 10) || 30));
      return json(200, ausfuhr(await H.besuchTage(plus(heute, -(t - 1)), heute), t, heute));
    }
    if (q.get('beispiel')) return json(404, { fehler: 'WEG · Testdaten kommen aus beispiel/<Tage>.json.' });
    const t = Math.max(1, Math.min(366, parseInt(q.get('tage'), 10) || 30));
    return json(200, stand(await H.besuchTage(plus(heute, -(2 * t - 1)), heute), t, heute));
  } catch (e) {
    console.error('ZAEHLUNG', e && e.stack || e);
    return json(500, { fehler: 'SERVER · Die Zählung liess sich nicht lesen.' });
  }
}
