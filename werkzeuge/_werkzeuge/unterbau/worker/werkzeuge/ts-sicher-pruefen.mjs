/* gemeinsam-R2-N01 (Nachprüfung 08.12.2026): Die Kopie von ts-sicher.js im Unterbau darf nie veralten.
   Mass ist die gemeinsame Fassung in «TIDE/_schicht/ts-sicher.js» (Liste B, seit 09.12.2026).
   Prüft vor jedem Bau: oeffentlich/_unterbau/ts-sicher.js ist dieselbe Fassung und die Nummer ?v= in src/index.js (TS_SICHER_V) und
   anmelden.html ist der Anfang ihrer sha1. Kopien in den Werkzeugen, die noch eine andere Fassung tragen, werden nur gemeldet (die Werkzeuge
   stellen auf die Schicht um), sie halten den Bau nicht an.
   Allein:  node werkzeuge/ts-sicher-pruefen.mjs        (mit --angleichen: Kopie und Nummern auf die Fassung der Schicht setzen; die Bau-Skripte gleichen selbst an) */
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const WORKER = join(dirname(fileURLToPath(import.meta.url)), '..');
const WZ = join(WORKER, '..', '..');                     // _werkzeuge/
const SCHICHT = join(WZ, '..', '_schicht', 'ts-sicher.js');
const UB = join(WORKER, 'oeffentlich', '_unterbau', 'ts-sicher.js');
const INDEX = join(WORKER, 'src', 'index.js');
const ANMELDEN = join(WORKER, 'oeffentlich', '_unterbau', 'anmelden.html');
const sha = b => createHash('sha1').update(b).digest('hex');

function kopien(ordner, tiefe = 0, aus = []) {
  for (const n of readdirSync(ordner)) {
    if (n.startsWith('.') || n.includes('.vor-') || n.startsWith('vor-') || n === 'node_modules' || n === 'unterbau' && tiefe === 0) continue;
    const p = join(ordner, n), s = statSync(p);
    if (s.isDirectory() && tiefe < 3) kopien(p, tiefe + 1, aus);
    else if (s.isFile() && n === 'ts-sicher.js') aus.push(p);
  }
  return aus;
}

export function tsSicherPruefen({ angleichen = false, melden = console.warn } = {}) {
  if (!existsSync(SCHICHT)) throw new Error('ts-sicher.js: die Fassung der Schicht fehlt (' + SCHICHT + ')');
  const soll = sha(readFileSync(SCHICHT)), v = soll.slice(0, 8), fehler = [];
  const anders = kopien(WZ).filter(p => sha(readFileSync(p)) !== soll).map(p => p.slice(WZ.length + 1));
  if (anders.length && melden) melden('ts-sicher.js: noch nicht auf die Schicht umgestellt (eigene Fassung im Werkzeug, Sache des Werkzeugs): ' + anders.join(', '));
  if (angleichen) {
    if (!existsSync(UB) || sha(readFileSync(UB)) !== soll) writeFileSync(UB, readFileSync(SCHICHT));
    const i = readFileSync(INDEX, 'utf8'), i2 = i.replace(/const TS_SICHER_V = '[0-9a-f]*';/, `const TS_SICHER_V = '${v}';`);
    if (i2 !== i) writeFileSync(INDEX, i2);
    const a = readFileSync(ANMELDEN, 'utf8'), a2 = a.replace(/ts-sicher\.js\?v=[0-9a-f]+/g, 'ts-sicher.js?v=' + v);
    if (a2 !== a) writeFileSync(ANMELDEN, a2);
  }
  if (!existsSync(UB) || sha(readFileSync(UB)) !== soll) fehler.push('oeffentlich/_unterbau/ts-sicher.js ist nicht die Fassung der Schicht (' + v + ')');
  if (!readFileSync(INDEX, 'utf8').includes(`const TS_SICHER_V = '${v}';`)) fehler.push('src/index.js: TS_SICHER_V ist nicht ' + v);
  const an = readFileSync(ANMELDEN, 'utf8').match(/ts-sicher\.js\?v=([0-9a-f]+)/);
  if (!an || an[1] !== v) fehler.push('anmelden.html: ts-sicher.js?v= ist nicht ' + v);
  if (fehler.length) throw new Error('ts-sicher.js im Unterbau veraltet:\n  ' + fehler.join('\n  ') + '\n  Angleichen: node werkzeuge/ts-sicher-pruefen.mjs --angleichen');
  return v;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try { console.log('ts-sicher.js im Unterbau gleich der Schicht: ' + tsSicherPruefen({ angleichen: process.argv.includes('--angleichen') })); }
  catch (e) { console.error(e.message); process.exit(1); }
}
