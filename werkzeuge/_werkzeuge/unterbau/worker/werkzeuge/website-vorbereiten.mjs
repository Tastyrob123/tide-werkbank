/* Unterbau · Website für Cloudflare Pages vorbereiten: legt worker/pages-website an (nicht im Git), eine Kopie der gebauten Website, in der
     · jede Seite an der Wurzel das Zählskript trägt (<script src="/_unterbau/messung.js" defer>, Zählung für Visitors, src/zaehlung.js),
     · der Besuchs-Melder der Entwürfe (assets/besuch.js) aus den Seiten und aus assets/ entfernt ist,
     · Bau-Skripte, Sicherungen, Prüfordner und Dateien über 25 MB fehlen (Grenze von Pages; der Film film.html bleibt draussen).
   Danach: wrangler pages deploy worker/pages-website (ANLEITUNG.md Schritt 3) und grundstand.mjs worker/pages-website (Schritt 6).
   node werkzeuge/website-vorbereiten.mjs [websiteordner] [hausordner-mit-schulung-und-drucksachen] */
import { cpSync, existsSync, rmSync, mkdirSync, statSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative, sep } from 'node:path';
import { zaehlerEinsetzen } from '../src/website.js';

const WORKER = join(dirname(fileURLToPath(import.meta.url)), '..');
/* reception-F65: Standard ist die Website aus diesem Zweig (TIDE/website); eine andere nur mit Angabe des Ordners */
const HIER_WEB = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..', 'website');
const QUELLE = process.argv[2] || HIER_WEB;
const MATERIAL = process.argv[3] || dirname(QUELLE);
/* TIDE (13.12.2026): neben der Website gibt es nur die Drucksachen (keine Schulung, keine Werkbank, keine nächsten Schritte) */
const BEILAGEN = ['drucksachen'];
const ZIEL = join(WORKER, 'pages-website');
const GRENZE = 25 * 1024 * 1024;
if (!existsSync(join(QUELLE, 'index.html'))) { console.error('Website nicht gefunden:', QUELLE); process.exit(1); }
for (const p of ['drucksachen/index.html']) {
  if (!existsSync(join(MATERIAL, p))) throw new Error('Unterlagen fehlen: ' + join(MATERIAL, p));
}
if (existsSync(ZIEL) && ZIEL.endsWith(sep + 'pages-website')) rmSync(ZIEL, { recursive: true, force: true });
mkdirSync(ZIEL, { recursive: true });
const weg = [];
cpSync(QUELLE, ZIEL, { recursive: true, filter: q => {
  const r = relative(QUELLE, q); if (!r) return true;
  const name = r.split(sep).pop();
  if (/^(_qa|_quelle|__pycache__|node_modules)$/.test(r.split(sep)[0])) return false;
  if (/\.vor-|\.py$|^FERTIG\.txt$|^\.DS_Store$|^film\.html$/.test(name) || r === join('assets', 'besuch.js') || r.startsWith(join('assets', 'film'))) { weg.push(r); return false; }
  const s = statSync(q); if (s.isFile() && s.size > GRENZE) { weg.push(r + ' (über 25 MB)'); return false; }
  return true;
} });
/* Die fertigen Guides und Drucksachen unter den öffentlichen Wegen des Hauses ablegen.
   Die Grundkarte muss von diesem Ausgabeordner stammen, damit Edit website die Unterlagen bei Publish mitnimmt. */
for (const p of BEILAGEN) {
  const von = join(MATERIAL, p), nach = join(ZIEL, p);
  if (!existsSync(von)) throw new Error('Unterlagen fehlen: ' + von);
  cpSync(von, nach, { recursive: true, filter: q => {
    const r = relative(von, q);
    if (r.split(sep).some(teil => /^[_.]|\.vor-|\.bak$/i.test(teil))) return false;
    const s = statSync(q);
    return s.isDirectory() || (s.size <= GRENZE && /\.(html|css|js|json|svg|webp|png|jpe?g|woff2?|ttf|otf|mp4|vtt|pdf)$/i.test(q));
  } });
}
function unterlagenWege(ordner) {
  for (const e of readdirSync(ordner, { withFileTypes: true })) {
    const p = join(ordner, e.name);
    if (e.isDirectory()) unterlagenWege(p);
    else if (/\.(html|css|js|json)$/i.test(e.name)) {
      const alt = readFileSync(p, 'utf8');
      const neu = alt
                .replace(/(?:\.\.\/)+haus\/_werkzeuge\//g, '/_werkzeuge/')
        .replace(/(?:\.\.\/)+website\//g, '/');
      if (neu !== alt) writeFileSync(p, neu);
    }
  }
}
for (const p of BEILAGEN) unterlagenWege(join(ZIEL, p));
let seiten = 0;
for (const e of readdirSync(ZIEL)) {
  if (!/^[a-z0-9-]{1,60}\.html$/.test(e)) continue;
  const p = join(ZIEL, e), alt = readFileSync(p, 'utf8'), neu = zaehlerEinsetzen(alt);
  if (/assets\/besuch\.js/.test(neu)) { console.error('Melder noch in', e); process.exit(1); }
  writeFileSync(p, neu); seiten++;
}
console.log('pages-website bereit:', ZIEL, '·', seiten, 'Seiten mit Zählung');
if (weg.length) console.log('Nicht übernommen:', weg.filter(x => !/\.DS_Store/.test(x)).join(', '));
