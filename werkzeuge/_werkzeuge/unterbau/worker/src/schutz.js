/* Unterbau · Schutz vor jedem Weg (Werkzeug-Master 5.2/5.3, Muster: Carlton-Carte serve.py; hier einmal für alle Werkzeuge).
   421 fremder Host · 403 fremde Herkunft · 429 Grenze je Absender · 413 zu gross · 415 falsche Art · 400 unsauberer Weg */

export function fehler(status, text, stichwort, mehr = {}, kopf = {}) {
  return new Response(JSON.stringify({ ok: false, fehler: text, stichwort, ...mehr }), {
    status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...kopf }
  });
}
export function json(daten, status = 200, kopf = {}) {
  return new Response(typeof daten === 'string' ? daten : JSON.stringify(daten), {
    status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...kopf }
  });
}

export const GRENZEN = {   // je Absender und Minute
  lesen: 900, schreiben: 60, gast: 6, fehler: 20, anmelden: 10, zaehlen: 120
};
export const GROESSE = {   // Bytes
  json: 3 * 1024 * 1024, schreiben: 26 * 1024 * 1024, datei: 25 * 1024 * 1024, gast: 12000, anmelden: 2048, fehler: 8192, zaehlen: 300
};

export function hosts(env) {
  return String(env.HOSTS || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
}
/* 421: nur die eingetragenen Adressen (Domain des Hauses, workers.dev, lokal 127.0.0.1:9810) */
export function hostPruefen(request, env) {
  const host = (new URL(request.url).host || '').toLowerCase();
  const liste = hosts(env);
  if (liste.length && !liste.includes(host)) return fehler(421, 'HOST · Unbekannte Adresse.', 'host');
  return null;
}
/* 403: Schreibwege nur von der eigenen Adresse (Origin Pflicht, wie bureau/livre lokal) */
export function herkunftPruefen(request) {
  const m = request.method;
  if (m === 'GET' || m === 'HEAD' || m === 'OPTIONS') return null;
  const url = new URL(request.url), origin = request.headers.get('Origin');
  const site = request.headers.get('Sec-Fetch-Site');
  if (!origin || origin !== url.origin || site === 'cross-site') return fehler(403, 'HERKUNFT · Nur von dieser Website aus.', 'herkunft');
  return null;
}
/* 400: Weg sauber? (kein .., kein \, keine Steuerzeichen, nicht zu lang). Gibt den entschlüsselten Weg oder eine Fehlerantwort. */
export function wegPruefen(url) {
  let p = url.pathname;
  try { p = decodeURIComponent(p); } catch (e) { return { antwort: fehler(400, 'WEG · Diese Adresse lässt sich nicht lesen.', 'weg') }; }
  if (p.length > 300 || /[\u0000-\u001f\\]/.test(p) || p.split('/').some(t => t === '..' || t === '.')) return { antwort: fehler(400, 'WEG · Diese Adresse ist nicht erlaubt.', 'weg') };
  return { pfad: p };
}
/* 413 vorab (Content-Length); ohne Länge wird beim Lesen gezählt (rumpfLesen) */
export function groessePruefen(request, grenze) {
  const n = Number(request.headers.get('Content-Length') || 0);
  if (n > grenze) return fehler(413, 'GROESSE · Das ist zu gross (höchstens ' + (grenze >= 1048576 ? Math.round(grenze / 1048576 * 10) / 10 + ' MB' : Math.round(grenze / 1024) + ' KB') + ').', 'zu-gross');
  return null;
}
export async function rumpfLesen(request, grenze) {
  if (!request.body) return new Uint8Array(0);
  const leser = request.body.getReader(), teile = []; let n = 0;
  for (;;) {
    const { done, value } = await leser.read();
    if (done) break;
    n += value.byteLength;
    if (n > grenze) { try { await leser.cancel(); } catch (e) {} throw fehler(413, 'GROESSE · Das ist zu gross.', 'zu-gross'); }
    teile.push(value);
  }
  const aus = new Uint8Array(n); let o = 0;
  for (const t of teile) { aus.set(t, o); o += t.byteLength; }
  return aus;
}
/* JSON-Rumpf: 415 ohne JSON-Art, 413 zu gross, 400 unlesbar / kein Objekt, Tiefe ≤ 40 */
export async function jsonLesen(request, grenze = GROESSE.json) {
  const art = request.headers.get('Content-Type') || '';
  if (art && !/json/i.test(art)) throw fehler(415, 'ART · Erwartet wird JSON.', 'art');
  const zuGross = groessePruefen(request, grenze); if (zuGross) throw zuGross;
  const roh = await rumpfLesen(request, grenze);
  if (!roh.byteLength) return {};
  let d;
  try { d = JSON.parse(new TextDecoder().decode(roh)); } catch (e) { throw fehler(400, 'EINGABE · Die Anfrage ist kein lesbares JSON.', 'anfrage-unlesbar'); }
  if (!d || typeof d !== 'object' || Array.isArray(d)) throw fehler(400, 'EINGABE · Erwartet wird ein Objekt.', 'anfrage-unlesbar');
  if (tiefe(d) > 40) throw fehler(400, 'EINGABE · Zu tief verschachtelt.', 'anfrage-unlesbar');
  return d;
}
function tiefe(x, n = 0) {
  if (n > 41) return n;
  if (x && typeof x === 'object') { let m = n; for (const v of Object.values(x)) { m = Math.max(m, tiefe(v, n + 1)); if (m > 41) break; } return m; }
  return n;
}
/* Text von Gästen: NFC, ohne Steuerzeichen (ausser Zeilenwechsel), ohne Tags, gekürzt */
export function sauber(t, laenge) {
  return String(t == null ? '' : t).normalize('NFC').replace(/<[^>]*>/g, '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim().slice(0, laenge);
}
/* Bild? (an den ersten Bytes, nicht am Namen) */
export function bildArt(b) {
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b.length >= 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'image/png';
  if (b.length >= 12 && b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return 'image/webp';
  if (b.length >= 6 && b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46) return 'image/gif';
  return null;
}
export function absender(request) {
  return request.headers.get('CF-Connecting-IP') || request.headers.get('X-Real-IP') || '127.0.0.1';
}
/* Sicherheitskopfzeilen für jede Antwort */
export function kopfzeilen(antwort, mehr = {}) {
  const h = new Headers(antwort.headers);
  h.set('X-Content-Type-Options', 'nosniff');
  h.set('Referrer-Policy', 'same-origin');
  if (!h.has('X-Frame-Options')) h.set('X-Frame-Options', 'SAMEORIGIN');
  h.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  for (const [k, v] of Object.entries(mehr)) h.set(k, v);
  return new Response(antwort.body, { status: antwort.status, statusText: antwort.statusText, headers: h });
}
