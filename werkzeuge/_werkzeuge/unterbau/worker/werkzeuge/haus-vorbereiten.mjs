/* Unterbau · Dateien für den Worker beim Haus (QUELLE=assets, ZIEL=pages): legt worker/haus-assets an (nicht im Git).
   Quelle ist ein statischer Bau der Werkzeuge an der Wurzel der Adresse (Demo-Bau _haus/demo/bauen.py mit Wurzel «/»), damit Wege wie
   /_werkzeuge/maison/ und /_haus/demo/bureau-daten.json stimmen. Die Website selbst geht zu Cloudflare Pages, nicht hierher.
     haus-assets/_werkzeuge, _haus/demo (ohne demo.js), api, stamm, werkzeuge   aus dem Bau
     haus-assets/_unterbau                                                       ts-sicher.js, anmelden.html, weg.js
     haus-assets/_schicht                                                        gemeinsame Schicht der Werkzeuge (wechsel, ts-sicher, besuch, goldtropfen)
   node werkzeuge/haus-vorbereiten.mjs <bau-ordner> */
import { cpSync, mkdirSync, existsSync, rmSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, sep } from 'node:path';
import { wegJs } from '../../weg/bauen.mjs';
import { tsSicherPruefen } from './ts-sicher-pruefen.mjs';
import { originaleVorbereiten } from './originale-vorbereiten.mjs';
import { bureauAufnahme } from './bureau-aufnahme.mjs';

const WORKER = join(dirname(fileURLToPath(import.meta.url)), '..');
const BAU = process.argv[2];
if (!BAU || !existsSync(join(BAU, '_werkzeuge'))) { console.error('Bau-Ordner mit _werkzeuge/ angeben.'); process.exit(1); }
const probe = readFileSync(join(BAU, '_werkzeuge', 'maison', 'index.html'), 'utf8');
const vorsilbe = (probe.match(/src="([^"]*)\/_haus\/demo\/demo\.js/) || [, ''])[1];
if (vorsilbe) { console.error('Der Bau liegt unter der Vorsilbe «' + vorsilbe + '». Für das Haus braucht es einen Bau an der Wurzel (bauen.py mit Wurzel «/»).'); process.exit(1); }
const ZIEL = join(WORKER, 'haus-assets');
if (existsSync(ZIEL) && ZIEL.endsWith(sep + 'haus-assets')) rmSync(ZIEL, { recursive: true, force: true });
mkdirSync(ZIEL, { recursive: true });
const GRENZE = 25 * 1024 * 1024, zuGross = [];
for (const teil of ['_werkzeuge', '_haus/demo', 'api', 'stamm', 'werkzeuge']) {
  if (!existsSync(join(BAU, teil))) continue;
  cpSync(join(BAU, teil), join(ZIEL, teil), { recursive: true, filter: q => {
    if (/demo(-sw)?\.js$|\.DS_Store$|__pycache__/.test(q)) return false;
    if (/(^|[\/\\])_werkzeuge[\/\\]unterbau([\/\\]|$)/.test(q.slice(BAU.length))) return false;   /* Quelltext des Worker, Melder und Prüfungen gehören nicht zu den ausgelieferten Dateien */
    const s = statSync(q); if (s.isFile() && s.size > GRENZE) { zuGross.push(q); return false; } return true;
  } });
}
/* Der statische Demo-Bau lässt _daten aus. Der Haus-Worker braucht die drei vorhandenen PDFs vor dem ersten Publish (TIDE: KINILAW, MARISMA, ARVE). */
const LIVE_PDF = join('_werkzeuge', 'carte', '_daten', 'live');
mkdirSync(join(ZIEL, LIVE_PDF), { recursive: true });
for (const datei of ['kinilaw.pdf', 'marisma.pdf', 'arve.pdf']) {
  const quelle = join(WORKER, '..', '..', '..', LIVE_PDF, datei);
  const ziel = join(ZIEL, LIVE_PDF, datei);
  if (!existsSync(ziel)) cpSync(quelle, ziel);
}
try { tsSicherPruefen({ angleichen: true }); } catch (e) { console.error(e.message); process.exit(1); }   /* gemeinsam-R2-N01: nie eine veraltete ts-sicher.js ausliefern */
cpSync(join(WORKER, 'oeffentlich', '_unterbau'), join(ZIEL, '_unterbau'), { recursive: true });
/* Gemeinsame Schicht (wechsel.js, wechsel.css, ts-sicher.js, besuch.js, goldtropfen.js; Liste B 09.12.2026): die Werkzeuge laden sie als /_schicht/… */
const SCHICHT = join(WORKER, '..', '..', '..', '_schicht');
if (!existsSync(SCHICHT)) { console.error('Schicht fehlt:', SCHICHT); process.exit(1); }
cpSync(SCHICHT, join(ZIEL, '_schicht'), { recursive: true, filter: q => !/\.vor-|(^|\/)vor-|\.md$|\.DS_Store$/.test(q.slice(SCHICHT.length)) });
writeFileSync(join(ZIEL, '_unterbau', 'weg.js'), wegJs());
/* Edit website: die Aufnahme des Demo-Baus durch eine frische aus der Website dieses Zweigs ersetzen (dieselben Seiten, die website-vorbereiten.mjs zu Pages gibt) */
try { console.log(bureauAufnahme(ZIEL)); } catch (e) { console.error('Aufnahme von Edit website ging nicht:', (e.stderr || e.message || '').toString().trim()); process.exit(1); }
console.log('haus-assets bereit:', ZIEL);
/* livre-F62: Originale des Brand book mit --originale (Robert 09.12.2026 «Ja, aufs Konto»); ohne sie schneidet das Brand book aus der Website-Fassung */
if (process.argv.includes('--originale')) { const o = originaleVorbereiten(ZIEL); console.log('Originale des Brand book:', o.zahl, o.quelle || o.grund); }
if (zuGross.length) console.log('Nicht übernommen (über 25 MB):', zuGross.join(', '));
