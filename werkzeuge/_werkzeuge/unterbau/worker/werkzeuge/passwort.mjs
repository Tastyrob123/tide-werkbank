/* Unterbau · Passwort des Hauses erzeugen: 16 Zeichen (rund 80 Bit), dazu der Hash für das Worker-Secret PASSWORT_HASH.
   node werkzeuge/passwort.mjs            → zeigt Passwort und Hash (für das Haus: Passwort an das Haus über Robert, Hash als Secret)
   node werkzeuge/passwort.mjs --dev      → schreibt .dev.vars (Hash) und .dev.passwort (Passwort) für wrangler dev; beides nicht im Git
   Format: pbkdf2-sha256$<runden>$<salz b64>$<hash b64>, wie anmeldung.js passwortPruefen() es liest. */
import { webcrypto as c } from 'node:crypto';
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ZEICHEN = 'abcdefghjkmnpqrstuvwxyz23456789-';   // 32 Zeichen, ohne l/1/o/0/i
const RUNDEN = 10000;
export async function hashVon(passwort, runden = RUNDEN) {
  const salz = c.getRandomValues(new Uint8Array(16));
  const k = await c.subtle.importKey('raw', new TextEncoder().encode(passwort.normalize('NFC')), 'PBKDF2', false, ['deriveBits']);
  const bits = new Uint8Array(await c.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: salz, iterations: runden }, k, 256));
  return `pbkdf2-sha256$${runden}$${Buffer.from(salz).toString('base64')}$${Buffer.from(bits).toString('base64')}`;
}
export function neuesPasswort() {
  const b = c.getRandomValues(new Uint8Array(16));
  let p = ''; for (const x of b) p += ZEICHEN[x & 31];
  return p.slice(0, 4) + '-' + p.slice(4, 8) + '-' + p.slice(8, 12) + '-' + p.slice(12);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const ordner = join(dirname(fileURLToPath(import.meta.url)), '..');
  const dev = process.argv.includes('--dev');
  let passwort = neuesPasswort();
  if (dev && existsSync(join(ordner, '.dev.passwort'))) passwort = readFileSync(join(ordner, '.dev.passwort'), 'utf8').trim();
  const hash = await hashVon(passwort);
  if (dev) {
    writeFileSync(join(ordner, '.dev.passwort'), passwort + '\n');
    writeFileSync(join(ordner, '.dev.vars'), `PASSWORT_HASH="${hash}"\n`);
    console.log('.dev.vars und .dev.passwort geschrieben (nur für wrangler dev am Mac).');
  } else {
    console.log('Passwort (einmal an das Haus):', passwort);
    console.log('PASSWORT_HASH (wrangler secret put PASSWORT_HASH --env haus):', hash);
  }
}
