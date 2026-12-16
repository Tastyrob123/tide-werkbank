/* Unterbau · Prüfung am Mac vorbereiten (wrangler dev): legt worker/dev-assets an (nicht im Git).
     dev-assets/            die gebaute Website von TIDE (Kopie aus TIDE/website, ohne Bau-Skripte, Sicherungen und Prüfordner)
     dev-assets/_unterbau/  ts-sicher.js, anmelden.html, weg.js (frisch gebaut)
   Dazu .dev.vars mit dem Hash eines Prüfpassworts (werkzeuge/passwort.mjs --dev), falls noch keins da ist.
   node werkzeuge/dev-vorbereiten.mjs [websiteordner] */
import { cpSync, mkdirSync, existsSync, statSync, rmSync, readdirSync, writeFileSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative, sep } from 'node:path';
import { wegJs } from '../../weg/bauen.mjs';
import { zaehlerEinsetzen } from '../src/website.js';
import { tsSicherPruefen } from './ts-sicher-pruefen.mjs';
import { originaleVorbereiten } from './originale-vorbereiten.mjs';
import { bureauAufnahme } from './bureau-aufnahme.mjs';

const WORKER = join(dirname(fileURLToPath(import.meta.url)), '..');
/* reception-F65: Standard ist die Website aus diesem Zweig (TIDE/website); eine andere nur mit Angabe des Ordners */
const HIER_WEB = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..', 'website');
const QUELLE = process.argv[2] || HIER_WEB;
const ZIEL = join(WORKER, 'dev-assets');
const GRENZE = 25 * 1024 * 1024;   // Workers Static Assets und Cloudflare Pages: höchstens 25 MiB je Datei

if (!existsSync(QUELLE)) { console.error('Website nicht gefunden:', QUELLE); process.exit(1); }
if (existsSync(ZIEL) && ZIEL.endsWith(sep + 'dev-assets')) rmSync(ZIEL, { recursive: true, force: true });
mkdirSync(ZIEL, { recursive: true });
const zuGross = [];
cpSync(QUELLE, ZIEL, {
  recursive: true,
  filter: (q) => {
    const r = relative(QUELLE, q);
    if (!r) return true;
    const name = r.split(sep).pop();
    if (/^(_qa|_quelle|__pycache__|node_modules)$/.test(r.split(sep)[0]) || /\.vor-|\.py$|^FERTIG\.txt$|^\.DS_Store$/.test(name)) return false;
    const s = statSync(q);
    if (s.isFile() && s.size > GRENZE) { zuGross.push(r + ' (' + Math.round(s.size / 1048576) + ' MB)'); return false; }
    return true;
  }
});
try { tsSicherPruefen({ angleichen: true }); } catch (e) { console.error(e.message); process.exit(1); }   /* gemeinsam-R2-N01: nie eine veraltete ts-sicher.js ausliefern */
cpSync(join(WORKER, 'oeffentlich', '_unterbau'), join(ZIEL, '_unterbau'), { recursive: true });
/* Gemeinsame Schicht (wechsel.js, wechsel.css, ts-sicher.js, besuch.js, goldtropfen.js; Liste B 09.12.2026): die Werkzeuge laden sie als /_schicht/… */
const SCHICHT = join(WORKER, '..', '..', '..', '_schicht');
if (!existsSync(SCHICHT)) { console.error('Schicht fehlt:', SCHICHT); process.exit(1); }
cpSync(SCHICHT, join(ZIEL, '_schicht'), { recursive: true, filter: q => !/\.vor-|(^|\/)vor-|\.md$|\.DS_Store$/.test(q.slice(SCHICHT.length)) });
/* TIDE (13.12.2026): keine Aufnahmen eines Demo-Baus (der alte Standard war der Demo-Bau eines anderen Hauses). Menus liest seinen Erststand aus
   carte/rueckfall.json (Worker-Modul), Edit website bekommt seine Aufnahme unten frisch aus der Website. Inquiries & chat: der veröffentlichte
   Wissensstand des Hauses (_werkzeuge/reception/daten/wissen/stand.json), ohne Fragen und Anfragen. */
{
  const WISSEN = join(WORKER, '..', '..', 'reception', 'daten', 'wissen', 'stand.json');
  if (existsSync(WISSEN)) { mkdirSync(join(ZIEL, '_werkzeuge', 'reception', 'daten', 'wissen'), { recursive: true }); cpSync(WISSEN, join(ZIEL, '_werkzeuge', 'reception', 'daten', 'wissen', 'stand.json')); }
  else console.log('Wissensstand fehlt:', WISSEN);
}
/* Edit website: die Aufnahme immer frisch aus der Website dieses Zweigs, nie die des Demo-Baus (sonst setzt «Publish» auf einen alten Stand zurück) */
process.env.WEBSITE_ORDNER = QUELLE;
try { console.log(bureauAufnahme(ZIEL)); } catch (e) { console.error('Aufnahme von Edit website ging nicht:', (e.stderr || e.message || '').toString().trim()); process.exit(1); }
writeFileSync(join(ZIEL, '_unterbau', 'weg.js'), wegJs());
// Zählung der Website wie bei Pages (website-vorbereiten.mjs): Zählskript in jede Seite an der Wurzel; der Besuchs-Melder bleibt am Mac drin
for (const e of readdirSync(ZIEL)) if (/^[a-z0-9-]{1,60}\.html$/.test(e) && e !== 'film.html') writeFileSync(join(ZIEL, e), zaehlerEinsetzen(readFileSync(join(ZIEL, e), 'utf8'), false));
// Vergleichsseite der Prüfung (nur im Prüfserver am Mac unter /_unterbau/vergleich/)
if (existsSync(join(WORKER, '..', 'vergleich', 'index.html'))) cpSync(join(WORKER, '..', 'vergleich'), join(ZIEL, '_unterbau', 'vergleich'), { recursive: true });
if (!existsSync(join(WORKER, '.dev.vars'))) execFileSync(process.execPath, [join(WORKER, 'werkzeuge', 'passwort.mjs'), '--dev'], { stdio: 'inherit' });

let n = 0; const zaehlen = d => { for (const e of readdirSync(d, { withFileTypes: true })) e.isDirectory() ? zaehlen(join(d, e.name)) : n++; }; zaehlen(ZIEL);
console.log('dev-assets bereit:', n, 'Dateien');
/* livre-F62: Originale des Brand book für die Prüfung am Mac (hinter der Anmeldung) */
{ const o = originaleVorbereiten(ZIEL); console.log('Originale des Brand book:', o.zahl, o.quelle || o.grund); }
if (zuGross.length) console.log('Nicht übernommen (über 25 MB, Grenze von Cloudflare):', zuGross.join(', '));
