/* Unterbau · Grundkarte für Cloudflare Pages: alle Dateien der gebauten Website mit ihrer Pages-Prüfsumme (wie wrangler pages deploy).
   Der Worker braucht sie, damit eine Veröffentlichung nur die geänderten Dateien hochlädt und der Rest der Website bleibt (website.js).
   node werkzeuge/grundstand.mjs <websiteordner>                                   → zeigt Zahl der Dateien, schreibt grundkarte.json daneben
   node werkzeuge/grundstand.mjs <websiteordner> --an https://<adresse> --sitzung <cookie haus_sitzung>
                                                                                   → legt sie im Speicher des Hauses ab (Eintrag unterbau:pages-grundkarte)
   Einmal nach der ersten Bereitstellung der Website bei Pages (ANLEITUNG.md, Schritt 6). */
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { pagesHash } from '../src/website.js';

const ORDNER = process.argv[2];
if (!ORDNER) { console.error('Websiteordner angeben.'); process.exit(1); }
const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const karte = {};
(function geh(d) {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, e.name), r = '/' + relative(ORDNER, p).split(sep).join('/');
    if (/(^|\/)(_qa|_quelle|__pycache__|node_modules)(\/|$)|\.vor-|\.py$|\.DS_Store$|FERTIG\.txt$/.test(r)) continue;
    if (e.isDirectory()) geh(p);
    else if (statSync(p).size <= 25 * 1024 * 1024) karte[r] = pagesHash(new Uint8Array(readFileSync(p)), r);
  }
})(ORDNER);
console.log(Object.keys(karte).length, 'Dateien in der Grundkarte.');
const an = arg('--an'), sitzung = arg('--sitzung');
if (!an) { writeFileSync(join(ORDNER, '..', 'grundkarte.json'), JSON.stringify(karte, null, 1)); console.log('grundkarte.json geschrieben.'); process.exit(0); }
const form = new FormData();
form.append('plan', JSON.stringify({ werkzeug: 'unterbau', weg: 'grundstand', eintraege: [{ name: 'unterbau:pages-grundkarte', wert: karte, erwartet: null }] }));
const r = await fetch(an.replace(/\/$/, '') + '/_unterbau/api/schreiben', { method: 'POST', body: form, headers: { Origin: new URL(an).origin, Cookie: 'haus_sitzung=' + sitzung } });
console.log(r.status, await r.text());
