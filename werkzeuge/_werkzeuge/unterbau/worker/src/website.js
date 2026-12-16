/* Unterbau · Ziel der Website (umstellbar über ZIEL).
     lokal  Veröffentlichte Dateien liegen im Speicher des Hauses, der Worker liefert sie über der gebauten Website aus (Prüfung mit wrangler dev,
            Ersatz, falls das Haus keine Pages-Seite will).
     pages  Nach jedem Website-Stand lädt der Worker nur die geänderten Dateien zu Cloudflare Pages (Direct Upload, wie «wrangler pages deploy»):
            Prüfsummen fragen, nur fehlende hochladen, neue Bereitstellung mit der ganzen Karte. Die Website bleibt eine Sammlung fertiger Dateien,
            kein Programm bei einem Gästebesuch (Werkzeug-Master 2.0).
   Werte für pages (Secret / vars): CF_PAGES_TOKEN (Recht «Cloudflare Pages: Edit»), CF_ACCOUNT_ID, PAGES_PROJEKT.
   Grundkarte (alle Dateien der gebauten Website mit Pages-Prüfsumme) legt werkzeuge/grundstand.mjs einmal als Eintrag «unterbau:pages-grundkarte» an. */
import { blake3 } from './blake3.js';

const API = 'https://api.cloudflare.com/client/v4';

/* Ist ein Weg eine Datei der Website (öffentlich, wird veröffentlicht)? */
export function istWebsite(pfad) {
  if (pfad.startsWith('/tide-werkbank/werkzeuge/_werkzeuge/reception/chat/')) return true;   // liest der Chat der Website
  return !/^\/(_werkzeuge|_unterbau|api|studio|_haus|reception\/api)(\/|$)/.test(pfad) && !pfad.includes('?');
}

/* Zählung der Website (zaehlung.js): jede Seite an der Wurzel bekommt das Zählskript, der Besuchs-Melder der Entwürfe (assets/besuch.js) fällt weg.
   Läuft beim Vorbereiten für Pages (werkzeuge/website-vorbereiten.mjs), bei jeder Veröffentlichung aus Edit website und lokal beim Ausliefern.
   Am Mac (dev-vorbereiten.mjs, ZIEL lokal) bleibt der Melder drin: die Prüfkopie ist eine Seite für Robert, keine Seite beim Haus (Prüfpunkt 24). */
export const ZAEHLER = '<script src="/_unterbau/messung.js" defer></script>';
export function zaehlerEinsetzen(html, melderWeg = true) {
  let h = String(html);
  if (melderWeg) h = h.replace(/[ \t]*<script[^>]*\bsrc="[^"]*assets\/besuch\.js[^"]*"[^>]*><\/script>\s*\n?/g, '');
  if (h.includes('/_unterbau/messung.js')) return h;
  const i = h.lastIndexOf('</body>');
  return i < 0 ? h + ZAEHLER + '\n' : h.slice(0, i) + ZAEHLER + '\n' + h.slice(i);
}
export const zaehlerSeite = pfad => /^\/[a-z0-9-]{1,60}\.html$/.test(pfad) && !/^\/film\.html$/.test(pfad);
export function websiteBytes(pfad, daten) {
  if (!zaehlerSeite(pfad)) return daten;
  return new TextEncoder().encode(zaehlerEinsetzen(new TextDecoder().decode(daten)));
}

function base64(bytes) {
  let s = ''; const n = 0x8000;
  for (let i = 0; i < bytes.length; i += n) s += String.fromCharCode.apply(null, bytes.subarray(i, i + n));
  return btoa(s);
}
export function pagesHash(bytes, pfad) {
  const endung = (pfad.split('/').pop().match(/\.([^.]+)$/) || [, ''])[1];
  return blake3(base64(bytes) + endung).slice(0, 32);
}
function pagesWeg(pfad) { return pfad === '/' ? '/tide-werkbank/werkzeuge/index.html' : pfad; }

async function api(holen, weg, token, init = {}) {
  const r = await holen(weg.startsWith('http') ? weg : API + weg, { ...init, headers: { Authorization: 'Bearer ' + token, ...(init.headers || {}) } });
  let d = null; try { d = await r.json(); } catch (e) {}
  if (!r.ok || !d || d.success === false) throw new Error('PAGES · ' + r.status + ' ' + JSON.stringify((d && d.errors) || '').slice(0, 200));
  return d.result;
}

/* Nach einem Website-Stand: bei pages die geänderten Dateien hochladen und neu bereitstellen. Antwort: Kennung der Bereitstellung oder ''. */
export async function bereitstellen(env, haus, webstandNr, holen = fetch) {
  if ((env.ZIEL || 'lokal') !== 'pages') return '';
  if (!env.CF_PAGES_TOKEN || !env.CF_ACCOUNT_ID || !env.PAGES_PROJEKT) throw new Error('EINRICHTUNG · Cloudflare Pages ist noch nicht verbunden.');
  const grund = JSON.parse((await haus.eintrag('unterbau:pages-grundkarte') || { wert: '{}' }).wert);
  const stand = await haus.webstand(webstandNr);
  const cache = JSON.parse((await haus.eintrag('unterbau:pages-hash') || { wert: '{}' }).wert);   // unsere Prüfsumme → Pages-Prüfsumme
  const karte = { ...grund }, neu = {};
  for (const [pfad, v] of Object.entries(stand.karte)) {
    const schluessel = v.hash + pfad.slice(pfad.lastIndexOf('.')) + (zaehlerSeite(pfad) ? ':z1' : '');
    let h = cache[schluessel];
    if (!h) {
      const d = await haus.datei(pfad);
      if (!d) continue;
      h = pagesHash(websiteBytes(pfad, d.daten), pfad); cache[schluessel] = h;
      neu[h] = { pfad, art: v.art };
    }
    karte[pagesWeg(pfad)] = h;
    if (!neu[h]) neu[h] = { pfad, art: v.art, bekannt: true };
  }
  const jwt = (await api(holen, `/accounts/${env.CF_ACCOUNT_ID}/pages/projects/${env.PAGES_PROJEKT}/upload-token`, env.CF_PAGES_TOKEN)).jwt;
  const fehlen = await api(holen, '/pages/assets/check-missing', jwt, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ hashes: Object.keys(neu) }) });
  // nur, was Pages noch nicht hat (geänderte Dateien), in Paketen bis 40 MB
  let paket = [], groesse = 0;
  const senden = async () => { if (paket.length) await api(holen, '/pages/assets/upload', jwt, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(paket) }); paket = []; groesse = 0; };
  for (const h of fehlen || []) {
    const d = await haus.datei(neu[h].pfad);
    if (!d) continue;
    const v = base64(websiteBytes(neu[h].pfad, d.daten));
    if (groesse + v.length > 40e6) await senden();
    paket.push({ key: h, value: v, metadata: { contentType: d.art || 'application/octet-stream' }, base64: true }); groesse += v.length;
  }
  await senden();
  await api(holen, '/pages/assets/upsert-hashes', jwt, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ hashes: Object.values(karte) }) });
  const form = new FormData();
  form.set('manifest', JSON.stringify(karte));
  form.set('branch', env.PAGES_ZWEIG || 'main');
  const b = await api(holen, `/accounts/${env.CF_ACCOUNT_ID}/pages/projects/${env.PAGES_PROJEKT}/deployments`, env.CF_PAGES_TOKEN, { method: 'POST', body: form });
  await haus.eintragSetzen('unterbau:pages-hash', JSON.stringify(cache));
  await haus.webstandZiel(webstandNr, 'pages:' + b.id);
  return b.id;
}
