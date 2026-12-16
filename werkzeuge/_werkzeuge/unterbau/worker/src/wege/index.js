/* Verzeichnis der Werkzeug-Module (LIES.md). Nur der Unterbau ändert diese Datei. */
import * as carte from './carte.js';
import * as maison from './maison.js';
import * as livre from './livre.js';
import * as bureau from './bureau.js';
import * as sticker from './sticker.js';
import * as reception from './reception.js';
import * as registre from './registre.js';
import * as markenbuchEditor from './markenbuch-editor.js';
import * as imprimerie from './imprimerie.js';

export const MODULE = {
  carte, maison, livre, bureau, sticker, reception, registre,
  'markenbuch-editor': markenbuchEditor, imprimerie
};

/* Werkzeuge, deren Modul etwas übernimmt (nicht die leere Fassung «return null»). weg.js schickt deren Wege zuerst an den Worker
   (Kopf X-Weg-Modul: 1); antwortet kein Modul, kommt 404 mit X-Unterbau-Modul: nein zurück und weg.js nimmt seine Regel im Browser. */
const LEER = /^async function \w+\([^)]*\)\s*\{\s*return null;?\s*\}$/;
const leer = f => typeof f !== 'function' || LEER.test(String(f).trim());
export const AKTIV = Object.keys(MODULE).filter(w => !leer(MODULE[w].weg) || !leer(MODULE[w].oeffentlich));
/* Werkzeuge mit einem Weg ohne Anmeldung (nur diese zählen unter der Grenze für Gäste) */
export const OEFFENTLICH = Object.keys(MODULE).filter(w => !leer(MODULE[w].oeffentlich));

/* /tide-werkbank/werkzeuge/_werkzeuge/<werkzeug>/api/<rest> → { werkzeug, rest } oder null */
export function zerlegen(pfad) {
  const t = pfad.match(/^\/_werkzeuge\/([a-z-]+)\/api(?:\/(.*))?$/);
  return t && MODULE[t[1]] ? { werkzeug: t[1], rest: t[2] || '' } : null;
}
