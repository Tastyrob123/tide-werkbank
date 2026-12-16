/* BLAKE3 (Hash, 32 Bytes) in reinem JavaScript, für die Prüfsummen von Cloudflare Pages (Direct Upload).
   Wrangler rechnet je Datei blake3(base64(Inhalt) + Endung) und nimmt die ersten 32 Hex-Zeichen (pages/hash.ts).
   Geprüft gegen blake3-wasm (Paket von wrangler): pruefung/blake3.mjs. */
const IV = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
const PERM = [2, 6, 3, 10, 7, 0, 4, 13, 1, 11, 12, 5, 9, 14, 15, 8];
const CHUNK_START = 1, CHUNK_END = 2, PARENT = 4, ROOT = 8;

function g(v, a, b, c, d, x, y) {
  v[a] = (v[a] + v[b] + x) | 0; v[d] ^= v[a]; v[d] = (v[d] >>> 16) | (v[d] << 16);
  v[c] = (v[c] + v[d]) | 0; v[b] ^= v[c]; v[b] = (v[b] >>> 12) | (v[b] << 20);
  v[a] = (v[a] + v[b] + y) | 0; v[d] ^= v[a]; v[d] = (v[d] >>> 8) | (v[d] << 24);
  v[c] = (v[c] + v[d]) | 0; v[b] ^= v[c]; v[b] = (v[b] >>> 7) | (v[b] << 25);
}
function compress(cv, m, zaehler, laenge, flags) {
  const v = new Uint32Array(16);
  v.set(cv, 0); v[8] = IV[0]; v[9] = IV[1]; v[10] = IV[2]; v[11] = IV[3];
  v[12] = zaehler >>> 0; v[13] = Math.floor(zaehler / 4294967296) >>> 0; v[14] = laenge; v[15] = flags;
  let s = m.slice();
  for (let r = 0; r < 7; r++) {
    g(v, 0, 4, 8, 12, s[0], s[1]); g(v, 1, 5, 9, 13, s[2], s[3]); g(v, 2, 6, 10, 14, s[4], s[5]); g(v, 3, 7, 11, 15, s[6], s[7]);
    g(v, 0, 5, 10, 15, s[8], s[9]); g(v, 1, 6, 11, 12, s[10], s[11]); g(v, 2, 7, 8, 13, s[12], s[13]); g(v, 3, 4, 9, 14, s[14], s[15]);
    if (r < 6) { const t = new Uint32Array(16); for (let i = 0; i < 16; i++) t[i] = s[PERM[i]]; s = t; }
  }
  for (let i = 0; i < 8; i++) { v[i] ^= v[i + 8]; v[i + 8] ^= cv[i]; }
  return v;
}
function woerter(bytes, o, n) {   // bis zu 64 Bytes → 16 Wörter (little endian), Rest mit 0
  const w = new Uint32Array(16);
  for (let i = 0; i < n; i++) w[i >> 2] |= bytes[o + i] << ((i & 3) * 8);
  return w;
}
/* Chaining value eines Chunks (bis 1024 Bytes); flagsZusatz = ROOT nur beim einzigen Chunk */
function chunkCV(bytes, o, n, zaehler, root) {
  let cv = IV.slice();
  const bloecke = Math.max(1, Math.ceil(n / 64));
  for (let b = 0; b < bloecke; b++) {
    const bo = o + b * 64, bl = Math.min(64, n - b * 64);
    let f = 0; if (b === 0) f |= CHUNK_START; if (b === bloecke - 1) f |= CHUNK_END | (root ? ROOT : 0);
    cv = compress(cv, woerter(bytes, bo, Math.max(0, bl)), zaehler, Math.max(0, bl), f).slice(0, 8);
  }
  return cv;
}
function parentCV(l, r, root) {
  const m = new Uint32Array(16); m.set(l, 0); m.set(r, 8);
  return compress(IV, m, 0, 64, PARENT | (root ? ROOT : 0)).slice(0, 8);
}
export function blake3(eingabe) {
  const bytes = typeof eingabe === 'string' ? new TextEncoder().encode(eingabe) : eingabe;
  const n = bytes.length, chunks = Math.max(1, Math.ceil(n / 1024));
  let aus;
  if (chunks === 1) aus = chunkCV(bytes, 0, n, 0, true);
  else {
    const stapel = [];
    for (let c = 0; c < chunks; c++) {
      let cv = chunkCV(bytes, c * 1024, Math.min(1024, n - c * 1024), c, false);
      if (c === chunks - 1) { stapel.push(cv); break; }
      let gesamt = c + 1;
      while ((gesamt & 1) === 0) { cv = parentCV(stapel.pop(), cv, false); gesamt >>= 1; }
      stapel.push(cv);
    }
    let cv = stapel.pop();
    while (stapel.length) cv = parentCV(stapel.pop(), cv, stapel.length === 0);
    aus = cv;
  }
  let hex = '';
  for (let i = 0; i < 8; i++) for (let k = 0; k < 4; k++) hex += ((aus[i] >>> (k * 8)) & 0xff).toString(16).padStart(2, '0');
  return hex;
}
