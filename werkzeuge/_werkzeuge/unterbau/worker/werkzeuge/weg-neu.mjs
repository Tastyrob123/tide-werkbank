/* Unterbau · vor jedem Start von wrangler (dev und deploy) über [build] in wrangler.toml, auch bei jeder Änderung in src/, ../weg/ und der Website:
   1. weg.js neu bauen, damit die ausgelieferte Fassung nie hinter weg/kern.js und weg/wege/*.js zurückliegt (09.12.2026: eine alte
      dev-assets/_unterbau/weg.js kannte den Vorrang der Module nicht). Ziele: oeffentlich/_unterbau, dev-assets/_unterbau, haus-assets/_unterbau.
   2. Die Aufnahme von Edit website (bureau-daten.json) in dev-assets und haus-assets neu aus der Website (10.12.2026: eine alte Aufnahme liess
      «Publish» die Seiten auf einen alten Stand zurücksetzen). In dev-assets dazu die Seiten (*.html) und Stylesheets/Skripte unter assets/
      der Website, damit die gebaute Seite und die Aufnahme denselben Stand haben (Fotos bringt dev-vorbereiten.mjs). */
import { writeFileSync, existsSync, mkdirSync, readdirSync, readFileSync, copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { wegJs } from '../../weg/bauen.mjs';
import { zaehlerEinsetzen } from '../src/website.js';
import { bureauAufnahme } from './bureau-aufnahme.mjs';

const WORKER = join(dirname(fileURLToPath(import.meta.url)), '..');
const WEB = process.env.WEBSITE_ORDNER || join(WORKER, '..', '..', '..', 'website');
const js = wegJs();
new Function(js);   // Syntax prüfen, sonst bricht der Start ab
const ziele = [join(WORKER, 'oeffentlich', '_unterbau')];
for (const a of ['dev-assets', 'haus-assets']) if (existsSync(join(WORKER, a))) ziele.push(join(WORKER, a, '_unterbau'));
for (const z of ziele) { mkdirSync(z, { recursive: true }); writeFileSync(join(z, 'weg.js'), js); }
console.log('weg.js neu gebaut (' + Math.round(js.length / 1024) + ' KB):', ziele.map(z => z.slice(WORKER.length + 1)).join(', '));

const DEV = join(WORKER, 'dev-assets');
if (existsSync(DEV) && existsSync(join(WEB, 'index.html'))) {
  // wie dev-vorbereiten.mjs: Zählskript in jede Seite an der Wurzel (ausser film.html)
  for (const e of readdirSync(WEB)) if (/^[a-z0-9-]{1,60}\.html$/.test(e)) {
    const h = readFileSync(join(WEB, e), 'utf8');
    writeFileSync(join(DEV, e), e === 'film.html' ? h : zaehlerEinsetzen(h, false));
  }
  if (existsSync(join(WEB, 'assets'))) { mkdirSync(join(DEV, 'assets'), { recursive: true }); for (const e of readdirSync(join(WEB, 'assets'))) if (/\.(css|js)$/.test(e)) copyFileSync(join(WEB, 'assets', e), join(DEV, 'assets', e)); }
}
for (const a of ['dev-assets', 'haus-assets']) {
  if (!existsSync(join(WORKER, a))) continue;
  try { console.log(a + ':', bureauAufnahme(join(WORKER, a))); }
  catch (e) { console.error('Aufnahme von Edit website ging nicht (' + a + '):', (e.stderr || e.message || '').toString().trim()); process.exit(1); }
}
