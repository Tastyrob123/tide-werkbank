/* Unterbau · Anmeldung nur für das Haus.
   Passwort nur als Hash («pbkdf2-sha256$<runden>$<salz b64>$<hash b64>»), nie das Passwort selbst, nie im Repo:
     1. im Speicher des Hauses (Einstellung «passwort-hash»), gesetzt über «Change password» (POST /_unterbau/api/passwort, angemeldet)
        oder am Mac über den Einrichtungsweg (POST /_unterbau/api/einrichten, nur bei wrangler dev: QUELLE=proxy, Adresse 127.0.0.1/localhost);
     2. sonst im Worker-Secret PASSWORT_HASH (erzeugt mit werkzeuge/passwort.mjs, beim Haus: wrangler secret put PASSWORT_HASH).
   Sitzung: Zufallswert im Cookie «haus_sitzung» (HttpOnly, SameSite=Strict, Secure über https), im Speicher nur seine Prüfsumme, 30 Tage gleitend.
   Sperre: 5 Fehlversuche je Absender in 15 Minuten, 30 Fehlversuche im ganzen je Stunde → 429 mit Wartezeit.
   Runden: 10 000 (der kostenlose Plan gibt einem Aufruf 10 ms Rechenzeit; das erzeugte Passwort hat 16 Zeichen aus 32, rund 80 Bit,
   damit hält es auch ohne viele Runden). */
import { fehler, json, jsonLesen, GROESSE, absender } from './schutz.js';

const COOKIE = 'haus_sitzung';
const DAUER = 30 * 24 * 3600 * 1000;
const enc = new TextEncoder();

const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
async function sha256(t) { return hex(await crypto.subtle.digest('SHA-256', enc.encode(t))); }

export async function passwortPruefen(passwort, gespeichert) {
  const teile = String(gespeichert || '').split('$');
  if (teile.length !== 4 || teile[0] !== 'pbkdf2-sha256') return false;
  const runden = Number(teile[1]), salz = b64(teile[2]), soll = b64(teile[3]);
  if (!(runden >= 1000 && runden <= 100000)) return false;
  const schluessel = await crypto.subtle.importKey('raw', enc.encode(String(passwort).normalize('NFC')), 'PBKDF2', false, ['deriveBits']);
  const ist = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: salz, iterations: runden }, schluessel, soll.length * 8));
  if (ist.length !== soll.length) return false;
  let d = 0; for (let i = 0; i < ist.length; i++) d |= ist[i] ^ soll[i];   // gleich lange Zeit, egal wo es abweicht
  return d === 0;
}

function cookieLesen(request) {
  const c = request.headers.get('Cookie') || '';
  const m = c.match(new RegExp('(?:^|;\\s*)' + COOKIE + '=([a-f0-9]{64})'));
  return m ? m[1] : null;
}
function cookieSetzen(request, wert, maxAgeS) {
  const sicher = new URL(request.url).protocol === 'https:';
  return `${COOKIE}=${wert}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAgeS}${sicher ? '; Secure' : ''}`;
}

/* Wer ist angemeldet? null, wenn niemand */
export async function angemeldet(request, haus) {
  const t = cookieLesen(request);
  if (!t) return null;
  return haus.sitzung(await sha256(t), DAUER);
}

export async function anmelden(request, env, haus) {
  const ip = absender(request);
  // Sperre vor dem Prüfen (nur lesen)
  const je = await haus.zaehle('anmelden-fehl:' + ip, 15 * 60e3, 5, true);
  const alle = await haus.zaehle('anmelden-fehl:alle', 60 * 60e3, 30, true);
  if (je.anzahl >= 5 || alle.anzahl >= 30) {
    const min = Math.max(1, Math.ceil((je.anzahl >= 5 ? je.rest : alle.rest) / 60e3));
    return fehler(429, `GESPERRT · Zu viele falsche Versuche. Bitte versuchen Sie es in ${min} Minute${min === 1 ? '' : 'n'} wieder.`, 'gesperrt', {}, { 'Retry-After': String(min * 60) });
  }
  const d = await jsonLesen(request, GROESSE.anmelden);
  const gespeichert = await hashVon(env, haus);
  if (!gespeichert) return fehler(503, 'EINRICHTUNG · Für dieses Haus ist noch kein Passwort gesetzt.', 'einrichtung');
  const ok = typeof d.passwort === 'string' && d.passwort.length <= 200 && await passwortPruefen(d.passwort, gespeichert);
  if (!ok) {
    await haus.zaehle('anmelden-fehl:' + ip, 15 * 60e3, 5);
    await haus.zaehle('anmelden-fehl:alle', 60 * 60e3, 30);
    return fehler(401, 'ANMELDUNG · Das Passwort stimmt nicht.', 'anmeldung');
  }
  await haus.zaehlerWeg('anmelden-fehl:' + ip);
  const roh = new Uint8Array(32); crypto.getRandomValues(roh);
  const token = hex(roh);
  await haus.sitzungNeu(await sha256(token), env.HAUS_WER || 'Team', DAUER);
  return json({ ok: true }, 200, { 'Set-Cookie': cookieSetzen(request, token, DAUER / 1000) });
}

