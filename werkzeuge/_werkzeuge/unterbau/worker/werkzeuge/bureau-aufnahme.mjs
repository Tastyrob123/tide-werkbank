/* Unterbau · Aufnahme von Edit website (bureau-daten.json, bureau-kurz.json) bei jedem Bau neu (Koordinator 10.12.2026).
   Ruft bureau-aufnahme.py auf (Seiten aus «TIDE/website/», Code von Edit website aus diesem Zweig). Gerufen von
   dev-vorbereiten.mjs, haus-vorbereiten.mjs und weg-neu.mjs ([build] in wrangler.toml, auch bei jeder Änderung an der Website).
   Geht die Aufnahme nicht, bricht der Bau ab: eine alte Aufnahme liesse «Publish» die Seiten auf einen alten Stand zurücksetzen. */
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const PY = join(dirname(fileURLToPath(import.meta.url)), 'bureau-aufnahme.py');

export function bureauAufnahme(assets) {
  const aus = execFileSync('python3', [PY, assets], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  return aus.trim().split('\n').pop();
}
