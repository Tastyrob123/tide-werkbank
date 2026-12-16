/* Unterbau · Worker des Hauses (Cloudflare, kostenloser Plan, Konto des Hauses). Vertrag: ../../WEGE.md
   Reihenfolge je Anfrage: Host (421) → Weg sauber (400) → Herkunft bei Schreibwegen (403) → öffentliche Wege (Anmeldung, Gäste, Website)
   → Anmeldung (302/401) → Grenze je Absender (429) → Wege des Unterbaus, Visitors, Speicher der Vorlage → Dateien (Speicher, sonst Quelle).
   Quelle der gebauten Dateien: QUELLE = "assets" (Workers Static Assets, online) oder "proxy" (lokale Python-Server, nur für wrangler dev). */
import { Haus, istKonflikt, konfliktText } from './speicher.js';
import * as S from './schutz.js';
import { angemeldet, anmelden, abmelden, nichtAngemeldet, passwortAendern, einrichten } from './anmeldung.js';
import { istWebsite, bereitstellen, zaehlerSeite, zaehlerEinsetzen } from './website.js';
import { formular, fehlerMeldung } from './gaeste.js';
import { annehmen as besuchAnnehmen, auswerten as besucher } from './zaehlung.js';
import { MODULE, AKTIV, OEFFENTLICH, zerlegen } from './wege/index.js';

export { Haus };

