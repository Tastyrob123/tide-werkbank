/* Wege des Werkzeugs «imprimerie» («Druck & Instagram») im Worker. Schnittstelle: LIES.md in diesem Ordner.
   Diese Datei schreibt nur der Werkzeug-Chat von imprimerie.

   «Druck & Instagram» hat am Python-Server (imprimerie/serve.py) genau einen Weg unter api/: die Ablage der Vorschaubilder der Galerie.
     GET  /tide-werkbank/werkzeuge/_werkzeuge/imprimerie/api/vorschau   → Liste { <k>: <Farbe | 'transparent'>, _z: { <k2>: <k> } }
     POST /tide-werkbank/werkzeuge/_werkzeuge/imprimerie/api/vorschau   { k, k2?, png: 'data:image/png;base64,…' } → { farbe }
   Entwürfe liegen im Browser (ts-sicher), Fotos, Farben und Elemente liest «Druck & Instagram» aus dem Fundus (Weg von «Ihr Markenbuch»).

   Unterschied zu serve.py: der Worker rechnet kein Bild um (10 ms je Aufruf, LIES.md 2). Das Bild aus dem Browser wird so abgelegt, wie es kommt (PNG),
   unter dem Weg, den die Galerie lädt (haeuser/<haus>/vorschau-dok/<k>.webp); ausgeliefert wird es mit seiner echten Art (image/png).
   Die Farbe des Grundes kommt wie in serve.py aus dem Bildpunkt (4, 4); ist er oder die Ecke (0, 0) durchsichtig, gilt 'transparent'.
   Liste und Bild gehen in einem Zug in den Speicher (H.schreiben), die Liste mit dem gelesenen etag. */

const NAME = 'imprimerie:vorschau';
const SCHLUESSEL = /^[0-9a-f]{16}$/;

/* Angemeldet: /tide-werkbank/werkzeuge/_werkzeuge/imprimerie/api/<rest> */
export async function weg(request, env, ctx, hilfe) {
  if (hilfe.rest !== 'vorschau') return null;
  const { S } = hilfe, m = request.method;
  if (m === 'GET' || m === 'HEAD') {
    const { liste } = await lesen(request, env, hilfe);
    return S.json(liste, 200, { 'Cache-Control': 'no-store' });
  }
  if (m !== 'POST') return S.fehler(405, 'WEG · Nur GET und POST.', 'methode');

  const d = await S.jsonLesen(request);
  const k = String(d.k || '').slice(0, 40), k2 = String(d.k2 || '').slice(0, 40);
  let png = null;
  try { png = base64(String(d.png || '').split(',').pop()); } catch (e) { png = null; }
  if (!SCHLUESSEL.test(k) || (k2 && !SCHLUESSEL.test(k2)) || !png || S.bildArt(png) !== 'image/png') return S.fehler(400, 'VORSCHAU · Schlüssel oder Bild ungültig.', 'vorschau-ungueltig');
  if (png.byteLength > S.GROESSE.datei) return S.fehler(413, 'GROESSE · Das ist zu gross.', 'zu-gross');

  let farbe = 'transparent';
  try { farbe = await grundfarbe(png); } catch (e) { farbe = 'transparent'; }

  const ordner = `/tide-werkbank/werkzeuge/_werkzeuge/imprimerie/haeuser/${hilfe.haus}/vorschau-dok/`;
  for (let versuch = 0; versuch < 2; versuch++) {   // zwei Fenster zugleich: einmal neu lesen und noch einmal
    const { liste, etag } = await lesen(request, env, hilfe);
    const ix = Object.assign({}, liste), z = Object.assign({}, ix._z || {}); delete ix._z;
    ix[k] = farbe;
    const weg_dateien = [];
    if (k2) {
      const alt = z[k2]; z[k2] = k;
      if (alt && alt !== k && !Object.values(z).includes(alt)) {
        delete ix[alt];
        const kopf = await hilfe.H.dateiKopf(ordner + alt + '.webp');
        if (kopf) weg_dateien.push({ pfad: ordner + alt + '.webp', erwartet: kopf.etag });   // gebaute Bilder (Assets) bleiben, sie stehen nur nicht mehr in der Liste
      }
    }
    ix._z = z;
    const a = await hilfe.H.schreiben({
      wer: hilfe.wer, werkzeug: 'imprimerie', weg: 'vorschau ablegen', notiz: '',
      eintraege: [{ name: NAME, wert: JSON.stringify(ix), erwartet: etag }],
      dateien: [{ pfad: ordner + k + '.webp', art: 'image/png', teil: 0, erwartet: null, website: false }],
      weg_dateien
    }, [png.buffer.slice(png.byteOffset, png.byteOffset + png.byteLength)]);
    if (a && a.ok) return S.json({ farbe });
    if (versuch) return S.fehler(409, 'KONFLIKT · In einem anderen Fenster wurde inzwischen gespeichert. Es wurde nichts überschrieben.', 'konflikt', { konflikt: (a && a.konflikt) || [] });
  }
}

