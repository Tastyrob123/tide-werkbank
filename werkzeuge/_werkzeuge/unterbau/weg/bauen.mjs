/* Baut unterbau/worker/oeffentlich/_unterbau/weg.js: Kern (weg/kern.js) + Wege der Werkzeuge (weg/wege/*.js, Vorlage _haus/demo/wege, Stand c044fc1d)
   an der Marke //@@WEGE@@. Hauswerte (TIDE …) kommen zur Laufzeit aus window.HAUS_UNTERBAU, das der Worker vor weg.js setzt.
   node weg/bauen.mjs [zielordner]   (ohne Angabe: worker/oeffentlich/_unterbau) */
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HIER = dirname(fileURLToPath(import.meta.url));
export function wegJs() {
  const kern = readFileSync(join(HIER, 'kern.js'), 'utf8');
  const dateien = readdirSync(join(HIER, 'wege')).filter(f => f.endsWith('.js')).sort();
  let wege = dateien.map(f => `  /* ---- ${f} ---- */\n` + readFileSync(join(HIER, 'wege', f), 'utf8')).join('\n');
  wege = wege.replace(/'⟦([a-z]+)\|js⟧'/g, (m, k) => `(U.${k} || '')`);
  const rest = wege.match(/⟦[^⟧]*⟧/g);
  if (rest) throw new Error('Unbekannte Zeichen in den Wegen: ' + [...new Set(rest)].join(', '));
  if (!kern.includes('//@@WEGE@@')) throw new Error('Marke //@@WEGE@@ fehlt in kern.js');
  return kern.replace('//@@WEGE@@', () => wege);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const ziel = process.argv[2] || join(HIER, '..', 'worker', 'oeffentlich', '_unterbau');
  mkdirSync(ziel, { recursive: true });
  const js = wegJs();
  new Function(js);   // Syntax prüfen
  writeFileSync(join(ziel, 'weg.js'), js);
  console.log('weg.js gebaut:', join(ziel, 'weg.js'), Math.round(js.length / 1024) + ' KB');
}