const ENDUNGEN = /\.(html?|json|js|mjs|css|svg|webp|jpe?g|png|gif|avif|pdf|woff2?|ttf|otf|txt|mp4|ico|webmanifest|xml)$/i;
const BILD = /\.(webp|jpe?g|png|gif)$/i;
const ART = { html: 'text/html; charset=utf-8', htm: 'text/html; charset=utf-8', json: 'application/json; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', svg: 'image/svg+xml', webp: 'image/webp', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', pdf: 'application/pdf', woff2: 'font/woff2', woff: 'font/woff', ttf: 'font/ttf', otf: 'font/otf', txt: 'text/plain; charset=utf-8' };
const artVon = p => ART[(p.match(/\.([a-z0-9]+)(\?|$)/i) || [, ''])[1].toLowerCase()] || 'application/octet-stream';
/* unterbau-F92: HAUS_ORT nimmt den Speicher in einer Region von Cloudflare (locationHint); der alte ohne Region bleibt als Rückweg unberührt liegen.
   TIDE (13.12.2026): HAUS_ORT = "weur" (Westeuropa, nahe Hamburg). Erlaubt sind die Regionen von Cloudflare; ohne Angabe der Speicher ohne Region. */
const ORTE = ['wnam', 'enam', 'sam', 'weur', 'eeur', 'apac', 'oc', 'afr', 'me'];
const hausAlt = env => env.HAUS.get(env.HAUS.idFromName('haus'));
const hausOrt = env => env.HAUS.get(env.HAUS.idFromName('haus-' + env.HAUS_ORT), { locationHint: env.HAUS_ORT });
const hausVon = env => ORTE.includes(env.HAUS_ORT) ? hausOrt(env) : hausAlt(env);
async function umzug(env) {
  if (!ORTE.includes(env.HAUS_ORT)) throw S.fehler(409, 'UMZUG · HAUS_ORT ist nicht gesetzt.', 'umzug');
  const von = hausAlt(env), nach = hausOrt(env), bericht = [];
  for (const [t, n] of await von.umzugTabellen()) {
    let ab = 0, kopiert = 0; const seite = t === 'teil' ? 6 : 400;
    for (;;) { const z = await von.umzugLesen(t, ab, seite); if (!z.length) break; kopiert += await nach.umzugSchreiben(t, z); ab = z[z.length - 1]._r; }
    bericht.push({ t, alt: n, kopiert });
  }
  return { bericht, neu: await nach.umzugTabellen() };
}

export default {
  async fetch(request, env, ctx) {
    const schreibt = request.method !== 'GET' && request.method !== 'HEAD';
    if (schreibt) LISTE = null;   // unterbau-F90
    try { const r = await weiche(request, env, ctx); if (schreibt) LISTE = null; return S.kopfzeilen(r); }
    catch (e) {
      if (e instanceof Response) return S.kopfzeilen(e);
      if (/Exceeded allowed volume of requests in Durable Objects free tier/.test(String(e && e.message))) {
        const tag = 86400;
        const warten = tag - Math.floor(Date.now() / 1000) % tag;
        return S.kopfzeilen(S.fehler(503, 'SPEICHER · Der Speicher des Hauses hat für heute sein Limit erreicht. Bitte versuchen Sie es nach 1 Uhr Hamburger Zeit wieder (im Sommer nach 2 Uhr).', 'speicher-tagesgrenze', {}, { 'Retry-After': String(warten) }));
      }
      console.error('FEHLER', request.method, request.url, e && e.stack || e);
      return S.kopfzeilen(S.fehler(500, 'SERVER · ' + String(e && e.message || e).slice(0, 200), 'unerwartet'));
    }
  }
};

async function grenze(H, request, klasse) {
  const z = await H.zaehle('g:' + klasse + ':' + S.absender(request), 60e3, S.GRENZEN[klasse]);
  if (!z.ok) throw S.fehler(429, 'GRENZE · Zu viele Anfragen. Bitte warten Sie eine Minute.', 'grenze', {}, { 'Retry-After': String(Math.ceil(z.rest / 1000)) });
}

async function weiche(request, env, ctx) {
  const url = new URL(request.url), m = request.method;
  const host = S.hostPruefen(request, env); if (host) return host;
  const w = S.wegPruefen(url); if (w.antwort) return w.antwort;
  const pfad = w.pfad;
  // Relative Skript-, Schrift- und Bildpfade gehen vom Werkzeugordner mit genau einem abschliessenden Schrägstrich aus.
  const werkzeugStart = (m === 'GET' || m === 'HEAD') && pfad.match(/^\/_werkzeuge\/([a-z-]+)\/*$/);
  if (werkzeugStart && Object.hasOwn(MODULE, werkzeugStart[1])) {
    const ordner = '/tide-werkbank/werkzeuge/_werkzeuge/' + werkzeugStart[1] + '/';
    if (url.pathname !== ordner) {
      url.pathname = ordner;
      return Response.redirect(url, 308);
    }
  }
  // maison-F20: Stand-Wege des Control panel in der Form des Mac-Servers (/_weiter/<werkzeug>/<weg>) gelten auch hier, als derselbe Weg ab der Wurzel
  const weiter = (m === 'GET' || m === 'HEAD') && pfad.match(/^\/_weiter\/[a-z-]{2,40}(\/.+)$/);
  if (weiter) return weiche(new Request(url.origin + weiter[1] + url.search, request), env, ctx);
  const herkunft = S.herkunftPruefen(request); if (herkunft) return herkunft;
  const H = hausVon(env);
  if (m === 'POST' && pfad === '/_unterbau/umzug') { if (!env.UMZUG || request.headers.get('X-Umzug') !== env.UMZUG) return S.fehler(403, 'Nein.', 'nein'); return S.json(await umzug(env)); }   // unterbau-F92

  // ---------------------------------------------------------------- öffentlich: Unterbau-Dateien, Anmeldung
  if (m === 'GET' && pfad === '/_unterbau/weg.js') return wegSkript(env, url);
  if (m === 'GET' && pfad === '/_unterbau/messung.js') {   // Zählskript der Website, darf im Browser einen Tag liegen bleiben
    const r = await env.ASSETS.fetch(new Request(url.origin + pfad));
    const h = new Headers(r.headers); h.set('Cache-Control', 'public, max-age=86400');
    return new Response(r.body, { status: r.status, headers: h });
  }
  if (m === 'GET' && (pfad === '/_unterbau/ts-sicher.js' || pfad === '/_unterbau/anmelden' || pfad === '/_unterbau/anmelden.html'))
    return env.ASSETS.fetch(new Request(url.origin + (pfad === '/_unterbau/anmelden' ? '/_unterbau/anmelden.html' : pfad)));
  // Nur am Mac (wrangler dev): Vergleichsseite und Belege der Prüfung
  if (m === 'GET' && env.QUELLE === 'proxy' && pfad.startsWith('/_unterbau/vergleich/'))
    return env.ASSETS.fetch(new Request(url.origin + (pfad.endsWith('/') ? pfad + 'index.html' : pfad)));
  if (pfad === '/_unterbau/api/anmelden' && m === 'POST') { await grenze(H, request, 'anmelden'); return anmelden(request, env, H); }
  if (pfad === '/_unterbau/api/einrichten' && m === 'POST') { await grenze(H, request, 'anmelden'); return einrichten(request, env, H); }   // nur am Mac (anmeldung.js)
  if (pfad === '/_unterbau/api/da' && m === 'GET') {
    const wer = await werIst(request, env, H);
    return S.json({ unterbau: true, haus: env.HAUS_KURZ, ziel: env.ZIEL || 'lokal', quelle: env.QUELLE || 'assets', angemeldet: !!wer });
  }

  // ---------------------------------------------------------------- öffentlich: Wege der Gäste
  if (m === 'POST' && /^\/(reception\/api\/formular|_werkzeuge\/reception\/api\/formular|api\/frage|api\/anfrage)$/.test(pfad)) {
    // Aus einer angemeldeten Werkzeug-Seite beantwortet weg.js «Try the chat» selbst; hier kommen die Gäste an.
    await grenze(H, request, 'gast');
    const tag = await H.zaehle('gast-tag', 24 * 3600e3, Number(env.GAESTE_JE_TAG || 200));
    if (!tag.ok) return S.fehler(422, 'LIMIT · Das Haus hat heute schon viele Fragen bekommen. Bitte versuchen Sie es morgen wieder.', 'limit');
    return formular(request, env, H);
  }
  if (m === 'POST' && pfad === '/tide-werkbank/werkzeuge/api/registre') {   // Zählung der Website (messung.js → zaehlung.js); über der Grenze still verworfen
    if (S.groessePruefen(request, S.GROESSE.zaehlen)) return new Response(null, { status: 204 });
    const z = await H.zaehle('g:zaehlen:' + S.absender(request), 60e3, S.GRENZEN.zaehlen);
    if (!z.ok) return new Response(null, { status: 204 });
    return besuchAnnehmen(request, H);
  }
  let fw;
  if (m === 'POST' && (fw = pfad.match(/^\/(?:_werkzeuge\/([a-z-]+)\/)?(?:(studio)\/)?api\/fehler$/))) { await grenze(H, request, 'fehler'); const wz = fw[1] || fw[2] || 'website'; return fehlerMeldung(request, H, MODULE[wz] || wz === 'studio' ? wz : 'website'); }   // gemeinsam-F42: nur bekannte Namen, keine neuen Listen

  // ---------------------------------------------------------------- öffentlich: Wege der Werkzeug-Module ohne Anmeldung (wege/LIES.md)
  const modul = zerlegen(pfad);
  // Nur Module mit einem Weg für Gäste, und nur für nicht Angemeldete (das angemeldete Team zählt nie unter der Grenze für Gäste)
  /* unterbau-F90: Seiten (GET ohne /tide-werkbank/werkzeuge/api/) starten auch, wenn der Speicher gerade nicht antwortet */
  const seiteOhneSpeicher = (m === 'GET' || m === 'HEAD') && !/\/api(\/|$)/.test(pfad);
  let gast = false;
  if (modul && OEFFENTLICH.includes(modul.werkzeug)) { try { gast = !(await angemeldet(request, H)); } catch (e) { if (!seiteOhneSpeicher) throw e; gast = false; } }
  if (gast) {
    await grenze(H, request, m === 'GET' || m === 'HEAD' ? 'lesen' : 'gast');
    const r = await MODULE[modul.werkzeug].oeffentlich(request, env, ctx, hilfeFuer(request, env, ctx, H, null, url, pfad, modul));
    if (r) return r;
  }

  // ---------------------------------------------------------------- öffentlich: die Website (lokal: veröffentlichte Dateien über der gebauten Website)
  if ((m === 'GET' || m === 'HEAD') && istWebsite(pfad)) return datei(request, env, H, url, pfad, false);

  // ---------------------------------------------------------------- ab hier nur angemeldet
  const wer = await werIst(request, env, H);
  if (!wer) return nichtAngemeldet(request, pfad);
  const istWeg = /\/api(\/|$)/.test(pfad) || pfad.startsWith('/_unterbau/');
  /* unterbau-F91: Lesen zählt die Grenze nebenher (kein Warten auf den Speicher bei jedem Abruf), Schreiben wartet wie bisher */
  if (istWeg && (m === 'GET' || m === 'HEAD')) ctx.waitUntil(grenze(H, request, 'lesen').catch(() => {}));
  else if (istWeg) await grenze(H, request, 'schreiben');

  if (pfad.startsWith('/_unterbau/api/')) return unterbau(request, env, ctx, H, wer, pfad.slice(15), url);
  if (modul && typeof MODULE[modul.werkzeug].weg === 'function') {   // Werkzeug-Module (wege/LIES.md); null = nicht zuständig, weiter wie bisher
    const r = await MODULE[modul.werkzeug].weg(request, env, ctx, hilfeFuer(request, env, ctx, H, wer, url, pfad, modul));
    if (r) return r;
  }
  // weg.js fragt zuerst hier (X-Weg-Modul: 1): kein Modul zuständig → zurück an die Regel im Browser
  if (modul && request.headers.get('X-Weg-Modul') === '1') return S.fehler(404, 'WEG · Für diesen Schritt gibt es kein Modul.', 'kein-modul', {}, { 'X-Unterbau-Modul': 'nein' });
  if (pfad === '/tide-werkbank/werkzeuge/api/registre' && m === 'GET') return besucher(request, H);
  const sp = pfad.match(/^\/api\/(stand|entwurf|grundstand|veroeffentlichen|verlauf|fassung|zurueckholen|protokoll)\/([a-z0-9][a-z0-9-]{0,40})\/([a-z0-9][a-z0-9-]{0,40})(?:\/([0-9a-f-]{1,40}))?$/);
  if (sp && sp[2] === (env.HAUS_KURZ || 'catgun')) {
    // Lesen, solange der Speicher für dieses Werkzeug noch nichts hat: der ausgelieferte Ausgangsstand (Aufnahme des Werkzeugs).
    // Nur für «stand»: Verlauf und Protokoll eines leeren Speichers sind leer (wie die Python-Server), statt 404 aus den Dateien (Haus-Bau 10.12.2026)
    if ((m === 'GET' || m === 'HEAD') && sp[1] === 'stand' && !(await H.speicherDa(sp[3]))) return datei(request, env, H, url, pfad, true);
    return speicherVorlage(request, H, wer, sp[1], sp[3], sp[4]);
  }

  if (m !== 'GET' && m !== 'HEAD') return S.fehler(501, 'WEG · Dieser Schritt läuft online noch nicht.', 'weg-unbekannt');
  return datei(request, env, H, url, pfad, true);
}

// ==================================================================== Hilfe für die Werkzeug-Module (wege/LIES.md)
/* Robert 10.12.2026: zum ersten Ansehen ohne Passwort (OHNE_ANMELDUNG = "1" in wrangler.toml); das Passwort richten wir später für das Haus ein.
   Der Weg für Gäste (oben) prüft weiter die echte Anmeldung, damit Anfragen von der Website als Gast ankommen. */
async function werIst(request, env, H) { return env.OHNE_ANMELDUNG === '1' ? (env.HAUS_WER || 'Team TIDE') : angemeldet(request, H); }

function hilfeFuer(request, env, ctx, H, wer, url, pfad, modul) {
  return {
    H, wer, pfad, url, werkzeug: modul.werkzeug, rest: modul.rest, haus: env.HAUS_KURZ || 'catgun', S,
    /* Website-Stand aus H.schreiben(...) bereitstellen (ZIEL lokal: nichts zu tun, pages: geänderte Dateien zu Pages) */
    veroeffentlichen: webstand => bereitstellen(env, H, webstand),
    /* Bisherige Antwort: gebaute Datei (Speicher, sonst Assets / lokaler Server); nur für GET/HEAD sinnvoll */
    datei: () => datei(request, env, H, url, pfad, true),
    istWebsite
  };
}

// ==================================================================== Dateien: veröffentlicht/abgelegt im Speicher, sonst die gebaute Datei
/* unterbau-F90: Liste der abgelegten Dateien je Worker-Instanz 15 s merken; nach jedem Schreiben in dieser Instanz neu holen */
let LISTE = null, LISTE_ZEIT = 0;
async function abgelegt(H) {
  if (!LISTE || Date.now() - LISTE_ZEIT > 15e3) { LISTE = await H.dateiListe(); LISTE_ZEIT = Date.now(); }
  return LISTE;
}
async function datei(request, env, H, url, pfad, werkzeug) {
  const kandidaten = pfad.endsWith('/') ? [pfad, pfad + 'index.html'] : [pfad];
  const suche = url.search;
  if ((env.ZIEL || 'lokal') === 'lokal' || werkzeug) {
    /* unterbau-F90: Ist der Speicher nicht erreichbar (z. B. Tageskontingent aufgebraucht), kommen die gebauten Dateien trotzdem: die Seite startet */
    let liste = null; try { liste = await abgelegt(H); } catch (e) { console.error('Dateiliste', e && e.message); liste = {}; }
    for (const p of suche ? [pfad + suche, ...kandidaten] : kandidaten) {
      if (!(p in liste)) continue;
      const kopf = await H.dateiKopf(p);
      if (!kopf || (!werkzeug && !kopf.website)) continue;
      if (request.headers.get('If-None-Match') === '"' + kopf.hash + '"') return new Response(null, { status: 304, headers: { ETag: '"' + kopf.hash + '"' } });
      const d = await H.datei(p);
      if (!d) continue;
      if (!werkzeug && zaehlerSeite(p)) return new Response(request.method === 'HEAD' ? null : zaehlerEinsetzen(new TextDecoder().decode(d.daten), (env.ZIEL || 'lokal') !== 'lokal'), { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
      const r = new Response(request.method === 'HEAD' ? null : d.daten, { headers: { 'Content-Type': d.art || artVon(p), 'ETag': '"' + d.hash + '"', 'Cache-Control': 'no-store', 'Content-Length': String(d.groesse) } });
      return werkzeug && /text\/html/.test(d.art || '') ? await einsetzen(r, env, url) : r;
    }
  }
  const q = await quelle(request, env, url, pfad);
  return werkzeug && /text\/html/.test(q.headers.get('Content-Type') || '') ? await einsetzen(q, env, url) : q;
}

/* Gebaute Dateien: online aus den Static Assets; lokal (QUELLE=proxy) die Website aus den Assets, die Werkzeuge von ihren Python-Servern (nur lesen) */
async function quelle(request, env, url, pfad) {
  const ausAssets = () => env.ASSETS.fetch(new Request(url.origin + url.pathname + url.search, { headers: { Accept: request.headers.get('Accept') || '*/*' } }));
  if ((env.QUELLE || 'assets') !== 'proxy') return ausAssets();
  const ports = Object.fromEntries(String(env.PORTS || '').split(',').map(s => s.split(':')).filter(x => x.length === 2));
  const werk = p => { const t = (p || '').match(/^\/_werkzeuge\/([a-z-]+)\//); return t && ports[t[1]] ? t[1] : null; };
  let ref = null; try { ref = new URL(request.headers.get('Referer') || '').pathname; } catch (e) {}
  const eigen = werk(pfad), vonSeite = werk(ref);
  const RESERVE = [[/^\/_werkzeuge\/_haus\//, 'maison'], [/^\/_werkzeuge\/fundus\//, 'markenbuch-editor'], [/^\/_werkzeuge\/api\//, 'sticker'], [/^\/(_werkzeuge|assets)\/oberflaeche\//, 'maison'], [/^\/api\/(x|stand|haus|verlauf|fassung|protokoll)\//, 'bureau'], [/^\/drucksachen\//, 'sticker'], [/^\/marke\//, 'livre']];
  const reihe = [];
  if (eigen) reihe.push(eigen, 'assets');   // Aufnahmen des Demo-Baus (z. B. reception/daten/wissen/stand.json) liegen in den Assets
  else {
    if (vonSeite) reihe.push(vonSeite);
    reihe.push('assets');
    for (const [re, wz] of RESERVE) if (re.test(pfad) && !reihe.includes(wz)) reihe.push(wz);
  }
  let letzte = null;
  for (const wo of reihe) {
    const r = wo === 'assets' ? await ausAssets() : await vonServer(request, url, ports[wo]);
    if (r.status !== 404) return r;
    letzte = r;
  }
  return letzte || S.fehler(404, 'WEG · Nicht gefunden.', 'nicht-gefunden');
}
async function vonServer(request, url, port) {
  try {
    const r = await fetch(`http://127.0.0.1:${port}${url.pathname}${url.search}`, { redirect: 'manual', headers: { Accept: request.headers.get('Accept') || '*/*' } });
    const h = new Headers(r.headers);
    const loc = h.get('Location'); if (loc) h.set('Location', loc.replace(/^https?:\/\/(127\.0\.0\.1|localhost):98\d\d/, '') || '/');
    h.delete('Content-Length'); h.delete('Content-Encoding'); h.set('Cache-Control', 'no-store');
    return new Response(r.body, { status: r.status, headers: h });
  } catch (e) {
    return S.fehler(404, 'WEG · Der lokale Werkzeug-Server auf Port ' + port + ' läuft nicht.', 'nicht-gefunden');
  }
}

/* In jede Werkzeug-Seite: ts-sicher.js und weg.js als erste Skripte, demo.js raus, Adressen der lokalen Ports auf diese Adresse */
const LOKAL = /^https?:\/\/(127\.0\.0\.1|localhost):98\d\d/;
/* gemeinsam-R2-N01: Nummer = Anfang der sha1 von oeffentlich/_unterbau/ts-sicher.js; werkzeuge/ts-sicher-pruefen.mjs hält Kopie und Nummer gleich (läuft in jedem Bau) */
const TS_SICHER_V = '2c4dd0b2';
/* Gemeinsame Schicht wie das TIDE-Tor (tor/tor.py einbauen, 14.12.2026): sprache.js (deutsche Wortliste) und wechsel.js direkt nach der
   Startsicherung der Seite, wechsel.css am Ende des Kopfs, je mit der Nummer aus der sha1 der Datei. Ohne das waren über den Worker
   Ihre Website, Karten & Preise, Anfragen-Postfach, Logo & Farben und Druck & Instagram englisch und ohne Werkzeugwechsel. */
const SCHICHT_V = {};
async function schichtV(env, url, name) {
  if (name in SCHICHT_V) return SCHICHT_V[name];
  try {
    const r = await env.ASSETS.fetch(new Request(url.origin + '/tide-werkbank/werkzeuge/_schicht/' + name));
    if (!r.ok) return null;
    const h = new Uint8Array(await crypto.subtle.digest('SHA-1', await r.arrayBuffer()));
    return (SCHICHT_V[name] = [...h].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 10));
  } catch (e) { return null; }
}
const SICHER_TAG = /(<script\b[^>]*\bsrc=["'][^"']*ts-sicher\.js(?:\?[^"']*)?["'][^>]*>\s*<\/script>)/i;
async function schichtEinbauen(t, env, url) {
  const skripte = [];
  for (const name of ['sprache.js', 'wechsel.js']) {
    if (new RegExp('<script\\b[^>]*\\bsrc=["\'][^"\']*/_schicht/' + name.replace('.', '\\.') + '(?=[?"\'])', 'i').test(t)) continue;
    const v = await schichtV(env, url, name);
    if (v) skripte.push(`<script src="/tide-werkbank/werkzeuge/_schicht/${name}?v=${v}"></script>`);
  }
  if (skripte.length) t = SICHER_TAG.test(t) ? t.replace(SICHER_TAG, m => m + skripte.join('')) : t.replace(/(<head\b[^>]*>)/i, m => m + skripte.join(''));
  if (!/<link\b[^>]*\bhref=["'][^"']*\/_schicht\/wechsel\.css(?=[?"'])/i.test(t)) {
    const v = await schichtV(env, url, 'wechsel.css');
    if (v) t = t.replace(/<\/head\s*>/i, m => `<link rel="stylesheet" href="/tide-werkbank/werkzeuge/_schicht/wechsel.css?v=${v}">` + m);
  }
  return t;
}
async function einsetzen(antwort, env, url) {
  const v = env.WEG_FASSUNG || '1';
  const skripte = `<script src="/_unterbau/ts-sicher.js?v=${TS_SICHER_V}"></script><script src="/_unterbau/weg.js?v=${v}"></script>`;
  const h = new Headers(antwort.headers); h.delete('Content-Length'); h.delete('ETag');
  const inhalt = antwort.body && antwort.status === 200 ? await schichtEinbauen(await antwort.text(), env, url) : antwort.body;
  const r = new Response(inhalt, { status: antwort.status, headers: h });
  return new HTMLRewriter()
    .on('script[src*="/tide-werkbank/werkzeuge/_haus/demo/demo.js"]', { element(e) { e.remove(); } })
    .on('head', { element(e) { e.prepend(skripte, { html: true }); } })
    .on('a[href], iframe[src], link[href], script[src], img[src], form[action], source[src]', {
      element(e) { for (const at of ['href', 'src', 'action']) { const x = e.getAttribute(at); if (x && LOKAL.test(x)) e.setAttribute(at, x.replace(LOKAL, '') || '/'); } }
    })
    .transform(r);
}

async function wegSkript(env, url) {
  const r = await env.ASSETS.fetch(new Request(url.origin + '/_unterbau/weg.js'));
  if (!r.ok) return r;
  const wert = { module: AKTIV, haus: env.HAUS_KURZ || 'catgun', kurz: env.HAUS_KURZ || 'catgun', name: env.HAUS_NAME || '', sprache: env.HAUS_SPRACHE || 'en', zeitzone: env.ZEITZONE || 'Europe/Berlin', ansprechperson: env.HAUS_WER || '', ziel: env.ZIEL || 'lokal' };
  const text = 'window.HAUS_UNTERBAU=' + JSON.stringify(wert) + ';\n' + await r.text();
  return new Response(text, { headers: { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-store' } });
}

// ==================================================================== Wege des Unterbaus
async function unterbau(request, env, ctx, H, wer, was, url) {
  const m = request.method;
  if (was === 'zustand' && m === 'GET') return S.json(await H.zustand());
  if (was === 'abmelden' && m === 'POST') return abmelden(request, H);
  if (was === 'passwort' && m === 'POST') { await grenze(H, request, 'anmelden'); return passwortAendern(request, env, H, wer); }
  if (was === 'gesund' && m === 'GET') return S.json({ ok: true, speicher: await H.gesund(), ziel: env.ZIEL || 'lokal', quelle: env.QUELLE || 'assets', besucher: 'eigene Zählung' });
  if (was === 'schreiben' && m === 'POST') return schreiben(request, env, ctx, H, wer);
  if (was === 'verlauf' && m === 'GET') return S.json({ liste: await H.verlauf(url.searchParams.get('name') || '', Math.min(200, Number(url.searchParams.get('n') || 50))) });
  if (was === 'verlauf/zurueckholen' && m === 'POST') {
    const d = await S.jsonLesen(request);
    const a = await H.verlaufZurueck(Number(d.nr), wer);
    if (!a.ok) return S.fehler(404, a.fehler, a.stichwort);
    if (a.webstand) ctx.waitUntil(bereitstellen(env, H, a.webstand).catch(e => console.error(e)));
    return S.json(a);
  }
  if (was === 'website/staende' && m === 'GET') return S.json({ ziel: env.ZIEL || 'lokal', liste: await H.webstaende(Math.min(200, Number(url.searchParams.get('n') || 50))) });
  if (was === 'website/zurueckholen' && m === 'POST') {
    const d = await S.jsonLesen(request);
    const a = await H.webZurueck(Number(d.nr), wer);
    if (!a.ok) return S.fehler(a.stichwort === 'unbekannt' ? 404 : 409, a.fehler, a.stichwort);
    await bereitstellen(env, H, a.webstand);
    return S.json(a);
  }
  return S.fehler(404, 'WEG · Unbekannte Anfrage.', 'weg-unbekannt');
}

const NAME = /^[a-z0-9-]+:[^\u0000-\u001f]{1,300}$/;
async function schreiben(request, env, ctx, H, wer) {
  if (!/multipart\/form-data/i.test(request.headers.get('Content-Type') || '')) return S.fehler(415, 'ART · Erwartet wird multipart/form-data.', 'art');
  const zuGross = S.groessePruefen(request, S.GROESSE.schreiben); if (zuGross) return zuGross;
  let form;
  try { form = await request.formData(); } catch (e) { return S.fehler(400, 'EINGABE · Die Anfrage lässt sich nicht lesen.', 'anfrage-unlesbar'); }
  let plan;
  try { plan = JSON.parse(form.get('plan')); } catch (e) { return S.fehler(400, 'EINGABE · Der Plan ist kein lesbares JSON.', 'anfrage-unlesbar'); }
  if (!plan || typeof plan !== 'object') return S.fehler(400, 'EINGABE · Der Plan fehlt.', 'anfrage-unlesbar');
  const eintraege = [], dateien = [], weg = [], roh = [];
  for (const e of plan.eintraege || []) {
    if (!NAME.test(e.name || '')) return S.fehler(422, 'NAME · Dieser Name ist nicht erlaubt: ' + String(e.name).slice(0, 80), 'name');
    eintraege.push({ name: e.name, wert: e.wert === null || e.wert === undefined ? null : JSON.stringify(e.wert), erwartet: Number.isInteger(e.erwartet) ? e.erwartet : null });
  }
  const pfadOk = p => typeof p === 'string' && p.startsWith('/') && p.length <= 300 && !/[\u0000-\u001f\\]/.test(p) && !p.includes('//') && !p.split(/[/?]/).some(t => t === '..' || t === '.')
    && (ENDUNGEN.test(p.split('?')[0]) || p.includes('?') || p === '/' || p.endsWith('/'));
  for (const d of plan.dateien || []) {
    if (!pfadOk(d.pfad)) return S.fehler(422, 'WEG · Dieser Dateipfad ist nicht erlaubt: ' + String(d.pfad).slice(0, 80), 'weg');
    const teil = form.get(d.teil);
    if (!teil || typeof teil === 'string') return S.fehler(400, 'EINGABE · In der Anfrage fehlt eine Datei.', 'anfrage-unvollstaendig');
    if (teil.size > S.GROESSE.datei) return S.fehler(413, 'GROESSE · Eine Datei darf höchstens 25 MB haben.', 'zu-gross');
    const buf = await teil.arrayBuffer();
    if (BILD.test(d.pfad.split('?')[0]) && !S.bildArt(new Uint8Array(buf, 0, Math.min(16, buf.byteLength)))) return S.fehler(415, 'ART · Diese Datei ist kein Foto (JPG, PNG, WebP).', 'bild-art');
    roh.push(buf);
    dateien.push({ pfad: d.pfad, art: String(d.art || artVon(d.pfad)).slice(0, 100), teil: roh.length - 1, erwartet: Number.isInteger(d.erwartet) ? d.erwartet : null, website: istWebsite(d.pfad) });
  }
  for (const d of plan.weg_dateien || []) {
    if (!pfadOk(d.pfad)) return S.fehler(422, 'WEG · Dieser Dateipfad ist nicht erlaubt.', 'weg');
    weg.push({ pfad: d.pfad, erwartet: Number.isInteger(d.erwartet) ? d.erwartet : null });
  }
  const a = await H.schreiben({ wer, werkzeug: String(plan.werkzeug || '').slice(0, 40), weg: String(plan.weg || '').slice(0, 200), notiz: String(plan.notiz || '').slice(0, 300), eintraege, dateien, weg_dateien: weg }, roh);
  if (!a.ok && a.voll) return S.fehler(507, 'SPEICHER · Der Speicher des Hauses ist voll. Löschen Sie alte Fotos oder Entwürfe und speichern Sie dann noch einmal. Es wurde nichts überschrieben.', 'speicher-voll');
  if (!a.ok) return S.fehler(409, 'KONFLIKT · In einem anderen Fenster wurde inzwischen gespeichert. Es wurde nichts überschrieben.', 'konflikt', { konflikt: a.konflikt });
  if (a.webstand) {
    try { const id = await bereitstellen(env, H, a.webstand); if (id) a.ziel = id; }
    catch (e) { a.ziel_fehler = String(e.message || e).slice(0, 200); }
  }
  return S.json(a);
}

// ==================================================================== Speicher-Wege der Vorlage (Culinarium serve.py)
async function speicherVorlage(request, H, wer, was, werkzeug, fassung) {
  const m = request.method;
  const antwortVon = async f => {
    try { return S.json(await f()); }
    catch (e) {
      if (e instanceof Response) throw e;
      if (istKonflikt(e)) return S.json({ fehler: konfliktText(e), stichwort: 'konflikt', art: 'konflikt' }, 409);
      throw e;
    }
  };
  if (was === 'stand' && m === 'GET') return antwortVon(() => H.speicherLesen(werkzeug));
  if (was === 'verlauf' && m === 'GET') return antwortVon(() => H.speicherVerlauf(werkzeug));
  if (was === 'protokoll' && m === 'GET') return antwortVon(() => H.speicherProtokoll(werkzeug));
  if (was === 'fassung' && m === 'GET') {
    const f = await H.speicherFassung(werkzeug, fassung);
    return f ? S.json(f) : S.json({ fehler: 'This version does not exist.', stichwort: 'unbekannt' }, 404);
  }
  if (was === 'entwurf' && m === 'PUT') {
    const d = await S.jsonLesen(request);
    if (!('daten' in d)) return S.json({ fehler: 'Missing «daten».', stichwort: 'anfrage-unvollstaendig' }, 400);
    const erwartet = d.erwartet ?? ((request.headers.get('If-Match') || '').replace(/"/g, '') || null);
    return antwortVon(() => H.speicherEntwurf(werkzeug, d.daten, erwartet, d.wer || wer));
  }
  if (was === 'entwurf' && m === 'DELETE') { const d = await S.jsonLesen(request); return antwortVon(() => H.speicherVerwerfen(werkzeug, d.wer || wer)); }
  if (was === 'grundstand' && m === 'POST') { const d = await S.jsonLesen(request); return antwortVon(() => H.speicherGrundstand(werkzeug, d.daten, d.wer || wer)); }
  if (was === 'veroeffentlichen' && m === 'POST') {
    if (werkzeug === 'website') return S.fehler(501, 'WEG · «Ihre Website» veröffentlicht über einen eigenen Schritt (x/website/veroeffentlichen).', 'weg-unbekannt');
    const d = await S.jsonLesen(request); return antwortVon(() => H.speicherVeroeffentlichen(werkzeug, d.wer || wer, d.notiz || ''));
  }
  if (was === 'zurueckholen' && m === 'POST') {
    const d = await S.jsonLesen(request);
    const s = await H.speicherZurueckholen(werkzeug, d.fassung, d.wer || wer);
    return s ? S.json(s) : S.json({ fehler: 'This version does not exist.', stichwort: 'unbekannt' }, 404);
  }
  return S.json({ fehler: 'Unknown request.', stichwort: 'weg-unbekannt' }, 404);
}