/* Ohne Anmeldung: «Druck & Instagram» hat keinen Weg für Gäste */
export async function oeffentlich(request, env, ctx, hilfe) {
  return null;
}

/* Liste: im Speicher, sonst die gebaute Liste neben den Bildern (haeuser/<haus>/vorschau-dok/index.json; etag 0 = noch nichts gespeichert) */
async function lesen(request, env, hilfe) {
  const e = await hilfe.H.eintrag(NAME);
  if (e) { try { return { liste: JSON.parse(e.wert) || {}, etag: e.etag }; } catch (x) { /* kaputter Eintrag: wie leer, wird beim nächsten Speichern ersetzt */ return { liste: {}, etag: e.etag }; } }
  return { liste: await gebaut(request, env, hilfe), etag: 0 };
}
async function gebaut(request, env, hilfe) {
  const weg = `/tide-werkbank/werkzeuge/_werkzeuge/imprimerie/haeuser/${hilfe.haus}/vorschau-dok/index.json`;
  const versuche = [() => env.ASSETS.fetch(new Request(hilfe.url.origin + weg))];
  if ((env.QUELLE || 'assets') === 'proxy') {   // am Mac: die Werkzeug-Dateien liefert der Python-Server des Werkzeugs (wie die Weiche, nur lesen)
    const port = (String(env.PORTS || '').split(',').map(s => s.split(':')).find(x => x[0] === 'imprimerie') || [])[1];
    if (port) versuche.push(() => fetch(`http://127.0.0.1:${port}${weg}`));
  }
  for (const v of versuche) {
    try { const r = await v(); if (r.ok) { const j = await r.json(); if (j && typeof j === 'object' && !Array.isArray(j)) return j; } } catch (e) { /* nächste Quelle */ }
  }
  return {};
}

function base64(t) {
  const s = atob(t), b = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
  return b;
}

/* Farbe des Grundes wie serve.py vb_ablegen: Bildpunkt (min(4, w−1), min(4, h−1)); durchsichtig (Alpha < 128 dort oder in der Ecke 0, 0) → 'transparent'.
   Nur die ersten fünf Zeilen werden entpackt (PNG 8 Bit, RGB oder RGBA, ohne Zeilensprung); alles andere → 'transparent'. */
async function grundfarbe(png) {
  const dv = new DataView(png.buffer, png.byteOffset, png.byteLength);
  let p = 8, w = 0, h = 0, tiefe = 0, art = 0, zeilensprung = 0;
  const idat = [];
  while (p + 8 <= png.byteLength) {
    const n = dv.getUint32(p), typ = String.fromCharCode(png[p + 4], png[p + 5], png[p + 6], png[p + 7]);
    if (typ === 'IHDR') { w = dv.getUint32(p + 8); h = dv.getUint32(p + 12); tiefe = png[p + 16]; art = png[p + 17]; zeilensprung = png[p + 20]; }
    else if (typ === 'IDAT') idat.push(png.subarray(p + 8, p + 8 + n));
    else if (typ === 'IEND') break;
    p += 12 + n;
  }
  const bpp = art === 6 ? 4 : art === 2 ? 3 : 0;
  if (!w || !h || tiefe !== 8 || !bpp || zeilensprung || !idat.length) return 'transparent';
  const zeilen = Math.min(5, h), breite = 1 + w * bpp, brauche = breite * zeilen;
  const roh = await entpacken(idat, brauche);
  if (roh.length < brauche) return 'transparent';
  const bild = new Uint8Array(w * bpp * zeilen);
  for (let y = 0; y < zeilen; y++) {
    const f = roh[y * breite], z = roh.subarray(y * breite + 1, (y + 1) * breite), o = y * w * bpp;
    for (let x = 0; x < w * bpp; x++) {
      const a = x >= bpp ? bild[o + x - bpp] : 0, b = y ? bild[o - w * bpp + x] : 0, c = (x >= bpp && y) ? bild[o - w * bpp + x - bpp] : 0;
      let v = z[x];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      bild[o + x] = v & 255;
    }
  }
  const punkt = (x, y) => bild.subarray((y * w + x) * bpp, (y * w + x) * bpp + bpp);
  const f = punkt(Math.min(4, w - 1), Math.min(4, h - 1)), e = punkt(0, 0);
  if (bpp === 4 && Math.min(f[3], e[3]) < 128) return 'transparent';
  return '#' + [f[0], f[1], f[2]].map(v => v.toString(16).padStart(2, '0')).join('');
}
async function entpacken(teile, brauche) {
  const ds = new DecompressionStream('deflate'), schreiber = ds.writable.getWriter(), leser = ds.readable.getReader();
  (async () => { try { for (const t of teile) await schreiber.write(t); await schreiber.close(); } catch (e) { /* abgebrochen, sobald genug da ist */ } })();
  const aus = []; let n = 0;
  while (n < brauche) { const { done, value } = await leser.read(); if (done) break; aus.push(value); n += value.length; }
  try { await leser.cancel(); } catch (e) { }
  const b = new Uint8Array(n); let o = 0; for (const t of aus) { b.set(t, o); o += t.length; }
  return b;
}