async function hashVon(env, haus) { return (await haus.einstellung('passwort-hash')) || env.PASSWORT_HASH || ''; }

const RUNDEN = 10000;
async function hashBilden(passwort) {
  const salz = new Uint8Array(16); crypto.getRandomValues(salz);
  const k = await crypto.subtle.importKey('raw', enc.encode(String(passwort).normalize('NFC')), 'PBKDF2', false, ['deriveBits']);
  const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: salz, iterations: RUNDEN }, k, 256));
  const b = u => btoa(String.fromCharCode(...u));
  return 'pbkdf2-sha256$' + RUNDEN + '$' + b(salz) + '$' + b(bits);
}
const neuOk = p => typeof p === 'string' && p.length >= 12 && p.length <= 200;
async function neueSitzung(request, env, haus, wer) {
  const roh = new Uint8Array(32); crypto.getRandomValues(roh);
  const token = hex(roh);
  await haus.sitzungNeu(await sha256(token), wer || env.HAUS_WER || 'Team', DAUER);
  return cookieSetzen(request, token, DAUER / 1000);
}

/* Passwort ändern (angemeldet): altes Passwort nennen, neues mit mindestens 12 Zeichen. Alle anderen Sitzungen enden, diese bleibt. */
export async function passwortAendern(request, env, haus, wer) {
  const d = await jsonLesen(request, GROESSE.anmelden);
  if (!neuOk(d.neu)) return fehler(422, 'PASSWORT · Das neue Passwort braucht mindestens 12 Zeichen.', 'passwort-kurz');
  const gespeichert = await hashVon(env, haus);
  if (gespeichert && !(typeof d.alt === 'string' && d.alt.length <= 200 && await passwortPruefen(d.alt, gespeichert))) {
    await haus.zaehle('anmelden-fehl:' + absender(request), 15 * 60e3, 5);
    return fehler(401, 'ANMELDUNG · Das aktuelle Passwort stimmt nicht.', 'anmeldung');
  }
  await haus.einstellungSetzen('passwort-hash', await hashBilden(d.neu));
  await haus.alleSitzungenWeg();
  return json({ ok: true }, 200, { 'Set-Cookie': await neueSitzung(request, env, haus, wer) });
}

/* Platzhalter-Weg zum Setzen am Mac (nur wrangler dev): POST /_unterbau/api/einrichten {passwort}. Online (QUELLE=assets) antwortet er 404. */
export function einrichtenErlaubt(request, env) {
  const host = new URL(request.url).hostname;
  return env.QUELLE === 'proxy' && (host === '127.0.0.1' || host === 'localhost');
}
export async function einrichten(request, env, haus) {
  if (!einrichtenErlaubt(request, env)) return fehler(404, 'WEG · Unbekannte Anfrage.', 'weg-unbekannt');
  const d = await jsonLesen(request, GROESSE.anmelden);
  if (!neuOk(d.passwort)) return fehler(422, 'PASSWORT · Das Passwort braucht mindestens 12 Zeichen.', 'passwort-kurz');
  await haus.einstellungSetzen('passwort-hash', await hashBilden(d.passwort));
  await haus.alleSitzungenWeg();
  return json({ ok: true });
}

export async function abmelden(request, haus) {
  const t = cookieLesen(request);
  if (t) await haus.sitzungWeg(await sha256(t));
  return json({ ok: true }, 200, { 'Set-Cookie': cookieSetzen(request, '', 0) });
}

export function nichtAngemeldet(request, pfad) {
  const navigiert = request.method === 'GET' && (request.headers.get('Sec-Fetch-Mode') === 'navigate' || /text\/html/.test(request.headers.get('Accept') || ''));
  if (navigiert) {
    const url = new URL(request.url);
    return new Response(null, { status: 302, headers: { Location: '/_unterbau/anmelden?weiter=' + encodeURIComponent(pfad + url.search), 'Cache-Control': 'no-store' } });
  }
  return fehler(401, 'ANMELDUNG · Bitte melden Sie sich neu an. Ihre Eingaben stehen noch da.', 'anmeldung');
}
